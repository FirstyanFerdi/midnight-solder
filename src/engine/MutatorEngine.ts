import { MUTATOR_BALANCE } from '../data/balance';
import { DifficultyPreset, ModuleMutatorId, RepairOrder, Tier } from '../types/game';
import { createSeededRng } from '../utils/rng';

export interface MutatorDefinition {
  id: ModuleMutatorId;
  name: string;
  description: string;
  tipBonusRate: number;
  xpBonus: number;
}

export const MUTATOR_CATALOG: Record<ModuleMutatorId, MutatorDefinition> = {
  REMANG: {
    id: 'REMANG',
    name: 'Lampu Meja Redup',
    description: 'Cahaya hanya mengikuti sorotan kursor (mati otomatis di Aksesibilitas / Zen).',
    tipBonusRate: MUTATOR_BALANCE.tipBonusRate,
    xpBonus: MUTATOR_BALANCE.xpBonus,
  },
  MEJA_GOYANG: {
    id: 'MEJA_GOYANG',
    name: 'Meja Bergetar',
    description: 'Kereta malam lewat memicu getaran halus sesekali di matras kerja.',
    tipBonusRate: MUTATOR_BALANCE.tipBonusRate,
    xpBonus: MUTATOR_BALANCE.xpBonus,
  },
  TANGAN_LICIN: {
    id: 'TANGAN_LICIN',
    name: 'Tangan Licin',
    description: 'Gerakan solder memanas sedikit lebih cepat—butuh ketenangan ekstra.',
    tipBonusRate: MUTATOR_BALANCE.tipBonusRate,
    xpBonus: MUTATOR_BALANCE.xpBonus,
  },
  KABEL_KUSUT: {
    id: 'KABEL_KUSUT',
    name: 'Kabel Kusut',
    description: 'Rapikan 1 simpul kabel pelindung sejenak sebelum memulai modul.',
    tipBonusRate: MUTATOR_BALANCE.tipBonusRate,
    xpBonus: MUTATOR_BALANCE.xpBonus,
  },
  BURU_BURU: {
    id: 'BURU_BURU',
    name: 'Pesanan Cepat',
    description: 'Selesai di bawah 30 detik memberi +15% tip ekstra (0 penalti bila lebih lama).',
    tipBonusRate: MUTATOR_BALANCE.speedBonusTipRate,
    xpBonus: MUTATOR_BALANCE.xpBonus,
  },
  KOPI_TUMPAH: {
    id: 'KOPI_TUMPAH',
    name: 'Noda Kopi Lengket',
    description: 'Sisa tumpahan kopi di sudut alas; hindari area noda di tepi modul.',
    tipBonusRate: MUTATOR_BALANCE.tipBonusRate,
    xpBonus: MUTATOR_BALANCE.xpBonus,
  },
};

export const ALL_MUTATOR_IDS = Object.keys(MUTATOR_CATALOG) as ModuleMutatorId[];

export function rollOrderMutator(input: {
  seed: number;
  day: number;
  orderNumber: number;
  tier: Tier;
  mutatorsEnabled: boolean;
  zenMode: boolean;
  assistMode: boolean;
  difficultyPreset: DifficultyPreset;
}): ModuleMutatorId | undefined {
  if (
    !input.mutatorsEnabled ||
    input.zenMode ||
    input.assistMode ||
    input.difficultyPreset === 'SANTAI' ||
    input.tier < MUTATOR_BALANCE.minDeviceTier
  ) {
    return undefined;
  }

  const rng = createSeededRng(
    input.seed + input.day * 3571 + input.orderNumber * 97
  );
  if (rng() >= MUTATOR_BALANCE.triggerChance) {
    return undefined;
  }

  const idx = Math.floor(rng() * ALL_MUTATOR_IDS.length);
  return ALL_MUTATOR_IDS[idx];
}

export function evaluateMutatorRewardBonus(
  order: Pick<RepairOrder, 'mutator' | 'startedAtRealMs' | 'modules'>,
  baseBill: number,
  completedAtMs?: number
): { tipBonus: number; xpBonus: number } {
  if (!order.mutator) return { tipBonus: 0, xpBonus: 0 };
  const def = MUTATOR_CATALOG[order.mutator];
  if (!def) return { tipBonus: 0, xpBonus: 0 };

  if (order.mutator === 'BURU_BURU') {
    const elapsedSec =
      order.startedAtRealMs !== undefined && completedAtMs !== undefined
        ? (completedAtMs - order.startedAtRealMs) / 1000
        : 999;
    if (elapsedSec <= MUTATOR_BALANCE.speedBonusSeconds) {
      return {
        tipBonus: Math.round(baseBill * MUTATOR_BALANCE.speedBonusTipRate),
        xpBonus: def.xpBonus,
      };
    }
    return {
      tipBonus: Math.round(baseBill * 0.04),
      xpBonus: Math.floor(def.xpBonus / 2),
    };
  }

  return {
    tipBonus: Math.round(baseBill * def.tipBonusRate),
    xpBonus: def.xpBonus,
  };
}
