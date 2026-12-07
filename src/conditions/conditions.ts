import {
  MODULE_ID, SYSTEM_ID, STATUS_PREFIX, CONDITIONS, CHECKS, DAMAGE, CPR_UUID, conditionByKey, conditionByStatus, conditionByItemId,
  itemData, itemUuid, itemName, statusId, promptHtml, tableUuid, ICON_PATH, LEGACY_PREFIX,
  newCheckCard, newDamageCard, cardWithRoll, cardWithDamage, cardWithApplication, cardWithUndo, cardWithInjuries, cardWithInjuriesUndone, cardHtml,
} from './weatherConditions.mjs';
import { seedPacks } from './packSeeder';

/**
 * Night City Weather conditions for Cyberpunk RED: Critical Injury items. No settings.
 *  - Drop a condition item on a token (or on an actor sheet) to add it.
 *  - Token HUD: the module's own "Night City Weather" group (Pneuma Combat Tools' grouped tray drops statuses it
 *    doesn't know). Clicking an icon adds or removes the condition item directly.
 *  - A GM-only chat prompt with the rules, roll buttons and check-request buttons is posted when one is added.
 *  - Check requests: a GM button posts a public card; each player rolls their own character's skill through
 *    Cyberpunk RED's roll dialog; a result line (total vs DV) follows, with the consequence on failure.
 *  - v0.3.4: chat buttons roll the module's tables directly.
 *  - v0.3.6: a check is ONE card: request, every character's roll (players send theirs to the GM over the module
 *    socket), GM damage roll per failed row, apply to that character or to selected tokens (repeatable), undo.
 *  - An actor can't have the same condition twice.
 *  - The module fills its two compendiums itself when the GM loads the world (packSeeder.ts).
 * Call registerConditions() from the 'init' hook.
 */

const conditionOf = (item: any): string | null => item?.flags?.[MODULE_ID]?.condition ?? null;
const actorItems = (actor: any): any[] => actor?.items?.contents ?? Array.from(actor?.items ?? []);
const conditionItems = (actor: any, key: string): any[] => actorItems(actor).filter((i: any) => conditionOf(i) === key);
const statusOf = (effect: any): string | null => {
  const list = effect?.statuses ? Array.from(effect.statuses as Iterable<string>) : [];
  return list.find((s) => typeof s === 'string' && s.startsWith(STATUS_PREFIX)) ?? null;
};
const report = (what: string) => (e: unknown) => ui.notifications?.error(`Night City Weather: ${what} failed (${(e as Error)?.message ?? e})`);
const gmWhisper = () => ChatMessage.getWhisperRecipients('GM')?.map((u: any) => u.id) || [];
const SPEAKER = { alias: 'Night City Weather' };

export async function addCondition(actor: any, key: string): Promise<boolean> {
  const condition = conditionByKey(key);
  if (!actor || !condition || conditionItems(actor, key).length)
    return false;

  // prefer the compendium copy; fall back to the built-in data if the pack isn't available
  let data: any = null;
  try {
    const doc: any = await fromUuid(itemUuid(key));
    data = doc?.toObject?.() ?? null;
  } catch { data = null; }
  data ??= itemData(condition);
  delete data._id;
  foundry.utils.setProperty(data, '_stats.compendiumSource', itemUuid(key));

  await actor.createEmbeddedDocuments('Item', [data]);
  return true;
}

export async function removeCondition(actor: any, key: string): Promise<boolean> {
  const ids = conditionItems(actor, key).map((i: any) => i.id);
  if (!ids.length)
    return false;
  await actor.deleteEmbeddedDocuments('Item', ids);
  return true;
}

/** HUD click: add the condition item if the actor doesn't have it, otherwise remove it. Returns the new state. */
export async function toggleCondition(actor: any, key: string): Promise<boolean> {
  if (conditionItems(actor, key).length) {
    await removeCondition(actor, key);
    return false;
  }
  await addCondition(actor, key);
  return true;
}

