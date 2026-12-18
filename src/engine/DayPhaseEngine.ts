import { DAY_PHASE_BALANCE } from '../data/balance';
import { MVP_SHOP_COMPONENTS } from '../data/components';
import { DAY_LOCATIONS, DAY_LOCATIONS_BY_ID } from '../data/dayLocations';
import { getCurrentLadderRank } from './TargetEngine';
import {
  ComponentKey,
  DayActivityType,
  DayLocationId,
  DayLocationSpec,
  DayPhaseRuntimeState,
  DaySummaryLog,
  DayWeatherType,
  WeatherType,
} from '../types/game';
import { clamp } from '../utils/math';
import { createSeededRng } from '../utils/rng';

export const DAY_WEATHER_META: Record<
  DayWeatherType,
  { label: string; shortNote: string; skyTintHex: string }
> = {
  CERAH: {
    label: 'Siang Cerah Berawan',
    shortNote: 'Langit terang dengan bayangan kanopi yang sejuk.',
    skyTintHex: '#5D8AA8',
  },
  MENDUNG: {
    label: 'Mendung Hangat',
    shortNote: 'Angin lembap mulai berhembus dari arah rel menjelang sore.',
    skyTintHex: '#43587A',
  },
  GERIMIS: {
    label: 'Gerimis Tipis',
    shortNote: 'Rintik pelan turun; payung kecil cukup untuk keliling gang.',
    skyTintHex: '#354868',
  },
  HUJAN_DERAS: {
    label: 'Hujan Deras Siang',
    shortNote: 'Menara terbuka dan lapak terpal berteduh dulu; kedai & kios gang tetap buka.',
    skyTintHex: '#253350',
  },
};

export const DAY_ACTIVITY_META: Record<
  DayActivityType,
  { title: string; subtitle: string; costLabel: string }
> = {
  SCAVENGE: {
    title: 'Cari di Tumpukan (Pemindai)',
    subtitle: 'Telusuri kardus & laci bekas lewat mini-game SCAVENGE berhadiah komponen.',
    costLabel: '1 Slot Siang',
  },
  DELIVER_ORDER: {
    title: 'Antar Barang Titipan',
    subtitle: 'Antar perangkat READY ke pemiliknya langsung agar antrean malam lebih lengang.',
    costLabel: '1 Slot Siang',
  },
  HELP_NEIGHBOR: {
    title: 'Bantu Tetangga (Servis Kilat)',
    subtitle: 'Perbaikan ringan 1 modul berhadiah uang jajan + Kehangatan Gang.',
    costLabel: '1 Slot Siang',
  },
  HANGOUT: {
    title: 'Ngopi & Ngobrol',
    subtitle: 'Dengar kabar gang, tambah affinity/Kehangatan, dan picu rumor hari ini.',
    costLabel: '1 Slot Siang',
  },
  LOCAL_SHOP: {
    title: 'Belanja Stok Lokal (-18%)',
    subtitle: 'Beli bahan stok harian gang yang lebih murah dan terpisah dari Pasar Loak.',
    costLabel: '1 Slot Siang',
  },
  PHOTO_SPOT: {
    title: 'Potret Momen & Langit Siang',
    subtitle: 'Abadikan sudut gang atau awan senja untuk Album & Permintaan Foto.',
    costLabel: '1 Slot Siang',
  },
  CASE_CLUE: {
    title: 'Cari Petunjuk Berkas Gang',
    subtitle: 'Kumpulkan 1 Kartu Bukti kasus aktif dari obrolan warga atau skema fotokopi.',
    costLabel: '1 Slot Siang',
  },
  CHALLENGE_JAROT: {
    title: 'Tantang Bang Jarot',
    subtitle: 'Buka Lomba Servis persahabatan langsung dari teras Bengkel Kilat.',
    costLabel: '1 Slot Siang',
  },
};

export interface DayLocationAvailability {
  spec: DayLocationSpec;
  accessible: boolean;
  closedReason?: string;
}

export function deriveDayWeather(
  nightWeather: WeatherType,
  day: number,
  seed: number
): DayWeatherType {
  const rng = createSeededRng(seed + day * 409 + 17);
  const roll = rng();
  if (nightWeather === 'THUNDERSTORM') {
    if (roll < 0.35) return 'HUJAN_DERAS';
    if (roll < 0.72) return 'GERIMIS';
    return 'MENDUNG';
  }
  if (nightWeather === 'HEAVY_RAIN') {
    if (roll < 0.22) return 'HUJAN_DERAS';
    if (roll < 0.62) return 'GERIMIS';
    if (roll < 0.88) return 'MENDUNG';
    return 'CERAH';
  }
  // Malam gerimis / tenang
  if (roll < 0.44) return 'CERAH';
  if (roll < 0.78) return 'MENDUNG';
  return 'GERIMIS';
}

