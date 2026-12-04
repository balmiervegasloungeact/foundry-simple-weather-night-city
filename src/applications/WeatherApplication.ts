import moduleJson from '@module';

import { log } from '@/utils/log';

import { WindowPosition } from '@/window/WindowPosition';
import { WindowDrag } from '@/window/windowDrag';
import { WeatherData } from '@/weather/WeatherData';
import { SelectOption, seasonSelections, biomeSelections, Climate, climateSelections, Humidity, humiditySelections, Season, biomeMappings, HexFlowerCell } from '@/weather/climateData';
import { weatherDescriptions } from '@/weather/weatherMap';
import { getManualOptionsBySeason, ManualOption, } from '@/weather/manualWeather';
import { ModuleSettingKeys } from '@/settings/ModuleSettings';
import { isClientGM } from '@/utils/game';
import { GenerateWeather } from '@/weather/weatherGeneration';
import { ModuleSettings } from '@/settings/ModuleSettings';
import { weatherEffects } from '@/weather/WeatherEffects';
import { DisplayOptions } from '@/types/DisplayOptions';
import { Forecast } from '@/weather/Forecast';
import { SEASONS, STRANGE, seasonForMonth } from '@/weather/nightCityRules.mjs';
import { cleanDate } from '@/utils/calendar';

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
  activeNightCityEvents: string[],
  currentSeasonClass: string,
  biomeSelections: SelectOption[],
  seasonSelections: SelectOption[],
  humiditySelections: SelectOption[],
  climateSelections: SelectOption[],
  manualSelections: {
    value: string;
    text: string;
    valid: boolean;
  }[],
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
  windowPosition: WindowPosition,
  containerPosition: string,
  hideDialog: boolean,
  showForecast: boolean,
  forecasts: Forecast[],
}


// classes for Simple Calendar injection
// no  dot or # in front
const SC_CLASS_FOR_TAB_EXTENDED = 'fsc-c';    // open the search panel and find the siblings that are the panels and see what the different code is on search
const SC_CLASS_FOR_TAB_CLOSED = 'fsc-d';    // look at the other siblings or close search and see what changes
const SC_CLASS_FOR_TAB_WRAPPER = 'fsc-of';   // the siblings that are tabs all have it - also needs to go in .scss
const SC_ID_FOR_WINDOW_WRAPPER = 'fsc-if';  // it's the top-level one with classes app, window-app, simple-calendar

// flag name for storing daily weather on SC notes
const SC_NOTE_WEATHER_FLAG_NAME = 'dailyWeather';

class WeatherApplication extends Application {
  private _currentWeather: WeatherData;
  private _displayOptions: DisplayOptions;
  private _calendarPresent = false;   // is simple calendar present?
  private _manualPause = false;
  private _attachedMode = false;
  private _attachModeHidden = true;   // like _currentlyHidden but have to track separately because that's for managing ready state not popup state
  private _simpleCalendarInstalled = false;

  private _currentClimate: Climate;
  private _currentHumidity: Humidity;
  private _currentBiome: string;
  private _currentSeason: Season; 
  private _currentSeasonSync: boolean;
  private _windowID = 'swr-container';
  private _windowDragHandler = new WindowDrag();
  private _windowPosition: WindowPosition;
  private _currentlyHidden = false;  // for toggling... we DO NOT save this state

