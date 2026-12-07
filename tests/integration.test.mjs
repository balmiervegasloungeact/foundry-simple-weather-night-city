/**
 * Code-level integration tests: load the real bundled scripts/index.js into a simulated Foundry 12 +
 * Simple Calendar + FXMaster environment (tests/harness/foundryMock.mjs) and drive it through hooks.
 * These do NOT prove Foundry runtime behaviour (rendering, PIXI effects, the real Simple Calendar UI).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { Env, MockScene, ts, MIN, HOUR, DAY } from './harness/foundryMock.mjs';

const BUNDLE = new URL('../scripts/index.js', import.meta.url).pathname;
let instance = 0;

async function boot({ settings = null, scene = null, isGM = true, fx = 'fxmaster', at = ts(11, 19, 14), records = null, extra = {} } = {}) {
  const env = new Env({ settings, scene, isGM });
  env.install();
  if (!settings) {
    env.setting('useFX', fx);
    if (records) env.setting('nightCityRecords', records);
    for (const [k, v] of Object.entries(extra)) env.setting(k, v);
  }
  await env.load(BUNDLE, `t${++instance}`);
  env.sc.state.now = at;
  await env.start();
  return env;
}

const ownKeys = (scene) => [
  ...Object.keys(scene.flags?.fxmaster?.effects ?? {}),
  ...Object.keys(scene.flags?.fxmaster?.filters ?? {}),
].filter((k) => k.startsWith('swnc_')).sort();

const rec = (year, month, day, condition, extra = {}) => ({
  key: `${year}:${month}:${day}`, date: { year, month, day }, season: 'winter', temperature: 'Cool', celsius: 10, fahrenheit: 50,
  condition, strange: null, rolls: { temperature: 4, condition: 2 }, ...extra,
});

test('startup: no errors, original window data, one roll and one chat for a new date', async () => {
  const env = await boot();
  assert.deepEqual(env.errors, []);
  const records = env.records();
  assert.deepEqual(Object.keys(records), ['2045:11:19']);
  assert.equal(env.weatherChat().length, 1);
  assert.match(env.weatherChat()[0].content, /°C<\/b> - /);
  const d = env.lastData;
  assert.equal(d.displayDate, 'December 20, 2045');
  assert.equal(d.weekday, 'Wednesday');
  assert.equal(d.formattedTime, '14:00');
  assert.equal(d.currentDescription, records['2045:11:19'].condition);
  assert.equal('forecasts' in d, false);
});

test('time passing on the same date neither rerolls nor posts', async () => {
  const env = await boot();
  const before = env.records();
  await env.setTime(ts(11, 19, 18));
  await env.setTime(ts(11, 19, 23, 59));
  assert.deepEqual(env.records(), before);
  assert.equal(env.weatherChat().length, 1);
  assert.equal(env.lastData.formattedTime, '23:59');
  assert.deepEqual(env.errors, []);
});

test('new date rolls once; revisiting restores the identical record without chat', async () => {
  const env = await boot();
  const day1 = env.records()['2045:11:19'];
  await env.setTime(ts(11, 20, 9));
  assert.equal(env.weatherChat().length, 2);
  const day2 = env.records()['2045:11:20'];
  assert.ok(day2);
  await env.setTime(ts(11, 19, 10));
  await env.setTime(ts(11, 20, 10));
  await env.setTime(ts(11, 19, 11));
  assert.equal(env.weatherChat().length, 2, 'revisits must not post');
  assert.deepEqual(env.records()['2045:11:19'], day1);
  assert.deepEqual(env.records()['2045:11:20'], day2);
  assert.equal(env.lastData.currentDescription.replace(' (ended)', ''), day1.condition);
  assert.deepEqual(env.errors, []);
});

test('reloading Foundry does not reroll or repost today (v0.2.x bug)', async () => {
  const env = await boot();
  const store = env.store;
  const before = env.records();
  const env2 = await boot({ settings: store, at: ts(11, 19, 15) });
  assert.deepEqual(env2.records(), before);
  assert.equal(env2.weatherChat().length, 0);
  assert.equal(env2.lastData.currentDescription.replace(' (ended)', ''), before['2045:11:19'].condition);
  assert.deepEqual(env2.errors, []);
});

test('rapid date changes are serialized: no duplicate rolls, latest date wins', async () => {
  const env = await boot();
  for (const d of [21, 22, 23, 24, 25]) await env.setTime(ts(11, d, 8), { settle: false });
  await env.settle();
  const keys = Object.keys(env.records());
  assert.ok(keys.includes('2045:11:25'), 'latest date must be processed');
  assert.equal(new Set(keys).size, keys.length);
  assert.equal(env.weatherChat().length, keys.length, 'exactly one post per newly rolled date');
  assert.equal(env.lastData.displayDate, 'December 26, 2045');
  assert.deepEqual(env.errors, []);
});

test('Pause Generation: no roll for a new date, saved dates still restore', async () => {
  const records = { '2045:11:19': rec(2045, 11, 19, 'Clear'), '2045:11:21': rec(2045, 11, 21, 'Light Rain/Sleet') };
  const env = await boot({ records, extra: { manualPause: true } });
  await env.setTime(ts(11, 20, 9));
  assert.equal(env.records()['2045:11:20'], undefined);
  assert.equal(env.lastData.displayDate, 'December 21, 2045');
  await env.setTime(ts(11, 21, 9));
  assert.equal(env.lastData.currentDescription, 'Light Rain/Sleet');
  assert.equal(env.weatherChat().length, 0);
  assert.deepEqual(env.errors, []);
});

test('Freeze Display: date changes alter nothing', async () => {
  const records = { '2045:11:19': rec(2045, 11, 19, 'Heavy Rain/Sleet') };
  const env = await boot({ records, extra: { nightCityFreeze: true } });
  const flags = JSON.stringify(env.scene.flags);
  await env.setTime(ts(11, 25, 9));
  assert.equal(Object.keys(env.records()).length, 1);
  assert.equal(JSON.stringify(env.scene.flags), flags);
  assert.equal(env.weatherChat().length, 0);
  assert.deepEqual(env.errors, []);
});

test('FX: calendar move from rain to Clear removes module rain and keeps unrelated FXMaster effects', async () => {
  const scene = new MockScene('s1', { fxmaster: { effects: { core_snow: { type: 'snow', options: { density: 0.5 } }, abc123: { type: 'bubbles', options: {} } }, filters: { userBloom: { type: 'bloom', options: {} } } } });
  const records = { '2045:3:10': rec(2045, 3, 10, 'Light Rain'), '2045:3:11': rec(2045, 3, 11, 'Clear') };
  const env = await boot({ scene, records, at: ts(3, 10, 12) });
  assert.deepEqual(ownKeys(scene), ['swnc_light-rain_p0', 'swnc_light-rain_p1']);
  await env.setTime(ts(3, 11, 12));
  assert.deepEqual(ownKeys(scene), []);
  assert.ok(scene.flags.fxmaster.effects.core_snow && scene.flags.fxmaster.effects.abc123 && scene.flags.fxmaster.filters.userBloom, 'unrelated effects preserved');
  await env.setTime(ts(3, 10, 13));
  await env.setTime(ts(3, 10, 14));
  assert.deepEqual(ownKeys(scene), ['swnc_light-rain_p0', 'swnc_light-rain_p1'], 'no accumulation on repeat visits');
  assert.deepEqual(env.errors, []);
});

test('FX: Heat Wave / Cold Snap / Clear never inherit rain', async () => {
  const strange = (cond, amount) => ({ strange: { roll: 8, durationTableRoll: 3, durationRoll: amount, amount, unit: 'days' }, rolls: { temperature: 6, condition: 6 } });
  const records = {
    '2045:6:1': rec(2045, 6, 1, 'Heavy Rain'),
    '2045:6:2': rec(2045, 6, 2, 'Heat Wave', strange('Heat Wave', 1)),
    '2045:6:5': rec(2045, 6, 5, 'Cold Snap', strange('Cold Snap', 1)),
  };
  const scene = new MockScene('s2');
  const env = await boot({ scene, records, at: ts(6, 1, 12) });
  assert.deepEqual(ownKeys(scene), ['swnc_heavy-rain_p0']);
  await env.setTime(ts(6, 2, 12));
  assert.deepEqual(ownKeys(scene), ['swnc_heat-wave_f0'], 'heat shimmer only (v0.3.5), no rain');
  await env.setTime(ts(6, 5, 12));
  assert.deepEqual(ownKeys(scene), []);
  assert.deepEqual(env.errors, []);
});

test('FX: custom presets are written verbatim (Deadly Thunderstorm lightning filter, Inversion Smog above tokens)', async () => {
  const s = (amount, unit) => ({ strange: { roll: 6, durationTableRoll: 1, durationRoll: amount, amount, unit, startTimestamp: ts(8, 1, 12), endTimestamp: ts(8, 1, 12) + amount * (unit === 'minutes' ? MIN : unit === 'hours' ? HOUR : DAY) } });
  const records = { '2045:8:1': rec(2045, 8, 1, 'Deadly Thunderstorm', s(60, 'minutes')) };
  const scene = new MockScene('s3');
  const env = await boot({ scene, records, at: ts(8, 1, 12, 10) });
  assert.deepEqual(ownKeys(scene), ['swnc_deadly-thunderstorm_f0', 'swnc_deadly-thunderstorm_p0', 'swnc_deadly-thunderstorm_p1']);
  const lightning = scene.flags.fxmaster.filters['swnc_deadly-thunderstorm_f0'];
  assert.deepEqual(lightning, { type: 'lightning', options: { belowTokens: true, soundFxEnabled: false, frequency: 3400, spark_duration: 375, brightness: 0.6 } });
  assert.deepEqual(env.errors, []);

  const records2 = { '2045:9:1': rec(2045, 9, 1, 'Inversion Smog', { strange: { roll: 7, durationTableRoll: 3, durationRoll: 2, amount: 2, unit: 'days' } }) };
  const scene2 = new MockScene('s4');
  const env2 = await boot({ scene: scene2, records: records2, at: ts(9, 1, 12) });
  assert.equal(scene2.flags.fxmaster.filters['swnc_inversion-smog_f0'].options.belowTokens, true, 'v0.3.4: below tokens');
  assert.deepEqual(env2.errors, []);
});

test('Strange events: sub-day expiry by in-game time, overlap with daily weather and other events', async () => {
  const start = ts(1, 10, 9, 0);
  const records = {
    // Flooding for 4 days from Feb 9 (legacy record: no timestamps -> starts at midnight, ends Feb 13 00:00)
    '2045:1:8': rec(2045, 1, 8, 'Flooding', { strange: { roll: 3, durationTableRoll: 3, durationRoll: 4, amount: 4, unit: 'days' } }),
    // Ash Storm for 30 minutes from 09:00 on Feb 11
    '2045:1:10': rec(2045, 1, 10, 'Ash Storm', { strange: { roll: 2, durationTableRoll: 1, durationRoll: 3, amount: 30, unit: 'minutes', startTimestamp: start, endTimestamp: start + 30 * MIN } }),
    '2045:1:11': rec(2045, 1, 11, 'Overcast'),
  };
  const scene = new MockScene('s5');
  const env = await boot({ scene, records, at: ts(1, 10, 9, 10) });
  assert.deepEqual(env.lastData.activeNightCityEvents.map((e) => e.title), ['Active: Flooding', 'Active: Ash Storm']);
  assert.ok(ownKeys(scene).some((k) => k.startsWith('swnc_ash-storm_')));

  await env.setTime(ts(1, 10, 9, 31));
  assert.deepEqual(env.lastData.activeNightCityEvents.map((e) => e.title), ['Active: Flooding']);
  assert.equal(env.lastData.currentDescription, 'Ash Storm (ended)');
  assert.deepEqual(ownKeys(scene), [], 'ash storm visuals end with the event; Flooding has none');

  await env.setTime(ts(1, 11, 8));   // ordinary daily record (Feb 12) while Flooding continues
  assert.equal(env.lastData.currentDescription, 'Overcast');
  assert.deepEqual(env.lastData.activeNightCityEvents.map((e) => e.title), ['Active: Flooding']);

  await env.setTime(ts(1, 10, 9, 5));   // backtrack into the Ash Storm window
  assert.ok(ownKeys(scene).some((k) => k.startsWith('swnc_ash-storm_')));
  assert.equal(env.weatherChat().length, 0);
  assert.deepEqual(env.errors, []);
});

test('manual Apply: season faces, hidden final d6, posts to chat; record persists for revisits', async () => {
  const env = await boot({ at: ts(0, 5, 20) });   // January = winter
  const chats = env.weatherChat().length;
  const app = env.app();
  // choose face 6 (Strange), Strange face 4 (Blood Rain), duration column 4 (1d6 hours)
  const choose = (id, value) => { const el = env.html.find(id); el.val(value); el.trigger('change', { value }); };
  assert.equal(env.html.find('#ncw-strange').disabled, true, 'strange controls disabled until Strange is chosen');
  choose('#ncw-condition', '5');
  choose('#ncw-strange', '3');
  choose('#ncw-duration', '3');
  choose('#ncw-temp', '0');
  assert.equal(env.html.find('#ncw-strange').disabled, false);
  env.html.find('#swr-manual-submit').trigger('click');
  await env.settle();
  const r = env.records()['2045:0:5'];
  assert.equal(r.condition, 'Blood Rain');
  assert.equal(r.celsius, 2);
  assert.equal(r.manual, true);
  assert.equal(r.strange.unit, 'hours');
  assert.ok(r.strange.amount >= 1 && r.strange.amount <= 6);
  assert.equal(r.strange.startTimestamp, ts(0, 5, 20));
  assert.equal(env.weatherChat().length, chats + 1, 'manual apply posts the weather (v0.3.3)');
  assert.ok(app);
  // selectors were re-rendered and kept the GM's choice
  assert.equal(env.html.find('#ncw-condition').value, '5');
  assert.equal(env.html.find('#ncw-condition').options.length, 6);
  assert.equal(env.html.find('#ncw-duration').options.length, 10);
  assert.deepEqual(env.errors, []);
});

test('regenerate replaces the current date record and posts exactly once; chat respects GM-only setting', async () => {
  const env = await boot({ extra: { publicChat: false } });
  assert.deepEqual(env.weatherChat()[0].whisper, ['gm-user']);
  const n = env.weatherChat().length;
  await env.app().regenerateWeather();
  await env.settle();
  assert.equal(env.weatherChat().length, n + 1);
  assert.equal(Object.keys(env.records()).length, 1);
  assert.deepEqual(env.errors, []);
});

test('legacy prototype records migrate without overwriting newer entries', async () => {
  const records = { '2045:11:19': rec(2045, 11, 19, 'Clear') };
  const env = await boot({ records, extra: { records: { '2045:11:19': rec(2045, 11, 19, 'Acid Rain'), '2045:10:1': rec(2045, 10, 1, 'Overcast') } } });
  const r = env.records();
  assert.equal(r['2045:11:19'].condition, 'Clear');
  assert.equal(r['2045:10:1'].condition, 'Overcast');
  assert.deepEqual(env.errors, []);
});

test('player client: displays the GM record, never writes or posts', async () => {
  const records = { '2045:11:19': rec(2045, 11, 19, 'Overcast') };
  const env = await boot({ isGM: false, records, extra: { dialogDisplay: true } });
  await env.setTime(ts(11, 22, 9));
  assert.deepEqual(Object.keys(env.records()), ['2045:11:19']);
  assert.equal(env.weatherChat().length, 0);
  assert.deepEqual(ownKeys(env.scene), []);
  assert.deepEqual(env.errors, []);
});

test('scene change: the new scene gets current effects, old module effects on it are cleaned', async () => {
  const records = { '2045:4:2': rec(2045, 4, 2, 'Heavy Rain') };
  const env = await boot({ records, at: ts(4, 2, 12) });
  const other = new MockScene('s-other', { fxmaster: { effects: { 'swnc_light-rain_p0': { type: 'rain', options: {} } }, filters: { 'ncw-fog-OLD': { type: 'fog', options: {} } } } });
  globalThis.canvas.scene = other;
  env.fire('canvasInit', globalThis.canvas);
  env.fire('canvasReady', globalThis.canvas);
  await env.settle();
  assert.deepEqual(ownKeys(other), ['swnc_heavy-rain_p0']);
  assert.equal(other.flags.fxmaster.filters['ncw-fog-OLD'], undefined, 'v0.2.x leftover filter removed');
  assert.deepEqual(env.errors, []);
});

test('FX toggle off removes only module effects; on restores them', async () => {
  const records = { '2045:4:2': rec(2045, 4, 2, 'Heavy Rain') };
  const scene = new MockScene('s6', { fxmaster: { effects: { mine: { type: 'birds', options: {} } } } });
  const env = await boot({ scene, records, at: ts(4, 2, 12) });
  await env.app().toggleFX();
  await env.settle();
  assert.deepEqual(ownKeys(scene), []);
  assert.ok(scene.flags.fxmaster.effects.mine);
  await env.app().toggleFX();
  await env.settle();
  assert.deepEqual(ownKeys(scene), ['swnc_heavy-rain_p0']);
  assert.deepEqual(env.errors, []);
});

test('Overcast fog follows its setting (default on)', async () => {
  const records = { '2045:4:2': rec(2045, 4, 2, 'Overcast') };
  const a = await boot({ records, at: ts(4, 2, 12), extra: { overcastFX: false } });
  assert.deepEqual(ownKeys(a.scene), []);
  const b = await boot({ records, at: ts(4, 2, 12) });
  assert.deepEqual(ownKeys(b.scene), ['swnc_overcast_f0'], 'on by default');
});

test('sounds follow the weather and stop for Clear', async () => {
  const records = { '2045:4:2': rec(2045, 4, 2, 'Heavy Rain'), '2045:4:3': rec(2045, 4, 3, 'Clear') };
  const env = await boot({ records, at: ts(4, 2, 12) });
  assert.deepEqual(env.playingTracks(), ['HeavyRain']);
  await env.setTime(ts(4, 3, 12));
  assert.deepEqual(env.playingTracks(), []);
  assert.deepEqual(env.errors, []);
});

// ---- Regression tests for the GM's v0.2.7 CPR-Test observations (2026-12-04).
// The harness implements FXMaster 7.5.2's real switch/update/filter behaviour, and reproduces those failures
// when the v0.2.7 bundle is loaded; these tests run the same sequences against this build.

const fxState = (scene) => ({
  particles: Object.entries(scene.flags?.fxmaster?.effects ?? {}).filter(([k]) => k.startsWith('swnc_')).map(([, v]) => v.type).sort(),
  filters: Object.entries(scene.flags?.fxmaster?.filters ?? {}).filter(([k]) => k.startsWith('swnc_')).map(([, v]) => v.type).sort(),
});

/** Use the window's manual selectors (spring table) like the GM would. */
async function applyManual(env, condition, strange = 0, durationTable = 2) {
  const choose = (id, value) => { const el = env.html.find(id); el.val(String(value)); el.trigger('change', { value: String(value) }); };
  choose('#ncw-temp', 0);
  choose('#ncw-condition', condition);
  choose('#ncw-strange', strange);
  choose('#ncw-duration', durationTable);
  env.html.find('#swr-manual-submit').trigger('click');
  await env.settle();
}
// spring condition faces (0-based): 0 Clear, 1 Light Rain, 2 Overcast, 4 Heavy Rain, 5 Strange
// strange faces (0-based): 1 Ash Storm, 3 Blood Rain, 8 Dust Storm, 9 Blackout; duration column 2 = 1d6 days

