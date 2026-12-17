import { describe, expect, it } from 'vitest';
import { BLUEPRINTS_BY_ID } from '../src/data/blueprints';
import { MYSTERY_CASE_BALANCE } from '../src/data/balance';
import { CASE_AUDIO_LIBRARY } from '../src/data/cases/audioLibrary';
import { MYSTERY_CASES_CATALOG, MYSTERY_CASES_BY_ID } from '../src/data/cases';
import { LETTERS_BY_ID } from '../src/data/letters';
import { MEMORIES_BY_ID } from '../src/data/memories';
import {
  activateTrialAndErrorFallback,
  areColdCasesUnlocked,
  computeDetectiveRank,
  createActiveMysteryCase,
  evaluateActiveCaseBoard,
  getDetectiveRankTitle,
  getEvidenceHypothesisRelation,
  investigateCaseWithTool,
  matchCaseAudioClue,
  rollCaseOfferForNight,
  solveCaseConstraints,
  submitCaseDeduction,
  toggleEliminateHypothesis,
  togglePinHypothesis,
  validateCasesCatalog,
} from '../src/engine/CaseEngine';
import { createInitialGameState } from '../src/engine/SaveManager';
import { useGameStore } from '../src/store/useGameStore';
import { MysteryCaseSpec } from '../src/types/game';

