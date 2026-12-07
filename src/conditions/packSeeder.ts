import { MODULE_ID, SYSTEM_ID, ITEM_PACK, TABLE_PACK, CONDITIONS, itemData, tableData } from './weatherConditions.mjs';

/**
 * v0.3.2: the module fills its own compendiums at runtime, so nothing depends on a pack-compile step in
 * GitHub Actions. Runs once per load, on the active GM only, in Cyberpunk RED worlds.
 *  - Each document is written with its fixed _id (keepId), so @UUID links and existing actor copies stay valid.
 *  - A document is (re)written only when it's missing or its flags[MODULE_ID].hash differs from the built data;
 *    documents in the pack that this module doesn't define any more are removed.
 *  - A pack that was locked is unlocked for the write and locked again afterwards.
 * After a module update Foundry replaces the module folder (and its pack data), and this refills it on next load.
 */

type Seed = { pack: string, docs: any[], documentName: 'Item' | 'RollTable' };

const hashOf = (doc: any): string | undefined => doc?.flags?.[MODULE_ID]?.hash;

/** What to create and delete for one pack. Exported for the tests. */
export function planPack(existing: { id: string, hash?: string }[], wanted: any[]): { create: any[], remove: string[] } {
  const have = new Map(existing.map((d) => [d.id, d.hash]));
  const wantedIds = new Set(wanted.map((d) => d._id));
  const create = wanted.filter((d) => have.get(d._id) !== hashOf(d));
  const stale = create.filter((d) => have.has(d._id)).map((d) => d._id);
  const extra = existing.filter((d) => !wantedIds.has(d.id)).map((d) => d.id);
  return { create, remove: [...stale, ...extra] };
}

async function seedOne({ pack: name, docs, documentName }: Seed): Promise<number> {
  const pack: any = game.packs?.get(`${MODULE_ID}.${name}`);
  if (!pack)
    return 0;
  const index = await pack.getIndex({ fields: [`flags.${MODULE_ID}.hash`] });
  const existing = Array.from(index as Iterable<any>).map((e: any) => ({ id: e._id, hash: e.flags?.[MODULE_ID]?.hash ?? e[`flags.${MODULE_ID}.hash`] }));
  const { create, remove } = planPack(existing, docs);
  if (!create.length && !remove.length)
    return 0;

  const wasLocked = !!pack.locked;
  if (wasLocked)
    await pack.configure({ locked: false });
  try {
    const cls: any = documentName === 'Item' ? Item : RollTable;
    if (remove.length)
      await cls.deleteDocuments(remove, { pack: pack.collection });
    if (create.length)
      await cls.createDocuments(create.map((d) => foundry.utils.deepClone(d)), { pack: pack.collection, keepId: true });
  } finally {
    if (wasLocked)
      await pack.configure({ locked: true });
  }
  return create.length;
}

export async function seedPacks(): Promise<void> {
  if (game.system?.id !== SYSTEM_ID || !game.user?.isGM)
    return;
  const activeGM = (game.users as any)?.activeGM;
  if (activeGM && activeGM.id !== game.user.id)
    return;   // only one GM writes
  const written =
    await seedOne({ pack: ITEM_PACK, docs: CONDITIONS.map((c) => itemData(c)), documentName: 'Item' }) +
    await seedOne({ pack: TABLE_PACK, docs: tableData(), documentName: 'RollTable' });
  if (written)
    console.log(`${MODULE_ID} | compendiums updated (${written} documents)`);
}
