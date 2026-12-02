import {
  COMPONENT_PACK_SIZE,
  COMPONENT_PRICES,
  DIFFICULTY_PRESETS,
  ECONOMY_BALANCE,
  NG_PLUS_BALANCE,
  OVERHEAT_PENALTY,
  PART_QUALITY_SCORES,
  QUALITY_RESULTS,
  QUALITY_THRESHOLDS,
  QUALITY_WEIGHTS,
  WEATHER_BALANCE,
} from '../data/balance';
import {
  ComponentKey,
  CustomerState,
  DailyStats,
  DifficultyPreset,
  QualityTier,
  RepairOrder,
} from '../types/game';
import { clamp, lerp } from '../utils/math';
import { evaluateOrderChallenge } from './ChallengeEngine';
import { getFlowTipMultiplierBonus } from './FlowEngine';
import { getCustomerTraitModifiers } from './LoyaltyEngine';
import { getEffectiveStats } from './UpgradeEngine';

export interface QualityCalculationInput {
  cleanliness: number; // 0..100 (100 - dustLevel)
  moduleAccuracies: number[]; // masing-masing 0..100
  partQualities: number[]; // masing-masing 0..100
  overheatCount: number;
}

export interface RepairPayoutResult {
  qualityScore: number;
  resultTier: QualityTier;
  cleanlinessScore: number;
  accuracyScore: number;
  componentScore: number;
  overheatPenalty: number;
  usedPartsValue: number;
  serviceFee: number;
  serviceAndPartsBill: number;
  collectedServicePay: number;
  tip: number;
  challengeBonus: number;
  challengeCompleted: boolean;
  penaltyRefund: number;
  netDelta: number;
  reputationDelta: number;
}

export interface PayoutCalculationOptions {
  flowLevel?: number;
  zenMode?: boolean;
  extraTipMultiplier?: number;
  servicePayMultiplierDelta?: number;
  difficultyPreset?: DifficultyPreset;
  completedAtRealMs?: number;
  applyCustomerTraits?: boolean;
}

export function getUnitComponentValue(partKey: ComponentKey): number {
  const packPrice = COMPONENT_PRICES[partKey] ?? 0;
  const packSize = COMPONENT_PACK_SIZE[partKey] ?? 1;
  return packPrice / Math.max(1, packSize);
}

export function calculateUsedPartsValue(partsUsed: readonly ComponentKey[]): number {
  let total = 0;
  for (const part of partsUsed) {
    total += getUnitComponentValue(part);
  }
  return Math.round(total);
}

export function calculateQualityScore(input: QualityCalculationInput): number {
  const cleanliness = clamp(input.cleanliness, 0, 100);

  const accuracy =
    input.moduleAccuracies.length > 0
      ? clamp(
          input.moduleAccuracies.reduce((sum, val) => sum + clamp(val, 0, 100), 0) /
            input.moduleAccuracies.length,
          0,
          100
        )
      : 100;

  const partQuality =
    input.partQualities.length > 0
      ? clamp(
          input.partQualities.reduce((sum, val) => sum + clamp(val, 0, 100), 0) /
            input.partQualities.length,
          0,
          100
        )
      : PART_QUALITY_SCORES.original;

  const overheatPenalty = Math.min(
    OVERHEAT_PENALTY.maxPenalty,
    Math.max(0, input.overheatCount) * OVERHEAT_PENALTY.perIncident
  );

  const rawQ =
    QUALITY_WEIGHTS.cleanliness * cleanliness +
    QUALITY_WEIGHTS.accuracy * accuracy +
    QUALITY_WEIGHTS.component * partQuality -
    overheatPenalty;

  return clamp(Math.round(rawQ * 100) / 100, 0, 100);
}

export function classifyQualityTier(qualityScore: number): QualityTier {
  if (qualityScore >= QUALITY_THRESHOLDS.MASTERWORK) return 'MASTERWORK';
  if (qualityScore >= QUALITY_THRESHOLDS.FUNCTIONAL) return 'FUNCTIONAL';
  if (qualityScore >= QUALITY_THRESHOLDS.SHODDY) return 'SHODDY';
  return 'BOTCHED';
}

