import { NIGHT_GUEST_BALANCE } from '../data/balance';
import { DEVICES } from '../data/devices';
import { NIGHT_GUESTS_BY_ID, NIGHT_GUESTS_CATALOG } from '../data/nightGuests';
import { STORY_CALENDAR } from '../data/storyCalendar';
import {
  NightGuestMutatorId,
  NightGuestRuntimeState,
  NightGuestSpec,
  RepairModule,
  RepairOrder,
  WeatherType,
} from '../types/game';
import { createSeededRng } from '../utils/rng';
import { weatherSatisfiesRequirement } from './WeatherEngine';

export interface NightGuestMutatorMeta {
  id: NightGuestMutatorId;
  label: string;
  captionText: string;
  supernaturalNote: string;
  realisticNote: string;
}

export const NIGHT_GUEST_MUTATOR_CATALOG: Record<NightGuestMutatorId, NightGuestMutatorMeta> = {
  WAKTU_LAMBAT: {
    id: 'WAKTU_LAMBAT',
    label: 'Detik Mengulur',
    captionText: '[Irama kerja tenang — detik jam seakan melambat]',
    supernaturalNote: 'Ritme bengkel ikut pelan menemani cerita tengah malam.',
    realisticNote: 'Pengukuran berjalan tenang tanpa tergesa.',
  },
  GEMA: {
    id: 'GEMA',
    label: 'Gema Lorong',
    captionText: '[Gema halus terdengar tipis di ruang meja]',
    supernaturalNote: 'Pantulan sinyal lama terdengar samar setelah bunyi uji.',
    realisticNote: 'Speaker kecil memantulkan gema akustik ringan.',
  },
  KABUT: {
    id: 'KABUT',
    label: 'Kabut Tengah Malam',
    captionText: '[Embun tipis menyelimuti tepi alas kerja]',
    supernaturalNote: 'Kabut dingin membingkai sudut papan PCB (nonaktif di Kontras Tinggi).',
    realisticNote: 'Embun hujan di tepi papan kerja (nonaktif di Kontras Tinggi).',
  },
  CERMIN: {
    id: 'CERMIN',
    label: 'Cermin Terbalik',
    captionText: '[Penanda orientasi cermin menyala — ikuti panah & label utama]',
    supernaturalNote: 'Susunan tanda hias tampak memantul seperti kaset sisi terbalik.',
    realisticNote: 'Posisi penanda label dipantulkan tipis; kontrol tetap normal.',
  },
  SENYAP: {
    id: 'SENYAP',
    label: 'Sunyi Mutlak',
    captionText: '[Keheningan pukul 02:00 — petunjuk visual & teks aktif penuh]',
    supernaturalNote: 'Bengkel mendadak hening sejenak; ikuti garis & teks penuntun.',
    realisticNote: 'Mode hening; semua isyarat bunyi diubah ke indikator visual & caption.',
  },
  EMBUN_TETES: {
    id: 'EMBUN_TETES',
    label: 'Embun Menetes',
    captionText: '[Butir embun sejuk meluncur pelan di bingkai modul]',
    supernaturalNote: 'Tetes embun berbaris rapi di kaca pinggir alas solder.',
    realisticNote: 'Tetes air kondensasi di tepi kaca kerja.',
  },
  DETAK_LAMPU: {
    id: 'DETAK_LAMPU',
    label: 'Detak Lampu 02:00',
    captionText: '[Lampu meja bernapas pelan bergantian hangat dan teduh]',
    supernaturalNote: 'Pijar lampu meja berdenyut pelan seirama ketukan jam 02:00.',
    realisticNote: 'Cahaya lampu uji berdenyut tenang >2 detik (statis pada Kurangi Gerak).',
  },
  REKAMAN_USANG: {
    id: 'REKAMAN_USANG',
    label: 'Rekaman Pita Usang',
    captionText: '[Lapisan bingkai analog hangat aktif di layar kerja]',
    supernaturalNote: 'Garis halus pita kaset masa lalu menyertai perbaikan.',
    realisticNote: 'Tampilan garis bingkai analog menghiasi sudut panel uji.',
  },
  KABEL_SILANG: {
    id: 'KABEL_SILANG',
    label: 'Kabel Silang',
    captionText: '[Simpul kabel tambahan menanti dirapikan (dilewati Assist)]',
    supernaturalNote: 'Benang kabel antik tersilang sebelum komponen dibuka.',
    realisticNote: 'Rapikan 1 simpul kabel pelindung terlebih dahulu (lewati otomatis dengan Assist).',
  },
  NOCTURNE_RINGAN: {
    id: 'NOCTURNE_RINGAN',
    label: 'Nokturne Ringan',
    captionText: '[Cahaya biru malam lembut menyelimuti meja]',
    supernaturalNote: 'Aura biru tenang dari lagu penutup malam.',
    realisticNote: 'Pencahayaan biru malam teduh pada bingkai kerja.',
  },
};

