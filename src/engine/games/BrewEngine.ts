import { BREW_BALANCE } from '../../data/balance';
import { BrewGrade, BrewVariantId, ModuleSpec } from '../../types/game';
import { clamp } from '../../utils/math';

export interface BrewRecipeSpec {
  id: BrewVariantId;
  name: string;
  subtitle: string;
  idealTempRatio: number; // 0..1
  tempBandWidth: number;
  idealPourRatio: number; // 0..1
  pourBandWidth: number;
  stirTargetCount: number;
  unlockHint: string;
}

export const BREW_RECIPES: Record<BrewVariantId, BrewRecipeSpec> = {
  KOPI_TUBRUK: {
    id: 'KOPI_TUBRUK',
    name: 'Kopi Tubruk Hujan',
    subtitle: 'Pekat hangat khas konter tengah malam',
    idealTempRatio: 0.72,
    tempBandWidth: 0.24,
    idealPourRatio: 0.68,
    pourBandWidth: 0.24,
    stirTargetCount: 4,
    unlockHint: 'Tersedia sejak hari pertama.',
  },
  TEH_TUBRUK: {
    id: 'TEH_TUBRUK',
    name: 'Teh Tubruk Melati',
    subtitle: 'Harum daun teh seduh perlahan dengan gula batu',
    idealTempRatio: 0.58,
    tempBandWidth: 0.22,
    idealPourRatio: 0.56,
    pourBandWidth: 0.22,
    stirTargetCount: 3,
    unlockHint: 'Terbuka lewat keakraban kedai Bu Sari (Affinity >= 3) atau Malam Minggu.',
  },
  WEDANG_JAHE: {
    id: 'WEDANG_JAHE',
    name: 'Wedang Jahe Bakar',
    subtitle: 'Rempah pedas manis pengusir dingin pukul dua',
    idealTempRatio: 0.82,
    tempBandWidth: 0.2,
    idealPourRatio: 0.76,
    pourBandWidth: 0.2,
    stirTargetCount: 5,
    unlockHint: 'Terbuka lewat Level Bengkel >= 3 atau Kehangatan Gang >= 10.',
  },
};

export interface BrewInstance {
  variant: BrewVariantId;
  recipe: BrewRecipeSpec;
  difficulty: 1 | 2 | 3;
  seed: number;
  idealTempRatio: number;
  tempTolerance: number;
  idealPourRatio: number;
  pourTolerance: number;
  stirTargetCount: number;
}

export function resolveBrewVariant(variant?: string): BrewVariantId {
  if (variant === 'TEH_TUBRUK' || variant === 'WEDANG_JAHE') return variant;
  return 'KOPI_TUBRUK';
}

/**
 * Generator murni & deterministik per seed untuk modul Ritual Seduh (BREW).
 * Dijamin selalu memiliki zona aman lebar dan dapat diselesaikan pada semua 3 tingkat kesulitan.
 */
export function generateBrewInstance(
  spec: ModuleSpec,
  rng: () => number
): BrewInstance {
  const variant = resolveBrewVariant(spec.variant);
  const baseRecipe = BREW_RECIPES[variant];
  const diffScale = spec.difficulty === 1 ? 1.15 : spec.difficulty === 3 ? 0.85 : 1.0;

  const tempJitter = (rng() - 0.5) * 0.1;
  const pourJitter = (rng() - 0.5) * 0.1;

  const idealTempRatio = clamp(
    Math.round((baseRecipe.idealTempRatio + tempJitter) * 100) / 100,
    0.3,
    0.88
  );
  const idealPourRatio = clamp(
    Math.round((baseRecipe.idealPourRatio + pourJitter) * 100) / 100,
    0.3,
    0.86
  );

  return {
    variant,
    recipe: baseRecipe,
    difficulty: spec.difficulty,
    seed: spec.seed,
    idealTempRatio,
    tempTolerance: Math.round(clamp(baseRecipe.tempBandWidth * diffScale, 0.14, 0.34) * 1000) / 1000,
    idealPourRatio,
    pourTolerance: Math.round(clamp(baseRecipe.pourBandWidth * diffScale, 0.14, 0.34) * 1000) / 1000,
    stirTargetCount: clamp(baseRecipe.stirTargetCount + (spec.difficulty === 3 ? 1 : 0), 3, 6),
  };
}

export interface BrewRawResult {
  tempRatio: number;
  idealTempRatio: number;
  tempTolerance: number;
  pourRatio: number;
  idealPourRatio: number;
  pourTolerance: number;
  stirsDone: number;
  stirTargetCount: number;
  usedAssist?: boolean;
}

/**
 * Fungsi murni penilai ketepatan Ritual Seduh (40..100, tanpa gagal total).
 */
export function computeBrewAccuracy(raw: BrewRawResult): number {
  const tempDiff = Math.abs(raw.tempRatio - raw.idealTempRatio);
  const tempFit = clamp(1 - Math.max(0, tempDiff - raw.tempTolerance * 0.25) / Math.max(0.08, raw.tempTolerance * 1.45), 0, 1);

  const pourDiff = Math.abs(raw.pourRatio - raw.idealPourRatio);
  const pourFit = clamp(1 - Math.max(0, pourDiff - raw.pourTolerance * 0.25) / Math.max(0.08, raw.pourTolerance * 1.45), 0, 1);

  const stirFit = clamp(raw.stirsDone / Math.max(1, raw.stirTargetCount), 0, 1);

  const weighted = (tempFit * 0.38 + pourFit * 0.38 + stirFit * 0.24) * 100;
  const assistPenalty = raw.usedAssist ? 6 : 0;
  return Math.round(clamp(weighted - assistPenalty, 40, 100));
}

export function gradeBrewAccuracy(accuracy: number): BrewGrade {
  if (accuracy >= BREW_BALANCE.grades.JUARA.minAccuracy) return 'JUARA';
  if (accuracy >= BREW_BALANCE.grades.MANTAP.minAccuracy) return 'MANTAP';
  return 'BIASA';
}

export function buildBrewBuffEffect(
  variant: BrewVariantId,
  accuracy: number,
  seduhanCermatRank = 0
) {
  const grade = gradeBrewAccuracy(accuracy);
  const tier = BREW_BALANCE.grades[grade];
  const extraPatience = Math.max(0, Math.min(3, seduhanCermatRank)) * 0.02;
  const extraAmbience = seduhanCermatRank >= 2 ? 1 : 0;
  return {
    variant,
    grade,
    remainingNights: 1,
    focusDecayScale: tier.focusDecayScale,
    patienceBonus: Math.round((tier.patienceBonus + extraPatience) * 1000) / 1000,
    ambienceBonus: tier.ambienceBonus + extraAmbience,
  };
}
