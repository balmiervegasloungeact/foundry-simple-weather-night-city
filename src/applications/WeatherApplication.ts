import moduleJson from '@module';

import { log } from '@/utils/log';

import { WindowPosition } from '@/window/WindowPosition';
import { WindowDrag } from '@/window/windowDrag';
import { WeatherData } from '@/weather/WeatherData';
import { SelectOption, seasonSelections, Season } from '@/weather/climateData';
import { ModuleSettingKeys } from '@/settings/ModuleSettings';
import { isClientGM } from '@/utils/game';
import { GenerateWeather } from '@/weather/weatherGeneration';
import { ModuleSettings } from '@/settings/ModuleSettings';
import { weatherEffects } from '@/weather/WeatherEffects';
import { DisplayOptions } from '@/types/DisplayOptions';
import { SEASONS, STRANGE, DURATION_LABELS, SEASON_BY_SW_INDEX, seasonForMonth, dateKey, die } from '@/weather/nightCityRules.mjs';
import { activeEvents, eventSignature, stampEvent, eventWindow, scheduleStrange, dueAnnouncements } from '@/weather/nightCityEvents.mjs';
import { NightCityResult } from '@/weather/WeatherData';

// the solo instance
let weatherApplication: WeatherApplication;

// set the main application; should only be called once
function updateWeatherApplication(weatherApp: WeatherApplication): void {
  weatherApplication = weatherApp;
}

type WeatherApplicationData = {
  isGM: boolean,
  displayDate: string,
  formattedDate: string,
  formattedTime: string,
  weekday: string,
  currentTemperature: string,
  currentDescription: string,
  currentSeasonClass: string,
  seasonSelections: SelectOption[],
  activeNightCityEvents: { key: string, condition: string, title: string, meta: string }[],
  upcomingNote: string,
  displayOptions: DisplayOptions,
  hideCalendar: boolean,
  hideCalendarToggle: boolean,
  hideWeather: boolean,
  hideFXToggle: boolean,
  manualPause: boolean,
  fxActive: boolean,
  useCelsius: boolean,
  attachedMode: boolean,
  showAttached: boolean,
  SCContainerClasses: string,
  compact: boolean,
  compactIcon: string,
  windowPosition: WindowPosition,
  containerPosition: string,
  hideDialog: boolean,
}

/** Simple Calendar access for event timing (injected into the pure helpers in nightCityEvents.mjs). */
const calendarFns = {
  toTimestamp: (d: { year: number, month: number, day: number, hour: number, minute: number, seconds: number }): number => SimpleCalendar.api.dateToTimestamp(d),
  plusInterval: (ts: number, interval: object): number => SimpleCalendar.api.timestampPlusInterval(ts, interval),
};

type ActiveEvent = ReturnType<typeof activeEvents>[number];


// Simple Calendar's window element (attached mode positions the weather below it)
const SC_ID_FOR_WINDOW_WRAPPER = 'fsc-if';  // it's the top-level one with classes app, window-app, simple-calendar

// flag name for storing daily weather on SC notes
const SC_NOTE_WEATHER_FLAG_NAME = 'dailyWeather';

class WeatherApplication extends Application {
  private _currentWeather: WeatherData;
  private _displayOptions: DisplayOptions;
  private _calendarPresent = false;   // is simple calendar present?
  private _manualPause = false;
  private _attachedMode = false;
  private _attachModeHidden = false;   // v0.3.7 default shown; like _currentlyHidden but have to track separately because that's for managing ready state not popup state
  private _simpleCalendarInstalled = false;

  private _currentSeason: Season; 
  private _currentSeasonSync: boolean;
  private _windowID = 'swr-container';
  private _windowDragHandler = new WindowDrag();
  private _windowPosition: WindowPosition;
  private _currentlyHidden = false;  // for toggling... we DO NOT save this state

  // Night City Edition state
  private _activeEvents: ActiveEvent[] = [];   // strange events active at the current in-game time
  private _eventSignature = '';
  private _syncBusy = false;   // serializes calendar-driven updates
  private _pendingSync: { date: SimpleCalendar.DateData, timestamp: number | null } | null = null;
  private _ncwSelection = { temperature: 0, condition: 0, strange: 0, durationTable: 0 };   // manual selectors (0-based faces), kept across re-renders

  constructor() {
    super();

    log(false, 'WeatherApplication construction');

    // set the initial display
    this._displayOptions = ModuleSettings.get(ModuleSettingKeys.displayOptions) || { dateBox: true, weatherBox: true, biomeBar: false, seasonBar: true }    
    this._displayOptions = { ...this._displayOptions, dateBox: true, biomeBar: false };   // v0.2.4: restore the compact date/time area for clients with legacy settings

    // get attached mode
    this._attachedMode = ModuleSettings.get(ModuleSettingKeys.attachToCalendar) || false;
    this._attachModeHidden = false;   // v0.3.7: shown below Simple Calendar by default

    // assume no SC unless told otherwise
    this._simpleCalendarInstalled = false;

    // get whether the manual pause is on
    this._manualPause = ModuleSettings.get(ModuleSettingKeys.manualPause) || false;

    // don't show it until ready() has been called
    this._currentlyHidden = true;

    // get default position or set default
    this._windowPosition = ModuleSettings.get(ModuleSettingKeys.windowPosition) || { left: 100, bottom: 300 }

    void this.setWeather();  
  }

  // draw the window
  public render(force?: boolean): void {
    this.checkSeasonSync();

    super.render(force);
  }

  public attachToCalendar() {
    this._attachedMode = true;
  }

  public get attachedMode() { return this._attachedMode; }
  public get displayOptions(): DisplayOptions { return this._displayOptions; }

  // tell application that SC is present (used for notes)
  public simpleCalendarInstalled() { this._simpleCalendarInstalled = true; }

