import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { validateSpriteRegistry } from '../src/art/SpriteFactory';
import { STUDENT_SPRITES } from '../src/art/sprites/studentSprites';
import { NIGHT_CLASS_BALANCE } from '../src/data/balance';
import { FURNITURE_BY_ID } from '../src/data/furniture';
import { CLASS_STUDENTS } from '../src/data/students';
import {
  computeClassPassiveBonuses,
  createDefaultClassState,
  isNightClassUnlocked,
  runNightClassSession,
  runStudentExamSimulation,
} from '../src/engine/ClassEngine';
import { getEffectiveStats } from '../src/engine/UpgradeEngine';
import { NightClassModal } from '../src/components/shop/NightClassModal';
import { ClassTeachApproach } from '../src/types/game';

describe('ClassEngine, Warga Terampil & UI Kelas Malam (M11)', () => {
  it('menyediakan 4 murid (termasuk Asisten Dimas), 3 babak mini-arc, furnitur proyek valid & sprite terverifikasi', () => {
    expect(CLASS_STUDENTS.length).toBe(NIGHT_CLASS_BALANCE.studentsCount);
    expect(STUDENT_SPRITES.length).toBe(4);
    expect(validateSpriteRegistry(STUDENT_SPRITES)).toEqual([]);

    for (const st of CLASS_STUDENTS) {
      expect(st.arcActs.length).toBe(3);
      expect(st.guidanceSessions.length).toBe(3);
      expect(FURNITURE_BY_ID[st.project.rewardFurnitureId]).toBeDefined();
      expect(/korslet\s+kenangan/i.test(`${st.name} ${st.project.title}`)).toBe(false);
    }

    expect(isNightClassUnlocked({ day: 5, level: 2 })).toBe(false);
    expect(isNightClassUnlocked({ day: 6, level: 2 })).toBe(true);
    expect(isNightClassUnlocked({ day: 2, level: 4 })).toBe(true);
    expect(isNightClassUnlocked({ day: 1, level: 1, showAllFeatures: true })).toBe(true);
  });

  it('uji bot: ketiga pendekatan (DEMONSTRASI, BIMBINGAN, PROYEK_KECIL) seimbang dan 0 murid gagal/keluar', () => {
    const approaches: ClassTeachApproach[] = ['DEMONSTRASI', 'BIMBINGAN', 'PROYEK_KECIL'];
    const sessionsToGraduate: Record<ClassTeachApproach, number> = {
      DEMONSTRASI: 0,
      BIMBINGAN: 0,
      PROYEK_KECIL: 0,
    };

    for (const app of approaches) {
      let state = createDefaultClassState();
      let sessions = 0;
      while (!state.students.stud_sinta.graduatedSkilledCitizen && sessions < 15) {
        const res = runNightClassSession(state, {
          studentId: 'stud_sinta',
          approach: app,
          day: 6 + sessions,
          accuracy: app === 'DEMONSTRASI' ? 75 : undefined,
        });
        expect(res).not.toBeNull();
        state = res!.nextState;
        sessions += 1;
      }
      expect(state.students.stud_sinta.graduatedSkilledCitizen).toBe(true);
      expect(state.students.stud_sinta.arcStage).toBe(3);
      expect(Object.keys(state.students).length).toBe(4);
      sessionsToGraduate[app] = sessions;
    }

    const vals = Object.values(sessionsToGraduate);
    expect(Math.max(...vals) / Math.min(...vals)).toBeLessThanOrEqual(1.35);

    // Uji fail-forward keras: demonstrasi akurasi 0% tetap menaikkan kemahiran tanpa penalti
    const zeroFail = runNightClassSession(createDefaultClassState(), {
      studentId: 'stud_bayu',
      approach: 'DEMONSTRASI',
      day: 7,
      accuracy: 0,
    });
    expect(zeroFail).not.toBeNull();
    expect(zeroFail!.skillGained).toBeGreaterThanOrEqual(5);
  });

  it('membatasi bonus pasif kolektif <= +8% (maxPassiveBonusCap) di UpgradeEngine & melacak Dimas TA + simulasi ujian', () => {
    let state = createDefaultClassState();
    for (let i = 0; i < CLASS_STUDENTS.length; i += 1) {
      const st = CLASS_STUDENTS[i]!;
      for (let s = 0; s < 5; s += 1) {
        const out = runNightClassSession(state, {
          studentId: st.id,
          approach: 'PROYEK_KECIL',
          day: 6 + i * 10 + s,
        });
        if (out) state = out.nextState;
      }
    }

    expect(state.skilledCitizensCount).toBe(4);
    expect(state.dimasAssistantRank).toBe(3);

    const bonuses = computeClassPassiveBonuses(state);
    expect(bonuses.patienceBonus).toBeLessThanOrEqual(NIGHT_CLASS_BALANCE.maxPassiveBonusCap);
    expect(bonuses.xpBonusRate).toBeLessThanOrEqual(NIGHT_CLASS_BALANCE.maxPassiveBonusCap);
    expect(bonuses.researchNoteChanceBonus).toBeLessThanOrEqual(
      NIGHT_CLASS_BALANCE.maxPassiveBonusCap
    );

    const baseStats = getEffectiveStats([]);
    const classBoosted = getEffectiveStats([], 0, {
      classPatienceBonus: 0.5, // uji bahwa cap keras mencegah > 0.08
      classXpBonusRate: 0.5,
    });
    expect(classBoosted.customerPatienceMultiplier - baseStats.customerPatienceMultiplier).toBeLessThanOrEqual(
      NIGHT_CLASS_BALANCE.maxPassiveBonusCap + 0.001
    );
    expect(classBoosted.styleXpBonusMultiplier - baseStats.styleXpBonusMultiplier).toBeLessThanOrEqual(
      NIGHT_CLASS_BALANCE.maxPassiveBonusCap + 0.001
    );

    const sim = runStudentExamSimulation(state, 'stud_nisa', 303, 18);
    expect(sim.score).toBeGreaterThanOrEqual(70);
    expect(sim.passed).toBe(true);
    expect(sim.nextState.examSimulationsPassed).toBe(1);

    const html = renderToStaticMarkup(
      createElement(NightClassModal, { isOpen: true, onClose: () => {} })
    );
    expect(html).toContain('Kelas Malam');
    expect(html).toContain('Dimas Pradipta');
  });
});
