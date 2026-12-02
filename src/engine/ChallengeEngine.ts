import { CHALLENGE_BALANCE, PART_QUALITY_SCORES } from '../data/balance';
import { DEVICES } from '../data/devices';
import {
  ChallengeType,
  ComponentStock,
  OrderChallenge,
  RepairOrder,
} from '../types/game';
import { clamp } from '../utils/math';
import { createSeededRng } from '../utils/rng';

export interface ChallengeBlueprint {
  id: ChallengeType;
  label: string;
  description: string;
  rewardBonusRate: number; // 0.10 .. 0.25
  xpBonus: number;
  memoryChanceBonus: number;
}

export const CHALLENGE_POOL: readonly ChallengeBlueprint[] = [
  {
    id: 'NO_OVERHEAT',
    label: 'Dingin Terkendali',
    description: 'Selesaikan tanpa sekali pun overheat pada solder.',
    rewardBonusRate: 0.15,
    xpBonus: CHALLENGE_BALANCE.xpBonus,
    memoryChanceBonus: 0.12,
  },
  {
    id: 'CLEAN_100',
    label: 'Kinclong Total',
    description: 'Bersihkan seluruh debu papan hingga 100% bersih.',
    rewardBonusRate: 0.12,
    xpBonus: CHALLENGE_BALANCE.xpBonus,
    memoryChanceBonus: 0.1,
  },
  {
    id: 'FAST_90S',
    label: 'Tangan Kilat',
    description: 'Selesaikan perbaikan dalam 90 detik nyata atau kurang.',
    rewardBonusRate: 0.2,
    xpBonus: CHALLENGE_BALANCE.xpBonus + 4,
    memoryChanceBonus: 0.14,
  },
  {
    id: 'SCRAP_ONLY',
    label: 'Sahabat Rongsokan',
    description: 'Gunakan komponen scrap untuk seluruh modul komponen/kabel.',
    rewardBonusRate: 0.22,
    xpBonus: CHALLENGE_BALANCE.xpBonus + 4,
    memoryChanceBonus: 0.18,
  },
  {
    id: 'MIN_ACC_85',
    label: 'Presisi Minimal 85%',
    description: 'Semua modul selesai dengan akurasi minimal 85.',
    rewardBonusRate: 0.18,
    xpBonus: CHALLENGE_BALANCE.xpBonus + 2,
    memoryChanceBonus: 0.14,
  },
  {
    id: 'NO_MULTIMETER',
    label: 'Mata Elang Kaca LED',
    description: 'Selesaikan tanpa memakai Multimeter manual.',
    rewardBonusRate: 0.24,
    xpBonus: CHALLENGE_BALANCE.xpBonus + 5,
    memoryChanceBonus: 0.2,
  },
  {
    id: 'TIN_SAVER_3',
    label: 'Hemat Timah',
    description: 'Gunakan maksimal 3 gulungan/titik timah solder.',
    rewardBonusRate: 0.14,
    xpBonus: CHALLENGE_BALANCE.xpBonus,
    memoryChanceBonus: 0.12,
  },
  {
    id: 'OPTIMAL_ROUTING',
    label: 'Jalur Terpendek',
    description: 'Tuntaskan semua modul jalur PCB dengan akurasi minimal 90.',
    rewardBonusRate: 0.2,
    xpBonus: CHALLENGE_BALANCE.xpBonus + 3,
    memoryChanceBonus: 0.16,
  },
  {
    id: 'ZERO_WRONG_SWAP',
    label: 'Sekali Pasang Pas',
    description: 'Pasang komponen pengganti tanpa kesalahan polaritas atau jenis.',
    rewardBonusRate: 0.16,
    xpBonus: CHALLENGE_BALANCE.xpBonus + 2,
    memoryChanceBonus: 0.14,
  },
  {
    id: 'QUICK_OSCILLOSCOPE',
    label: 'Sinyal Jernih Cepat',
    description: 'Kunci osiloskop dengan akurasi minimal 90.',
    rewardBonusRate: 0.2,
    xpBonus: CHALLENGE_BALANCE.xpBonus + 3,
    memoryChanceBonus: 0.16,
  },
  {
    id: 'SINGLE_PASS_BRUSH',
    label: 'Sapu Bersih Merata',
    description: 'Turunkan sisa debu hingga <= 5% sebelum uji nyala.',
    rewardBonusRate: 0.1,
    xpBonus: CHALLENGE_BALANCE.xpBonus,
    memoryChanceBonus: 0.1,
  },
  {
    id: 'PERFECT_POWER_TEST',
    label: 'Rapi Sebelum Sakelar',
    description: 'Uji nyala berhasil dengan 0 overheat dan debu <= 10%.',
    rewardBonusRate: 0.15,
    xpBonus: CHALLENGE_BALANCE.xpBonus,
    memoryChanceBonus: 0.12,
  },
  {
    id: 'FLAWLESS_STREAK',
    label: 'Tanpa Cacat',
    description: 'Semua modul selesai sempurna (0 kesalahan dan akurasi >= 92%).',
    rewardBonusRate: 0.24,
    xpBonus: CHALLENGE_BALANCE.xpBonus + 6,
    memoryChanceBonus: 0.2,
  },
  {
    id: 'ZERO_ASSIST',
    label: 'Mandiri Penuh',
    description: 'Tuntaskan seluruh modul tanpa menyalakan Assist ataupun Lewati.',
    rewardBonusRate: 0.16,
    xpBonus: CHALLENGE_BALANCE.xpBonus + 3,
    memoryChanceBonus: 0.14,
  },
  {
    id: 'PROBE_MASTER',
    label: 'Detektif Andal',
    description: 'Selesaikan modul pencarian/tala dengan 0 kesalahan.',
    rewardBonusRate: 0.2,
    xpBonus: CHALLENGE_BALANCE.xpBonus + 4,
    memoryChanceBonus: 0.16,
  },
];