  // window options; called by parent class
  static get defaultOptions() {
    const options = super.defaultOptions;
    
    options.template = `modules/${moduleJson.id}/templates/weather-dialog.hbs`;
    options.popOut = false;  // self-contained window without the extra wrapper
    options.resizable = false;  // window is fixed size

    return options;
  }

  /**
   * This function provides the data that the template can use.
   * 
   * @returns A promise that resolves to the data the template can use.
   */
  public async getData(): Promise<WeatherApplicationData> {
    const data = {
      ...(await super.getData()),
      isGM: isClientGM(),
      displayDate: this._currentWeather?.date?.display ? this._currentWeather.date.display.date : '',
      formattedDate: this._currentWeather?.date ? this._currentWeather.date.day + '/' + this._currentWeather.date.month + '/' + this._currentWeather.date.year : '',
      formattedTime: this._currentWeather?.date?.display ? this._currentWeather.date.display.time : '',
      weekday: this._currentWeather?.date ? (this._currentWeather.date.display?.weekday ?? '') : '',
      currentTemperature: this._currentWeather ? this._currentWeather.getTemperature(ModuleSettings.get(ModuleSettingKeys.useCelsius) !== false) : '',
      currentDescription: this.currentDescription(),
      upcomingNote: this.upcomingNote(),
      activeNightCityEvents: this._activeEvents.map((e) => this.describeEvent(e)),
      currentSeasonClass: this.currentSeasonClass(),
      seasonSelections: seasonSelections,
      displayOptions: this._displayOptions,
      hideCalendar: this._attachedMode || !this._calendarPresent || !this._displayOptions.dateBox,
      hideCalendarToggle: this._attachedMode || !this._calendarPresent,
      hideWeather: !this._attachedMode && this._calendarPresent && !this._displayOptions.weatherBox,  // can only hide weather if calendar present and setting is off
      hideFXToggle: !weatherEffects.useFX,
      manualPause: this._manualPause,
      fxActive: weatherEffects.fxActive,
      useCelsius: ModuleSettings.get(ModuleSettingKeys.useCelsius) !== false,
      attachedMode: this._attachedMode,
      showAttached: this._attachedMode && !this._attachModeHidden,
      SCContainerClasses: this._attachedMode ? 'ncw-attached-wrapper' : '',   // v0.3.7: no longer a Simple Calendar side panel
      compact: !!this._displayOptions.compact,
      compactIcon: this.compactIcon(),
      windowPosition: this._attachedMode ? { bottom: 0, left: 0 } : this._windowPosition,
      containerPosition: 'fixed',
      // For attached mode, we only hide if _attachModeHidden is true
      // For non-attached mode, we hide if _currentlyHidden is true or if the user is not a GM and dialogDisplay is false
      hideDialog: (this._attachedMode && this._attachModeHidden) || 
                 (!this._attachedMode && (this._currentlyHidden || !(isClientGM() || ModuleSettings.get(ModuleSettingKeys.dialogDisplay)))),
    };
    // log(false, data);

    return data;
  }

  /**
   * Updates the position of the weather application window and saves the new position.  Triggers a re-render of the window.
   * We can't use Foundry's setPosition() because it doesn't work for fixed size, non pop-out windows
   * @param newPosition - The new position of the window.
   */
  public updateWindowPosition(newPosition: WindowPosition) {
    this._windowPosition = newPosition;

    // save
    ModuleSettings.set(ModuleSettingKeys.windowPosition, this._windowPosition);

    this.render();
  }

  /**
   * Toggle the visibility of the weather application window.
   */
  public toggleWindow(): void {
    this._currentlyHidden = !this._currentlyHidden;
    this.render();
  }

  /**
   * Toggle the visibility of the weather application when it's in attached mode.
   */
  public toggleAttachModeHidden(): void {
    this._attachModeHidden = !this._attachModeHidden;
    this.render();
  }

  /**
   * Show the weather application window. Make it visible and render it.
   */
  public showWindow(): void {
    this._currentlyHidden = false;
    this.render(true);
  }

  
  /**
   * Attaches event listeners to the HTML elements in the weather application window.
   * This function is called after the window is rendered, and it sets up handlers 
   * for various user interactions such as dropdown changes, button clicks, and 
   * manual input. It also observes changes in the Simple Calendar's attached mode 
   * to manage the visibility of the weather panel. 
   * 
   * Note that saved weather has been reloaded by the time this is called when we're initializing.
   *  
   * This is called on every render!  One-time functionality should be put in ????? 
   * 
   * @param html - The jQuery-wrapped HTML container for the weather application.
   */
  public activateListeners(html: JQuery<HTMLElement>): void {
    // setup handlers and values for everyone

    // GM-only
    if (isClientGM()) {
      // set the drop-down values
      if (this._currentSeasonSync) {
        html.find('#swr-season-selection').val('sync');
      } else {
        html.find('#swr-season-selection').val(this._currentSeason);
      }

      html.find('#swr-weather-refresh').on('click', this.onWeatherRegenerateClick);
      html.find('#swr-chat-repost').on('click', this.onChatRepost);
      html.find('#swr-season-selection').on('change', this.onSeasonSelectChange);

      html.find('#swr-manual-pause').on('change', this.onManualPauseChange);

      // toggle buttons
      html.find('#swr-season-bar-toggle').on('mousedown', this.onToggleSeasonBar);
      html.find('#swr-manual-bar-toggle').on('mousedown', this.onToggleManualBar);
      html.find('#swr-fx-toggle').on('mousedown', this.onToggleFX);

      // Night City manual selectors (season-dependent RAW die faces)
      this.ncwPopulateSelectors(html);

      // buttons
      html.find('#swr-manual-submit').on('click', this.onSubmitWeatherClick);

      // end an active strange event early (the X on its "Active:" line)
      html.find('.ncw-end-event').on('click', (event: JQuery.ClickEvent) => {
        event.preventDefault();
        const key = (event.currentTarget as HTMLElement)?.dataset?.key ?? '';
        void this.endStrangeEvent(key);
      });

      // v0.3.7: the attached window sits below Simple Calendar (not in its side panels), so no panel observer
    }

    // v0.3.7: compact strip - toolbar button collapses, double-click expands; the grip drags it (unattached only)
    html.find('#ncw-compact-toggle').on('click', (event: JQuery.ClickEvent) => {
      event.preventDefault();
      this.setCompact(true);
    });
    html.find('#ncw-compact').on('dblclick', (event: JQuery.Event) => {
      event.preventDefault();
      this.setCompact(false);
    });
    html.find('#ncw-compact-grip').on('mousedown', this.onMoveHandleMouseDown);

    // v0.3.7: attached mode follows the Simple Calendar window (below it)
    if (this._attachedMode)
      queueMicrotask(() => this.calendarMoved());

    // handle window drag
    html.find('#swr-calendar-move-handle').on('mousedown', this.onMoveHandleMouseDown);
    html.find('#swr-weather-move-handle').on('mousedown', this.onMoveHandleMouseDown);

    // setup handlers and values for everyone
    html.find('#swr-weather-box-toggle').on('click', this.onWeatherToggleClick);
    html.find('#swr-date-box-toggle').on('click', this.onDateToggleClick);
    html.find('#swr-close-button').on('click', this.onCloseClick);

    super.activateListeners(html);
  }

