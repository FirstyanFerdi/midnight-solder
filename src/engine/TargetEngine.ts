import {
  LADDER_RANKS,
  LadderRankDefinition,
  TARGET_BY_ID,
  TARGET_POOL,
  TargetMetricKey,
  TargetTemplate,
} from '../data/targets';
import { GameState, TargetBoardItem } from '../types/game';
import { createSeededRng } from '../utils/rng';
import { isFeatureUnlocked } from './FeatureUnlockEngine';

export type TargetSnapshotState = Pick<
  GameState,
  | 'day'
  | 'level'
  | 'seed'
  | 'flow'
  | 'endlessMode'
  | 'ngPlusCount'
  | 'settings'
  | 'featureUnlocksSeen'
  | 'stats'
  | 'memoriesUnlocked'
  | 'ownedDecor'
  | 'tapesOwned'
  | 'featureTelemetry'
  | 'neighborhoodWarmth'
  | 'masteryStats'
  | 'scenarioRecords'
  | 'activeTargets'
  | 'offeredTargetIds'
  | 'ladderPoints'
  | 'mailbox'
  | 'activeHeirloomIds'
  | 'heirlooms'
>;

export function extractTargetMetricSnapshot(
  state: TargetSnapshotState
): Record<TargetMetricKey, number> {
  const mStats = state.masteryStats ?? {};
  const mAudio =
    (mStats.TUNER_DIAL?.completions ?? 0) +
    (mStats.OSCILLOSCOPE?.completions ?? 0) +
    (mStats.TUBE_WARMUP?.completions ?? 0);

  let flawlessSum = 0;
  for (const st of Object.values(mStats)) {
    flawlessSum += st?.flawlessCount ?? 0;
  }

  let warmthSum = 0;
  for (const val of Object.values(state.neighborhoodWarmth ?? {})) {
    warmthSum += val ?? 0;
  }

  let scenarioWins = 0;
  for (const rec of Object.values(state.scenarioRecords ?? {})) {
    if ((rec?.stars ?? 0) >= 1) scenarioWins += 1;
  }

  const telemetry = state.featureTelemetry;
  const decorOwned = Math.max(0, (state.ownedDecor?.length ?? 0) - 2);

  return {
    totalRepairs: state.stats?.totalRepairs ?? 0,
    masterworkCount: state.stats?.masterworkCount ?? 0,
    memoriesUnlockedCount: state.memoriesUnlocked?.length ?? 0,
    challengesCompleted: state.stats?.totalChallengesCompleted ?? 0,
    junkDisassembled: state.stats?.junkDisassembledCount ?? 0,
    craftCount: telemetry?.craftedCount ?? 0,
    craftSoldOrGifted: (telemetry?.craftSoldCount ?? 0) + (telemetry?.giftsGivenCount ?? 0),
    commissionsCompleted: telemetry?.commissionsCompleted ?? 0,
    tapesCreated: Math.max(state.tapesOwned?.length ?? 0, telemetry?.tapesCreated ?? 0),
    lettersOpened: telemetry?.lettersOpened ?? 0,
    heirloomStagesDone: telemetry?.heirloomStagesDone ?? 0,
    gangInteractionsTotal: warmthSum,
    catPetsTotal: state.stats?.catPetsTotal ?? 0,
    interviewsStarted: telemetry?.interviewsStarted ?? 0,
    bargainsWon: telemetry?.bargainsWon ?? 0,
    mysteryBoxesOpened: telemetry?.mysteryBoxesOpened ?? 0,
    decorOwnedCount: decorOwned,
    audioModulesPlayed: mAudio,
    perfectFlawlessModules: flawlessSum,
    scenarioWins,
    nightEventsResolved: telemetry?.nightEventsResolved ?? 0,
    flowStreak3Plus:
      (state.stats?.maxFlowStreak ?? 0) >= 3
        ? Math.max(2, state.stats?.masterworkCount ?? 0)
        : state.flow >= 2
          ? 1
          : 0,
  };
}

export function drawTargetOffers(
  state: TargetSnapshotState,
  count = 6
): TargetTemplate[] {
  const activeIds = new Set((state.activeTargets ?? []).map((t) => t.id));
  const eligible = TARGET_POOL.filter((tpl) => {
    if (activeIds.has(tpl.id)) return false;
    if (!tpl.requiresFeature) return true;
    return isFeatureUnlocked(tpl.requiresFeature, state);
  });

  const pool = eligible.length >= count ? [...eligible] : [...TARGET_POOL];
  const rng = createSeededRng((state.seed || 77) + state.day * 919 + 41);

  for (let i = pool.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [pool[i], pool[j]] = [pool[j], pool[i]];
  }

  // Upayakan keberagaman metrik pada 6 tawaran
  const picked: TargetTemplate[] = [];
  const usedMetrics = new Set<string>();
  for (const item of pool) {
    if (picked.length >= count) break;
    if (!usedMetrics.has(item.metricKey)) {
      picked.push(item);
      usedMetrics.add(item.metricKey);
    }
  }
  for (const item of pool) {
    if (picked.length >= count) break;
    if (!picked.some((p) => p.id === item.id)) {
      picked.push(item);
    }
  }
  return picked;
}