export function createInitialNightGuestState(): NightGuestRuntimeState {
  return {
    guestsMetIds: [],
    guestArcStages: {},
    activeGuestIdTonight: null,
    activeGuestCueActive: false,
    lastGuestDay: 0,
    guestsServedTotal: 0,
    twistsCompletedCount: 0,
    arsipSeberangUnlocked: [],
    guestHistory: [],
  };
}

/**
 * Malam arc penuh (klimaks Hari 14, malam ganda Hari 8/12, atau malam K larut)
 * tidak boleh diganggu kedatangan Jam Hantu agar cerita 14 hari tetap murni.
 */
export function isBusyStoryArcNight(day: number): boolean {
  if (day <= NIGHT_GUEST_BALANCE.unlockAfterDay) return true;
  if (day === 14) return true;
  const entriesToday = STORY_CALENDAR.filter((e) => e.day === day);
  if (entriesToday.length >= 2) return true;
  return entriesToday.some((e) => e.customerId === 'char_k');
}

export interface NightGuestTriggerParams {
  seed: number;
  day: number;
  weather: WeatherType;
  ambienceScore: number;
  isWeekend: boolean;
  lastGuestDay: number;
  isSafeMode?: boolean;
  isBusyStoryNight?: boolean;
}

/**
 * Menentukan apakah malam ini memicu kunjungan langka Jam 02:00:
 * - Hanya setelah Hari 8 (`day > 8`)
 * - Suasana toko minimal Hangat (`>= 50`)
 * - Cuaca hujan aktif (`DRIZZLE | HEAVY_RAIN | THUNDERSTORM`)
 * - Bukan Malam Minggu dan bukan malam arc penuh
 * - Jeda 10–14 malam sejak kunjungan terakhir
 */
export function shouldTriggerNightGuestTonight(params: NightGuestTriggerParams): boolean {
  if (params.isSafeMode) return false;
  if (params.day <= NIGHT_GUEST_BALANCE.unlockAfterDay) return false;
  if (params.ambienceScore < NIGHT_GUEST_BALANCE.minAmbienceScore) return false;
  if (!weatherSatisfiesRequirement(params.weather, 'DRIZZLE')) return false;
  if (params.isWeekend) return false;
  if (params.isBusyStoryNight ?? isBusyStoryArcNight(params.day)) return false;

  const minWait = NIGHT_GUEST_BALANCE.intervalMinNights;
  const maxWait = NIGHT_GUEST_BALANCE.intervalMaxNights;

  if (params.lastGuestDay > 0) {
    const daysSince = params.day - params.lastGuestDay;
    if (daysSince < minWait) {
      return false;
    }
    if (daysSince >= maxWait) {
      return true;
    }
    const rng = createSeededRng(params.seed + params.day * 2411 + params.lastGuestDay * 67);
    const rainBoost = params.weather === 'DRIZZLE' ? 0 : 0.25;
    const progress = (daysSince - minWait) / Math.max(1, maxWait - minWait);
    const chance = Math.min(1, 0.28 + progress * 0.6 + rainBoost);
    return rng() < chance;
  }

  // Kunjungan perdana: mulai berpeluang di Hari 10/11 (saat bukan arc penuh) dan pasti masuk sekitar Hari 15–16
  const daysPastUnlock = params.day - NIGHT_GUEST_BALANCE.unlockAfterDay;
  if (daysPastUnlock >= 7) {
    return true;
  }
  const rng = createSeededRng(params.seed + params.day * 1933 + 17);
  const rainBonus = params.weather === 'DRIZZLE' ? 0 : 0.25;
  return rng() < 0.22 + daysPastUnlock * 0.08 + rainBonus;
}

export interface PickNightGuestParams {
  seed: number;
  day: number;
  guestsMetIds: readonly string[];
  guestArcStages: Record<string, 0 | 1 | 2>;
  previousGuestId?: string | null;
}

/**
 * Memilih tokoh Jam Hantu deterministik per seed:
 * 1. Utamakan tokoh yang belum pernah ditemui (`guestsMetIds`)
 * 2. Berikutnya tokoh yang belum menuntaskan Babak 2 (`stage < 2`)
 * 3. Tidak pernah mengulang tokoh yang persis sama dua kali berturut-turut
 */