  // event handlers - note arrow functions because otherwise 'this' doesn't work

  private onWeatherToggleClick = (event): void => {
    event.preventDefault();

    this.updateDisplayOptions({ weatherBox: !this._displayOptions.weatherBox })
  };

  
  private onDateToggleClick = (event): void => {
    event.preventDefault();

    // if we're turning off, need to move the box right to adjust; reverse for turning on
    if (this._displayOptions.dateBox) 
      this._windowPosition.left += document.getElementById('swr-calendar-box')?.offsetWidth || 0;
    else {
      // little tricker to get width when hidden
      const box = document.getElementById('swr-calendar-box');
      if (box) {
        box.style.visibility = 'hidden';  // use visibility to change display temporarily without flashing
        box.style.display = 'block';
        const width = box.offsetWidth;

        this._windowPosition.left -= width || 0;
      }
    }

    this.updateDisplayOptions({ dateBox: !this._displayOptions.dateBox })
  };

  
  private onCloseClick = (event): void => {
    event.preventDefault();
    this.toggleWindow();   // must be on if we are clicking the button, so this will close it
  }

  /**
   * Update the position of the window and store it in settings.
   * 
   * @param position - The new position of the window
   */
  private setWindowPosition(position: WindowPosition): void {
    this._windowPosition = position;

    ModuleSettings.set(ModuleSettingKeys.windowPosition, position);

    this.render();
  }

  private onMoveHandleMouseDown = (event: JQuery.MouseDownEvent): void => {
    // only allow drag with left button (also prevents craziness from clicking a button while other is still down)
    if (event.button !== 0)
      return;

    const element = document.getElementById(this._windowID);
    if (element) {
      this._windowDragHandler.start(element, (position: WindowPosition) => {
        // save the new location
        this.setWindowPosition(position);
      });
    }
  };  

  /**
   * Called when the season selection changes to see if we should sync the season with Simple Calendar.
   * If we were previously syncing and Simple Calendar is no longer present, will turn off sync.
   * @param force - if true, will recalculate the season sync even if it's already been set
   */
  public checkSeasonSync(force?: boolean): void {
    // make sure simple calendar is present if we're trying to sync
    // this could happen if we had sync on but then uninstalled calendar and reloaded
    if (!this._calendarPresent && this._currentSeasonSync) {
      this._currentSeasonSync = false;

      // don't update the setting because a) no need... will update if anything changes anyway, and b)
      //    this may be called before the calendar is loaded so we don't want to overwrite it (it will
      //    get requeried later)
      //ModuleSettings.set(ModuleSettingKeys.seasonSync, false);
    }
  }

  // 
  
  /**
   * If GM, loads the module setting values if they don't exist.
   * Also calls ready on the weather effects so that it can activate any FX.
   * 
   * Called after module is loaded with no simple calendar or after simple calendar is loaded. This is 
   * needed so that we can properly handle calendar box and sync.
   */
  public ready(): void {
    // v0.3.8: players start in the compact strip until they choose otherwise; the GM starts expanded
    //    (decided here, not in the constructor: game.user doesn't exist yet during 'init')
    if (this._displayOptions.compact === undefined)
      this._displayOptions.compact = !isClientGM();

    // GM-only
    if (isClientGM()) {
      // load the values from settings if missing


      if (this._currentSeason == undefined)
        this._currentSeason = ModuleSettings.get(ModuleSettingKeys.season);

      if (this._currentSeasonSync == undefined)
        this._currentSeasonSync = ModuleSettings.get(ModuleSettingKeys.seasonSync);

    }

    weatherEffects.ready(this._currentWeather);

    this._currentlyHidden = false;
    this.render(true);
  };

