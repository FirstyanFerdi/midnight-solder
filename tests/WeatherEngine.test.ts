import { describe, expect, it } from 'vitest';
import {
  getCustomerCountRange,
  getWeatherForDay,
  getWeatherForecastText,
  isWeekendNight,
  weatherSatisfiesRequirement,
} from '../src/engine/WeatherEngine';
import { WeatherType } from '../src/types/game';

describe('WeatherEngine', () => {
  it('enforces fixed story thunderstorm days on Days 4, 9, and 13', () => {
    expect(getWeatherForDay(4, 123, false)).toBe('THUNDERSTORM');
    expect(getWeatherForDay(9, 123, false)).toBe('THUNDERSTORM');
    expect(getWeatherForDay(13, 123, false)).toBe('THUNDERSTORM');
    expect(getWeatherForDay(1, 123, false)).toBe('DRIZZLE');
  });

  it('limits Endless Mode thunderstorms to at most 1 in any 4 consecutive days', () => {
    const history: Record<number, WeatherType> = {};
    for (let day = 15; day <= 45; day++) {
      const w = getWeatherForDay(day, 98765, true, history);
      history[day] = w;
    }

    for (let start = 15; start <= 42; start++) {
      const window = [history[start], history[start + 1], history[start + 2], history[start + 3]];
      const storms = window.filter((w) => w === 'THUNDERSTORM').length;
      expect(storms).toBeLessThanOrEqual(1);
    }
  });

  it('evaluates weather requirement hierarchy for K (HEAVY_RAIN or THUNDERSTORM)', () => {
    expect(weatherSatisfiesRequirement('DRIZZLE', 'HEAVY_RAIN')).toBe(false);
    expect(weatherSatisfiesRequirement('HEAVY_RAIN', 'HEAVY_RAIN')).toBe(true);
    expect(weatherSatisfiesRequirement('THUNDERSTORM', 'HEAVY_RAIN')).toBe(true);
  });

  it('identifies Malam Minggu on Days 6, 12 and Endless 6th cycle days', () => {
    expect(isWeekendNight(6, false)).toBe(true);
    expect(isWeekendNight(12, false)).toBe(true);
    expect(isWeekendNight(7, false)).toBe(false);
    expect(isWeekendNight(20, true)).toBe(true);
    expect(isWeekendNight(27, true)).toBe(true);
    expect(isWeekendNight(21, true)).toBe(false);

    expect(getCustomerCountRange('DRIZZLE', false)).toEqual([4, 6]);
    expect(getCustomerCountRange('THUNDERSTORM', false)).toEqual([3, 5]);
    expect(getCustomerCountRange('DRIZZLE', true)).toEqual([6, 8]);
    expect(getWeatherForecastText('THUNDERSTORM', false, 4)).toContain('Badai Petir');
  });
});
