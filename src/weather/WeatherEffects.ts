import { weatherApplication } from '@/applications/WeatherApplication';
import { ModuleSettings, ModuleSettingKeys } from '@/settings/ModuleSettings';
import { SceneSettingKeys, SceneSettings } from '@/settings/SceneSettings';
import { isClientGM } from '@/utils/game';
import { log } from '@/utils/log';
import { VersionUtils } from '@/utils/versionUtils';
import { WeatherData } from '@/weather/WeatherData';
import { setSounds, audioLocked, audioUnlocked } from '@/utils/playlist';
import { desiredEffects, planReconcile, planToUpdates } from './nightCityFX.mjs';

// the solo instance
let weatherEffects: WeatherEffects;

// set the main application; should only be called once
function updateWeatherEffects(effects: WeatherEffects): void {
  weatherEffects = effects;
}

/**
 * Original Simple Weather WeatherEffects, with the FXMaster lifecycle replaced by a reconcile model:
 *  - the desired effects are computed from the current weather plus all active strange events
 *  - every effect this module writes has a stable key starting with "swnc_" on the scene's FXMaster flags
 *  - each refresh compares the scene's flags with the desired set; it removes only obsolete swnc_ keys and
 *    adds missing ones, so unrelated FXMaster effects are never touched and nothing accumulates
 *  - refreshes are serialized; a refresh requested while one is running is coalesced into one more pass
 *
 * FXMaster 7.5.2's 'switchParticleEffect' hook ignores the effect name (it toggles "core_<type>"), so it can't be
 * used for owned effects; flags are written directly in the same format FXMaster's own API uses.
 */
class WeatherEffects {
  private _sceneReady: boolean;  // we don't want to try to activate effects before the scene is ready
  public firstRefresh: boolean;  // is this the first refresh of fxActive after scene becomes ready?
  private _useFX: string;
  private _fxActive: boolean;
  private _lastWeatherData: WeatherData | null = null;   // we save it so we can toggle back on 
  private _eventConditions: string[] = [];   // conditions of strange events active right now
  private _currentSound: string | null = null;   // signature of the playing tracks; unknown at startup, so the first refresh always sets the playlist
  private _running: Promise<void> | null = null;
  private _waitingForAudio = false;
  private _rerun = false;

  constructor() {
    if (ModuleSettings.get(ModuleSettingKeys.FXByScene)) {
      this._fxActive = false;  // scene probably isn't ready... so need to recheck once it is
    } else {
      this._fxActive = ModuleSettings.get(ModuleSettingKeys.fxActive) !== false;
    }
    this._useFX = ModuleSettings.get(ModuleSettingKeys.useFX) || 'off';

    // check the version
    if (this._useFX==='fxmaster') {
      const fxVersion = game.modules.get('fxmaster')?.version;

      if (!fxVersion || !game.modules.get('fxmaster')?.active) {
        // module is missing... but they picked it so just disable for now
        this._useFX = 'off';
        ui.notifications?.error('Disabling FXMaster because module not present');
      } else if (fxVersion!=='7.0.0' && !VersionUtils.isMoreRecent(fxVersion, '7.0.0')) {
        if (isClientGM()) {
          ui.notifications?.warn(`Night City Weather was written for FXMaster 7.5.2; found ${fxVersion}. Effects may not display correctly.`);
        }
      }
    }
    
    this._sceneReady = false;
    this.firstRefresh = true;
  }

  // are we using any special effects?
  public get useFX(): boolean {
    return (this._useFX !== 'off');
  }

  public get fxActive(): boolean {
    return this._fxActive;
  }

  // call when the scene is ready
  public ready(weatherData: WeatherData | null): void {
    this._sceneReady = true;
    this._fxActive = this.readFxActiveSetting();

    if (weatherData)
      this._lastWeatherData = weatherData;

    void this.refresh();
  };

  /** Called on canvasReady: a different scene may have been opened; bring its flags in line with the current weather. */
  public sceneChanged(): void {
    if (!this._sceneReady)
      return;

    this._fxActive = this.readFxActiveSetting();
    void this.refresh();
  }

  public async setFxActive(active: boolean) {
    if (!this._sceneReady)
      return;

    this.firstRefresh = false;
    this._fxActive = active;

    // save to the module or scene settings
    if (ModuleSettings.get(ModuleSettingKeys.FXByScene)) {
      await SceneSettings.set(SceneSettingKeys.fxActive, active);
    } else {
      await ModuleSettings.set(ModuleSettingKeys.fxActive, active);
    }

    await this.refresh();

    // need to rerender the application to update the toggle button
    weatherApplication?.render();
  }

