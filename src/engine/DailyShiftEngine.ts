import { DAILY_SHIFT_BALANCE } from '../data/balance';
import { DailyShiftHistoryEntry, WeatherType } from '../types/game';
import { createSeededRng } from '../utils/rng';
import { drawNightCardOffers } from './CardEngine';

export interface DailyShiftSetup {
  dateKey: string;
  seed: number;
  startingMoney: number;
  nightsCount: number;
  weatherSequence: [WeatherType, WeatherType, WeatherType];
  offeredCardIdsByNight: [string[], string[], string[]];
  featuredCardId: string;
}

/**
 * Format tanggal lokal kalender menjadi kunci YYYYMMDD (tanpa pemanggilan jaringan).
 */
export function formatDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

/**
 * Hash deterministik kunci YYYYMMDD -> seed bilangan bulat positif 31-bit.
 */
export function dateKeyToSeed(dateKey: string): number {
  let hash = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    hash ^= dateKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0) % 0x7fffffff || 1337;
}

/**
 * Membentuk konfigurasi deterministik 3 malam untuk Shift Harian pada tanggal tertentu.
 */
export function buildDailyShiftSetup(dateKey: string): DailyShiftSetup {
  const seed = dateKeyToSeed(dateKey);
  const rng = createSeededRng(seed + 4049);

  const pickWeather = (nightIdx: number): WeatherType => {
    const r = rng();
    if (nightIdx === 3) {
      return r < 0.65 ? 'THUNDERSTORM' : 'HEAVY_RAIN';
    }
    if (r < 0.25) return 'HEAVY_RAIN';
    return 'DRIZZLE';
  };

  const weatherSequence: [WeatherType, WeatherType, WeatherType] = [
    pickWeather(1),
    pickWeather(2),
    pickWeather(3),
  ];

  const night1Cards = drawNightCardOffers(seed, 1, 3).map((c) => c.id);
  const night2Cards = drawNightCardOffers(seed, 2, 3).map((c) => c.id);
  const night3Cards = drawNightCardOffers(seed, 3, 3).map((c) => c.id);

  return {
    dateKey,
    seed,
    startingMoney: DAILY_SHIFT_BALANCE.startingMoney,
    nightsCount: DAILY_SHIFT_BALANCE.nightsCount,
    weatherSequence,
    offeredCardIdsByNight: [night1Cards, night2Cards, night3Cards],
    featuredCardId: night1Cards[0] ?? 'card_hujan_rejeki',
  };
}

/**
 * Skor gabungan Shift Harian 3 malam:
 * kas akhir + bonus kualitas rata-rata + bonus tantangan selesai.
 */
export function computeDailyShiftScore(params: {
  finalMoney: number;
  avgQuality: number;
  challengesCompleted: number;
}): number {
  const moneyPart = Math.max(0, Math.round(params.finalMoney));
  const qualityPart = Math.max(0, Math.round(params.avgQuality * 2500));
  const challengePart = Math.max(0, Math.round(params.challengesCompleted * 45_000));
  return moneyPart + qualityPart + challengePart;
}

export function formatDailyShiftShareCode(dateKey: string, score: number): string {
  return `MS-${dateKey}-${Math.max(0, Math.round(score))}`;
}

export function parseDailyShiftShareCode(raw: string): {
  ok: boolean;
  prefix?: 'MS' | 'KK';
  dateKey?: string;
  score?: number;
} {
  if (typeof raw !== 'string') return { ok: false };
  const match = raw.trim().toUpperCase().match(/^(MS|KK)-([A-Z0-9]+)-(\d+)$/);
  if (!match) return { ok: false };
  return {
    ok: true,
    prefix: match[1] as 'MS' | 'KK',
    dateKey: match[2],
    score: Number(match[3]),
  };
}

/**
 * Mencatat skor pribadi Shift Harian dengan batas 30 entri teratas tanpa penalti absen.
 */
export function recordDailyShiftEntry(
  history: readonly DailyShiftHistoryEntry[],
  entry: DailyShiftHistoryEntry
): DailyShiftHistoryEntry[] {
  const merged = [...history, entry].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    return b.dateKey.localeCompare(a.dateKey);
  });
  return merged.slice(0, DAILY_SHIFT_BALANCE.maxHistoryEntries);
}
