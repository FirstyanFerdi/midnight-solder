import { describe, expect, it } from 'vitest';
import { STORY_DIALOGUES } from '../src/data/dialogue';
import { pickNextTeguhArcNode } from '../src/data/dialogue/teguh';
import { LETTERS_BY_ID, validateLettersRegistry } from '../src/data/letters';
import { STORY_FLAGS } from '../src/data/storyFlags';
import {
  pickTeguhExamComment,
  TEGUH_EXAM_COMMENTS,
  validateTeguhCommentsCatalog,
} from '../src/data/teguhComments';
import { useGameStore } from '../src/store/useGameStore';

describe('Pak Haji Teguh, 80+ Komentar Penguji, Surat & Hadiah Ujian (M8)', () => {
  it('katalog >= 80 komentar Pak Teguh & 5 surat sertifikat lolos validasi otomatis', () => {
    const valComments = validateTeguhCommentsCatalog();
    expect(valComments.valid).toBe(true);
    expect(valComments.errors).toEqual([]);
    expect(TEGUH_EXAM_COMMENTS.length).toBeGreaterThanOrEqual(80);

    const valLetters = validateLettersRegistry();
    expect(valLetters).toEqual([]);
    for (const lid of [
      'letter_exam_dasar',
      'letter_exam_presisi',
      'letter_exam_teliti',
      'letter_exam_warisan',
      'letter_exam_master',
    ]) {
      expect(LETTERS_BY_ID[lid]).toBeDefined();
      expect(LETTERS_BY_ID[lid].senderId).toBe('char_teguh');
    }
  });

  it('mini-arc 2 babak Pak Haji Teguh terdaftar di StoryEngine & tidak mengulang komentar sebelum habis', () => {
    expect(STORY_DIALOGUES.teguh_arc_1).toBeDefined();
    expect(STORY_DIALOGUES.teguh_arc_2).toBeDefined();

    const seen: string[] = [];
    for (let i = 0; i < 12; i += 1) {
      const picked = pickTeguhExamComment({
        grade: 'LULUS',
        usedFriendlyAssist: false,
        seed: 500 + i * 7,
        seenIds: seen,
      });
      expect(seen).not.toContain(picked.id);
      seen.push(picked.id);
    }

    const store = useGameStore.getState();
    store.startNewGame('NORMAL');
    useGameStore.setState({ level: 10 });

    // Lulus Ujian PRESISI -> dapat skin_solder_brass & surat terjadwal & komentar Teguh tercatat
    const resPres = useGameStore.getState().recordExamAttemptResult({
      examId: 'PRESISI',
      moduleAccuracies: [94, 92, 95],
      cleanlinessScores: [100, 100, 100],
      efficiencyScores: [92, 94, 95],
      usedFriendlyAssist: false,
    });
    expect(resPres.passed).toBe(true);
    expect(resPres.teguhComment.length).toBeGreaterThan(15);

    const afterPres = useGameStore.getState();
    expect(afterPres.toolSkins.SOLDER).toBe('skin_solder_brass');
    expect(afterPres.examState.teguhCommentsSeen.length).toBeGreaterThanOrEqual(1);
    expect(
      afterPres.mailbox.scheduledDeliveries.some((d) => d.letterId === 'letter_exam_presisi')
    ).toBe(true);

    // Mini-arc tahap 1 siap dipicu
    expect(pickNextTeguhArcNode(afterPres.examState, afterPres.storyFlags)).toBe('teguh_arc_1');
    expect(afterPres.triggerTeguhArcIfPending()).toBe(true);

    useGameStore.getState().advanceStoryNode('siap_uji');
    expect(useGameStore.getState().storyFlags[STORY_FLAGS.TEGUH_ARC_1_DONE]).toBe(true);

    // Lulus TELITI & WARISAN -> dapat slot teknik, cetak biru, lalu arc tahap 2
    useGameStore.getState().recordExamAttemptResult({
      examId: 'TELITI',
      moduleAccuracies: [95, 95, 95],
      cleanlinessScores: [100, 100, 100],
      efficiencyScores: [95, 95, 95],
      miniCaseCorrect: true,
      usedFriendlyAssist: false,
    });
    useGameStore.getState().recordExamAttemptResult({
      examId: 'WARISAN',
      moduleAccuracies: [95, 95, 95],
      cleanlinessScores: [100, 100, 100],
      efficiencyScores: [95, 95, 95],
      usedFriendlyAssist: false,
    });
    const afterWar = useGameStore.getState();
    expect(afterWar.examState.extraTechniqueSlotFromExam).toBe(1);
    expect(afterWar.blueprintsUnlocked).toContain('bp_detektor_kucing');
    expect(pickNextTeguhArcNode(afterWar.examState, afterWar.storyFlags)).toBe('teguh_arc_2');
  });
});