export function pickEligibleNightGuest(params: PickNightGuestParams): NightGuestSpec {
  const metSet = new Set(params.guestsMetIds);
  const excludePrev = (list: readonly NightGuestSpec[]) =>
    params.previousGuestId && list.length > 1
      ? list.filter((g) => g.id !== params.previousGuestId)
      : list;

  const unseen = excludePrev(NIGHT_GUESTS_CATALOG.filter((g) => !metSet.has(g.id)));
  const unfinishedAct2 = excludePrev(
    NIGHT_GUESTS_CATALOG.filter((g) => (params.guestArcStages[g.id] ?? 0) < 2)
  );
  const fallbackPool = excludePrev(NIGHT_GUESTS_CATALOG);

  const pool =
    unseen.length > 0 ? unseen : unfinishedAct2.length > 0 ? unfinishedAct2 : fallbackPool;

  const rng = createSeededRng(params.seed + params.day * 3191 + params.guestsMetIds.length * 41);
  const idx = Math.floor(rng() * pool.length) % pool.length;
  return pool[idx] ?? NIGHT_GUESTS_CATALOG[0];
}

export interface NightGuestDisplayCopy {
  name: string;
  role: string;
  mutatorName: string;
  mutatorDesc: string;
  greeting: string;
  act1Text: string;
  act2Text: string;
  closing: string;
}

export function getNightGuestDisplayCopy(
  spec: NightGuestSpec,
  noSupernatural: boolean
): NightGuestDisplayCopy {
  if (noSupernatural) {
    return {
      name: spec.realisticName,
      role: spec.realisticRole,
      mutatorName: spec.mutatorName,
      mutatorDesc: spec.mutatorDescRealistic,
      greeting: spec.greetingRealistic,
      act1Text: spec.act1TextRealistic,
      act2Text: spec.act2TextRealistic,
      closing: spec.closingRealistic,
    };
  }
  return {
    name: spec.supernaturalName,
    role: spec.supernaturalRole,
    mutatorName: spec.mutatorName,
    mutatorDesc: spec.mutatorDescSupernatural,
    greeting: spec.greetingSupernatural,
    act1Text: spec.act1TextSupernatural,
    act2Text: spec.act2TextSupernatural,
    closing: spec.closingSupernatural,
  };
}

export function getNightGuestById(id: string | null | undefined): NightGuestSpec | null {
  if (!id) return null;
  return NIGHT_GUESTS_BY_ID[id] ?? null;
}

export function getNextNightGuestActStage(currentStage: 0 | 1 | 2 | undefined): 1 | 2 {
  return (currentStage ?? 0) === 0 ? 1 : 2;
}

/**
 * Membangun order perbaikan untuk tamu Jam 02:00 dengan device valid dan mutator lembut.
 */
export function buildNightGuestOrder(params: {
  spec: NightGuestSpec;
  day: number;
  seed: number;
  noSupernatural: boolean;
}): RepairOrder {
  const device = DEVICES[params.spec.deviceId] ?? DEVICES.radio_saku;
  const copy = getNightGuestDisplayCopy(params.spec, params.noSupernatural);

  const modules: RepairModule[] = device.modules.map((mod, idx) => ({
    id: `${mod.id}_ng_${params.day}_${idx}`,
    label: mod.label,
    type: mod.type,
    mutator: undefined,
    nightGuestMutator: idx === 0 ? params.spec.mutatorId : undefined,
    moduleSeed: params.seed + params.day * 503 + idx * 71,
    position: { ...mod.position },
    requiredPart: mod.requiredPart,
    difficulty: mod.difficulty,
    isDiagnosed: false,
    isCompleted: false,
    accuracyScore: 0,
  }));

  return {
    orderId: `ord_ng_${params.day}_${params.spec.id}`,
    customerId: params.spec.id,
    customerName: copy.name,
    deviceId: device.id,
    deviceName: device.name,
    tier: device.tier,
    basePay: device.basePay,
    dueDay: params.day + 1,
    screwsTotal: device.screwsTotal,
    screwsRemoved: 0,
    dustLevel: Math.min(70, device.initialDust),
    overheatCount: 0,
    modules,
    status: 'PENDING',
    symptomText: copy.greeting,
    estimatedParts: [...device.estimatedParts],
    partsUsed: [],
    isDiscounted: false,
    isCarryOver: false,
    powerTested: false,
    nightGuestId: params.spec.id,
    nightGuestMutator: params.spec.mutatorId,
  };
}