describe('CaseEngine & Constraint Solver (Kasus Misteri)', () => {
  it('validates audio library & full 24 standard + 6 cold cases catalog with constraint solver and linked memories/letters', () => {
    expect(CASE_AUDIO_LIBRARY.length).toBe(6);
    for (const audio of CASE_AUDIO_LIBRARY) {
      expect(audio.caption.startsWith('[')).toBe(true);
      expect(audio.smellProfile.length).toBeGreaterThan(10);
      expect(audio.baseFreqHz).toBeGreaterThan(0);
    }

    const res = validateCasesCatalog(MYSTERY_CASES_CATALOG, {
      minStandard: 24,
      minCold: 6,
    });
    expect(res.valid, res.errors.join('\n')).toBe(true);
    expect(res.errors).toEqual([]);
    for (const r of res.results) {
      expect(r.uniqueSolutionId).toBeTruthy();
      expect(r.minNonDecoyEvidenceToIsolate).toBeGreaterThanOrEqual(2);
      expect(r.toolsAvailable.length).toBeGreaterThanOrEqual(3);
    }

    const seenClosing = new Set<string>();
    for (const spec of MYSTERY_CASES_CATALOG) {
      expect(MEMORIES_BY_ID[spec.rewardMemoryId], `Memory ${spec.rewardMemoryId} wajib ada`).toBeDefined();
      if (spec.rewardBlueprintId) {
        expect(BLUEPRINTS_BY_ID[spec.rewardBlueprintId]).toBeDefined();
      }
      if (spec.letterId) {
        expect(LETTERS_BY_ID[spec.letterId]).toBeDefined();
      }
      const normClose = spec.closingStory.trim().toLowerCase();
      expect(seenClosing.has(normClose)).toBe(false);
      seenClosing.add(normClose);
    }
  });

  it('rejects ambiguous, contradictory, leaking, or insufficient-tool cases in constraint solver', () => {
    const base = MYSTERY_CASES_CATALOG[0];

    // 1. Ambigu (dua solusi tersisa karena kartu eliminasi dihapus)
    const ambiguous: MysteryCaseSpec = {
      ...base,
      id: 'bad_ambiguous',
      evidencePool: base.evidencePool.slice(0, 2),
    };
    expect(solveCaseConstraints(ambiguous).valid).toBe(false);

    // 2. Kontradiksi (bukti non-decoy mencoret jawaban yang benar)
    const contradictory: MysteryCaseSpec = {
      ...base,
      id: 'bad_contradiction',
      evidencePool: [
        ...base.evidencePool,
        {
          id: 'ev_bad_elim',
          tool: 'HISTORY',
          title: 'Kontradiksi',
          detailText: 'Catatan bertentangan.',
          supportsIds: [],
          weakensIds: [],
          eliminatesIds: [base.correctHypothesisId],
          costMinutes: 2,
        },
      ],
    };
    expect(solveCaseConstraints(contradictory).valid).toBe(false);

    // 3. Single-card spoiler (satu kartu langsung mencoret semua jawaban salah)
    const wrongIds = base.hypotheses
      .map((h) => h.id)
      .filter((id) => id !== base.correctHypothesisId);
    const spoilerCard: MysteryCaseSpec = {
      ...base,
      id: 'bad_single_spoiler',
      evidencePool: [
        {
          id: 'ev_one_shot',
          tool: 'INTERVIEW',
          title: 'Kartu Terlalu Jelas',
          detailText: 'Langsung mengeliminasi seluruh pilihan lain sekaligus.',
          supportsIds: [base.correctHypothesisId],
          weakensIds: [],
          eliminatesIds: wrongIds,
          costMinutes: 1,
        },
        ...base.evidencePool.slice(1),
      ],
    };
    expect(solveCaseConstraints(spoilerCard).valid).toBe(false);

    // 4. Bocoran harfiah teks label jawaban
    const answerLabel = base.hypotheses.find((h) => h.id === base.correctHypothesisId)!.label;
    const textLeak: MysteryCaseSpec = {
      ...base,
      id: 'bad_text_leak',
      evidencePool: base.evidencePool.map((e, i) =>
        i === 0 ? { ...e, detailText: `Sudah jelas masalahnya adalah ${answerLabel}.` } : e
      ),
    };
    expect(solveCaseConstraints(textLeak).valid).toBe(false);
  });

  it('supports 5 investigation tools, Perk bonuses, audio matching, soft fail, and board evaluation', () => {
    const spec = MYSTERY_CASES_BY_ID.case_03_dekoder_lembap;
    let active = createActiveMysteryCase(spec, 8);

    // Relation tag selalu menyertakan ikon & teks (bukan warna saja)
    const audCard = spec.evidencePool.find((e) => e.tool === 'AUDIO_SMELL')!;
    const rel = getEvidenceHypothesisRelation(audCard, audCard.eliminatesIds[0]);
    expect(rel).toEqual({ relation: 'ELIMINATES', iconText: '[X]', label: 'Mencoret' });

    // Investigasi Audio dengan perk Telinga Multimeter -> dapat bonus petunjuk
    const audRes = investigateCaseWithTool({
      spec,
      active,
      tool: 'AUDIO_SMELL',
      seed: 1234,
      perks: { telinga_multimeter: 2 },
    });
    active = audRes.nextCase;
    expect(audRes.newEvidence.length).toBe(1);
    expect(audRes.bonusPerkHintText).toContain('Telinga Multimeter');

    // Cocokkan bunyi di Pustaka Bunyi
    const badMatch = matchCaseAudioClue(active, spec, 'HUM_60HZ');
    expect(badMatch.matched).toBe(false);
    const goodMatch = matchCaseAudioClue(active, spec, 'ARC_SNAP');
    expect(goodMatch.matched).toBe(true);
    active = goodMatch.nextCase;

    // Skema Lusuh gagal -> soft fail (bukti fuzzy), tidak mengunci kasus
    const schFuzzy = investigateCaseWithTool({
      spec,
      active,
      tool: 'SCHEMATIC',
      seed: 1234,
      schematicSucceeded: false,
    });
    expect(schFuzzy.nextCase.schematicResult).toBe('FUZZY');

    // Tes Isolasi + Pin / Coret manual
    const isoRes = investigateCaseWithTool({
      spec,
      active,
      tool: 'ISOLATION_TEST',
      seed: 1234,
      perks: { pembaca_gejala: 2 },
    });
    active = isoRes.nextCase;
    active = togglePinHypothesis(active, spec.correctHypothesisId);
    expect(active.pinnedHypothesisIds).toContain(spec.correctHypothesisId);
    active = toggleEliminateHypothesis(active, 'hyp_ic_burn');
    expect(active.eliminatedHypothesisIds).toContain('hyp_ic_burn');

    const board = evaluateActiveCaseBoard(spec, active);
    expect(board.autoEliminatedIds).toContain('hyp_cable_pinch');

    // Dua dugaan salah tanpa penalti berat -> ke-2 membuka petunjuk lembut
    const miss1 = submitCaseDeduction(active, spec, 'hyp_ic_burn');
    expect(miss1.isCorrect).toBe(false);
    expect(miss1.nextCase.wrongGuessCount).toBe(1);
    expect(miss1.nextCase.hintRevealed).toBe(false);

    const miss2 = submitCaseDeduction(miss1.nextCase, spec, 'hyp_cap_leak');
    expect(miss2.isCorrect).toBe(false);
    expect(miss2.nextCase.wrongGuessCount).toBe(2);
    expect(miss2.nextCase.hintRevealed).toBe(true);
    expect(miss2.revealedSoftHintText).toBeTruthy();

    // Dugaan benar -> jalur perbaikan efisien + komponen gratis
    const hit = submitCaseDeduction(miss2.nextCase, spec, spec.correctHypothesisId);
    expect(hit.isCorrect).toBe(true);
    expect(hit.repairPath).toBe('EFFICIENT');
    expect(hit.freePart).toBe(spec.recommendedPart);
    expect(hit.xpReward).toBe(MYSTERY_CASE_BALANCE.deductionXpReward);

    // Jalur Trial & Error selalu tersedia tanpa hukuman
    const trial = activateTrialAndErrorFallback(miss2.nextCase);
    expect(trial.status).toBe('SOLVED_TRIAL');
  });

  it('deterministically rolls case offers respecting day, level, cooldown, arc protection, and cold case unlock', () => {
    const s = createInitialGameState(909);
    s.day = 3; // Belum Hari 4
    expect(
      rollCaseOfferForNight({
        state: s,
        catalog: MYSTERY_CASES_CATALOG,
        hasMainStoryArcTonight: false,
      })
    ).toBeNull();

    s.day = 6;
    s.level = 5;
    // Jangan timpa malam arc utama
    expect(
      rollCaseOfferForNight({
        state: s,
        catalog: MYSTERY_CASES_CATALOG,
        hasMainStoryArcTonight: true,
      })
    ).toBeNull();

    // Deterministik pada seed yang sama setelah cooldown terpenuhi
    s.lastCaseOfferDay = 1;
    const pick1 = rollCaseOfferForNight({
      state: s,
      catalog: MYSTERY_CASES_CATALOG,
      hasMainStoryArcTonight: false,
    });
    const pick2 = rollCaseOfferForNight({
      state: s,
      catalog: MYSTERY_CASES_CATALOG,
      hasMainStoryArcTonight: false,
    });
    expect(pick1?.id).toBe(pick2?.id);

    // Rank Detektif & pembukaan Kasus Dingin
    expect(computeDetectiveRank(0)).toBe(1);
    expect(computeDetectiveRank(260)).toBe(5);
    expect(getDetectiveRankTitle(5)).toBe('Detektif Midnight Solder');

    expect(areColdCasesUnlocked([], MYSTERY_CASES_CATALOG)).toBe(false);
    const tier12Solved = MYSTERY_CASES_CATALOG.filter((c) => !c.isColdCase && c.tier <= 2).map(
      (c) => ({
        caseId: c.id,
        daySolved: 7,
        viaDeduction: true,
        wrongGuesses: 0,
        evidenceUsedCount: 3,
      })
    );
    expect(areColdCasesUnlocked(tier12Solved, MYSTERY_CASES_CATALOG)).toBe(true);
  });

  it('runs full Zustand store lifecycle for Mystery Case: investigate, match audio, deduce, repair efficiently, and settle without queue penalty', () => {
    useGameStore.getState().startNewGame('NORMAL');
    useGameStore.setState({ day: 5, level: 2, phase: 'NIGHT_SHIFT', viewMode: 'WORKBENCH' });

    const spec = MYSTERY_CASES_BY_ID.case_02_radio_kos;
    expect(useGameStore.getState().acceptMysteryCaseOffer(spec.id)).toBe(true);
    expect(useGameStore.getState().acceptMysteryCaseOffer(spec.id)).toBe(false);

    const aud = useGameStore.getState().runMysteryCaseTool(spec.id, 'AUDIO_SMELL');
    expect(aud.ok).toBe(true);
    expect(useGameStore.getState().matchMysteryCaseAudio(spec.id, 'CAP_WHINE').matched).toBe(true);
    expect(useGameStore.getState().runMysteryCaseTool(spec.id, 'SCHEMATIC', true).ok).toBe(true);

    // Tebakan salah -> nol penalti; tebakan benar -> status SOLVED_DEDUCTION
    expect(
      useGameStore.getState().submitMysteryCaseGuess(spec.id, 'hyp_antenna_snap').isCorrect
    ).toBe(false);
    expect(
      useGameStore.getState().submitMysteryCaseGuess(spec.id, spec.correctHypothesisId).isCorrect
    ).toBe(true);

    // Bawa ke Meja Kerja jalur efisien (modul tunggal + free part) dan selesaikan uji nyala
    expect(useGameStore.getState().launchMysteryCaseToWorkbench(spec.id)).toBe(true);
    const activeOrd = useGameStore
      .getState()
      .activeOrders.find((o) => o.mysteryCaseId === spec.id)!;
    expect(activeOrd).toBeDefined();
    expect(activeOrd.mysteryCaseEfficient).toBe(true);
    expect(activeOrd.modules).toHaveLength(1);
    expect(activeOrd.modules[0].usedPartKey).toBe(spec.recommendedPart);

    // Simulasikan selesai bersih & modul lulus -> Uji Nyala langsung menuntaskan kasus
    useGameStore.setState((s) => ({
      activeOrders: s.activeOrders.map((o) =>
        o.orderId === activeOrd.orderId
          ? {
              ...o,
              screwsRemoved: o.screwsTotal,
              dustLevel: 0,
              modules: o.modules.map((m) => ({
                ...m,
                isDiagnosed: true,
                isCompleted: true,
                accuracyScore: 96,
              })),
            }
          : o
      ),
    }));
    useGameStore.getState().runPowerTestOnSelected();

    const after = useGameStore.getState();
    expect(after.activeCases.some((c) => c.caseId === spec.id)).toBe(false);
    expect(after.casesSolved.some((c) => c.caseId === spec.id && c.viaDeduction)).toBe(true);
    expect(after.detectiveXp).toBeGreaterThanOrEqual(24);
    expect(after.featureTelemetry.casesSolvedCount).toBe(1);
  });
});