  /**
   * Outputs to the console a bunch of information that might be useful for debugging. 
   * @returns {Promise<void>}
   */
  public async debugOutput(): Promise<void> {
    let output = `
simple-weather-night-city DEBUG OUTPUT
_______________________________________
isGM: ${isClientGM()}
// displayOptions: ${JSON.stringify(this._displayOptions, null, 2)}
dialogDisplay: ${ModuleSettings.get(ModuleSettingKeys.dialogDisplay)}
calendarPresent: ${this._calendarPresent}
manualPause: ${this._manualPause}
currentSeason: ${this._currentSeason}
currentSeasonSync: ${this._currentSeasonSync}
Night City Weather version: ${game.modules.get(moduleJson.id)?.version},
nightCity: ${JSON.stringify(this._currentWeather?.nightCity ?? null)}
activeEvents: ${JSON.stringify(this._activeEvents)}
SC version: ${game.modules.get('foundryvtt-simple-calendar')?.version},
FXMaster version: ${game.modules.get('fxmaster')?.version},
ModuleSettings.dialogDisplay: ${ModuleSettings.get(ModuleSettingKeys.dialogDisplay)}
ModuleSettings.outputWeatherToChat: ${ModuleSettings.get(ModuleSettingKeys.outputWeatherToChat)}
ModuleSettings.publicChat: ${ModuleSettings.get(ModuleSettingKeys.publicChat)}
ModuleSettings.useFX: ${ModuleSettings.get(ModuleSettingKeys.useFX)}
ModuleSettings.FXByScene: ${ModuleSettings.get(ModuleSettingKeys.FXByScene)}
ModuleSettings.attachToCalendar: ${ModuleSettings.get(ModuleSettingKeys.attachToCalendar)}
ModuleSettings.storeInSCNotes: ${ModuleSettings.get(ModuleSettingKeys.storeInSCNotes)}
ModuleSettings.fxActive: ${ModuleSettings.get(ModuleSettingKeys.fxActive)}
ModuleSettings.lastWeatherData: ${ModuleSettings.get(ModuleSettingKeys.lastWeatherData)}
getData: ${JSON.stringify(await this.getData(), null, 2)}
_______________________________________
    `;


    console.log(output);
  }


  /**
   * Updates the display options of the weather application by merging the provided
   * partial options with the existing display options. The updated display options
   * are then saved to the module settings and the application is re-rendered.
   *
   * @param options - Partial display options to be merged with the current options.
   */
  public updateDisplayOptions(options: Partial<DisplayOptions>): void {
    this._displayOptions = {
      ...this._displayOptions,
      ...options
    }

    // save
    ModuleSettings.set(ModuleSettingKeys.displayOptions, this._displayOptions);

    this.render();
  }

  /**
   * Updates the current date/time showing in the weather dialog. Called for every world-time change.
   * Night City: restores the saved record for a previously visited date (never rerolls), rolls once for a
   * new date (unless paused), and refreshes the active strange events. Calls are serialized: if a call arrives
   * while one is running, only the latest pending date is processed afterwards.
   * 
   * @param currentDate the SimpleCalendar.DateData object that contains the current date
   * @param timestamp the world timestamp for currentDate (looked up if omitted)
   */
  public async updateDateTime(currentDate: SimpleCalendar.DateData | null, timestamp: number | null = null): Promise<void> {
    if (!currentDate)
      return;

    if (this._syncBusy) {
      this._pendingSync = { date: currentDate, timestamp };
      return;
    }

    this._syncBusy = true;
    try {
      await this.syncToDate(currentDate, timestamp ?? this.currentTimestamp());
    } catch (e) {
      console.error('simple-weather-night-city | date update failed', e);
    } finally {
      this._syncBusy = false;
      const pending = this._pendingSync;
      this._pendingSync = null;
      if (pending)
        await this.updateDateTime(pending.date, pending.timestamp);
    }
  }

  private async syncToDate(currentDate: SimpleCalendar.DateData, now: number | null): Promise<void> {
    // Freeze Display: nothing changes (weather, events, FX) while the date moves
    if (ModuleSettings.get(ModuleSettingKeys.nightCityFreeze)) {
      this.render();
      return;
    }

    const eventsChanged = this.refreshActiveEvents(now);
    const key = dateKey(currentDate);

    if (this._currentWeather?.nightCity?.key === key) {
      // same date - just the time changed
      this._currentWeather.date = currentDate;
      if (eventsChanged)
        await weatherEffects.activateFX(null, this.activeEventConditions());
    } else {
      const saved = this.records()[key];

      if (saved) {
        // revisit: restore exactly, never reroll or repost
        this._currentWeather = GenerateWeather.fromResult(currentDate, this.getSeason(), foundry.utils.deepClone(saved));
        await this.activateWeather(this._currentWeather, false);
      } else if (isClientGM() && !this._manualPause) {
        await this.rollForDate(currentDate, now, false);
      } else {
        // Pause Generation (or a player waiting for the GM): keep the displayed weather, update the date
        if (this._currentWeather)
          this._currentWeather.date = currentDate;
        if (eventsChanged)
          await weatherEffects.activateFX(null, this.activeEventConditions());
      }
    }

    // v0.3.4: strange events that start later in their day are announced when the in-game time reaches them
    await this.announceDueEvents(now);

    this.render();
  }

  /**
   * Sets the current weather from the last saved weather. Called at startup, and by player clients when the
   * GM updates the settings. Never generates: Night City weather is keyed by calendar date, so generation
   * happens when Simple Calendar reports the date (this is what keeps a reload from rerolling today).
  */
  public async setWeather(): Promise<void> {
    const weatherData = ModuleSettings.get(ModuleSettingKeys.lastWeatherData);

    if (weatherData?.nightCity) {
      log(false, 'Using saved weather data');
      this._currentWeather = weatherData;
      this.refreshActiveEvents(this.currentTimestamp());
      void weatherEffects?.activateFX(weatherData, this.activeEventConditions());
    } else {
      log(false, 'No saved Night City weather yet');
    }

    this.render();
  }

