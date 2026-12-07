/**
 * Night City Weather conditions as Cyberpunk RED (v0.92.4) Critical Injury items, plus the Blood Rain and
 * Lightning Strikes roll tables. Pure data and builders; no Foundry calls. Covered by tests/weatherConditions.test.mjs.
 *
 * Each condition is a `criticalInjury` item (same shape as the core Critical Injuries) carrying one transferred
 * ActiveEffect with a status id (`swnc-<key>`), so its icon shows on the token.
 * Penalties use CPR's own skill bonus keys (`bonuses.<skillSlug>`, ADD, always on), exactly like the system's
 * gear and cyberware effects; CPR applies them to skill rolls and to attacks made with those weapon skills.
 * Stat changes (`system.stats.<stat>.value`, ADD) follow the core Collapsed Lung item.
 * Rules text paraphrases Night City Weather pp. 4-6 and the core rulebook (CP:R) Exposure / Radiation / On Fire.
 *
 * v0.3.2: every document carries flags[MODULE_ID].hash; the module fills its own compendiums (packSeeder.ts).
 * v0.3.3: skill checks (CHECKS) the GM can request from a prompt with one click; players roll them from chat.
 * v0.3.4: failed checks offer a damage roll with apply buttons; chat prompts roll the tables directly; lightning
 *         damage roll with apply buttons.
 */

export const MODULE_ID = 'simple-weather-night-city';
export const SYSTEM_ID = 'cyberpunk-red-core';
export const STATUS_PREFIX = 'swnc-';
export const ITEM_PACK = 'weather-conditions';
export const TABLE_PACK = 'weather-tables';
export const ICON_PATH = `modules/${MODULE_ID}/icons/conditions`;
const SYSTEM_VERSION = 'v0.92.4';
const CORE_VERSION = '12.343';

// ---- Cyberpunk RED compendium items (ids verified in the system v0.92.4 packs)
export const CPR_UUID = Object.freeze({
  foreignObject: `Compendium.${SYSTEM_ID}.core_critical-injuries-body.Item.xTQ2T50UGNY8DrHl`,
  damagedEye: `Compendium.${SYSTEM_ID}.core_critical-injuries-head.Item.qoegLCfpEOQifeZq`,
  damagedEar: `Compendium.${SYSTEM_ID}.core_critical-injuries-head.Item.qRkCxq0KTuBnw2wj`,
});
const cpr = (pack, id, label) => `@UUID[Compendium.${SYSTEM_ID}.${pack}.Item.${id}]{${label}}`;
export const LINK = {
  foreignObject: cpr('core_critical-injuries-body', 'xTQ2T50UGNY8DrHl', 'Foreign Object'),
  damagedEye: cpr('core_critical-injuries-head', 'qoegLCfpEOQifeZq', 'Damaged Eye'),
  damagedEar: cpr('core_critical-injuries-head', 'qRkCxq0KTuBnw2wj', 'Damaged Ear'),
  vialOfPoison: cpr('core_gear', 'gaGUmTGViuxZ4mqR', 'Vial of Poison'),
  vialOfBiotoxin: cpr('core_gear', 'tr7G2kdlPBTvyTON', 'Vial of Biotoxin'),
  antiSmogMask: cpr('core_gear', 'LTxStSIeRegbtZpd', 'Anti-Smog Breathing Mask'),
  radiationSuit: cpr('core_gear', '88mkKO3YUWfSOGoD', 'Radiation Suit'),
  nasalFilters: cpr('core_cyberware', '1vcWKBzXQuBkJ3Dl', 'Nasal Filters'),
  flashbang: cpr('core_ammo', 'e8gDMbdK1oPKwhqW', 'Grenade (Flashbang)'),
  umbrella: cpr('dlc_night-city-weather', 'qLpYhxmPD1u2lMG8', 'Umbrella'),
  tacticalUmbrella: cpr('dlc_night-city-weather', 'pNkckh9tZBwSBxA2', 'Tactical Umbrella'),
  waterproofLining: cpr('dlc_night-city-weather', 'mfPOgdF9AABuAwWa', 'Waterproof Jacket Lining'),
  coldLining: cpr('dlc_night-city-weather', 'ajAbsPsSmQxsBbKn', 'Cold-Weather Jacket Lining'),
  hotLining: cpr('dlc_night-city-weather', 'gIAmp0pgALSAz3c2', 'Hot-Weather Jacket Lining'),
};

/** Deterministic 16-character Foundry id from a string (stable across builds). */
export function stableId(seed) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let h1 = 0x811c9dc5, h2 = 0x01000193;
  let out = '';
  for (let round = 0; out.length < 16; round++) {
    for (const ch of `${seed}#${round}`) {
      h1 = Math.imul(h1 ^ ch.charCodeAt(0), 16777619) >>> 0;
      h2 = Math.imul(h2 ^ ch.charCodeAt(0), 2246822519) >>> 0;
    }
    out += chars[h1 % 62] + chars[h2 % 62] + chars[(h1 >>> 8) % 62] + chars[(h2 >>> 8) % 62];
  }
  return out.slice(0, 16);
}

