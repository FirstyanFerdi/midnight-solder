import {
  ComponentKey,
  ComponentStock,
  DifficultyPreset,
  KeyBindings,
  MiniGameType,
  QualityTier,
  Tier,
  UpgradeId,
  WeatherType,
} from '../types/game';

export const REGISTERED_MINI_GAME_TYPES: readonly MiniGameType[] = [
  'SOLDERING',
  'COMPONENT_SWAP',
  'CIRCUIT_ROUTE',
  'OSCILLOSCOPE',
  'PROBE_HUNT',
  'COLOR_CODE',
  'FLOW_TILES',
  'BELT_PULLEY',
  'GEAR_MESH',
  'TUBE_WARMUP',
  'DISCHARGE',
  'TUNER_DIAL',
  'REFLOW',
  'LENS_WIPE',
  'TWEEZER_SALVAGE',
  'RUST_SCRUB',
  'COIL_WINDING',
  'BREW',
  'SCAVENGE',
] as const;

export const SAVE_VERSION = 15;
export const LEGACY_STORAGE_KEY = 'korslet_kenangan_save_v1';
export const STORAGE_KEY = 'midnight_solder_save_v1';
export const LEGACY_SHIFT_BACKUP_KEY = 'korslet_kenangan_shift_backup_v1';
export const SHIFT_BACKUP_KEY = 'midnight_solder_shift_backup_v1';
export const LEGACY_SCENARIO_BACKUP_KEY = 'korslet_kenangan_scenario_backup_v1';
export const SCENARIO_BACKUP_KEY = 'midnight_solder_scenario_backup_v1';
export const BACKUP_SLOTS_STORAGE_KEY = 'midnight_solder_backup_slots_v1';
export const SAFE_MODE_LOG_KEY = 'midnight_solder_crash_log_v1';
export const PHOTO_STORAGE_KEY = 'midnight_solder_photos_v1';
export const MAX_BACKUP_SLOTS = 3;

export const ECONOMY_BALANCE = {
  startingMoney: 300_000,
  rentDay7: 1_200_000,
  rentDay14: 2_600_000,
  rentLoanInterestRate: 0.2,
  endlessWeeklyRentIncreaseRate: 0.1,
  advanceHelpMinAffinity: 8,
  dailyElectricityBase: 20_000,
  dailyElectricityHighPower: 30_000,
  partsMarkupMultiplier: 1.4,
  negotiationDiscountRate: 0.15,
  miraStoryDiscountRate: 0.3,
  shoddyPayMultiplier: 0.8,
  shoddyReturnChance: 0.35,
  shoddyReturnDelayDays: 2,
  botchedRefundRate: 0.5,
  startingReputation: 50,
  startingFocus: 80,
  tierServicePay: {
    1: 35_000,
    2: 65_000,
    3: 110_000,
  } as Record<Tier, number>,
} as const;

export const STORY_BALANCE = {
  storyDurationDays: 14,
  minAffinity: -10,
  maxAffinity: 20,
  sariCoffeeBuffDays: 3,
  sariCoffeeFocusMultiplier: 0.5,
  sariShopThrivingFlowBonus: 0.15,
  endingAMinReputation: 70,
  endingAMinAffinity: 8,
  endingAMinCompletedArcs: 3,
  kArrivalMinMinute: 240, // 01:00 = 4 jam setelah 21:00
} as const;

export const WEATHER_BALANCE = {
  storyStormDays: [4, 9, 13] as readonly number[],
  heavyRainChance: 0.2,
  endlessStormCooldownDays: 4, // badai maksimal 1 dari 4 hari di Endless Mode
  endlessStormChance: 0.2,
  endlessHeavyRainChance: 0.25,
  customerRangeByWeather: {
    DRIZZLE: [4, 6],
    HEAVY_RAIN: [4, 5],
    THUNDERSTORM: [3, 5],
  } as Record<WeatherType, readonly [number, number]>,
  thunderstormTier23PayBonus: 0.2, // +20% bayaran Tier 2-3 saat badai
  lightningMinIntervalSec: 8,
  lightningMaxIntervalSec: 15,
} as const;

