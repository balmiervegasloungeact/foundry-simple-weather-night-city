/**
 * Night City date records and Strange Weather event timing. Pure JavaScript; calendar access is injected
 * so the logic can be tested without Foundry or Simple Calendar. Covered by tests/nightCityEvents.test.mjs.
 *
 * A record is the result of buildNightCityResult() for one in-game date (key "year:month:day", zero-based
 * month/day). Strange records additionally store startTimestamp/endTimestamp (Simple Calendar timestamps).
 * Records saved by v0.2.x have no timestamps; those events are treated as starting at 00:00 on their date.
 */
import { strangeInterval, describeDuration } from './nightCityRules.mjs';

/**
 * @typedef {{ toTimestamp:(d:{year:number,month:number,day:number,hour:number,minute:number,seconds:number})=>number,
 *             plusInterval:(ts:number, interval:object)=>number }} CalendarFns
 */

/** Attach start/end timestamps to a strange record (mutates and returns it). */
export function stampEvent(record, startTimestamp, calendar) {
  if (!record?.strange) return record;
  record.strange.startTimestamp = startTimestamp;
  record.strange.endTimestamp = calendar.plusInterval(startTimestamp, strangeInterval(record.strange));
  return record;
}

/** Start/end of a strange record, falling back to midnight of its date for legacy records. */
export function eventWindow(record, calendar) {
  if (!record?.strange) return null;
  const s = record.strange;
  if (Number.isFinite(s.startTimestamp) && Number.isFinite(s.endTimestamp)) return { start: s.startTimestamp, end: s.endTimestamp };
  const d = record.date ?? (() => { const [year, month, day] = String(record.key).split(':').map(Number); return { year, month, day }; })();
  const start = calendar.toTimestamp({ year: d.year, month: d.month, day: d.day, hour: 0, minute: 0, seconds: 0 });
  return { start, end: calendar.plusInterval(start, strangeInterval(s)) };
}

/**
 * All strange events active at `now`, oldest first. Overlapping events are all returned.
 * @returns {{key:string, condition:string, start:number, end:number, date:{year:number,month:number,day:number}, duration:string}[]}
 */
export function activeEvents(records, now, calendar) {
  if (!records || !Number.isFinite(now)) return [];
  const list = [];
  for (const record of Object.values(records)) {
    const w = eventWindow(record, calendar);
    if (!w || !Number.isFinite(w.start) || !Number.isFinite(w.end)) continue;
    if (now >= w.start && now < w.end) {
      list.push({ key: record.key, condition: record.condition, start: w.start, end: w.end, date: record.date, duration: describeDuration(record.strange) });
    }
  }
  return list.sort((a, b) => a.start - b.start);
}

/** Compact signature used to detect when the active set changes (so FX are only touched when needed). */
export function eventSignature(events) {
  return events.map((e) => `${e.key}|${e.condition}`).join(';');
}

/**
 * Merge v0.1.x/v0.2.x records into the current store without overwriting existing entries.
 * @returns {{merged:Record<string,object>, added:number}}
 */
export function mergeLegacyRecords(existing, legacy) {
  const merged = { ...(existing ?? {}) };
  let added = 0;
  for (const [key, value] of Object.entries(legacy ?? {})) {
    if (!(key in merged) && value && typeof value === 'object') { merged[key] = value; added++; }
  }
  return { merged, added };
}

/**
 * v0.3.4: Strange Weather measured in minutes or hours starts at a rolled hour of its day (1d24 - 1, so 00:00-23:00);
 * events measured in days start at 00:00. Returns the start timestamp and stores startHour on the record.
 */
export function scheduleStrange(record, calendar, rollD24) {
  if (!record?.strange) return record;
  const d = record.date;
  const midnight = calendar.toTimestamp({ year: d.year, month: d.month, day: d.day, hour: 0, minute: 0, seconds: 0 });
  const startHour = record.strange.unit === 'days' ? 0 : rollD24() - 1;
  record.strange.startHour = startHour;
  return stampEvent(record, calendar.plusInterval(midnight, { hour: startHour }), calendar);
}

/**
 * Records whose strange event has started but hasn't been announced yet (announced === false; records from
 * earlier versions have no flag and count as announced). Oldest first.
 */
export function dueAnnouncements(records, now, calendar) {
  if (!records || !Number.isFinite(now)) return [];
  return Object.values(records)
    .filter((r) => r?.strange && r.strange.announced === false)
    .map((r) => ({ record: r, window: eventWindow(r, calendar) }))
    .filter(({ window }) => window && now >= window.start)
    .sort((a, b) => a.window.start - b.window.start)
    .map(({ record, window }) => ({ record, ended: now >= window.end }));
}
