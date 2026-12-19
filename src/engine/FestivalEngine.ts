import { FESTIVAL_BALANCE } from '../data/balance';
import { FESTIVALS_BY_ID, FESTIVALS_CATALOG, FestivalSpec } from '../data/festivals';
import { STORY_CALENDAR } from '../data/storyCalendar';
import { FestivalId, FestivalRuntimeState } from '../types/game';
import { clamp } from '../utils/math';

export const MAIN_STORY_ARC_DAYS: ReadonlySet<number> = new Set<number>([
  ...STORY_CALENDAR.map((e) => e.day),
  14,
]);

export function isMainStoryArcDay(day: number, endlessMode: boolean): boolean {
  if (endlessMode) return false;
  return day <= 14 && MAIN_STORY_ARC_DAYS.has(day);
}

export function createDefaultFestivalState(): FestivalRuntimeState {
  return {
    activeFestivalId: null,
    activeFestivalStartDay: 0,
    scheduledNextDay: FESTIVAL_BALANCE.unlockAfterDay + 1, // Diperiksa mulai Hari 8+, ditunda otomatis hingga hari non-arc (H15 / Endless)
    cycleIndex: 0,
    festivalsHeldCount: 0,
    completedFestivalIds: [],
    landmarkStage: 0,
    communityBoardProgress: 0,
    communityBoardTarget: 100,
    activitiesCompleted: [],
    themedOrdersServed: 0,
    unlockedDecorIds: [],
    unlockedTapeTrackIds: [],
    lastFestivalSummary: null,
  };
}

export function isGangFestivalsUnlocked(params: {
  day: number;
  endlessMode?: boolean;
  showAllFeatures?: boolean;
}): boolean {
  if (params.showAllFeatures || params.endlessMode) return true;
  return params.day >= FESTIVAL_BALANCE.unlockAfterDay;
}

export function pickFestivalByCycle(cycleIndex: number): FestivalSpec {
  const safeIdx = Math.abs(Math.floor(cycleIndex)) % FESTIVALS_CATALOG.length;
  return FESTIVALS_CATALOG[safeIdx] ?? FESTIVALS_CATALOG[0]!;
}

export function startFestival(
  state: FestivalRuntimeState,
  festivalId: FestivalId,
  day: number
): FestivalRuntimeState {
  const spec = FESTIVALS_BY_ID[festivalId];
  return {
    ...state,
    activeFestivalId: spec.id,
    activeFestivalStartDay: day,
    communityBoardProgress: 0,
    communityBoardTarget: spec.boardTarget,
    activitiesCompleted: [],
    themedOrdersServed: 0,
  };
}

export function completeFestivalActivity(
  state: FestivalRuntimeState,
  activityId: string
): {
  completed: boolean;
  nextState: FestivalRuntimeState;
  pointsAdded: number;
} {
  if (!state.activeFestivalId) {
    return { completed: false, nextState: state, pointsAdded: 0 };
  }
  const spec = FESTIVALS_BY_ID[state.activeFestivalId];
  const act = spec?.activities.find((a) => a.id === activityId);
  if (!act || state.activitiesCompleted.includes(activityId)) {
    return { completed: false, nextState: state, pointsAdded: 0 };
  }
  const nextProgress = clamp(
    state.communityBoardProgress + act.boardPoints,
    0,
    state.communityBoardTarget + 50
  );
  return {
    completed: true,
    pointsAdded: act.boardPoints,
    nextState: {
      ...state,
      communityBoardProgress: nextProgress,
      activitiesCompleted: [...state.activitiesCompleted, activityId],
    },
  };
}

export function contributeFestivalBoard(
  state: FestivalRuntimeState,
  points: number,
  options?: { servedThemedOrder?: boolean }
): FestivalRuntimeState {
  if (!state.activeFestivalId) return state;
  const gain = Math.max(0, Math.round(points));
  return {
    ...state,
    communityBoardProgress: clamp(
      state.communityBoardProgress + gain,
      0,
      state.communityBoardTarget + 50
    ),
    themedOrdersServed:
      state.themedOrdersServed + (options?.servedThemedOrder ? 1 : 0),
  };
}

export interface FestivalFinishOutcome {
  festivalId: FestivalId;
  festivalName: string;
  boardPercent: number;
  summaryText: string;
  landmarkStageBefore: number;
  landmarkStageAfter: number;
  unlockedDecorId: string;
  unlockedTapeTrackId: string;
  nextState: FestivalRuntimeState;
}

/**
 * Mengakhiri festival dengan hasil selalu hangat & anti-rasa bersalah:
 * bahkan 0% kontribusi tetap dianggap partisipasi "Ikut Sebisanya" yang sah
 * tanpa hukuman reputasi atau kehilangan progres Tugu Lampu Gang.
 */
