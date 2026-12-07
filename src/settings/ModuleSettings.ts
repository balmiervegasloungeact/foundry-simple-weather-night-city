import moduleJson from '@module';

import { WindowPosition } from '@/window/WindowPosition';
import { isClientGM, localize } from '@/utils/game';

/** v0.3.8: translation keys ('settings.x') are localized; plain text (Night City settings) is shown as written. */
const label = (text: string): string => (/^[\w.]+$/.test(text) ? localize(text) : text);
import { WeatherData, NightCityResult } from '@/weather/WeatherData';
import { DisplayOptions } from '@/types/DisplayOptions';

export enum ModuleSettingKeys {
  // displayed in settings
  // GM only
  dialogDisplay = 'dialogDisplay',   // can non-GM clients see the dialog box
  outputWeatherToChat = 'outputWeatherChat',   // when new weather is generated, should it be put in the chat box
  outputDateToChat = 'outputDateToChat',   // should we include the date in chat posts?
  publicChat = 'publicChat',   // should everyone see the chat (true) or just the GM (false)
  useFX = 'useFX',  // the name of the package used for FX (or 'off' if none)
  FXByScene = 'FXByScene',  // should we use FX by scene or by module
  attachToCalendar = 'attachToCalendar',  // should we attach to simple calendar instead of standalone window
  storeInSCNotes = 'storeInSCNotes',   // should we store weather in simple calendar notes 
  nightCityFreeze = 'nightCityFreeze',   // Night City: freeze the displayed weather and FX while dates move
  overcastFX = 'overcastFX',   // Night City: show the GM's Overcast fog preset (contract default: off)

  // players can set
  useCelsius = 'useCelsius',   // should we use Celsius
  playSound = 'playSound',   // should we play sounds when showing effects?
  // normalizeVolume = 'normalizeVolume',   // should we normalize the volume level across all clips?
  soundVolume = 'soundVolume',   // volume level for sounds

  // internal only
  fxActive = 'fxActive',   // are the fx currently showing
  windowPosition = 'windowPosition',   // the current position of the window
  displayOptions = 'displayOptions',  // how is the application window configured
  lastWeatherData = 'lastWeatherData',  // the previously generated weather data
  season = 'season',   // the current season
  seasonSync = 'seasonSync',       // should we sync with simple calendar
  manualPause = 'manualPause',   // is the manual pause currently active (will prevent any auto or regen updates)
  nightCityRecords = 'nightCityRecords',   // Night City: date key (year:month:day, zero-based) -> DLC result
  legacyRecords = 'records',   // Night City v0.1.x prototype records; migrated into nightCityRecords
  previousVersion = 'previousVersion',   // the previous version of the module - checked in init() to determine if any data migration is needed
}

type SettingType<K extends ModuleSettingKeys> =
    K extends ModuleSettingKeys.dialogDisplay ? boolean :
    K extends ModuleSettingKeys.publicChat ? boolean :
    K extends ModuleSettingKeys.outputWeatherToChat ? boolean :
    K extends ModuleSettingKeys.outputDateToChat ? boolean :
    K extends ModuleSettingKeys.useFX ? string :
    K extends ModuleSettingKeys.FXByScene ? boolean :
    K extends ModuleSettingKeys.attachToCalendar ? boolean :
    K extends ModuleSettingKeys.storeInSCNotes ? boolean :
    K extends ModuleSettingKeys.nightCityFreeze ? boolean :
    K extends ModuleSettingKeys.overcastFX ? boolean :
    K extends ModuleSettingKeys.useCelsius ? boolean :
    K extends ModuleSettingKeys.playSound ? boolean :
    // K extends ModuleSettingKeys.normalizeVolume ? boolean :
    K extends ModuleSettingKeys.soundVolume ? number :
    K extends ModuleSettingKeys.previousVersion ? string :
    K extends ModuleSettingKeys.displayOptions ? DisplayOptions :
    K extends ModuleSettingKeys.lastWeatherData ? (WeatherData | null) :  
    K extends ModuleSettingKeys.season ? number :
    K extends ModuleSettingKeys.seasonSync ? boolean :
    K extends ModuleSettingKeys.fxActive ? boolean :
    K extends ModuleSettingKeys.windowPosition ? (WindowPosition | null) :
    K extends ModuleSettingKeys.manualPause ? boolean :
    K extends ModuleSettingKeys.nightCityRecords ? Record<string, NightCityResult> :
    K extends ModuleSettingKeys.legacyRecords ? Record<string, NightCityResult> :
    never;  