test('0.2.7 obs: back-to-back Light Rain dates keep Light Rain on', async () => {
  const records = { '2045:3:1': rec(2045, 3, 1, 'Light Rain'), '2045:3:2': rec(2045, 3, 2, 'Light Rain') };
  const env = await boot({ records, at: ts(3, 1, 12) });
  assert.deepEqual(fxState(env.scene), { particles: ['clouds', 'rain'], filters: [] });
  await env.setTime(ts(3, 2, 12));
  assert.deepEqual(fxState(env.scene), { particles: ['clouds', 'rain'], filters: [] });
  assert.deepEqual(env.errors, []);
});

test('0.2.7 obs: Overcast after Light Rain removes the rain (and shows the fog when enabled)', async () => {
  const records = { '2045:3:1': rec(2045, 3, 1, 'Light Rain'), '2045:3:2': rec(2045, 3, 2, 'Overcast') };
  const env = await boot({ records, at: ts(3, 1, 12), extra: { overcastFX: true } });
  await env.setTime(ts(3, 2, 12));
  assert.deepEqual(fxState(env.scene), { particles: [], filters: ['fog'] });
});

test('0.2.7 obs: Blackout clears all module effects', async () => {
  const env = await boot({ at: ts(3, 1, 12) });
  await applyManual(env, 4);   // Heavy Rain
  assert.deepEqual(fxState(env.scene).particles, ['rain']);
  await applyManual(env, 5, 9);   // Strange: Blackout
  assert.equal(env.records()['2045:3:1'].condition, 'Blackout');
  assert.deepEqual(fxState(env.scene), { particles: [], filters: [] });
  assert.deepEqual(env.errors, []);
});

