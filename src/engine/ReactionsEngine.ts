import { CONTEXTUAL_REACTIONS, ContextualReaction, ReactionTag } from '../data/reactions';
import { classifyAmbienceTier } from './AmbienceEngine';
import { QualityTier, ShopThemeId, WeatherType, CustomerTrait } from '../types/game';
import { createSeededRng } from '../utils/rng';

export interface ReactionContextInput {
  shopTheme: ShopThemeId;
  ambienceScore: number;
  weather: WeatherType;
  hasDecorEquipped: boolean;
  hasCatBaut: boolean;
  hasTapePlaying: boolean;
  hasEtalaseHeirloom: boolean;
  hasCraftShelf?: boolean;
  flowLevel?: number;
  activeSeasonId?: string | null;
  lastResultTier?: QualityTier;
  customerTrait?: CustomerTrait;
  seed: number;
  interactionTick: number;
}

export const REACTION_NO_REPEAT_WINDOW = 10;

export function collectActiveReactionTags(input: ReactionContextInput): ReactionTag[] {
  const tier = classifyAmbienceTier(input.ambienceScore);
  const tags: ReactionTag[] = [
    `THEME:${input.shopTheme}`,
    `AMBIENCE:${tier}`,
    `WEATHER:${input.weather}`,
  ];
  if (input.hasDecorEquipped) tags.push('DECOR');
  if (input.hasCatBaut) tags.push('CAT_BAUT');
  if (input.hasTapePlaying) tags.push('TAPE_PLAYING');
  if (input.hasEtalaseHeirloom) tags.push('ETALASE_HEIRLOOM');
  if (input.hasCraftShelf) tags.push('CRAFT_SHELF');
  if ((input.flowLevel ?? 0) >= 3) tags.push('HIGH_FLOW');
  if (input.activeSeasonId) tags.push('SEASON_ACTIVE');
  if (input.lastResultTier === 'MASTERWORK' || input.lastResultTier === 'FUNCTIONAL') {
    tags.push('RESULT_GOOD');
  } else if (input.lastResultTier === 'SHODDY' || input.lastResultTier === 'BOTCHED') {
    tags.push('RESULT_RECOVER');
  }
  return tags;
}

export function pickContextualReaction(
  input: ReactionContextInput,
  recentHistoryIds: readonly string[]
): {
  reaction: ContextualReaction;
  nextHistoryIds: string[];
} {
  const activeTags = new Set(collectActiveReactionTags(input));
  const recentSet = new Set(recentHistoryIds.slice(-REACTION_NO_REPEAT_WINDOW));

  const matching = CONTEXTUAL_REACTIONS.filter((r) =>
    r.tags.some((t) => activeTags.has(t))
  );
  const poolBase = matching.length > 0 ? matching : CONTEXTUAL_REACTIONS;
  const freshPool = poolBase.filter((r) => !recentSet.has(r.id));
  const candidates = freshPool.length > 0 ? freshPool : poolBase;

  // Beri bobot sedikit lebih tinggi untuk kecocokan trait pelanggan & tag non-cuaca/kontekstual
  const weighted: ContextualReaction[] = [];
  for (const cand of candidates) {
    const traitHit =
      input.customerTrait && cand.preferredTraits?.includes(input.customerTrait);
    const weight = traitHit ? 3 : 1;
    for (let i = 0; i < weight; i++) {
      weighted.push(cand);
    }
  }

  const rng = createSeededRng(input.seed + input.interactionTick * 131 + 17);
  const picked =
    weighted[Math.floor(rng() * weighted.length)] ?? candidates[0] ?? CONTEXTUAL_REACTIONS[0];

  const nextHistoryIds = [
    ...recentHistoryIds.filter((id) => id !== picked.id),
    picked.id,
  ].slice(-REACTION_NO_REPEAT_WINDOW);

  return { reaction: picked, nextHistoryIds };
}
