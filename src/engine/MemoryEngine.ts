import { MEMORY_FRAGMENTS, getMemoriesForDevice } from '../data/memories';
import { MemoryFragment, MusicTrackId, QualityTier, RepairOrder } from '../types/game';
import { clamp } from '../utils/math';
import { createSeededRng } from '../utils/rng';

export interface MemoryMilestoneReward {
  milestoneCount: number;
  kind: 'TRACK' | 'DECOR';
  rewardId: string;
  label: string;
}

export const MEMORY_MILESTONE_REWARDS: readonly MemoryMilestoneReward[] = [
  {
    milestoneCount: 10,
    kind: 'TRACK',
    rewardId: 'kopi_tubruk' satisfies MusicTrackId,
    label: 'Kaset Musik: Kopi Tubruk',
  },
  {
    milestoneCount: 20,
    kind: 'DECOR',
    rewardId: 'decor_poster_hujan',
    label: 'Dekorasi: Poster Hujan Tengah Malam',
  },
  {
    milestoneCount: 30,
    kind: 'TRACK',
    rewardId: 'neon_basah' satisfies MusicTrackId,
    label: 'Kaset Musik: Neon Basah',
  },
  {
    milestoneCount: 40,
    kind: 'DECOR',
    rewardId: 'decor_akuarium_mini',
    label: 'Dekorasi: Akuarium Mini Neon',
  },
  {
    milestoneCount: 50,
    kind: 'TRACK',
    rewardId: 'jam_3_pagi' satisfies MusicTrackId,
    label: 'Kaset Musik: Jam 3 Pagi',
  },
  {
    milestoneCount: 60,
    kind: 'DECOR',
    rewardId: 'decor_lampion_gang',
    label: 'Dekorasi: Lampion Gang Hangat',
  },
];

export interface EvaluateMemoryInput {
  order: RepairOrder;
  resultTier: QualityTier;
  challengeCompleted: boolean;
  unlockedIds: readonly string[];
  secretChance: number;
  seed: number;
  day: number;
}

export interface EvaluateMemoryResult {
  newlyUnlocked: MemoryFragment[];
  nextUnlockedIds: string[];
  rewardsEarned: MemoryMilestoneReward[];
}

export function evaluateMemoryUnlocks(input: EvaluateMemoryInput): EvaluateMemoryResult {
  const existing = new Set(input.unlockedIds);
  const deviceFragments = getMemoriesForDevice(input.order.deviceId).filter((m) =>
    m.id.startsWith(`mem_${input.order.deviceId}_`)
  );
  const newlyUnlocked: MemoryFragment[] = [];

  if (input.resultTier === 'BOTCHED' || deviceFragments.length === 0) {
    return {
      newlyUnlocked: [],
      nextUnlockedIds: [...input.unlockedIds],
      rewardsEarned: [],
    };
  }

  const f1 = deviceFragments.find((m) => m.triggerType === 'NON_BOTCHED');
  if (f1 && !existing.has(f1.id)) {
    existing.add(f1.id);
    newlyUnlocked.push(f1);
  }

  const f2 = deviceFragments.find((m) => m.triggerType === 'MASTERWORK');
  if (input.resultTier === 'MASTERWORK' && f2 && !existing.has(f2.id)) {
    existing.add(f2.id);
    newlyUnlocked.push(f2);
  }

  const f3 = deviceFragments.find((m) => m.triggerType === 'SECRET');
  if (f3 && !existing.has(f3.id)) {
    const usedRarePart = input.order.modules.some((m) => m.usedPartKey === 'rarePart');
    const challengeBoost = input.challengeCompleted
      ? (input.order.challenge?.memoryChanceBonus ?? 0.15)
      : 0;
    const effectiveChance = clamp(input.secretChance + challengeBoost, 0, 1);
    const rng = createSeededRng(
      input.seed + input.day * 439 + input.order.orderId.length * 37
    );
    if (input.challengeCompleted || usedRarePart || rng() < effectiveChance) {
      existing.add(f3.id);
      newlyUnlocked.push(f3);
    }
  }

  const prevCount = input.unlockedIds.length;
  const nextUnlockedIds = [...existing];
  const nextCount = nextUnlockedIds.length;

  const rewardsEarned = MEMORY_MILESTONE_REWARDS.filter(
    (r) => prevCount < r.milestoneCount && nextCount >= r.milestoneCount
  );

  return {
    newlyUnlocked,
    nextUnlockedIds,
    rewardsEarned,
  };
}

export function getDeviceMissingMemoryCount(
  deviceId: string,
  unlockedIds: readonly string[]
): number {
  const unlockedSet = new Set(unlockedIds);
  const frags = getMemoriesForDevice(deviceId).filter((m) =>
    m.id.startsWith(`mem_${deviceId}_`)
  );
  return frags.filter((f) => !unlockedSet.has(f.id)).length;
}

export function getTotalMemoryCount(): number {
  return MEMORY_FRAGMENTS.length;
}
