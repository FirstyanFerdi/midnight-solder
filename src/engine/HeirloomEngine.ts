import { HEIRLOOM_BALANCE } from '../data/balance';
import { getHeirloomById, HEIRLOOMS_CATALOG } from '../data/heirlooms';
import {
  ComponentStock,
  GameState,
  HeirloomGrade,
  HeirloomProgressState,
  HeirloomSpec,
} from '../types/game';
import { clamp } from '../utils/math';

export function getMaxActiveHeirlooms(level: number, starsWorkshop = 0): number {
  if (level >= HEIRLOOM_BALANCE.upgradeLevelRequired || starsWorkshop >= 1) {
    return HEIRLOOM_BALANCE.maxActiveUpgraded;
  }
  return HEIRLOOM_BALANCE.maxActiveDefault;
}

export function createInitialHeirloomProgress(heirloomId: string): HeirloomProgressState {
  return {
    heirloomId,
    status: 'VAULT',
    currentStageIndex: 0,
    stageScores: [],
    retriedStagesTonight: [],
    lusterScore: 0,
    grade: null,
    completedDay: null,
    curtainLifted: false,
  };
}

export function computeHeirloomGrade(lusterScore: number): HeirloomGrade {
  if (lusterScore >= HEIRLOOM_BALANCE.lusterThresholds.ISTIMEWA) {
    return 'ISTIMEWA';
  }
  if (lusterScore >= HEIRLOOM_BALANCE.lusterThresholds.BAGUS) {
    return 'BAGUS';
  }
  return 'BIASA';
}

export function computeHeirloomLuster(
  stageScores: readonly number[],
  spec?: HeirloomSpec
): number {
  if (stageScores.length === 0) return 0;
  let totalWeight = 0;
  let weightedSum = 0;
  for (let i = 0; i < stageScores.length; i += 1) {
    const stageWeight = spec?.stages[i] ? 0.8 + spec.stages[i].difficulty * 0.2 : 1;
    weightedSum += clamp(stageScores[i], 0, 100) * stageWeight;
    totalWeight += stageWeight;
  }
  if (totalWeight <= 0) return 0;
  return Math.round(clamp(weightedSum / totalWeight, 0, 100));
}

export function computeHeirloomPassiveFocusBonus(
  heirlooms: Record<string, HeirloomProgressState>
): number {
  let sum = 0;
  for (const h of Object.values(heirlooms)) {
    if (h.status === 'COMPLETED' && h.grade) {
      sum += HEIRLOOM_BALANCE.focusBonusByGrade[h.grade];
    }
  }
  return Math.min(HEIRLOOM_BALANCE.maxPassiveFocusBonusTotal, sum);
}

export function hasHeirloomMaterials(
  inventory: ComponentStock,
  rareParts: number,
  heirloom: HeirloomSpec,
  stageIndex: number
): boolean {
  const stage = heirloom.stages[stageIndex];
  if (!stage) return false;
  if ((stage.rareParts ?? 0) > rareParts) return false;
  for (const [key, qty] of Object.entries(stage.materials)) {
    const needed = qty ?? 0;
    const owned = inventory[key as keyof ComponentStock] ?? 0;
    if (owned < needed) return false;
  }
  return true;
}

export function unlockHeirloomToVault(
  state: Pick<GameState, 'heirlooms' | 'heirloomVaultIds' | 'activeHeirloomIds' | 'etalaseHeirloomIds'>,
  heirloomId: string
): {
  changed: boolean;
  heirlooms: Record<string, HeirloomProgressState>;
  heirloomVaultIds: string[];
} {
  const spec = getHeirloomById(heirloomId);
  if (!spec) {
    return {
      changed: false,
      heirlooms: state.heirlooms,
      heirloomVaultIds: state.heirloomVaultIds,
    };
  }
  if (
    state.heirlooms[heirloomId] ||
    state.heirloomVaultIds.includes(heirloomId) ||
    state.activeHeirloomIds.includes(heirloomId) ||
    state.etalaseHeirloomIds.includes(heirloomId)
  ) {
    return {
      changed: false,
      heirlooms: state.heirlooms,
      heirloomVaultIds: state.heirloomVaultIds,
    };
  }
  return {
    changed: true,
    heirlooms: {
      ...state.heirlooms,
      [heirloomId]: createInitialHeirloomProgress(heirloomId),
    },
    heirloomVaultIds: [...state.heirloomVaultIds, heirloomId],
  };
}

