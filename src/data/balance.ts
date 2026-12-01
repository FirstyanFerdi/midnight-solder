import { ComponentKey, ComponentStock, QualityTier, Tier } from '../types/game';

export const SAVE_VERSION = 1;
export const STORAGE_KEY = 'korslet_kenangan_save_v1';

export const ECONOMY_BALANCE = {
  startingMoney: 300_000,
  rentDay7: 1_200_000,
  rentDay14: 2_600_000,
  dailyElectricityBase: 20_000,
  dailyElectricityHighPower: 30_000,
  partsMarkupMultiplier: 1.4,
  negotiationDiscountRate: 0.15,
  shoddyPayMultiplier: 0.8,
  botchedRefundRate: 0.5,
  startingReputation: 50,
  startingFocus: 80,
  tierServicePay: {
    1: 35_000,
    2: 65_000,
    3: 110_000,
  } as Record<Tier, number>,
} as const;

export const COMPONENT_PRICES: Record<ComponentKey, number> = {
  solderTin: 15_000, // per roll (10 pakai)
  resistor: 8_000,
  capacitor: 14_000,
  copperWire: 10_000,
  icChip: 35_000,
  batteryBelt: 12_000,
  scrapPart: 0,
};

export const COMPONENT_PACK_SIZE: Record<ComponentKey, number> = {
  solderTin: 10, // 1 roll = 10 titik solder
  resistor: 1,
  capacitor: 1,
  copperWire: 5,
  icChip: 1,
  batteryBelt: 1,
  scrapPart: 1,
};

export const INITIAL_STOCK: ComponentStock = {
  solderTin: 10,
  resistor: 3,
  capacitor: 2,
  copperWire: 0,
  icChip: 0,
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
} as const;

export const DEFAULT_SETTINGS = {
  zenMode: false,
  volumeMusic: 0.35,
  volumeAmbience: 0.55,
  volumeSfx: 0.7,
  reduceMotion: false,
  highContrast: false,
} as const;