  /**
   * Rolls new weather for a date, saves it as that date's record and activates it.
   * @param overwrite true for an explicit regenerate; false only fills a date with no record
   */
  private async rollForDate(currentDate: SimpleCalendar.DateData, now: number | null, overwrite: boolean): Promise<void> {
    if (!isClientGM())
      return;

    const key = dateKey(currentDate);
    const records = this.records();

    if (!overwrite && records[key]) {
      // another code path saved this date first - use it
      this._currentWeather = GenerateWeather.fromResult(currentDate, this.getSeason(), foundry.utils.deepClone(records[key]));
      await this.activateWeather(this._currentWeather, false);
      return;
    }

    const weather = GenerateWeather.generateWeather(this.generationSeason(), currentDate);
    const result = weather.nightCity as NightCityResult;

    // v0.3.4: the day's weather is pre-rolled for the whole day. Strange Weather lasting minutes or hours starts at
    //    a rolled hour (1d24-1); day-long events start at midnight. Until it starts, chat and the window only say
    //    "Strange Weather"; the details are announced when the in-game time reaches the start.
    let pendingNote = '';
    if (result.strange) {
      scheduleStrange(result, calendarFns, () => die(24));
      const started = Number.isFinite(now) && (now as number) >= (result.strange.startTimestamp as number);
      result.strange.announced = started;
      if (!started)
        pendingNote = `Hidden from players until it starts: <b>${result.condition}</b> at ${this.formatTimestamp(result.strange.startTimestamp)}, lasting ${result.strange.amount} ${result.strange.unit}.`;
    }
    await this.saveRecord(result, now);

    this._currentWeather = weather;
    this.refreshActiveEvents(now);

    // chat: automatically only for a newly generated date, or an explicit regenerate
    await this.activateWeather(weather, true, { pendingNote });
  }

  /** "June 25, 2046 09:00" for a timestamp (empty if Simple Calendar can't format it). */
  private formatTimestamp(ts: number | undefined): string {
    try {
      const d = SimpleCalendar.api.timestampToDate(ts as number);
      return d?.display ? `${d.display.date} ${d.display.time}` : '';
    } catch {
      return '';
    }
  }

  /**
   * Announce strange events whose start time has been reached: public weather post naming the event, GM reminder,
   * and (through the active-event refresh) FX and sound. Each record is announced once; an event that was skipped
   * entirely (time jumped past its end) is marked without a post.
   */
  private async announceDueEvents(now: number | null): Promise<void> {
    if (!isClientGM() || !Number.isFinite(now))
      return;
    const due = dueAnnouncements(this.records(), now as number, calendarFns);
    if (!due.length)
      return;
    const records = foundry.utils.deepClone(this.records());
    for (const { record } of due)
      records[record.key].strange.announced = true;
    await ModuleSettings.set(ModuleSettingKeys.nightCityRecords, records);

    for (const { record, ended } of due) {
      if (this._currentWeather?.nightCity?.key === record.key)
        this._currentWeather.nightCity = foundry.utils.deepClone(records[record.key]);
      if (ended || !ModuleSettings.get(ModuleSettingKeys.outputWeatherToChat))
        continue;
      const weather = GenerateWeather.fromResult(this._currentWeather?.date ?? null, this.getSeason(), foundry.utils.deepClone(records[record.key]));
      await GenerateWeather.outputWeatherToChat(weather, [], { begins: true });
    }

    this.refreshActiveEvents(now);
    await weatherEffects.activateFX(this._currentWeather ?? null, this.activeEventConditions());
    if (this._currentWeather)
      await ModuleSettings.set(ModuleSettingKeys.lastWeatherData, this._currentWeather);
  }

  /** Adds event timestamps (for strange weather) and saves the record for its date. */
  private async saveRecord(result: NightCityResult, now: number | null): Promise<void> {
    if (result.strange && Number.isFinite(now) && !Number.isFinite(result.strange.startTimestamp))
      stampEvent(result, now as number, calendarFns);

    const records = foundry.utils.deepClone(this.records());
    records[result.key] = foundry.utils.deepClone(result);
    await ModuleSettings.set(ModuleSettingKeys.nightCityRecords, records);
  }

  private records(): Record<string, NightCityResult> {
    return (ModuleSettings.get(ModuleSettingKeys.nightCityRecords) || {}) as Record<string, NightCityResult>;
  }

  private currentTimestamp(): number | null {
    try {
      const ts = SimpleCalendar.api.timestamp();
      return Number.isFinite(ts) ? ts : null;
    } catch {
      return null;
    }
  }

  private currentCalendarDate(): SimpleCalendar.DateData | null {
    try {
      return SimpleCalendar.api.timestampToDate(SimpleCalendar.api.timestamp());
    } catch {
      return this._currentWeather?.date || null;
    }
  }

  /** Recalculate active strange events at `now`; returns true if the set changed. */
  private refreshActiveEvents(now: number | null): boolean {
    let events: ActiveEvent[] = [];
    try {
      if (Number.isFinite(now))
        events = activeEvents(this.records(), now as number, calendarFns);
    } catch (e) {
      console.error('simple-weather-night-city | event calculation failed', e);
    }

    this._activeEvents = events;
    const signature = eventSignature(events);
    const changed = signature !== this._eventSignature;
    this._eventSignature = signature;
    return changed;
  }

  private activeEventConditions(): string[] {
    return this._activeEvents.map((e) => e.condition);
  }

  private describeEvent(event: ActiveEvent): { key: string, condition: string, title: string, meta: string } {
    let ends = '';
    try {
      const end = SimpleCalendar.api.timestampToDate(event.end);
      ends = end?.display ? `${end.display.date} ${end.display.time}` : '';
    } catch {
      ends = '';
    }
    return { key: event.key, condition: event.condition, title: `Active: ${event.condition}`, meta: `Lasts ${event.duration}${ends ? ` | ends ${ends}` : ''}` };
  }

  private currentDescription(): string {
    if (!this._currentWeather)
      return '';

    const nightCity = this._currentWeather.nightCity;
    if (nightCity?.strange?.announced === false)
      return 'Strange Weather';   // v0.3.6: the GM's details go on their own line (upcomingNote)
    if (nightCity?.strange && !this._activeEvents.some((e) => e.key === nightCity.key))
      return `${nightCity.condition} (ended)`;

    return this._currentWeather.getDescription();
  }

