import { EXAM_BALANCE } from '../data/balance';
import { EXAM_BY_ID, EXAM_CATALOG } from '../data/exams';
import { PRIMARY_TWELVE_MODULES } from '../data/techniques';
import { computeModuleMasteryRank } from './MasteryEngine';
import {
  ExamAttemptRecord,
  ExamGrade,
  ExamSpec,
  ExamTierId,
  GhostReplayData,
  MiniGameType,
  RepairModule,
  TechnicianTitle,
} from '../types/game';
import { clamp } from '../utils/math';
import { createSeededRng } from '../utils/rng';

export type ExamBotProfile = 'PEMULA' | 'BIASA' | 'AHLI';

const TITLE_RANK_ORDER: readonly TechnicianTitle[] = [
  'Pratama',
  'Madya',
  'Utama',
  'Ahli',
  'Master',
];

export function compareTechnicianTitles(
  a: TechnicianTitle | null | undefined,
  b: TechnicianTitle | null | undefined
): TechnicianTitle | null {
  if (!a) return b ?? null;
  if (!b) return a;
  return TITLE_RANK_ORDER.indexOf(a) >= TITLE_RANK_ORDER.indexOf(b) ? a : b;
}

export function isExamUnlocked(
  spec: ExamSpec,
  params: {
    level: number;
    masteryXp?: Record<string, number>;
    records?: Partial<Record<ExamTierId, ExamAttemptRecord>>;
  }
): { unlocked: boolean; reason?: string } {
  const prevSpec = EXAM_CATALOG.find((e) => e.orderIndex === spec.orderIndex - 1);
  if (prevSpec) {
    const prevRec = params.records?.[prevSpec.id];
    if (!prevRec || prevRec.bestGrade === 'BELUM_LULUS') {
      return {
        unlocked: false,
        reason: `Luluskan ${prevSpec.name.split(':')[0]} lebih dulu.`,
      };
    }
  }
  if (params.level < spec.unlockLevel) {
    return {
      unlocked: false,
      reason: `Terbuka pada Level Bengkel ${spec.unlockLevel} (saat ini Lv.${params.level}).`,
    };
  }
  if (spec.requireMastery3AllPrimary) {
    const lagging = PRIMARY_TWELVE_MODULES.filter(
      (mod) => computeModuleMasteryRank(params.masteryXp?.[mod] ?? 0) < 3
    );
    if (lagging.length > 0) {
      return {
        unlocked: false,
        reason: `Perlu Peringkat Penguasaan 3 pada seluruh 12 modul utama (tersisa ${lagging.length} modul).`,
      };
    }
  }
  return { unlocked: true };
}

export function gradeExamScore(score: number): ExamGrade {
  if (score >= EXAM_BALANCE.sempurnaThreshold) return 'SEMPURNA';
  if (score >= EXAM_BALANCE.cumLaudeThreshold) return 'CUM_LAUDE';
  if (score >= EXAM_BALANCE.passThreshold) return 'LULUS';
  return 'BELUM_LULUS';
}

export function computeExamScore(params: {
  moduleAccuracies: readonly number[];
  cleanlinessScores: readonly number[];
  efficiencyScores: readonly number[];
  includesMiniCase?: boolean;
  miniCaseCorrect?: boolean;
  usedFriendlyAssist?: boolean;
}): {
  finalScore: number;
  grade: ExamGrade;
  passed: boolean;
  breakdown: {
    accuracyAvg: number;
    cleanlinessAvg: number;
    efficiencyAvg: number;
    caseDelta: number;
    assistMultiplier: number;
  };
} {
  const avg = (arr: readonly number[], fallback: number) =>
    arr.length > 0 ? arr.reduce((s, n) => s + clamp(n, 0, 100), 0) / arr.length : fallback;

  const accuracyAvg = Math.round(avg(params.moduleAccuracies, 0) * 10) / 10;
  const cleanlinessAvg = Math.round(avg(params.cleanlinessScores, 100) * 10) / 10;
  const efficiencyAvg = Math.round(avg(params.efficiencyScores, 85) * 10) / 10;

  const weighted =
    accuracyAvg * EXAM_BALANCE.weights.accuracy +
    cleanlinessAvg * EXAM_BALANCE.weights.cleanliness +
    efficiencyAvg * EXAM_BALANCE.weights.efficiency;

  const caseDelta = params.includesMiniCase
    ? params.miniCaseCorrect
      ? 4
      : -4
    : 0;
  const assistMultiplier = params.usedFriendlyAssist
    ? EXAM_BALANCE.friendlyAssistMultiplier
    : 1;

  const finalScore = Math.round(clamp((weighted + caseDelta) * assistMultiplier, 0, 100));
  const grade = gradeExamScore(finalScore);
  return {
    finalScore,
    grade,
    passed: grade !== 'BELUM_LULUS',
    breakdown: {
      accuracyAvg,
      cleanlinessAvg,
      efficiencyAvg,
      caseDelta,
      assistMultiplier,
    },
  };
}

