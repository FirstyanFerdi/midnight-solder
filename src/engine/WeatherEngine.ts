import { WEATHER_BALANCE, WEEKEND_BALANCE } from '../data/balance';
import { WeatherType } from '../types/game';
import { createSeededRng } from '../utils/rng';

const WEATHER_SEVERITY: Record<WeatherType, number> = {
  DRIZZLE: 0,
  HEAVY_RAIN: 1,
  THUNDERSTORM: 2,
};

export function getWeatherSeverity(weather: WeatherType): number {
  return WEATHER_SEVERITY[weather];
}

export function weatherSatisfiesRequirement(
  current: WeatherType,
  required?: WeatherType
): boolean {
  if (!required) return true;
  return getWeatherSeverity(current) >= getWeatherSeverity(required);
}

/**
 * Menentukan cuaca secara deterministik untuk hari ke-`day`:
 * - Mode Cerita: Badai tetap di Hari 4, 9, 13; Hari 1 Gerimis; hari lain 20% Hujan Deras.
 * - Endless Mode: acak seeded, dengan badai maksimal 1 dari 4 hari berturut-turut.
 */
export function getWeatherForDay(
  day: number,
  seed: number,
  endlessMode: boolean,
  previousWeatherByDay: Record<number, WeatherType> = {}
): WeatherType {
  if (!endlessMode && day <= 14) {
    if (WEATHER_BALANCE.storyStormDays.includes(day)) {
      return 'THUNDERSTORM';
    }
    if (day === 1) {
      return 'DRIZZLE';
    }
    const rng = createSeededRng(seed + day * 3187);
    return rng() < WEATHER_BALANCE.heavyRainChance ? 'HEAVY_RAIN' : 'DRIZZLE';
  }

  // Endless Mode: cek 3 hari sebelumnya agar badai maksimal 1 dari 4 hari
  let stormInRecentDays = false;
  for (let offset = 1; offset < WEATHER_BALANCE.endlessStormCooldownDays; offset++) {
    const prev = previousWeatherByDay[day - offset];
    if (prev === 'THUNDERSTORM') {
      stormInRecentDays = true;
      break;
    }
  }

  const rng = createSeededRng(seed + day * 4129);
  const roll = rng();

  if (!stormInRecentDays && roll < WEATHER_BALANCE.endlessStormChance) {
    return 'THUNDERSTORM';
  }
  const heavyThreshold = stormInRecentDays
    ? WEATHER_BALANCE.endlessHeavyRainChance
    : WEATHER_BALANCE.endlessStormChance + WEATHER_BALANCE.endlessHeavyRainChance;
  if (roll < heavyThreshold) {
    return 'HEAVY_RAIN';
  }
  return 'DRIZZLE';
}

export function isWeekendNight(day: number, endlessMode: boolean): boolean {
  if (!endlessMode && day <= 14) {
    return WEEKEND_BALANCE.storyWeekendDays.includes(day);
  }
  if (day <= 14) return false;
  // Di Endless Mode (mulai Hari 15): setiap hari ke-6 dalam siklus 7 hari (Hari 20, 27, 34...)
  return (
    (day - 15) % WEEKEND_BALANCE.endlessCycleDays ===
    WEEKEND_BALANCE.endlessCycleTargetDayIndex
  );
}

export function getCustomerCountRange(
  weather: WeatherType,
  isWeekend: boolean
): readonly [number, number] {
  if (isWeekend) {
    return [WEEKEND_BALANCE.minCustomers, WEEKEND_BALANCE.maxCustomers];
  }
  return WEATHER_BALANCE.customerRangeByWeather[weather];
}

export function getWeatherForecastText(
  weather: WeatherType,
  isWeekend: boolean,
  day: number
): string {
  const weekendNote = isWeekend
    ? ' Malam Minggu: gang bakal ramai & banyak yang buru-buru minta jadi semalam.'
    : '';

  if (weather === 'THUNDERSTORM') {
    return `Prakiraan H${day}: Badai Petir! Barang korsleting Tier 2–3 naik (+20% jasa) — awas listrik padam.${weekendNote}`;
  }
  if (weather === 'HEAVY_RAIN') {
    return `Prakiraan H${day}: Hujan Deras sepanjang malam. Siapkan kopi dan periksa genteng bocor.${weekendNote}`;
  }
  return `Prakiraan H${day}: Gerimis tenang cocok buat menyolder sambil dengar radio.${weekendNote}`;
}

export function shouldTriggerWeekendSnack(
  isWeekend: boolean,
  sariShopThriving: boolean,
  day: number,
  seed: number
): boolean {
  if (!isWeekend || !sariShopThriving) return false;
  const rng = createSeededRng(seed + day * 613);
  return rng() < WEEKEND_BALANCE.sariSnackChance;
}