  /** GM only: the pre-rolled Strange Weather that hasn't started yet, e.g. "Upcoming: Dust Storm at 16:00 (30 minutes)". */
  private upcomingNote(): string {
    const nightCity = this._currentWeather?.nightCity;
    if (!isClientGM() || nightCity?.strange?.announced !== false)
      return '';
    const at = this.formatTimestamp(nightCity.strange.startTimestamp).split(' ').pop();
    return `Upcoming: ${nightCity.condition} at ${at} (${nightCity.strange.amount} ${nightCity.strange.unit})`;
  }

  /** Original season selector: null when synced (the Night City tables then follow the calendar month). */
  private generationSeason(): Season | null {
    // the selector values are loaded in ready(), which can run after the first render or calendar update;
    //    until then read the saved values without caching them (caching here let checkSeasonSync() switch
    //    sync off before Simple Calendar had reported in)
    const sync = this._currentSeasonSync ?? ModuleSettings.get(ModuleSettingKeys.seasonSync);
    const season = this._currentSeason ?? ModuleSettings.get(ModuleSettingKeys.season);

    return sync === false && season != null ? season : null;
  }

  /** Season table used by the manual selectors. */
  private ncwSelectedSeason(): string {
    const season = this.generationSeason();
    if (season != null && SEASON_BY_SW_INDEX[season])
      return SEASON_BY_SW_INDEX[season];

    const month = this.currentCalendarDate()?.month ?? this._currentWeather?.date?.month ?? 0;
    return seasonForMonth(month);
  }

  /** Fill the four Night City selectors for the selected season and keep the GM's choices across re-renders. */
  private ncwPopulateSelectors(html: JQuery<HTMLElement>): void {
    const table = SEASONS[this.ncwSelectedSeason()];
    if (!table)
      return;

    const fill = (id: string, labels: string[], selected: number) => {
      const select = html.find(id);
      if (!select.length)
        return;
      select.empty();
      labels.forEach((label, index) => select.append(new Option(`${index+1}. ${label}`, String(index))));
      select.val(String(selected < labels.length ? selected : 0));
    };

    fill('#ncw-temp', table.temperature.map((t) => `${t[0]} (${t[1]}°C)`), this._ncwSelection.temperature);
    fill('#ncw-condition', [...table.condition].map((c) => c === 'Strange' ? 'Strange Weather' : c), this._ncwSelection.condition);
    fill('#ncw-strange', STRANGE.map((c) => c === 'Temperature Extreme' ? 'Cold Snap / Heat Wave' : c), this._ncwSelection.strange);
    fill('#ncw-duration', [...DURATION_LABELS], this._ncwSelection.durationTable);

    const toggle = () => {
      const strange = Number(html.find('#ncw-condition').val()) === 5;
      html.find('#ncw-strange,#ncw-duration').prop('disabled', !strange);
    };

    const remember = (id: string, field: keyof WeatherApplication['_ncwSelection']) => {
      html.find(id).on('change', (event: JQuery.ChangeEvent) => {
        this._ncwSelection[field] = Number((event.target as HTMLSelectElement).value) || 0;
        toggle();
      });
      // compact Simple Calendar re-renders on key presses; don't let them reach it
      html.find(id).on('keydown keyup', (e: JQuery.Event) => { e.stopPropagation(); });
    };

    remember('#ncw-temp', 'temperature');
    remember('#ncw-condition', 'condition');
    remember('#ncw-strange', 'strange');
    remember('#ncw-duration', 'durationTable');
    toggle();
  }

  /** Apply the manual selection to the current date and post it to chat like newly rolled weather (v0.3.3). A manual strange event starts now. */
  private async setNightCityManualWeather(): Promise<void> {
    if (!isClientGM())
      return;

    const date = this.currentCalendarDate();
    if (!date) {
      ui.notifications?.warn('Night City Weather: Simple Calendar date unavailable');
      return;
    }

    const sel = this._ncwSelection;
    const faces = { temperature: sel.temperature + 1, condition: sel.condition + 1, strange: sel.strange + 1, durationTable: sel.durationTable + 1 };
    const weather = GenerateWeather.createManual(date, this.ncwSelectedSeason(), faces);
    const now = this.currentTimestamp();

    await this.saveRecord(weather.nightCity as NightCityResult, now);
    this._currentWeather = weather;
    this.refreshActiveEvents(now);
    await this.activateWeather(weather, true);
    this.render();
  }

  /**
   * GM: end an active strange event now (it keeps its record; only its end time moves to the current in-game time).
   * Revisiting an earlier time inside its original window still shows it, which matches the history.
   */
  public async endStrangeEvent(key: string): Promise<void> {
    if (!isClientGM())
      return;
    const now = this.currentTimestamp();
    const records = foundry.utils.deepClone(this.records());
    const record = records[key];
    if (!record?.strange || !Number.isFinite(now))
      return;
    const window = eventWindow(record, calendarFns);
    if (!window || (now as number) >= window.end)
      return;
    record.strange.startTimestamp = window.start;
    record.strange.endTimestamp = Math.max(window.start, now as number);
    (record.strange as any).endedEarly = true;
    await ModuleSettings.set(ModuleSettingKeys.nightCityRecords, records);

    if (this._currentWeather?.nightCity?.key === key)
      this._currentWeather.nightCity = foundry.utils.deepClone(record);
    this.refreshActiveEvents(now);
    await weatherEffects.activateFX(this._currentWeather ?? null, this.activeEventConditions());
    if (this._currentWeather)
      await ModuleSettings.set(ModuleSettingKeys.lastWeatherData, this._currentWeather);
    this.render();
  }

