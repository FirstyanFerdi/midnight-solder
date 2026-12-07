import { INTERN_BALANCE } from '../data/balance';
import { GANG_SPOTS } from '../data/neighborhood';
import { ComponentKey, GangSpotId, InternState, InternTaskId } from '../types/game';
import { clamp } from '../utils/math';
import { createSeededRng } from '../utils/rng';

export interface InternTaskDefinition {
  id: InternTaskId;
  title: string;
  shortDesc: string;
  effectSummaryByRank: Record<1 | 2 | 3, string>;
}

export const INTERN_TASKS: Record<InternTaskId, InternTaskDefinition> = {
  CLEAN_DUST: {
    id: 'CLEAN_DUST',
    title: 'Lap Debu Awal',
    shortDesc: 'Dimas menyeka debu perangkat titipan dan order baru sebelum kamu menyalakan kuas.',
    effectSummaryByRank: {
      1: '-30% debu awal semua order malam ini',
      2: '-40% debu awal semua order malam ini',
      3: '-50% debu awal semua order malam ini',
    },
  },
  SORT_JUNK: {
    id: 'SORT_JUNK',
    title: 'Sortir Komponen & Rongsok',
    shortDesc: 'Dimas memilah baki tembaga & resistor dari kardus bekas di pojok rak.',
    effectSummaryByRank: {
      1: '+1 komponen dasar terpakai aman setiap sore kerja',
      2: '+2 komponen dasar layak pakai setiap sore kerja',
      3: '+2 komponen dasar + peluang bonus kapasitor',
    },
  },
  TIDY_DRAWER: {
    id: 'TIDY_DRAWER',
    title: 'Rapikan Laci & Seduh Teh',
    shortDesc: 'Menyusun rapi obeng, pinset, dan cangkir supaya kerja malam tidak cepat lelah.',
    effectSummaryByRank: {
      1: '+5 Fokus awal shift malam',
      2: '+8 Fokus awal shift malam',
      3: '+12 Fokus awal shift malam',
    },
  },
};

export function getTotalWarmthForIntern(warmthMap: Record<GangSpotId, number>): number {
  let total = 0;
  for (const s of GANG_SPOTS) {
    total += warmthMap[s.id] ?? 0;
  }
  return total;
}

export function isInternEligible(
  level: number,
  warmthMap: Record<GangSpotId, number>
): { eligible: boolean; levelMet: boolean; warmthMet: boolean; totalWarmth: number } {
  const totalWarmth = getTotalWarmthForIntern(warmthMap);
  const levelMet = level >= INTERN_BALANCE.unlockMinLevel;
  const warmthMet = totalWarmth >= INTERN_BALANCE.unlockMinGangWarmth;
  return {
    eligible: levelMet && warmthMet,
    levelMet,
    warmthMet,
    totalWarmth,
  };
}

export function getInternRankFromXp(xp: number): 1 | 2 | 3 {
  if (xp >= INTERN_BALANCE.rankXpThresholds[2]) return 3;
  if (xp >= INTERN_BALANCE.rankXpThresholds[1]) return 2;
  return 1;
}

export function computeInternActiveBonuses(intern: InternState): {
  dustReductionRate: number;
  drawerFocusBonus: number;
} {
  if (!intern.recruited || intern.dismissed || !intern.activeTask) {
    return { dustReductionRate: 0, drawerFocusBonus: 0 };
  }
  return {
    dustReductionRate:
      intern.activeTask === 'CLEAN_DUST' ? INTERN_BALANCE.dustReductionByRank[intern.rank] : 0,
    drawerFocusBonus:
      intern.activeTask === 'TIDY_DRAWER' ? INTERN_BALANCE.drawerFocusBonusByRank[intern.rank] : 0,
  };
}

export interface InternEveningRunResult {
  nextInternState: InternState;
  wagePaid: number;
  focusBonusApplied: number;
  bonusParts: Partial<Record<ComponentKey, number>>;
  reportLine: string;
}

export function runInternEveningShift(params: {
  intern: InternState;
  day: number;
  seed: number;
  currentMoney: number;
}): InternEveningRunResult {
  const { intern, day, seed, currentMoney } = params;
  if (!intern.recruited || intern.dismissed || !intern.activeTask) {
    return {
      nextInternState: intern,
      wagePaid: 0,
      focusBonusApplied: 0,
      bonusParts: {},
      reportLine: '',
    };
  }

  // Upah sukarela sekali per hari (jika uang kas kurang, tidak bikin minus/gagal)
  const needsWage = intern.lastPaidDay < day;
  const wagePaid = needsWage && currentMoney >= INTERN_BALANCE.dailyWage ? INTERN_BALANCE.dailyWage : 0;

  const nextXp = intern.xp + (needsWage ? 1 : 0);
  const nextRank = getInternRankFromXp(nextXp);
  const nextTasks = intern.tasksCompleted + (needsWage ? 1 : 0);

  let focusBonusApplied = 0;
  const bonusParts: Partial<Record<ComponentKey, number>> = {};
  let reportLine = '';

  if (intern.activeTask === 'CLEAN_DUST') {
    const pct = Math.round(INTERN_BALANCE.dustReductionByRank[nextRank] * 100);
    reportLine = `Dimas (Rank ${nextRank}) menyeka meja & casing awal (-${pct}% debu order).`;
  } else if (intern.activeTask === 'TIDY_DRAWER') {
    focusBonusApplied = INTERN_BALANCE.drawerFocusBonusByRank[nextRank];
    reportLine = `Dimas (Rank ${nextRank}) merapikan laci & menyeduh teh sore (+${focusBonusApplied} Fokus awal).`;
  } else if (intern.activeTask === 'SORT_JUNK') {
    const rng = createSeededRng(seed + day * 613 + nextTasks * 17);
    const pool: ComponentKey[] = ['resistor', 'copperWire', 'batteryBelt'];
    const p1 = pool[Math.floor(rng() * pool.length)] ?? 'resistor';
    bonusParts[p1] = 1;
    if (nextRank >= 2) {
      const p2 = nextRank === 3 && rng() < 0.45 ? 'capacitor' : 'copperWire';
      bonusParts[p2] = (bonusParts[p2] ?? 0) + 1;
    }
    reportLine =
      nextRank >= 2
        ? `Dimas (Rank ${nextRank}) menyortir baki rongsok — menyelamatkan komponen siap pakai!`
        : `Dimas (Rank 1) menyortir kotak mur — dapat 1 komponen siap pakai.`;
  }

  return {
    nextInternState: {
      ...intern,
      rank: nextRank,
      xp: nextXp,
      lastPaidDay: Math.max(intern.lastPaidDay, day),
      tasksCompleted: nextTasks,
      lastReportText: reportLine,
    },
    wagePaid,
    focusBonusApplied: clamp(focusBonusApplied, 0, 15),
    bonusParts,
    reportLine,
  };
}

export function pickNextDimasArcNode(intern: InternState): string | null {
  if (!intern.recruited || intern.dismissed) return null;
  if (intern.arcStage < 1 && intern.tasksCompleted >= 1) return 'dimas_arc_1';
  if (intern.arcStage < 2 && intern.tasksCompleted >= 4) return 'dimas_arc_2';
  if (intern.arcStage < 3 && intern.tasksCompleted >= 8) return 'dimas_arc_3';
  return null;
}
