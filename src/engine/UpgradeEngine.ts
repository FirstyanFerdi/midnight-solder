import {
  DECOR_BALANCE,
  DIFFICULTY_PRESETS,
  FOCUS_BALANCE,
  HIGH_POWER_CONFIG,
  LAYOUT_BALANCE,
  NIGHT_CLASS_BALANCE,
  PERK_EFFECTS,
  RESEARCH_BALANCE,
  STORY_BALANCE,
  UPGRADE_EFFECTS,
} from '../data/balance';
import {
  DifficultyPreset,
  MiniGameType,
  PerkRanks,
  ToolLoadoutConfig,
  UpgradeId,
  WeatherType,
  WorkbenchTool,
  WorkshopStyleId,
} from '../types/game';
import { TECHNIQUES_BY_ID } from '../data/techniques';
import { getLegacyTechniqueById } from '../data/workshopStyles';
import { aggregateResearchEffects } from './ResearchEngine';
import { computeWorkshopStyleAndLoadoutModifiers } from './WorkshopStyleEngine';
import { clamp } from '../utils/math';

export interface EffectiveStatsExtras {
  perks?: PerkRanks;
  difficultyPreset?: DifficultyPreset;
  decorStartingFocusBonus?: number;
  decorPatienceBonus?: number;
  equippedTechniques?: Partial<Record<MiniGameType, string>>;
  workshopStyle?: WorkshopStyleId | null;
  level?: number;
  toolLoadouts?: Partial<Record<WorkbenchTool, ToolLoadoutConfig>>;
  jarotTrialTipActive?: boolean;
  brewFocusDecayScale?: number;
  brewPatienceBonus?: number;
  layoutFocusBonus?: number;
  layoutPatienceBonus?: number;
  layoutFocusRecoveryBonus?: number;
  layoutPartSpeedBonus?: number;
  layoutRainPatienceBonus?: number;
  weather?: WeatherType;
  researchUnlockedNodeIds?: readonly string[];
  classPatienceBonus?: number;
  classXpBonusRate?: number;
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
  layoutFocusBonus: number;
  layoutPatienceBonus: number;
  layoutFocusRecoveryBonus: number;
  layoutPartSpeedBonus: number;
  commissionExtraClarifications: number;
  commissionJelasBonus: number;
  rustScrubRadiusMultiplier: number;
  coilWindingToleranceBonus: number;
  styleTipBonusRate: number;
  craftSellBonusMultiplier: number;
  commissionPayBonusMultiplier: number;
  heirloomStageBonus: number;
  styleXpBonusMultiplier: number;
  solderSpeedMultiplier: number;
  styleStartingFocusBonus: number;
  scavengePrecisionBonus: number;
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
  const layoutFocusBonus = clamp(extras?.layoutFocusBonus ?? 0, 0, 10);
  const layoutPatienceBonus = clamp(
    extras?.layoutPatienceBonus ?? 0,
    0,
    DECOR_BALANCE.maxPatienceBonus
  );
  const layoutFocusRecoveryBonus = clamp(
    extras?.layoutFocusRecoveryBonus ?? 0,
    0,
    LAYOUT_BALANCE.synergyCaps.focusRecovery
  );
  const layoutPartSpeedBonus = clamp(
    extras?.layoutPartSpeedBonus ?? 0,
    0,
    LAYOUT_BALANCE.synergyCaps.partSpeed
  );
  const isRainWeather =
    extras?.weather === 'DRIZZLE' ||
    extras?.weather === 'HEAVY_RAIN' ||
    extras?.weather === 'THUNDERSTORM';
  const layoutRainPatience = isRainWeather
    ? clamp(
        extras?.layoutRainPatienceBonus ?? 0,
        0,
        LAYOUT_BALANCE.synergyCaps.rainPatience
      )
    : 0;

  const styleMods = computeWorkshopStyleAndLoadoutModifiers({
    workshopStyle: extras?.workshopStyle,
    level: extras?.level,
    toolLoadouts: extras?.toolLoadouts,
  });
  const resFx = aggregateResearchEffects(extras?.researchUnlockedNodeIds ?? []);