test('0.2.7 obs: Heavy Rain over Dust Storm removes the embers AND the filter', async () => {
  const env = await boot({ at: ts(3, 1, 12) });
  await applyManual(env, 5, 8);   // Dust Storm
  assert.deepEqual(fxState(env.scene), { particles: ['embers'], filters: ['fog'] });
  await applyManual(env, 4);   // Heavy Rain replaces today's record (Dust Storm event replaced too)
  assert.deepEqual(fxState(env.scene), { particles: ['rain'], filters: [] });
  assert.deepEqual(env.errors, []);
});

test('0.2.7 obs: Ash Storm over Heavy Rain replaces the rain', async () => {
  const env = await boot({ at: ts(3, 1, 12) });
  await applyManual(env, 4);   // Heavy Rain
  await applyManual(env, 5, 1);   // Ash Storm
  assert.deepEqual(fxState(env.scene), { particles: ['embers', 'fog', 'hail'], filters: [] });
  assert.deepEqual(env.errors, []);
});

test('0.2.7 obs: setting the date back restores each saved day\'s effects (Light Rain, Blood Rain, Overcast, Clear)', async () => {
  const blood = { strange: { roll: 4, durationTableRoll: 4, durationRoll: 2, amount: 2, unit: 'hours', startTimestamp: ts(3, 4, 11), endTimestamp: ts(3, 4, 13) } };
  const records = {
    '2045:3:1': rec(2045, 3, 1, 'Light Rain'), '2045:3:3': rec(2045, 3, 3, 'Overcast'),
    '2045:3:4': rec(2045, 3, 4, 'Blood Rain', blood), '2045:3:5': rec(2045, 3, 5, 'Clear'),
  };
  const env = await boot({ records, at: ts(3, 5, 12), extra: { overcastFX: true } });
  assert.deepEqual(fxState(env.scene), { particles: [], filters: [] });
  await env.setTime(ts(3, 1, 12));
  assert.deepEqual(fxState(env.scene), { particles: ['clouds', 'rain'], filters: [] });
  await env.setTime(ts(3, 4, 12));   // inside the Blood Rain window
  assert.deepEqual(fxState(env.scene), { particles: ['clouds', 'rain'], filters: [] });
  assert.equal(env.scene.flags.fxmaster.effects['swnc_blood-rain_p0'].options.tint.value, '#8A0303');
  await env.setTime(ts(3, 3, 12));
  assert.deepEqual(fxState(env.scene), { particles: [], filters: ['fog'] });
  await env.setTime(ts(3, 5, 12));
  assert.deepEqual(fxState(env.scene), { particles: [], filters: [] });
  assert.equal(env.weatherChat().length, 0);
  assert.deepEqual(env.errors, []);
});

