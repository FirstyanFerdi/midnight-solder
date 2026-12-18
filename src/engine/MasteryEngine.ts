import {
  GAS_TERUS_BALANCE,
  MASTERY_BALANCE,
  MOMENTUM_BALANCE,
  PRACTICE_BALANCE,
} from '../data/balance';
import {
  getSecretVariantForModule,
  PRIMARY_TWELVE_MODULES,
  TECHNIQUES_BY_ID,
} from '../data/techniques';
import {
  getLegacyTechniqueById,
} from '../data/workshopStyles';
import {
  isLegacyTechniqueUnlocked,
} from './WorkshopStyleEngine';
import {
  HeirloomProgressState,
  MiniGameResult,
  MiniGameType,
  WorkbenchTool,
} from '../types/game';
import { clamp } from '../utils/math';
import { createSeededRng } from '../utils/rng';

export interface MasteryStatEntry {
  completions: number;
  masterworks: number;
  flawlessCount: number;
  bestAccuracy: number;
  recentAccuracies?: number[];
}

export interface ToolSkinMeta {
  id: string;
  tool: WorkbenchTool;
  name: string;
  accentHex: string;
  requirementText: string;
  requiredModules: readonly MiniGameType[];
  minTotalStars: number;
}

export const TOOL_SKIN_CATALOG: readonly ToolSkinMeta[] = [
  {
    id: 'skin_solder_brass',
    tool: 'SOLDER',
    name: 'Solder Kuningan Klasik',
    accentHex: '#FFE099',
    requirementText: 'Kumpulkan 3 bintang dari Solder Presisi & Reflow.',
    requiredModules: ['SOLDERING', 'REFLOW'],
    minTotalStars: 3,
  },
  {
    id: 'skin_multi_phosphor',
    tool: 'MULTIMETER',
    name: 'Multimeter Fosfor CRT',
    accentHex: '#4EF0D0',
    requirementText: 'Kumpulkan 5 bintang dari Probe, Pita Warna, Tuner, Buang Muatan, atau Osiloskop.',
    requiredModules: ['PROBE_HUNT', 'COLOR_CODE', 'TUNER_DIAL', 'DISCHARGE', 'OSCILLOSCOPE'],
    minTotalStars: 5,
  },
  {
    id: 'skin_cable_amber',
    tool: 'CABLE',
    name: 'Kabel Kepang Amber',
    accentHex: '#F5A623',
    requirementText: 'Kumpulkan 3 bintang dari Routing PCB & Alur Arus.',
    requiredModules: ['CIRCUIT_ROUTE', 'FLOW_TILES'],
    minTotalStars: 3,
  },
  {
    id: 'skin_screw_chrome',
    tool: 'SCREWDRIVER',
    name: 'Obeng Baja Krom',
    accentHex: '#E2E8F5',
    requirementText: 'Kumpulkan 3 bintang dari Sabuk Karet & Roda Gigi.',
    requiredModules: ['BELT_PULLEY', 'GEAR_MESH'],
    minTotalStars: 3,
  },
];

export const TECHNICIAN_TIPS: Record<
  MiniGameType,
  { title: string; dryTip: string }
