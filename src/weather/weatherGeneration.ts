import { ModuleSettings, ModuleSettingKeys } from '@/settings/ModuleSettings';
import { localize } from '@/utils/game';
import { Season } from './climateData';
import { WeatherData, NightCityResult } from './WeatherData';
import { log } from '@/utils/log';
import { SYSTEM_ID, weatherPromptKeys, weatherPromptHtml } from '@/conditions/weatherConditions.mjs';
import { generateNightCityWeather, buildNightCityResult, describeDuration, SEASON_BY_SW_INDEX } from './nightCityRules.mjs';

/** Season key used by the Night City tables for an original Simple Weather Season value (null = use calendar month). */
export function nightCitySeason(season: Season | null): string | null {
  return season == null ? null : (SEASON_BY_SW_INDEX[season] ?? null);
}

const escapeHtml = (value: unknown): string => String(value ?? '').replace(/[&<>"']/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch] as string));

// Original Simple Weather GenerateWeather class, with hex-flower generation and forecasts replaced by the
//    Night City DLC tables. Structured as a class to keep the original callers and mockability.
export class GenerateWeather {
  /**
   * Roll new Night City weather for a date.
   * @param season the original Simple Weather season selection, or null to use the calendar month
   */
  static generateWeather = function(season: Season | null, today: SimpleCalendar.DateData): WeatherData {
    if (!today)
      throw new Error('Night City Weather requires a Simple Calendar date');

    const result = generateNightCityWeather({ year: today.year, month: today.month, day: today.day }, Math.random, nightCitySeason(season)) as NightCityResult;
    log(false, 'Generated Night City weather', result);

    return GenerateWeather.fromResult(today, season, result);
  };

  /** Manual selection: explicit die faces; the final 1d6 duration amount is rolled here (never shown in the UI). */
  static createManual = function(today: SimpleCalendar.DateData, seasonKey: string, faces: { temperature: number, condition: number, strange?: number, durationTable?: number }): WeatherData {
    const rolls = { ...faces, duration: Math.floor(Math.random() * 6) + 1 };
    const result = buildNightCityResult({ year: today.year, month: today.month, day: today.day }, seasonKey, rolls) as NightCityResult;
    result.manual = true;
    return GenerateWeather.fromResult(today, null, result);
  };

  static fromResult = function(date: SimpleCalendar.DateData | null, season: Season | null, result: NightCityResult): WeatherData {
    const data = new WeatherData(date, season, null, null, null, result.fahrenheit);
    data.nightCity = result;
    return data;
  };

  /**
   * Outputs the weather to the chat window, following the original Simple Weather settings
   * (date header, public vs. GM-only whisper). Celsius-first.
   * @param weatherData the weather to output
   * @param ongoing other strange events still active (condition + remaining description)
   */
  static outputWeatherToChat = async function(weatherData: WeatherData, ongoing: { condition: string }[] = [], { begins = false, pendingNote = '' }: { begins?: boolean, pendingNote?: string } = {}): Promise<void> {
    if (!weatherData || !game.user?.isGM)
      return;

    // v0.3.4: a strange event that hasn't started yet is announced as just "Strange Weather"; when it starts the
    //    announcement (begins: true) names it
    const strange = weatherData.nightCity?.strange;
    const pending = !!strange && strange.announced === false && !begins;
    const description = pending ? 'Strange Weather' : weatherData.getDescription();
    let chatOut = '<b>' + escapeHtml(weatherData.getTemperature(ModuleSettings.get(ModuleSettingKeys.useCelsius) !== false)) + '</b> - ' + escapeHtml(description);

    if (strange && !pending)
      chatOut += begins
        ? `<br>Strange Weather begins: ${escapeHtml(weatherData.nightCity?.condition)}, lasts ${escapeHtml(describeDuration(strange))}`
        : `<br>Strange Weather, lasts ${escapeHtml(describeDuration(strange))}`;

    const others = ongoing.filter((e) => e.condition !== weatherData.nightCity?.condition || !strange);
    if (others.length)
      chatOut += `<br>Ongoing: ${others.map((e) => escapeHtml(e.condition)).join(', ')}`;

    let dateOutput = '';
    if (ModuleSettings.get(ModuleSettingKeys.outputDateToChat) && weatherData.date?.display?.date) {
      dateOutput = `${localize('chat.dateHeader')} ${weatherData.date.display.date}:`;
    } else  {
      dateOutput = `${localize('chat.header')}:`;
    }

    await ChatMessage.create({
      speaker: {
        alias: dateOutput,
      },
      whisper: ModuleSettings.get(ModuleSettingKeys.publicChat) ? undefined : ChatMessage.getWhisperRecipients('GM')?.map((user) => user.id) || [],
      content: chatOut,
    });

    // Night City (Cyberpunk RED worlds): a second, GM-only message with the rules for the day's condition, its
    //    temperature band and any other strange event still running, linking each condition item for dragging
    if (game.system?.id === SYSTEM_ID) {
      const ongoingConditions = others.map((e) => e.condition);
      const keys = begins
        ? weatherPromptKeys({ condition: weatherData.nightCity?.condition }, [])
        : weatherPromptKeys(weatherData.nightCity, ongoingConditions, { includeCondition: !pending });
      const prompt = weatherPromptHtml(keys, { ongoing: begins ? [] : ongoingConditions, pendingNote: pending ? pendingNote : '' });
      if (prompt)
        await ChatMessage.create({
          speaker: { alias: 'Night City Weather' },
          whisper: ChatMessage.getWhisperRecipients('GM')?.map((user) => user.id) || [],
          content: prompt,
        });
    }
  };
}