export class ModuleSettings {
  public static isSettingValueEmpty(setting: any): boolean {
    return Object.keys(setting).length === 0 || setting === null || setting === undefined;
  }

  public static get<T extends ModuleSettingKeys>(setting: T): SettingType<T> {
    // never throw for a setting that isn't registered (e.g. while init is still running)
    if (!game.settings?.settings?.has(`${moduleJson.id}.${setting}`))
      return undefined as SettingType<T>;

    if (setting === ModuleSettingKeys.lastWeatherData) {
      const loaded = game.settings.get(moduleJson.id, setting) as SettingType<T> as WeatherData;  // not really WeatherData - need to attach functions

      // Night City weather has no climate/humidity/hex cell; rebuild it with its DLC result attached
      if (loaded?.nightCity) {
        const restored = new WeatherData(loaded.date, loaded.season, null, null, null, loaded.nightCity.fahrenheit);
        restored.nightCity = foundry.utils.deepClone(loaded.nightCity);
        return restored as SettingType<T>;
      }

      // v0.3.12: upstream (non-Night City) saved weather is ignored
      return null as SettingType<T>;
    } else {
      // for some reason booleans are sometimes coming back as Boolean
      if (game.settings.get(moduleJson.id, setting) instanceof Boolean) {
        return (game.settings.get(moduleJson.id, setting) as Boolean).valueOf() as SettingType<T>;
      } else {
        return game.settings.get(moduleJson.id, setting) as SettingType<T>;
      }
    }
  }

  public static async set<T extends ModuleSettingKeys>(setting: T, value: SettingType<T>): Promise<void> {
    // confirm the user can set it
    if (!isClientGM()) {
      // if it's any of the global param lists, don't do the set
      if (ModuleSettings.menuParams.find(({settingID}): boolean => (settingID === setting)) || 
        ModuleSettings.displayParams.find(({settingID}): boolean => (settingID === setting)) || 
        ModuleSettings.internalParams.find(({settingID}): boolean => (settingID === setting)))
      return;
    }

    await game.settings.set(moduleJson.id, setting, value);
  }

  private static register(settingKey: string, settingConfig: ClientSettings.PartialSettingConfig) {
    game.settings.register(moduleJson.id, settingKey, settingConfig);
  }

  private static registerMenu(settingKey: string, settingConfig: ClientSettings.PartialSettingSubmenuConfig) {
    game.settings.registerMenu(moduleJson.id, settingKey, settingConfig);
  }

  // these are global menus (shown at top)
  private static menuParams: (ClientSettings.PartialSettingSubmenuConfig & { settingID: ModuleSettingKeys })[] = [
    // couldn't get this to work because it creates a new instance but I can't figure out how to attach it to the weatherInstance variable in main.js
    // {
    //     settingID: ModuleSettingKeys.showApplication,
    //     name: '',
    //     label: 'Open Simple Weather',
    //     hint: 'Reopen the main window if closed',
    //     icon: "fa fa-calendar",
    //     type: WeatherApplication,
    // },
    // Upstream 'custom chat messages per climate/humidity/hex cell' menu removed: those cells don't exist in Night City Edition
  ];

  // these are local menus (shown at top)
  private static localMenuParams: (ClientSettings.PartialSettingSubmenuConfig & { settingID: ModuleSettingKeys })[] = [
  ];

