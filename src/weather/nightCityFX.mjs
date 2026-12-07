/**
 * Night City visual-effect presets and the pure planning logic for module-owned FXMaster effects.
 * No Foundry calls here; WeatherEffects.ts applies the plan to the scene. Covered by tests/nightCityFX.test.mjs.
 *
 * Preset values are copied from the GM's exported FXMaster macros (CPR-Test, Foundry 12.343) unless marked DERIVED.
 * The macros' global calls (updateParticleEffects / setFilters) are NOT used, because they replace or merge into
 * every effect on the scene. Instead each effect is written under a stable module-owned key.
 */

/** Every scene flag key written by this module starts with this prefix. Nothing else is ever removed. */
export const OWN_PREFIX = 'swnc_';
/** Keys written by v0.2.x builds (filters only; particle names were ignored by FXMaster 7). */
export const LEGACY_PREFIX = 'ncw-';

// Sound tracks (src/utils/playlist.ts Sounds) with their volume in percent. A condition may layer several tracks.
// v0.3.4: GM-specified layers and levels (30% default, accents at 20%).
const T = (name, pct = 30) => [name, pct];
const SND = {
  none: [],
  rain: [T('Rain')],
  heavyRain: [T('HeavyRain')],
  snow: [T('Snow')],
  dust: [T('HeavyWind'), T('Snow', 20)],
  ash: [T('HeavyWind'), T('Snow', 20), T('WildFire', 20)],
  radiation: [T('HeavyWind'), T('Geiger', 20)],
  thunder: [T('Thunder'), T('Rain'), T('RainThunder')],
};

/** GM's exported "Hot Temperature Heat Wave" macro (underwater filter = heat shimmer). Used by Heat Wave and Hot Temperature. */
const heatShimmer = () => [{ type: 'underwater', options: { belowTokens: true, soundFxEnabled: false, speed: 24, scale: 17 } }];

const shadow = { dropShadow: false, shadowOnly: false, shadowRotation: 315, shadowDistance: 70, shadowBlur: 2, shadowOpacity: 1 };

/** Light Rain/Sleet macro particles (exported). */
const lightRainSleetClouds = { type: 'clouds', options: { belowTokens: true, soundFxEnabled: false, tint: { apply: false, value: '#8A0303' }, scale: 5, direction: 90, speed: 0.5, lifetime: 4.3, density: 0.015, alpha: 0.4, ...shadow } };
const lightRainSleetRain = { type: 'rain', options: { belowTokens: true, soundFxEnabled: false, tint: { apply: false, value: '#8A0303' }, topDown: true, splash: true, scale: 1.1, direction: 85, speed: 0.5, lifetime: 4, density: 1.6, alpha: 1 } };

/** Blood Rain macro (exported); cloud speed 0.5 per contract section 15 (export had 0.1). */
const bloodRain = (tint) => [
  { type: 'rain', options: { belowTokens: true, soundFxEnabled: false, tint: { apply: true, value: tint }, topDown: false, splash: true, scale: 2.1, direction: 85, speed: 0.5, lifetime: 4, density: 2.4, alpha: 1 } },
  { type: 'clouds', options: { belowTokens: true, soundFxEnabled: false, tint: { apply: true, value: tint }, scale: 2.5, direction: 90, speed: 0.5, lifetime: 1.9, density: 0.087, alpha: 1, ...shadow } },
];

/**
 * Presets keyed by lower-case condition name.
 * core: Foundry core weather effect used when the module's FX setting is "core".
 */