// ---- v0.3.7 window layout

test('v0.3.7 compact strip: toolbar button collapses, double-click expands; kept per client; shows weather and events', async () => {
  const records = { '2045:3:1': rec(2045, 3, 1, 'Inversion Smog', { strange: { roll: 7, durationTableRoll: 3, durationRoll: 2, amount: 2, unit: 'days' } }) };
  const env = await boot({ records, at: ts(3, 1, 12) });
  assert.equal(env.lastData.compact, false);
  env.html.find('#ncw-compact-toggle').trigger('click');
  await env.settle();
  assert.equal(env.lastData.compact, true);
  assert.equal(env.getSetting('displayOptions').compact, true, 'remembered for this client');
  assert.equal(env.lastData.compactIcon, 'fa-smog');
  assert.deepEqual(env.lastData.activeNightCityEvents.map((e) => e.condition), ['Inversion Smog']);
  env.html.find('#ncw-compact').trigger('dblclick');
  await env.settle();
  assert.equal(env.lastData.compact, false);
  assert.deepEqual(env.errors, []);
});

test('v0.3.7 compact icon hides a pending Strange event', async () => {
  const start = ts(3, 1, 20);
  const records = { '2045:3:1': rec(2045, 3, 1, 'Ash Storm', { strange: { roll: 2, durationTableRoll: 1, durationRoll: 3, amount: 30, unit: 'minutes', startTimestamp: start, endTimestamp: start + 30 * MIN, announced: false } }) };
  const env = await boot({ records, at: ts(3, 1, 12) });
  assert.equal(env.lastData.compactIcon, 'fa-circle-question');
  assert.equal(env.lastData.currentDescription, 'Strange Weather');
  assert.deepEqual(env.errors, []);
});