  /**
   * Set the weather (and optionally the active strange events) and bring the scene in line.
   * Safe to call repeatedly and from any code path; it never duplicates effects.
   */
  public async activateFX(weatherData: WeatherData | null, eventConditions?: string[]): Promise<void> {
    if (weatherData)
      this._lastWeatherData = weatherData;
    if (eventConditions)
      this._eventConditions = [...eventConditions];

    await this.refresh();
  }

  /** Remove all of this module's effects from the current scene (used when FX are switched off). */
  public async deactivateFX(): Promise<void> {
    const wasActive = this._fxActive;
    this._fxActive = false;
    try {
      await this.refresh();
    } finally {
      this._fxActive = wasActive;
    }
  }

  /** Serialized, coalescing refresh. */
  public async refresh(): Promise<void> {
    if (!isClientGM() || !this._sceneReady)
      return;

    if (this._running) {
      this._rerun = true;
      return this._running;
    }

    this._running = (async () => {
      try {
        do {
          this._rerun = false;
          await this.reconcile();
        } while (this._rerun);
      } catch (e) {
        console.error('simple-weather-night-city | FX refresh failed', e);
      } finally {
        this._running = null;
      }
    })();

    return this._running;
  }

  private readFxActiveSetting(): boolean {
    if (ModuleSettings.get(ModuleSettingKeys.FXByScene))
      return SceneSettings.get(SceneSettingKeys.fxActive) !== false;
    return ModuleSettings.get(ModuleSettingKeys.fxActive) !== false;
  }

  /** Console diagnostic: what the module wants on the scene and what the scene's FXMaster flags hold. */
  public report(): object {
    const scene: any = (canvas as any)?.scene;
    const d = this.desired();
    return {
      fxSetting: this._useFX, fxActive: this._fxActive, sceneReady: this._sceneReady,
      weather: this._lastWeatherData?.nightCity ? `${this._lastWeatherData.nightCity.condition} ${this._lastWeatherData.nightCity.celsius}°C` : null,
      wanted: d.conditions, wantedKeys: [...Object.keys(d.particles), ...Object.keys(d.filters)],
      onScene: [...Object.keys(scene?.getFlag?.('fxmaster', 'effects') ?? {}), ...Object.keys(scene?.getFlag?.('fxmaster', 'filters') ?? {})],
    };
  }

  private desired() {
    const nightCity = this._lastWeatherData?.nightCity;
    const enabled = this._fxActive && this._useFX !== 'off';

    return desiredEffects(enabled ? {
      dailyCondition: nightCity?.condition ?? null,
      dailyTemperature: nightCity?.temperature ?? null,
      dailyCelsius: nightCity?.celsius ?? null,
      dailyIsStrange: !!nightCity?.strange,
      eventConditions: this._eventConditions,
      overcastFX: ModuleSettings.get(ModuleSettingKeys.overcastFX) === true,
    } : {});
  }

  private async reconcile(): Promise<void> {
    const scene = (canvas as any)?.scene as Scene | null;
    const desired = this.desired();

    log(false, 'FX reconcile', desired.conditions);

    if (scene) {
      if (this._useFX === 'core') {
        // only touch the scene when it differs: every weather update redraws the canvas
        if (((scene as any).weather ?? '') !== desired.core)
          await scene.update({ weather: desired.core });
      }

      if (game.modules.get('fxmaster')?.active) {
        // always run, even when FX are off or in 'core' mode, so leftovers from earlier versions or modes are removed
        const plan = planReconcile(scene.getFlag('fxmaster', 'effects') ?? {}, scene.getFlag('fxmaster', 'filters') ?? {}, this._useFX === 'fxmaster' ? desired : {});
        if (plan.changed) {
          log(false, 'FX plan', plan);
          for (const update of planToUpdates(plan))
            await scene.update(update);
        }
      }
    }

    // sounds: layered tracks with per-track levels; only touch the playlist when the set changes
    const levels: Record<string, number> = (ModuleSettings.get(ModuleSettingKeys.playSound) && this._useFX !== 'off') ? (desired.sounds ?? {}) : {};
    const signature = JSON.stringify(Object.entries(levels).sort());
    if (signature !== this._currentSound) {
      // v0.3.6: changing playlist sounds before the browser unlocks audio throws in Foundry 12 ("You may not call
      //    PlaylistSound#_createSound until after game audio is unlocked") and could leave tracks silent; wait for the
      //    first click instead, then apply the current set
      if (audioLocked()) {
        if (!this._waitingForAudio) {
          this._waitingForAudio = true;
          void audioUnlocked().then(() => { this._waitingForAudio = false; this._currentSound = null; void this.refresh(); });
        }
        return;
      }
      this._currentSound = signature;
      try {
        await setSounds(levels);
      } catch (e) {
        this._currentSound = null;
        console.error('simple-weather-night-city | sound update failed', e);
      }
    }
  }
}


export {
  weatherEffects,
  WeatherEffects,
  updateWeatherEffects
}
