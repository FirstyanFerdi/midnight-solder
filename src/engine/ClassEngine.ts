import { NIGHT_CLASS_BALANCE } from '../data/balance';
import { CLASS_STUDENTS, CLASS_STUDENTS_BY_ID, ClassStudentSpec } from '../data/students';
import {
  ClassRuntimeState,
  ClassStudentId,
  ClassTeachApproach,
  StudentProgressEntry,
} from '../types/game';
import { clamp } from '../utils/math';
import { createSeededRng } from '../utils/rng';

export function createDefaultStudentEntry(id: ClassStudentId): StudentProgressEntry {
  return {
    studentId: id,
    skillPoints: 0,
    arcStage: 0,
    sessionsCount: 0,
    approachesUsed: {
      DEMONSTRASI: 0,
      BIMBINGAN: 0,
      PROYEK_KECIL: 0,
    },
    graduatedSkilledCitizen: false,
    lastLessonDay: 0,
    projectCompletedId: null,
    examSimScore: 0,
  };
}

export function createDefaultClassState(): ClassRuntimeState {
  return {
    unlocked: false,
    students: {
      stud_dimas: createDefaultStudentEntry('stud_dimas'),
      stud_sinta: createDefaultStudentEntry('stud_sinta'),
      stud_bayu: createDefaultStudentEntry('stud_bayu'),
      stud_nisa: createDefaultStudentEntry('stud_nisa'),
    },
    sessionsHeldTotal: 0,
    sessionsTodayDay: 0,
    dimasAssistantRank: 0,
    skilledCitizensCount: 0,
    studentProjectsCompleted: [],
    examSimulationsPassed: 0,
  };
}

export function isNightClassUnlocked(params: {
  day: number;
  level: number;
  showAllFeatures?: boolean;
}): boolean {
  if (params.showAllFeatures) return true;
  return (
    params.day >= NIGHT_CLASS_BALANCE.unlockDay ||
    params.level >= NIGHT_CLASS_BALANCE.unlockAltLevel
  );
}

export function canRunClassSessionToday(state: ClassRuntimeState, day: number): boolean {
  if (NIGHT_CLASS_BALANCE.sessionsPerNightMax <= 0) return false;
  return state.sessionsTodayDay < day;
}

export function computeStudentArcStage(skillPoints: number): 0 | 1 | 2 | 3 {
  if (skillPoints >= NIGHT_CLASS_BALANCE.graduatedThresholdSkill) return 3;
  if (skillPoints >= 16) return 2;
  if (skillPoints >= 6) return 1;
  return 0;
}

export function computeDimasAssistantRank(
  dimasSkill: number,
  skilledCitizensCount: number
): number {
  const combined = dimasSkill + skilledCitizensCount * 5;
  if (combined >= 40) return 3;
  if (combined >= 24) return 2;
  if (combined >= 10) return 1;
  return 0;
}

export interface ClassSessionOutcome {
  studentId: ClassStudentId;
  studentName: string;
  approach: ClassTeachApproach;
  skillGained: number;
  newSkillPoints: number;
  newlyGraduated: boolean;
  newArcActStage: 1 | 2 | 3 | null;
  projectUnlockedId: string | null;
  rewardFurnitureId: string | null;
  xpGain: number;
  gangWarmthGain: number;
  storyFlagUnlocked: string | null;
  feedbackText: string;
  nextState: ClassRuntimeState;
}

export function evaluateApproachGain(params: {
  approach: ClassTeachApproach;
  accuracy?: number;
  guidanceSkillGain?: number;
  dimasRank: number;
}): { skillGain: number; xpGain: number; gangWarmthGain: number } {
  const taBoost = params.dimasRank >= 2 ? 1 : 0;
  if (params.approach === 'DEMONSTRASI') {
    const acc = clamp(params.accuracy ?? 75, 0, 100);
    // Fail-forward: akurasi rendah sekalipun tetap memberi +5 poin belajar (maks +8)
    const skillGain = 5 + Math.round((acc / 100) * 3);
    return { skillGain, xpGain: 5, gangWarmthGain: 1 };
  }
  if (params.approach === 'BIMBINGAN') {
    const skillGain = clamp(params.guidanceSkillGain ?? 7, 5, 8);
    return { skillGain, xpGain: 4, gangWarmthGain: 2 };
  }
  // PROYEK_KECIL
  const skillGain = 7 + taBoost;
  return { skillGain, xpGain: 4, gangWarmthGain: 1 };
}