export const BLACKOUT_BALANCE = {
  chanceOnThunderstorm: 0.35,
  minMinute: 90, // 22:30
  maxMinute: 300, // 02:00
  durationSeconds: 20,
  hintDelaySeconds: 8,
  rewardFocus: 10,
  penaltyFocus: -15,
} as const;

export const WEEKEND_BALANCE = {
  storyWeekendDays: [6, 12] as readonly number[],
  endlessCycleDays: 7,
  endlessCycleTargetDayIndex: 5, // hari ke-6 dalam siklus 7 hari (index 0..6)
  minCustomers: 6,
  maxCustomers: 8,
  patienceMultiplier: 0.9, // -10% kesabaran
  sameNightProbability: 0.75,
  sariSnackChance: 0.65,
  sariSnackFocusBonus: 20,
} as const;

export const HIGH_POWER_CONFIG = {
  // Alat/modul dan upgrade yang menarik daya listrik tinggi saat dioperasikan
  highPowerModuleTypes: ['OSCILLOSCOPE'] as readonly MiniGameType[],
  highPowerUpgrades: [
    'solder_digital',
    'blower_kompresor',
    'kaca_pembesar',
    'mesin_kopi',
  ] as readonly UpgradeId[],
} as const;

export const COMPONENT_PRICES: Record<ComponentKey, number> = {
  solderTin: 15_000, // per roll (10 pakai)
  resistor: 8_000,
  capacitor: 14_000,
  copperWire: 10_000, // per roll (5 petak)
  icChip: 35_000,
  batteryBelt: 12_000,
  scrapPart: 0,
};

export const COMPONENT_PACK_SIZE: Record<ComponentKey, number> = {
  solderTin: 10, // 1 roll = 10 titik solder
  resistor: 1,
  capacitor: 1,
  copperWire: 5, // 1 unit = 5 petak jalur PCB
  icChip: 1,
  batteryBelt: 1,
  scrapPart: 1,
};

export const INITIAL_STOCK: ComponentStock = {
  solderTin: 10,
  resistor: 3,
  capacitor: 2,
  copperWire: 5,
  icChip: 1,
  batteryBelt: 2,
  scrapPart: 1,
};

export const QUALITY_WEIGHTS = {
  cleanliness: 0.2,
  accuracy: 0.5,
  component: 0.3,
} as const;

export const QUALITY_THRESHOLDS: Record<QualityTier, number> = {
  MASTERWORK: 90,
  FUNCTIONAL: 65,
  SHODDY: 40,
  BOTCHED: 0,
};

export const QUALITY_RESULTS = {
  MASTERWORK: {
    payMultiplier: 1.0,
    tipMin: 0.25,
    tipMax: 0.4,
    reputationDelta: 2,
  },
  FUNCTIONAL: {
    payMultiplier: 1.0,
    tipMin: 0.05,
    tipMax: 0.15,
    reputationDelta: 1,
  },
  SHODDY: {
    payMultiplier: 0.8,
    tipMin: 0,
    tipMax: 0,
    reputationDelta: 0,
  },
  BOTCHED: {
    payMultiplier: 0,
    tipMin: 0,
    tipMax: 0,
    reputationDelta: -3,
  },
} as const;

export const PART_QUALITY_SCORES = {
  original: 100,
  lowerTier: 70,
  scrap: 75,
  rare: 100,
} as const;

export const OVERHEAT_PENALTY = {
  perIncident: 12,
  maxPenalty: 40,
} as const;

export const TIME_BALANCE = {
  nightDurationMinutes: 360, // 21:00 -> 03:00
  realSecondsPerGameHourCounter: 50,
  workbenchTimeScale: 0.5, // 50% laju waktu di Workbench
  maxQueueSize: 3,
  defaultPatienceSeconds: 90,
  patienceTimeoutReputationPenalty: -1,
  customersMinPerNight: 3,
  customersMaxPerNight: 4,
  mvpTargetDays: 3,
} as const;

