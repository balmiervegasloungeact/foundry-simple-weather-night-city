import { WeatherData } from './WeatherData';
import { generateNightCityWeather } from './nightCityRules.mjs';
import { Season, Climate, Humidity, HexFlowerCell } from './climateData';

/** Original Simple Weather GenerateWeather API retained for WeatherApplication callers.
 *  The biome inputs are intentionally ignored. DLC rolls are authoritative. */
export class GenerateWeather {
  static generateWeather = async function(
    _climate: Climate, _humidity: Humidity, season: Season,
    today: SimpleCalendar.DateData | null, _yesterday: WeatherData | null,
    _forForecast = false, _forceRegenerate = false
  ): Promise<WeatherData> {
    if (!today) throw new Error('Night City Weather requires a calendar date');
    const result = generateNightCityWeather({year:today.year, month:today.month, day:today.day});
    const data = new WeatherData(today, season, null, null, null, result.fahrenheit);
    data.nightCity = result;
    return data;
  };

  /** Temporary compatibility path for the original manual UI. The rebuilt manual
   *  form must replace this before release; do not silently use hex-cell options. */
  static createManual = function(): WeatherData | null {
    throw new Error('Night City seasonal manual selection is not yet connected');
  };

  static createSpecificWeather = function(): WeatherData | null {
    throw new Error('Hex-cell weather selection is disabled in Night City Edition');
  };
}