export function activateHeirloomFromVault(
  state: Pick<
    GameState,
    'heirlooms' | 'heirloomVaultIds' | 'activeHeirloomIds' | 'level' | 'starsWorkshop'
  >,
  heirloomId: string
): {
  ok: boolean;
  reason?: string;
  heirlooms: Record<string, HeirloomProgressState>;
  heirloomVaultIds: string[];
  activeHeirloomIds: string[];
} {
  const progress = state.heirlooms[heirloomId];
  if (!progress || progress.status !== 'VAULT') {
    return {
      ok: false,
      reason: 'Pusaka tidak tersedia di gudang.',
      heirlooms: state.heirlooms,
      heirloomVaultIds: state.heirloomVaultIds,
      activeHeirloomIds: state.activeHeirloomIds,
    };
  }
  const maxActive = getMaxActiveHeirlooms(state.level, state.starsWorkshop);
  if (state.activeHeirloomIds.length >= maxActive) {
    return {
      ok: false,
      reason: `Slot restorasi aktif penuh (${maxActive}). Selesaikan Pusaka yang berjalan terlebih dahulu.`,
      heirlooms: state.heirlooms,
      heirloomVaultIds: state.heirloomVaultIds,
      activeHeirloomIds: state.activeHeirloomIds,
    };
  }

  return {
    ok: true,
    heirlooms: {
      ...state.heirlooms,
      [heirloomId]: {
        ...progress,
        status: 'ACTIVE',
      },
    },
    heirloomVaultIds: state.heirloomVaultIds.filter((id) => id !== heirloomId),
    activeHeirloomIds: [...state.activeHeirloomIds, heirloomId],
  };
}

export function canStartHeirloomStage(
  state: Pick<
    GameState,
    | 'phase'
    | 'day'
    | 'focus'
    | 'clockMinutes'
    | 'settings'
    | 'inventory'
    | 'rareParts'
    | 'heirlooms'
    | 'heirloomStageDoneMorningDay'
  >,
  heirloomId: string,
  mode: 'MORNING' | 'NIGHT' | 'RETRY_FREE',
  stageIndexOverride?: number
): { ok: boolean; reason?: string } {
  const spec = getHeirloomById(heirloomId);
  const progress = state.heirlooms[heirloomId];
  if (!spec || !progress || progress.status !== 'ACTIVE') {
    return { ok: false, reason: 'Pusaka tidak sedang aktif.' };
  }

  if (mode === 'RETRY_FREE') {
    const idx = stageIndexOverride ?? progress.currentStageIndex - 1;
    if (idx < 0 || idx >= progress.stageScores.length) {
      return { ok: false, reason: 'Belum ada tahap yang dapat diulang malam ini.' };
    }
    if (progress.retriedStagesTonight.includes(idx)) {
      return { ok: false, reason: 'Tahap ini sudah diulang gratis sekali malam ini.' };
    }
    return { ok: true };
  }

  const stageIdx = progress.currentStageIndex;
  const stage = spec.stages[stageIdx];
  if (!stage) {
    return { ok: false, reason: 'Semua tahap Pusaka ini sudah selesai.' };
  }

  if (!hasHeirloomMaterials(state.inventory, state.rareParts, spec, stageIdx)) {
    return { ok: false, reason: 'Bahan komponen untuk tahap ini belum mencukupi.' };
  }

  if (mode === 'MORNING') {
    if (state.heirloomStageDoneMorningDay === state.day) {
      return { ok: false, reason: 'Batas 1 tahap restorasi sore per hari sudah terpakai.' };
    }
    if (!state.settings.zenMode && state.focus < stage.focusCostEvening) {
      return { ok: false, reason: `Fokus kurang (butuh ${stage.focusCostEvening}).` };
    }
    return { ok: true };
  }

  // NIGHT mode
  if (!state.settings.zenMode && state.clockMinutes > 360 - stage.minutesNight) {
    return { ok: false, reason: 'Waktu malam hampir habis (butuh 30 menit jam bengkel).' };
  }
  return { ok: true };
}

