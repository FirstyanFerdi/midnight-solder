import { describe, expect, it } from 'vitest';
import { STORY_DIALOGUES } from '../src/data/dialogue';
import { DEVICES } from '../src/data/devices';
import { GUESS_CATEGORIES, validateInterviewsRegistry } from '../src/data/interviews';
import { STORY_FLAGS } from '../src/data/storyFlags';
import { tickPatienceQueue } from '../src/engine/DayScheduler';
import { addFlowPartial, updateFlowLevel } from '../src/engine/FlowEngine';
import {
  buildInterviewQuestionPool,
  evaluateDiagnosticGuess,
  getValidGuessCategoriesForDevice,
  resolveInterviewQuestionAnswer,
} from '../src/engine/InterviewEngine';
import { validateDialogueRegistry } from '../src/engine/StoryEngine';
import { useGameStore } from '../src/store/useGameStore';

describe('InterviewEngine & Wawancara Gejala Registry', () => {
  it('validates interview bank for all 30 devices (valid module/part hints + funny decoys) and dialogue nodes', () => {
    const validation = validateInterviewsRegistry();
    expect(validation.errors).toEqual([]);
    expect(validation.valid).toBe(true);

    const dlgValidation = validateDialogueRegistry(STORY_DIALOGUES);
    expect(dlgValidation).toEqual([]);
    expect(GUESS_CATEGORIES.length).toBe(6);
  });

  it('builds trait-personalized answers, enforces 3-question cap, and protects patience for interviewed customer', () => {
    const poolRewel = buildInterviewQuestionPool({
      deviceId: 'radio_tabung',
      customerId: 'cust_tania', // REWEL
      day: 8,
      seed: 1234,
      queueId: 'q_test_1',
    });
    const poolPemalu = buildInterviewQuestionPool({
      deviceId: 'radio_tabung',
      customerId: 'cust_arya', // PEMALU
      day: 8,
      seed: 1234,
      queueId: 'q_test_1',
    });

    expect(poolRewel).toHaveLength(6);
    expect(poolRewel[0].answerText).not.toBe(poolPemalu[0].answerText);

    const r1 = resolveInterviewQuestionAnswer(poolRewel, 'WHEN_BROKEN', []);
    expect(r1.ok).toBe(true);
    const rDup = resolveInterviewQuestionAnswer(poolRewel, 'WHEN_BROKEN', ['WHEN_BROKEN']);
    expect(rDup.ok).toBe(false);
    const rCap = resolveInterviewQuestionAnswer(poolRewel, 'BURNT_SMELL', [
      'WHEN_BROKEN',
      'DROP_OR_WATER',
      'SOUND_CLUE',
    ]);
    expect(rCap.ok).toBe(false);

    // Patience freeze check while other queue customers still tick down
    const tick = tickPatienceQueue(
      [
        {
          queueId: 'q_talking',
          customerId: 'cust_darma',
          customerName: 'Pak Darma',
          deviceId: 'senter_jadul',
          patience: 50,
          maxPatience: 90,
          arrivalMinute: 10,
          greetingLine: 'Halo',
          isPickup: false,
        },
        {
          queueId: 'q_waiting',
          customerId: 'cust_rina',
          customerName: 'Bu Rina',
          deviceId: 'radio_saku',
          patience: 50,
          maxPatience: 90,
          arrivalMinute: 15,
          greetingLine: 'Halo 2',
          isPickup: false,
        },
      ],
      10,
      'COUNTER',
      false,
      'q_talking'
    );
    expect(tick.nextQueue[0].patience).toBe(50);
    expect(tick.nextQueue[1].patience).toBe(40);
  });

  it('evaluates diagnostic guesses accurately with rewards on match and 0 penalty on miss', () => {
    const valid = getValidGuessCategoriesForDevice('senter_jadul');
    expect(valid).toContain('SOLDER_JOINT');
    expect(valid).toContain('COMPONENT_FAIL');

    const hit = evaluateDiagnosticGuess({
      deviceId: 'senter_jadul',
      guess: 'SOLDER_JOINT',
      seed: 10,
      day: 1,
    });
    expect(hit.correct).toBe(true);
    expect(hit.xpBonus).toBeGreaterThan(0);
    expect(hit.flowBonus).toBe(0.5);
    expect(hit.freePart).toBe('solderTin');

    const miss = evaluateDiagnosticGuess({
      deviceId: 'senter_jadul',
      guess: 'THERMAL_OPTIC',
      seed: 10,
      day: 1,
    });
    expect(miss.correct).toBe(false);
    expect(miss.xpBonus).toBe(0);
    expect(miss.flowBonus).toBe(0);
    expect(miss.freePart).toBeNull();

    // Flow half-steps carry properly
    expect(addFlowPartial(1, 0.5)).toBe(1.5);
    expect(updateFlowLevel(1.5, 'FUNCTIONAL')).toBe(2.5);
  });

  it('integrates main cast interview flag unlock, guess rewards, and order hint carryover in Zustand store', () => {
    useGameStore.getState().startNewGame('NORMAL');
    useGameStore.setState({
      phase: 'NIGHT_SHIFT',
      queue: [
        {
          queueId: 'q_sari_interview',
          customerId: 'char_sari',
          customerName: 'Bu Sari',
          deviceId: 'jam_dinding_neon',
          patience: 90,
          maxPatience: 90,
          arrivalMinute: 10,
          greetingLine: 'Malam, Nak.',
          isPickup: false,
        },
      ],
    });

    useGameStore.getState().openCustomerInspection('q_sari_interview');
    const ans1 = useGameStore
      .getState()
      .askInterviewQuestion('q_sari_interview', 'LAST_USER');
    expect(ans1).not.toBeNull();
    expect(useGameStore.getState().storyFlags[STORY_FLAGS.SARI_EXTRA_INTERVIEW]).toBe(true);
    expect(useGameStore.getState().customers.char_sari.affinity).toBe(1);

    const tinBefore = useGameStore.getState().inventory.solderTin;
    const evalRes = useGameStore
      .getState()
      .submitInterviewGuess('q_sari_interview', 'SOLDER_JOINT');
    expect(evalRes?.correct).toBe(true);
    expect(useGameStore.getState().flow).toBe(0.5);
    expect(useGameStore.getState().inventory.solderTin).toBe(tinBefore + 1);
    expect(useGameStore.getState().guessStats.correctGuesses).toBe(1);

    useGameStore.getState().acceptCustomerOrder('NOW');
    const orders = useGameStore.getState().activeOrders;
    expect(orders[0].interviewCompleted).toBe(true);
    expect(orders[0].interviewGuessCorrect).toBe(true);
    expect(Object.keys(DEVICES)).toContain(orders[0].deviceId);
  });
});