  // these are globals shown in the options
  // name and hint should be the id of a localization string
  private static displayParams: (ClientSettings.PartialSettingConfig & { settingID: ModuleSettingKeys })[] = [
    {
      settingID: ModuleSettingKeys.outputWeatherToChat,
      name: 'settings.outputWeatherToChat',
      hint: 'settings.outputWeatherToChatHelp',
      default: true,
      type: Boolean,
    },
    {
      settingID: ModuleSettingKeys.outputDateToChat,
      name: 'settings.outputDateToChat',
      hint: 'settings.outputDateToChatHelp',
      default: false,
      type: Boolean,
    },
    {
      settingID: ModuleSettingKeys.publicChat,
      name: 'settings.publicChat',
      hint: 'settings.publicChatHelp',
      default: true,
      type: Boolean,
    },
    {
      settingID: ModuleSettingKeys.dialogDisplay, 
      name: 'settings.dialogDisplay',
      hint: 'settings.dialogDisplayHelp',
      default: true,
      type: Boolean,
    },
    {
      settingID: ModuleSettingKeys.useFX, 
      name: 'settings.useFX',
      hint: 'settings.useFXHelp',
      requiresReload: true,   
      type: String,
      choices: {  
        'off': 'swr.settings.options.useFX.choices.off', // localized by Foundry
        'core': 'swr.settings.options.useFX.choices.core', // localized by Foundry
        'fxmaster': 'swr.settings.options.useFX.choices.fxmaster', // localized by Foundry
      },
      default: 'off',
    },
    {
      settingID: ModuleSettingKeys.FXByScene, 
      name: 'settings.FXByScene',
      hint: 'settings.FXBySceneHelp',
      requiresReload: true,     
      type: Boolean,
      default: false,
    },
    {
      settingID: ModuleSettingKeys.attachToCalendar, 
      name: 'settings.attachToCalendar',
      hint: 'settings.attachToCalendarHelp',
      default: false,
      requiresReload: true,    
      type: Boolean,
    },
    {
      settingID: ModuleSettingKeys.storeInSCNotes, 
      name: 'settings.storeInSCNotes',
      hint: 'settings.storeInSCNotesHelp',
      default: false,
      requiresReload: false,    
      type: Boolean,
    },
    {
      settingID: ModuleSettingKeys.nightCityFreeze,
      name: 'Freeze displayed weather',
      hint: 'While on, the displayed weather and visual effects stay unchanged when the date moves. Nothing is rolled or saved. (Pause Generation, in the weather window, instead stops new rolls but still restores saved dates.)',
      default: false,
      type: Boolean,
    },
    {
      settingID: ModuleSettingKeys.overcastFX,
      name: 'Overcast fog effect',
      hint: 'Show the GM\'s light fog preset on Overcast days. Turn off for no Overcast visual.',
      default: true,
      type: Boolean,
    },
  ];

  // these are client-specific and displayed in settings
  private static localDisplayParams: (ClientSettings.PartialSettingConfig & { settingID: ModuleSettingKeys })[] = [
    {
      settingID: ModuleSettingKeys.useCelsius, 
      name: 'settings.useCelsius',
      hint: 'settings.useCelsiusHelp',
      default: true,
      type: Boolean,
    },
    {
      settingID: ModuleSettingKeys.playSound,
      name: 'settings.playSound',
      hint: 'settings.playSoundHelp',
      default: true,
      requiresReload: true,
      type: Boolean,
    },
    // {
    //   settingID: ModuleSettingKeys.normalizeVolume,
    //   name: 'settings.normalizeVolume',
    //   hint: 'settings.normalizeVolumeHelp',
    //   default: true,
    //   requiresReload: true,
    //   type: Boolean,
    // },
    {
      settingID: ModuleSettingKeys.soundVolume,
      name: 'settings.soundVolume',
      hint: 'settings.soundVolumeHelp',
      default: 30,   // v0.3.4: was 0.5 on a 0-100 scale, i.e. almost silent
      requiresReload: true,
      type: new foundry.data.fields.NumberField({ nullable: false, min: 0, max: 100, step: 1, initial: 30}),
    },
  ];