export const WORKBENCH_BALANCE = {
  cleanlinessTargetPercent: 90, // kebersihan >= 90%
  dustThresholdFalseReading: 40, // debu > 40% -> 15% false reading
  falseReadingChance: 0.15,
  screwHoldSeconds: 0.75,
  brushCleanPerSwipe: 12,
  solder: {
    heatRatePerSec: 52,
    coolRatePerSec: 36,
    goldZoneBaseMin: 62,
    goldZoneBaseMax: 84,
    overheatThreshold: 96,
    edgeAccuracy: 60,
    centerAccuracy: 100,
  },
  componentSwap: {
    baseAccuracy: 100,
    wrongAttemptPenalty: 20,
    minAccuracy: 20,
  },
  circuitRouting: {
    minAccuracy: 40,
    maxAccuracy: 100,
  },
  oscilloscope: {
    lockThresholdPercent: 95,
    lockHoldSeconds: 1.5,
    graceSeconds: 10,
    penaltyPerExtraSecond: 2,
    minAccuracy: 60,
    maxAccuracy: 100,
  },
} as const;

export const FOCUS_BALANCE = {
  maxFocus: 100,
  minFocus: 0,
  startingNightFocus: 80,
  decayPerRealSecond: 0.25, // -1 tiap 4 detik nyata di Workbench
  jitterThreshold: 40,
  maxJitterPx: 6,
  highFocusThreshold: 80,
  highFocusGoldZoneBonus: 0.1, // +10% lebar zona emas solder
  teaCost: 12_000,
  teaRestore: 30,
  coffeeCost: 20_000,
  coffeeRestore: 50,
} as const;

export const JUNK_BIN_BALANCE = {
  minItems: 2,
  maxItems: 3,
  minPrice: 15_000,
  maxPrice: 40_000,
  disassembleGameMinutes: 20,
  minYield: 2,
  maxYield: 4,
  rarePartChance: 0.2,
} as const;

export const MARKET_BALANCE = {
  fluctuationIntervalDays: 2, // berubah tiap 2 hari
  minMultiplier: 0.8, // -20%
  maxMultiplier: 1.2, // +20%
  icChipDailyLimit: 3,
} as const;

export const UPGRADE_COSTS = {
  solder_digital: 120_000,
  obeng_elektrik: 95_000,
  kaca_pembesar: 150_000,
  blower_kompresor: 110_000,
  kucing_baut: 60_000,
  pemutar_lofi: 80_000,
  lampu_amber: 100_000,
  mesin_kopi: 130_000,
} as const;

export const UPGRADE_EFFECTS = {
  solderDigitalGoldBonus: 0.3, // +30%
  electricScrewdriverSpeed: 2.0, // 2x lebih cepat
  ledMagnifierAutoDiagnose: 1, // tandai 1 komponen rusak otomatis
  blowerRadiusMultiplier: 1.5, // +50% bersih
  catPatienceMultiplier: 1.25, // +25% kesabaran
  lofiFocusDecayMultiplier: 0.7, // -30% decay Fokus
  amberLampElectricitySavings: 7_000, // listrik -Rp7.000/hari
  tubrukFreeCoffeesPerNight: 1, // 1 kopi gratis/malam Fokus -> 100
} as const;

export const CAT_BALANCE = {
  petFocusReward: 3,
  maxLinesPerNight: 2,
} as const;

export const DEFAULT_KEYBINDINGS: KeyBindings = {
  toggleView: 'Tab',
  pause: ' ',
  menu: 'Escape',
  tools: ['1', '2', '3', '4', '5', '6'],
};

