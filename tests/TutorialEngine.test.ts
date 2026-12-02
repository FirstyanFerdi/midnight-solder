import { describe, expect, it } from 'vitest';
import { createInitialGameState } from '../src/engine/SaveManager';
import {
  TUTORIAL_STEPS,
  evaluateTutorialProgress,
  isTutorialPracticeMode,
  pickPendingContextualHint,
} from '../src/engine/TutorialEngine';

describe('TutorialEngine', () => {
  it('advances smoothly across all 11 steps when observed state conditions are met', () => {
    const s = createInitialGameState();
    s.day = 1;
    s.phase = 'NIGHT_SHIFT';
    s.viewMode = 'COUNTER';

    let evalRes = evaluateTutorialProgress(s);
    expect(evalRes.activeStep?.id).toBe('welcome_shop');

    // Bu Sari enters queue -> jumps to inspect_sari
    s.queue = [
      {
        queueId: 'q1',
        customerId: 'char_sari',
        customerName: 'Bu Sari',
        deviceId: 'jam_dinding_neon',
        patience: 90,
        maxPatience: 90,
        arrivalMinute: 20,
        greetingLine: 'Halo',
        isPickup: false,
      },
    ];
    s.tutorialProgress = evalRes.nextProgress;
    evalRes = evaluateTutorialProgress(s);
    expect(evalRes.activeStep?.id).toBe('inspect_sari');

    // Player skips straight into Workbench with fully repaired + tested order -> engine catches up cleanly
    s.viewMode = 'WORKBENCH';
    s.activeOrders = [
      {
        orderId: 'o1',
        customerId: 'char_sari',
        customerName: 'Bu Sari',
        deviceId: 'jam_dinding_neon',
        deviceName: 'Jam Dinding Neon',
        tier: 1,
        basePay: 35000,
        dueDay: 1,
        screwsTotal: 2,
        screwsRemoved: 2,
        dustLevel: 5,
        overheatCount: 0,
        modules: [
          {
            id: 'm1',
            label: 'Solder',
            type: 'SOLDERING',
            position: { x: 50, y: 50 },
            difficulty: 1,
            isDiagnosed: true,
            isCompleted: true,
            accuracyScore: 95,
          },
        ],
        status: 'READY',
        symptomText: 'Mati',
        estimatedParts: ['solderTin'],
        partsUsed: [],
        isDiscounted: false,
        isCarryOver: false,
        powerTested: true,
      },
    ];
    s.tutorialProgress = evalRes.nextProgress;
    evalRes = evaluateTutorialProgress(s);
    expect(evalRes.activeStep?.id).toBe('handover_ledger');

    // Day 2 Morning Prep -> step 11
    s.day = 2;
    s.phase = 'MORNING_PREP';
    s.dailyStats.expenses = 0;
    s.tutorialProgress = evalRes.nextProgress;
    evalRes = evaluateTutorialProgress(s);
    expect(evalRes.activeStep?.id).toBe('morning_buy_stock');

    // Buys component -> completes tutorial!
    s.dailyStats.expenses = 8000;
    s.tutorialProgress = evalRes.nextProgress;
    evalRes = evaluateTutorialProgress(s);
    expect(evalRes.activeStep).toBeNull();
    expect(evalRes.nextProgress.completed).toBe(true);
    expect(evalRes.nextProgress.completedSteps.length).toBe(TUTORIAL_STEPS.length);
  });

  it('respects skip, replay, practice mode on Day 1, and one-time contextual hints', () => {
    const s = createInitialGameState();
    expect(isTutorialPracticeMode(s)).toBe(true);

    s.tutorialProgress.skipped = true;
    expect(isTutorialPracticeMode(s)).toBe(false);
    expect(evaluateTutorialProgress(s).activeStep).toBeNull();

    const hint = pickPendingContextualHint(s, 'junk_bin');
    expect(hint?.title).toBeTruthy();

    s.hintsSeen = ['junk_bin'];
    expect(pickPendingContextualHint(s, 'junk_bin')).toBeNull();

    s.settings.hintsEnabled = false;
    expect(pickPendingContextualHint(s, 'upgrades')).toBeNull();
  });
});