export const TABLE_IDS = Object.freeze({ bloodRain: stableId('table:blood-rain'), lightning: stableId('table:lightning-strikes') });
export const TABLE_NAMES = Object.freeze({ bloodRain: 'Blood Rain', lightning: 'Lightning Strikes' });
export const tableUuid = (key) => `Compendium.${MODULE_ID}.${TABLE_PACK}.RollTable.${TABLE_IDS[key]}`;

// ---- REF and DEX skills (Cyberpunk RED core list, plus the core Martial Arts styles)
export const REF_DEX_SKILLS = Object.freeze([
  'Archery', 'Autofire', 'Drive Land Vehicle', 'Handgun', 'Heavy Weapons', 'Pilot Air Vehicle', 'Pilot Sea Vehicle', 'Riding', 'Shoulder Arms',
  'Athletics', 'Brawling', 'Contortionist', 'Dance', 'Evasion', 'Martial Arts', 'Melee Weapon', 'Stealth',
  'Martial Arts (Aikido)', 'Martial Arts (Judo)', 'Martial Arts (Karate)', 'Martial Arts (Taekwondo)',
]);

/** Port of CPR SystemUtils.slugify (v0.92.4) so keys match what CPR looks up for each skill. */
export function cprSlugify(name) {
  const initialSplit = name.split(' ').join('');
  const orCaseSplit = initialSplit.split('/').join('Or');
  const parenCaseSplit = initialSplit.split('(').join('').split(')').join('');
  const andCaseSplit = initialSplit.split('/').join('And').split('&').join('And');
  const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);
  if (['Conceal/Reveal Object', 'Paint/Draw/Sculpt', 'Resist Torture/Drugs'].includes(name)) return lower(orCaseSplit);
  if (name === 'Language (Streetslang)') return lower(parenCaseSplit);
  return lower(andCaseSplit);
}

export const escapeHtml = (v) => String(v ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]));

// ---- chat controls (bound in conditions.ts renderChatMessage; inert anywhere else)
const icon = (cls) => `<i class="fas ${cls}"></i>`;
/** Roll a module table and post the drawn result (replaces the v0.3.3 table links in prompts). */
export const tableButtonHtml = (key) =>
  `<button type="button" class="ncw-btn" data-ncw-table="${key}">${icon('fa-dice-d6')} Roll on ${TABLE_NAMES[key]} table</button>`;
/** Roll damage into a new damage card (no fixed target; apply buttons follow). */
export const damageRollButtonHtml = (damageId) =>
  `<button type="button" class="ncw-btn" data-ncw-damage-roll="${damageId}">${icon('fa-bolt')} Roll ${DAMAGE[damageId].formula} ${escapeHtml(DAMAGE[damageId].label)}</button>`;

// ---- shared rules text (paraphrased). %TABLE:key% becomes a link in item descriptions and a roll button in chat.
const EXPOSURE = '<p><b>Exposure (CP:R p.181):</b> without proper equipment for the environment, take [[/r 1d6]] damage directly to HP at the end of each day of exposure. While exposed, the character can\'t heal naturally, even if Stabilized.</p>';
const POISON = `treat them as exposed to a ${LINK.vialOfPoison}: DV13 Resist Torture/Drugs Check, or take [[/r 2d6]] damage directly to HP (armor doesn't apply)`;
const FILTERS = `${LINK.nasalFilters}, an ${LINK.antiSmogMask} or a similar device`;
const EXPOSURE_BRIEF = '<p><b>Exposure:</b> [[/r 1d6]] direct to HP per day unprotected; no natural healing.</p>';
const ACID = `For each full minute in the rain without protection, ablate all worn armor by 1 SP. An ${LINK.umbrella}, ${LINK.tacticalUmbrella} or ${LINK.waterproofLining} negates this.`;
const ARMOR_INCREASE = (n) => `<p>Any existing armor penalty to REF, DEX and MOVE increases by ${n}: drop <b>Armor Penalty Increase +${n}</b> on characters wearing armor with a penalty.</p>`;
const REMOVE = '<p><i>Remove: click its icon in the Token HUD, or delete it from the Critical Injuries list.</i></p>';
const penaltyBrief = (n) => `<b>${n} REF/DEX checks</b>`;
const penaltyText = (n) => `<p><b>${n} to all REF and DEX Skill Checks</b> (applied automatically, including attacks with REF/DEX weapon skills).</p>`;

/**
 * Condition definitions.
 * penalty: REF/DEX skill penalty (0 = none). stats: stat changes, e.g. { move: -2 }.
 * checks: CHECKS ids requestable from prompts. rolls: extra chat buttons (damage rolls) in prompts.
 */