> = {
  SOLDERING: {
    title: 'Solder Presisi',
    dryTip: 'Solder bagus mengkilap seperti kerupuk kena minyak. Kalau kusam kelabu, itu sambungan dingin yang bakal dicuekin arus.',
  },
  COMPONENT_SWAP: {
    title: 'Tukar Komponen',
    dryTip: 'Kapasitor yang dipasang terbalik itu mirip teh dikasih garam: masih muat di gelas, tapi meledak pelan-pelan.',
  },
  CIRCUIT_ROUTE: {
    title: 'Routing Jalur PCB',
    dryTip: 'Jalur terpendek memang menghemat kabel tembaga, kecuali jika memotong di atas area gosong—itu namanya cari masalah.',
  },
  OSCILLOSCOPE: {
    title: 'Kalibrasi Osiloskop',
    dryTip: 'Kalau dua gelombang akhirnya menyatu dan statis mendadak senyap, jangan kaget—alat itu cuma akhirnya sepakat.',
  },
  PROBE_HUNT: {
    title: 'Cari Titik Mati',
    dryTip: 'Angka 0 di multimeter itu berkah. Angka 3 berarti tetanggamu padat; tandai dulu sebelum jari ikut kejut listrik.',
  },
  COLOR_CODE: {
    title: 'Baca Pita Warna',
    dryTip: 'Cokelat-Hitam-Merah bukan rasa es krim, tapi 1 kΩ. Untung ada label angkanya untuk malam yang terlalu remang.',
  },
  FLOW_TILES: {
    title: 'Alur Arus',
    dryTip: 'Arus listrik itu jujur tapi kikuk: ia akan terus mengalir kemana pun ubin mengarahkannya—termasuk petak merah.',
  },
  BELT_PULLEY: {
    title: 'Sabuk Karet',
    dryTip: 'Karet terlalu kendur suaranya seperti penyanyi ngantuk; terlalu kencang malah memutus sabuk tepat di depan wajahmu.',
  },
  GEAR_MESH: {
    title: 'Roda Gigi',
    dryTip: 'Setiap roda gigi berlawanan arah dengan tetangganya. Kalau ragu arah putaran output, hitung jumlah rodanya.',
  },
  TUBE_WARMUP: {
    title: 'Pemanasan Tabung',
    dryTip: 'Tabung kaca tua butuh disapa pelan-pelan. Kalau kau hajar 100%, ia langsung ngambek dan minta didinginkan.',
  },
  DISCHARGE: {
    title: 'Buang Muatan',
    dryTip: 'Kapasitor TV CRT bisa menyimpan kenangan tegangan tinggi berminggu-minggu. Kosongkan ke GND sebelum menyentuhnya.',
  },
  TUNER_DIAL: {
    title: 'Cari Stasiun',
    dryTip: 'Jika siaran terdengar seperti promosi panci anti konslet di tengah badai, itu stasiun pengecoh. Geser pelan lagi.',
  },
  REFLOW: {
    title: 'Kurva Panas Reflow',
    dryTip: 'Heat gun bukan hair dryer. Panaskan mengikuti kurva supaya bola timah BGA meleleh bersama tanpa memanggang chip.',
  },
  TWEEZER_SALVAGE: {
    title: 'Pilihan Pinset Loak',
    dryTip: 'Jangan memungut serpihan hangus pakai pinset; cari komponen berkilau sebelum waktumu habis.',
  },
  LENS_WIPE: {
    title: 'Pembersihan Lensa Optik',
    dryTip: 'Lensa berjamur tidak bisa dibersihkan pakai ujung baju kemeja. Putar kain lembut dari tengah ke pinggir.',
  },
  RUST_SCRUB: {
    title: 'Gosok Karat Logam',
    dryTip: 'Menekan sekuat tenaga memang terlihat heroik, tapi yang bersih malah tergores. Ikuti arah serat pelan-pelan.',
  },
  COIL_WINDING: {
    title: 'Gulung Kumparan Tembaga',
    dryTip: 'Kawat kumparan yang bertumpuk mirip kabel headset di saku celana: rapi di mata tidak, di arus juga ngambek.',
  },
  BREW: {
    title: 'Ritual Seduh Bengkel',
    dryTip: 'Air yang terlalu mendidih cuma membakar aroma kopi. Jaga ketel tenang agar Fokus dan pelanggan ikut santai.',
  },
  SCAVENGE: {
    title: 'Cari di Tumpukan (Pemindai)',
    dryTip: 'Di tumpukan rongsok gang, bunyi bip paling tinggi bukan selalu resistor langka—kadang sekrup bekas, tapi tetap lumayan buat stok.',
  },
};

export function computeModuleMasteryStars(stat?: MasteryStatEntry): 0 | 1 | 2 | 3 {
  if (!stat) return 0;
  const [s1, s2, s3] = MASTERY_BALANCE.starThresholds;
  if (
    stat.completions >= s3 &&
    stat.flawlessCount >= MASTERY_BALANCE.minFlawlessForStar3
  ) {
    return 3;
  }
  if (
    stat.completions >= s2 &&
    stat.bestAccuracy >= MASTERY_BALANCE.minAccuracyForStar2
  ) {
    return 2;
  }
  if (stat.completions >= s1) {
    return 1;
  }
  return 0;
}

export function computeAllMasteryStars(
  statsMap: Record<string, MasteryStatEntry>
): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [k, st] of Object.entries(statsMap)) {
    const stars = computeModuleMasteryStars(st);
    if (stars > 0) out[k] = stars;
  }
  return out;
}

