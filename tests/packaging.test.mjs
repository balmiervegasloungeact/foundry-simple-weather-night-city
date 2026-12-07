import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

const read = (f) => fs.readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('manifest identity, version and URLs agree', () => {
  const m = JSON.parse(read('module.json'));
  assert.equal(m.id, 'simple-weather-night-city');
  assert.equal(m.compatibility.verified, '12.343');
  assert.equal(m.download, `https://github.com/balmiervegasloungeact/foundry-simple-weather-night-city/releases/download/${m.version}/simple-weather-night-city.zip`);
  assert.equal(m.manifest, 'https://raw.githubusercontent.com/balmiervegasloungeact/foundry-simple-weather-night-city/main/module.json');
  const bundle = read('scripts/index.js');
  assert.ok(bundle.includes(`version: "${m.version}"`), 'bundle embeds the manifest version');
});

test('forecasting is absent from template, settings and bundle', () => {
  assert.doesNotMatch(read('templates/weather-dialog.hbs'), /forecast/i);
  const bundle = read('scripts/index.js');
  assert.doesNotMatch(bundle, /useForecasts|generateForecast|getForecasts/);
});

test('template keeps the original Simple Weather window and the Night City controls', () => {
  const t = read('templates/weather-dialog.hbs');
  for (const id of ['swr-container', 'swr-calendar-box', 'swr-weather-box', 'swr-season-selection', 'swr-chat-repost', 'swr-weather-refresh', 'swr-fx-toggle', 'swr-manual-pause', 'ncw-temp', 'ncw-condition', 'ncw-strange', 'ncw-duration', 'swr-manual-submit'])
    assert.ok(t.includes(`id="${id}"`), id);
  assert.match(t, /\{\{title\}\}/);   // event text is escaped, not triple-stash HTML
  assert.doesNotMatch(t, /\{\{\{/);
});

test('bundle never uses FXMaster global replacement calls or the name-ignoring switch hook', () => {
  const bundle = read('scripts/index.js');
  assert.doesNotMatch(bundle, /updateParticleEffects|setFilters\(|switchParticleEffect/);
});

test('release workflow guards still match the bundle', () => {
  const bundle = read('scripts/index.js');
  assert.ok(bundle.includes('static outputWeatherToChat'));
  assert.ok(bundle.includes('date.display?.weekday'));
  assert.ok(!bundle.includes('date.weekdays[this._currentWeather.date.dayOfTheWeek]'));
});