export interface ChallengeRollInput {
  seed: number;
  day: number;
  queueId: string;
  deviceId: string;
  ownedUpgrades: readonly string[];
  inventory: ComponentStock;
  isCarryOver?: boolean;
  spawnChanceBoost?: number;
  orderModules?: readonly import('../types/game').RepairModule[];
}

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

export function getEligibleChallengesForDevice(
  deviceId: string,
  ownedUpgrades: readonly string[],
  inventory: ComponentStock,
  isCarryOver = false,
  orderModules?: readonly import('../types/game').RepairModule[]
): ChallengeBlueprint[] {
  const device = DEVICES[deviceId];
  if (!device) return [];
  const mods = orderModules && orderModules.length > 0 ? orderModules : device.modules;

  const hasSolder = mods.some((m) => m.type === 'SOLDERING' || m.type === 'REFLOW');
  const hasSwap = mods.some((m) => m.type === 'COMPONENT_SWAP');
  const hasRoute = mods.some((m) => m.type === 'CIRCUIT_ROUTE' || m.type === 'FLOW_TILES');
  const hasOsc = mods.some((m) => m.type === 'OSCILLOSCOPE' || m.type === 'TUNER_DIAL');
  const hasDetective = mods.some(
    (m) => m.type === 'PROBE_HUNT' || m.type === 'COLOR_CODE' || m.type === 'TUNER_DIAL'
  );
  const hasMagnifier = ownedUpgrades.includes('kaca_pembesar');
  const hasAnyConsumableModule = hasSwap || hasRoute;

  return CHALLENGE_POOL.filter((item) => {
    switch (item.id) {
      case 'NO_OVERHEAT':
      case 'TIN_SAVER_3':
        return hasSolder;
      case 'ZERO_WRONG_SWAP':
        return hasSwap;
      case 'OPTIMAL_ROUTING':
        return mods.some((m) => m.type === 'CIRCUIT_ROUTE');
      case 'QUICK_OSCILLOSCOPE':
        return hasOsc;
      case 'PROBE_MASTER':
        return hasDetective;
      case 'SCRAP_ONLY':
        return hasAnyConsumableModule && inventory.scrapPart >= mods.filter((m) => m.type === 'COMPONENT_SWAP' || m.type === 'CIRCUIT_ROUTE').length;
      case 'NO_MULTIMETER':
        return hasMagnifier && mods.length <= 2;
      case 'FAST_90S':
        return !isCarryOver && device.tier <= 2;
      case 'SINGLE_PASS_BRUSH':
        return device.initialDust >= 35;
      default:
        return true;
    }
  });
}