  const solderTech = extras?.equippedTechniques?.SOLDERING
    ? TECHNIQUES_BY_ID[extras.equippedTechniques.SOLDERING] ??
      getLegacyTechniqueById(extras.equippedTechniques.SOLDERING)
    : undefined;
  const oscTech = extras?.equippedTechniques?.OSCILLOSCOPE
    ? TECHNIQUES_BY_ID[extras.equippedTechniques.OSCILLOSCOPE] ??
      getLegacyTechniqueById(extras.equippedTechniques.OSCILLOSCOPE)
    : undefined;
  const jarotTip = extras?.jarotTrialTipActive === true;

  const baseSolderGold =
    (1 +
      (has('solder_digital') ? UPGRADE_EFFECTS.solderDigitalGoldBonus : 0) +
      rank('tangan_dingin') * PERK_EFFECTS.solderGoldZonePerRank +
      styleMods.solderGoldZoneDelta +
      clamp(resFx.solderGoldZoneDelta, 0, RESEARCH_BALANCE.maxStatContributionCap) +
      (jarotTip ? 0.04 : 0)) *
    preset.goldZoneMultiplier *
    (solderTech?.modifiers.goldZoneWidthScale ?? 1);

  const basePatience =
    (has('kucing_baut') ? UPGRADE_EFFECTS.catPatienceMultiplier : 1) +
    rank('obrolan_hangat') * PERK_EFFECTS.patiencePerRank +
    decorPatienceBonus +
    layoutPatienceBonus +
    layoutRainPatience +
    styleMods.patienceDelta +
    clamp(resFx.patienceDelta, 0, RESEARCH_BALANCE.maxStatContributionCap) +
    clamp(extras?.classPatienceBonus ?? 0, 0, NIGHT_CLASS_BALANCE.maxPassiveBonusCap) +
    (extras?.brewPatienceBonus ?? 0);

  const oscMult =
    (1 +
      rank('gelombang_jinak') * PERK_EFFECTS.oscTolerancePerRank +
      styleMods.oscToleranceDelta +
      clamp(resFx.oscToleranceDelta, 0, RESEARCH_BALANCE.maxStatContributionCap) +
      (jarotTip ? 0.05 : 0)) *
    (oscTech?.modifiers.goldZoneWidthScale ?? 1) *
    (1 + (oscTech?.modifiers.assistToleranceBonus ?? 0));

