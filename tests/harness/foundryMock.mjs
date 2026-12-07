/**
 * Minimal Foundry VTT 12 / Simple Calendar 2.4.18 / FXMaster 7.5.2 stand-in for code-level integration tests.
 * It loads the real bundled scripts/index.js and drives it through the same hooks Foundry would.
 *
 * IMPORTANT: this is a simulation. It checks the module's own logic and its use of the APIs (settings,
 * hooks, scene flags, chat), not Foundry's rendering, PIXI effects, or the real Simple Calendar UI.
 */
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const deepClone = (v) => (v === undefined ? undefined : JSON.parse(JSON.stringify(v)));

/** Foundry-style update merge: dotted keys are expanded, "-=key" deletes. */
function expand(update) {
  const out = {};
  for (const [k, v] of Object.entries(update)) {
    const parts = k.split('.');
    let o = out;
    for (let i = 0; i < parts.length - 1; i++) o = o[parts[i]] ??= {};
    o[parts.at(-1)] = v;
  }
  return out;
}
function mergeInto(target, source) {
  for (const [k, v] of Object.entries(source)) {
    if (k.startsWith('-=')) { delete target[k.slice(2)]; continue; }
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      if (!target[k] || typeof target[k] !== 'object') target[k] = {};
      mergeInto(target[k], v);
    } else target[k] = deepClone(v);
  }
}

export class MockScene {
  constructor(id, flags = {}) { this.id = id; this.flags = deepClone(flags); this.weather = ''; this.updates = []; }
  getFlag(scope, key) { return deepClone(this.flags?.[scope]?.[key]); }
  async setFlag(scope, key, value) { return this.update({ [`flags.${scope}.${key}`]: value }); }
  async unsetFlag(scope, key) { return this.update({ [`flags.${scope}.-=${key}`]: null }); }
  async update(data) {
    this.updates.push(deepClone(data));
    const expanded = expand(data);
    if ('weather' in expanded) { this.weather = expanded.weather; delete expanded.weather; }
    mergeInto(this, expanded);
    return this;
  }
}

/** Simple Calendar stand-in: Gregorian calendar, timestamps in seconds since 2045-01-01 00:00 UTC. */
function makeSimpleCalendar() {
  const EPOCH = Date.UTC(2045, 0, 1) / 1000;
  const weekdays = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  const seasonIcon = (m) => ([11, 0, 1].includes(m) ? 'winter' : m <= 4 ? 'spring' : m <= 7 ? 'summer' : 'fall');
  const state = { now: 0 };
  const api = {
    timestamp: () => state.now,
    timestampToDate: (ts) => {
      const d = new Date((EPOCH + ts) * 1000);
      const year = d.getUTCFullYear(), month = d.getUTCMonth(), day = d.getUTCDate() - 1;
      const hh = String(d.getUTCHours()).padStart(2, '0'), mm = String(d.getUTCMinutes()).padStart(2, '0');
      return {
        year, month, day, hour: d.getUTCHours(), minute: d.getUTCMinutes(), second: d.getUTCSeconds(),
        dayOfTheWeek: d.getUTCDay(), weekdays, sunset: ts,
        currentSeason: { icon: seasonIcon(month) },
        display: { date: `${months[month]} ${day + 1}, ${year}`, time: `${hh}:${mm}`, weekday: weekdays[d.getUTCDay()] },
      };
    },
    // SC 2.4.18 currentDateTime(): plain date/time numbers, no display text (used by v0.2.x)
    currentDateTime: () => { const d = api.timestampToDate(state.now); return { year: d.year, month: d.month, day: d.day, hour: d.hour, minute: d.minute, seconds: d.second }; },
    dateToTimestamp: ({ year, month, day, hour = 0, minute = 0, seconds = 0 }) => Date.UTC(year, month, day + 1, hour, minute, seconds) / 1000 - EPOCH,
    timestampPlusInterval: (ts, i) => ts + (i.day ?? 0) * 86400 + (i.hour ?? 0) * 3600 + (i.minute ?? 0) * 60 + (i.second ?? 0),
    addSidebarButton: () => {},
    getNotesForDay: () => [],
    addNote: async () => null,
    removeNote: async () => {},
  };
  return { Hooks: { Init: 'simple-calendar-init', DateTimeChange: 'simple-calendar-date-time-change' }, api, state };
}