  /**
   * Night City has no climate/humidity/hex cells, so the upstream API call can't be honoured.
   * @internal
   */
  public setSpecificWeather(): void {
    ui.notifications?.warn('Night City Weather: runWeather() is not available; use the manual selectors instead.');
  }

  
/**
 * Marks the calendar as present and triggers a re-render of the application.
 */
  public activateCalendar(): void {
    this._calendarPresent = true;

    this.render();
  }

  
  /**
   * Activates the given weather data; output to chat (if requested and enabled), display FX, save to calendar
   * notes if enabled, and save as the last weather (which also updates player clients).
   * @param weatherData the WeatherData to activate
   * @param postToChat true only for newly rolled weather (new date or explicit regenerate)
   */
  private async activateWeather(weatherData: WeatherData, postToChat: boolean, chatOptions: { pendingNote?: string } = {}): Promise<void> {
    if (isClientGM()) {
      // Output to chat if enabled
      if (postToChat && ModuleSettings.get(ModuleSettingKeys.outputWeatherToChat)) {
        await GenerateWeather.outputWeatherToChat(weatherData, this.otherActiveEvents(weatherData), chatOptions);
      }

      // activate special effects
      await weatherEffects.activateFX(weatherData, this.activeEventConditions());

      // if we're saving to the calendar, do that
      if (ModuleSettings.get(ModuleSettingKeys.storeInSCNotes)) {
        await this.saveWeatherToCalendarNote(weatherData);
      }

      // save 
      await ModuleSettings.set(ModuleSettingKeys.lastWeatherData, weatherData);        
    }
  }

  /** Active strange events other than the one rolled for this weather's own date. */
  private otherActiveEvents(weatherData: WeatherData | null): ActiveEvent[] {
    return this._activeEvents.filter((e) => e.key !== weatherData?.nightCity?.key);
  }

  // save the weather to a calendar note
  private async saveWeatherToCalendarNote(weatherData: WeatherData): Promise<void> {
    const noteTitle = 'Simple Weather - Daily Weather';

    // is simple calendar present?
    if (!this._simpleCalendarInstalled || !weatherData?.date) {
      return;
    }

    // remove any previous note for the day
    const notes = SimpleCalendar.api.getNotesForDay(weatherData.date.year, weatherData.date.month, weatherData.date.day);
    for (let i=0; i<notes.length; i++) {
      if (notes[i]) {
        const note = notes[i] as StoredDocument<JournalEntry>;
        const flagData = note.getFlag(moduleJson.id, SC_NOTE_WEATHER_FLAG_NAME) as WeatherData;

        // if it has the flag, it's a prior weather entry - delete it
        if (flagData) {
          await SimpleCalendar.api.removeNote((notes[i] as StoredDocument<JournalEntry>).id);
        }
      }
    }

    // add a new one
    const noteContent = `Todays weather: ${weatherData.getTemperature(ModuleSettings.get(ModuleSettingKeys.useCelsius))} -  ${weatherData.getDescription() }`;
    const theDate = { year: weatherData.date.year, month: weatherData.date.month, day: weatherData.date.day};

    // create the note and store the weather detail as a flag
    const newNote = await SimpleCalendar.api.addNote(noteTitle, noteContent, theDate, theDate, true);
    await newNote?.setFlag(moduleJson.id, SC_NOTE_WEATHER_FLAG_NAME, weatherData);
  }

  // access the current selections
  public getSeason(): Season | null {
    if (this._currentSeasonSync) {
      // if the season selector is set to "sync", then pull it off the date instead
      // (Night City: fall back to the calendar month when the calendar's seasons have no standard icon)
      const fromCalendar = this._currentWeather?.simpleCalendarSeason ?? null;
      if (fromCalendar != null)
        return fromCalendar;
      const month = this._currentWeather?.date?.month;
      if (month == null)
        return null;
      const index = SEASON_BY_SW_INDEX.indexOf(seasonForMonth(month));
      return index >= 0 ? index as Season : null;
    } else {
      return this._currentSeason;
    }
  }

  private onWeatherRegenerateClick = (event): void => {
    event.preventDefault();

    void this.regenerateWeather();
  };

  // just output the current weather to the chat again
  private onChatRepost = (event): void => {
    event.preventDefault();

    if (isClientGM() && this._currentWeather) {
      void GenerateWeather.outputWeatherToChat(this._currentWeather, this.otherActiveEvents(this._currentWeather));
    }
  };

  /** Explicit regenerate (button or keybinding): rerolls the current date, replaces its record and posts once. */
  public async regenerateWeather() {
    if (isClientGM() && !this._manualPause) {
      const date = this.currentCalendarDate();
      if (!date)
        return;

      await this.rollForDate(date, this.currentTimestamp(), true);
      this.render();
    }
  }

  private onSeasonSelectChange = (event): void => {
    // save the value - we don't regenerate because we might be changing other settings, too, and don't want to trigger a bunch of chat messages
    const target = event.originalEvent?.target as HTMLSelectElement;
    if (target.value === 'sync') {
      this._currentSeasonSync = true;
      this._currentSeason = Number(this._currentWeather?.simpleCalendarSeason ?? this._currentSeason ?? 0);
    } else {
      this._currentSeasonSync = false;
      this._currentSeason = Number(target.value);
    }

    ModuleSettings.set(ModuleSettingKeys.seasonSync, this._currentSeasonSync);
    ModuleSettings.set(ModuleSettingKeys.season, this._currentSeason);

    // render to update the icon and the manual weather list
    this.render(false);
  };

  private onManualPauseChange = (event): void => {
    this.manualPauseToggle();
  };

  public manualPauseToggle() {
    if (isClientGM()) {
      this._manualPause = !this._manualPause;
      ModuleSettings.set(ModuleSettingKeys.manualPause, this._manualPause);

      // if we're turning it on, hide the weather bars
      if (this._manualPause) {
        this.updateDisplayOptions({
          ...this._displayOptions,
          biomeBar: false,
          seasonBar: false,
        })
      }

      this.render();
    }
  }