export const PRESETS = Object.freeze({
  'clear': { particles: [], filters: [], sounds: SND.none, core: '' },
  'overcast': {
    // Exported macro. Controlled by the "Overcast fog effect" world setting (default on, per GM's 0.2.7 testing).
    optional: true,
    particles: [],
    filters: [{ type: 'fog', options: { belowTokens: true, soundFxEnabled: false, color: { apply: false, value: '#89fe05' }, dimensions: 1.2, speed: 0.2, density: 0.2 } }],
    sounds: SND.none, core: '',
  },
  'light rain': {
    // v0.3.11: the GM's exported Light Rain macro (also used for Light Rain/Sleet above 4 °C);
    //    cloud speed 0.3 -> 0.5 by the GM's minimum cloud speed rule (v0.3.4)
    particles: [
      { type: 'rain', options: { belowTokens: true, soundFxEnabled: false, tint: { apply: false, value: '#8A0303' }, topDown: true, splash: true, scale: 2.1, direction: 85, speed: 0.5, lifetime: 4, density: 2.4, alpha: 1 } },
      { type: 'clouds', options: { belowTokens: true, soundFxEnabled: false, tint: { apply: false, value: '#8A0303' }, scale: 1.1, direction: 55, speed: 0.5, lifetime: 1.9, density: 0.067, alpha: 1, ...shadow } },
    ],
    filters: [], sounds: SND.rain, core: 'rain',
  },
  'light rain/sleet': {
    particles: [
      lightRainSleetClouds,
      lightRainSleetRain,
      { type: 'hail', options: { belowTokens: true, soundFxEnabled: false, tint: { apply: false, value: '#4a4845' }, topDown: true, scale: 0.2, direction: 90, speed: 0.3, lifetime: 0.5, density: 0.4, alpha: 1 } },
    ],
    filters: [], sounds: SND.rain, core: 'rain',
  },
  'heavy rain': {
    particles: [{ type: 'rain', options: { belowTokens: true, soundFxEnabled: false, tint: { apply: false, value: '#8A0303' }, topDown: true, splash: true, scale: 2.6, direction: 85, speed: 4.4, lifetime: 4.4, density: 2.9, alpha: 1 } }],
    filters: [], sounds: SND.heavyRain, core: 'rainStorm',
  },
  'heavy rain/sleet': {
    particles: [
      { type: 'clouds', options: { belowTokens: true, soundFxEnabled: false, tint: { apply: false, value: '#8A0303' }, scale: 5, direction: 90, speed: 0.5, lifetime: 4.3, density: 0.015, alpha: 0.4, ...shadow } },
      { type: 'rain', options: { belowTokens: true, soundFxEnabled: false, tint: { apply: false, value: '#8A0303' }, topDown: true, splash: true, scale: 0.7, direction: 85, speed: 0.5, lifetime: 4, density: 1.6, alpha: 1 } },
      { type: 'hail', options: { belowTokens: true, soundFxEnabled: false, tint: { apply: false, value: '#4a4845' }, topDown: true, scale: 0.2, direction: 90, speed: 1.3, lifetime: 0.5, density: 0.4, alpha: 1 } },
      // v0.3.4: below tokens (exported macro had it above)
      { type: 'snowstorm', options: { belowTokens: true, soundFxEnabled: false, tint: { apply: false, value: '#FFFFFF' }, topDown: true, rotationStrength: 3, scale: 0.3, direction: 90, speed: 2.1, lifetime: 1, density: 0.45, alpha: 1 } },
    ],
    filters: [{ type: 'fog', options: { belowTokens: true, soundFxEnabled: false, color: { apply: true, value: '#ffffff' }, dimensions: 2.1, speed: 0, density: 0.15 } }],
    sounds: SND.heavyRain, core: 'rainStorm',
  },
  // v0.3.10 DERIVED: Heavy Rain/Sleet above 4 °C: the GM's macro without its hail and snowstorm layers
  'heavy rain/sleet (warm)': {
    // v0.3.11: Heavy Rain/Sleet above 4 °C uses the GM's Heavy Rain particles (keeps the sleet preset's fog filter)
    derived: true,
    particles: [{ type: 'rain', options: { belowTokens: true, soundFxEnabled: false, tint: { apply: false, value: '#8A0303' }, topDown: true, splash: true, scale: 2.6, direction: 85, speed: 4.4, lifetime: 4.4, density: 2.9, alpha: 1 } }],
    filters: [{ type: 'fog', options: { belowTokens: true, soundFxEnabled: false, color: { apply: true, value: '#ffffff' }, dimensions: 2.1, speed: 0, density: 0.15 } }],
    sounds: SND.heavyRain, core: 'rainStorm',
  },
  'radioactive windstorm': {
    particles: [{ type: 'embers', options: { belowTokens: true, soundFxEnabled: false, tint: { apply: true, value: '#89fe05' }, topDown: false, scale: 2.4, speed: 1.9, lifetime: 2.3, density: 0.7, alpha: 0.8 } }],
    filters: [
      { type: 'fog', options: { belowTokens: true, soundFxEnabled: false, color: { apply: true, value: '#89fe05' }, dimensions: 0.7, speed: 0.5, density: 0.35 } },
      { type: 'oldfilm', options: { belowTokens: true, soundFxEnabled: false, sepia: 0, noise: 0.3, noiseSize: 1.3, scratchDensity: 0.2, scratch: 0.05 } },
    ],
    sounds: SND.radiation, core: 'fog',
  },
  'ash storm': {
    particles: [
      { type: 'embers', options: { belowTokens: true, soundFxEnabled: false, tint: { apply: true, value: '#404040' }, topDown: true, scale: 2.4, speed: 2.1, lifetime: 2.7, density: 0.85, alpha: 1 } },
      { type: 'fog', options: { belowTokens: true, soundFxEnabled: false, tint: { apply: true, value: '#4a4845' }, scale: 1.6, speed: 1.7, lifetime: 2, density: 0.05, alpha: 0.8 } },
      { type: 'hail', options: { belowTokens: true, soundFxEnabled: false, tint: { apply: true, value: '#4a4845' }, topDown: true, scale: 0.2, direction: 90, speed: 1, lifetime: 1, density: 0.6, alpha: 1 } },
    ],
    filters: [], sounds: SND.ash, core: 'fog',
  },
  'flooding': { particles: [], filters: [], sounds: SND.none, core: '' },
  'blood rain': { particles: bloodRain('#8A0303'), filters: [], sounds: SND.rain, core: 'rain' },
  // DERIVED: no Acid Rain macro supplied; the Blood Rain preset recoloured green.
  'acid rain': { derived: true, particles: bloodRain('#70d75a'), filters: [], sounds: SND.rain, core: 'rain' },
  'deadly thunderstorm': {
    particles: [
      { type: 'rain', options: { belowTokens: true, soundFxEnabled: false, tint: { apply: false, value: '#8A0303' }, topDown: true, splash: true, scale: 2.6, direction: 85, speed: 3.8, lifetime: 4, density: 2.8, alpha: 1 } },
      { type: 'clouds', options: { belowTokens: true, soundFxEnabled: false, tint: { apply: true, value: '#212121' }, scale: 2.4, direction: 25, speed: 1, lifetime: 3.6, density: 0.093, alpha: 1, ...shadow } },
    ],
    filters: [{ type: 'lightning', options: { belowTokens: true, soundFxEnabled: false, frequency: 3400, spark_duration: 375, brightness: 0.6 } }],
    sounds: SND.thunder, core: 'rainStorm',
  },
  'inversion smog': {
    particles: [],
    // v0.3.4: below tokens (exported macro had it above)
    filters: [{ type: 'fog', options: { belowTokens: true, soundFxEnabled: false, color: { apply: true, value: '#e6a64c' }, dimensions: 0.5, speed: 0, density: 0.55 } }],
    sounds: SND.none, core: 'fog',
  },
  'cold snap': { particles: [], filters: [], sounds: SND.snow, core: '' },
  'heat wave': { particles: [], filters: heatShimmer(), sounds: SND.none, core: '' },
  // v0.3.5: the day's Hot temperature band (not a condition); skipped while Heat Wave is active (same shimmer)
  'hot temperature': { particles: [], filters: heatShimmer(), sounds: SND.none, core: '' },
  'dust storm': {
    particles: [{ type: 'embers', options: { belowTokens: true, soundFxEnabled: false, tint: { apply: true, value: '#dfd93a' }, topDown: false, scale: 1.2, speed: 3.5, lifetime: 1.6, density: 0.85, alpha: 1 } }],
    // v0.3.4: below tokens (exported macro had it above)
    filters: [{ type: 'fog', options: { belowTokens: true, soundFxEnabled: false, color: { apply: true, value: '#dfd93a' }, dimensions: 2.1, speed: 1.9, density: 0.3 } }],
    sounds: SND.dust, core: 'fog',
  },
  'blackout': { particles: [], filters: [], sounds: SND.none, core: '' },
});