export function evaluateUnlockedToolSkins(
  masteryStars: Record<string, number>
): Record<string, string> {
  const unlocked: Record<string, string> = {};
  for (const skin of TOOL_SKIN_CATALOG) {
    const starSum = skin.requiredModules.reduce(
      (sum, mType) => sum + (masteryStars[mType] ?? 0),
      0
    );
    if (starSum >= skin.minTotalStars) {
      unlocked[skin.tool] = skin.id;
    }
  }
  return unlocked;
}

export function isModuleUnlockedInPractice(
  type: MiniGameType,
  modulesSeen: readonly string[]
): boolean {
  return modulesSeen.includes(type);
}

export function computePracticeXpAward(
  result: Pick<MiniGameResult, 'accuracy' | 'skipped'>,
  prevDate: string,
  prevEarnedToday: number,
  todayDateKey: string
): { xpGain: number; nextEarnedToday: number; nextDateKey: string } {
  const sameDay = prevDate === todayDateKey;
  const baseEarned = sameDay ? prevEarnedToday : 0;

  if (result.skipped || result.accuracy < PRACTICE_BALANCE.minAccuracyForXp) {
    return { xpGain: 0, nextEarnedToday: baseEarned, nextDateKey: todayDateKey };
  }

  const remaining = Math.max(0, PRACTICE_BALANCE.dailyXpCap - baseEarned);
  const xpGain = Math.min(remaining, PRACTICE_BALANCE.xpPerSession);
  return {
    xpGain,
    nextEarnedToday: baseEarned + xpGain,
    nextDateKey: todayDateKey,
  };
}

// ============================================================
// Fase 10 (M5): Peringkat Penguasaan 1-5, Teknik, Momentum,
// Gas Terus, Varian Rahasia & Sorotan Harian
// ============================================================

export const MASTERY_RANK_XP_THRESHOLDS = [0, 60, 160, 320, 560] as const;

export function computeModuleMasteryRank(xp = 0): 1 | 2 | 3 | 4 | 5 {
  const safe = Math.max(0, Math.floor(xp));
  let rank: 1 | 2 | 3 | 4 | 5 = 1;
  for (let i = 0; i < MASTERY_RANK_XP_THRESHOLDS.length; i++) {
    if (safe >= MASTERY_RANK_XP_THRESHOLDS[i]) {
      rank = clamp(i + 1, 1, 5) as 1 | 2 | 3 | 4 | 5;
    }
  }
  return rank;
}

export function getModuleMasteryXpProgress(xp = 0): {
  rank: 1 | 2 | 3 | 4 | 5;
  currentFloor: number;
  nextThreshold: number | null;
  progressRatio: number;
} {
  const safe = Math.max(0, Math.floor(xp));
  const rank = computeModuleMasteryRank(safe);
  const thresholds: readonly number[] = MASTERY_RANK_XP_THRESHOLDS;
  const floor = thresholds[rank - 1] ?? 0;
  if (rank >= 5) {
    return { rank, currentFloor: floor, nextThreshold: null, progressRatio: 1 };
  }
  const next = thresholds[rank] ?? floor + 200;
  const span = Math.max(1, next - floor);
  return {
    rank,
    currentFloor: floor,
    nextThreshold: next,
    progressRatio: clamp((safe - floor) / span, 0, 1),
  };
}

export function computeModuleMasteryXpGain(
  result: Pick<MiniGameResult, 'accuracy' | 'flawless' | 'skipped'>,
  isSpotlight: boolean,
  techniqueXpMultiplier = 1
): number {
  if (result.skipped) return 4;
  const base = 10 + Math.round(clamp(result.accuracy, 0, 100) * 0.14);
  const flawlessBonus = result.flawless ? 6 : 0;
  const spotlightMult = isSpotlight ? 1.25 : 1;
  return Math.max(2, Math.round((base + flawlessBonus) * spotlightMult * techniqueXpMultiplier));
}

export function getUnlockedTechniqueSlotsForModule(
  masteryRank: number,
  ladderRankBonusSlots = 0
): number {
  let baseSlots = 1;
  if (masteryRank >= 3) baseSlots += 1;
  if (masteryRank >= 5) baseSlots += 1;
  return baseSlots + Math.max(0, ladderRankBonusSlots);
}

