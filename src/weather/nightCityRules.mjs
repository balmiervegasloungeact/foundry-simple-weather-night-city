/**
 * Night City Weather DLC table engine (Cyberpunk RED).
 * Pure JavaScript, independent of Foundry; no UI or FX code. Covered by tests/nightCityRules.test.mjs.
 *
 * Tables: seasonal 1d6 Temperature and independent 1d6 Current Conditions.
 * Strange Weather (Current Conditions face 6), project interpretation chosen by the GM:
 *   independent 1d10 condition roll, independent 1d10 duration-column roll, then a 1d6 duration amount.
 */
export const SEASONS = Object.freeze({
  winter: { temperature: [['Cold', 2, 35], ['Cold', 4, 40], ['Cold', 4, 40], ['Cool', 10, 50], ['Cool', 10, 50], ['Cool', 15, 60]], condition: ['Clear', 'Light Rain/Sleet', 'Overcast', 'Overcast', 'Heavy Rain/Sleet', 'Strange'] },
  spring: { temperature: [['Cold', 4, 40], ['Cool', 10, 50], ['Cool', 10, 50], ['Cool', 10, 50], ['Warm', 15, 60], ['Warm', 21, 70]], condition: ['Clear', 'Light Rain', 'Overcast', 'Light Rain', 'Heavy Rain', 'Strange'] },
  summer: { temperature: [['Warm', 15, 60], ['Warm', 21, 70], ['Warm', 21, 70], ['Hot', 27, 80], ['Hot', 27, 80], ['Hot', 32, 90]], condition: ['Light Rain', 'Clear', 'Overcast', 'Overcast', 'Clear', 'Strange'] },
  autumn: { temperature: [['Cool', 4, 40], ['Warm', 15, 60], ['Warm', 15, 60], ['Warm', 15, 60], ['Warm', 21, 70], ['Hot', 27, 80]], condition: ['Light Rain/Sleet', 'Clear', 'Overcast', 'Overcast', 'Clear', 'Strange'] },
});

/** Strange Weather 1d10 Current Conditions column. Face 8 resolves to Cold Snap or Heat Wave. */
export const STRANGE = Object.freeze(['Radioactive Windstorm', 'Ash Storm', 'Flooding', 'Blood Rain', 'Acid Rain', 'Deadly Thunderstorm', 'Inversion Smog', 'Temperature Extreme', 'Dust Storm', 'Blackout']);

/** Strange Weather 1d10 "How Long Does It Last?" column, in table order (duplicates are separate faces). */
export const DURATION_UNIT = Object.freeze(['minutes', 'minutes', 'days', 'hours', 'hours', 'minutes', 'days', 'days', 'minutes', 'days']);
export const DURATION_LABELS = Object.freeze(['1d6 x 10 Minutes', '1d6 x 10 Minutes', '1d6 Days', '1d6 Hours', '1d6 Hours', '1d6 x 10 Minutes', '1d6 Days', '1d6 Days', '1d6 x 10 Minutes', '1d6 Days']);

/** Season enum order used by the original Simple Weather season selector (Spring=0, Summer=1, Fall=2, Winter=3). */
export const SEASON_BY_SW_INDEX = Object.freeze(['spring', 'summer', 'autumn', 'winter']);

/** @param {number} monthZeroBased Simple Calendar month index (0 = January). */
export function seasonForMonth(monthZeroBased) {
  if (!Number.isInteger(monthZeroBased) || monthZeroBased < 0 || monthZeroBased > 11) throw new RangeError('Expected 0-based month 0..11');
  const m = monthZeroBased + 1;
  return [12, 1, 2].includes(m) ? 'winter' : [3, 4, 5].includes(m) ? 'spring' : [6, 7, 8].includes(m) ? 'summer' : 'autumn';
}

export function die(sides, rng = Math.random) {
  const value = rng();
  if (!Number.isFinite(value) || value < 0 || value >= 1) throw new RangeError('Random source must return [0,1)');
  return Math.floor(value * sides) + 1;
}

export function dateKey({ year, month, day }) {
  return `${year}:${month}:${day}`;
}

const inRange = (value, max) => Number.isInteger(value) && value >= 1 && value <= max;

/**
 * Build a Night City result from explicit die faces. Used both by random generation and manual selection,
 * so both paths produce identical record shapes.
 * @param {{year:number,month:number,day:number}} date Simple Calendar date (zero-based month/day)
 * @param {string} season one of the SEASONS keys
 * @param {{temperature:number, condition:number, strange?:number, durationTable?:number, duration?:number}} rolls die faces (1-based)
 */
export function buildNightCityResult(date, season, rolls) {
  const { year, month, day } = date ?? {};
  if (![year, month, day].every(Number.isInteger)) throw new TypeError('Calendar date must contain integer year/month/day');
  const table = SEASONS[season];
  if (!table) throw new RangeError(`Unknown season: ${season}`);
  if (!inRange(rolls?.temperature, 6) || !inRange(rolls?.condition, 6)) throw new RangeError('Temperature and condition rolls must be 1..6');

  const [temperature, celsius, fahrenheit] = table.temperature[rolls.temperature - 1];
  let condition = table.condition[rolls.condition - 1];
  let strange = null;

  if (condition === 'Strange') {
    if (!inRange(rolls.strange, 10) || !inRange(rolls.durationTable, 10) || !inRange(rolls.duration, 6)) throw new RangeError('Strange Weather requires 1d10 condition, 1d10 duration column and 1d6 amount');
    const unit = DURATION_UNIT[rolls.durationTable - 1];
    condition = rolls.strange === 8 ? (['Cold', 'Cool'].includes(temperature) ? 'Cold Snap' : 'Heat Wave') : STRANGE[rolls.strange - 1];
    strange = {
      roll: rolls.strange,
      durationTableRoll: rolls.durationTable,
      durationRoll: rolls.duration,
      amount: unit === 'minutes' ? rolls.duration * 10 : rolls.duration,
      unit,
    };
  }

  return {
    key: dateKey({ year, month, day }),
    date: { year, month, day },
    season, temperature, celsius, fahrenheit, condition, strange,
    rolls: { temperature: rolls.temperature, condition: rolls.condition },
  };
}

/**
 * Random generation for a calendar date.
 * @param {{year:number,month:number,day:number}} date
 * @param {() => number} rng random source returning [0,1)
 * @param {string|null} seasonOverride season key; null uses the calendar month (zero-based)
 */
export function generateNightCityWeather(date, rng = Math.random, seasonOverride = null) {
  const { year, month, day } = date ?? {};
  if (![year, month, day].every(Number.isInteger)) throw new TypeError('Calendar date must contain integer year/month/day');
  const season = seasonOverride ?? seasonForMonth(month);
  const rolls = { temperature: die(6, rng), condition: die(6, rng) };
  if (SEASONS[season].condition[rolls.condition - 1] === 'Strange') {
    rolls.strange = die(10, rng);
    rolls.durationTable = die(10, rng);
    rolls.duration = die(6, rng);
  }
  return buildNightCityResult({ year, month, day }, season, rolls);
}

/** Duration of a strange event as a Simple Calendar interval object. */
export function strangeInterval(strange) {
  if (!strange) return null;
  if (strange.unit === 'days') return { day: strange.amount };
  if (strange.unit === 'hours') return { hour: strange.amount };
  return { minute: strange.amount };
}

/** Human-readable duration, e.g. "30 minutes", "1 hour", "3 days". */
export function describeDuration(strange) {
  if (!strange) return '';
  const unit = strange.amount === 1 ? strange.unit.replace(/s$/, '') : strange.unit;
  return `${strange.amount} ${unit}`;
}