  return {
    solderGoldZoneMultiplier: Math.round(baseSolderGold * 1000) / 1000,
    screwSpeedMultiplier: Math.max(
      0.5,
      Math.round(
        ((has('obeng_elektrik') ? UPGRADE_EFFECTS.electricScrewdriverSpeed : 1) +
          rank('obeng_sakti') * PERK_EFFECTS.screwSpeedPerRank +
          layoutPartSpeedBonus * 0.5 +
          styleMods.screwSpeedDelta +
          clamp(resFx.screwSpeedDelta, 0, RESEARCH_BALANCE.maxStatContributionCap) +
          (jarotTip ? 0.06 : 0)) *
          1000
      ) / 1000
    ),
    autoDiagnoseCount: has('kaca_pembesar')
      ? UPGRADE_EFFECTS.ledMagnifierAutoDiagnose
      : 0,
    brushCleanMultiplier: Math.max(
      0.5,
      Math.round(
        ((has('blower_kompresor') ? UPGRADE_EFFECTS.blowerRadiusMultiplier : 1) +
          rank('kuas_lembut') * PERK_EFFECTS.brushRadiusPerRank +
          styleMods.brushCleanDelta +
          clamp(resFx.brushCleanDelta, 0, RESEARCH_BALANCE.maxStatContributionCap)) *
          1000
      ) / 1000
    ),
    customerPatienceMultiplier: Math.max(0.5, Math.round(basePatience * 1000) / 1000),
    focusDecayMultiplier: Math.max(
      0.25,
      Math.round(
        lofiFactor *
          coffeeBuffFactor *
          (1 - layoutFocusRecoveryBonus * 0.4) *
          (1 - clamp(resFx.focusDecayReduction, 0, RESEARCH_BALANCE.maxStatContributionCap)) *
          (1 + styleMods.focusDecayDelta) *
          (extras?.brewFocusDecayScale ?? 1) *
          1000
      ) / 1000
    ),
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
    tinSaveChance: Math.max(
      0,
      Math.round(
        (rank('hemat_timah') * PERK_EFFECTS.tinSaveChancePerRank +
          styleMods.tinSaveDelta +
          clamp(resFx.tinSaveDelta, 0, RESEARCH_BALANCE.maxStatContributionCap)) *
          1000
      ) / 1000
    ),
    falseReadingMultiplier: Math.max(
      0.15,
      Math.round(
        (1 -
          rank('telinga_multimeter') * PERK_EFFECTS.falseReadingReductionPerRank -
          clamp(resFx.falseReadingReduction, 0, RESEARCH_BALANCE.maxStatContributionCap) +
          styleMods.falseReadingMultiplierDelta) *
          1000
      ) / 1000
    ),
    showRoutingObstacleHints: rank('mata_elang') >= 2,
    oscToleranceMultiplier: Math.round(oscMult * 1000) / 1000,
    symptomDetailRank: rank('pembaca_gejala') + styleMods.symptomDetailBonus + resFx.symptomDetailDelta,
    coffeeRestoreMultiplier:
      Math.round(
        (1 +
          rank('seduhan_cermat') * PERK_EFFECTS.coffeeRestorePerRank +
          layoutFocusRecoveryBonus) *
          1000
      ) / 1000,
    negotiationDiscountReduction: rank('tawar_menawar') * 0.02,
    secretMemoryChance:
      Math.round(
        (PERK_EFFECTS.baseSecretMemoryChance +
          rank('kenangan_tajam') * PERK_EFFECTS.secretMemoryChancePerRank +
          styleMods.secretMemoryChanceDelta +
          clamp(resFx.secretMemoryChanceDelta, 0, RESEARCH_BALANCE.maxStatContributionCap * 0.6)) *
          1000
      ) / 1000,
    decorStartingFocusBonus: decorStartingFocusBonus + styleMods.startingFocusDelta,
    layoutFocusBonus,
    layoutPatienceBonus,
    layoutFocusRecoveryBonus,
    layoutPartSpeedBonus,
    commissionExtraClarifications: rank('obrolan_hangat') > 0 ? 1 : 0,
    commissionJelasBonus:
      rank('gelombang_jinak') * 3 + styleMods.commissionJelasBonus + resFx.commissionJelasBonus,
    rustScrubRadiusMultiplier:
      Math.round(
        (1 +
          rank('kuas_lembut') * 0.1 +
          styleMods.rustScrubRadiusDelta +
          clamp(resFx.rustScrubRadiusDelta, 0, RESEARCH_BALANCE.maxStatContributionCap)) *
          100
      ) / 100,
    coilWindingToleranceBonus:
      Math.round(
        (rank('tangan_dingin') * 0.035 +
          clamp(resFx.coilWindingToleranceDelta, 0, RESEARCH_BALANCE.maxStatContributionCap * 0.5)) *
          1000
      ) / 1000,
    styleTipBonusRate: styleMods.tipBonusRate,
    craftSellBonusMultiplier:
      Math.round(
        (1 +
          styleMods.craftSellBonusRate +
          clamp(resFx.craftSellBonusDelta, 0, RESEARCH_BALANCE.maxStatContributionCap)) *
          1000
      ) / 1000,
    commissionPayBonusMultiplier:
      Math.round(
        (1 +
          styleMods.commissionBonusRate +
          clamp(resFx.commissionBonusDelta, 0, RESEARCH_BALANCE.maxStatContributionCap)) *
          1000
      ) / 1000,
    heirloomStageBonus: styleMods.heirloomStageBonus,
    styleXpBonusMultiplier:
      Math.round(
        (1 +
          styleMods.xpBonusRate +
          clamp(extras?.classXpBonusRate ?? 0, 0, NIGHT_CLASS_BALANCE.maxPassiveBonusCap) +
          (jarotTip ? 0.05 : 0)) *
          1000
      ) / 1000,
    solderSpeedMultiplier: Math.max(
      0.7,
      Math.round(
        (1 +
          styleMods.solderSpeedScaleDelta +
          clamp(resFx.solderSpeedDelta, 0, RESEARCH_BALANCE.maxStatContributionCap)) *
          1000
      ) / 1000
    ),
    styleStartingFocusBonus: styleMods.startingFocusDelta,
    scavengePrecisionBonus: Math.min(
      0.18,
      Math.round(
        (rank('kuas_lembut') * 0.03 +
          rank('mata_elang') * 0.03 +
          layoutPartSpeedBonus * 0.5 +
          clamp(resFx.scavengePrecisionDelta, 0, RESEARCH_BALANCE.maxStatContributionCap * 0.6)) *
          1000
      ) / 1000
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
