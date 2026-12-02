import { ACHIEVEMENTS, AchievementDefinition } from '../data/achievements';
import { GameState } from '../types/game';

export interface EvaluateAchievementsResult {
  nextUnlockedIds: string[];
  newlyUnlocked: AchievementDefinition[];
}

export function evaluateAchievements(state: GameState): EvaluateAchievementsResult {
  const existing = new Set(state.achievements);
  const newlyUnlocked: AchievementDefinition[] = [];

  for (const def of ACHIEVEMENTS) {
    if (!existing.has(def.id) && def.rule(state)) {
      existing.add(def.id);
      newlyUnlocked.push(def);
    }
  }

  return {
    nextUnlockedIds: [...existing],
    newlyUnlocked,
  };
}

export function validateAchievementsRegistry(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (ACHIEVEMENTS.length < 40) {
    errors.push(`Jumlah lencana minimal 40, saat ini ${ACHIEVEMENTS.length}.`);
  }

  const ids = new Set<string>();
  for (const item of ACHIEVEMENTS) {
    if (ids.has(item.id)) errors.push(`ID lencana duplikat: ${item.id}`);
    ids.add(item.id);
    if (!item.name.trim() || !item.description.trim()) {
      errors.push(`Lencana ${item.id} memiliki teks kosong.`);
    }
  }

  return { valid: errors.length === 0, errors };
}
