import test from 'node:test';
import assert from 'node:assert/strict';
import { activeEvents, eventSignature, stampEvent, mergeLegacyRecords, eventWindow } from '../src/weather/nightCityEvents.mjs';

// calendar stub: timestamps in minutes for readability (1 day = 1440)
const cal = {
  toTimestamp: ({ day, hour, minute }) => day * 1440 + hour * 60 + minute,
  plusInterval: (ts, i) => ts + (i.day ?? 0) * 1440 + (i.hour ?? 0) * 60 + (i.minute ?? 0),
};
const strangeRec = (day, condition, amount, unit) => ({ key: `2045:0:${day}`, date: { year: 2045, month: 0, day }, condition, strange: { amount, unit } });

test('stamped events expire by in-game time (minutes / hours / days)', () => {
  const r = stampEvent(strangeRec(1, 'Ash Storm', 30, 'minutes'), 1440 + 600, cal);
  assert.equal(r.strange.endTimestamp, 1440 + 630);
  const recs = { a: r };
  assert.equal(activeEvents(recs, 1440 + 599, cal).length, 0);
  assert.equal(activeEvents(recs, 1440 + 600, cal).length, 1);
  assert.equal(activeEvents(recs, 1440 + 629, cal).length, 1);
  assert.equal(activeEvents(recs, 1440 + 630, cal).length, 0);
});

test('legacy records without timestamps start at midnight of their date', () => {
  assert.deepEqual(eventWindow(strangeRec(2, 'Flooding', 3, 'days'), cal), { start: 2880, end: 2880 + 3 * 1440 });
});

test('overlapping events are all active, oldest first; signature changes when the set changes', () => {
  const recs = { f: strangeRec(1, 'Flooding', 3, 'days'), b: stampEvent(strangeRec(2, 'Blood Rain', 4, 'hours'), 2880 + 60, cal), o: { key: '2045:0:3', condition: 'Overcast', strange: null } };
  const at = activeEvents(recs, 2880 + 120, cal);
  assert.deepEqual(at.map((e) => e.condition), ['Flooding', 'Blood Rain']);
  const later = activeEvents(recs, 2880 + 400, cal);
  assert.deepEqual(later.map((e) => e.condition), ['Flooding']);
  assert.notEqual(eventSignature(at), eventSignature(later));
});

test('legacy migration never overwrites existing records', () => {
  const { merged, added } = mergeLegacyRecords({ a: { condition: 'Clear' } }, { a: { condition: 'Acid Rain' }, b: { condition: 'Overcast' } });
  assert.equal(merged.a.condition, 'Clear');
  assert.equal(merged.b.condition, 'Overcast');
  assert.equal(added, 1);
});