export const CONDITIONS = Object.freeze([
  { key: 'light-rain', name: 'Light Rain/Sleet', icon: 'light-rain', penalty: -1,
    chat: `<p>Slick surfaces.</p>`,
    text: '<p>Slick surfaces; visibility isn\'t reduced.</p>' },
  { key: 'heavy-rain', name: 'Heavy Rain/Sleet', icon: 'heavy-rain', penalty: -2,
    chat: `<p>Slick surfaces; reduced visibility.</p>`,
    text: '<p>Slick surfaces and reduced visibility.</p>' },
  { key: 'acid-rain', name: 'Acid Rain', icon: 'acid-rain', penalty: 0,
    chat: `<p>Unprotected: all worn armor ablates 1 SP per full minute.</p>`,
    text: `<p>${ACID}</p>` },
  { key: 'blood-rain', name: 'Blood Rain', icon: 'blood-rain', penalty: -1,
    chat: `<p>Once per storm: %TABLE:bloodRain%</p><p><b>1-3:</b> as Acid Rain. <b>4-6:</b> biotoxin each minute: DV15 Resist Torture/Drugs or [[/r 3d6]] direct to HP.</p>`,
    text: '<p>Roll once for this storm: %TABLE:bloodRain%</p>'
      + `<ul><li><b>1-3:</b> acts like Acid Rain (and smells worse). ${ACID}</li>`
      + `<li><b>4-6:</b> once per minute, anyone exposed without protection is treated as dosed with a ${LINK.vialOfBiotoxin}: DV15 Resist Torture/Drugs Check, or take [[/r 3d6]] damage directly to HP (armor doesn't apply). An umbrella or ${LINK.waterproofLining} gives +2 to that Check.</li></ul>`,
    checks: ['biotoxin'] },
  { key: 'ash-storm', name: 'Ash Storm', icon: 'ash-storm', penalty: -2,
    chat: `<p>After 1 min unfiltered: DV13 Resist Torture/Drugs or [[/r 2d6]] direct to HP, plus ${LINK.foreignObject} (no Bonus Damage; untreatable until out of the storm).</p>`,
    text: `<p>After more than one minute in the storm without ${FILTERS}, ${POISON}. They also suffer the ${LINK.foreignObject} Critical Injury, without its Bonus Damage. It can't be treated until they're out of the storm.</p>`,
    checks: ['poison-ash'] },
  { key: 'dust-storm', name: 'Dust Storm', icon: 'dust-storm', penalty: -2,
    chat: `<p>After 5 min unfiltered: ${LINK.foreignObject} (no Bonus Damage; untreatable until out of the storm).</p>`,
    text: `<p>After more than five minutes in the storm without ${FILTERS}, apply the ${LINK.foreignObject} Critical Injury, without its Bonus Damage. It can't be treated until they're out of the storm.</p>` },
  { key: 'inversion-smog', name: 'Inversion Smog', icon: 'inversion-smog', penalty: -4,
    chat: `<p>After 1 min unfiltered: DV13 Resist Torture/Drugs or [[/r 2d6]] direct to HP.</p>`,
    text: `<p>After more than one minute in the smog without ${FILTERS}, ${POISON}.</p>`,
    checks: ['poison-smog'] },
  { key: 'deadly-thunderstorm', name: 'Deadly Thunderstorm', icon: 'thunderstorm', penalty: -2,
    chat: `<p>Every 10 min: %TABLE:lightning%</p><p><b>4-6:</b> hits the tallest structure, else the tallest character or one holding a two-handed metal weapon (and anyone touching them): [[/r 6d6]] to the body + ${LINK.flashbang} (DV15 or ${LINK.damagedEye} & ${LINK.damagedEar}, 1 min).</p>`,
    text: '<p>Once per ten-minute period: %TABLE:lightning%</p>'
      + '<ul><li><b>1-3:</b> the lightning strikes far away.</li>'
      + `<li><b>4-6:</b> it strikes the tallest nearby structure or natural feature. If there's none, it strikes the tallest character or a character holding a two-handed metal weapon (and anyone they're touching): [[/r 6d6]] damage to the body, and the strike counts as a ${LINK.flashbang} centred on them (DV15 Resist Torture/Drugs or ${LINK.damagedEye} and ${LINK.damagedEar} for 1 minute).</li></ul>`,
    checks: ['flashbang'], rolls: ['lightning'] },
  { key: 'radioactive-windstorm', name: 'Radioactive Windstorm', icon: 'radiation', penalty: 0,
    chat: `<p>Bursts last [[/r 1d6]] Rounds. Unprotected: high radiation, treated as <b>On Fire (Mild)</b> each Turn (2 direct HP, can't extinguish in the burst); <b>On Fire (Deadly)</b> in extreme heat. Apply from the Token HUD.</p>`,
    text: `<p>Bursts begin at the GM's discretion and last [[/r 1d6]] Rounds. Anyone without a ${LINK.radiationSuit} or similar is exposed to <b>high level radiation</b> (CP:R p.181).</p>`
      + '<p>Every Turn in the burst they\'re treated as <b>On Fire (Mild)</b> (CP:R p.180): 2 damage directly to HP at the end of their Turn; armor isn\'t ablated. They can\'t use an Action to put themselves out while they remain in the burst. In an extremely hot zone, use <b>On Fire (Deadly)</b> (6 damage) instead. Apply it from the Token HUD (Pneuma Combat Tools).</p>' },
  { key: 'cold-snap', name: 'Cold Snap', icon: 'cold-snap', penalty: -2,
    chat: `<p>Below freezing; black ice.</p>${EXPOSURE_BRIEF}`,
    text: `<p>Below freezing (overrides the rolled temperature); black ice everywhere. ${LINK.coldLining} counts as proper equipment.</p>${EXPOSURE}` },
  { key: 'heat-wave', name: 'Heat Wave', icon: 'heat-wave', penalty: 0,
    chat: `<p>Armor penalties +2: <b>Armor Penalty Increase +2</b>.</p>${EXPOSURE_BRIEF}`,
    text: `<p>Low 100s to 110s °F (overrides the rolled temperature). ${LINK.hotLining} counts as proper equipment.</p>${ARMOR_INCREASE(2)}${EXPOSURE}` },
  { key: 'hot', name: 'Hot Temperature', icon: 'hot', penalty: 0,
    chat: `<p>Armor penalties +1: <b>Armor Penalty Increase +1</b>.</p>${EXPOSURE_BRIEF}`,
    text: `<p>Uncomfortably hot. ${LINK.hotLining} counts as proper equipment.</p>${ARMOR_INCREASE(1)}${EXPOSURE}` },
  { key: 'cold', name: 'Cold Temperature', icon: 'cold', penalty: 0,
    chat: `<p>Most of the day outside or unheated:</p>${EXPOSURE_BRIEF}`,
    text: `<p>Reminder: anyone spending most of the day outside, or inside without heating, without proper protective gear suffers Exposure. ${LINK.coldLining} counts as proper equipment.</p>${EXPOSURE}` },
  { key: 'flooding', name: 'Flooding', icon: 'flooding', penalty: 0,
    chat: `<p>Street-level water; basements and tunnels fill. Deep water: other movement.</p>`,
    text: '<p>Reminder: a few inches of water at street level; basements and tunnels can fill. Wading through deep water uses the "other form of movement" rules (CP:R p.169).</p>' },
  { key: 'blackout', name: 'Blackout', icon: 'blackout', penalty: 0,
    chat: `<p>No power without a generator; no Agent calls or Data Pool. Area: [[/r 1d10]] blocks.</p>`,
    text: '<p>Reminder: no power in buildings without a generator, and Agents can\'t make calls or reach the Data Pool. Random outage area: [[/r 1d10]] blocks or zones, centred on the crew.</p>' },
  // ---- Armor penalty support. CPR v0.92.4 already subtracts an equipped armor's penalty from REF/DEX stat, skill and
  //      attack rolls (roll-time modifier "Armor Penalty (REF)"), but never from MOVE (walk/run use the raw stat).
  { key: 'armor-move-1', name: 'Armor Penalty: MOVE -1', icon: 'armor-move', penalty: 0, stats: { move: -1 }, armor: true,
    text: '<p>MOVE −1 for armor with a −1 penalty. Cyberpunk RED already applies the REF and DEX part of the penalty to rolls; it never lowers MOVE, so this item adds that part.</p>' },
  { key: 'armor-move-2', name: 'Armor Penalty: MOVE -2', icon: 'armor-move', penalty: 0, stats: { move: -2 }, armor: true,
    text: '<p>MOVE −2 for armor with a −2 penalty (Medium or Heavy Armorjack). Cyberpunk RED already applies the REF and DEX part of the penalty to rolls; it never lowers MOVE, so this item adds that part.</p>' },
  { key: 'armor-move-4', name: 'Armor Penalty: MOVE -4', icon: 'armor-move', penalty: 0, stats: { move: -4 }, armor: true,
    text: '<p>MOVE −4 for armor with a −4 penalty (Flak, Metalgear). Cyberpunk RED already applies the REF and DEX part of the penalty to rolls; it never lowers MOVE, so this item adds that part.</p>' },
  { key: 'armor-increase-1', name: 'Armor Penalty Increase +1', icon: 'armor-heat', penalty: 0, stats: { ref: -1, dex: -1, move: -1 }, armor: true,
    text: `<p>Hot Temperature: an existing armor penalty to REF, DEX and MOVE increases by 1 (REF, DEX and MOVE −1). Only for characters wearing armor with a penalty. ${LINK.hotLining} cancels it.</p>` },
  { key: 'armor-increase-2', name: 'Armor Penalty Increase +2', icon: 'armor-heat', penalty: 0, stats: { ref: -2, dex: -2, move: -2 }, armor: true,
    text: `<p>Heat Wave: an existing armor penalty to REF, DEX and MOVE increases by 2 (REF, DEX and MOVE −2). Only for characters wearing armor with a penalty. ${LINK.hotLining} reduces it by 1: use <b>Armor Penalty Increase +1</b> instead.</p>` },
]);

