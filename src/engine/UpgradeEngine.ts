import {
  FOCUS_BALANCE,
  HIGH_POWER_CONFIG,
  STORY_BALANCE,
  UPGRADE_EFFECTS,
} from '../data/balance';
import { UpgradeId } from '../types/game';
import { clamp } from '../utils/math';

export interface EffectiveStats {
  solderGoldZoneMultiplier: number;
  screwSpeedMultiplier: number;
  autoDiagnoseCount: number;
  brushCleanMultiplier: number;
  customerPatienceMultiplier: number;
  focusDecayMultiplier: number;
  electricityDiscount: number;
  hasPowerSavingLamp: boolean;
  hasCatBaut: boolean;
  hasLofiPlayer: boolean;
  freeCoffeesPerNight: number;
  usesHighPowerUpgrade: boolean;
}

/**
 * Satu sumber kebenaran untuk seluruh efek upgrade + buff kopi (fungsi murni).
 */
export function getEffectiveStats(
  ownedUpgrades: readonly string[],
  coffeeBuffDaysRemaining = 0
): EffectiveStats {
  const owned = new Set(ownedUpgrades);
  const has = (id: UpgradeId) => owned.has(id);
  const lofiFactor = has('pemutar_lofi')
    ? UPGRADE_EFFECTS.lofiFocusDecayMultiplier
    : 1;
  const coffeeBuffFactor =
    coffeeBuffDaysRemaining > 0 ? STORY_BALANCE.sariCoffeeFocusMultiplier : 1;

  return {
    solderGoldZoneMultiplier:
      1 + (has('solder_digital') ? UPGRADE_EFFECTS.solderDigitalGoldBonus : 0),
    screwSpeedMultiplier: has('obeng_elektrik')
      ? UPGRADE_EFFECTS.electricScrewdriverSpeed
      : 1,
    autoDiagnoseCount: has('kaca_pembesar')
      ? UPGRADE_EFFECTS.ledMagnifierAutoDiagnose
      : 0,
    brushCleanMultiplier: has('blower_kompresor')
      ? UPGRADE_EFFECTS.blowerRadiusMultiplier
      : 1,
    customerPatienceMultiplier: has('kucing_baut')
      ? UPGRADE_EFFECTS.catPatienceMultiplier
      : 1,
    focusDecayMultiplier: Math.round(lofiFactor * coffeeBuffFactor * 1000) / 1000,
    electricityDiscount: has('lampu_amber')
      ? UPGRADE_EFFECTS.amberLampElectricitySavings
      : 0,
    hasPowerSavingLamp: has('lampu_amber'),
    hasCatBaut: has('kucing_baut'),
    hasLofiPlayer: has('pemutar_lofi'),
    freeCoffeesPerNight: has('mesin_kopi')
      ? UPGRADE_EFFECTS.tubrukFreeCoffeesPerNight
      : 0,
    usesHighPowerUpgrade: HIGH_POWER_CONFIG.highPowerUpgrades.some((id) =>
      owned.has(id)
    ),
  };
}

export function getSolderJitterAmplitude(
  focus: number,
  zenMode: boolean
): number {
  if (zenMode) return 0;
  const f = clamp(focus, FOCUS_BALANCE.minFocus, FOCUS_BALANCE.maxFocus);
  if (f >= FOCUS_BALANCE.jitterThreshold) return 0;
  const ratio =
    (FOCUS_BALANCE.jitterThreshold - f) / FOCUS_BALANCE.jitterThreshold;
  return Math.round(ratio * FOCUS_BALANCE.maxJitterPx * 100) / 100;
}

export function getSolderFocusGoldZoneBonus(
  focus: number,
  zenMode: boolean
): number {
  if (zenMode) return 0;
  return focus >= FOCUS_BALANCE.highFocusThreshold
    ? FOCUS_BALANCE.highFocusGoldZoneBonus
    : 0;
}
