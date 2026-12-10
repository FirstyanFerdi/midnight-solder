import {
  FEATURE_UNLOCK_BY_ID,
  FEATURE_UNLOCK_RULES,
  FeatureId,
  FeatureUnlockRule,
} from '../data/featureUnlocks';
import { GameState } from '../types/game';

export type FeatureUnlockCheckState = Pick<
  GameState,
  'day' | 'level' | 'endlessMode' | 'ngPlusCount' | 'settings' | 'featureUnlocksSeen'
>;

export function isFeatureUnlocked(
  featureId: FeatureId,
  state: FeatureUnlockCheckState
): boolean {
  if (state.settings?.showAllFeatures) return true;
  if (state.endlessMode || (state.ngPlusCount ?? 0) > 0) return true;
  const rule = FEATURE_UNLOCK_BY_ID[featureId];
  if (!rule) return true;
  if (state.day >= rule.minDay) return true;
  if (rule.altMinLevel && state.level >= rule.altMinLevel) return true;
  return false;
}

export function getUnlockedFeatureIds(state: FeatureUnlockCheckState): FeatureId[] {
  return FEATURE_UNLOCK_RULES.filter((r) => isFeatureUnlocked(r.id, state)).map((r) => r.id);
}

export function getUnseenUnlockedFeatures(
  state: FeatureUnlockCheckState
): FeatureUnlockRule[] {
  const seenSet = new Set(state.featureUnlocksSeen ?? []);
  return FEATURE_UNLOCK_RULES.filter(
    (r) => r.minDay > 1 && isFeatureUnlocked(r.id, state) && !seenSet.has(r.id)
  );
}

export function getFeatureLockHint(featureId: FeatureId): string {
  const rule = FEATURE_UNLOCK_BY_ID[featureId];
  if (!rule) return 'Terbuka otomatis seiring progres.';
  if (rule.altMinLevel) {
    return `Terbuka di Hari ${rule.minDay} atau Level Bengkel ${rule.altMinLevel} (bisa dibuka semua di Pengaturan).`;
  }
  return `Terbuka di Hari ${rule.minDay} (bisa dibuka semua langsung di Pengaturan).`;
}