/**
 * Damage the module can roll and apply.
 * mode 'direct': straight to HP (armor doesn't apply). mode 'body': a hit to the body (armor applies, ablates by 1),
 * applied through Cyberpunk RED's own damage routine.
 */
export const DAMAGE = Object.freeze({
  'biotoxin': { formula: '3d6', mode: 'direct', label: 'biotoxin damage', source: 'Blood Rain (biotoxin)' },
  'poison-ash': { formula: '2d6', mode: 'direct', label: 'poison damage', source: 'Ash Storm (poison)' },
  'poison-smog': { formula: '2d6', mode: 'direct', label: 'poison damage', source: 'Inversion Smog (poison)' },
  'lightning': { formula: '6d6', mode: 'body', label: 'lightning damage', source: 'Lightning strike' },
});

/**
 * Skill checks the GM can request with one click. Success means the total beats the DV, as in Pneuma Combat Tools.
 * On failure the result line offers the damage roll (damage) or applies injuries (injuries).
 */
export const CHECKS = Object.freeze({
  'biotoxin': { skill: 'Resist Torture/Drugs', dv: 15, source: 'Blood Rain (biotoxin)', damage: 'biotoxin',
    fail: 'take 3d6 damage directly to HP (armor doesn\'t apply)', note: '' },
  'poison-ash': { skill: 'Resist Torture/Drugs', dv: 13, source: 'Ash Storm (poison)', damage: 'poison-ash',
    fail: 'take 2d6 damage directly to HP (armor doesn\'t apply)', note: '' },
  'poison-smog': { skill: 'Resist Torture/Drugs', dv: 13, source: 'Inversion Smog (poison)', damage: 'poison-smog',
    fail: 'take 2d6 damage directly to HP (armor doesn\'t apply)', note: '' },
  'flashbang': { skill: 'Resist Torture/Drugs', dv: 15, source: 'Lightning strike (flashbang)', injuries: ['damagedEye', 'damagedEar'],
    fail: 'suffer the Damaged Eye and Damaged Ear Critical Injuries for 1 minute', note: '' },
});