export function rollOrderChallenge(input: ChallengeRollInput): OrderChallenge | undefined {
  const combinedSeed = input.seed + input.day * 911 + hashString(`${input.queueId}:${input.deviceId}`);
  const rng = createSeededRng(combinedSeed);
  const spawnThreshold = clamp(
    CHALLENGE_BALANCE.spawnChance + (input.spawnChanceBoost ?? 0),
    0,
    0.8
  );

  if (rng() >= spawnThreshold) {
    return undefined;
  }

  const eligible = getEligibleChallengesForDevice(
    input.deviceId,
    input.ownedUpgrades,
    input.inventory,
    input.isCarryOver,
    input.orderModules
  );
  if (eligible.length === 0) return undefined;

  const picked = eligible[Math.floor(rng() * eligible.length) % eligible.length];
  return {
    id: picked.id,
    label: picked.label,
    description: picked.description,
    rewardBonusRate: picked.rewardBonusRate,
    xpBonus: picked.xpBonus,
    memoryChanceBonus: picked.memoryChanceBonus,
    status: 'ACTIVE',
  };
}

export interface ChallengeEvaluationResult {
  hasChallenge: boolean;
  completed: boolean;
  bonusMoney: number;
  xpBonus: number;
  memoryChanceBonus: number;
  elapsedSeconds: number | null;
}