export const DEFAULT_SETTINGS = {
  zenMode: false,
  volumeMusic: 0.35,
  volumeAmbience: 0.55,
  volumeSfx: 0.7,
  reduceMotion: false,
  highContrast: false,
  qualityLevel: 'MEDIUM' as const,
  filmGrain: false,
  toggleHoldMode: false,
  assistMode: false,
  snapRouting: false,
  colorMode: 'NORMAL' as const,
  fontMode: 'PIXEL' as const,
  dialogScale: 1,
  captionsEnabled: false,
  monoAudio: false,
  hintsEnabled: true,
  logoJingleEnabled: true,
  gameSpeed: 1 as const,
  skipAnimations: false,
  autoCompleteEnabled: false,
  showAllFeatures: false,
  compactInspection: false,
  gasTerusEnabled: true,
  showNeutralRecommendation: true,
  rivalryEnabled: true,
  photosLowFlashMode: true,
  showDaytime: true,
  noSupernatural: false,
  examFriendlyMode: false,
  uiDensity: 'STANDAR' as const,
  uiScale: 1,
  hudPins: ['BOOK', 'PRACTICE', 'SPEC', 'AMBIENCE', 'GANG_MAP', 'SETTINGS'] as string[],
  recentDestinations: [] as string[],
  quickJumpHistory: [] as string[],
} as const;

export const FLOW_BALANCE = {
  minLevel: 0,
  maxLevel: 5,
  tipBonusPerLevel: 0.04, // maks +20% di tingkat 5
  dayStartCap: 2, // awal hari baru min(flow, 2)
  minQualityToGain: 65,
} as const;

export const CHALLENGE_BALANCE = {
  spawnChance: 0.4,
  minBonusRate: 0.1,
  maxBonusRate: 0.25,
  xpBonus: 12,
  fastOrderSeconds: 90,
  minModuleAccuracy: 85,
  maxSolderTinForSaver: 3,
} as const;

export const XP_LEVEL_BALANCE = {
  maxLevel: 10,
  maxPerkRank: 3,
  baseXpByTier: {
    1: 10,
    2: 20,
    3: 35,
  } as Record<Tier, number>,
  qualityMultipliers: {
    BOTCHED: 0,
    SHODDY: 0.5,
    FUNCTIONAL: 1,
    MASTERWORK: 1.5,
  } as Record<QualityTier, number>,
  // Ambang XP kumulatif untuk Level 1..10
  xpThresholds: [0, 30, 80, 150, 240, 360, 510, 700, 930, 1200] as readonly number[],
} as const;

export const PERK_EFFECTS = {
  solderGoldZonePerRank: 0.05,
  screwSpeedPerRank: 0.15,
  tinSaveChancePerRank: 0.1,
  brushRadiusPerRank: 0.1,
  falseReadingReductionPerRank: 0.25,
  oscTolerancePerRank: 0.05,
  patiencePerRank: 0.08,
  coffeeRestorePerRank: 0.1,
  negotiationBonusPerRank: 0.08,
  secretMemoryChancePerRank: 0.05,
  baseSecretMemoryChance: 0.18,
} as const;

export const DIFFICULTY_PRESETS: Record<
  DifficultyPreset,
  {
    label: string;
    description: string;
    rentMultiplier: number;
    goldZoneMultiplier: number;
    tipMultiplier: number;
    defaultAssist: boolean;
  }
> = {
  SANTAI: {
    label: 'Santai',
    description: 'Mode Assist aktif bawaan dan biaya sewa -15%.',
    rentMultiplier: 0.85,
    goldZoneMultiplier: 1.1,
    tipMultiplier: 1.0,
    defaultAssist: true,
  },
  NORMAL: {
    label: 'Normal',
    description: 'Keseimbangan standar bengkel tengah malam.',
    rentMultiplier: 1.0,
    goldZoneMultiplier: 1.0,
    tipMultiplier: 1.0,
    defaultAssist: false,
  },
  TEKNISI_SEJATI: {
    label: 'Teknisi Sejati',
    description: 'Zona emas solder -15%, sewa +15%, tip +10%.',
    rentMultiplier: 1.15,
    goldZoneMultiplier: 0.85,
    tipMultiplier: 1.1,
    defaultAssist: false,
  },
};

export const ADAPTIVE_BALANCE = {
  botchedTriggerCount: 2,
  lowCashRentRatio: 0.5,
  highCashRentRatio: 2.0,
  helpTipBonus: 0.08,
  helpEasyDeviceBias: 0.2,
  challengeTier3Bias: 0.15,
} as const;

export const DECOR_BALANCE = {
  maxStartingFocusBonus: 10,
  maxPatienceBonus: 0.1,
} as const;