/** GM-side button that posts a check request to everyone. */
export function requestButtonHtml(checkId) {
  const c = CHECKS[checkId];
  if (!c) return '';
  return `<button type="button" class="ncw-btn ncw-request-check" data-ncw-request="${checkId}">${icon('fa-dice-d10')} Request DV${c.dv} ${c.skill}</button>`;
}
const chatButtons = (c) => {
  const buttons = [...(c.checks ?? []).map(requestButtonHtml), ...(c.rolls ?? []).map(damageRollButtonHtml)];
  return buttons.length ? `<div class="ncw-checks">${buttons.join('')}</div>` : '';
};

export const checkSucceeds = (total, dv) => Number(total) > Number(dv);

// ---- v0.3.6: one chat card per check (or per damage roll). The card's state lives in the message flags
//      (flags[MODULE_ID].card); every change re-renders the whole card from that state. Pure functions here;
//      conditions.ts performs the rolls/updates and routes player rolls to the GM over the module socket.

const INJURY_NAMES = Object.freeze({ damagedEye: 'Damaged Eye', damagedEar: 'Damaged Ear' });

/** New check card: GM requested a check; players add rows by rolling. */
export function newCheckCard(checkId) {
  const c = CHECKS[checkId];
  if (!c) return null;
  return { v: 1, checkId, damageId: c.damage ?? null, rows: [] };
}

/** New damage-only card (e.g. a lightning strike): one row, damage already rolled, no character yet. */
export function newDamageCard(damageId, damage, name = '') {
  if (!DAMAGE[damageId]) return null;
  return { v: 1, checkId: null, damageId, rows: [{ id: 'r0', actorUuid: '', name: name || DAMAGE[damageId].source, total: null, ok: false, damage, applied: [], injuries: null }] };
}

const clone = (s) => JSON.parse(JSON.stringify(s));
const nextId = (rows) => `r${rows.reduce((m, r) => Math.max(m, Number(String(r.id).slice(1)) || 0), -1) + 1}`;

/** A character rolled the check. A second roll by the same character replaces its row (unless damage was applied). */
export function cardWithRoll(state, { actorUuid, name, total, detail = '' }) {
  const s = clone(state);
  const c = CHECKS[s.checkId];
  if (!c) return s;
  const row = { id: nextId(s.rows), actorUuid, name, total: Number(total), detail, ok: checkSucceeds(total, c.dv), damage: null, applied: [], injuries: null };
  const i = s.rows.findIndex((r) => r.actorUuid && r.actorUuid === actorUuid && !r.applied.length && !r.injuries);
  if (i >= 0) { row.id = s.rows[i].id; s.rows[i] = row; } else s.rows.push(row);
  return s;
}

export function cardWithDamage(state, rowId, damage) {
  const s = clone(state);
  const row = s.rows.find((r) => r.id === rowId);
  if (row && !row.damage) row.damage = damage;
  return s;
}

export function cardWithApplication(state, rowId, application) {
  const s = clone(state);
  const row = s.rows.find((r) => r.id === rowId);
  if (row) row.applied.push({ id: `a${row.applied.length}`, undone: false, ...application });
  return s;
}

export function cardWithUndo(state, rowId, applicationId) {
  const s = clone(state);
  const a = s.rows.find((r) => r.id === rowId)?.applied.find((x) => x.id === applicationId);
  if (a) a.undone = true;
  return s;
}

export function cardWithInjuries(state, rowId, injuries) {
  const s = clone(state);
  const row = s.rows.find((r) => r.id === rowId);
  if (row) row.injuries = { undone: false, ...injuries };
  return s;
}