/** What the HUD group shows for an actor (exported for the tests). */
export function hudEntries(actor: any): { key: string, id: string, name: string, img: string, active: boolean }[] {
  return CONDITIONS.map((c: any) => ({
    key: c.key, id: statusId(c.key), name: itemName(c), img: `${ICON_PATH}/${c.icon}.svg`,
    active: conditionItems(actor, c.key).length > 0,
  }));
}

/**
 * Add the "Night City Weather" group to the Token HUD's status tray. Runs after every other renderTokenHUD handler
 * (queued), so Pneuma's grouping has already happened; in Pneuma's grouped tray it uses Pneuma's group styling,
 * otherwise the icons go into the core tray. Icon clicks are handled here and don't reach core/Pneuma.
 */
function decorateTokenHud(hud: any, root: HTMLElement): void {
  const actor = hud?.object?.actor;
  const tray: HTMLElement | null = root?.querySelector?.('.status-effects:not(.pneuma-combat-menu)') ?? null;
  if (!actor || !tray)
    return;
  tray.querySelectorAll(`[data-status-id^="${STATUS_PREFIX}"], .ncw-status-group`).forEach((el) => el.remove());

  const entries = hudEntries(actor);
  const grouped = !!tray.dataset.pneumaGrouped;
  let container: HTMLElement = tray;
  if (grouped) {
    const details = document.createElement('details');
    details.className = 'pneuma-status-group ncw-status-group';
    details.open = entries.some((e) => e.active);
    const summary = document.createElement('summary');
    summary.textContent = 'Night City Weather';
    container = document.createElement('div');
    container.className = 'pneuma-status-grid';
    details.append(summary, container);
    tray.append(details);
  }

  for (const entry of entries) {
    const icon = document.createElement('img');
    icon.className = `effect-control ncw-effect-control${entry.active ? ' active' : ''}`;
    icon.dataset.statusId = entry.id;
    icon.src = entry.img;
    icon.title = entry.name;
    icon.addEventListener('click', (event) => {
      event.preventDefault();
      event.stopPropagation();
      void toggleCondition(actor, entry.key)
        .then((active) => icon.classList.toggle('active', active))
        .catch(report('toggle'));
    });
    icon.addEventListener('contextmenu', (event) => { event.preventDefault(); event.stopPropagation(); });
    container.append(icon);
  }
}

/** Token under a canvas point (top-most first). */
function tokenAt(x: number, y: number): any {
  const tokens = [...((canvas as any)?.tokens?.placeables ?? [])].reverse();
  return tokens.find((t: any) => t.visible !== false && t.bounds?.contains?.(x, y)) ?? null;
}

/** Condition key for dropped Item data (our compendium, or a world/actor copy carrying our flag). */
function droppedCondition(data: any): string | null {
  if (data?.type !== 'Item' || typeof data.uuid !== 'string')
    return null;
  const id = data.uuid.split('.').pop();
  if (data.uuid.startsWith(`Compendium.${MODULE_ID}.`))
    return conditionByItemId(id)?.key ?? null;
  try {
    return conditionOf(fromUuidSync(data.uuid));
  } catch {
    return null;
  }
}

// ---- v0.3.6: check / damage cards (one chat card per check; state in flags[MODULE_ID].card)

const SOCKET = `module.${MODULE_ID}`;
const cardOf = (message: any): any => message?.flags?.[MODULE_ID]?.card ?? null;
const isActiveGM = (): boolean => !!game.user?.isGM && (!(game.users as any)?.activeGM || (game.users as any).activeGM.id === game.user.id);

/** Serialized card updates on the GM client, so simultaneous player rolls can't overwrite each other. */
let cardQueue: Promise<unknown> = Promise.resolve();
function updateCard(messageId: string, change: (state: any) => any | Promise<any>): Promise<unknown> {
  const run = async () => {
    const message: any = (game as any).messages?.get(messageId);
    const state = cardOf(message);
    if (!message || !state)
      return;
    const next = await change(state);
    if (!next)
      return;
    await message.update({ content: cardHtml(next), [`flags.${MODULE_ID}.card`]: next });
  };
  cardQueue = cardQueue.then(run, run);
  return cardQueue;
}

