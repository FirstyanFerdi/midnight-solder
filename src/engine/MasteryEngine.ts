import { MASTERY_BALANCE, PRACTICE_BALANCE } from '../data/balance';
import { MiniGameResult, MiniGameType, WorkbenchTool } from '../types/game';

export interface MasteryStatEntry {
  completions: number;
  masterworks: number;
  flawlessCount: number;
  bestAccuracy: number;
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
