import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { PRESETS, desiredEffects, planReconcile, planToUpdates, presetFor, stableStringify, OWN_PREFIX } from '../src/weather/nightCityFX.mjs';
import { STRANGE, SEASONS } from '../src/weather/nightCityRules.mjs';

/** Parse an exported FXMaster macro into its particle and filter descriptors. */
function readMacro(name) {
  const macro = JSON.parse(fs.readFileSync(new URL(`../reference/fx-macros/${name}.json`, import.meta.url), 'utf8'));
  const out = { particles: [], filters: [] };
  const p = macro.command.match(/updateParticleEffects',\s*(\[.*?\])\);/s);
  const f = macro.command.match(/setFilters\((\[.*?\])\);/s);
  if (p) out.particles = JSON.parse(p[1]);
  if (f) out.filters = JSON.parse(f[1]);
  return out;
}

// documented deviations from the exported macros
// documented deviations from the exported macros (GM decisions):
//  - contract s.15: Blood Rain cloud speed 0.5
//  - v0.3.4: every effect below tokens; every cloud layer at speed 0.5 or more
function gmRules(m) {
  for (const e of [...m.particles, ...m.filters]) e.options.belowTokens = true;
  for (const p of m.particles) if (p.type === 'clouds') p.options.speed = Math.max(0.5, p.options.speed);
  return m;
}
const OVERRIDES = {};

for (const [file, condition] of [
  ['ash-storm', 'ash storm'], ['blood-rain', 'blood rain'], ['deadly-thunderstorm', 'deadly thunderstorm'],
  ['dust-storm', 'dust storm'], ['heavy-rain', 'heavy rain'], ['heavy-rain-sleet', 'heavy rain/sleet'],
  ['inversion-smog', 'inversion smog'], ['light-rain-sleet', 'light rain/sleet'], ['overcast', 'overcast'],
  ['radioactive-windstorm', 'radioactive windstorm'],
]) {
  test(`preset "${condition}" matches the exported macro exactly`, () => {
    let macro = gmRules(readMacro(file));
    if (OVERRIDES[file]) macro = OVERRIDES[file](macro);
    const preset = PRESETS[condition];
    assert.equal(stableStringify(preset.particles), stableStringify(macro.particles));
    assert.equal(stableStringify(preset.filters), stableStringify(macro.filters));
  });
}

test('every possible condition has a preset entry (no fallback to upstream effects)', () => {
  const all = new Set([...Object.values(SEASONS).flatMap((s) => s.condition).filter((c) => c !== 'Strange'), ...STRANGE.filter((c) => c !== 'Temperature Extreme'), 'Cold Snap', 'Heat Wave']);
  for (const c of all) assert.ok(PRESETS[c.toLowerCase()], `missing preset: ${c}`);
});

test('no-visual conditions: Clear, Flooding, Blackout, Cold Snap', () => {
  for (const c of ['clear', 'flooding', 'blackout', 'cold snap']) {
    assert.equal(PRESETS[c].particles.length + PRESETS[c].filters.length, 0, c);
  }
});

test('Overcast is off unless enabled', () => {
  assert.equal(presetFor('Overcast'), null);
  assert.ok(presetFor('Overcast', { overcastFX: true }));
});

test('daily strange condition only contributes while its event is active; events overlap', () => {
  assert.deepEqual(desiredEffects({ dailyCondition: 'Ash Storm', dailyIsStrange: true }).conditions, []);
  const d = desiredEffects({ dailyCondition: 'Light Rain', eventConditions: ['Flooding', 'Blood Rain'] });
  assert.deepEqual(d.conditions, ['Flooding', 'Blood Rain', 'Light Rain']);
  assert.ok(Object.keys(d.particles).every((k) => k.startsWith(OWN_PREFIX)));
  assert.deepEqual(d.sounds, { Rain: 30 });
});

test('same condition twice does not duplicate effects', () => {
  const d = desiredEffects({ dailyCondition: 'Heavy Rain', eventConditions: ['Heavy Rain'] });
  assert.equal(Object.keys(d.particles).length, 1);
});

test('reconcile removes only owned keys and is idempotent', () => {
  const current = { core_rain: { type: 'rain', options: {} }, swnc_old_p0: { type: 'rain', options: {} }, xyz: { type: 'birds', options: {} } };
  const filters = { 'ncw-fog-abc': { type: 'fog', options: {} }, mine: { type: 'bloom', options: {} } };
  const desired = desiredEffects({ dailyCondition: 'Dust Storm', eventConditions: [] });
  const plan = planReconcile(current, filters, desired);
  assert.deepEqual(plan.remove.effects, ['swnc_old_p0']);
  assert.deepEqual(plan.remove.filters, ['ncw-fog-abc']);
  assert.deepEqual(Object.keys(plan.add.effects), ['swnc_dust-storm_p0']);
  // apply and re-plan: nothing left to do
  const after = { ...current }; delete after.swnc_old_p0; Object.assign(after, plan.add.effects);
  const afterF = { ...filters }; delete afterF['ncw-fog-abc']; Object.assign(afterF, plan.add.filters);
  assert.equal(planReconcile(JSON.parse(JSON.stringify(after)), afterF, desired).changed, false);
});

test('updates use Foundry V12 deletion keys, deletions before additions', () => {
  const plan = planReconcile({ swnc_a_p0: { type: 'rain', options: {} } }, {}, desiredEffects({ dailyCondition: 'Heavy Rain' }));
  const updates = planToUpdates(plan);
  assert.deepEqual(Object.keys(updates[0]), ['flags.fxmaster.effects.-=swnc_a_p0']);
  assert.deepEqual(Object.keys(updates[1]), ['flags.fxmaster.effects.swnc_heavy-rain_p0']);
});

test('v0.3.4: all effects below tokens; cloud layers at speed 0.5 or more', () => {
  for (const [name, preset] of Object.entries(PRESETS)) {
    for (const e of [...preset.particles, ...preset.filters]) assert.equal(e.options.belowTokens, true, name);
    for (const p of preset.particles) if (p.type === 'clouds') assert.ok(p.options.speed >= 0.5, name);
  }
});

test('v0.3.5: heat shimmer (GM macro) for Heat Wave and the Hot temperature band, never doubled', () => {
  const macro = readMacro('hot-temperature-heat-wave');
  assert.equal(stableStringify(PRESETS['heat wave'].filters), stableStringify(macro.filters));
  assert.equal(stableStringify(PRESETS['hot temperature'].filters), stableStringify(macro.filters));
  const hot = desiredEffects({ dailyCondition: 'Clear', dailyTemperature: 'Hot' });
  assert.deepEqual(Object.keys(hot.filters), ['swnc_hot-temperature_f0']);
  const wave = desiredEffects({ dailyCondition: 'Heat Wave', dailyIsStrange: true, dailyTemperature: 'Hot', eventConditions: ['Heat Wave'] });
  assert.deepEqual(Object.keys(wave.filters), ['swnc_heat-wave_f0']);
  assert.deepEqual(Object.keys(desiredEffects({ dailyCondition: 'Clear', dailyTemperature: 'Warm' }).filters), []);
});

test('v0.3.4: layered sounds and levels per condition', () => {
  const snd = (c) => desiredEffects({ dailyCondition: c }).sounds;
  const ev = (c) => desiredEffects({ eventConditions: [c] }).sounds;
  assert.deepEqual(ev('Cold Snap'), { Snow: 30 });
  assert.deepEqual(ev('Dust Storm'), { HeavyWind: 30, Snow: 20 });
  assert.deepEqual(ev('Ash Storm'), { HeavyWind: 30, Snow: 20, WildFire: 20 });
  assert.deepEqual(ev('Radioactive Windstorm'), { HeavyWind: 30, Geiger: 20 });
  assert.deepEqual(ev('Deadly Thunderstorm'), { Thunder: 30, Rain: 30, RainThunder: 30 });
  assert.deepEqual(snd('Heavy Rain'), { HeavyRain: 30 });
  assert.deepEqual(snd('Overcast'), {});
});

test('v0.3.9: Light Rain/Sleet shows hail only at 4 °C or colder', () => {
  const at = (celsius) => Object.values(desiredEffects({ dailyCondition: 'Light Rain/Sleet', dailyCelsius: celsius }).particles).map((p) => p.type).sort();
  assert.deepEqual(at(2), ['clouds', 'hail', 'rain']);
  assert.deepEqual(at(4), ['clouds', 'hail', 'rain']);
  assert.deepEqual(at(15), ['clouds', 'rain']);
  assert.deepEqual(at(27), ['clouds', 'rain']);
  assert.deepEqual(Object.keys(desiredEffects({ dailyCondition: 'Light Rain/Sleet', dailyCelsius: 15 }).particles), ['swnc_light-rain_p0', 'swnc_light-rain_p1']);
  assert.deepEqual(desiredEffects({ dailyCondition: 'Light Rain/Sleet', dailyCelsius: 15 }).sounds, { Rain: 30 });
});

test('v0.3.10: Heavy Rain/Sleet shows hail and snow only at 4 °C or colder', () => {
  const at = (celsius) => desiredEffects({ dailyCondition: 'Heavy Rain/Sleet', dailyCelsius: celsius });
  const types = (d) => Object.values(d.particles).map((p) => p.type).sort();
  assert.deepEqual(types(at(2)), ['clouds', 'hail', 'rain', 'snowstorm']);
  assert.deepEqual(types(at(4)), ['clouds', 'hail', 'rain', 'snowstorm']);
  assert.deepEqual(types(at(10)), ['rain']);
  assert.deepEqual(types(at(15)), ['rain']);
  assert.deepEqual(Object.values(at(15).filters).map((f) => f.type), ['fog'], 'keeps the fog');
  assert.deepEqual(at(15).sounds, { HeavyRain: 30 });
  for (const e of [...Object.values(at(15).particles), ...Object.values(at(15).filters)]) assert.equal(e.options.belowTokens, true);
});

test('v0.3.11: Light Rain (and Light Rain/Sleet above 4 °C) = the GM\'s Light Rain macro (cloud speed raised to 0.5)', () => {
  const macro = gmRules(readMacro('light-rain'));
  assert.equal(stableStringify(PRESETS['light rain'].particles), stableStringify(macro.particles));
  const warm = desiredEffects({ dailyCondition: 'Light Rain/Sleet', dailyCelsius: 15 });
  assert.equal(stableStringify(Object.values(warm.particles)), stableStringify(macro.particles));
});

test('v0.3.11: warm Heavy Rain/Sleet particles = the GM\'s Heavy Rain macro; sleet fog kept; cold preset unchanged', () => {
  const heavy = readMacro('heavy-rain');
  const warm = desiredEffects({ dailyCondition: 'Heavy Rain/Sleet', dailyCelsius: 15 });
  assert.equal(stableStringify(Object.values(warm.particles)), stableStringify(heavy.particles));
  assert.equal(stableStringify(PRESETS['heavy rain/sleet (warm)'].filters), stableStringify(PRESETS['heavy rain/sleet'].filters));
  assert.equal(stableStringify(PRESETS['heavy rain/sleet'].particles), stableStringify(gmRules(readMacro('heavy-rain-sleet')).particles));
});