async function createCard(state: any, { gmOnly = false } = {}): Promise<any> {
  return ChatMessage.create({
    speaker: SPEAKER,
    content: cardHtml(state),
    flags: { [MODULE_ID]: { card: state } },
    ...(gmOnly ? { whisper: gmWhisper() } : {}),
  });
}

/** GM: post the public check card. */
export async function requestCheck(checkId: string): Promise<any> {
  if (!game.user?.isGM || !CHECKS[checkId])
    return null;
  return createCard(newCheckCard(checkId));
}

/** The character a user rolls for: an owned, controlled token first, then their assigned character. */
function rollingActor(): { actor: any, token: any } | null {
  const token = ((canvas as any)?.tokens?.controlled ?? []).find((t: any) => t.actor?.isOwner);
  if (token)
    return { actor: token.actor, token };
  const actor = (game.user as any)?.character;
  return actor?.isOwner ? { actor, token: null } : null;
}

/**
 * Player (or GM): roll the card's skill for their character through Cyberpunk RED's roll dialog and add the
 * result to the card. Players send it to the active GM over the module socket; the GM writes it into the card.
 */
export async function rollCheck(messageId: string, event: any = null): Promise<number | null> {
  const message: any = (game as any).messages?.get(messageId);
  const state = cardOf(message);
  const check = CHECKS[state?.checkId];
  if (!check)
    return null;
  // v0.3.12: player rolls reach the card through the active GM; without one they would be lost silently
  if (!game.user?.isGM && !(game.users as any)?.activeGM) {
    ui.notifications?.warn('Night City Weather: no GM is logged in, so this roll can\'t be added to the card. Try again when the GM is online.');
    return null;
  }
  const who = rollingActor();
  if (!who) {
    ui.notifications?.warn('Night City Weather: select your token (or have an assigned character) to roll.');
    return null;
  }
  const { actor } = who;
  const item = actorItems(actor).find((i: any) => String(i.type) === 'skill' && String(i.name).toLowerCase() === check.skill.toLowerCase());
  if (!item?.createRoll) {
    ui.notifications?.warn(`Night City Weather: ${actor.name} has no ${check.skill} skill.`);
    return null;
  }

  let roll = item.createRoll('skill', actor);
  roll.rollTitle = `${check.skill} (DV${check.dv})`;
  if (!await roll.handleRollDialog({ type: 'ncw-check', ctrlKey: !!event?.ctrlKey, metaKey: !!event?.metaKey }, actor, item))
    return null;
  if (typeof item.confirmRoll === 'function')
    roll = await item.confirmRoll(roll);
  await roll.roll();
  const total = Number(roll.resultTotal);
  const detail = Number.isFinite(Number(roll.initialRoll)) ? `d10 ${roll.initialRoll}` : '';

  const result = { actorUuid: actor.uuid, name: actor.name, total, detail };
  if (game.user?.isGM)
    await updateCard(messageId, (s) => cardWithRoll(s, result));
  else
    (game as any).socket?.emit(SOCKET, { type: 'ncw-card-roll', messageId, result });
  return total;
}

/** Draw on one of the module's tables and post the result (with its own buttons). */
export async function rollTable(key: string): Promise<any> {
  const table: any = await fromUuid(tableUuid(key));
  if (!table?.draw) {
    ui.notifications?.warn('Night City Weather: the table compendium isn\'t ready yet (reload as GM).');
    return null;
  }
  return table.draw();   // Foundry's default: the user's current roll mode
}

/** Roll damage dice; 3D dice are shown when Dice So Nice is active. */
async function rollDice(formula: string): Promise<{ total: number, formula: string, dice: number[] }> {
  const roll: any = await new Roll(formula).evaluate();
  try { await (game as any).dice3d?.showForRoll?.(roll, game.user, true); } catch { /* optional */ }
  const dice = (roll.dice ?? []).flatMap((d: any) => (d.results ?? []).map((r: any) => r.result));
  return { total: Number(roll.total), formula, dice };
}