export function isTechniqueUnlockedForModule(
  techniqueId: string,
  moduleType: MiniGameType,
  masteryXp: number,
  heirlooms?: Record<string, HeirloomProgressState>
): boolean {
  const legacy = getLegacyTechniqueById(techniqueId);
  if (legacy) {
    return (
      legacy.moduleType === moduleType && isLegacyTechniqueUnlocked(techniqueId, heirlooms)
    );
  }
  const tech = TECHNIQUES_BY_ID[techniqueId];
  if (!tech || tech.moduleType !== moduleType) return false;
  return computeModuleMasteryRank(masteryXp) >= tech.requiredRank;
}

export function evaluateSecretVariantUnlock(
  moduleType: MiniGameType,
  masteryXp: number,
  flawlessCount: number,
  existingUnlocked: readonly string[]
): string | null {
  const sec = getSecretVariantForModule(moduleType);
  if (!sec) return null;
  if (existingUnlocked.includes(sec.variantId)) return null;
  const rank = computeModuleMasteryRank(masteryXp);
  if (rank >= sec.minMasteryRank && flawlessCount >= sec.minFlawlessCount) {
    return sec.variantId;
  }
  return null;
}

export interface DailySpotlightInfo {
  dateKey: string;
  moduleType: MiniGameType;
  xpBonusRate: number;
  label: string;
}

export function getDailySpotlightModule(dateKey: string): DailySpotlightInfo {
  let h = 2166136261;
  for (let i = 0; i < dateKey.length; i++) {
    h ^= dateKey.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  const rng = createSeededRng(Math.abs(h) + 19);
  const idx = Math.floor(rng() * PRIMARY_TWELVE_MODULES.length);
  const moduleType = PRIMARY_TWELVE_MODULES[idx] ?? 'SOLDERING';
  return {
    dateKey,
    moduleType,
    xpBonusRate: 0.25,
    label: `Sorotan Harian: ${TECHNICIAN_TIPS[moduleType]?.title ?? moduleType} (+25% XP)`,
  };
}

export function getMomentumMultiplier(streak: number): number {
  const safe = Math.max(0, Math.floor(streak));
  return clamp(
    Math.round((1 + safe * MOMENTUM_BALANCE.stepGain) * 100) / 100,
    1,
    MOMENTUM_BALANCE.maxMultiplier
  );
}

export function evaluateMomentumStep(
  currentStreak: number,
  accuracy: number,
  zenMode: boolean
): { nextStreak: number; xpMultiplier: number; tipMultiplier: number } {
  const nextStreak =
    accuracy >= MOMENTUM_BALANCE.minAccuracyToBuild
      ? Math.min(3, Math.max(0, currentStreak) + 1)
      : Math.max(0, currentStreak);
  const rawMult = getMomentumMultiplier(nextStreak);
  return {
    nextStreak,
    xpMultiplier: rawMult,
    // Di Zen Mode, Momentum hanya visual untuk bayaran tanpa paksaan uang
    tipMultiplier: zenMode ? 1 : rawMult,
  };
}

export function shouldOfferGasTerus(params: {
  accuracy: number;
  usedAssist: boolean;
  skipped: boolean;
  assistMode: boolean;
  zenMode: boolean;
  gasTerusEnabled?: boolean;
  isPractice?: boolean;
}): boolean {
  if (params.isPractice) return false;
  if (params.gasTerusEnabled === false) return false;
  if (params.assistMode || params.zenMode) return false;
  if (params.usedAssist || params.skipped) return false;
  return params.accuracy >= GAS_TERUS_BALANCE.minAccuracyToOffer;
}

export function computeGasTerusOutcome(
  prevAccuracy: number,
  succeeded: boolean
): { finalAccuracy: number; bonusXp: number } {
  if (!succeeded) {
    // Kegagalan lunak: hasil kembali ke akurasi sebelumnya tanpa penalti apa pun
    return { finalAccuracy: clamp(Math.round(prevAccuracy), 0, 100), bonusXp: 0 };
  }
  return {
    finalAccuracy: clamp(
      Math.round(prevAccuracy) + GAS_TERUS_BALANCE.accuracyBonusOnSuccess,
      0,
      100
    ),
    bonusXp: GAS_TERUS_BALANCE.xpBonusOnSuccess,
  };
}