/** jQuery-like stub sufficient for activateListeners(): keeps per-selector element state. */
function makeHtml() {
  const elements = new Map();
  const el = (sel) => {
    if (!elements.has(sel)) {
      const handlers = {};
      const node = {
        selector: sel, value: '', options: [], disabled: false, handlers, length: 1,
        val(v) { if (v === undefined) return this.value; this.value = String(v); return this; },
        on(evts, fn) { for (const e of evts.split(' ')) (handlers[e.split('.')[0]] ??= []).push(fn); return this; },
        off() { return this; },
        empty() { this.options = []; return this; },
        append(o) { this.options.push(o); return this; },
        prop(name, v) { if (name === 'disabled') this.disabled = v; return this; },
        trigger(evt, target) { for (const fn of handlers[evt] ?? []) fn({ target: target ?? this, originalEvent: { target: target ?? this }, preventDefault() {}, stopPropagation() {} }); },
        get() { return this; }, last() { return this; }, parent() { return this; }, hasClass() { return false; },
        remove() {}, addClass() { return this; }, removeClass() { return this; }, replaceWith() {},
      };
      elements.set(sel, node);
    }
    return elements.get(sel);
  };
  return {
    elements,
    find(selector) {
      // '#a,#b' style multi-selectors act on each element
      if (selector.includes(',')) {
        const parts = selector.split(',').map((s) => el(s.trim()));
        return { length: parts.length, prop: (n, v) => { parts.forEach((p) => p.prop(n, v)); return this; }, on() { return this; } };
      }
      return el(selector);
    },
  };
}

export class Env {
  constructor({ isGM = true, settings = null, scene = null, fxmaster = true, seed = 1, system = 'cyberpunk-red-core', packs = true } = {}) {
    this.system = system;
    this.withPacks = packs;
    this.errors = [];
    this.chat = [];
    this.messageUpdates = 0;
    this.socketSent = [];
    this.socketHandlers = [];
    this.audio = { locked: false, unlock: Promise.resolve() };
    this.notifications = [];
    this.hooks = new Map();
    this.store = settings ?? new Map();   // persisted world/client setting values (survives "reloads")
    this.registry = new Map();
    this.scene = scene ?? new MockScene('scene-1');
    this.sc = makeSimpleCalendar();
    this.isGM = isGM;
    this.fxmaster = fxmaster;
    let s = seed >>> 0;
    this.random = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
    this.renders = 0;
    this.lastData = null;
    this.html = makeHtml();
  }

