import { ModuleSettingKeys, ModuleSettings } from '@/settings/ModuleSettings';
import { id as moduleId } from '@module';
import { isClientGM } from './game';

// the values are used as the track names
export enum Sounds {
  None = 'None',
  Rain = 'Rain',
  HeavyRain = 'HeavyRain',
  RainThunder = 'RainThunder', 
  Thunder = 'Thunder', 
  Hail = 'Hail',
  Snow = 'Snow',
  Blizzard = 'Blizzard',
  Wind = 'Wind',
  HeavyWind = 'HeavyWind',
  Tornado = 'Tornado',
  WildFire = 'WildFire',
  Geiger = 'Geiger',   // Night City: Radioactive Windstorm accent
}

// v0.3.4: the files ship inside this module (tools/restore_sounds.py fetches the unchanged upstream .ogg files into
//    sounds/ at release time). Earlier builds pointed at modules/simple-weather/..., which only worked when the
//    upstream Simple Weather module happened to be installed as well.
const SOUND_PATH = `modules/${moduleId}/sounds`;
export const GEIGER_PATH = 'assets/simple-weather-nc/geigercounter.mp3';
const defaultFiles: Record<Sounds, string> = {
  [Sounds.None]: '',
  [Sounds.Rain]: `${SOUND_PATH}/rain.ogg`,   // https://pixabay.com/sound-effects/calming-rain-257596/
  [Sounds.HeavyRain]: `${SOUND_PATH}/heavyRain.ogg`,   // https://pixabay.com/sound-effects/rain-sounds-210646/
  [Sounds.RainThunder]: `${SOUND_PATH}/rainThunder.ogg`,   // https://pixabay.com/sound-effects/rain-weather-lightning-thunder-151314/
  [Sounds.Thunder]: `${SOUND_PATH}/thunder.ogg`,   // https://pixabay.com/sound-effects/peals-of-thunder-191992/
  [Sounds.Hail]: `${SOUND_PATH}/hail.ogg`,    // https://pixabay.com/sound-effects/hail-74904/
  [Sounds.Snow]: `${SOUND_PATH}/snow.ogg`,        // https://pixabay.com/sound-effects/snow-on-umbrella-61498/
  [Sounds.Blizzard]: `${SOUND_PATH}/blizzard.ogg`,    // https://pixabay.com/sound-effects/wind-artic-cold-6195/
  [Sounds.Wind]: `${SOUND_PATH}/wind.ogg`,            // https://pixabay.com/sound-effects/wind-sound-301491/
  [Sounds.HeavyWind]: `${SOUND_PATH}/heavyWind.ogg`,   // https://pixabay.com/sound-effects/wind-128967/
  [Sounds.Tornado]: `${SOUND_PATH}/tornado.ogg`,      // https://pixabay.com/sound-effects/tornado-sound-better-quality-68141/
  [Sounds.WildFire]: `${SOUND_PATH}/wildfire.ogg`,    // https://pixabay.com/sound-effects/search/wildfire/
  // supplied by the GM; kept OUTSIDE the module folder (a module update replaces that folder). Upload it once to
  //    Data/assets/simple-weather-nc/ with Foundry's file browser.
  [Sounds.Geiger]: GEIGER_PATH,
};

// v0.3.4: renamed so it can't be confused with the upstream module's "Simple Weather" playlist
export const playlistName = 'Simple Weather: NC Edition';

/** The per-track levels in nightCityFX.mjs are written for the default master volume (30). */
export const DEFAULT_MASTER_VOLUME = 30;

let playlist: Playlist | undefined;

/** Slider percentage -> Foundry's stored volume (Foundry's own conversion when available). */
export function percentToVolume(percent: number): number {
  const input = Math.max(0, Math.min(1, percent / 100));
  const helper = (globalThis as any).foundry?.audio?.AudioHelper ?? (globalThis as any).AudioHelper;
  return typeof helper?.inputToVolume === 'function' ? helper.inputToVolume(input) : Math.pow(input, 1.5);
}

/**
 * Effective level for a track: its Night City level scaled by the Volume setting (30 = the levels as written).
 * v0.3.6: a missing or near-zero setting (e.g. the old 0.5 default, read before the startup migration ran) no
 * longer scales everything to silence; it counts as the default.
 */
export function trackPercent(levelPercent: number): number {
  const raw = Number(ModuleSettings.get(ModuleSettingKeys.soundVolume));
  const master = Number.isFinite(raw) && raw >= 1 ? raw : DEFAULT_MASTER_VOLUME;
  return Math.max(0, Math.min(100, levelPercent * master / DEFAULT_MASTER_VOLUME));
}