/** GM: roll a damage-only card (e.g. a lightning strike from the table). */
export async function rollDamage(damageId: string): Promise<any> {
  if (!game.user?.isGM || !DAMAGE[damageId])
    return null;
  return createCard(newDamageCard(damageId, await rollDice(DAMAGE[damageId].formula)));
}

const hpOf = (actor: any): number => Number(foundry.utils.getProperty(actor, 'system.derivedStats.hp.value'));
const bodySP = (actor: any): number => {
  try { return Number(actor?._getArmorValue?.('sp', 'body')) || 0; } catch { return 0; }
};

/**
 * Apply rolled damage to one actor.
 *  - direct: HP is reduced by the full amount (armor doesn't apply, nothing ablates).
 *  - body: the highest equipped body SP (Cyberpunk RED's own armor lookup) stops that much; if any damage gets
 *    through, body armor ablates by 1 (Cyberpunk RED's own ablation routine).
 * Returns HP before/after and whether armor ablated (for undo).
 */
export async function applyDamage(actor: any, damageId: string, amount: number): Promise<{ before: number, after: number, ablated: boolean }> {
  const damage = DAMAGE[damageId];
  if (!actor || !damage || !(amount > 0))
    throw new Error('nothing to apply');
  if (!actor.isOwner)
    throw new Error(`you don't own ${actor.name}`);
  const before = hpOf(actor);
  let through = amount;
  let ablated = false;
  if (damage.mode === 'body') {
    const sp = bodySP(actor);
    through = Math.max(0, amount - sp);
    if (through > 0 && sp > 0 && typeof actor._ablateArmor === 'function') {
      await actor._ablateArmor('body', 1);
      ablated = true;
    }
  }
  const after = before - through;
  if (through > 0)
    await actor.update({ 'system.derivedStats.hp.value': after });
  return { before, after, ablated };
}

/** Undo an application: give the HP back and restore 1 SP of ablation. */
export async function undoDamage(actor: any, application: { before: number, after: number, ablated?: boolean }): Promise<void> {
  if (!actor)
    throw new Error('character not found');
  const lost = Number(application.before) - Number(application.after);
  if (lost > 0)
    await actor.update({ 'system.derivedStats.hp.value': hpOf(actor) + lost });
  if (application.ablated && typeof actor._ablateArmor === 'function')
    await actor._ablateArmor('body', -1);
}

/** Apply a failed check's injuries (Cyberpunk RED compendium items), skipping ones the character already has. */
export async function applyInjuries(actor: any, checkId: string): Promise<{ names: string[], itemIds: string[] }> {
  const check = CHECKS[checkId];
  if (!actor || !check?.injuries)
    return { names: [], itemIds: [] };
  if (!actor.isOwner)
    throw new Error(`you don't own ${actor.name}`);
  const names: string[] = [];
  const itemIds: string[] = [];
  for (const key of check.injuries) {
    const source: any = await fromUuid(CPR_UUID[key]);
    if (!source)
      throw new Error(`Cyberpunk RED item ${key} not found`);
    if (actorItems(actor).some((i: any) => i.name === source.name && String(i.type) === 'criticalInjury'))
      continue;
    const data = source.toObject();
    delete data._id;
    const [created] = await actor.createEmbeddedDocuments('Item', [data]);
    names.push(source.name);
    if (created?.id)
      itemIds.push(created.id);
  }
  return { names, itemIds };
}