export function cardWithInjuriesUndone(state, rowId) {
  const s = clone(state);
  const row = s.rows.find((r) => r.id === rowId);
  if (row?.injuries) row.injuries.undone = true;
  return s;
}

const btn = (action, label, faIcon, data = {}, gm = true) =>
  `<button type="button" class="ncw-btn${gm ? ' ncw-gm' : ''}" data-ncw-card="${action}"${Object.entries(data).map(([k, v]) => ` data-${k}="${escapeHtml(v)}"`).join('')}>${icon(faIcon)} ${escapeHtml(label)}</button>`;

/** Render the whole card. Buttons with class ncw-gm are removed for players when the message is rendered. */
export function cardHtml(state) {
  const c = state.checkId ? CHECKS[state.checkId] : null;
  const d = state.damageId ? DAMAGE[state.damageId] : null;
  const how = d ? (d.mode === 'direct' ? 'directly to HP (armor doesn\'t apply)' : 'to the body (armor applies; armor ablates by 1)') : '';
  let html = `<div class="ncw-card"><h3>${escapeHtml(c ? c.source : d?.source ?? '')}</h3>`;
  if (c) {
    html += `<p><b>DV${c.dv} ${c.skill} Check</b> (beat the DV)</p><p>On a failure: ${c.fail}.</p>${c.note ? `<p><i>${c.note}</i></p>` : ''}`;
    html += btn('roll', `Roll ${c.skill}`, 'fa-dice-d10', {}, false);
  }
  for (const r of state.rows) {
    html += `<div class="ncw-card-row" data-row="${escapeHtml(r.id)}">`;
    if (c) {
      html += `<p class="ncw-row-head"><b>${escapeHtml(r.name)}</b>: ${Number(r.total)} vs DV${c.dv}${r.detail ? ` <span class="ncw-detail">(${escapeHtml(r.detail)})</span>` : ''}: `
        + (r.ok ? '<b class="ncw-ok">Success</b>' : '<b class="ncw-fail">Failure</b>') + '</p>';
    } else if (r.name) {
      html += `<p class="ncw-row-head"><b>${escapeHtml(r.name)}</b></p>`;
    }
    if (!r.ok && d && !r.damage)
      html += btn('damage', `Roll ${d.formula} ${d.label}`, 'fa-bolt', { row: r.id });
    if (r.damage) {
      html += `<p class="ncw-damage-line"><b>${Number(r.damage.total)}</b> ${escapeHtml(d?.label ?? 'damage')} ${how}`
        + `${r.damage.dice?.length ? ` <span class="ncw-detail">(${r.damage.formula}: ${r.damage.dice.join(', ')})</span>` : ''}</p>`;
      html += '<div class="ncw-apply-row">'
        + (r.actorUuid ? btn('apply', `Apply to ${r.name}`, 'fa-bolt', { row: r.id, target: r.actorUuid }) : '')
        + btn('apply', 'Apply to selected', 'fa-bolt', { row: r.id, target: 'selected' }) + '</div>';
      for (const a of r.applied) {
        html += `<p class="ncw-applied${a.undone ? ' ncw-undone' : ''}">${escapeHtml(a.name)}: HP ${a.before} → ${a.after}${a.ablated ? ', body armor ablated by 1' : ''}`
          + (a.undone ? ' <i>(undone)</i>' : ` ${btn('undo', 'Undo', 'fa-undo', { row: r.id, app: a.id })}`) + '</p>';
      }
    }
    if (!r.ok && c?.injuries && !r.injuries && r.actorUuid)
      html += btn('injuries', `Apply ${c.injuries.map((k) => INJURY_NAMES[k]).join(' + ')}`, 'fa-bolt', { row: r.id });
    if (r.injuries) {
      html += `<p class="ncw-applied${r.injuries.undone ? ' ncw-undone' : ''}">${escapeHtml(r.name)}: ${r.injuries.names?.length ? escapeHtml(r.injuries.names.join(', ')) + ' added' : 'already had them'}`
        + (r.injuries.undone ? ' <i>(undone)</i>' : (r.injuries.itemIds?.length ? ` ${btn('undo-injuries', 'Undo', 'fa-undo', { row: r.id })}` : '')) + '</p>';
    }
    html += '</div>';
  }
  return html + '</div>';
}

export const statusId = (key) => `${STATUS_PREFIX}${key}`;
export const itemId = (key) => stableId(`item:${key}`);
export const effectId = (key) => stableId(`effect:${key}`);
export const conditionByKey = (key) => CONDITIONS.find((c) => c.key === key) ?? null;
export const conditionByStatus = (id) => CONDITIONS.find((c) => statusId(c.key) === id) ?? null;
export const conditionByItemId = (id) => CONDITIONS.find((c) => itemId(c.key) === id) ?? null;
/** v0.3.8: items are named after the condition alone (was "Night City: <condition>"). */
export const itemName = (c) => c.name;
export const LEGACY_PREFIX = 'Night City: ';
export const itemUuid = (key) => `Compendium.${MODULE_ID}.${ITEM_PACK}.Item.${itemId(key)}`;

