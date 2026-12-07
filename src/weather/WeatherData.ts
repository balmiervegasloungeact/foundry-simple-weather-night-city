import { Season } from '@/weather/climateData';
// Simple Calendar 2.4.18 season icon names (was imported from the SC source tree upstream)
const Icons = { Fall: 'fall', Winter: 'winter', Spring: 'spring', Summer: 'summer' };

/** Night City DLC result attached to the original WeatherData; see nightCityRules.mjs buildNightCityResult(). */
export type NightCityResult = {
  key: string;
  date: { year: number; month: number; day: number };
  season: string;
  temperature: string;
  celsius: number;
  fahrenheit: number;
  condition: string;
  strange: null | { roll: number; durationTableRoll: number; durationRoll: number; amount: number; unit: string; startTimestamp?: number; endTimestamp?: number; startHour?: number; announced?: boolean; endedEarly?: boolean };
  rolls: { temperature: number; condition: number };
  manual?: boolean;
};
  
// describes the weather for a day
// we can use humidity, climate, and gridCell to determine the text description
// season is only used so that if we want to pick the next day's weather we can tell if we've changed seasons
export class WeatherData {
  public date: SimpleCalendar.DateData | null;
  public season: Season | null;        // which season we were in (i.e. actually using for weather)... note that the season may not match the hex flower if manualOnly is true
  public humidity: number | null;    // the humidity selection
  public climate: number | null;      // the climate selection
  public hexFlowerCell: number | null;      // number of the cell in the hex flower
  public temperature: number | null;   // the temperature (with random variation) in F
  public manualOnly: boolean | false;    // was this set manually to an invalid local weather... if yes, the next generation will reset to a starting point
  public nightCity: NightCityResult | null = null;   // Night City Edition: the DLC result for this date (authoritative when present)

  constructor(date: SimpleCalendar.DateData | null, season: Season | null, humidity: number | null, climate: number | null, hexFlowerCell: number | null, temperature: number | null) {
    this.date = date;
    this.season = season;
    this.humidity = humidity;
    this.climate = climate;
    this.hexFlowerCell = hexFlowerCell;
    this.temperature = temperature;
    this.manualOnly = false;
  }

  // getters
  get simpleCalendarSeason(): Season | null {
    const icon = this.date?.currentSeason?.icon || '';

    const seasons = {
      [Icons.Fall]: Season.Fall,
      [Icons.Winter]: Season.Winter,
      [Icons.Spring]: Season.Spring,
      [Icons.Summer]: Season.Summer,
    };

    return seasons[icon] !== undefined ? seasons[icon] : null;
  }

  public getTemperature = (useCelsius: boolean): string => {
    // Night City Edition is Celsius-first everywhere; Fahrenheit is shown second only if the client prefers it
    if (this.nightCity)
      return useCelsius ? `${this.nightCity.celsius}°C` : `${this.nightCity.celsius}°C (${this.nightCity.fahrenheit}°F)`;

    if (this.temperature===null)
      return '';

    if (useCelsius)
      return Math.floor((this.temperature-32)*5/9) + '°C';
    else 
      return this.temperature + '°F';
  };

  /** v0.3.12: Night City weather only (the upstream hex-flower descriptions were removed). */
  public getDescription = (): string => this.nightCity?.condition ?? '';
}