/**
 * Menjalankan satu sesi Kelas Malam secara murni.
 * Tidak pernah menghapus murid atau memberi hukuman gagal: setiap metode mengajar
 * maju seimbang menuju gelar Warga Terampil (`graduatedThresholdSkill = 30`).
 */
export function runNightClassSession(
  state: ClassRuntimeState,
  params: {
    studentId: ClassStudentId;
    approach: ClassTeachApproach;
    day: number;
    accuracy?: number;
    guidanceChoiceId?: string;
    ignoreDailyCap?: boolean;
  }
): ClassSessionOutcome | null {
  const spec: ClassStudentSpec | undefined = CLASS_STUDENTS_BY_ID[params.studentId];
  if (!spec) return null;
  if (!params.ignoreDailyCap && !canRunClassSessionToday(state, params.day)) {
    return null;
  }

  const prevEntry = state.students[params.studentId] ?? createDefaultStudentEntry(params.studentId);
  const chosenGuidance = spec.guidanceSessions
    .flatMap((g) => [...g.choices])
    .find((c) => c.id === params.guidanceChoiceId);

  const gains = evaluateApproachGain({
    approach: params.approach,
    accuracy: params.accuracy,
    guidanceSkillGain: chosenGuidance?.skillGain,
    dimasRank: state.dimasAssistantRank,
  });

  const newSkillPoints = prevEntry.skillPoints + gains.skillGain;
  const prevStage = prevEntry.arcStage;
  const computedStage = computeStudentArcStage(newSkillPoints);
  const nextStage = Math.max(prevStage, computedStage) as 0 | 1 | 2 | 3;
  const newlyGraduated =
    !prevEntry.graduatedSkilledCitizen &&
    newSkillPoints >= NIGHT_CLASS_BALANCE.graduatedThresholdSkill;

  const projectReady =
    prevEntry.projectCompletedId === null &&
    (params.approach === 'PROYEK_KECIL' || newSkillPoints >= 14);
  const projectUnlockedId = projectReady ? spec.project.id : null;
  const rewardFurnitureId = projectReady ? spec.project.rewardFurnitureId : null;

  const nextEntry: StudentProgressEntry = {
    ...prevEntry,
    skillPoints: newSkillPoints,
    arcStage: nextStage,
    sessionsCount: prevEntry.sessionsCount + 1,
    approachesUsed: {
      ...prevEntry.approachesUsed,
      [params.approach]: (prevEntry.approachesUsed[params.approach] ?? 0) + 1,
    },
    graduatedSkilledCitizen: prevEntry.graduatedSkilledCitizen || newlyGraduated,
    lastLessonDay: params.day,
    projectCompletedId: prevEntry.projectCompletedId ?? projectUnlockedId,
  };

  const nextStudents: Record<ClassStudentId, StudentProgressEntry> = {
    ...state.students,
    [params.studentId]: nextEntry,
  };

  const skilledCitizensCount = CLASS_STUDENTS.filter(
    (st) => nextStudents[st.id]?.graduatedSkilledCitizen
  ).length;
  const dimasRank = computeDimasAssistantRank(
    nextStudents.stud_dimas?.skillPoints ?? 0,
    skilledCitizensCount
  );

  const nextProjectsCompleted =
    projectUnlockedId && !state.studentProjectsCompleted.includes(projectUnlockedId)
      ? [...state.studentProjectsCompleted, projectUnlockedId]
      : state.studentProjectsCompleted;

  const nextState: ClassRuntimeState = {
    ...state,
    unlocked: true,
    students: nextStudents,
    sessionsHeldTotal: state.sessionsHeldTotal + 1,
    sessionsTodayDay: params.day,
    dimasAssistantRank: dimasRank,
    skilledCitizensCount,
    studentProjectsCompleted: nextProjectsCompleted,
  };

  const newArcActStage = nextStage > prevStage ? (nextStage as 1 | 2 | 3) : null;
  const storyFlagUnlocked =
    newlyGraduated && spec.storyFlagOnDone ? spec.storyFlagOnDone : null;

  const approachVerb =
    params.approach === 'DEMONSTRASI'
      ? 'Demonstrasi Praktik'
      : params.approach === 'BIMBINGAN'
        ? 'Bimbingan Dialog'
        : 'Proyek Kecil';

  const feedbackText = newlyGraduated
    ? `Selamat! ${spec.name} meraih gelar "${spec.skilledTitle}"!`
    : `${approachVerb} bersama ${spec.name}: +${gains.skillGain} Kemahiran (${newSkillPoints}/${NIGHT_CLASS_BALANCE.graduatedThresholdSkill}).`;

  return {
    studentId: params.studentId,
    studentName: spec.name,
    approach: params.approach,
    skillGained: gains.skillGain,
    newSkillPoints,
    newlyGraduated,
    newArcActStage,
    projectUnlockedId,
    rewardFurnitureId,
    xpGain: gains.xpGain,
    gangWarmthGain: gains.gangWarmthGain,
    storyFlagUnlocked,
    feedbackText,
    nextState,
  };
}