export const NG_PLUS_BALANCE = {
  rentMultiplierPerCycle: 0.15,
  perkCarryRatio: 0.5,
} as const;

export const DAILY_SHIFT_BALANCE = {
  startingMoney: 350_000,
  nightsCount: 3,
  maxHistoryEntries: 30,
} as const;

export const WEEKLY_SHIFT_BALANCE = {
  startingMoney: 420_000,
  nightsCount: 3,
  maxHistoryEntries: 20,
} as const;

export const EASTER_EGG_BALANCE = {
  ladderBonusPerEgg: 5,
  maxTotalLadderBonus: 70,
} as const;

export const MINIGAME_SHELL_BALANCE = {
  skipMaxAccuracy: 60,
  flawlessMinAccuracy: 95,
  enterAnimationMs: 220,
  resultStepStars: {
    oneStar: 40,
    twoStars: 75,
    threeStars: 92,
  },
} as const;

export const VARIETY_BALANCE = {
  historyWindowOrders: 3,
  freshDecayPenalty: 0.25,
  consecutiveSameWeightMultiplier: 0.02,
  minTypesPerFiveOrders: 3,
  specialModuleNightTarget: 1,
  firstEncounterDifficulty: 1,
  dayUnlockSchedule: {
    classicOnlyMaxDay: 3,
    batchOneMinDay: 4,
    batchTwoMinDay: 7,
    batchThreeMinDay: 10,
  },
} as const;

export const MUTATOR_BALANCE = {
  minDeviceTier: 2,
  triggerChance: 0.3,
  maxPerOrder: 1,
  tipBonusRate: 0.12,
  xpBonus: 6,
  speedBonusSeconds: 30,
  speedBonusTipRate: 0.15,
} as const;

export const MASTERY_BALANCE = {
  starThresholds: [3, 8, 16] as readonly [number, number, number],
  minAccuracyForStar2: 80,
  minFlawlessForStar3: 3,
} as const;

export const PRACTICE_BALANCE = {
  xpPerSession: 4,
  dailyXpCap: 20,
  minAccuracyForXp: 65,
} as const;

export const INTERVIEW_BALANCE = {
  maxQuestionsPerOrder: 3,
  minutesPerQuestion: 1,
  guessXpBonus: 8,
  guessFlowBonus: 0.5,
} as const;

export const FLEA_MARKET_BALANCE = {
  maxMysteryBoxesPerMorning: 3,
  mysteryBoxPrice: 28_000,
  mysteryBoxMinParts: 1,
  mysteryBoxMaxParts: 3,
  mysteryBoxRareChance: 0.22,
  maxDiscountRate: 0.35,
  vendorReturnDays: 2,
  quickBuyDiscountFactor: 1.0,
} as const;

export const CRAFTING_BALANCE = {
  maxDisplayShelfSlots: 3,
  maxDisplaySalesPerNight: 2,
  modCost: 8_000,
  qualityThresholds: {
    ISTIMEWA: 88,
    BAGUS: 65,
    BIASA: 0,
  },
  sellMultiplierByTier: {
    BIASA: 0.9,
    BAGUS: 1.05,
    ISTIMEWA: 1.2,
  },
  giftAffinityBonus: {
    normal: 1,
    favorite: 3,
  },
} as const;

export const NIGHT_EVENT_BALANCE = {
  minEventsPerNight: 1,
  maxEventsPerNight: 2,
  triggerChance: 0.65,
} as const;

export const GANG_WARMTH_BALANCE = {
  minWarmth: 0,
  maxWarmth: 5,
  maxWarungDiscount: 0.12,
  maxExtraPatienceRate: 0.08,
  maxPositiveEventBias: 0.15,
} as const;

export const RADIO_BALANCE = {
  musicDuckRatio: 0.28,
  defaultVolume: 0.65,
  segmentDurationSeconds: 18,
} as const;