export function isChallengeSatisfied(
  order: RepairOrder,
  completedAtRealMs?: number
): { satisfied: boolean; elapsedSeconds: number | null } {
  const challenge = order.challenge;
  if (!challenge) return { satisfied: false, elapsedSeconds: null };

  const elapsedSeconds =
    order.startedAtRealMs !== undefined && completedAtRealMs !== undefined
      ? Math.max(0, (completedAtRealMs - order.startedAtRealMs) / 1000)
      : null;

  if (!order.powerTested || order.modules.some((m) => !m.isCompleted)) {
    return { satisfied: false, elapsedSeconds };
  }

  switch (challenge.id) {
    case 'NO_OVERHEAT':
      return { satisfied: order.overheatCount === 0, elapsedSeconds };
    case 'CLEAN_100':
      return { satisfied: order.dustLevel <= 0, elapsedSeconds };
    case 'FAST_90S':
      return {
        satisfied:
          elapsedSeconds !== null && elapsedSeconds <= CHALLENGE_BALANCE.fastOrderSeconds,
        elapsedSeconds,
      };
    case 'SCRAP_ONLY': {
      const targetModules = order.modules.filter(
        (m) => m.type === 'COMPONENT_SWAP' || m.type === 'CIRCUIT_ROUTE'
      );
      if (targetModules.length === 0) return { satisfied: false, elapsedSeconds };
      const allScrap = targetModules.every(
        (m) =>
          m.usedPartKey === 'scrapPart' ||
          m.partQuality === PART_QUALITY_SCORES.scrap
      );
      return { satisfied: allScrap, elapsedSeconds };
    }
    case 'MIN_ACC_85':
      return {
        satisfied: order.modules.every(
          (m) => m.isCompleted && m.accuracyScore >= CHALLENGE_BALANCE.minModuleAccuracy
        ),
        elapsedSeconds,
      };
    case 'NO_MULTIMETER':
      return { satisfied: !order.usedMultimeter, elapsedSeconds };
    case 'TIN_SAVER_3':
      return {
        satisfied: (order.tinUsedCount ?? 0) <= CHALLENGE_BALANCE.maxSolderTinForSaver,
        elapsedSeconds,
      };
    case 'OPTIMAL_ROUTING': {
      const routes = order.modules.filter((m) => m.type === 'CIRCUIT_ROUTE');
      return {
        satisfied: routes.length > 0 && routes.every((m) => m.accuracyScore >= 90),
        elapsedSeconds,
      };
    }
    case 'ZERO_WRONG_SWAP':
      return { satisfied: (order.wrongSwapCount ?? 0) === 0, elapsedSeconds };
    case 'QUICK_OSCILLOSCOPE': {
      const oscs = order.modules.filter(
        (m) => m.type === 'OSCILLOSCOPE' || m.type === 'TUNER_DIAL'
      );
      return {
        satisfied: oscs.length > 0 && oscs.every((m) => m.accuracyScore >= 90),
        elapsedSeconds,
      };
    }
    case 'SINGLE_PASS_BRUSH':
      return { satisfied: order.dustLevel <= 5, elapsedSeconds };
    case 'PERFECT_POWER_TEST':
      return {
        satisfied: order.powerTested && order.overheatCount === 0 && order.dustLevel <= 10,
        elapsedSeconds,
      };
    case 'FLAWLESS_STREAK':
      return {
        satisfied: order.modules.every(
          (m) =>
            m.isCompleted &&
            !m.resultSummary?.skipped &&
            m.accuracyScore >= 92 &&
            (m.resultSummary?.mistakes ?? 0) === 0
        ),
        elapsedSeconds,
      };
    case 'ZERO_ASSIST':
      return {
        satisfied: order.modules.every(
          (m) =>
            m.isCompleted &&
            !m.resultSummary?.skipped &&
            !m.resultSummary?.usedAssist
        ),
        elapsedSeconds,
      };
    case 'PROBE_MASTER': {
      const targets = order.modules.filter(
        (m) =>
          m.type === 'PROBE_HUNT' ||
          m.type === 'COLOR_CODE' ||
          m.type === 'TUNER_DIAL'
      );
      return {
        satisfied:
          targets.length > 0 &&
          targets.every(
            (m) => m.isCompleted && (m.resultSummary?.mistakes ?? 0) === 0
          ),
        elapsedSeconds,
      };
    }
    default:
      return { satisfied: false, elapsedSeconds };
  }
}

export function evaluateOrderChallenge(
  order: RepairOrder,
  serviceAndPartsBill: number,
  completedAtRealMs?: number
): ChallengeEvaluationResult {
  if (!order.challenge) {
    return {
      hasChallenge: false,
      completed: false,
      bonusMoney: 0,
      xpBonus: 0,
      memoryChanceBonus: 0,
      elapsedSeconds: null,
    };
  }

  const { satisfied, elapsedSeconds } = isChallengeSatisfied(order, completedAtRealMs);
  if (!satisfied) {
    // Gagal tantangan = tidak ada penalti apa pun
    return {
      hasChallenge: true,
      completed: false,
      bonusMoney: 0,
      xpBonus: 0,
      memoryChanceBonus: 0,
      elapsedSeconds,
    };
  }

  const bonusMoney = Math.round(
    serviceAndPartsBill *
      clamp(
        order.challenge.rewardBonusRate,
        CHALLENGE_BALANCE.minBonusRate,
        CHALLENGE_BALANCE.maxBonusRate
      )
  );

  return {
    hasChallenge: true,
    completed: true,
    bonusMoney,
    xpBonus: order.challenge.xpBonus,
    memoryChanceBonus: order.challenge.memoryChanceBonus,
    elapsedSeconds,
  };
}