  install() {
    const env = this;
    const g = globalThis;
    Math.random = env.random;
    g.Hooks = {
      on(name, fn) { (env.hooks.get(name) ?? env.hooks.set(name, []).get(name)).push({ fn, once: false }); },
      once(name, fn) { (env.hooks.get(name) ?? env.hooks.set(name, []).get(name)).push({ fn, once: true }); },
      call(name, ...args) { return env.fire(name, ...args); },
      callAll(name, ...args) { return env.fire(name, ...args); },
    };
    g.SimpleCalendar = { Hooks: env.sc.Hooks, api: env.sc.api };
    g.foundry = {
      utils: { deepClone, randomID: () => Math.random().toString(36).slice(2, 18), mergeObject: (a, b) => ({ ...a, ...b }) },
      data: { fields: { NumberField: class { constructor(o) { Object.assign(this, o); } } } },
    };
    g.CONST = { KEYBINDING_PRECEDENCE: { NORMAL: 0 }, AUDIO_CHANNELS: {} };
    g.ui = { notifications: { warn: (m) => env.notifications.push(['warn', m]), error: (m) => env.notifications.push(['error', m]), info: (m) => env.notifications.push(['info', m]) } };
    g.ChatMessage = {
      // messages keep an id and can be updated in place (card tests); dotted keys like Foundry's update()
      create: async (data) => {
        const msg = deepClone(data);
        msg.id = `m${env.chat.length}`;
        Object.defineProperty(msg, 'update', { enumerable: false, value: async (changes) => {
          for (const [k, v] of Object.entries(changes)) g.foundry.utils.setProperty(msg, k, deepClone(v));
          env.messageUpdates++;
          return msg;
        } });
        env.chat.push(msg);
        return msg;
      },
      getWhisperRecipients: () => [{ id: 'gm-user' }],
    };
    const playlist = {
      name: '', mode: 0, flags: {}, playing: false, sounds: { list: [], getName(n) { return this.list.find((s) => s.name === n); }, reduce(fn, acc) { return this.list.reduce(fn, acc); }, [Symbol.iterator]() { return this.list[Symbol.iterator](); } },
      getFlag(scope, key) { return this.flags[`${scope}.${key}`]; }, async setFlag(scope, key, v) { this.flags[`${scope}.${key}`] = v; },
      async update(data) { Object.assign(this, data); },
      async deleteEmbeddedDocuments() { this.sounds.list = []; },
      async createEmbeddedDocuments(_t, docs) { for (const d of docs) this.sounds.list.push({ ...d, id: `snd-${d.name}`, playing: false }); },
      async updateEmbeddedDocuments(_t, updates) { for (const u of updates) Object.assign(this.sounds.list.find((x) => x.id === u._id), u); },
      async playSound(s) { s.playing = true; }, async stopAll() { for (const s of this.sounds.list) s.playing = false; },
    };
    // names of the tracks currently playing (sorted) and their volumes
    env.playingTracks = () => playlist.sounds.list.filter((x) => x.playing).map((x) => x.name).sort();
    env.trackVolume = (name) => playlist.sounds.list.find((x) => x.name === name)?.volume;
    env.playlist = playlist;
    env.playlists = [playlist];
    g.Playlist = { create: async (data) => { Object.assign(playlist, { name: data.name, mode: data.mode }); return playlist; } };
    g.Option = class { constructor(text, value) { this.text = text; this.value = value; } };
    g.document = { getElementById: () => null, addEventListener() {}, removeEventListener() {} };
    g.MutationObserver = class { observe() {} };
    g.$ = g.jQuery = () => makeHtml().find('#x');
    g.canvas = { scene: env.scene };
    installDocuments(env, g);

    // FXMaster 7.5.2 behaviour, ported from its source (utils/scene-effects.js, filter-effects-scene-manager.js)
    if (env.fxmaster) {
      const scene = () => globalThis.canvas.scene;
      const randomID = () => Math.random().toString(36).slice(2, 18);
      env.hooks.set('fxmaster.switchParticleEffect', [{ once: false, fn: async (p) => {
        // toggles "core_<type>"; the name passed by the caller is ignored
        const current = scene().getFlag('fxmaster', 'effects') ?? {};
        const key = `core_${p.type}`;
        if (key in current) await scene().update({ [`flags.fxmaster.effects.-=${key}`]: null });
        else await scene().update({ [`flags.fxmaster.effects.${key}`]: { type: p.type, options: p.options } });
      } }]);
      env.hooks.set('fxmaster.updateParticleEffects', [{ once: false, fn: async (arr) => {
        for (const p of arr) await scene().update({ [`flags.fxmaster.effects.${randomID()}`]: p });
      } }]);
      g.FXMASTER = { filters: {
        addFilter: async (name, type, options) => scene().update({ [`flags.fxmaster.filters.${name ?? randomID()}`]: { type, options } }),
        removeFilter: async (name) => scene().update({ [`flags.fxmaster.filters.-=${name}`]: null }),
        setFilters: async (arr) => {
          const old = scene().getFlag('fxmaster', 'filters') ?? {};
          for (const k of Object.keys(old)) await scene().update({ [`flags.fxmaster.filters.-=${k}`]: null });
          for (const f of arr) await scene().update({ [`flags.fxmaster.filters.${randomID()}`]: f });
        },
      } };
    }

    g.FormApplication = class { static get defaultOptions() { return {}; } };
    g.Application = class {
      static get defaultOptions() { return {}; }
      render() {
        env.renders++;
        const p = (async () => {
          const data = await this.getData();
          env.lastData = data;
          env.html = makeHtml();
          this.activateListeners(env.html);
        })().catch((e) => env.errors.push(e));
        env.pending.push(p);
        return this;
      }
      async getData() { return {}; }
      activateListeners() {}
      _injectHTML() {}
    };
    env.pending = [];

    const modules = new Map([
      ['simple-weather-night-city', { id: 'simple-weather-night-city', active: true, version: '0.3.0' }],
      ['foundryvtt-simple-calendar', { id: 'foundryvtt-simple-calendar', active: true, version: '2.4.18' }],
    ]);
    if (env.fxmaster) modules.set('fxmaster', { id: 'fxmaster', active: true, version: '7.5.2' });
    g.game = {
      user: { isGM: env.isGM, id: env.isGM ? 'gm-user' : 'player-user' },
      i18n: { localize: (k) => k },
      modules,
      system: { id: env.system },
      messages: { get: (id) => env.chat.find((m) => m.id === id) },
      socket: { emit: (channel, packet) => env.socketSent.push({ channel, packet }), on: (channel, fn) => env.socketHandlers.push({ channel, fn }) },
      audio: env.audio,
      users: { activeGM: env.isGM ? { id: 'gm-user' } : null },
      get packs() { return env.packs; },
      keybindings: { register: () => {} },
      playlists: {
        find: (fn) => env.playlists.find(fn),
        filter: (fn) => env.playlists.filter(fn),
      },
      scenes: Object.assign([env.scene], { active: env.scene }),
      settings: {
        settings: env.registry,
        register(ns, key, cfg) { env.registry.set(`${ns}.${key}`, cfg); },
        registerMenu() {},
        get(ns, key) {
          const id = `${ns}.${key}`;
          if (!env.registry.has(id)) throw new Error(`"${id}" is not a registered game setting`);
          return env.store.has(id) ? deepClone(env.store.get(id)) : deepClone(env.registry.get(id).default);
        },
        async set(ns, key, value) {
          const id = `${ns}.${key}`;
          if (!env.registry.has(id)) throw new Error(`"${id}" is not a registered game setting`);
          env.store.set(id, deepClone(value));
          env.fire('updateSetting', { key: id, value });
          return value;
        },
      },
    };
    if (!globalThis.__harnessRejectionHook) {
      globalThis.__harnessRejectionHook = true;
      process.on('unhandledRejection', (e) => globalThis.__harnessEnv?.errors.push(e));
    }
    globalThis.__harnessEnv = env;
  }