export function computeDaySlotsMax(params: {
  level: number;
  ambienceScore: number;
  ladderPoints: number;
}): number {
  let bonus = 0;
  const ladder = getCurrentLadderRank(params.ladderPoints).current.rankIndex;
  if (params.level >= 4 || ladder >= 2) {
    bonus += 1;
  }
  if (params.ambienceScore >= 65 || params.level >= 8) {
    bonus += 1;
  }
  return DAY_PHASE_BALANCE.baseSlots + clamp(bonus, 0, DAY_PHASE_BALANCE.maxBonusSlots);
}

export function rollLocalShopOffers(
  day: number,
  seed: number
): Partial<Record<ComponentKey, number>> {
  const rng = createSeededRng(seed + day * 733 + 91);
  const pool = [...MVP_SHOP_COMPONENTS];
  // Fisher-Yates seeded
  for (let i = pool.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }
  const offers: Partial<Record<ComponentKey, number>> = {};
  let remainingUnits = DAY_PHASE_BALANCE.localDailyPartCap;
  for (const item of pool.slice(0, 3)) {
    if (remainingUnits <= 0) break;
    const qty = Math.min(remainingUnits, rng() < 0.45 ? 2 : 1);
    offers[item.key] = qty;
    remainingUnits -= qty;
  }
  return offers;
}

export function getAvailableDayLocations(params: {
  weather: DayWeatherType;
  seasonActive: boolean;
  endlessMode: boolean;
}): DayLocationAvailability[] {
  const allowSeasonal = params.seasonActive || params.endlessMode;
  return DAY_LOCATIONS.filter((loc) => !loc.requiresSeasonOrEndless || allowSeasonal).map((spec) => {
    if (spec.closedInHeavyRain && params.weather === 'HUJAN_DERAS') {
      return {
        spec,
        accessible: false,
        closedReason: 'Ditutup sementara karena hujan deras siang (silakan kunjungi sudut gang yang beratap).',
      };
    }
    return { spec, accessible: true };
  });
}

export function buildDaySummaryLog(
  dayPhase: DayPhaseRuntimeState,
  extra?: { earnedMoney?: number; partsFoundCount?: number; highlights?: string[] }
): DaySummaryLog {
  const highlights =
    extra?.highlights ??
    dayPhase.activitiesCompletedToday.slice(0, 4).map((a) => a.summary);
  const earnedMoney =
    extra?.earnedMoney ??
    Math.max(0, DAY_PHASE_BALANCE.dailyEarningsCap - dayPhase.dayEarningsCapRemaining);
  return {
    day: dayPhase.day,
    weather: dayPhase.weather,
    slotsUsed: dayPhase.slotsUsed,
    slotsMax: dayPhase.slotsMax,
    visitedCount: dayPhase.visitedLocationIds.length,
    deliveriesDone: dayPhase.deliveriesDoneToday.length,
    earnedMoney,
    partsFoundCount: extra?.partsFoundCount ?? 0,
    highlights,
  };
}

export function initializeDayPhaseForDay(params: {
  day: number;
  seed: number;
  nightWeather: WeatherType;
  level: number;
  ambienceScore: number;
  ladderPoints: number;
  prevDayPhase?: DayPhaseRuntimeState | null;
}): DayPhaseRuntimeState {
  const prev = params.prevDayPhase;
  const completedSummary =
    prev && (prev.slotsUsed > 0 || prev.visitedLocationIds.length > 0)
      ? buildDaySummaryLog(prev)
      : prev?.lastCompletedDayLog ?? null;

  const dayWeather = deriveDayWeather(params.nightWeather, params.day, params.seed);
  const slotsMax = computeDaySlotsMax({
    level: params.level,
    ambienceScore: params.ambienceScore,
    ladderPoints: params.ladderPoints,
  });

  return {
    day: params.day,
    weather: dayWeather,
    slotsMax,
    slotsUsed: 0,
    currentLocationId: 'kedai_sari',
    visitedLocationIds: [],
    activitiesCompletedToday: [],
    eventsTriggeredTodayByLocation: {},
    dayEventsSeenHistory: prev?.dayEventsSeenHistory ? [...prev.dayEventsSeenHistory] : [],
    deliveriesDoneToday: [],
    preVisitedCustomerIdsTonight: [],
    dayEarningsCapRemaining: DAY_PHASE_BALANCE.dailyEarningsCap,
    scavengedCountTotal: prev?.scavengedCountTotal ?? 0,
    neighborHelpsTotal: prev?.neighborHelpsTotal ?? 0,
    deliveriesTotal: prev?.deliveriesTotal ?? 0,
    fourSlotDaysCount: prev?.fourSlotDaysCount ?? 0,
    hangoutsTotal: prev?.hangoutsTotal ?? 0,
    localStockOffers: rollLocalShopOffers(params.day, params.seed),
    lastCompletedDayLog: completedSummary,
  };
}