export function runStudentExamSimulation(
  state: ClassRuntimeState,
  studentId: ClassStudentId,
  seed: number,
  day: number
): {
  score: number;
  passed: boolean;
  summary: string;
  nextState: ClassRuntimeState;
} {
  const entry = state.students[studentId] ?? createDefaultStudentEntry(studentId);
  const spec = CLASS_STUDENTS_BY_ID[studentId];
  const rng = createSeededRng(seed + day * 103 + studentId.length * 41);
  const jitter = Math.round((rng() - 0.35) * 10);
  const rawScore = 58 + Math.round(entry.skillPoints * 1.15) + state.dimasAssistantRank * 3 + jitter;
  const score = clamp(rawScore, 60, 100);
  const passed = score >= 70;
  const prevBest = entry.examSimScore ?? 0;

  const nextStudents = {
    ...state.students,
    [studentId]: {
      ...entry,
      examSimScore: Math.max(prevBest, score),
    },
  };

  return {
    score,
    passed,
    summary: passed
      ? `${spec.name} lulus simulasi ujian (${score}/100) dengan percaya diri!`
      : `Simulasi ujian ${spec.name}: ${score}/100 — latihan santai berikutnya pasti makin mantap!`,
    nextState: {
      ...state,
      students: nextStudents,
      examSimulationsPassed:
        state.examSimulationsPassed + (passed && prevBest < 70 ? 1 : 0),
    },
  };
}

export function computeClassPassiveBonuses(classState: ClassRuntimeState | undefined): {
  patienceBonus: number;
  xpBonusRate: number;
  researchNoteChanceBonus: number;
} {
  if (!classState) {
    return { patienceBonus: 0, xpBonusRate: 0, researchNoteChanceBonus: 0 };
  }
  const skilledCount = Math.max(0, classState.skilledCitizensCount ?? 0);
  const dimasRank = Math.max(0, classState.dimasAssistantRank ?? 0);
  const cap = NIGHT_CLASS_BALANCE.maxPassiveBonusCap; // +8% keras

  return {
    patienceBonus: Math.round(clamp(skilledCount * 0.015 + dimasRank * 0.005, 0, cap) * 1000) / 1000,
    xpBonusRate: Math.round(clamp(skilledCount * 0.015 + dimasRank * 0.005, 0, cap) * 1000) / 1000,
    researchNoteChanceBonus: Math.round(clamp(skilledCount * 0.015, 0, cap) * 1000) / 1000,
  };
}