  /** Pre-hooks: returns false if any handler returned false (Foundry's Hooks.call semantics). */
  callPre(name, ...args) {
    for (const h of this.hooks.get(name) ?? []) {
      try { if (h.fn(...args) === false) return false; } catch (e) { this.errors.push(e); }
    }
    return true;
  }

  /** Chat messages other than the Night City cards (weather posts). */
  weatherChat() { return this.chat.filter((m) => m.speaker?.alias !== 'Night City Weather' && !m.flags?.['simple-weather-night-city']); }
  /** Night City GM prompts. */
  prompts() { return this.chat.filter((m) => m.speaker?.alias === 'Night City Weather' && !m.flags?.['simple-weather-night-city']); }
  /** Module API registered in init. */
  api() { return globalThis.game.modules.get('simple-weather-night-city').api; }

  fire(name, ...args) {
    const list = this.hooks.get(name) ?? [];
    this.hooks.set(name, list.filter((h) => !h.once));
    for (const h of list) {
      try {
        const r = h.fn(...args);
        if (r && typeof r.then === 'function') this.pending.push(r.catch((e) => this.errors.push(e)));
      } catch (e) { this.errors.push(e); }
    }
    return true;
  }

  /** Wait until every async hook handler, render and FX refresh has finished. */
  async settle() {
    for (let i = 0; i < 200; i++) {
      const pending = this.pending.splice(0);
      await Promise.all(pending);
      await new Promise((r) => setTimeout(r, 0));
      if (!this.pending.length) {
        const app = this.app();
        const fx = this.effects();
        if (!app?._syncBusy && !fx?._running) return;
      }
    }
    throw new Error('settle(): did not become idle');
  }

  async load(bundlePath, tag) {
    const url = pathToFileURL(path.resolve(bundlePath)).href + `?instance=${tag}`;
    this.exports = await import(url);
  }

  /** Foundry startup sequence: init -> i18nInit -> ready -> Simple Calendar init -> canvas. */
  async start() {
    this.fire('init'); await this.settle();
    this.fire('i18nInit'); await this.settle();
    this.fire('ready'); await this.settle();
    this.fire('canvasInit', globalThis.canvas); await this.settle();
    this.fire(this.sc.Hooks.Init); await this.settle();
    this.fire('canvasReady', globalThis.canvas); await this.settle();
  }

  setting(key, value) { this.store.set(`simple-weather-night-city.${key}`, deepClone(value)); }
  getSetting(key) { return deepClone(this.store.get(`simple-weather-night-city.${key}`)); }
  records() { return this.getSetting('nightCityRecords') ?? {}; }