export function finishFestivalAndBuildOutcome(
  state: FestivalRuntimeState,
  dayEnded: number
): FestivalFinishOutcome | null {
  if (!state.activeFestivalId) return null;
  const spec = FESTIVALS_BY_ID[state.activeFestivalId];
  const boardPercent = clamp(
    Math.round((state.communityBoardProgress / Math.max(1, state.communityBoardTarget)) * 100),
    0,
    100
  );
  const landmarkStageBefore = clamp(
    state.landmarkStage,
    0,
    FESTIVAL_BALANCE.landmarkMaxStage
  );
  const landmarkStageAfter = clamp(
    landmarkStageBefore + 1,
    0,
    FESTIVAL_BALANCE.landmarkMaxStage
  );

  const nextCompletedIds = state.completedFestivalIds.includes(spec.id)
    ? state.completedFestivalIds
    : [...state.completedFestivalIds, spec.id];
  const nextDecorIds = state.unlockedDecorIds.includes(spec.rewardDecorId)
    ? state.unlockedDecorIds
    : [...state.unlockedDecorIds, spec.rewardDecorId];
  const nextTracks = state.unlockedTapeTrackIds.includes(spec.rewardTapeTrackId)
    ? state.unlockedTapeTrackIds
    : [...state.unlockedTapeTrackIds, spec.rewardTapeTrackId];

  const summaryText =
    boardPercent >= 80 ? spec.boardSummaryComplete : spec.boardSummaryRelaxed;

  const nextState: FestivalRuntimeState = {
    ...state,
    activeFestivalId: null,
    activeFestivalStartDay: 0,
    scheduledNextDay: dayEnded + FESTIVAL_BALANCE.cycleIntervalDays,
    cycleIndex: state.cycleIndex + 1,
    festivalsHeldCount: state.festivalsHeldCount + 1,
    completedFestivalIds: nextCompletedIds,
    landmarkStage: landmarkStageAfter,
    unlockedDecorIds: nextDecorIds,
    unlockedTapeTrackIds: nextTracks,
    lastFestivalSummary: {
      festivalId: spec.id,
      dayEnded,
      boardPercent,
      landmarkStage: landmarkStageAfter,
    },
  };

  return {
    festivalId: spec.id,
    festivalName: spec.name,
    boardPercent,
    summaryText,
    landmarkStageBefore,
    landmarkStageAfter,
    unlockedDecorId: spec.rewardDecorId,
    unlockedTapeTrackId: spec.rewardTapeTrackId,
    nextState,
  };
}

export function pickNextFestivalMemoryIds(
  festivalId: FestivalId,
  unlockedMemoryIds: readonly string[],
  count = 1
): string[] {
  const spec = FESTIVALS_BY_ID[festivalId];
  if (!spec) return [];
  const seen = new Set(unlockedMemoryIds);
  const picked: string[] = [];
  for (const id of spec.rewardMemoryIds) {
    if (!seen.has(id)) {
      picked.push(id);
      if (picked.length >= count) break;
    }
  }
  return picked;
}

export function advanceFestivalForMorning(params: {
  state: FestivalRuntimeState;
  nextDay: number;
  endlessMode: boolean;
  isDailyShiftOrScenario?: boolean;
}): {
  nextState: FestivalRuntimeState;
  startedFestival: FestivalSpec | null;
  finishedOutcome: FestivalFinishOutcome | null;
} {
  let current = params.state;
  let finishedOutcome: FestivalFinishOutcome | null = null;
  let startedFestival: FestivalSpec | null = null;

  if (
    current.activeFestivalId &&
    params.nextDay >= current.activeFestivalStartDay + FESTIVAL_BALANCE.durationDays
  ) {
    finishedOutcome = finishFestivalAndBuildOutcome(current, params.nextDay - 1);
    if (finishedOutcome) {
      current = finishedOutcome.nextState;
    }
  }

  if (
    !params.isDailyShiftOrScenario &&
    !current.activeFestivalId &&
    params.nextDay >= current.scheduledNextDay
  ) {
    if (isMainStoryArcDay(params.nextDay, params.endlessMode)) {
      // Tunda dengan sopan melewati hari arc 14 hari tanpa menggusur cerita utama
      current = {
        ...current,
        scheduledNextDay: params.nextDay + 1,
      };
    } else {
      const picked = pickFestivalByCycle(current.cycleIndex);
      current = startFestival(current, picked.id, params.nextDay);
      startedFestival = picked;
    }
  }

  return {
    nextState: current,
    startedFestival,
    finishedOutcome,
  };
}

export function computeFestivalAmbienceBonus(state: FestivalRuntimeState | undefined): number {
  if (!state) return 0;
  const landmarkPart = Math.round(
    (clamp(state.landmarkStage, 0, FESTIVAL_BALANCE.landmarkMaxStage) /
      FESTIVAL_BALANCE.landmarkMaxStage) *
      5
  );
  const activePart = state.activeFestivalId ? 3 : 0;
  return clamp(landmarkPart + activePart, 0, FESTIVAL_BALANCE.ambienceMaxBonus);
}