export const INTERN_BALANCE = {
  unlockMinLevel: 4,
  unlockMinGangWarmth: 2,
  dailyWage: 15_000,
  dustReductionByRank: {
    1: 0.3,
    2: 0.4,
    3: 0.5,
  } as Record<1 | 2 | 3, number>,
  drawerFocusBonusByRank: {
    1: 5,
    2: 8,
    3: 12,
  } as Record<1 | 2 | 3, number>,
  rankXpThresholds: [0, 3, 7] as readonly [number, number, number],
} as const;

export const SEASON_BALANCE = {
  nightsPerSeason: 7,
  allSeasonIds: ['PASAR_MALAM', 'MATI_LAMPU', 'HUJAN_ABADI'] as const,
} as const;

export const COMMISSION_BALANCE = {
  unlockDay: 5,
  maxActiveCommissions: 2,
  maxNewOffersPerNight: 1,
  maxClarifications: 2,
  minModulesPerDesign: 2,
  maxModulesPerDesign: 3,
  minAddonsPerDesign: 0,
  maxAddonsPerDesign: 2,
  reputationGainByStars: {
    5: 3,
    4: 2,
    3: 1,
    2: 0,
    1: -1,
  } as Record<number, number>,
  lateTipMultiplier: 0.35,
  onTimeBonusRate: 0.15,
  fiveStarTipRate: 0.25,
  fourStarTipRate: 0.12,
} as const;

export const MIXTAPE_BALANCE = {
  maxCustomTapes: 12,
  minTempo: 68,
  maxTempo: 92,
  tempoStep: 2,
  minSwing: 0,
  maxSwing: 40,
  maxTitleLength: 24,
  endlessComplimentBaseChance: 0.22,
  endlessComplimentTipBonus: 6_000,
  maxTapeGiftAffinityGain: 4,
} as const;

export const MAILBOX_BALANCE = {
  maxUnreadShownInTeaser: 3,
  delayMinDays: 1,
  delayMaxDays: 4,
  maxLettersPerNightDelivery: 3,
  smallCashGiftMin: 12_000,
  smallCashGiftMax: 25_000,
} as const;

export const HEIRLOOM_BALANCE = {
  unlockDay: 6,
  maxActiveDefault: 1,
  maxActiveUpgraded: 2,
  upgradeLevelRequired: 6,
  morningFocusCost: 10,
  nightMinutesCost: 30,
  maxRetriesPerStagePerNight: 1,
  maxPassiveFocusBonusTotal: 10,
  focusBonusByGrade: {
    ISTIMEWA: 3,
    BAGUS: 2,
    BIASA: 1,
  } as const,
  lusterThresholds: {
    ISTIMEWA: 88,
    BAGUS: 68,
    BIASA: 0,
  } as const,
} as const;

export const SCENARIO_BALANCE = {
  chaptersCount: 4,
  scenariosPerChapter: 6,
  starsToUnlockNextChapter: 6,
} as const;

export const GHOST_BALANCE = {
  legacyStorageKey: 'korslet_kenangan_ghosts_v1',
  storageKey: 'midnight_solder_ghosts_v1',
  maxGhostBytesPerRun: 4096,
  maxStoredGhosts: 200,
  maxTotalStorageBytes: 600 * 1024,
  sampleIntervalMs: 50,
  fixedPracticeSeeds: [1011, 2027, 3049] as const,
} as const;

export const CLOSING_RITUAL_BALANCE = {
  maxAutoDurationMs: 7500,
  noRepeatWindow: 5,
} as const;

export const AMBIENCE_BALANCE = {
  maxTotalScore: 100,
  caps: {
    decor: 22,
    themeMatch: 14,
    cassetteWeatherMood: 14,
    catMood: 10,
    gangWarmth: 12,
    etalaseHeirlooms: 12,
    cleanliness: 8,
    flow: 8,
    craftShelf: 10,
  },
  bonuses: {
    maxTipBonus: 0.12,
    maxPatienceBonus: 0.1,
    positiveEventChanceMax: 0.15,
  },
} as const;

export const MOMENTUM_BALANCE = {
  minAccuracyToBuild: 80,
  stepGain: 0.1,
  maxMultiplier: 1.3,
} as const;