  /** Move world time (seconds since 2045-01-01) and fire updateWorldTime like Foundry does. */
  async setTime(ts, { settle = true } = {}) {
    this.sc.state.now = ts;
    this.fire('updateWorldTime', ts, 0);
    if (settle) await this.settle();
  }

  app() { return this.exports?.weatherApplication; }
  effects() { return this.exports?.weatherEffects; }
}

export const DAY = 86400;
export const HOUR = 3600;
export const MIN = 60;
export const ts = (month, day, hour = 12, minute = 0, year = 2045) => (Date.UTC(year, month, day + 1, hour, minute) - Date.UTC(2045, 0, 1)) / 1000;

/**
 * Actor / Item / ActiveEffect stand-ins with Foundry 12 hook order (preCreate hooks can cancel; create and update hooks
 * fire after). Module compendiums: game.packs with getIndex/configure and Item/RollTable.createDocuments/deleteDocuments
 * ({pack}), which (like Foundry) refuse writes to a locked pack; seeded RollTables can draw(). Skills can be given a
 * CPR-like createRoll for check tests; actors have HP and a CPR-like _applyDamage(body SP 10, ablates by 1).
 */
function installDocuments(env, g) {
  const user = () => g.game?.user?.id;
  let uid = 0;
  class MockEffect {
    constructor(data, parent) { Object.assign(this, deepClone(data)); this.statuses = new Set(data.statuses ?? []); this.parent = parent; this.disabled = !!data.disabled; this.id = data._id ?? `e${++uid}`; }
    async update(changes) { Object.assign(this, changes); env.fire('updateActiveEffect', this, changes, {}, user()); return this; }
  }
  class MockItem {
    constructor(data, parent) { Object.assign(this, deepClone(data)); this.id = `i${++uid}`; this.parent = parent; this.effects = (data.effects ?? []).map((e) => new MockEffect(e, this)); }
    toObject() { const { parent, id, createRoll, ...rest } = this; return deepClone({ ...rest, effects: this.effects.map(({ parent: _p, statuses, ...e }) => ({ ...e, statuses: [...statuses] })) }); }
    async delete() { return this.parent.deleteEmbeddedDocuments('Item', [this.id]); }
  }
  class MockActor {
    constructor(name, { owner = true, skills = {}, hp = 40, sp = 10 } = {}) {
      this.name = name; this.isOwner = owner; this.items = []; this.effects = []; this.id = `a${++uid}`; this.uuid = `Actor.${this.id}`; this.rolls = [];
      this.system = { derivedStats: { hp: { value: hp, max: hp } } }; this.bodySP = sp; this.ablation = 0;
      env.actors.set(this.uuid, this);
      for (const [skill, total] of Object.entries(skills)) {
        const item = new MockItem({ name: skill, type: 'skill' }, this);
        item.createRoll = (type, actor) => ({ type, actor, resultTotal: 0, async handleRollDialog() { return true; }, async roll() { this.resultTotal = total; actor.rolls.push(skill); } });
        this.items.push(item);
      }
    }
    async update(changes) { for (const [k, v] of Object.entries(changes)) g.foundry.utils.setProperty(this, k, v); }
    // CPR v0.92.4 armor helpers used by the module (signatures as in cpr-actor.js / Pneuma Combat Tools);
    //    _applyDamage deliberately throws like the real one does when called without its options (v0.3.5 bug)
    async _applyDamage() { throw new TypeError("Cannot read properties of undefined (reading 'damageReductionRole')"); }
    _getArmorValue(type, location) { return type === 'sp' && location === 'body' ? Math.max(0, this.bodySP - this.ablation) : 0; }
    async _ablateArmor(location, amount) { if (location === 'body') this.ablation = Math.max(0, this.ablation + amount); }
    get appliedEffects() { return [...this.effects, ...this.items.flatMap((i) => i.effects.filter((e) => e.transfer !== false))].filter((e) => !e.disabled); }
    get statuses() { return new Set(this.appliedEffects.flatMap((e) => [...e.statuses])); }
    async createEmbeddedDocuments(type, docs) {
      const made = [];
      for (const d of docs) {
        if (type === 'Item') {
          const item = new MockItem(d, this);
          if (!env.callPre('preCreateItem', item, d, {}, user())) continue;
          this.items.push(item); made.push(item);
          env.fire('createItem', item, {}, user());
        } else {
          const effect = new MockEffect(d, this);
          if (!env.callPre('preCreateActiveEffect', effect, d, {}, user())) continue;
          this.effects.push(effect); made.push(effect);
        }
      }
      await env.settle();
      return made;
    }
    async deleteEmbeddedDocuments(type, ids) {
      if (type === 'Item') this.items = this.items.filter((i) => !ids.includes(i.id));
      else this.effects = this.effects.filter((e) => !ids.includes(e.id));
    }
  }
  class MockPack {
    constructor(collection, documentName) { this.collection = collection; this.documentName = documentName; this.docs = new Map(); this.locked = true; this.writes = 0; }
    async getIndex() { return [...this.docs.values()].map((d) => ({ _id: d._id, name: d.name, flags: deepClone(d.flags) })); }
    async configure({ locked }) { this.locked = locked; }
  }
  const packDocs = (documentName) => ({
    async createDocuments(data, { pack, keepId } = {}) {
      const p = env.packs.get(pack);
      if (!p || p.documentName !== documentName) throw new Error(`no ${documentName} pack ${pack}`);
      if (p.locked) throw new Error(`pack ${pack} is locked`);
      for (const d of data) { if (!keepId || !d._id) throw new Error('keepId expected'); p.docs.set(d._id, deepClone(d)); p.writes++; }
    },
    async deleteDocuments(ids, { pack } = {}) {
      const p = env.packs.get(pack);
      if (p.locked) throw new Error(`pack ${pack} is locked`);
      for (const id of ids) p.docs.delete(id);
    },
  });
  env.packs = new Map();
  env.actors = new Map();
  if (env.withPacks) {
    env.packs.set('simple-weather-night-city.weather-conditions', new MockPack('simple-weather-night-city.weather-conditions', 'Item'));
    env.packs.set('simple-weather-night-city.weather-tables', new MockPack('simple-weather-night-city.weather-tables', 'RollTable'));
  }
  // Cyberpunk RED compendium items referenced by the module
  env.cprItems = new Map([
    ['Compendium.cyberpunk-red-core.core_critical-injuries-head.Item.qoegLCfpEOQifeZq', { name: 'Damaged Eye', type: 'criticalInjury' }],
    ['Compendium.cyberpunk-red-core.core_critical-injuries-head.Item.qRkCxq0KTuBnw2wj', { name: 'Damaged Ear', type: 'criticalInjury' }],
  ]);
  env.Actor = MockActor;
  g.Actor = MockActor;
  g.Item = packDocs('Item');
  g.RollTable = packDocs('RollTable');
  env.drawn = [];
  env.nextRoll = null;   // force the next Roll total (tests)
  g.Roll = class { constructor(formula) { this.formula = formula; } async evaluate() { this.total = env.nextRoll ?? 10; env.nextRoll = null; return this; } };
  g.CONFIG = { statusEffects: [{ id: 'prone', name: 'Prone', img: 'icons/svg/falling.svg' }, { id: 'swnc-light-rain', name: 'stale v0.3.2 entry' }] };
  g.foundry.utils.setProperty = (o, k, v) => { const p = k.split('.'); let x = o; for (const q of p.slice(0, -1)) x = x[q] ??= {}; x[p.at(-1)] = v; };
  g.foundry.utils.getProperty = (o, k) => k.split('.').reduce((x, q) => x?.[q], o);
  g.ChatMessage.getSpeaker = ({ actor } = {}) => ({ alias: actor?.name });
  const lookup = (uuid) => {
    if (env.actors.has(uuid)) return env.actors.get(uuid);
    if (env.cprItems.has(uuid)) return new MockItem(env.cprItems.get(uuid), null);
    const m = /^Compendium\.(.+?\..+?)\.(Item|RollTable)\.(.+)$/.exec(uuid);
    const doc = m && env.packs.get(m[1])?.docs.get(m[3]);
    if (!doc) return null;
    if (m[2] === 'RollTable') return { ...deepClone(doc), async draw() { env.drawn.push(doc.name); return { results: [] }; } };
    return new MockItem(doc, null);
  };
  g.fromUuid = async (uuid) => lookup(uuid);
  g.fromUuidSync = (uuid) => lookup(uuid);
  g.canvas.tokens = { placeables: [], controlled: [] };
}
