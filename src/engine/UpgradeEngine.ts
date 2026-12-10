import {
  DECOR_BALANCE,
  DIFFICULTY_PRESETS,
  FOCUS_BALANCE,
  HIGH_POWER_CONFIG,
  PERK_EFFECTS,
  STORY_BALANCE,
  UPGRADE_EFFECTS,
} from '../data/balance';
import { DifficultyPreset, MiniGameType, PerkRanks, UpgradeId } from '../types/game';
import { TECHNIQUES_BY_ID } from '../data/techniques';
import { clamp } from '../utils/math';

export interface EffectiveStatsExtras {
  perks?: PerkRanks;
  difficultyPreset?: DifficultyPreset;
  decorStartingFocusBonus?: number;
  decorPatienceBonus?: number;
  equippedTechniques?: Partial<Record<MiniGameType, string>>;
}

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
  tinSaveChance: number;
  falseReadingMultiplier: number;
  showRoutingObstacleHints: boolean;
  oscToleranceMultiplier: number;
  symptomDetailRank: number;
  coffeeRestoreMultiplier: number;
  negotiationDiscountReduction: number;
  secretMemoryChance: number;
  decorStartingFocusBonus: number;
  commissionExtraClarifications: number;
  commissionJelasBonus: number;
  rustScrubRadiusMultiplier: number;
  coilWindingToleranceBonus: number;
}

/**
 * Satu sumber kebenaran untuk seluruh efek upgrade + buff kopi + Spesialisasi + Dekorasi (fungsi murni).
 */
export function getEffectiveStats(
  ownedUpgrades: readonly string[],
  coffeeBuffDaysRemaining = 0,
  extras?: EffectiveStatsExtras
): EffectiveStats {
  const owned = new Set(ownedUpgrades);
  const has = (id: UpgradeId) => owned.has(id);
  const perks = extras?.perks ?? {};
  const rank = (id: keyof PerkRanks) => Math.max(0, perks[id] ?? 0);
  const preset = DIFFICULTY_PRESETS[extras?.difficultyPreset ?? 'NORMAL'];

  const lofiFactor = has('pemutar_lofi')
    ? UPGRADE_EFFECTS.lofiFocusDecayMultiplier
    : 1;
  const coffeeBuffFactor =
    coffeeBuffDaysRemaining > 0 ? STORY_BALANCE.sariCoffeeFocusMultiplier : 1;

  const decorPatienceBonus = clamp(
    extras?.decorPatienceBonus ?? 0,
    0,
    DECOR_BALANCE.maxPatienceBonus
  );
  const decorStartingFocusBonus = clamp(
    extras?.decorStartingFocusBonus ?? 0,
    0,
    DECOR_BALANCE.maxStartingFocusBonus
  );

  const solderTech = extras?.equippedTechniques?.SOLDERING
    ? TECHNIQUES_BY_ID[extras.equippedTechniques.SOLDERING]
    : undefined;
  const oscTech = extras?.equippedTechniques?.OSCILLOSCOPE
    ? TECHNIQUES_BY_ID[extras.equippedTechniques.OSCILLOSCOPE]
    : undefined;

  const baseSolderGold =
    (1 +
      (has('solder_digital') ? UPGRADE_EFFECTS.solderDigitalGoldBonus : 0) +
      rank('tangan_dingin') * PERK_EFFECTS.solderGoldZonePerRank) *
    preset.goldZoneMultiplier *
    (solderTech?.modifiers.goldZoneWidthScale ?? 1);

  const basePatience =
    (has('kucing_baut') ? UPGRADE_EFFECTS.catPatienceMultiplier : 1) +
    rank('obrolan_hangat') * PERK_EFFECTS.patiencePerRank +
    decorPatienceBonus;

  const oscMult =
    (1 + rank('gelombang_jinak') * PERK_EFFECTS.oscTolerancePerRank) *
    (oscTech?.modifiers.goldZoneWidthScale ?? 1) *
    (1 + (oscTech?.modifiers.assistToleranceBonus ?? 0));

  return {
    solderGoldZoneMultiplier: Math.round(baseSolderGold * 1000) / 1000,
    screwSpeedMultiplier:
      (has('obeng_elektrik') ? UPGRADE_EFFECTS.electricScrewdriverSpeed : 1) +
      rank('obeng_sakti') * PERK_EFFECTS.screwSpeedPerRank,
    autoDiagnoseCount: has('kaca_pembesar')
      ? UPGRADE_EFFECTS.ledMagnifierAutoDiagnose
      : 0,
    brushCleanMultiplier:
      (has('blower_kompresor') ? UPGRADE_EFFECTS.blowerRadiusMultiplier : 1) +
      rank('kuas_lembut') * PERK_EFFECTS.brushRadiusPerRank,
    customerPatienceMultiplier: Math.round(basePatience * 1000) / 1000,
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
    tinSaveChance: Math.round(rank('hemat_timah') * PERK_EFFECTS.tinSaveChancePerRank * 1000) / 1000,
    falseReadingMultiplier: Math.max(
      0.15,
      Math.round(
        (1 - rank('telinga_multimeter') * PERK_EFFECTS.falseReadingReductionPerRank) * 1000
      ) / 1000
    ),
    showRoutingObstacleHints: rank('mata_elang') >= 2,
    oscToleranceMultiplier: Math.round(oscMult * 1000) / 1000,
    symptomDetailRank: rank('pembaca_gejala'),
    coffeeRestoreMultiplier:
      Math.round((1 + rank('seduhan_cermat') * PERK_EFFECTS.coffeeRestorePerRank) * 1000) /
      1000,
    negotiationDiscountReduction: rank('tawar_menawar') * 0.02,
    secretMemoryChance:
      Math.round(
        (PERK_EFFECTS.baseSecretMemoryChance +
          rank('kenangan_tajam') * PERK_EFFECTS.secretMemoryChancePerRank) *
          1000
      ) / 1000,
    decorStartingFocusBonus,
    commissionExtraClarifications: rank('obrolan_hangat') > 0 ? 1 : 0,
    commissionJelasBonus: rank('gelombang_jinak') * 3,
    rustScrubRadiusMultiplier: Math.round((1 + rank('kuas_lembut') * 0.1) * 100) / 100,
    coilWindingToleranceBonus: Math.round(rank('tangan_dingin') * 0.035 * 1000) / 1000,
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
