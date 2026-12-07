import { SEASON_BALANCE } from '../data/balance';
import { SEASONS_BY_ID } from '../data/seasons';
import { EndingId, SeasonId, SeasonsProgress, WeatherType } from '../types/game';

export function isSeasonsModeUnlocked(params: {
  day: number;
  endlessMode: boolean;
  ngPlusCount: number;
  seenEndings: readonly EndingId[];
}): boolean {
  return (
    params.endlessMode ||
    params.ngPlusCount > 0 ||
    params.day > 14 ||
    params.seenEndings.length > 0
  );
}

export function startSeasonRun(
  progress: SeasonsProgress,
  seasonId: SeasonId
): SeasonsProgress {
  return {
    ...progress,
    activeSeasonId: seasonId,
    seasonDay: 1,
  };
}

export function getSeasonWeatherForNight(
  progress: SeasonsProgress
): WeatherType | null {
  if (!progress.activeSeasonId) return null;
  const def = SEASONS_BY_ID[progress.activeSeasonId];
  if (!def) return null;
  const idx = Math.max(0, Math.min(SEASON_BALANCE.nightsPerSeason - 1, progress.seasonDay - 1));
  return def.weatherSequence[idx] ?? 'DRIZZLE';
}

export function getSeasonStoryNodeForNight(progress: SeasonsProgress): string | null {
  if (!progress.activeSeasonId) return null;
  const def = SEASONS_BY_ID[progress.activeSeasonId];
  if (!def) return null;
  if (progress.seasonDay === 1) return def.storyNodes.openerId;
  if (progress.seasonDay === 4) return def.storyNodes.act2Id;
  if (progress.seasonDay === SEASON_BALANCE.nightsPerSeason) return def.storyNodes.finaleId;
  return null;
}

export function advanceSeasonAfterNight(progress: SeasonsProgress): {
  nextProgress: SeasonsProgress;
  completedSeasonId: SeasonId | null;
} {
  if (!progress.activeSeasonId) {
    return { nextProgress: progress, completedSeasonId: null };
  }

  const seasonId = progress.activeSeasonId;
  if (progress.seasonDay >= SEASON_BALANCE.nightsPerSeason) {
    const nextCompleted = progress.completedSeasons.includes(seasonId)
      ? progress.completedSeasons
      : [...progress.completedSeasons, seasonId];
    return {
      nextProgress: {
        ...progress,
        activeSeasonId: null,
        seasonDay: 0,
        completedSeasons: nextCompleted,
      },
      completedSeasonId: seasonId,
    };
  }

  return {
    nextProgress: {
      ...progress,
      seasonDay: progress.seasonDay + 1,
    },
    completedSeasonId: null,
  };
}
