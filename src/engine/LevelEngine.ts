import { CHALLENGE_BALANCE, XP_LEVEL_BALANCE } from '../data/balance';
import { PERKS_BY_ID } from '../data/perks';
import { PerkId, PerkRanks, QualityTier, Tier } from '../types/game';
import { clamp } from '../utils/math';

export interface XpGainInput {
  tier: Tier;
  resultTier: QualityTier;
  challengeCompleted?: boolean;
  challengeXpBonus?: number;
  xpMultiplier?: number;
}

export function calculateRepairXp(input: XpGainInput): number {
  const baseXp = XP_LEVEL_BALANCE.baseXpByTier[input.tier] ?? 10;
  const mult = XP_LEVEL_BALANCE.qualityMultipliers[input.resultTier] ?? 0;
  const challengeXp =
    input.resultTier !== 'BOTCHED' && input.challengeCompleted
      ? (input.challengeXpBonus ?? CHALLENGE_BALANCE.xpBonus)
      : 0;
  const totalMult = Math.max(0.25, input.xpMultiplier ?? 1);
  return Math.max(0, Math.round((baseXp * mult + challengeXp) * totalMult));
}

export function getLevelFromXp(xp: number): number {
  const safeXp = Math.max(0, Math.floor(xp));
  const thresholds = XP_LEVEL_BALANCE.xpThresholds;
  let level = 1;
  for (let i = 0; i < thresholds.length; i++) {
    if (safeXp >= thresholds[i]) {
      level = i + 1;
    }
  }
  return clamp(level, 1, XP_LEVEL_BALANCE.maxLevel);
}

export function getXpProgressInLevel(xp: number): {
  level: number;
  currentLevelFloorXp: number;
  nextLevelXp: number | null;
  xpIntoLevel: number;
  xpNeededForNext: number;
  progressRatio: number;
} {
  const safeXp = Math.max(0, Math.floor(xp));
  const level = getLevelFromXp(safeXp);
  const thresholds = XP_LEVEL_BALANCE.xpThresholds;
  const floorXp = thresholds[level - 1] ?? 0;

  if (level >= XP_LEVEL_BALANCE.maxLevel) {
    return {
      level,
      currentLevelFloorXp: floorXp,
      nextLevelXp: null,
      xpIntoLevel: safeXp - floorXp,
      xpNeededForNext: 0,
      progressRatio: 1,
    };
  }

  const nextXp = thresholds[level] ?? floorXp + 100;
  const span = Math.max(1, nextXp - floorXp);
  const into = clamp(safeXp - floorXp, 0, span);

  return {
    level,
    currentLevelFloorXp: floorXp,
    nextLevelXp: nextXp,
    xpIntoLevel: into,
    xpNeededForNext: Math.max(0, nextXp - safeXp),
    progressRatio: into / span,
  };
}

export function countSpentSkillPoints(perks: PerkRanks): number {
  let sum = 0;
  for (const val of Object.values(perks)) {
    if (typeof val === 'number' && val > 0) {
      sum += val;
    }
  }
  return sum;
}

export function applyXpAward(
  currentXp: number,
  currentLevel: number,
  currentSkillPoints: number,
  gainedXp: number
): {
  nextXp: number;
  nextLevel: number;
  nextSkillPoints: number;
  leveledUpBy: number;
} {
  const nextXp = Math.max(0, Math.floor(currentXp) + Math.max(0, Math.floor(gainedXp)));
  const computedLevel = getLevelFromXp(nextXp);
  const nextLevel = Math.max(clamp(currentLevel, 1, XP_LEVEL_BALANCE.maxLevel), computedLevel);
  const leveledUpBy = Math.max(0, nextLevel - currentLevel);

  return {
    nextXp,
    nextLevel,
    nextSkillPoints: currentSkillPoints + leveledUpBy,
    leveledUpBy,
  };
}

export function upgradePerkRank(
  perks: PerkRanks,
  skillPoints: number,
  perkId: PerkId
): {
  ok: boolean;
  nextPerks: PerkRanks;
  nextSkillPoints: number;
  newRank: number;
  error?: string;
} {
  const blueprint = PERKS_BY_ID[perkId];
  if (!blueprint) {
    return { ok: false, nextPerks: perks, nextSkillPoints: skillPoints, newRank: 0, error: 'Spesialisasi tidak ditemukan.' };
  }
  if (skillPoints <= 0) {
    return {
      ok: false,
      nextPerks: perks,
      nextSkillPoints: skillPoints,
      newRank: perks[perkId] ?? 0,
      error: 'Poin Keahlian belum mencukupi.',
    };
  }

  const currentRank = perks[perkId] ?? 0;
  if (currentRank >= blueprint.maxRank) {
    return {
      ok: false,
      nextPerks: perks,
      nextSkillPoints: skillPoints,
      newRank: currentRank,
      error: 'Rank sudah maksimal.',
    };
  }

  const newRank = currentRank + 1;
  return {
    ok: true,
    nextPerks: {
      ...perks,
      [perkId]: newRank,
    },
    nextSkillPoints: skillPoints - 1,
    newRank,
  };
}

export function respecAllPerks(
  perks: PerkRanks,
  skillPoints: number
): {
  nextPerks: PerkRanks;
  nextSkillPoints: number;
  refundedPoints: number;
} {
  const refundedPoints = countSpentSkillPoints(perks);
  return {
    nextPerks: {},
    nextSkillPoints: skillPoints + refundedPoints,
    refundedPoints,
  };
}