export const GAS_TERUS_BALANCE = {
  minAccuracyToOffer: 90,
  bonusDurationSec: 10,
  accuracyBonusOnSuccess: 5,
  xpBonusOnSuccess: 8,
} as const;

export const AUTO_COMPLETE_BALANCE = {
  requiredMasteryRank: 5,
  allowedTier: 1 as const,
  historySampleSize: 10,
  accuracyFactor: 0.95,
  minAccuracyFloor: 65,
  maxAccuracyCap: 94,
  xpMultiplier: 0.5,
  masteryXpGain: 0,
  momentumGain: 0,
} as const;

// ============================================================
// Fase 12 (v1.7): Kasus Misteri, Rivalitas, Pameran & Pemanis
// ============================================================

export const MYSTERY_CASE_BALANCE = {
  unlockDay: 4,
  tier3MinLevel: 5,
  cooldownNightsMin: 3,
  cooldownNightsMax: 4,
  maxActiveCases: 2,
  maxFreeWrongGuesses: 2,
  deductionBonusQ: 6,
  deductionXpReward: 24,
  trialXpReward: 10,
  detectiveRankThresholds: [0, 30, 80, 150, 250] as readonly number[], // Peringkat 1..5
  standardCasesCount: 24,
  coldCasesCount: 6,
} as const;

export const RIVAL_BALANCE = {
  unlockStoryDay: 7,
  roundsPerMatch: 3,
  seasonTargetMatches: 5,
  recentHistoryWindow: 10,
  rubberBandMin: 0.85,
  rubberBandMax: 1.05,
  weights: {
    quality: 0.65,
    speed: 0.25,
    cleanliness: 0.1,
  },
  winXpBonus: 18,
  loseXpBonus: 10,
  simulationTargetMinRate: {
    pemula: 0.25,
    biasa: 0.4,
    ahli: 0.55,
  },
  simulationTargetMaxRate: {
    pemula: 0.45,
    biasa: 0.6,
    ahli: 0.75,
  },
} as const;

export const EXHIBITION_BALANCE = {
  maxSlots: 6,
  endlessCycleDays: 14,
  guestsPerExhibitionMin: 2,
  guestsPerExhibitionMax: 3,
  themeBonusMax: 18,
  ambienceTemporaryBonus: 10,
  gangWarmthBonusSpots: 2,
  minGuestCommentCombinations: 400,
} as const;

export const PHOTO_MODE_BALANCE = {
  maxSavedPhotos: 60,
  maxCaptionLength: 40,
  maxFallbackStorageBytes: 1_500_000,
  maxImageDataUrlChars: 65_000,
  photoRequestsCount: 20,
} as const;

export const SKY_EVENT_BALANCE = {
  intervalMinNights: 12,
  intervalMaxNights: 20,
  totalEventsCount: 8,
  ambienceBonus: 6,
} as const;

export const BREW_BALANCE = {
  grades: {
    JUARA: { minAccuracy: 88, focusDecayScale: 0.82, patienceBonus: 0.08, ambienceBonus: 8 },
    MANTAP: { minAccuracy: 65, focusDecayScale: 0.9, patienceBonus: 0.04, ambienceBonus: 4 },
    BIASA: { minAccuracy: 0, focusDecayScale: 0.96, patienceBonus: 0.02, ambienceBonus: 2 },
  },
  maxDurationSeconds: 32,
} as const;

export const BAUT_EVOLUTION_BALANCE = {
  totalCostumesCount: 16,
  totalTricksCount: 10,
  kittenRequiredAmbience: 75,
  kittenRequiredGangWarmth: 20,
  maxTricksPerNight: 1,
} as const;

// ============================================================
// Fase 13 (v1.8): Siang Hari, Tata Ruang, Ujian & Jam Hantu
// ============================================================

export const DAY_PHASE_BALANCE = {
  unlockDay: 2,
  baseSlots: 4,
  maxBonusSlots: 2,
  dailyEarningsCap: 48_000,
  deliveryTipMin: 6_000,
  deliveryTipMax: 12_000,
  neighborHelpPay: 8_000,
  localShopDiscountRate: 0.18,
  localDailyPartCap: 4,
  minLocationsCount: 8,
  minActivitiesCount: 8,
  minDayEventsCount: 30,
} as const;

