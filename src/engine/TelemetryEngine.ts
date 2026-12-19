import {
  FeatureTelemetryCounters,
  GameState,
  NightTelemetryEntry,
  QualityTier,
} from '../types/game';

export interface TelemetryAccumulator {
  repairsByTier: Record<QualityTier, number>;
  moduleDurationSumSec: number;
  moduleDurationCount: number;
  focusSampleSum: number;
  focusSampleCount: number;
  failReasons: string[];
}

export function createEmptyTelemetryAccumulator(): TelemetryAccumulator {
  return {
    repairsByTier: {
      MASTERWORK: 0,
      FUNCTIONAL: 0,
      SHODDY: 0,
      BOTCHED: 0,
    },
    moduleDurationSumSec: 0,
    moduleDurationCount: 0,
    focusSampleSum: 0,
    focusSampleCount: 0,
    failReasons: [],
  };
}

export function recordOrderTelemetry(
  acc: TelemetryAccumulator,
  params: {
    resultTier: QualityTier;
    moduleCount: number;
    elapsedSec: number;
    overheatCount: number;
    wrongSwapCount?: number;
  }
): TelemetryAccumulator {
  const nextReasons = [...acc.failReasons];
  if (params.resultTier === 'BOTCHED') nextReasons.push('BOTCHED');
  if (params.overheatCount > 0) nextReasons.push('OVERHEAT');
  if ((params.wrongSwapCount ?? 0) > 0) nextReasons.push('WRONG_SWAP');

  return {
    ...acc,
    repairsByTier: {
      ...acc.repairsByTier,
      [params.resultTier]: (acc.repairsByTier[params.resultTier] ?? 0) + 1,
    },
    moduleDurationSumSec: acc.moduleDurationSumSec + Math.max(0, params.elapsedSec),
    moduleDurationCount: acc.moduleDurationCount + Math.max(1, params.moduleCount),
    failReasons: nextReasons.slice(0, 20),
  };
}

export function recordFocusTelemetry(
  acc: TelemetryAccumulator,
  focus: number
): TelemetryAccumulator {
  return {
    ...acc,
    focusSampleSum: acc.focusSampleSum + focus,
    focusSampleCount: acc.focusSampleCount + 1,
  };
}

export function buildNightTelemetryEntry(params: {
  day: number;
  endlessMode: boolean;
  dailyShiftActive: boolean;
  revenue: number;
  selectedCardId: string | null;
  currentFocus: number;
  acc: TelemetryAccumulator;
}): NightTelemetryEntry {
  const mode: NightTelemetryEntry['mode'] = params.dailyShiftActive
    ? 'DAILY_SHIFT'
    : params.endlessMode
      ? 'ENDLESS'
      : 'STORY';

  const avgModuleDurationSec =
    params.acc.moduleDurationCount > 0
      ? Math.round((params.acc.moduleDurationSumSec / params.acc.moduleDurationCount) * 10) / 10
      : 0;

  const avgFocus =
    params.acc.focusSampleCount > 0
      ? Math.round(params.acc.focusSampleSum / params.acc.focusSampleCount)
      : Math.round(params.currentFocus);

  return {
    day: params.day,
    mode,
    revenue: params.revenue,
    repairsByTier: { ...params.acc.repairsByTier },
    avgModuleDurationSec,
    avgFocus,
    failReasons: Array.from(new Set(params.acc.failReasons)),
    selectedCardId: params.selectedCardId,
  };
}

export function appendTelemetryEntry(
  logs: readonly NightTelemetryEntry[],
  entry: NightTelemetryEntry,
  maxEntries = 120
): NightTelemetryEntry[] {
  return [...logs, entry].slice(-maxEntries);
}

export interface TelemetryFase10Summary {
  workshopStyle: string | null;
  ambienceScore: number;
  ladderPoints: number;
  targetsCompleted: number;
  maxRankFiveModules: number;
  gameSpeed: number;
  weeklyShiftsCount?: number;
  easterEggsCount?: number;
}

export interface ModuleTelemetrySummaryEntry {
  attempts: number;
  fails: number;
  skips: number;
  assistUses: number;
  flawlessCount: number;
  avgDurationSec: number;
}

export function summarizeModuleTelemetry(
  raw?: GameState['moduleTelemetry']
): Record<string, ModuleTelemetrySummaryEntry> {
  const out: Record<string, ModuleTelemetrySummaryEntry> = {};
  if (!raw) return out;
  for (const [modType, stat] of Object.entries(raw)) {
    if (!stat || stat.attempts <= 0) continue;
    out[modType] = {
      attempts: stat.attempts,
      fails: stat.fails,
      skips: stat.skips,
      assistUses: stat.assistUses,
      flawlessCount: stat.flawlessCount,
      avgDurationSec: Math.round((stat.totalDurationMs / stat.attempts / 1000) * 10) / 10,
    };
  }
  return out;
}

export interface TelemetryFase12Summary {
  casesSolvedCount: number;
  detectiveRank: number;
  rivalMatchesPlayed: number;
  rivalMatchesWon: number;
  rivalSeasonTitle: string;
  exhibitionsHeld: number;
  photosTaken: number;
  skyEventsSeenCount: number;
  brewsCompleted: number;
  bautPersonality: string;
}

export interface TelemetryFase13Summary {
  dayActivitiesDone: number;
  dayVisitedCount: number;
  furniturePlacedCount: number;
  activeSynergiesCount: number;
  examsPassedCount: number;
  highestExamTitle: string | null;
  nightGuestsServedCount: number;
  arsipSeberangCount: number;
}

export interface TelemetryFase14Summary {
  researchNodesUnlockedCount: number;
  eurekaCount: number;
  schemasCount: number;
  experimentsCompletedCount: number;
  festivalsHeldCount: number;
  tuguLandmarkStage: number;
  nightClassSessionsTotal: number;
  skilledCitizensCount: number;
  dimasAssistantRank: number;
}

export function serializeTelemetryLogs(
  logs: readonly NightTelemetryEntry[],
  featureTelemetry?: FeatureTelemetryCounters,
  fase10Summary?: TelemetryFase10Summary,
  moduleTelemetry?: GameState['moduleTelemetry'],
  fase12Summary?: TelemetryFase12Summary,
  fase13Summary?: TelemetryFase13Summary,
  fase14Summary?: TelemetryFase14Summary
): string {
  return JSON.stringify(
    {
      app: 'Midnight Solder',
      version: '1.9.0',
      anonymousLocalOnly: true,
      exportedAt: new Date().toISOString(),
      count: logs.length,
      featureTelemetry: featureTelemetry ?? null,
      fase10Summary: fase10Summary ?? null,
      fase12Summary: fase12Summary ?? null,
      fase13Summary: fase13Summary ?? null,
      fase14Summary: fase14Summary ?? null,
      moduleTelemetrySummary: summarizeModuleTelemetry(moduleTelemetry),
      entries: logs,
    },
    null,
    2
  );
}