test('v0.3.7 attached mode: shown by default, positioned directly below the Simple Calendar window and follows it', async () => {
  const elements = new Map();
  const mk = (id, rect) => ({ id, rect, style: {}, isConnected: true, classList: { set: new Set(), toggle(c, on) { on ? this.set.add(c) : this.set.delete(c); }, contains(c) { return this.set.has(c); } }, getBoundingClientRect() { return this.rect; } });
  const sc = mk('fsc-if', { left: 120, bottom: 260, width: 300 });
  const mine = mk('swr-container', null);
  elements.set('fsc-if', sc); elements.set('swr-container', mine);
  const env = await boot({ extra: { attachToCalendar: true } });
  const observers = [];
  globalThis.MutationObserver = class { constructor(fn) { this.fn = fn; observers.push(this); } observe() {} disconnect() {} };
  globalThis.getComputedStyle = () => ({ display: 'block', zIndex: '42' });
  globalThis.document.getElementById = (id) => elements.get(id) ?? null;
  assert.equal(env.lastData.showAttached, true, 'visible by default');
  assert.equal(env.lastData.SCContainerClasses, 'ncw-attached-wrapper', 'no longer a Simple Calendar side panel');
  env.app().calendarMoved();
  assert.deepEqual([mine.style.left, mine.style.top, mine.style.width, mine.style.zIndex], ['120px', '260px', '300px', '42']);
  sc.rect = { left: 400, bottom: 500, width: 280 };   // GM drags / resizes Simple Calendar
  observers.at(-1).fn();
  assert.deepEqual([mine.style.left, mine.style.top, mine.style.width], ['400px', '500px', '280px']);
  elements.delete('fsc-if');   // Simple Calendar closed
  env.app().calendarMoved();
  assert.equal(mine.classList.contains('ncw-no-calendar'), true);
  globalThis.document.getElementById = () => null;
  assert.deepEqual(env.errors, []);
});