  // these are globals only used internally
  private static internalParams: (ClientSettings.PartialSettingConfig & { settingID: ModuleSettingKeys })[] = [
    {
      settingID: ModuleSettingKeys.lastWeatherData,
      name: 'Last weather data',
      type: Object,
      default: null
    },
    {
      settingID: ModuleSettingKeys.season,
      name: 'Last season',
      type: Number,
      default: 0
    },
    {
      settingID: ModuleSettingKeys.seasonSync,
      name: 'Season sync',
      type: Boolean,
      default: true
    },
    {
      settingID: ModuleSettingKeys.manualPause,
      name: 'Manual pause',
      type: Boolean,
      default: false
    },
    {
      settingID: ModuleSettingKeys.nightCityRecords,
      name: 'Night City date records',
      type: Object,
      default: {}
    },
    {
      settingID: ModuleSettingKeys.legacyRecords,
      name: 'Night City prototype records (migrated)',
      type: Object,
      default: {}
    },
    {
      settingID: ModuleSettingKeys.previousVersion, 
      name: 'Previous version',
      type: String,
      default: '',
    },

  ];
  
  // these are client-specific only used internally
  private static localInternalParams: (ClientSettings.PartialSettingConfig & { settingID: ModuleSettingKeys })[] = [
    {
      settingID: ModuleSettingKeys.fxActive,
      name: 'FX Active',
      type: Object,
      default: true,
    },
    {
      settingID: ModuleSettingKeys.windowPosition,
      name: 'Window Position',
      type: Object,
      default: null
    },
    {
      settingID: ModuleSettingKeys.displayOptions,
      name: 'Display Options',
      type: Object,
      default: {
        dateBox: true,
        weatherBox: false,
        seasonBar: false,
        biomeBar: false,
      }
    },
  ];

  public static registerSettings(): void {
    for (let i=0; i<ModuleSettings.menuParams.length; i++) {
      const { settingID, ...settings} = ModuleSettings.menuParams[i];

      ModuleSettings.registerMenu(settingID, {
        ...settings,
        name: settings.name ? label(settings.name) : '',
        hint: settings.hint ? label(settings.hint) : '',
        restricted: true,
      });
    }

    for (let i=0; i<ModuleSettings.localMenuParams.length; i++) {
      const { settingID, ...settings} = ModuleSettings.localMenuParams[i];

      ModuleSettings.registerMenu(settingID, {
        ...settings,
        name: settings.name ? label(settings.name) : '',
        hint: settings.hint ? label(settings.hint) : '',
        restricted: false,
      });
    }

    for (let i=0; i<ModuleSettings.displayParams.length; i++) {
      const { settingID, ...settings} = ModuleSettings.displayParams[i];

      ModuleSettings.register(settingID, {
        ...settings,
        name: settings.name ? label(settings.name) : '',
        hint: settings.hint ? label(settings.hint) : '',
        scope: 'world',
        config: true,
      });
    }

    for (let i=0; i<ModuleSettings.localDisplayParams.length; i++) {
      const { settingID, ...settings} = ModuleSettings.localDisplayParams[i];

      ModuleSettings.register(settingID, {
        ...settings,
        name: settings.name ? label(settings.name) : '',
        hint: settings.hint ? label(settings.hint) : '',
        scope: 'client',
        config: true,
      });
    }

    for (let i=0; i<ModuleSettings.internalParams.length; i++) {
      const { settingID, ...settings} = ModuleSettings.internalParams[i];

      ModuleSettings.register(settingID, {
        ...settings,
        scope: 'world',
        config: false,
        restricted: true,
      });
    }

    for (let i=0; i<ModuleSettings.localInternalParams.length; i++) {
      const { settingID, ...settings} = ModuleSettings.localInternalParams[i];

      ModuleSettings.register(settingID, {
        ...settings,
        scope: 'client',
        config: false,
        restricted: false,
      });
    }
  }
}