/** True while the browser still blocks audio (Foundry 12: game.audio.locked until the first click). */
export const audioLocked = (): boolean => !!(game as any).audio?.locked;

/** Resolves once audio is unlocked (immediately if it already is). */
export function audioUnlocked(): Promise<void> {
  const audio: any = (game as any).audio;
  if (!audio?.locked)
    return Promise.resolve();
  return Promise.resolve(audio.unlock).then(() => undefined);
}

const simultaneous = (): number => (globalThis as any).CONST?.PLAYLIST_MODES?.SIMULTANEOUS ?? 2;

async function initSounds(): Promise<void> {
  if (!isClientGM())
    return;

  await generatePlaylist();
  
  // populate the playlist
  if (playlist) {
    // delete old ones
    await playlist.deleteEmbeddedDocuments('PlaylistSound', playlist.sounds.reduce((acc, s) => { if (s?.id) acc.push(s.id); return acc; }, [] as string[]));

    const docs = Object.entries(defaultFiles).filter(([, path]) => !!path).map(([name, path]) => ({
      name,
      path,
      repeat: true,
      volume: percentToVolume(trackPercent(DEFAULT_MASTER_VOLUME)),
      fade: 0,   // v0.3.6: no fade-in from 0, which could leave a track silent when playback started before audio unlocked
      channel: 'environment',
    }));
    await playlist.createEmbeddedDocuments('PlaylistSound', docs, {});
  }
}

async function generatePlaylist(): Promise<void> {
  if (!isClientGM())
    return;

  // v0.3.5: earlier builds could leave more than one flagged playlist; keep the first, delete the rest
  const ours = (game.playlists?.filter?.((p) => !!p.getFlag(moduleId, 'playlist')) ?? []) as Playlist[];
  for (const extra of ours.slice(1))
    await (extra as any).delete();
  playlist = ours[0];

  if (!playlist) {
    playlist = await Playlist.create({
      name: playlistName,
      permission: {
        default: 0,
      },
      flags: {},
      sounds: [],
      mode: simultaneous(),
      playing: false,
    });
    await playlist?.setFlag(moduleId, 'playlist', true);
  } else if ((playlist as any).name !== playlistName || (playlist as any).mode !== simultaneous()) {
    await (playlist as any).update({ name: playlistName, mode: simultaneous() });
  }

  playlist = playlist || undefined;
}

/**
 * Make exactly these tracks play, at these levels (percent, before the master volume), and stop every other
 * track in the playlist. Tracks that are already playing at the right level are left alone, so a weather
 * change doesn't restart a sound that continues.
 */
async function setSounds(levels: Record<string, number>): Promise<void> {
  if (!isClientGM())
    return;

  if (!playlist)
    await generatePlaylist();
  if (!playlist)
    return;

  const updates: any[] = [];
  const report: string[] = [];
  for (const sound of Array.from((playlist as any).sounds ?? []) as any[]) {
    const wanted = sound?.name in levels;
    const volume = wanted ? percentToVolume(trackPercent(levels[sound.name])) : sound.volume;
    const volumeChanged = wanted && Math.abs((sound.volume ?? 0) - volume) > 1e-6;
    if (wanted !== !!sound.playing || volumeChanged)
      updates.push({ _id: sound.id, playing: wanted, volume, fade: 0, ...(wanted && !sound.playing ? { pausedTime: 0 } : {}) });
    if (wanted)
      report.push(`${sound.name} ${Math.round(levels[sound.name])}% -> volume ${volume.toFixed(3)}`);
  }
  console.log(`${moduleId} | sounds:`, report.length ? report.join(', ') : 'none');
  if (updates.length)
    await (playlist as any).updateEmbeddedDocuments('PlaylistSound', updates);

  const anyPlaying = Object.keys(levels).length > 0;
  if (!!(playlist as any).playing !== anyPlaying)
    await (playlist as any).update({ playing: anyPlaying });
}

/** Original single-track API, kept for compatibility. */
async function playSound(sound: Sounds): Promise<void>  {
  await setSounds(sound && sound !== Sounds.None ? { [sound]: DEFAULT_MASTER_VOLUME } : {});
}

async function stopSounds(): Promise<void>  {
  await setSounds({});
}

/** Diagnostic for the console: the playlist's tracks with their stored volume and playing state. */
function soundReport(): { name: string, playing: boolean, volume: number, path: string }[] {
  const list = Array.from(((playlist ?? game.playlists?.find((p) => !!p.getFlag(moduleId, 'playlist'))) as any)?.sounds ?? []) as any[];
  return list.map((s) => ({ name: s.name, playing: !!s.playing, volume: s.volume, path: s.path }));
}

export { 
  soundReport,
  initSounds,
  playSound,
  stopSounds,
  setSounds,
}