export function createActiveTargetItem(
  template: TargetTemplate,
  state: TargetSnapshotState
): TargetBoardItem {
  const snap = extractTargetMetricSnapshot(state);
  return {
    id: template.id,
    label: template.label,
    description: template.description,
    metricKey: template.metricKey,
    targetCount: template.targetCount,
    startBaseline: snap[template.metricKey] ?? 0,
    expiresAfterNights: template.estimatedNights,
    startedDay: state.day,
    completed: false,
    claimed: false,
    rewardXp: template.rewardXp,
    rewardLadderPoints: template.rewardLadderPoints,
    rewardComponent: template.rewardComponent,
  };
}

export function evaluateTargetProgress(
  item: TargetBoardItem,
  snapshot: Record<TargetMetricKey, number>
): { current: number; ratio: number; completed: boolean } {
  const metric = item.metricKey as TargetMetricKey;
  const val = snapshot[metric] ?? 0;
  const current = Math.max(0, val - item.startBaseline);
  const completed = item.completed || current >= item.targetCount;
  const clamped = Math.min(item.targetCount, current);
  return {
    current: completed ? item.targetCount : clamped,
    ratio: Math.min(1, clamped / Math.max(1, item.targetCount)),
    completed,
  };
}

export function syncTargetsCompletion(
  targets: readonly TargetBoardItem[],
  state: TargetSnapshotState
): TargetBoardItem[] {
  const snap = extractTargetMetricSnapshot(state);
  return targets.map((t) => {
    if (t.completed) return t;
    const prog = evaluateTargetProgress(t, snap);
    if (!prog.completed) return t;
    return { ...t, completed: true };
  });
}

export function getCurrentLadderRank(ladderPoints: number): {
  current: LadderRankDefinition;
  next: LadderRankDefinition | null;
  progressRatio: number;
  pointsToNext: number;
} {
  const pts = Math.max(0, ladderPoints);
  let current = LADDER_RANKS[0];
  for (const rank of LADDER_RANKS) {
    if (pts >= rank.minPoints) {
      current = rank;
    }
  }
  const idx = LADDER_RANKS.findIndex((r) => r.id === current.id);
  const next = idx >= 0 && idx + 1 < LADDER_RANKS.length ? LADDER_RANKS[idx + 1] : null;
  if (!next) {
    return {
      current,
      next: null,
      progressRatio: 1,
      pointsToNext: 0,
    };
  }
  const span = Math.max(1, next.minPoints - current.minPoints);
  const ratio = Math.max(0, Math.min(1, (pts - current.minPoints) / span));
  return {
    current,
    next,
    progressRatio: ratio,
    pointsToNext: Math.max(0, next.minPoints - pts),
  };
}

export function getUnlockedLadderCosmetics(ladderPoints: number): string[] {
  return LADDER_RANKS.filter(
    (r) => ladderPoints >= r.minPoints && Boolean(r.cosmeticRewardId)
  ).map((r) => r.cosmeticRewardId as string);
}

export function getLadderBonusTechniqueSlots(ladderPoints: number): number {
  return getCurrentLadderRank(ladderPoints).current.bonusTechniqueSlots;
}

/**
 * Menghasilkan 1 baris rekomendasi netral dan ramah untuk Buku Teknisi.
 * Tidak bernada mendesak atau menyalahkan pemain.
 */
export function generateNeutralRecommendation(state: TargetSnapshotState): string {
  const claimableTarget = (state.activeTargets ?? []).find((t) => t.completed && !t.claimed);
  if (claimableTarget) {
    return `Target "${claimableTarget.label}" sudah tercapai — hadiahnya bisa diambil di Papan Target.`;
  }
  const unreadCount = state.mailbox?.unreadIds?.length ?? 0;
  if (unreadCount > 0 && isFeatureUnlocked('MAILBOX', state)) {
    return 'Ada kabar di tab Surat yang menunggu dibaca kapan pun sempat.';
  }
  if (
    isFeatureUnlocked('TARGET_BOARD', state) &&
    (state.activeTargets?.filter((t) => !t.claimed).length ?? 0) < 3
  ) {
    return 'Kamu dapat memilih hingga 3 target santai di Papan Target agar aktivitas malam makin terarah.';
  }
  if (
    isFeatureUnlocked('HEIRLOOMS', state) &&
    (state.activeHeirloomIds?.length ?? 0) > 0
  ) {
    return 'Satu tahap Restorasi Pusaka dapat digarap pelan-pelan pada persiapan sore atau saat toko sepi.';
  }
  if (isFeatureUnlocked('DECOR_AND_THEMES', state)) {
    return 'Mengatur tema & dekorasi toko membantu Suasana Bengkel terasa makin hangat.';
  }
  return 'Coba periksa catatan pelanggan di tab Tokoh Utama atau asah jari di Ruang Latihan.';
}

export function getTargetTemplateById(id: string): TargetTemplate | undefined {
  return TARGET_BY_ID[id];
}