/** GM-side card actions (damage, apply, undo, injuries). */
export async function cardAction(messageId: string, button: HTMLElement): Promise<void> {
  const action = button.dataset.ncwCard ?? '';
  const rowId = button.dataset.row ?? '';
  const message: any = (game as any).messages?.get(messageId);
  const state = cardOf(message);
  const row = state?.rows?.find((r: any) => r.id === rowId);

  if (action === 'roll') {
    await rollCheck(messageId);
    return;
  }
  if (!game.user?.isGM || !state || !row)
    return;

  if (action === 'damage') {
    const damage = await rollDice(DAMAGE[state.damageId].formula);
    await updateCard(messageId, (s) => cardWithDamage(s, rowId, damage));
  } else if (action === 'apply') {
    const target = button.dataset.target ?? 'selected';
    const actors: any[] = target === 'selected'
      ? ((canvas as any)?.tokens?.controlled ?? []).map((t: any) => t.actor).filter(Boolean)
      : [await fromUuid(target)].filter(Boolean);
    if (!actors.length) {
      ui.notifications?.warn('Night City Weather: select the token(s) to apply the damage to.');
      return;
    }
    for (const actor of actors) {
      const result = await applyDamage(actor, state.damageId, Number(row.damage?.total));
      await updateCard(messageId, (s) => cardWithApplication(s, rowId, { actorUuid: actor.uuid, name: actor.name, ...result }));
    }
  } else if (action === 'undo') {
    const application = row.applied?.find((a: any) => a.id === button.dataset.app);
    if (!application || application.undone)
      return;
    await undoDamage(await fromUuid(application.actorUuid), application);
    await updateCard(messageId, (s) => cardWithUndo(s, rowId, application.id));
  } else if (action === 'injuries') {
    const result = await applyInjuries(await fromUuid(row.actorUuid), state.checkId);
    await updateCard(messageId, (s) => cardWithInjuries(s, rowId, result));
  } else if (action === 'undo-injuries') {
    const actor: any = await fromUuid(row.actorUuid);
    const ids = (row.injuries?.itemIds ?? []).filter((id: string) => actor?.items?.get?.(id) ?? actorItems(actor).some((i: any) => i.id === id));
    if (ids.length)
      await actor.deleteEmbeddedDocuments('Item', ids);
    await updateCard(messageId, (s) => cardWithInjuriesUndone(s, rowId));
  }
}

/** Wire the buttons in our chat messages (also in drawn roll-table results). */
function bindChatButtons(message: any, html: any): void {
  const root: HTMLElement | null = html?.[0] ?? html ?? null;
  if (!root?.querySelectorAll)
    return;
  const on = (selector: string, gmOnly: boolean, handler: (b: HTMLElement, e: MouseEvent) => Promise<unknown>, what: string) => {
    for (const button of Array.from(root.querySelectorAll(selector)) as HTMLElement[]) {
      if (gmOnly && !game.user?.isGM) {
        button.remove();
        continue;
      }
      button.addEventListener('click', (event) => {
        event.preventDefault();
        (button as HTMLButtonElement).disabled = true;
        void handler(button, event as MouseEvent).catch(report(what)).finally(() => { (button as HTMLButtonElement).disabled = false; });
      });
    }
  };
  on('[data-ncw-request]', true, (b) => requestCheck(b.dataset.ncwRequest ?? ''), 'check request');
  on('[data-ncw-table]', true, (b) => rollTable(b.dataset.ncwTable ?? ''), 'table roll');
  on('[data-ncw-damage-roll]', true, (b) => rollDamage(b.dataset.ncwDamageRoll ?? ''), 'damage roll');
  on('[data-ncw-card].ncw-gm', true, (b) => cardAction(message?.id, b), 'card action');
  on('[data-ncw-card]:not(.ncw-gm)', false, (b, e) => (b.dataset.ncwCard === 'roll' ? rollCheck(message?.id, e) : cardAction(message?.id, b)), 'check roll');
}


/**
 * v0.3.8: conditions already on actors keep the old "Night City: <condition>" name; rename them (and their effect)
 * once, on the active GM. Covers world actors and unlinked tokens in every scene. Returns the number renamed.
 */
export async function renameLegacyConditions(): Promise<number> {   // v0.3.12: run once per version (main.ts)
  if (!isActiveGM())
    return 0;
  const actors: any[] = [...((game as any).actors ?? [])];
  for (const scene of (game as any).scenes ?? [])
    for (const token of scene.tokens ?? [])
      if (!token.actorLink && token.actor)
        actors.push(token.actor);
  let renamed = 0;
  for (const actor of actors) {
    const updates = actorItems(actor)
      .filter((i: any) => conditionOf(i) && String(i.name).startsWith(LEGACY_PREFIX))
      .map((i: any) => {
        const condition = conditionByKey(conditionOf(i) ?? '');
        const name = condition ? itemName(condition) : String(i.name).slice(LEGACY_PREFIX.length);
        const effects = Array.from(i.effects ?? []).map((e: any) => ({ _id: e.id ?? e._id, name }));
        return { _id: i.id, name, ...(effects.length ? { effects } : {}) };
      });
    if (!updates.length)
      continue;
    await actor.updateEmbeddedDocuments('Item', updates);
    renamed += updates.length;
  }
  if (renamed)
    console.log(`${MODULE_ID} | renamed ${renamed} condition item(s) on actors`);
  return renamed;
}

