import { describe, expect, it } from 'vitest';
import { EXAM_BALANCE } from '../src/data/balance';
import { EXAM_BY_ID, EXAM_CATALOG, validateExamsCatalog } from '../src/data/exams';
import {
  buildExamCalibrationGhostReplay,
  buildExamModuleSpec,
  computeExamScore,
  gradeExamScore,
  isExamUnlocked,
  simulateBotExamAttempt,
} from '../src/engine/ExamEngine';
import { useGameStore } from '../src/store/useGameStore';

describe('ExamEngine, 5 Ujian Seed Tetap & Kalibrasi Bot (M7)', () => {
  it('katalog 5 ujian sertifikasi lolos validasi otomatis & syarat unlock bertahap sah', () => {
    const res = validateExamsCatalog();
    expect(res.valid).toBe(true);
    expect(res.errors).toEqual([]);
    expect(EXAM_CATALOG).toHaveLength(5);

    expect(isExamUnlocked(EXAM_BY_ID.DASAR, { level: 2 }).unlocked).toBe(false);
    expect(isExamUnlocked(EXAM_BY_ID.DASAR, { level: 3 }).unlocked).toBe(true);
    expect(isExamUnlocked(EXAM_BY_ID.PRESISI, { level: 5 }).unlocked).toBe(false);
    expect(
      isExamUnlocked(EXAM_BY_ID.PRESISI, {
        level: 5,
        records: {
          DASAR: {
            examId: 'DASAR',
            bestScore: 76,
            bestGrade: 'LULUS',
            attempts: 1,
            passedDay: 4,
            friendlyAssistUsed: false,
          },
        },
      }).unlocked
    ).toBe(true);

    // Seed modul ujian deterministik identik antara sesi ujian resmi
    const mA = buildExamModuleSpec(EXAM_BY_ID.DASAR, 0, false);
    const mB = buildExamModuleSpec(EXAM_BY_ID.DASAR, 0, false);
    expect(mA.moduleSeed).toBe(mB.moduleSeed);
    expect(buildExamCalibrationGhostReplay({ examId: 'DASAR', stepIndex: 0, profile: 'AHLI' }).samples.length).toBeGreaterThanOrEqual(10);
  });

  it('penilaian berbobot dan pengali Ujian Ramah (x0.88) akurat pada semua ambang grade', () => {
    expect(gradeExamScore(69)).toBe('BELUM_LULUS');
    expect(gradeExamScore(70)).toBe('LULUS');
    expect(gradeExamScore(84)).toBe('CUM_LAUDE');
    expect(gradeExamScore(93)).toBe('SEMPURNA');

    const perfect = computeExamScore({
      moduleAccuracies: [100, 100, 100],
      cleanlinessScores: [100, 100, 100],
      efficiencyScores: [100, 100, 100],
    });
    expect(perfect.finalScore).toBe(100);
    expect(perfect.grade).toBe('SEMPURNA');

    const friendly = computeExamScore({
      moduleAccuracies: [100, 100, 100],
      cleanlinessScores: [100, 100, 100],
      efficiencyScores: [100, 100, 100],
      usedFriendlyAssist: true,
    });
    expect(friendly.finalScore).toBe(Math.round(100 * EXAM_BALANCE.friendlyAssistMultiplier));
    expect(friendly.grade).toBe('CUM_LAUDE');
    expect(friendly.passed).toBe(true);
  });

  it('kalibrasi 500 simulasi bot pada Ujian DASAR memenuhi target Pemula (15-35%), Biasa (>=60%), Ahli (>=95%)', () => {
    const N = 500;
    let passPemula = 0;
    let passBiasa = 0;
    let passAhli = 0;

    for (let i = 1; i <= N; i += 1) {
      if (simulateBotExamAttempt({ examId: 'DASAR', profile: 'PEMULA', seed: i * 17 }).passed) {
        passPemula += 1;
      }
      if (simulateBotExamAttempt({ examId: 'DASAR', profile: 'BIASA', seed: i * 17 }).passed) {
        passBiasa += 1;
      }
      if (simulateBotExamAttempt({ examId: 'DASAR', profile: 'AHLI', seed: i * 17 }).passed) {
        passAhli += 1;
      }
    }

    const ratePemula = passPemula / N;
    const rateBiasa = passBiasa / N;
    const rateAhli = passAhli / N;

    expect(ratePemula).toBeGreaterThanOrEqual(EXAM_BALANCE.botTargetPassRatesDasar.pemulaMin);
    expect(ratePemula).toBeLessThanOrEqual(EXAM_BALANCE.botTargetPassRatesDasar.pemulaMax);
    expect(rateBiasa).toBeGreaterThanOrEqual(EXAM_BALANCE.botTargetPassRatesDasar.biasaMin);
    expect(rateAhli).toBeGreaterThanOrEqual(EXAM_BALANCE.botTargetPassRatesDasar.ahliMin);
  });

  it('store recordExamAttemptResult membuka gelar, sertifikat denah, dan bebas ulang tanpa penalti saat gagal', () => {
    const store = useGameStore.getState();
    store.startNewGame('NORMAL');
    useGameStore.setState({ level: 5, money: 150_000, reputation: 10 });

    const failOut = store.recordExamAttemptResult({
      examId: 'DASAR',
      moduleAccuracies: [45, 50, 48],
      cleanlinessScores: [60, 60, 60],
      efficiencyScores: [50, 50, 50],
      usedFriendlyAssist: false,
    });
    expect(failOut.passed).toBe(false);
    expect(useGameStore.getState().money).toBe(150_000);
    expect(useGameStore.getState().reputation).toBe(10);

    const passOut = useGameStore.getState().recordExamAttemptResult({
      examId: 'DASAR',
      moduleAccuracies: [95, 92, 96],
      cleanlinessScores: [100, 100, 100],
      efficiencyScores: [92, 90, 95],
      usedFriendlyAssist: false,
    });
    expect(passOut.passed).toBe(true);
    const st = useGameStore.getState();
    expect(st.examState.highestTitle).toBe('Pratama');
    expect(st.examState.unlockedCertificates).toContain('DASAR');
    expect(st.layout.ownedFurnitureIds).toContain('furn_sertifikat_dasar');
    expect(st.featureTelemetry.examAttemptsTotal).toBe(2);
    expect(st.featureTelemetry.examPassesTotal).toBe(1);
  });
});