/** CPR changes + matching flags (every change needs cats/situational at the same index or CPRMod throws on roll). */
export function buildChanges(c) {
  const changes = [];
  const cats = {};
  const situational = {};
  const add = (key, value, cat) => {
    cats[changes.length] = cat;
    situational[changes.length] = { isSituational: false, onByDefault: false };
    changes.push({ key, mode: 2, value: String(value), priority: null });
  };
  if (c.penalty)
    for (const skill of REF_DEX_SKILLS) add(`bonuses.${cprSlugify(skill)}`, c.penalty, 'skill');
  for (const [stat, value] of Object.entries(c.stats ?? {})) add(`system.stats.${stat}.value`, value, 'stat');
  return { changes, flags: { [SYSTEM_ID]: { changes: { cats, situational } } } };
}

/** Condition text with table placeholders resolved: links for item descriptions, roll buttons for chat. */
function conditionText(c, chat) {
  return (chat && c.chat ? c.chat : c.text).replace(/%TABLE:(\w+)%/g, (_m, key) => (chat
    ? tableButtonHtml(key)
    : `draw on the @UUID[${tableUuid(key)}]{${TABLE_NAMES[key]}} table (1d6)`));
}

export function description(c) {
  return (c.penalty ? penaltyText(c.penalty) : '') + conditionText(c, false) + REMOVE;
}

const stats = () => ({ coreVersion: CORE_VERSION, systemId: SYSTEM_ID, systemVersion: SYSTEM_VERSION, createdTime: null, modifiedTime: null, lastModifiedBy: null, compendiumSource: null, duplicateSource: null });

/** Key-order-independent JSON, so the content hash doesn't depend on property order. */
function stable(value) {
  if (Array.isArray(value)) return `[${value.map(stable).join(',')}]`;
  if (value && typeof value === 'object') return `{${Object.keys(value).sort().map((k) => `${JSON.stringify(k)}:${stable(value[k])}`).join(',')}}`;
  return JSON.stringify(value);
}
/** Content hash stored on each compendium document; changes whenever the built data changes. */
export const contentHash = (doc) => stableId(`hash:${stable(doc)}`);
const withHash = (doc) => {
  doc.flags[MODULE_ID] = { ...(doc.flags[MODULE_ID] ?? {}), hash: contentHash(doc) };
  return doc;
};

/** Critical Injury item data, in the same shape as the core Critical Injuries (see the GM's exports). */
export function itemData(c, { withKeys = false } = {}) {
  const id = itemId(c.key);
  const eid = effectId(c.key);
  const img = `${ICON_PATH}/${c.icon}.svg`;
  const { changes, flags } = buildChanges(c);
  const effect = {
    _id: eid, name: itemName(c), img, changes, flags, statuses: [statusId(c.key)],
    disabled: false, transfer: true, type: 'base', system: {}, description: '', origin: null, tint: '#ffffff', sort: 0,
    duration: { combat: null, rounds: null, seconds: null, startRound: null, startTime: null, startTurn: null, turns: null },
    _stats: stats(),
  };
  const item = withHash({
    _id: id, name: itemName(c), type: 'criticalInjury', img, effects: [effect], folder: null, sort: 0, ownership: { default: 0 },
    flags: { [SYSTEM_ID]: { _migration: { current: 33, previous: '24' } }, [MODULE_ID]: { condition: c.key } },
    system: {
      deathSaveIncrease: false,
      description: { value: description(c) },
      favorite: false,
      location: 'body',
      quickFix: { dvFirstAid: 0, dvParamedic: 0, type: 'notApplicable' },
      revealed: true,
      source: { book: c.armor ? 'Core' : 'NCW', page: c.armor ? 350 : 4 },
      treatment: { dvParamedic: 0, dvSurgery: 0, type: 'quickFix' },
      usage: 'toggled',
    },
    _stats: stats(),
  });
  if (withKeys) {
    item._key = `!items!${id}`;
    effect._key = `!items.effects!${id}.${eid}`;
  }
  return item;
}