/** Active GM: receive player roll results for cards. */
function registerSocket(): void {
  (game as any).socket?.on?.(SOCKET, (packet: any) => {
    if (packet?.type !== 'ncw-card-roll' || !isActiveGM())
      return;
    void updateCard(packet.messageId, (s) => cardWithRoll(s, packet.result)).catch(report('card update'));
  });
}

export function registerConditions(): void {
  if (game.system?.id !== SYSTEM_ID)
    return;

  // v0.3.2 registered the conditions in CONFIG.statusEffects; remove any copies (hot reload)
  CONFIG.statusEffects = (CONFIG.statusEffects as any[]).filter((s) => !String(s?.id ?? '').startsWith(STATUS_PREFIX)) as any;

  // fill the module's own compendiums (GM only, once per load; no-op when they're already current)
  Hooks.once('ready', () => {
    registerSocket();
    void seedPacks().catch(report('compendium setup'));
  });

  // Safety net: if anything still creates a bare Night City status effect on an actor, use the item instead.
  Hooks.on('preCreateActiveEffect', (effect: any, _data: unknown, _options: unknown, userId: string) => {
    const condition = conditionByStatus(statusOf(effect) ?? '');
    const actor = effect.parent;
    if (!condition || !(actor instanceof Actor))
      return;
    if (userId === game.user?.id)
      void toggleCondition(actor, condition.key).catch(report('toggle'));
    return false;
  });

  // Safety net: disabling a condition's effect (e.g. from the sheet's effects list) removes the item.
  Hooks.on('updateActiveEffect', (effect: any, changes: any, _options: unknown, userId: string) => {
    const item = effect.parent;
    if (changes?.disabled !== true || userId !== game.user?.id || !conditionOf(item) || !(item?.parent instanceof Actor))
      return;
    void item.delete().catch(report('remove'));
  });

  // No duplicates, from any source (sheet drop, token drop, HUD)
  Hooks.on('preCreateItem', (item: any) => {
    const key = conditionOf(item);
    if (!key || !(item.parent instanceof Actor))
      return;
    if (conditionItems(item.parent, key).length) {
      ui.notifications?.info(`${item.parent.name} already has ${item.name}.`);
      return false;
    }
  });

  // GM-only chat prompt
  Hooks.on('createItem', async (item: any, _options: unknown, userId: string) => {
    const condition = conditionByKey(conditionOf(item) ?? '');
    if (!condition || userId !== game.user?.id || !(item.parent instanceof Actor))
      return;
    await ChatMessage.create({
      speaker: SPEAKER,
      whisper: gmWhisper(),
      content: promptHtml(condition, item.parent.name),
    });
  });

  // Drop a condition item onto a token
  Hooks.on('dropCanvasData', (_canvas: unknown, data: any) => {
    const key = droppedCondition(data);
    if (!key)
      return;
    const token = tokenAt(data.x, data.y);
    if (!token?.actor)
      return;
    if (!token.actor.isOwner) {
      ui.notifications?.warn(`You don't own ${token.name}.`);
      return false;
    }
    void addCondition(token.actor, key).catch(report('add'));
    return false;
  });

  // Token HUD group (queued so it runs after Pneuma's grouping, whatever the hook order)
  Hooks.on('renderTokenHUD', (hud: any, html: any) => {
    const root: HTMLElement | null = html?.[0] ?? html ?? null;
    if (root)
      queueMicrotask(() => decorateTokenHud(hud, root));
  });

  // Buttons in chat
  Hooks.on('renderChatMessage', (message: any, html: any) => bindChatButtons(message, html));
}