export function calculateRepairPayout(
  order: RepairOrder,
  tipRngUnit = 0.5,
  options?: PayoutCalculationOptions
): RepairPayoutResult {
  const cleanlinessScore = clamp(100 - order.dustLevel, 0, 100);
  const moduleAccuracies = order.modules.map((m) => m.accuracyScore);
  const partQualities = order.modules
    .filter((m) => m.partQuality !== undefined)
    .map((m) => m.partQuality as number);

  const overheatPenalty = Math.min(
    OVERHEAT_PENALTY.maxPenalty,
    Math.max(0, order.overheatCount) * OVERHEAT_PENALTY.perIncident
  );

  const qualityScore = calculateQualityScore({
    cleanliness: cleanlinessScore,
    moduleAccuracies,
    partQualities,
    overheatCount: order.overheatCount,
  });

  const accuracyScore =
    moduleAccuracies.length > 0
      ? Math.round(
          (moduleAccuracies.reduce((a, b) => a + b, 0) / moduleAccuracies.length) * 100
        ) / 100
      : 100;

  const componentScore =
    partQualities.length > 0
      ? Math.round(
          (partQualities.reduce((a, b) => a + b, 0) / partQualities.length) * 100
        ) / 100
      : PART_QUALITY_SCORES.original;

  const resultTier = classifyQualityTier(qualityScore);
  const tierConfig = QUALITY_RESULTS[resultTier];

  const discountRate =
    order.discountRate ??
    (order.isDiscounted ? ECONOMY_BALANCE.negotiationDiscountRate : 0);
  const stormMultiplier =
    order.isStormPayBonus && order.tier >= 2
      ? 1 + WEATHER_BALANCE.thunderstormTier23PayBonus
      : 1;
  const cardPayMultiplier = Math.max(
    0.5,
    1 + (options?.servicePayMultiplierDelta ?? 0)
  );
  const rawBasePay = Math.round(order.basePay * stormMultiplier * cardPayMultiplier);
  const basePay =
    discountRate > 0
      ? Math.round(rawBasePay * (1 - discountRate))
      : rawBasePay;

  const usedPartsValue = calculateUsedPartsValue(order.partsUsed);
  const serviceAndPartsBill = Math.round(
    basePay + usedPartsValue * ECONOMY_BALANCE.partsMarkupMultiplier
  );

  const collectedServicePay = Math.round(serviceAndPartsBill * tierConfig.payMultiplier);

  const baseTipRate =
    tierConfig.tipMax > 0
      ? lerp(tierConfig.tipMin, tierConfig.tipMax, clamp(tipRngUnit, 0, 1))
      : 0;
  const flowBonus = getFlowTipMultiplierBonus(
    options?.flowLevel ?? 0,
    Boolean(options?.zenMode)
  );
  const presetTipMultiplier =
    DIFFICULTY_PRESETS[options?.difficultyPreset ?? 'NORMAL'].tipMultiplier;
  const traitTipMultiplier = options?.applyCustomerTraits
    ? getCustomerTraitModifiers(order.customerId, order, resultTier).extraTipMultiplier
    : 0;
  const extraTipMultiplier = (options?.extraTipMultiplier ?? 0) + traitTipMultiplier;
  const effectiveTipRate =
    baseTipRate > 0
      ? Math.max(0, baseTipRate * presetTipMultiplier + flowBonus + extraTipMultiplier)
      : 0;
  const tip = Math.round(serviceAndPartsBill * effectiveTipRate);

  const challengeEval = evaluateOrderChallenge(
    order,
    serviceAndPartsBill,
    options?.completedAtRealMs
  );
  const challengeBonus =
    resultTier !== 'BOTCHED' && challengeEval.completed ? challengeEval.bonusMoney : 0;

  const penaltyRefund =
    resultTier === 'BOTCHED'
      ? Math.round(usedPartsValue * ECONOMY_BALANCE.botchedRefundRate)
      : 0;

  const netDelta = collectedServicePay + tip + challengeBonus - penaltyRefund;

  return {
    qualityScore,
    resultTier,
    cleanlinessScore,
    accuracyScore,
    componentScore,
    overheatPenalty,
    usedPartsValue,
    serviceFee: basePay,
    serviceAndPartsBill,
    collectedServicePay,
    tip,
    challengeBonus,
    challengeCompleted: resultTier !== 'BOTCHED' && challengeEval.completed,
    penaltyRefund,
    netDelta,
    reputationDelta: tierConfig.reputationDelta,
  };
}

export function calculateDailyElectricity(
  ownedUpgrades: readonly string[] = [],
  highPowerUsedToday = false
): number {
  const stats = getEffectiveStats(ownedUpgrades);
  const usesHighPower = highPowerUsedToday || stats.usesHighPowerUpgrade;
  const base =
    usesHighPower && !stats.hasPowerSavingLamp
      ? ECONOMY_BALANCE.dailyElectricityHighPower
      : ECONOMY_BALANCE.dailyElectricityBase;
  return Math.max(0, base - stats.electricityDiscount);
}

export function calculateDailyNetProfit(stats: DailyStats): number {
  return stats.revenue + stats.tips - stats.expenses - stats.electricityCost;
}

export function calculateRentDue(
  day: number,
  debt: number,
  endlessMode: boolean,
  difficultyPreset: DifficultyPreset = 'NORMAL',
  ngPlusCount = 0
): number {
  const presetMult = DIFFICULTY_PRESETS[difficultyPreset]?.rentMultiplier ?? 1;
  const ngMult = Math.pow(1 + NG_PLUS_BALANCE.rentMultiplierPerCycle, Math.max(0, ngPlusCount));

  if (!endlessMode) {
    if (day === 7) return Math.round(ECONOMY_BALANCE.rentDay7 * presetMult * ngMult);
    if (day === 14) {
      return Math.round(ECONOMY_BALANCE.rentDay14 * presetMult * ngMult) + Math.max(0, debt);
    }
    return 0;
  }

  if (day > 14 && day % 7 === 0) {
    const endlessWeeks = Math.max(1, Math.floor((day - 14) / 7));
    const base = Math.round(
      ECONOMY_BALANCE.rentDay14 *
        presetMult *
        ngMult *
        Math.pow(1 + ECONOMY_BALANCE.endlessWeeklyRentIncreaseRate, endlessWeeks)
    );
    return base + Math.max(0, debt);
  }

  return 0;
}

export function calculateLandlordLoanDebt(shortfall: number): number {
  if (shortfall <= 0) return 0;
  return Math.round(shortfall * (1 + ECONOMY_BALANCE.rentLoanInterestRate));
}

export function findAdvanceHelpCandidate(
  customers: Record<string, CustomerState>,
  advanceHelpUsed: boolean
): CustomerState | null {
  if (advanceHelpUsed) return null;
  const eligible = Object.values(customers)
    .filter(
      (c) => c.isMainCast && c.affinity >= ECONOMY_BALANCE.advanceHelpMinAffinity
    )
    .sort((a, b) => b.affinity - a.affinity);
  return eligible[0] ?? null;
}