  constructor() {
    super();

    log(false, 'WeatherApplication construction');

    // set the initial display
    this._displayOptions = ModuleSettings.get(ModuleSettingKeys.displayOptions) || { dateBox: false, weatherBox: true, biomeBar: true, seasonBar: true }    

    // get attached mode
    this._attachedMode = ModuleSettings.get(ModuleSettingKeys.attachToCalendar) || false;
    this._attachModeHidden = true;

    // assume no SC unless told otherwise
    this._simpleCalendarInstalled = false;

    // get whether the manual pause is on
    this._manualPause = ModuleSettings.get(ModuleSettingKeys.manualPause || false);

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
      weekday: this._currentWeather?.date ? this._currentWeather.date.weekdays[this._currentWeather.date.dayOfTheWeek] : '',
      currentTemperature: this._currentWeather?.nightCity ? `${this._currentWeather.nightCity.celsius}°C` : (this._currentWeather ? this._currentWeather.getTemperature(ModuleSettings.get(ModuleSettingKeys.useCelsius)) : ''),
      currentDescription: this._currentWeather ? this._currentWeather.getDescription() : '',
      activeNightCityEvents: this.getActiveNightCityEvents(),
      currentSeasonClass: this.currentSeasonClass(),
      biomeSelections: biomeSelections,
      seasonSelections: seasonSelections,
      humiditySelections: humiditySelections,
      climateSelections: climateSelections,
      manualSelections: getManualOptionsBySeason(this._currentSeason, this._currentClimate, this._currentHumidity),
      selectedManualOption: this.getSelectedManualOption() || getManualOptionsBySeason(this._currentSeason, this._currentClimate, this._currentHumidity)[0],
      displayOptions: this._displayOptions,
      hideCalendar: this._attachedMode || !this._calendarPresent || !this._displayOptions.dateBox,
      hideCalendarToggle: this._attachedMode || !this._calendarPresent,
      hideWeather: !this._attachedMode && this._calendarPresent && !this._displayOptions.weatherBox,  // can only hide weather if calendar present and setting is off
      hideFXToggle: !weatherEffects.useFX,
      manualPause: this._manualPause,
      fxActive: weatherEffects.fxActive,
      useCelsius: ModuleSettings.get(ModuleSettingKeys.useCelsius),
      attachedMode: this._attachedMode,
      showAttached: this._attachedMode && !this._attachModeHidden,
      SCContainerClasses: !this._attachedMode ? '' : `${SC_CLASS_FOR_TAB_WRAPPER} sc-right ${SC_CLASS_FOR_TAB_EXTENDED}`,
      windowPosition: this._attachedMode ? { bottom: 0, left: 0 } : this._windowPosition,
      containerPosition: this._attachedMode ? 'relative' : 'fixed',
      // For attached mode, we only hide if _attachModeHidden is true
      // For non-attached mode, we hide if _currentlyHidden is true or if the user is not a GM and dialogDisplay is false
      hideDialog: (this._attachedMode && this._attachModeHidden) || 
                 (!this._attachedMode && (this._currentlyHidden || !(isClientGM() || ModuleSettings.get(ModuleSettingKeys.dialogDisplay)))),

      showForecast: false,
      forecasts: [],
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
      html.find('#swr-climate-selection').val(this._currentClimate);
      html.find('#swr-humidity-selection').val(this._currentHumidity);
      
      if (this._currentSeasonSync) {
        html.find('#swr-season-selection').val('sync');
      } else {
        html.find('#swr-season-selection').val(this._currentSeason);
      }

      html.find('#swr-biome-selection').val(this._currentBiome);  // do this last, because setting climate/humidity clears it

      html.find('#swr-weather-refresh').on('click', this.onWeatherRegenerateClick);
      html.find('#swr-chat-repost').on('click', this.onChatRepost);
      html.find('#swr-biome-selection').on('change', this.onBiomeSelectChange);
      html.find('#swr-climate-selection').on('change', this.onClimateSelectChange);
      html.find('#swr-humidity-selection').on('change', this.onHumiditySelectChange);
      html.find('#swr-season-selection').on('change', this.onSeasonSelectChange);

      html.find('#swr-manual-pause').on('change', this.onManualPauseChange);

      // toggle buttons
      html.find('#swr-season-bar-toggle').on('mousedown', this.onToggleSeasonBar);
      html.find('#swr-biome-bar-toggle').on('mousedown', this.onToggleBiomeBar);
      html.find('#swr-manual-bar-toggle').on('mousedown', this.onToggleManualBar);
      html.find('#swr-fx-toggle').on('mousedown', this.onToggleFX);

      // validation
      // we need to abort keyup/keydown  because simple calendar in compact mode re-renders on every keydown, which then loses our input and eventhandler
      html.find('#swr-manual-temperature').on('keydown', (e: JQuery.KeyDownEvent) => { e.stopPropagation(); });
      html.find('#swr-manual-temperature').on('keyup', (e: JQuery.KeyUpEvent) => { e.stopPropagation(); });


      // buttons
      html.find('#swr-manual-submit').on('click', this.onSubmitWeatherClick);

      // select


      // if we're in manual mode and there's no temp, set it
      const tempElement = html.find('#swr-manual-temperature');
      if (tempElement && !tempElement.val()) {

      }

      // watch for sc calendar to open a different panel
      if (this._attachedMode) {
        const observer = new MutationObserver((mutations) => {
          mutations.forEach((mutation) => {
            if (mutation.attributeName === 'class' && $(mutation.target).hasClass(SC_CLASS_FOR_TAB_EXTENDED) && 
                $(mutation.target).hasClass(SC_CLASS_FOR_TAB_WRAPPER) && ((mutation.target as HTMLElement).id!='swr-fsc-container')) {
                // Class SC_CLASS_FOR_TAB_EXTENDED has been added to another panel (opening it), so turn off ours
                this._attachModeHidden = true;
                $('#swr-fsc-container').remove();
            }
          });
        });

        // attach the observer to the right element
        const element: JQuery<HTMLElement> | HTMLElement = $(`#${SC_ID_FOR_WINDOW_WRAPPER} .window-content`).find(`.${SC_CLASS_FOR_TAB_WRAPPER}`).last().parent();
        if (element && element.length>0) {
          const target = element.get(0);
          observer.observe(target as Node, { attributes: true, childList: true, subtree: true });
        }
      }
    }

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
    // GM-only
    if (isClientGM()) {
      // load the values from settings if missing
      if (this._currentClimate == undefined)
        this._currentClimate = ModuleSettings.get(ModuleSettingKeys.climate);

      if (this._currentHumidity == undefined)
        this._currentHumidity = ModuleSettings.get(ModuleSettingKeys.humidity);

      if (this._currentSeason == undefined)
        this._currentSeason = ModuleSettings.get(ModuleSettingKeys.season);

      if (this._currentSeasonSync == undefined)
        this._currentSeasonSync = ModuleSettings.get(ModuleSettingKeys.seasonSync);

      if (this._currentBiome == undefined)
        this._currentBiome = ModuleSettings.get(ModuleSettingKeys.biome);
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
simple-weather DEBUG OUTPUT
_______________________________________
isGM: ${isClientGM()}
// displayOptions: ${JSON.stringify(this._displayOptions, null, 2)}
dialogDisplay: ${ModuleSettings.get(ModuleSettingKeys.dialogDisplay)}
calendarPresent: ${this._calendarPresent}
manualPause: ${this._manualPause}
currentClimate: ${this._currentClimate}
currentHumidity: ${this._currentHumidity}
currentBiome: ${this._currentBiome}
currentSeason: ${this._currentSeason}
currentSeasonSync: ${this._currentSeasonSync}
SW version: ${game.modules.get('simple-weather')?.version},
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
   * Updates the current date/time showing in the weather dialog.  Generates new weather if the date has changed.
   * 
   * @param currentDate the SimpleCalendar.DateData object that contains the current date
   */
  /** The DLC allows ongoing strange events alongside independently rolled daily conditions. */
  private getActiveNightCityEvents(): string[] {
    const date = this._currentWeather?.date;
    if (!date) return [];
    const api = (globalThis as any).SimpleCalendar?.api;
    if (!api?.dateToTimestamp) return [];
    const startOfDay = (d:any) => api.dateToTimestamp({year:d.year,month:d.month,day:d.day,hour:0,minute:0,seconds:0});
    const now = startOfDay(date);
    const records = game.settings.get(moduleJson.id,'nightCityRecords') as Record<string,any>;
    return Object.values(records).flatMap(record => {
      if (!record?.strange) return [];
      const d = record.date || (() => {const [year,month,day]=record.key.split(':').map(Number);return {year,month,day};})();
      const begin = startOfDay(d);
      const duration = record.strange.amount * (record.strange.unit==='days'?86400:record.strange.unit==='hours'?3600:60);
      if (now < begin || now >= begin+duration) return [];
      return [`${record.condition} (started ${d.year}/${d.month+1}/${d.day+1}; ${record.strange.amount} ${record.strange.unit})`];
    });
  }

  private _syncBusy = false;
  private _pendingDate: SimpleCalendar.DateData | null = null;
  public async updateDateTime(currentDate: SimpleCalendar.DateData | null): Promise<void> {
    if (!currentDate) return;
    if (this._syncBusy) { this._pendingDate = currentDate; return; }
    this._syncBusy = true;
    try {
      const key = `${currentDate.year}:${currentDate.month}:${currentDate.day}`;
      const records = (game.settings.get(moduleJson.id, 'nightCityRecords') || {}) as Record<string, any>;
      const saved = records[key];
      if (game.settings.get(moduleJson.id,'nightCityFreeze')) { await this.render(); return; }
      if (saved) {
        const restored = new WeatherData(currentDate, this.getSeason(), null, null, null, saved.fahrenheit);
        restored.nightCity = saved;
        if (this._currentWeather?.nightCity?.key !== key || this._currentWeather.nightCity.condition !== saved.condition) {
          this._currentWeather = restored;
          await this.activateWeather(restored);
        }
      } else if (isClientGM() && !this._manualPause && !game.settings.get(moduleJson.id,'nightCityFreeze')) {
        await this.generateWeather(currentDate);
      } // Paused days without saved records retain the displayed weather and date.
      await this.render();
    } finally {
      this._syncBusy = false;
      const pending = this._pendingDate;
      this._pendingDate = null;
      if (pending) await this.updateDateTime(pending);
    }
  }

  /**
   * Sets the current weather. If the GM has saved weather data, this will load it.
   * If not, and the client is a GM, it will generate new weather. If not a GM, it
   * will not generate new weather.
   * 
   * Called from outside, to load the last weather from the settings.  Also called by player 
   * clients when GM updates the settings.
  */
  public async setWeather(): Promise<void> {
    const weatherData = ModuleSettings.get(ModuleSettingKeys.lastWeatherData);

    if (weatherData) {
      log(false, 'Using saved weather data');
      log(false, JSON.stringify(weatherData));

      this._currentWeather = weatherData;
      weatherEffects.activateFX(weatherData);
    } else if (isClientGM()) {
      log(false, 'No saved weather data - Generating weather');

      await this.generateWeather(null);
    } else {
      log(false, 'Non-GM loaded blank weather');
      log(false, JSON.stringify(game.user));
    }

    await this.render();
  }

  /**
   * Generates new weather based on the current settings and either the given date or today's date.
   * If the module is paused, it does nothing except update the date.  Otherwise, it generates
   * new weather based on the current settings and then activates that weather.
   * @param currentDate the date for which to generate weather, or null to use today's date
   */
  private async generateWeather(currentDate: SimpleCalendar.DateData | null): Promise<void> {
    // if we're paused, do nothing (except update the date)
    if (this._manualPause) {
      this._currentWeather.date = currentDate;
    } else {
      const season = this.getSeason();

      this._currentWeather = await GenerateWeather.generateWeather(
        this._currentClimate ?? Climate.Temperate, 
        this._currentHumidity ?? Humidity.Modest, 
        season ?? Season.Spring, 
        currentDate || (globalThis as any).SimpleCalendar?.api?.currentDateTime?.() || null,
        this._currentWeather || null
      );

      const generated = this._currentWeather.nightCity;
      if (generated) {
        const records = foundry.utils.deepClone(game.settings.get(moduleJson.id,'nightCityRecords')) as Record<string, any>;
        const first = !records[generated.key];
        records[generated.key] = generated;
        await game.settings.set(moduleJson.id,'nightCityRecords',records);
        if (first) await ChatMessage.create({content:`<b>Night City Weather</b><br>${generated.condition} · ${generated.celsius}°C`});
      }
      await this.activateWeather(this._currentWeather);
    }
  }

  /**
   * Generates weather for a specific manual weather option, temperature, and date.  Will prompt 
   * to overwrite forecasts but only if it's a "natural" "weather
   * 
   * @param currentDate The current date to use, or null if none.
   * @param temperature The temperature to use.
   * @param weatherIndex The index into the set of manual options.
   */
  /** Seasonal RAW manual selection; preserves the original application's rendering and FX path. */
  private async setNightCityManualWeather(): Promise<void> {
    const date = (globalThis as any).SimpleCalendar?.api?.currentDateTime?.() || this._currentWeather?.date;
    if (!date) { ui.notifications.warn('Simple Calendar date unavailable'); return; }
    const table = SEASONS[seasonForMonth(date.month)];
    const optionHTML = (items: string[]) => items.map((text,index) => `<option value="${index}">${index+1}. ${text}</option>`).join('');
    const temperatures = table.temperature.map(t => `${t[0]} · ${t[1]}°C`);
    const conditions = table.condition;
    const content = `<form><div class="form-group"><label>Temperature</label><select name="ncw-temp">${optionHTML(temperatures)}</select></div>
      <div class="form-group"><label>Current Conditions</label><select name="ncw-condition">${optionHTML(conditions)}</select></div>
      <div class="form-group"><label>Strange Weather</label><select name="ncw-strange" disabled>${optionHTML([...STRANGE])}</select></div>
      <div class="form-group"><label>Duration roll</label><select name="ncw-duration" disabled>${optionHTML(['1','2','3','4','5','6'])}</select></div></form>`;
    const hook = Hooks.on('renderDialog', (_dialog: any, html: JQuery) => {
      const select = html.find('[name=ncw-condition]');
      if (!select.length) return;
      const toggle = () => html.find('[name=ncw-strange],[name=ncw-duration]').prop('disabled', Number(select.val()) !== 5);
      select.on('change',toggle);toggle();Hooks.off('renderDialog',hook);
    });
    let choice: any;
    try { choice = await Dialog.prompt({title:'Night City Weather: Set Manually',content,callback:(html: JQuery) => ({
      temperatureRoll:Number(html.find('[name=ncw-temp]').val())+1,
      conditionRoll:Number(html.find('[name=ncw-condition]').val())+1,
      strangeRoll:Number(html.find('[name=ncw-strange]').val())+1,
      durationRoll:Number(html.find('[name=ncw-duration]').val())+1
    })}); } finally { Hooks.off('renderDialog',hook); }
    if (!choice) return;
    const rolls = [choice.temperatureRoll,choice.conditionRoll,choice.strangeRoll,choice.durationRoll];
    let i=0;
    const {generateNightCityWeather} = await import('@/weather/nightCityRules.mjs');
    const result = generateNightCityWeather({year:date.year,month:date.month,day:date.day}, () => { const index=i++; const sides=index===2?10:6; return ((rolls[index] || 1)-0.5)/sides; });
    const weather = new WeatherData(date,this.getSeason(),null,null,null,result.fahrenheit);
    weather.nightCity = result;
    this._currentWeather=weather;
    const records = foundry.utils.deepClone(game.settings.get(moduleJson.id,'nightCityRecords')) as Record<string, any>;
    records[result.key]=result;
    await game.settings.set(moduleJson.id,'nightCityRecords',records);
    await this.activateWeather(weather);
    await this.render();
  }

  /**
   * Generates weather for a specific climate, humidity, and hex flower cell.
   * 
   * @param climate The climate to use.
   * @param humidity The humidity to use.
   * @param hexFlowerCell The hex flower cell to use.
   * 
   * @remarks
   * This function is used by the weather generation options in the configuration window
   * to generate weather for a specific climate, humidity, and hex flower cell.
   * 
   * @internal
   */
  public setSpecificWeather(climate: Climate, humidity: Humidity, hexFlowerCell: HexFlowerCell): void {
    const season = this.getSeason();

    log(false, 'Running weather for ' + weatherDescriptions[climate][humidity][hexFlowerCell]);

    const result = GenerateWeather.createSpecificWeather(this._currentWeather?.date || null, climate, humidity, hexFlowerCell);
    if (result) {
      this._currentWeather = result;
      this.activateWeather(this._currentWeather);
      this.render();
    }
  }

  
/**
 * Marks the calendar as present and triggers a re-render of the application.
 */
  public activateCalendar(): void {
    this._calendarPresent = true;

    this.render();
  }

  
  /**
   * Activates the given weather data; saves to settings, output to chat, display FX, and save to calendar notes if enabled.
   * @param weatherData the WeatherData to activate
   */
  private async activateWeather(weatherData: WeatherData): Promise<void> {
    if (isClientGM()) {
      // Output to chat if enabled
      if (ModuleSettings.get(ModuleSettingKeys.outputWeatherToChat)) {
        GenerateWeather.outputWeatherToChat(weatherData);
      }

      // activate special effects
      await weatherEffects.activateFX(weatherData);

      // if we're saving to the calendar, do that
      if (ModuleSettings.get(ModuleSettingKeys.storeInSCNotes)) {
        await this.saveWeatherToCalendarNote(weatherData);
      }

      // save 
      await ModuleSettings.set(ModuleSettingKeys.lastWeatherData, this._currentWeather);        
    }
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

  // has the date part changed
  private hasDateChanged(currentDate: SimpleCalendar.DateData): boolean {
    const previous = this._currentWeather?.date;

    if ((!previous && currentDate) || (previous && !currentDate))
      return true;
    if (!previous && !currentDate) 
      return false;

    if (this.isDateTimeValid(currentDate)) {
      if (currentDate.day !== (previous as SimpleCalendar.DateData).day
          || currentDate.month !== (previous as SimpleCalendar.DateData).month
          || currentDate.year !== (previous as SimpleCalendar.DateData).year) {
        return true;
      }
    } 
    
    // if either matches or it's invalid (so we don't want to go around updating things)
    return false;
  }

  private isDateTimeValid(date: SimpleCalendar.DateData): boolean {
    if (this.isDefined(date.second) && this.isDefined(date.minute) && this.isDefined(date.day) &&
    this.isDefined(date.month) && this.isDefined(date.year)) {
      return true;
    }

    return false;
  }

  private isDefined(value: unknown) {
    return value !== undefined && value !== null;
  }

  // access the current selections
  public getSeason(): Season | null {
    if (this._currentSeasonSync) {
      // if the season selector is set to "sync", then pull it off the date instead
      return this._currentWeather.simpleCalendarSeason;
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

    if (isClientGM()) {
      GenerateWeather.outputWeatherToChat(this._currentWeather);
    }
  };

  public async regenerateWeather() {
    if (isClientGM()) {
      await this.generateWeather(this._currentWeather?.date || null);
      ModuleSettings.set(ModuleSettingKeys.lastWeatherData, this._currentWeather);        
      await this.render();
    }
  }

  private onSeasonSelectChange = (event): void => {
    // save the value - we don't regenerate because we might be changing other settings, too, and don't want to trigger a bunch of chat messages
    const target = event.originalEvent?.target as HTMLSelectElement;
    if (target.value === 'sync') {
      this._currentSeasonSync = true;
      this._currentSeason = Number(this._currentWeather.simpleCalendarSeason);
    } else {
      this._currentSeasonSync = false;
      this._currentSeason = Number(target.value);
    }

    ModuleSettings.set(ModuleSettingKeys.seasonSync, this._currentSeasonSync);
    ModuleSettings.set(ModuleSettingKeys.season, this._currentSeason);

    // render to update the icon and the manual weather list
    this.render(false);
  };

  private onClimateSelectChange = (event): void => {
    // save the value - we don't regenerate because we might be changing other settings, too, and don't want to trigger a bunch of chat messages
    const target = event.originalEvent?.target as HTMLSelectElement;
    this._currentClimate = Number(target.value)
    ModuleSettings.set(ModuleSettingKeys.climate, this._currentClimate);

    // set biome to blank because we adjusted manually
    jQuery(document).find('#swr-biome-selection').val('');
    this._currentBiome = '';
    ModuleSettings.set(ModuleSettingKeys.biome, '');

    // force the manual weather dropdown to regenerate
    this.render(false);
  };

  private onHumiditySelectChange = (event): void => {
    // save the value - we don't regenerate because we might be changing other settings, too, and don't want to trigger a bunch of chat messages
    const target = event.originalEvent?.target as HTMLSelectElement;
    this._currentHumidity = Number(target.value);
    ModuleSettings.set(ModuleSettingKeys.humidity, this._currentHumidity);

    // set biome to blank because we adjusted manually
    jQuery(document).find('#swr-biome-selection').val('');
    this._currentBiome = '';
    ModuleSettings.set(ModuleSettingKeys.biome, '');

    // force the manual weather dropdown to regenerate
    this.render(false);
  };

  private onBiomeSelectChange = (event): void => {
    const target = event.originalEvent?.target as HTMLSelectElement;

    // reset the climate and humidity selects (unless we pickee the blank)
    if (!target.value)
      return;

    const biomeMapping = biomeMappings[target.value];
    if (biomeMapping) {
      // save the value - we don't regenerate because we might be changing other settings, too, and don't want to trigger a bunch of chat messages
      this._currentBiome = target.value
      ModuleSettings.set(ModuleSettingKeys.biome, this._currentBiome);

      // update the other selects
      const climate = document.getElementById('swr-climate-selection') as HTMLSelectElement | null;
      if (climate) {
        climate.value = String(biomeMapping.climate);
        this._currentClimate = biomeMapping.climate;
        ModuleSettings.set(ModuleSettingKeys.climate, biomeMapping.climate);
      }
      
      const humidity = document.getElementById('swr-humidity-selection') as HTMLSelectElement | null;
      if (humidity) {
        humidity.value = String(biomeMapping.humidity);
        this._currentHumidity = biomeMapping.humidity;
        ModuleSettings.set(ModuleSettingKeys.humidity, biomeMapping.humidity);
      }
    }

    // force the manual weather dropdown to regenerate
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

  private onToggleBiomeBar = (): void => {
    this._displayOptions.biomeBar = !this._displayOptions.biomeBar;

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

  private onManualTempInput = (event?: JQuery.Event): void => {
    event?.stopPropagation()
    const btn = document.getElementById('swr-manual-submit') as HTMLButtonElement;

    btn.disabled = !this.isTempValid();
  }

  private isTempValid(): boolean {
    const input = document.getElementById('swr-manual-temperature') as HTMLInputElement;
    const inputValue = input?.value;

    // can only be a number
    return (/^-?[0-9]+$/.test(inputValue));
  }

  private onSubmitWeatherClick = (): void => { void this.setNightCityManualWeather(); };

  // returns the currently selected manual option in the dropdown (not necessarily what
  //   the current weather is)
  private getSelectedManualOption = (): {
      value: string;
      text: string;
      weather: ManualOption;
      temperature: number;
      valid: boolean;
  } | null => {
    // set the temperature  based on the selected option
    const select = document.getElementById('swr-manual-weather-selection') as HTMLSelectElement;

    if (!select) 
      return null;

    const selectedValue = select.value;
    const season = this.getSeason();

    if (season===null || !selectedValue)
      return null;

    // find the option
    return getManualOptionsBySeason(season, this._currentClimate, this._currentHumidity)[selectedValue];
  }

  private onManualWeatherChange = async (): Promise<void> => {
    const option = this.getSelectedManualOption();

    if (option==null)
      return;

    // fill in temp - but only for valid ones
    const temp = document.getElementById('swr-manual-temperature') as HTMLInputElement;
    if (option.valid) {
      if (ModuleSettings.get(ModuleSettingKeys.useCelsius)) {
        temp.value = Math.round((option.temperature-32)*5/9).toString();
      } else {
        temp.value = option.temperature.toString();
      }
    } else {
      temp.value = '';
    }

    // trigger as if we'd entered it - to update the button status
    this.onManualTempInput()

    await this.render();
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

  // override this function to handle the compact case
  override _injectHTML(html: JQuery<HTMLElement>) {
    if (this._attachedMode) {

      if (!this._attachModeHidden) {
        // turn off any existing calendar panels
        const existingPanels = $(`#${SC_ID_FOR_WINDOW_WRAPPER} .window-content`).find(`.${SC_CLASS_FOR_TAB_WRAPPER}.${SC_CLASS_FOR_TAB_EXTENDED}`);
        existingPanels.addClass(SC_CLASS_FOR_TAB_CLOSED).removeClass(SC_CLASS_FOR_TAB_EXTENDED);

        // if it's there we'll replace, otherwise we'll append
        if ($('#swr-fsc-container').length === 0) {
          // attach to the calendar
          const siblingPanels = $(`#${SC_ID_FOR_WINDOW_WRAPPER} .window-content`).find(`.${SC_CLASS_FOR_TAB_WRAPPER}.${SC_CLASS_FOR_TAB_CLOSED}`);
          siblingPanels.last().parent().append(html);
        } else {
          $('#swr-fsc-container').replaceWith(html);
        }
      } else {
        // hide it
        $('#swr-fsc-container').remove();
      }  
    } else {
      super._injectHTML(html);
    }
  }

  // load the next few days of forecasts to display
  public getForecasts(): Forecast[] { return []; }
}

export {
  weatherApplication,
  WeatherApplication,
  updateWeatherApplication
}