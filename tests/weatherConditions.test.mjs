/**
 * Night City weather conditions, chat tools, scheduled strange weather and audio: data checks and simulated-Foundry
 * wiring through the real bundle. Simulation only: it does not prove Token HUD rendering, real compendium writes,
 * CPR's roll dialog / damage routine, chat rendering, Foundry audio playback or Pneuma's code.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  CONDITIONS, CHECKS, DAMAGE, itemData, tableData, cprSlugify, REF_DEX_SKILLS, statusId, itemUuid, itemId, TABLE_IDS, LINK,
  weatherPromptKeys, weatherPromptHtml, promptHtml, contentHash, MODULE_ID, checkSucceeds,
  newCheckCard, newDamageCard, cardWithRoll, cardWithDamage, cardWithApplication, cardWithUndo, cardWithInjuries, cardHtml,
} from '../src/conditions/weatherConditions.mjs';
import { scheduleStrange, dueAnnouncements } from '../src/weather/nightCityEvents.mjs';
import { Env, ts, HOUR, MIN } from './harness/foundryMock.mjs';

const byKey = (k) => CONDITIONS.find((c) => c.key === k);
const desc = (k) => itemData(byKey(k)).system.description.value;

// ---------------------------------------------------------------- data

test('REF/DEX skill-check penalties as specified by the GM', () => {
  assert.deepEqual(Object.fromEntries(CONDITIONS.filter((c) => !c.armor).map((c) => [c.key, c.penalty])), {
    'light-rain': -1, 'heavy-rain': -2, 'acid-rain': 0, 'blood-rain': -1, 'ash-storm': -2, 'dust-storm': -2, 'inversion-smog': -4,
    'deadly-thunderstorm': -2, 'radioactive-windstorm': 0, 'cold-snap': -2, 'heat-wave': 0, hot: 0, cold: 0, flooding: 0, blackout: 0,
  });
});

test('armor penalty items: MOVE only (CPR already applies REF/DEX at roll time); increases hit REF, DEX and MOVE', () => {
  const changes = (k) => itemData(byKey(k)).effects[0].changes.map((c) => `${c.key}=${c.value}`);
  assert.deepEqual(changes('armor-move-2'), ['system.stats.move.value=-2']);
  assert.deepEqual(changes('armor-increase-2'), ['system.stats.ref.value=-2', 'system.stats.dex.value=-2', 'system.stats.move.value=-2']);
});

test('items match the core Critical Injury shape; every change satisfies CPRMod (cats + situational per index)', () => {
  for (const c of CONDITIONS) {
    const it = itemData(c);
    assert.equal(it.type, 'criticalInjury');
    assert.equal(it.system.usage, 'toggled');
    const e = it.effects[0];
    assert.deepEqual(e.statuses, [statusId(c.key)]);
    e.changes.forEach((ch, i) => {
      assert.equal(ch.mode, 2);
      assert.ok(e.flags['cyberpunk-red-core'].changes.cats[i]);
      assert.equal(e.flags['cyberpunk-red-core'].changes.situational[i].isSituational, false);
    });
    assert.ok(fs.existsSync(new URL(`../${it.img.replace('modules/simple-weather-night-city/', '')}`, import.meta.url)), it.img);
  }
});

test('penalty keys are CPR skill slugs and cover the GM characters\' REF/DEX skills', () => {
  const keys = itemData(byKey('light-rain')).effects[0].changes.map((c) => c.key);
  assert.equal(keys.length, REF_DEX_SKILLS.length);
  assert.equal(cprSlugify('Resist Torture/Drugs'), 'resistTortureOrDrugs');
  const actor = JSON.parse(fs.readFileSync(new URL('../reference/actors/the-tank.json', import.meta.url), 'utf8'));
  for (const s of actor.items.filter((i) => ['ref', 'dex'].includes(i.system.stat))) assert.ok(REF_DEX_SKILLS.includes(s.name), s.name);
});

test('links use the verified Cyberpunk RED item ids', () => {
  assert.match(LINK.flashbang, /core_ammo\.Item\.e8gDMbdK1oPKwhqW/);
  assert.match(LINK.foreignObject, /core_critical-injuries-body\.Item\.xTQ2T50UGNY8DrHl/);
  assert.match(LINK.vialOfPoison, /core_gear\.Item\.gaGUmTGViuxZ4mqR/);
  assert.match(LINK.damagedEye, /core_critical-injuries-head\.Item\.qoegLCfpEOQifeZq/);
  assert.match(LINK.damagedEar, /core_critical-injuries-head\.Item\.qRkCxq0KTuBnw2wj/);
});

test('DVs: Blood Rain biotoxin DV15, poison DV13, flashbang DV15', () => {
  assert.match(desc('blood-rain'), /DV15 Resist Torture\/Drugs/);
  assert.deepEqual(Object.fromEntries(Object.entries(CHECKS).map(([k, c]) => [k, c.dv])), { biotoxin: 15, 'poison-ash': 13, 'poison-smog': 13, flashbang: 15 });
});

test('v0.3.4: chat prompts roll the tables; item descriptions keep a link (buttons only work in chat)', () => {
  const prompt = promptHtml(byKey('blood-rain'), 'X');
  assert.match(prompt, /data-ncw-table="bloodRain"/);
  assert.doesNotMatch(prompt, /RollTable\./, 'no table link in the prompt');
  assert.match(weatherPromptHtml(['deadly-thunderstorm']), /data-ncw-table="lightning"/);
  assert.match(weatherPromptHtml(['deadly-thunderstorm']), /data-ncw-damage-roll="lightning"/);
  assert.ok(desc('blood-rain').includes(`RollTable.${TABLE_IDS.bloodRain}`));
  for (const c of CONDITIONS) assert.doesNotMatch(desc(c.key), /<button/);
});

test('v0.3.6: one card holds the request, every roll, the damage roll, applications and undo', () => {
  assert.equal(checkSucceeds(14, 13), true);
  assert.equal(checkSucceeds(13, 13), false, 'must beat the DV');
  let card = newCheckCard('poison-smog');
  assert.match(cardHtml(card), /data-ncw-card="roll"/);
  assert.doesNotMatch(cardHtml(card), /data-ncw-card="roll"[^>]*ncw-gm|ncw-gm[^>]*data-ncw-card="roll"/, 'roll button is for players');
  card = cardWithRoll(card, { actorUuid: 'Actor.a', name: 'Brushfire', total: 12, detail: 'd10 4' });
  card = cardWithRoll(card, { actorUuid: 'Actor.b', name: 'Tank', total: 16 });
  assert.deepEqual(card.rows.map((r) => [r.name, r.ok]), [['Brushfire', false], ['Tank', true]]);
  let html = cardHtml(card);
  assert.match(html, /Brushfire<\/b>: 12 vs DV13 <span class="ncw-detail">\(d10 4\)<\/span>: <b class="ncw-fail">Failure/);
  assert.equal((html.match(/data-ncw-card="damage"/g) ?? []).length, 1, 'damage button only for the failure');
  assert.match(html, /class="ncw-btn ncw-gm" data-ncw-card="damage" data-row="r0"/, 'damage roll is GM only');
  card = cardWithRoll(card, { actorUuid: 'Actor.a', name: 'Brushfire', total: 11 });
  assert.equal(card.rows.length, 2, 're-roll replaces the row');
  card = cardWithDamage(card, 'r0', { total: 7, formula: '2d6', dice: [3, 4] });
  html = cardHtml(card);
  assert.match(html, /<b>7<\/b> poison damage directly to HP \(armor doesn't apply\) <span class="ncw-detail">\(2d6: 3, 4\)/);
  assert.match(html, /data-ncw-card="apply" data-row="r0" data-target="Actor\.a"[^>]*>.*Apply to Brushfire/);
  assert.match(html, /data-target="selected"/);
  card = cardWithApplication(card, 'r0', { actorUuid: 'Actor.a', name: 'Brushfire', before: 40, after: 33, ablated: false });
  card = cardWithApplication(card, 'r0', { actorUuid: 'Actor.c', name: 'Desert Storm', before: 30, after: 23, ablated: false });
  assert.match(cardHtml(card), /Brushfire: HP 40 → 33 <button[^>]*data-ncw-card="undo" data-row="r0" data-app="a0"/);
  card = cardWithUndo(card, 'r0', 'a0');
  assert.match(cardHtml(card), /ncw-applied ncw-undone">Brushfire: HP 40 → 33 <i>\(undone\)/);
  assert.equal(cardWithRoll(card, { actorUuid: 'Actor.a', name: 'Brushfire', total: 20 }).rows.length, 3, 'a row with damage applied is kept');
  const flash = cardWithRoll(newCheckCard('flashbang'), { actorUuid: 'Actor.a', name: 'Brushfire', total: 3 });
  assert.match(cardHtml(flash), /data-ncw-card="injuries"[^>]*>.*Apply Damaged Eye \+ Damaged Ear/);
  assert.match(cardHtml(cardWithInjuries(flash, 'r0', { names: ['Damaged Eye', 'Damaged Ear'], itemIds: ['i1', 'i2'] })), /Damaged Eye, Damaged Ear added <button[^>]*undo-injuries/);
  const bolt = newDamageCard('lightning', { total: 20, formula: '6d6', dice: [6, 5, 4, 3, 1, 1] });
  assert.match(cardHtml(bolt), /<b>20<\/b> lightning damage to the body \(armor applies; armor ablates by 1\)/);
  assert.doesNotMatch(cardHtml(bolt), /data-target="Actor/, 'no character yet: apply to selected only');
  assert.deepEqual(Object.fromEntries(Object.entries(DAMAGE).map(([k, d]) => [k, `${d.formula} ${d.mode}`])), {
    biotoxin: '3d6 direct', 'poison-ash': '2d6 direct', 'poison-smog': '2d6 direct', lightning: '6d6 body',
  });
});

test('tables cover every 1d6 face exactly once; close strike offers lightning damage and the flashbang check', () => {
  for (const t of tableData()) {
    const faces = t.results.flatMap((r) => Array.from({ length: r.range[1] - r.range[0] + 1 }, (_, i) => r.range[0] + i)).sort();
    assert.deepEqual(faces, [1, 2, 3, 4, 5, 6], t.name);
  }
  const close = tableData()[1].results[1].text;
  assert.match(close, /data-ncw-damage-roll="lightning"/);
  assert.match(close, /data-ncw-request="flashbang"/);
  assert.match(tableData()[0].results[1].text, /data-ncw-request="biotoxin"/);
});

test('ids are fixed (same as v0.3.1); content hash changes with content', () => {
  assert.equal(itemId('blood-rain'), 'm4y9mA2PL3OZpfWi');
  assert.equal(TABLE_IDS.bloodRain, 'pr7W2CQrw4k7BpXu');
  assert.ok(contentHash({ x: 1 }) !== contentHash({ x: 2 }));
});

test('weather prompt keys; a pending strange event is left out until it starts', () => {
  assert.deepEqual(weatherPromptKeys({ condition: 'Clear', temperature: 'Warm' }), []);
  assert.deepEqual(weatherPromptKeys({ condition: 'Heavy Rain/Sleet', temperature: 'Cold' }), ['heavy-rain', 'cold']);
  assert.deepEqual(weatherPromptKeys({ condition: 'Ash Storm', temperature: 'Hot' }, [], { includeCondition: false }), ['hot']);
});

test('scheduling: minutes/hours events start at a rolled hour; day events at midnight; due list respects announced', () => {
  const cal = { toTimestamp: ({ day, hour, minute }) => day * 1440 + hour * 60 + minute, plusInterval: (t, i) => t + (i.day ?? 0) * 1440 + (i.hour ?? 0) * 60 + (i.minute ?? 0) };
  const r = scheduleStrange({ key: 'k', date: { year: 1, month: 0, day: 2 }, condition: 'Ash Storm', strange: { amount: 30, unit: 'minutes' } }, cal, () => 10);
  assert.equal(r.strange.startHour, 9);
  assert.deepEqual([r.strange.startTimestamp, r.strange.endTimestamp], [2880 + 540, 2880 + 570]);
  const d = scheduleStrange({ key: 'd', date: { year: 1, month: 0, day: 2 }, condition: 'Flooding', strange: { amount: 2, unit: 'days' } }, cal, () => 10);
  assert.equal(d.strange.startHour, 0);
  r.strange.announced = false;
  assert.deepEqual(dueAnnouncements({ k: r }, 2880 + 500, cal), []);
  assert.deepEqual(dueAnnouncements({ k: r }, 2880 + 545, cal).map((x) => [x.record.key, x.ended]), [['k', false]]);
  assert.deepEqual(dueAnnouncements({ k: r }, 2880 + 600, cal).map((x) => x.ended), [true]);
  delete r.strange.announced;
  assert.deepEqual(dueAnnouncements({ k: r }, 2880 + 545, cal), [], 'older records count as announced');
});

test('manifest declares both compendiums; no new settings from the conditions code', () => {
  const m = JSON.parse(fs.readFileSync(new URL('../module.json', import.meta.url), 'utf8'));
  assert.deepEqual(m.packs.map((p) => [p.name, p.type]), [['weather-conditions', 'Item'], ['weather-tables', 'RollTable']]);
  for (const f of ['conditions.ts', 'packSeeder.ts'])
    assert.doesNotMatch(fs.readFileSync(new URL(`../src/conditions/${f}`, import.meta.url), 'utf8'), /settings\.register/);
});

// ---------------------------------------------------------------- simulated Foundry, real bundle
const BUNDLE = new URL('../scripts/index.js', import.meta.url).pathname;
let instance = 0;
async function boot(opts = {}, { records = null, at = ts(3, 1, 12), fx = 'off', extra = {}, random = null } = {}) {
  const env = new Env(opts);
  env.install();
  env.setting('useFX', fx);
  if (records) env.setting('nightCityRecords', records);
  for (const [k, v] of Object.entries(extra)) env.setting(k, v);
  await env.load(BUNDLE, `c${++instance}`);
  if (random) Math.random = random;
  env.sc.state.now = at;
  await env.start();
  return env;
}
const nc = (actor) => actor.items.map((i) => i.flags?.['simple-weather-night-city']?.condition).filter(Boolean).sort();
const pack = (env, name) => env.packs.get(`simple-weather-night-city.${name}`);
const cards = (env, flag) => env.chat.filter((m) => m.flags?.['simple-weather-night-city']?.[flag]);

test('compendiums: filled on GM load with fixed ids and relocked; not rewritten when current; unknown removed', async () => {
  const env = await boot();
  const items = pack(env, 'weather-conditions');
  assert.equal(items.docs.size, CONDITIONS.length);
  assert.equal(pack(env, 'weather-tables').docs.size, 2);
  assert.equal(items.locked, true);
  const writes = items.writes;
  const env2 = new Env({ settings: env.store }); env2.install(); env2.packs = env.packs;
  await env2.load(BUNDLE, `c${++instance}`); env2.sc.state.now = ts(3, 1, 12); await env2.start();
  assert.equal(items.writes, writes);
  items.docs.set('zzzzzzzzzzzzzzzz', { _id: 'zzzzzzzzzzzzzzzz', name: 'retired', flags: {} });
  const env3 = new Env({ settings: env.store }); env3.install(); env3.packs = env.packs;
  await env3.load(BUNDLE, `c${++instance}`); env3.sc.state.now = ts(3, 1, 12); await env3.start();
  assert.ok(!items.docs.has('zzzzzzzzzzzzzzzz'));
  assert.deepEqual([...env.errors, ...env2.errors, ...env3.errors], []);
});

test('Token HUD group entries toggle the item; conditions are not in CONFIG.statusEffects', async () => {
  const env = await boot();
  assert.equal(CONFIG.statusEffects.some((s) => s.id.startsWith('swnc-')), false);
  const actor = new env.Actor('Brushfire');
  const api = env.api();
  assert.equal(await api.toggleCondition(actor, 'inversion-smog'), true);
  await env.settle();
  assert.deepEqual(nc(actor), ['inversion-smog']);
  assert.ok(actor.statuses.has('swnc-inversion-smog'));
  assert.equal(await api.toggleCondition(actor, 'inversion-smog'), false);
  assert.deepEqual(nc(actor), []);
  assert.deepEqual(env.errors, []);
});

test('one card: GM request -> player roll via socket -> GM damage roll -> apply twice -> undo', async () => {
  const env = await boot();
  const api = env.api();
  const card = await api.requestCheck('poison-smog');
  assert.equal(cards(env, 'card').length, 1);
  assert.equal(card.whisper, undefined, 'public');

  // player client: rolls, sends the result to the GM instead of editing the GM's message
  const pc = new env.Actor('Brushfire', { skills: { 'Resist Torture/Drugs': 12 }, hp: 40 });
  canvas.tokens.controlled.push({ actor: pc, id: 'tok1', document: {} });
  game.user.isGM = false;
  assert.equal(await api.rollCheck(card.id), 12);
  assert.equal(card.flags[MODULE_ID].card.rows.length, 0, 'players never write the card');
  const [sent] = env.socketSent;
  assert.equal(sent.channel, 'module.simple-weather-night-city');
  assert.equal(sent.packet.type, 'ncw-card-roll');

  // GM client receives it
  game.user.isGM = true;
  const handler = env.socketHandlers.find((h) => h.channel === 'module.simple-weather-night-city');
  assert.ok(handler, 'socket listener registered');
  handler.fn(sent.packet);
  await env.settle(); await new Promise((r) => setTimeout(r, 0));
  assert.deepEqual(card.flags[MODULE_ID].card.rows.map((r) => [r.name, r.total, r.ok]), [['Brushfire', 12, false]]);
  assert.match(card.content, /Brushfire<\/b>: 12 vs DV13/);

  // GM rolls damage in the same card, applies it to Brushfire and to a selected token, then undoes one
  const click = async (action, data = {}) => {
    const button = { dataset: { ncwCard: action, ...data } };
    await env.exports._cardAction(card.id, button);
    await env.settle();
  };
  env.nextRoll = 7;
  await click('damage', { row: 'r0' });
  assert.equal(card.flags[MODULE_ID].card.rows[0].damage.total, 7);
  await click('apply', { row: 'r0', target: pc.uuid });
  assert.equal(pc.system.derivedStats.hp.value, 33);
  const other = new env.Actor('Desert Storm', { hp: 30 });
  canvas.tokens.controlled.splice(0, 1, { actor: other, id: 'tok2', document: {} });
  await click('apply', { row: 'r0', target: 'selected' });
  assert.equal(other.system.derivedStats.hp.value, 23);
  await click('undo', { row: 'r0', app: 'a0' });
  assert.equal(pc.system.derivedStats.hp.value, 40, 'undo gives the HP back');
  assert.match(card.content, /Brushfire: HP 40 → 33 <i>\(undone\)/);
  assert.match(card.content, /Desert Storm: HP 30 → 23 <button/);
  assert.equal(cards(env, 'card').length, 1, 'everything stayed in one card');
  assert.deepEqual(env.errors, []);
});

test('lightning: body damage uses armor SP and ablation (no CPR _applyDamage); undo restores both; flashbang injuries undo', async () => {
  const env = await boot();
  const api = env.api();
  const pc = new env.Actor('Tank', { hp: 40, sp: 11 });
  const r = await api.applyDamage(pc, 'lightning', 20);
  assert.deepEqual([r.before, r.after, r.ablated], [40, 31, true]);
  assert.equal(pc.ablation, 1);
  await api.undoDamage(pc, r);
  assert.deepEqual([pc.system.derivedStats.hp.value, pc.ablation], [40, 0]);
  const blocked = await api.applyDamage(pc, 'lightning', 8);
  assert.deepEqual([blocked.after, blocked.ablated], [40, false], 'stopped by SP 11: no damage, no ablation');
  const card = await api.rollDamage('lightning');
  assert.match(card.content, /lightning damage to the body/);
  const inj = await api.applyInjuries(pc, 'flashbang');
  assert.deepEqual(inj.names, ['Damaged Eye', 'Damaged Ear']);
  assert.equal(inj.itemIds.length, 2);
  assert.deepEqual((await api.applyInjuries(pc, 'flashbang')).names, [], 'not twice');
  await assert.rejects(api.applyDamage(new env.Actor('NPC', { owner: false }), 'lightning', 5), /don't own/);
  assert.deepEqual(env.errors, []);
});

test('table buttons draw from the module compendium', async () => {
  const env = await boot();
  await env.api().rollTable('bloodRain');
  await env.api().rollTable('lightning');
  assert.deepEqual(env.drawn, ['Blood Rain', 'Lightning Strikes']);
  assert.deepEqual(env.errors, []);
});

// ---- scheduled strange weather (v0.3.4)

// random source that forces: winter temperature face 1, condition face 6 (Strange), strange face 2 (Ash Storm),
// duration column 1 (1d6 x 10 minutes), duration 3 (30 minutes), d24 = 10 (09:00)
const strangeDay = () => {
  const faces = [[1, 6], [6, 6], [2, 10], [1, 10], [3, 6], [10, 24]];
  let i = 0;
  return () => { const f = faces[i++]; return f ? (f[0] - 0.5) / f[1] : 0.5; };
};

test('new day at midnight: Strange Weather is pre-rolled, hidden until its rolled hour, then announced with FX and sound', async () => {
  const env = await boot({}, { at: ts(0, 10, 0, 5), fx: 'fxmaster', random: strangeDay() });
  const rec = env.records()['2045:0:10'];
  assert.equal(rec.condition, 'Ash Storm');
  assert.equal(rec.strange.startHour, 9);
  assert.equal(rec.strange.announced, false);
  assert.equal(rec.strange.startTimestamp, ts(0, 10, 9, 0));
  assert.equal(rec.strange.endTimestamp, ts(0, 10, 9, 30));

  const [post] = env.weatherChat();
  assert.match(post.content, /- Strange Weather$/, 'players only see "Strange Weather"');
  assert.doesNotMatch(post.content, /Ash Storm/);
  const [prompt] = env.prompts();
  assert.match(prompt.content, /Hidden from players until it starts: <b>Ash Storm<\/b>/);
  assert.equal(env.lastData.currentDescription, 'Strange Weather', 'description line stays short (v0.3.6)');
  assert.equal(env.lastData.upcomingNote, 'Upcoming: Ash Storm at 09:00 (30 minutes)', 'GM detail on its own line');
  assert.equal(Object.keys(env.scene.flags?.fxmaster?.effects ?? {}).length, 0, 'no FX yet');
  assert.deepEqual(env.playingTracks(), []);

  await env.setTime(ts(0, 10, 8, 59));
  assert.equal(env.weatherChat().length, 1, 'nothing before the start');

  await env.setTime(ts(0, 10, 9, 0));
  assert.equal(env.records()['2045:0:10'].strange.announced, true);
  const begins = env.weatherChat()[1];
  assert.match(begins.content, /Strange Weather begins: Ash Storm, lasts 30 minutes/);
  assert.ok(env.prompts().some((p) => /<h4>Ash Storm<\/h4>/.test(p.content)), 'GM reminder for Ash Storm');
  assert.ok(Object.keys(env.scene.flags.fxmaster.effects).some((k) => k.startsWith('swnc_ash-storm_')));
  assert.deepEqual(env.playingTracks(), ['HeavyWind', 'Snow', 'WildFire']);

  await env.setTime(ts(0, 10, 9, 20));
  assert.equal(env.weatherChat().length, 2, 'announced once');
  await env.setTime(ts(0, 10, 9, 30));
  assert.equal(Object.keys(env.scene.flags.fxmaster.effects).length, 0, 'FX end with the event');
  assert.deepEqual(env.playingTracks(), []);
  assert.equal(env.lastData.currentDescription, 'Ash Storm (ended)');
  assert.deepEqual(env.errors, []);
});

test('jumping past a pending event marks it without announcing it', async () => {
  const env = await boot({}, { at: ts(0, 10, 0, 5), random: strangeDay() });
  await env.setTime(ts(0, 10, 18, 0));
  assert.equal(env.records()['2045:0:10'].strange.announced, true);
  assert.equal(env.weatherChat().length, 1);
  assert.deepEqual(env.errors, []);
});

test('manual Apply of Strange Weather starts now and is announced at once', async () => {
  const env = await boot({}, { at: ts(0, 5, 20) });
  const choose = (id, value) => { const el = env.html.find(id); el.val(value); el.trigger('change', { value }); };
  choose('#ncw-condition', '5'); choose('#ncw-strange', '1'); choose('#ncw-duration', '0'); choose('#ncw-temp', '0');
  env.html.find('#swr-manual-submit').trigger('click');
  await env.settle();
  const rec = env.records()['2045:0:5'];
  assert.equal(rec.condition, 'Ash Storm');
  assert.equal(rec.strange.startTimestamp, ts(0, 5, 20));
  assert.equal(rec.strange.announced, undefined);
  assert.match(env.weatherChat().at(-1).content, /Ash Storm.*Strange Weather, lasts/);
  assert.deepEqual(env.errors, []);
});

test('end an active strange event early from the window', async () => {
  const start = ts(3, 1, 10);
  const records = {
    '2045:3:1': { key: '2045:3:1', date: { year: 2045, month: 3, day: 1 }, season: 'spring', temperature: 'Cool', celsius: 10, fahrenheit: 50, condition: 'Inversion Smog',
      strange: { roll: 7, durationTableRoll: 3, durationRoll: 3, amount: 3, unit: 'days', startTimestamp: start, endTimestamp: start + 3 * 86400 }, rolls: { temperature: 2, condition: 6 } },
  };
  const env = await boot({}, { records, at: ts(3, 1, 12) });
  assert.deepEqual(env.lastData.activeNightCityEvents.map((e) => e.key), ['2045:3:1']);
  await env.api().endStrangeEvent('2045:3:1');
  await env.settle();
  assert.equal(env.records()['2045:3:1'].strange.endTimestamp, ts(3, 1, 12));
  assert.deepEqual(env.lastData.activeNightCityEvents, []);
  assert.deepEqual(env.errors, []);
});

// ---- audio (v0.3.4)

test('audio: playlist renamed, upstream files inside this module, Geiger from assets, volume setting migrated from 0.5 to 30', async () => {
  const env = await boot({}, { extra: { soundVolume: 0.5 } });
  assert.equal(env.playlist.name, 'Simple Weather: NC Edition');
  assert.equal(env.playlist.mode, 2, 'simultaneous, so layers can play together');
  const paths = env.playlist.sounds.list.map((s) => s.path);
  assert.ok(paths.filter((p) => !p.includes('geiger')).every((p) => p.startsWith('modules/simple-weather-night-city/sounds/')), paths.join());
  assert.ok(paths.includes('assets/simple-weather-nc/geigercounter.mp3'), 'Geiger lives outside the module folder');
  assert.equal(env.getSetting('soundVolume'), 30);
  assert.deepEqual(env.errors, []);
});

test('audio: layered tracks at their levels, switched on, changed and off with the weather', async () => {
  const strange = (cond, roll) => ({ condition: cond, strange: { roll, durationTableRoll: 3, durationRoll: 1, amount: 1, unit: 'days' } });
  const rec = (day, extra) => ({ key: `2045:6:${day}`, date: { year: 2045, month: 6, day }, season: 'summer', temperature: 'Warm', celsius: 21, fahrenheit: 70, rolls: { temperature: 2, condition: 6 }, ...extra });
  const records = {
    '2045:6:1': rec(1, strange('Radioactive Windstorm', 1)),
    '2045:6:3': rec(3, strange('Deadly Thunderstorm', 6)),
    '2045:6:5': rec(5, { condition: 'Clear', strange: null }),
  };
  const env = await boot({}, { records, at: ts(6, 1, 12), fx: 'fxmaster' });
  assert.deepEqual(env.playingTracks(), ['Geiger', 'HeavyWind']);
  assert.ok(env.trackVolume('Geiger') < env.trackVolume('HeavyWind'), '20% below 30%');
  await env.setTime(ts(6, 3, 12));
  assert.deepEqual(env.playingTracks(), ['Rain', 'RainThunder', 'Thunder']);
  await env.setTime(ts(6, 5, 12));
  assert.deepEqual(env.playingTracks(), []);
  assert.equal(env.playlist.playing, false);
  assert.deepEqual(env.errors, []);
});

test('non-CPR worlds and players register/write nothing', async () => {
  const player = await boot({ isGM: false });
  assert.equal(pack(player, 'weather-conditions').docs.size, 0);
  const other = await boot({ system: 'dnd5e' });
  assert.equal(pack(other, 'weather-conditions').docs.size, 0);
  assert.deepEqual([...player.errors, ...other.errors], []);
});

test('v0.3.6 audio: no playlist writes while audio is locked; applied after the first click, at audible levels', async () => {
  const records = { '2045:6:1': { key: '2045:6:1', date: { year: 2045, month: 6, day: 1 }, season: 'summer', temperature: 'Warm', celsius: 21, fahrenheit: 70, condition: 'Light Rain', strange: null, rolls: { temperature: 2, condition: 1 } } };
  const env = new Env(); env.install();
  let unlock;
  env.audio.locked = true;
  env.audio.unlock = new Promise((r) => { unlock = r; });
  env.setting('useFX', 'fxmaster'); env.setting('nightCityRecords', records); env.setting('soundVolume', 0.5);
  await env.load(BUNDLE, `c${++instance}`); env.sc.state.now = ts(6, 1, 12); await env.start();
  assert.deepEqual(env.playingTracks(), [], 'nothing started before the unlock');
  env.audio.locked = false; unlock(); await new Promise((r) => setTimeout(r, 0)); await env.settle();
  assert.deepEqual(env.playingTracks(), ['Rain']);
  assert.ok(env.trackVolume('Rain') > 0.1, `audible volume, got ${env.trackVolume('Rain')}`);
  assert.equal(env.playlist.sounds.list.find((x) => x.name === 'Rain').fade, 0);
  assert.deepEqual(env.errors, []);
});

test('audio: duplicate module playlists from older builds are removed, ours renamed', async () => {
  const env = new Env(); env.install();
  env.setting('useFX', 'off');
  env.playlist.flags['simple-weather-night-city.playlist'] = true;
  env.playlist.name = 'Simple Weather';
  let deleted = 0;
  const dup = { name: 'Simple Weather', flags: { 'simple-weather-night-city.playlist': true }, getFlag(s, k) { return this.flags[`${s}.${k}`]; }, async delete() { deleted++; env.playlists.splice(env.playlists.indexOf(dup), 1); } };
  const upstream = { name: 'Simple Weather', flags: {}, getFlag() { return undefined; } };
  env.playlists.push(dup, upstream);
  await env.load(BUNDLE, `c${++instance}`); env.sc.state.now = ts(3, 1, 12); await env.start();
  assert.equal(deleted, 1);
  assert.equal(env.playlist.name, 'Simple Weather: NC Edition');
  assert.ok(env.playlists.includes(upstream), 'upstream Simple Weather playlist untouched');
  assert.deepEqual(env.errors, []);
});

test('v0.3.8: conditions are named after the condition alone, everywhere', () => {
  assert.equal(itemData(byKey('deadly-thunderstorm')).name, 'Deadly Thunderstorm');
  assert.equal(itemData(byKey('deadly-thunderstorm')).effects[0].name, 'Deadly Thunderstorm');
  assert.equal(itemId('deadly-thunderstorm'), itemId('deadly-thunderstorm'), 'same id');
  assert.equal(itemId('blood-rain'), 'm4y9mA2PL3OZpfWi', 'ids unchanged by the rename');
  for (const c of CONDITIONS) {
    const d = itemData(c);
    for (const text of [d.name, d.effects[0].name, d.system.description.value, promptHtml(c, 'X'), weatherPromptHtml([c.key])])
      assert.doesNotMatch(text, /Night City: /, c.key);
  }
});

test('v0.3.8: old "Night City: ..." condition items on actors and unlinked tokens are renamed once by the GM', async () => {
  const env = await boot();
  const a = new env.Actor('Brushfire');
  const t = new env.Actor('Mook');
  for (const actor of [a, t]) {
    actor.updateEmbeddedDocuments = async (_type, updates) => { for (const u of updates) { const i = actor.items.find((x) => x.id === u._id); i.name = u.name; for (const e of u.effects ?? []) i.effects.find((x) => x.id === e._id).name = e.name; } };
  }
  const old = itemData(byKey('ash-storm')); old.name = 'Night City: Ash Storm'; old.effects[0].name = 'Night City: Ash Storm';
  await a.createEmbeddedDocuments('Item', [old]);
  await t.createEmbeddedDocuments('Item', [itemData(byKey('cold'))]);
  t.items[0].name = 'Night City: Cold Temperature';
  globalThis.game.actors = [a];
  globalThis.game.scenes = [{ tokens: [{ actorLink: false, actor: t }, { actorLink: true, actor: a }] }];
  assert.equal(await env.api().renameLegacyConditions(), 2);
  assert.equal(a.items[0].name, 'Ash Storm');
  assert.equal(a.items[0].effects[0].name, 'Ash Storm');
  assert.equal(t.items[0].name, 'Cold Temperature');
  assert.equal(await env.api().renameLegacyConditions(), 0, 'nothing left to rename');
  assert.deepEqual(env.errors, []);
});

test('v0.3.11: compact reminders: no header, no rulebook pages, no protective-gear notes; buttons and links kept', () => {
  const all = weatherPromptHtml(CONDITIONS.filter((c) => !c.armor).map((c) => c.key));
  assert.doesNotMatch(all, /GM reminders|<h2>|<h3>/);
  assert.doesNotMatch(all, /CP:R|p\.1\d\d/);
  assert.doesNotMatch(all, /Umbrella|Lining|Nasal Filters|Anti-Smog|Radiation Suit|proper equipment|counts as/);
  assert.match(all, /<h4>Light Rain\/Sleet<\/h4><p class="ncw-rem-line">@UUID\[[^\]]+\]\{Light Rain\/Sleet\} · <b>-1 REF\/DEX checks<\/b>/);
  assert.match(all, /data-ncw-table="bloodRain"/);
  assert.match(all, /data-ncw-request="biotoxin"/);
  assert.match(all, /data-ncw-damage-roll="lightning"/);
  assert.match(all, /xTQ2T50UGNY8DrHl/, 'Foreign Object link kept');
  assert.match(all, /e8gDMbdK1oPKwhqW/, 'Flashbang link kept');
  const added = promptHtml(byKey('inversion-smog'), 'Brushfire');
  assert.match(added, /<h4>Inversion Smog <span class="ncw-rem-who">Brushfire<\/span><\/h4>/);
  assert.doesNotMatch(added, /Remove:|Nasal/);
  for (const c of Object.values(CHECKS)) assert.equal(c.note, '', 'no mitigation note on check cards');
  for (const t of tableData()) for (const r of t.results) assert.doesNotMatch(r.text, /Umbrella|Lining|\+2/);
  assert.match(desc('blood-rain'), /Waterproof Jacket Lining/, 'item descriptions keep the full reference text');
});

test('v0.3.12: volume repair runs once per client; a deliberate 0 or 1 afterwards is kept', async () => {
  const env = await boot({}, { extra: { soundVolume: 1 } });
  assert.equal(env.getSetting('soundVolume'), 30, 'old rounded default repaired');
  assert.equal(env.getSetting('displayOptions').volumeFixed, true);
  env.setting('soundVolume', 0);   // the GM mutes it on purpose
  const env2 = new Env({ settings: env.store }); env2.install();
  await env2.load(BUNDLE, `c${++instance}`); env2.sc.state.now = ts(3, 1, 12); await env2.start();
  assert.equal(env2.getSetting('soundVolume'), 0, 'not reset at the next login');
  assert.deepEqual([...env.errors, ...env2.errors], []);
});

test('v0.3.12: world migrations run once per module version', async () => {
  const env = await boot();
  const version = JSON.parse(fs.readFileSync(new URL('../module.json', import.meta.url), 'utf8')).version;
  assert.equal(env.getSetting('previousVersion'), version);
  env.setting('records', { '2045:1:1': { key: '2045:1:1', condition: 'Overcast' } });
  const env2 = new Env({ settings: env.store }); env2.install();
  await env2.load(BUNDLE, `c${++instance}`); env2.sc.state.now = ts(3, 1, 12); await env2.start();
  assert.equal(env2.records()['2045:1:1'], undefined, 'same version: legacy merge not repeated');
  env2.setting('previousVersion', '0.3.11');
  const env3 = new Env({ settings: env.store }); env3.install();
  await env3.load(BUNDLE, `c${++instance}`); env3.sc.state.now = ts(3, 1, 12); await env3.start();
  assert.equal(env3.records()['2045:1:1'].condition, 'Overcast', 'version change: migrations run');
  assert.equal(env3.getSetting('previousVersion'), version);
  assert.deepEqual([...env.errors, ...env2.errors, ...env3.errors], []);
});

test('v0.3.12: a player rolling a check with no GM online is warned and nothing is sent', async () => {
  const env = await boot();
  const card = await env.api().requestCheck('poison-smog');
  const pc = new env.Actor('Brushfire', { skills: { 'Resist Torture/Drugs': 12 } });
  canvas.tokens.controlled.push({ actor: pc, id: 't', document: {} });
  game.user.isGM = false;
  game.users.activeGM = null;
  assert.equal(await env.api().rollCheck(card.id), null);
  assert.deepEqual(pc.rolls, [], 'no roll made');
  assert.equal(env.socketSent.length, 0);
  assert.ok(env.notifications.some(([k, m]) => k === 'warn' && /no GM is logged in/.test(m)));
});

test('v0.3.12 cleanup: no test hook in the live module; upstream hex-flower tables and unused settings gone', () => {
  const bundle = fs.readFileSync(new URL('../scripts/index.js', import.meta.url), 'utf8');
  assert.doesNotMatch(bundle, /__ncwCardAction/);
  assert.doesNotMatch(bundle, /weatherSunniness|moveProbabilities|availableEffects|customChatMessages|activeFXMParticleEffects/);
  assert.doesNotMatch(bundle, /settingID: "(biome|climate|humidity)"/);
  const m = JSON.parse(fs.readFileSync(new URL('../module.json', import.meta.url), 'utf8'));
  assert.equal(m.compatibility.minimum, '12');
  assert.ok(m.bugs.startsWith('https://github.com/balmiervegasloungeact/'));
});