export function buildExamModuleSpec(
  spec: ExamSpec,
  stepIndex: number,
  isPracticeMode = false
): RepairModule {
  const m = spec.modules[stepIndex] ?? spec.modules[0];
  return {
    id: `exam_${spec.id}_${isPracticeMode ? 'prac' : 'real'}_${stepIndex}`,
    label: `${spec.name.split(':')[0]} · Tahap ${stepIndex + 1}`,
    type: m.moduleType,
    variant: m.variant,
    moduleSeed: spec.fixedSeed + stepIndex * 131 + (isPracticeMode ? 7000 : 0),
    position: { x: 50, y: 50 },
    difficulty: m.difficulty,
    isDiagnosed: true,
    isCompleted: false,
    accuracyScore: 0,
  };
}

/**
 * Membangkitkan performa kalibrasi bot terkalibrasi (Pemula/Biasa/Ahli) secara deterministik
 * untuk pengujian keseimbangan ujian & target hantu pembanding di Latihan Ujian.
 */
export function simulateBotExamAttempt(params: {
  examId: ExamTierId;
  profile: ExamBotProfile;
  seed: number;
}): {
  finalScore: number;
  grade: ExamGrade;
  passed: boolean;
  moduleAccuracies: number[];
} {
  const spec = EXAM_BY_ID[params.examId];
  const rng = createSeededRng(params.seed + spec.fixedSeed);
  const diffOffset = (spec.orderIndex - 1) * 2.5;

  const configByProfile: Record<
    ExamBotProfile,
    { baseAcc: number; accSpread: number; clean: number; eff: number }
  > = {
    PEMULA: { baseAcc: 64 - diffOffset * 0.5, accSpread: 26, clean: 75, eff: 68 },
    BIASA: { baseAcc: 69 - diffOffset * 0.4, accSpread: 18, clean: 85, eff: 78 },
    AHLI: { baseAcc: 92 - diffOffset * 0.25, accSpread: 9, clean: 97, eff: 94 },
  };
  const cfg = configByProfile[params.profile];

  const moduleAccuracies: number[] = [];
  const cleanlinessScores: number[] = [];
  const efficiencyScores: number[] = [];

  for (let i = 0; i < spec.modules.length; i += 1) {
    // Distribusi triangular terpusat di baseAcc
    const tri = rng() + rng() - 1;
    const acc = Math.round(clamp(cfg.baseAcc + tri * cfg.accSpread, 25, 100));
    const clean = Math.round(clamp(cfg.clean + (rng() - 0.5) * 10, 40, 100));
    const eff = Math.round(clamp(cfg.eff + (rng() - 0.5) * 12, 35, 100));
    moduleAccuracies.push(acc);
    cleanlinessScores.push(clean);
    efficiencyScores.push(eff);
  }

  const miniCaseCorrect = spec.includesMiniCase
    ? params.profile === 'AHLI'
      ? rng() < 0.94
      : params.profile === 'BIASA'
        ? rng() < 0.72
        : rng() < 0.45
    : undefined;

  const evalRes = computeExamScore({
    moduleAccuracies,
    cleanlinessScores,
    efficiencyScores,
    includesMiniCase: spec.includesMiniCase,
    miniCaseCorrect,
    usedFriendlyAssist: false,
  });

  return {
    finalScore: evalRes.finalScore,
    grade: evalRes.grade,
    passed: evalRes.passed,
    moduleAccuracies,
  };
}

export function buildExamCalibrationGhostReplay(params: {
  examId: ExamTierId;
  stepIndex: number;
  profile: 'BIASA' | 'AHLI';
}): GhostReplayData {
  const spec = EXAM_BY_ID[params.examId];
  const mod = spec.modules[params.stepIndex] ?? spec.modules[0];
  const modSeed = spec.fixedSeed + params.stepIndex * 131;
  const rng = createSeededRng(modSeed + (params.profile === 'AHLI' ? 99 : 41));
  const targetDurationMs = params.profile === 'AHLI' ? 14_500 : 21_000;
  const targetAcc = params.profile === 'AHLI' ? 94 : 76;

  const samples = Array.from({ length: 14 }, (_, idx) => {
    const tNorm = idx / 13;
    return {
      dtMs: Math.round(tNorm * targetDurationMs),
      x: Math.round(clamp(0.18 + tNorm * 0.64 + (rng() - 0.5) * 0.14, 0.08, 0.92) * 1000) / 1000,
      y: Math.round(clamp(0.32 + Math.sin(tNorm * 5) * 0.24, 0.1, 0.9) * 1000) / 1000,
      event: idx === 0 ? ('DOWN' as const) : idx === 13 ? ('SNAP' as const) : ('MOVE' as const),
    };
  });

  return {
    version: 1,
    seed: modSeed,
    moduleType: mod.moduleType as MiniGameType,
    variant: mod.variant,
    accuracy: targetAcc,
    durationMs: targetDurationMs,
    flawless: params.profile === 'AHLI',
    recordedAtDay: 1,
    samples,
  };
}