export const LAYOUT_BALANCE = {
  roomDimensions: {
    RUANG_DEPAN: { width: 10, height: 6 },
    RUANG_BELAKANG: { width: 8, height: 5 },
    GUDANG: { width: 6, height: 4 },
    LOTENG: { width: 6, height: 4 },
  },
  maxSavedSlots: 3,
  maxHistorySteps: 20,
  sharePrefix: 'MSROOM-',
  maxSynergyRules: 14,
  synergyCaps: {
    ambience: 12,
    focusRecovery: 0.25,
    partSpeed: 0.2,
    rainPatience: 0.12,
    bautCheer: 2,
    storyChance: 0.15,
  },
  categoryCaps: {
    KERJA: 4,
    PENYIMPANAN: 4,
    SANTAI: 4,
    PAJANGAN: 6,
    DAPUR: 3,
    HIASAN: 8,
  },
  unlockConditions: {
    backRoomMinLevel: 3,
    gudangMinStars: 1,
    gudangAltLevel: 5,
    lotengMinHeirlooms: 1,
    lotengAltGangWarmth: 15,
  },
} as const;

export const EXAM_BALANCE = {
  passThreshold: 70,
  cumLaudeThreshold: 84,
  sempurnaThreshold: 93,
  friendlyAssistMultiplier: 0.88,
  weights: {
    accuracy: 0.65,
    cleanliness: 0.2,
    efficiency: 0.15,
  },
  unlockLevels: {
    DASAR: 3,
    PRESISI: 5,
    TELITI: 7,
    WARISAN: 9,
    MASTER: 10,
  },
  botTargetPassRatesDasar: {
    ahliMin: 0.95,
    biasaMin: 0.6,
    pemulaMin: 0.15,
    pemulaMax: 0.35,
  },
  minTeguhCommentsCount: 80,
} as const;

export const NIGHT_GUEST_BALANCE = {
  unlockAfterDay: 8,
  minAmbienceScore: 50,
  intervalMinNights: 10,
  intervalMaxNights: 14,
  startClockMinutes: 300, // 02:00 (300 menit dari 21:00)
  totalGuestsCount: 10,
  minArsipFragments: 25,
  tapeId: 'jam_2_pagi',
} as const;

// ============================================================
// Fase 14 (v1.9): UI Layout, Laboratorium Riset, Festival & Kelas Malam
// ============================================================

export const UI_LAYOUT_BALANCE = {
  minInteractivePx: 32,
  minBodyFontPx: 12,
  minHudFontPx: 14,
  maxModalStack: 2,
  maxToastQueue: 3,
  maxHudPins: 6,
  minUiScale: 0.9,
  maxUiScale: 1.5,
  minDialogScale: 1.0,
  maxDialogScale: 1.5,
} as const;

export const RESEARCH_BALANCE = {
  unlockDay: 4,
  unlockAltLevel: 3,
  totalNodesTargetMin: 40,
  totalNodesTargetMax: 50,
  branchesCount: 5,
  maxStatContributionCap: 0.2, // Efek pasif pohon riset dibatasi keras +20%
  freeRespecsPerDay: 1,
  eurekaStringsMin: 120,
} as const;

export const FESTIVAL_BALANCE = {
  unlockAfterDay: 7,
  cycleIntervalDays: 14,
  durationDays: 2,
  totalFestivals: 6,
  landmarkMaxStage: 6,
  minMemoriesPerFestival: 5,
  ambienceMaxBonus: 8,
} as const;

export const NIGHT_CLASS_BALANCE = {
  unlockDay: 6,
  unlockAltLevel: 4,
  studentsCount: 4,
  sessionsPerNightMax: 1,
  sessionMinutes: 15,
  maxPassiveBonusCap: 0.08, // Efek pasif kolektif Warga Terampil dibatasi +8%
  graduatedThresholdSkill: 30,
} as const;