test('v0.3.8: players start compact, the GM starts expanded; Night City settings show plain labels', async () => {
  const gm = await boot();
  assert.equal(gm.lastData.compact, false);
  for (const id of ['nightCityFreeze', 'overcastFX']) {
    const name = gm.registry.get(`simple-weather-night-city.${id}`).name;
    assert.doesNotMatch(name, /^swr\./, `${id}: ${name}`);
  }
  assert.equal(gm.registry.get('simple-weather-night-city.overcastFX').name, 'Overcast fog effect');
  const player = await boot({ isGM: false, extra: { dialogDisplay: true } });
  assert.equal(player.lastData.compact, true);
  assert.deepEqual([...gm.errors, ...player.errors], []);
});

test('v0.3.8: GM startup raises no error notifications (compendium seeding, condition rename)', async () => {
  const env = await boot();
  assert.deepEqual(env.notifications.filter(([k]) => k === 'error'), []);
});

test('v0.3.9: compact Simple Calendar starts bottom-right of the play area, above the weather strip, once per login', async () => {
  const env = await boot({ extra: { attachToCalendar: true } });
  const positions = [];
  const app = { element: [{ getBoundingClientRect: () => ({ width: 250, height: 90 }) }], setPosition: (p) => positions.push(p) };
  const html = { 0: app.element[0], find: (sel) => ({ length: sel === '.fsc-pj' ? 1 : 0, append() {}, on() {} }) };
  globalThis.window = { innerWidth: 1920, innerHeight: 1080, addEventListener() {} };
  globalThis.document.getElementById = (id) => (id === 'sidebar' ? { getBoundingClientRect: () => ({ left: 1600, width: 300 }) }
    : id === 'swr-container' ? { getBoundingClientRect: () => ({ height: 40 }), classList: { toggle() {} }, style: {} } : null);
  globalThis.getComputedStyle = () => ({ display: 'block', zIndex: '30' });
  env.fire('renderMainApp', app, html);
  env.fire('renderMainApp', app, html);
  await new Promise((r) => setTimeout(r, 150));
  assert.deepEqual(positions, [{ left: 1340, top: 940 }], 'right edge 10px left of the sidebar, bottom 10px above the strip; only once');
  globalThis.document.getElementById = () => null;
  assert.deepEqual(env.errors, []);
});