  private onToggleSeasonBar = (): void => {
    this._displayOptions.seasonBar = !this._displayOptions.seasonBar;

    this.updateDisplayOptions(this._displayOptions);
  }

  private onToggleManualBar = (): void => {
    this._displayOptions.manualBar = !this._displayOptions.manualBar;

    this.updateDisplayOptions(this._displayOptions);
  }

  private onToggleFX = async (): Promise<void> => {
    await this.toggleFX();
  }

  public async toggleFX() {
    if (isClientGM()) {
      await weatherEffects.setFxActive(!weatherEffects.fxActive);
      this.render();
    }
  }

  public async setFXActive(value: boolean) {
    if (isClientGM()) {
      await weatherEffects.setFxActive(value);
      this.render();
    }
  }

  private onSubmitWeatherClick = (): void => {
    void this.setNightCityManualWeather();
  }

  // get the class to apply to get the proper icon by season
  private currentSeasonClass = function(): string { 
    switch (this.getSeason()) {
      case Season.Fall: 
        return 'fa-leaf fall';
      
      case Season.Winter: 
        return 'fa-snowflake winter';
      
      case Season.Spring: 
        return 'fa-seedling spring';
      
      case Season.Summer: 
        return 'fa-sun summer';
    }

    return '';
  }

  /** Collapse to / expand from the compact strip (per client, kept in the display options). */
  public setCompact(compact: boolean): void {
    this.updateDisplayOptions({ compact });
  }

  /** Font Awesome icon for the compact strip. */
  private compactIcon(): string {
    const nightCity = this._currentWeather?.nightCity;
    if (!nightCity)
      return 'fa-cloud-sun';
    if (nightCity.strange?.announced === false)
      return 'fa-circle-question';
    const c = String(nightCity.condition).toLowerCase();
    if (c === 'clear') return 'fa-sun';
    if (c === 'overcast') return 'fa-cloud';
    if (c === 'flooding') return 'fa-water';
    if (c.startsWith('light rain') || c === 'blood rain' || c === 'acid rain') return 'fa-cloud-rain';
    if (c.startsWith('heavy rain')) return 'fa-cloud-showers-heavy';
    if (c === 'deadly thunderstorm') return 'fa-cloud-bolt';
    if (c === 'radioactive windstorm') return 'fa-radiation';
    if (c === 'inversion smog') return 'fa-smog';
    if (c === 'ash storm' || c === 'dust storm') return 'fa-wind';
    if (c === 'cold snap') return 'fa-snowflake';
    if (c === 'heat wave') return 'fa-temperature-high';
    if (c === 'blackout') return 'fa-plug-circle-xmark';
    return 'fa-cloud-sun';
  }

  // ---- v0.3.7: attached mode sits directly below the Simple Calendar window and follows it
  private _scObserved: HTMLElement | null = null;
  private _scMutation: MutationObserver | null = null;
  private _scResize: ResizeObserver | null = null;
  private _windowResizeHooked = false;

  /** Re-attach observers if Simple Calendar's window changed, then reposition. Safe to call any time. */
  public calendarMoved(): void {
    if (!this._attachedMode || typeof document === 'undefined')
      return;
    const sc = document.getElementById(SC_ID_FOR_WINDOW_WRAPPER);
    if (sc !== this._scObserved) {
      this._scMutation?.disconnect();
      this._scResize?.disconnect();
      this._scObserved = sc;
      if (sc) {
        this._scMutation = new MutationObserver(() => this.positionBelowCalendar());
        this._scMutation.observe(sc, { attributes: true, attributeFilter: ['style', 'class'] });
        if (typeof ResizeObserver !== 'undefined') {
          this._scResize = new ResizeObserver(() => this.positionBelowCalendar());
          this._scResize.observe(sc);
        }
      }
    }
    if (!this._windowResizeHooked && typeof window !== 'undefined') {
      this._windowResizeHooked = true;
      window.addEventListener('resize', () => this.positionBelowCalendar());
    }
    this.positionBelowCalendar();
  }

  /** Put our window directly under Simple Calendar's window, same left edge and width; hide it while SC is closed. */
  private positionBelowCalendar(): void {
    const el = document.getElementById(this._windowID);
    if (!el)
      return;
    const sc = document.getElementById(SC_ID_FOR_WINDOW_WRAPPER);
    const visible = !!sc && sc.isConnected && getComputedStyle(sc).display !== 'none' && !sc.classList.contains('minimized');
    el.classList.toggle('ncw-no-calendar', !visible);
    if (!visible || !sc)
      return;
    const r = sc.getBoundingClientRect();
    el.style.position = 'fixed';
    el.style.left = `${Math.round(r.left)}px`;
    el.style.top = `${Math.round(r.bottom)}px`;
    el.style.bottom = 'auto';
    el.style.width = `${Math.round(r.width)}px`;
    el.style.zIndex = String(Number(getComputedStyle(sc).zIndex) || 30);
  }

  // override this function to handle the attached case: our own element in the page body, kept below
  //    Simple Calendar (v0.3.7; it used to be a side panel inside Simple Calendar's window)
  override _injectHTML(html: JQuery<HTMLElement>) {
    if (this._attachedMode) {
      if (this._attachModeHidden) {
        $('#swr-fsc-container').remove();
        return;
      }
      if ($('#swr-fsc-container').length)
        $('#swr-fsc-container').replaceWith(html);
      else
        $('body').append(html);
      queueMicrotask(() => this.calendarMoved());
    } else {
      super._injectHTML(html);
    }
  }

}

export {
  weatherApplication,
  WeatherApplication,
  updateWeatherApplication
}