/** Roll tables (Foundry 12 RollTable data). Results carry the follow-up buttons (bound when drawn into chat). */
export function tableData({ withKeys = false } = {}) {
  const table = (key, img, desc, results) => {
    const id = TABLE_IDS[key];
    const doc = withHash({
      _id: id, name: TABLE_NAMES[key], img, description: desc, formula: '1d6', replacement: true, displayRoll: true, folder: null, sort: 0,
      ownership: { default: 0 }, flags: { [MODULE_ID]: { table: key } }, _stats: stats(),
      results: results.map(([range, text], i) => {
        const rid = stableId(`result:${key}:${i}`);
        return { _id: rid, type: 'text', text, img: 'icons/svg/d6-grey.svg', weight: range[1] - range[0] + 1, range, drawn: false, documentId: null, documentCollection: '', flags: {}, _stats: stats() };
      }),
    });
    if (withKeys) {
      doc._key = `!tables!${id}`;
      for (const r of doc.results) r._key = `!tables.results!${id}.${r._id}`;
    }
    return doc;
  };
  return [
    table('bloodRain', `${ICON_PATH}/blood-rain.svg`, 'Roll once per Blood Rain storm (Night City Weather p.4).', [
      [[1, 3], '<p><b>Acid-like.</b> Unprotected: all worn armor ablates 1 SP per full minute.</p>'],
      [[4, 6], `<p><b>Toxic.</b> ${LINK.vialOfBiotoxin} each minute: DV15 Resist Torture/Drugs or 3d6 direct to HP.</p>${requestButtonHtml('biotoxin')}`],
    ]),
    table('lightning', `${ICON_PATH}/thunderstorm.svg`, 'Roll once per ten-minute period of a Deadly Thunderstorm (Night City Weather p.5).', [
      [[1, 3], '<p><b>Far away.</b> No effect.</p>'],
      [[4, 6], `<p><b>Close strike.</b> Tallest structure, else the tallest character or one holding a two-handed metal weapon (and anyone touching them): 6d6 to the body + ${LINK.flashbang} (DV15 or ${LINK.damagedEye} & ${LINK.damagedEar}, 1 min).</p>${damageRollButtonHtml('lightning')}${requestButtonHtml('flashbang')}`],
    ]),
  ];
}

/** Token HUD entries (drawn by conditions.ts in its own HUD group; not registered in CONFIG.statusEffects since v0.3.3). */
export function statusEffects() {
  return CONDITIONS.map((c) => ({ id: statusId(c.key), name: itemName(c), img: `${ICON_PATH}/${c.icon}.svg` }));
}

/**
 * v0.3.11: one compact reminder block: underlined heading, draggable item link + penalty on one line, brief rules
 * (no rulebook page references or protective-gear notes), and the roll/request buttons.
 */
function reminderHtml(c, suffix = '') {
  const link = `@UUID[${itemUuid(c.key)}]{${itemName(c)}}`;
  return `<div class="ncw-rem"><h4>${escapeHtml(c.name)}${suffix}</h4><p class="ncw-rem-line">${link}${c.penalty ? ` · ${penaltyBrief(c.penalty)}` : ''}</p>${conditionText(c, true)}${chatButtons(c)}</div>`;
}

/** GM chat prompt posted when the condition is added to an actor. */
export function promptHtml(c, actorName) {
  return reminderHtml(c, ` <span class="ncw-rem-who">${escapeHtml(actorName)}</span>`);
}

// ---- weather-post GM prompts (v0.3.2)

/** Weather condition (as stored in the date record) -> condition key. Clear and Overcast have no prompt. */
const WEATHER_TO_CONDITION = Object.freeze({
  'light rain': 'light-rain', 'light rain/sleet': 'light-rain',
  'heavy rain': 'heavy-rain', 'heavy rain/sleet': 'heavy-rain',
  'acid rain': 'acid-rain', 'blood rain': 'blood-rain', 'ash storm': 'ash-storm', 'dust storm': 'dust-storm',
  'inversion smog': 'inversion-smog', 'deadly thunderstorm': 'deadly-thunderstorm',
  'radioactive windstorm': 'radioactive-windstorm', 'cold snap': 'cold-snap', 'heat wave': 'heat-wave',
  'flooding': 'flooding', 'blackout': 'blackout',
});
export const conditionKeyForWeather = (condition) => WEATHER_TO_CONDITION[String(condition ?? '').toLowerCase()] ?? null;

/**
 * Condition keys to prompt for a weather post, in order: the day's condition, its temperature band
 * (Hot / Cold; skipped when Heat Wave / Cold Snap already covers it), then other strange events still running.
 * @param {{condition?:string, temperature?:string}|null} nightCity the day's record
 * @param {string[]} ongoing conditions of other active strange events
 * @param {{includeCondition?:boolean}} options includeCondition=false while the day's strange event is still pending
 */
export function weatherPromptKeys(nightCity, ongoing = [], { includeCondition = true } = {}) {
  const keys = [];
  const add = (k) => { if (k && !keys.includes(k)) keys.push(k); };
  if (includeCondition) add(conditionKeyForWeather(nightCity?.condition));
  const band = String(nightCity?.temperature ?? '').toLowerCase();
  if (band === 'hot' && !keys.includes('heat-wave')) add('hot');
  if (band === 'cold' && !keys.includes('cold-snap')) add('cold');
  for (const c of ongoing) add(conditionKeyForWeather(c));
  return keys;
}

/** GM-only chat card for the weather post: each condition's rules with a draggable link to its item. */
export function weatherPromptHtml(keys, { ongoing = [], pendingNote = '' } = {}) {
  const ongoingKeys = new Set(ongoing.map(conditionKeyForWeather).filter(Boolean));
  const parts = keys.map(conditionByKey).filter(Boolean).map((c) => {
    const tag = ongoingKeys.has(c.key) ? ' <i>(ongoing)</i>' : '';
    return reminderHtml(c, tag);
  });
  if (pendingNote)
    parts.unshift(`<p class="ncw-pending"><i class="fas fa-eye-slash"></i> ${pendingNote}</p>`);
  return parts.length ? `<div class="ncw-reminders">${parts.join('')}</div>` : '';
}