export function visitDayLocation(
  dayPhase: DayPhaseRuntimeState,
  locationId: DayLocationId,
  options?: { seasonActive?: boolean; endlessMode?: boolean }
): { ok: boolean; reason?: string; nextDayPhase: DayPhaseRuntimeState } {
  const spec = DAY_LOCATIONS_BY_ID[locationId];
  if (!spec) {
    return { ok: false, reason: 'Lokasi gang tidak ditemukan.', nextDayPhase: dayPhase };
  }
  if (spec.requiresSeasonOrEndless && !options?.seasonActive && !options?.endlessMode) {
    return {
      ok: false,
      reason: 'Lapak bazar ini hanya buka pada Endless Mode atau Musim Gang.',
      nextDayPhase: dayPhase,
    };
  }
  if (spec.closedInHeavyRain && dayPhase.weather === 'HUJAN_DERAS') {
    return {
      ok: false,
      reason: `${spec.name} berteduh saat hujan deras. Pilih lokasi beratap di gang!`,
      nextDayPhase: dayPhase,
    };
  }
  const visited = dayPhase.visitedLocationIds.includes(locationId)
    ? dayPhase.visitedLocationIds
    : [...dayPhase.visitedLocationIds, locationId];
  return {
    ok: true,
    nextDayPhase: {
      ...dayPhase,
      currentLocationId: locationId,
      visitedLocationIds: visited,
    },
  };
}

export function canSpendDaySlot(dayPhase: DayPhaseRuntimeState): boolean {
  return dayPhase.slotsUsed < dayPhase.slotsMax;
}

export function consumeDaySlot(
  dayPhase: DayPhaseRuntimeState,
  entry: {
    locationId: DayLocationId;
    activity: DayActivityType;
    summary: string;
    moneyEarned?: number;
  }
): { ok: boolean; nextDayPhase: DayPhaseRuntimeState } {
  if (!canSpendDaySlot(dayPhase)) {
    return { ok: false, nextDayPhase: dayPhase };
  }
  const nextSlotsUsed = dayPhase.slotsUsed + 1;
  const completedFullFourToday =
    nextSlotsUsed === DAY_PHASE_BALANCE.baseSlots &&
    dayPhase.slotsUsed < DAY_PHASE_BALANCE.baseSlots
      ? 1
      : 0;
  const capReduction = Math.max(0, entry.moneyEarned ?? 0);
  return {
    ok: true,
    nextDayPhase: {
      ...dayPhase,
      slotsUsed: nextSlotsUsed,
      fourSlotDaysCount: dayPhase.fourSlotDaysCount + completedFullFourToday,
      dayEarningsCapRemaining: Math.max(0, dayPhase.dayEarningsCapRemaining - capReduction),
      activitiesCompletedToday: [
        ...dayPhase.activitiesCompletedToday,
        {
          locationId: entry.locationId,
          activity: entry.activity,
          summary: entry.summary,
        },
      ],
      scavengedCountTotal:
        dayPhase.scavengedCountTotal + (entry.activity === 'SCAVENGE' ? 1 : 0),
      neighborHelpsTotal:
        dayPhase.neighborHelpsTotal + (entry.activity === 'HELP_NEIGHBOR' ? 1 : 0),
      deliveriesTotal:
        dayPhase.deliveriesTotal + (entry.activity === 'DELIVER_ORDER' ? 1 : 0),
      hangoutsTotal: dayPhase.hangoutsTotal + (entry.activity === 'HANGOUT' ? 1 : 0),
    },
  };
}
