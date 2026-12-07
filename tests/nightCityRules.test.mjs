import test from 'node:test';
import assert from 'node:assert/strict';
import { SEASONS, STRANGE, DURATION_UNIT, DURATION_LABELS, seasonForMonth, generateNightCityWeather, buildNightCityResult } from '../src/weather/nightCityRules.mjs';

const seq = (...values) => { let i = 0; return () => values[i++]; };
const face = (n, sides) => (n - 0.5) / sides;   // rng value that produces die face n

test('DLC tables (Night City Weather pp. 2-3)', () => {
  assert.deepEqual(SEASONS.winter.temperature.map((t) => t[1]), [2, 4, 4, 10, 10, 15]);
  assert.deepEqual(SEASONS.spring.condition, ['Clear', 'Light Rain', 'Overcast', 'Light Rain', 'Heavy Rain', 'Strange']);
  assert.deepEqual(SEASONS.summer.temperature.map((t) => t[1]), [15, 21, 21, 27, 27, 32]);
  assert.deepEqual(SEASONS.autumn.condition, ['Light Rain/Sleet', 'Clear', 'Overcast', 'Overcast', 'Clear', 'Strange']);
  assert.equal(STRANGE.length, 10);
  assert.deepEqual(DURATION_UNIT, ['minutes', 'minutes', 'days', 'hours', 'hours', 'minutes', 'days', 'days', 'minutes', 'days']);
  assert.equal(DURATION_LABELS.length, 10);
});

test('zero-based Simple Calendar months map to DLC seasons', () => {
  assert.deepEqual([0, 1, 2, 4, 5, 7, 8, 10, 11].map(seasonForMonth), ['winter', 'winter', 'spring', 'spring', 'summer', 'summer', 'autumn', 'autumn', 'winter']);
});

test('ordinary days use exactly two independent d6 rolls', () => {
  let calls = 0;
  const w = generateNightCityWeather({ year: 2045, month: 6, day: 0 }, () => { calls++; return 0; });
  assert.equal(calls, 2);
  assert.equal(w.strange, null);
  assert.equal(w.condition, 'Light Rain');
});

test('strange: independent d10 condition, d10 duration column, d6 amount', () => {
  const w = generateNightCityWeather({ year: 2045, month: 6, day: 13 }, seq(face(1, 6), face(6, 6), face(3, 10), face(3, 10), face(3, 6)));
  assert.equal(w.condition, 'Flooding');
  assert.deepEqual([w.strange.roll, w.strange.durationTableRoll, w.strange.durationRoll, w.strange.amount, w.strange.unit], [3, 3, 3, 3, 'days']);
  const m = generateNightCityWeather({ year: 2045, month: 6, day: 13 }, seq(face(1, 6), face(6, 6), face(1, 10), face(9, 10), face(4, 6)));
  assert.deepEqual([m.condition, m.strange.amount, m.strange.unit], ['Radioactive Windstorm', 40, 'minutes']);
});

test('Temperature Extreme resolves by temperature band', () => {
  assert.equal(buildNightCityResult({ year: 1, month: 0, day: 0 }, 'winter', { temperature: 1, condition: 6, strange: 8, durationTable: 3, duration: 1 }).condition, 'Cold Snap');
  assert.equal(buildNightCityResult({ year: 1, month: 6, day: 0 }, 'summer', { temperature: 1, condition: 6, strange: 8, durationTable: 3, duration: 1 }).condition, 'Heat Wave');
});

test('season override (original season selector) changes the table, not the date key', () => {
  const w = generateNightCityWeather({ year: 2045, month: 0, day: 4 }, () => 0, 'summer');
  assert.equal(w.season, 'summer');
  assert.equal(w.key, '2045:0:4');
});

test('manual faces are validated', () => {
  assert.throws(() => buildNightCityResult({ year: 1, month: 0, day: 0 }, 'winter', { temperature: 7, condition: 1 }));
  assert.throws(() => buildNightCityResult({ year: 1, month: 0, day: 0 }, 'winter', { temperature: 1, condition: 6 }));
});