export function slug(condition) {
  return String(condition ?? '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

export function presetFor(condition, { overcastFX = false } = {}) {
  const preset = PRESETS[String(condition ?? '').toLowerCase()];
  if (!preset) return null;
  if (preset.optional && !overcastFX) return null;
  return preset;
}

/**
 * Work out which module-owned effects should be on the scene.
 * @param {{dailyCondition?:string|null, dailyIsStrange?:boolean, eventConditions?:string[], overcastFX?:boolean}} input
 *   The daily condition contributes effects only when it is an ordinary condition; strange conditions
 *   (including today's) contribute only while their event is active, so they stop at the end of their duration.
 * @returns {{particles:Record<string,{type:string,options:object}>, filters:Record<string,{type:string,options:object}>, sounds:Record<string,number>, core:string, conditions:string[]}}
 */
/** v0.3.9-0.3.10: hail and snow only fall when it's cold enough (4 °C or colder). */
export const HAIL_MAX_CELSIUS = 4;

/** The preset actually shown for a daily condition at a temperature: the sleet presets lose hail/snow above 4 °C. */
export function visualCondition(condition, celsius) {
  const warm = Number.isFinite(Number(celsius)) && Number(celsius) > HAIL_MAX_CELSIUS;
  const c = String(condition ?? '').toLowerCase();
  if (warm && c === 'light rain/sleet') return 'Light Rain';
  if (warm && c === 'heavy rain/sleet') return 'Heavy Rain/Sleet (warm)';
  return condition;
}

export function desiredEffects({ dailyCondition = null, dailyIsStrange = false, dailyTemperature = null, dailyCelsius = null, eventConditions = [], overcastFX = false } = {}) {
  const conditions = [];
  for (const c of eventConditions) if (c && !conditions.includes(c)) conditions.push(c);
  const daily = visualCondition(dailyCondition, dailyCelsius);
  if (daily && !dailyIsStrange && !conditions.includes(daily)) conditions.push(daily);
  if (String(dailyTemperature ?? '').toLowerCase() === 'hot' && !conditions.some((c) => String(c).toLowerCase() === 'heat wave'))
    conditions.push('Hot Temperature');

  const particles = {};
  const filters = {};
  const sounds = {};   // track name -> volume percent (loudest wins when conditions overlap)
  let core = '';
  for (const condition of conditions) {
    const preset = presetFor(condition, { overcastFX });
    if (!preset) continue;
    const s = slug(condition);
    preset.particles.forEach((p, i) => { particles[`${OWN_PREFIX}${s}_p${i}`] = { type: p.type, options: structuredClone(p.options) }; });
    preset.filters.forEach((f, i) => { filters[`${OWN_PREFIX}${s}_f${i}`] = { type: f.type, options: structuredClone(f.options) }; });
    for (const [name, pct] of preset.sounds ?? []) sounds[name] = Math.max(sounds[name] ?? 0, pct);
    if (!core && preset.core) core = preset.core;
  }
  return { particles, filters, sounds, core, conditions };
}

const isOwned = (key) => key.startsWith(OWN_PREFIX) || key.startsWith(LEGACY_PREFIX);
/** Key-order-independent comparison so a stored flag that round-trips through the database is not seen as changed. */
export function stableStringify(value) {
  if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
  if (value && typeof value === 'object') return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${stableStringify(value[k])}`).join(',')}}`;
  return JSON.stringify(value);
}
const same = (a, b) => stableStringify(a) === stableStringify(b);

/**
 * Compare the scene's current FXMaster flags with the desired module-owned effects.
 * Only keys starting with OWN_PREFIX / LEGACY_PREFIX are ever deleted; everything else is left untouched.
 * @returns {{remove:{effects:string[],filters:string[]}, add:{effects:Record<string,object>,filters:Record<string,object>}, changed:boolean}}
 */
export function planReconcile(currentEffects, currentFilters, desired) {
  const plan = { remove: { effects: [], filters: [] }, add: { effects: {}, filters: {} }, changed: false };
  const sections = [['effects', currentEffects ?? {}, desired?.particles ?? {}], ['filters', currentFilters ?? {}, desired?.filters ?? {}]];
  for (const [name, current, wanted] of sections) {
    for (const key of Object.keys(current)) {
      if (!isOwned(key)) continue;
      if (!(key in wanted) || !same(current[key], wanted[key])) plan.remove[name].push(key);
    }
    for (const [key, value] of Object.entries(wanted)) {
      if (!(key in current) || !same(current[key], value)) plan.add[name][key] = value;
    }
  }
  plan.changed = plan.remove.effects.length + plan.remove.filters.length + Object.keys(plan.add.effects).length + Object.keys(plan.add.filters).length > 0;
  return plan;
}

/**
 * Convert a plan into at most two Scene.update() payloads for Foundry V12:
 * deletions first (using the "-=key" operator), then additions. Replaced keys appear in both.
 */
export function planToUpdates(plan, packageId = 'fxmaster') {
  const updates = [];
  const del = {};
  for (const k of plan.remove.effects) del[`flags.${packageId}.effects.-=${k}`] = null;
  for (const k of plan.remove.filters) del[`flags.${packageId}.filters.-=${k}`] = null;
  if (Object.keys(del).length) updates.push(del);
  const add = {};
  for (const [k, v] of Object.entries(plan.add.effects)) add[`flags.${packageId}.effects.${k}`] = v;
  for (const [k, v] of Object.entries(plan.add.filters)) add[`flags.${packageId}.filters.${k}`] = v;
  if (Object.keys(add).length) updates.push(add);
  return updates;
}
