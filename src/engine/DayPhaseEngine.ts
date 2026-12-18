import { DAY_PHASE_BALANCE } from '../data/balance';
import { COMPONENT_CATALOG, MVP_SHOP_COMPONENTS } from '../data/components';
import { DAY_EVENTS, DAY_EVENTS_BY_ID } from '../data/dayEvents';
import { DAY_LOCATIONS, DAY_LOCATIONS_BY_ID } from '../data/dayLocations';
import { getCurrentLadderRank } from './TargetEngine';
import { ScavengeVariantId } from './games/ScavengeEngine';
import {
  ComponentKey,
  DayActivityType,
  DayEventSpec,
  DayLocationId,
  DayLocationSpec,
  DayPhaseRuntimeState,
  DaySummaryLog,
  DayWeatherType,
  GangSpotId,
  MiniGameType,
  PhotoMetadata,
  RepairOrder,
  ShopThemeId,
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

export const DAY_LOCATION_TO_GANG_SPOT: Record<DayLocationId, GangSpotId> = {
  kedai_sari: 'kedai_sari',
  pos_ronda: 'pos_ronda',
  warung_rokok: 'warung_rokok',
  kios_fotokopi: 'kios_fotokopi',
  bengkel_jarot: 'bengkel_jarot',
  rumah_hendra: 'rumah_hendra',
  kos_mira: 'kos_mira',
  menara_raka: 'menara_raka',
  lapak_musiman: 'pos_ronda',
};

export const DAY_LOCATION_SCAVENGE_VARIANT: Record<DayLocationId, ScavengeVariantId> = {
  kedai_sari: 'TUMPUKAN_KARDUS',
  pos_ronda: 'TUMPUKAN_KARDUS',
  warung_rokok: 'LACI_KIOS',
  kios_fotokopi: 'LACI_KIOS',
  bengkel_jarot: 'LACI_KIOS',
  rumah_hendra: 'TUMPUKAN_KARDUS',
  kos_mira: 'TUMPUKAN_KARDUS',
  menara_raka: 'GOT_KERING',
  lapak_musiman: 'GOT_KERING',
};

export const DAY_NEIGHBOR_QUICK_TASK: Partial<
  Record<DayLocationId, { label: string; moduleType: MiniGameType }>
> = {
  pos_ronda: { label: 'Senter Ronda Kedip-Kedip', moduleType: 'PROBE_HUNT' },
  kios_fotokopi: { label: 'Panel Lampu Indikator Fotokopi', moduleType: 'COLOR_CODE' },
  kos_mira: { label: 'Kipas Meja Kamar Kos', moduleType: 'GEAR_MESH' },
};

const DAY_HANGOUT_BANK: Record<
  DayLocationId,
  { targetCustomerId?: string; focusBonus: number; quotes: string[]; rumors: string[] }
> = {
  kedai_sari: {
    targetCustomerId: 'char_sari',
    focusBonus: 5,
    quotes: [
      'Bu Sari menyodorkan segelas teh tawar hangat. "Jangan kerja terus sampai lupa makan siang."',
      'Sambil mengelap toples kerupuk, Bu Sari bilang semalam radio kedainya bunyinya jernih banget.',
    ],
    rumors: [
      'Kabar kedai: malam nanti banyak warga membawa barang kecil habis kehujanan.',
      'Bisik Bu Sari: stok baterai koin di supplier sore ini kabarnya lagi naik.',
    ],
  },
  bengkel_jarot: {
    targetCustomerId: 'char_jarot',
    focusBonus: 4,
    quotes: [
      'Bang Jarot mengacungkan solder dingin. "Siang-siang gini enak nyetel ulang meja biar malam nggak kesleo."',
      '"Kalau ada order cepat malam Minggu, kasih tahu ya—gue siap tanding sambil ngopi," seloroh Bang Jarot.',
    ],
    rumors: [
      'Tips Bang Jarot: membersihkan PCB 100% sebelum nyala bikin meter Aliran cepat naik.',
    ],
  },
  rumah_hendra: {
    targetCustomerId: 'char_hendra',
    focusBonus: 5,
    quotes: [
      'Pak Hendra menunjuk tiang antena bambu. "Siaran siang hari sepi, justru bagus buat menyimak frekuensi."',
      '"Anak muda sekarang jarang dengar radio SW. Syukurlah bengkelmu masih mau merawatnya."',
    ],
    rumors: [
      'Info Pak Hendra: gangguan atmosfer malam ini bikin tuner radio agak menggeser pelan.',
    ],
  },
  kos_mira: {
    targetCustomerId: 'char_mira',
    focusBonus: 5,
    quotes: [
      'Mira duduk di tangga kos sambil menyetem senar gitar. "Kalau kaset buatanmu sudah jadi, sini putar pas hujan."',
      'Dari balkon kos terlihat jemuran mulai buru-buru diturunkan tetangga sebelum gerimis sore.',
    ],
    rumors: [
      'Catatan Mira: malam ini mahasiswa sekitar kos banyak mengerjakan tugas sampai larut.',
    ],
  },
  menara_raka: {
    targetCustomerId: 'char_raka',
    focusBonus: 4,
    quotes: [
      'Raka menyeka embun di teropong sinyalnya. "Dari atas sini gang kalian kelihatan paling terang lampunya."',
      '"Sinyal arah selatan bersih kalau nggak tertutup awan badai. Hati-hati pas buka toko malam ini."',
    ],
    rumors: [
      'Pantauan Raka: angin selatan membawa awan tebal menuju jam sebelas malam.',
    ],
  },
  pos_ronda: {
    focusBonus: 3,
    quotes: ['Bapak ronda menaruh bidak kuda sambil berpesan agar kabel depan bengkel tak tersandung motor.'],
    rumors: ['Warga pos ronda bilang nanti malam ada mahasiswa cari charger cadangan.'],
  },
  warung_rokok: {
    focusBonus: 3,
    quotes: ['Cik Mei memberi dua permen jahe dan menanyakan apakah Baut masih suka tidur di atas trafo.'],
    rumors: ['Cik Mei mencatat harga kapasitor supplier sore ini cenderung bersahabat.'],
  },
  kios_fotokopi: {
    focusBonus: 4,
    quotes: ['Mas Jono memperlihatkan fotokopi skema radio tabung 1962 yang ujungnya sedikit gosong kopi.'],
    rumors: ['Mas Jono melihat seseorang menanyakan alamat teknisi spesialis gangguan misterius.'],
  },
  lapak_musiman: {
    focusBonus: 4,
    quotes: ['Penjaga lapak terpal menawarkan teh botol dan menunjukkan laci penuh kenop radio antik.'],
    rumors: ['Lapak musiman ramai sampai menjelang magrib sebelum terpal digulung.'],
  },
};

export function computeLocalShopPrice(
  key: ComponentKey,
  marketMultipliers: Partial<Record<ComponentKey, number>>
): number {
  const base = COMPONENT_CATALOG[key]?.price ?? 8_000;
  const mult = marketMultipliers[key] ?? 1;
  const raw = base * mult * (1 - DAY_PHASE_BALANCE.localShopDiscountRate);
  return Math.max(1_000, Math.round(raw / 500) * 500);
}

export function getDeliveryLocationForCustomer(customerId: string): DayLocationId {
  if (customerId === 'char_hendra') return 'rumah_hendra';
  if (customerId === 'char_sari') return 'kedai_sari';
  if (customerId === 'char_mira') return 'kos_mira';
  if (customerId === 'char_raka') return 'menara_raka';
  if (customerId.endsWith('2') || customerId.endsWith('4')) return 'warung_rokok';
  return 'kedai_sari';
}

export function computeDayDeliveryReward(
  order: RepairOrder,
  remainingCap: number,
  day: number,
  seed: number
): { basePay: number; tip: number; xpGain: number; isQualityGood: boolean } {
  const rng = createSeededRng(seed + day * 151 + order.orderId.length * 29);
  const rawTip =
    DAY_PHASE_BALANCE.deliveryTipMin +
    Math.round(rng() * (DAY_PHASE_BALANCE.deliveryTipMax - DAY_PHASE_BALANCE.deliveryTipMin));
  const roundedTip = Math.round(rawTip / 500) * 500;
  const tip = Math.min(remainingCap, roundedTip);
  const quality = order.finalQuality ?? 75;
  return {
    basePay: order.basePay,
    tip,
    xpGain: quality >= 85 ? 14 : 9,
    isQualityGood: quality >= 65,
  };
}

export function computeDayNeighborHelpReward(
  accuracy: number,
  remainingCap: number
): { pay: number; xpGain: number } {
  const ratio = clamp(accuracy / 100, 0.5, 1);
  const desiredPay = Math.round((DAY_PHASE_BALANCE.neighborHelpPay * ratio) / 500) * 500;
  return {
    pay: Math.min(remainingCap, desiredPay),
    xpGain: accuracy >= 88 ? 11 : 7,
  };
}

export function buildDayHangoutOutcome(
  locationId: DayLocationId,
  day: number,
  seed: number
): {
  quote: string;
  rumor: string;
  targetCustomerId?: string;
  focusBonus: number;
  warmthSpot: GangSpotId;
} {
  const entry = DAY_HANGOUT_BANK[locationId] ?? DAY_HANGOUT_BANK.kedai_sari;
  const rng = createSeededRng(seed + day * 307 + locationId.length * 17);
  const quote = entry.quotes[Math.floor(rng() * entry.quotes.length)] ?? entry.quotes[0];
  const rumor = entry.rumors[Math.floor(rng() * entry.rumors.length)] ?? entry.rumors[0];
  return {
    quote,
    rumor,
    targetCustomerId: entry.targetCustomerId,
    focusBonus: entry.focusBonus,
    warmthSpot: DAY_LOCATION_TO_GANG_SPOT[locationId],
  };
}

export function buildDayPhotoPayload(params: {
  locationId: DayLocationId;
  day: number;
  weather: DayWeatherType;
  shopTheme: ShopThemeId;
  hasCatBaut: boolean;
}): { metadata: PhotoMetadata; ariaNote: string } {
  const loc = DAY_LOCATIONS_BY_ID[params.locationId];
  const isSky =
    params.locationId === 'menara_raka' ||
    params.locationId === 'rumah_hendra' ||
    params.weather === 'CERAH';
  const mappedWeather: WeatherType =
    params.weather === 'HUJAN_DERAS' ? 'HEAVY_RAIN' : 'DRIZZLE';
  const id = `day_photo_d${params.day}_${params.locationId}_${Date.now().toString(36)}`;
  const tags = [
    'siang',
    'gang',
    params.locationId,
    isSky ? 'langit' : 'sudut',
    params.weather === 'HUJAN_DERAS' || params.weather === 'GERIMIS' ? 'hujan' : 'hangat',
  ];
  return {
    metadata: {
      id,
      createdDay: params.day,
      clockMinutes: 0,
      angle: 'COUNTER',
      filter: params.weather === 'CERAH' ? 'HANGAT' : 'FILM_BIRU',
      frame: 'STIKER_GANG',
      stickers: [isSky ? 'awan' : 'kopi'],
      caption: `${loc.name} · H${params.day}`.slice(0, 40),
      weather: mappedWeather,
      shopTheme: params.shopTheme,
      tags,
      ariaDescription: `Foto siang hari di ${loc.name} saat cuaca ${params.weather.toLowerCase()}.`,
      bautPresent: params.hasCatBaut && params.locationId === 'kedai_sari',
      storageKeyRef: id,
    },
    ariaNote: `Foto siang di ${loc.name} tersimpan ke Album Foto.`,
  };
}

/**
 * Memilih maksimal 1 kejadian siang hari per lokasi secara deterministik.
 */
export function rollDayEventForLocation(params: {
  dayPhase: DayPhaseRuntimeState;
  locationId: DayLocationId;
  seed: number;
  totalWarmth: number;
  seasonActive: boolean;
  forceRoll?: boolean;
}): DayEventSpec | null {
  if (params.dayPhase.eventsTriggeredTodayByLocation[params.locationId]) {
    return null;
  }
  const rng = createSeededRng(
    params.seed + params.dayPhase.day * 541 + params.locationId.length * 43
  );
  if (!params.forceRoll && rng() > 0.65) {
    return null;
  }

  const eligible = DAY_EVENTS.filter((ev) => {
    if (ev.locationId !== params.locationId) return false;
    if (ev.weatherFilter && !ev.weatherFilter.includes(params.dayPhase.weather)) return false;
    if (ev.minDay && params.dayPhase.day < ev.minDay) return false;
    if (ev.minWarmth && params.totalWarmth < ev.minWarmth) return false;
    if (ev.seasonOnly && !params.seasonActive) return false;
    return true;
  });
  if (eligible.length === 0) return null;

  const seenSet = new Set(params.dayPhase.dayEventsSeenHistory);
  const freshPool = eligible.filter((e) => !seenSet.has(e.id));
  const pool = freshPool.length > 0 ? freshPool : eligible;
  return pool[Math.floor(rng() * pool.length)] ?? pool[0];
}

export function getUnresolvedDayEventForLocation(
  dayPhase: DayPhaseRuntimeState,
  locationId: DayLocationId
): DayEventSpec | null {
  const token = dayPhase.eventsTriggeredTodayByLocation[locationId];
  if (!token || token.startsWith('RESOLVED:')) return null;
  return DAY_EVENTS_BY_ID[token] ?? null;
}