test('v0.3.10: manual Heavy Rain/Sleet (winter table) turns its FX on; warm day without hail/snow', async () => {
  const env = await boot({ at: ts(9, 30, 21), extra: { seasonSync: false, season: 3 } });
  const choose = (id, value) => { const el = env.html.find(id); el.val(String(value)); el.trigger('change', { value: String(value) }); };
  choose('#ncw-temp', 0); choose('#ncw-condition', 4);
  env.html.find('#swr-manual-submit').trigger('click'); await env.settle();
  assert.equal(env.records()['2045:9:30'].condition, 'Heavy Rain/Sleet');
  assert.deepEqual(fxState(env.scene), { particles: ['clouds', 'hail', 'rain', 'snowstorm'], filters: ['fog'] });
  choose('#ncw-temp', 5);
  env.html.find('#swr-manual-submit').trigger('click'); await env.settle();
  assert.equal(env.records()['2045:9:30'].celsius, 15);
  assert.deepEqual(fxState(env.scene), { particles: ['rain'], filters: ['fog'] }, 'v0.3.11: Heavy Rain particles');
  assert.deepEqual(env.errors, []);
});

test('v0.3.10 layout: toolbar, season, selectors, Apply, weather, Pause (top to bottom)', async () => {
  const fs = await import('node:fs');
  const t = fs.readFileSync(new URL('../templates/weather-dialog.hbs', import.meta.url), 'utf8');
  const order = ['id="swr-tool-bar"', 'id="swr-season-bar"', 'class="ncw-fields"', 'id="swr-manual-bar"', 'class="swr-weather-content"', 'id="ncw-footer"'].map((k) => t.indexOf(k));
  assert.ok(order.every((v) => v > 0));
  assert.deepEqual([...order].sort((a, b) => a - b), order);
});