export function recordHeirloomStageOutcome(
  progress: HeirloomProgressState,
  stageIndex: number,
  accuracy: number,
  day: number,
  isFreeRetry: boolean
): {
  nextProgress: HeirloomProgressState;
  justCompleted: boolean;
  newlyUnlockedFragmentTitles: string[];
} {
  const spec = getHeirloomById(progress.heirloomId);
  if (!spec) {
    return {
      nextProgress: progress,
      justCompleted: false,
      newlyUnlockedFragmentTitles: [],
    };
  }

  const cleanScore = Math.round(clamp(accuracy, 0, 100));
  const nextScores = [...progress.stageScores];
  let nextStageIndex = progress.currentStageIndex;
  const nextRetries = [...progress.retriedStagesTonight];
  const newlyUnlockedFragmentTitles: string[] = [];

  if (isFreeRetry) {
    const prevScore = nextScores[stageIndex] ?? 0;
    nextScores[stageIndex] = Math.max(prevScore, cleanScore);
    if (!nextRetries.includes(stageIndex)) {
      nextRetries.push(stageIndex);
    }
  } else {
    nextScores[stageIndex] = cleanScore;
    nextStageIndex = Math.min(spec.stages.length, Math.max(progress.currentStageIndex, stageIndex + 1));
    for (const frag of spec.storyFragments) {
      if (frag.stageIndex === stageIndex) {
        newlyUnlockedFragmentTitles.push(frag.title);
      }
    }
  }

  const finishedAll = nextStageIndex >= spec.stages.length && nextScores.length >= spec.stages.length;
  const lusterScore = computeHeirloomLuster(nextScores, spec);
  const grade = finishedAll ? computeHeirloomGrade(lusterScore) : null;

  const nextProgress: HeirloomProgressState = {
    ...progress,
    status: finishedAll ? 'COMPLETED' : progress.status,
    currentStageIndex: nextStageIndex,
    stageScores: nextScores,
    retriedStagesTonight: nextRetries,
    lusterScore,
    grade,
    completedDay: finishedAll ? (progress.completedDay ?? day) : null,
    curtainLifted: progress.curtainLifted,
  };

  return {
    nextProgress,
    justCompleted: finishedAll && progress.status !== 'COMPLETED',
    newlyUnlockedFragmentTitles,
  };
}

export function resetHeirloomNightRetries(
  heirlooms: Record<string, HeirloomProgressState>
): Record<string, HeirloomProgressState> {
  const next: Record<string, HeirloomProgressState> = {};
  for (const [id, entry] of Object.entries(heirlooms)) {
    next[id] = {
      ...entry,
      retriedStagesTonight: [],
    };
  }
  return next;
}

export function pickEligibleHeirloomToUnlock(
  day: number,
  ownedHeirloomIds: readonly string[],
  preferredSource?: HeirloomSpec['unlockSource']
): HeirloomSpec | undefined {
  if (day < HEIRLOOM_BALANCE.unlockDay) return undefined;
  const owned = new Set(ownedHeirloomIds);
  const candidates = HEIRLOOMS_CATALOG.filter(
    (h) => h.minDay <= day && !owned.has(h.id)
  );
  if (preferredSource) {
    const exact = candidates.find((h) => h.unlockSource === preferredSource);
    if (exact) return exact;
  }
  return candidates[0];
}
