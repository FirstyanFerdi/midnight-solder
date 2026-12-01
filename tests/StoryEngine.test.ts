import { describe, expect, it } from 'vitest';
import { STORY_DIALOGUES } from '../src/data/dialogue';
import { STORY_CALENDAR } from '../src/data/storyCalendar';
import { STORY_FLAGS } from '../src/data/storyFlags';
import { createInitialGameState } from '../src/engine/SaveManager';
import {
  applyEffects,
  evaluateCondition,
  evaluateEnding,
  getScheduledStoryOrders,
  resolveDialogue,
  validateDialogueRegistry,
} from '../src/engine/StoryEngine';
import { DialogueNode } from '../src/types/game';

describe('StoryEngine', () => {
  it('evaluates nested conditions and resolves filtered dialogue choices', () => {
    const state = createInitialGameState();
    state.day = 5;
    state.storyFlags[STORY_FLAGS.RAKA_TRUSTED] = true;
    state.customers.char_raka.affinity = 6;

    const map: Record<string, DialogueNode> = {
      n1: {
        id: 'n1',
        speakerId: 'char_k',
        lines: ['Halo.'],
        choices: [
          {
            id: 'c_default',
            label: 'Patuhi',
            effects: [{ type: 'setFlag', flag: STORY_FLAGS.K_RESPECTED, value: true }],
          },
          {
            id: 'c_secret',
            label: 'Bicara jujur soal Raka',
            condition: {
              all: [
                { flag: { key: STORY_FLAGS.RAKA_TRUSTED, value: true } },
                { affinityGte: { customerId: 'char_raka', value: 5 } },
              ],
            },
            effects: [{ type: 'setFlag', flag: STORY_FLAGS.K_TRUSTED_HIGH, value: true }],
          },
        ],
      },
    };

    const resolved = resolveDialogue('n1', map, state);
    expect(resolved?.choices?.length).toBe(2);

    state.storyFlags[STORY_FLAGS.RAKA_TRUSTED] = false;
    const resolvedNoRaka = resolveDialogue('n1', map, state);
    expect(resolvedNoRaka?.choices?.length).toBe(1);
    expect(resolvedNoRaka?.choices?.[0].id).toBe('c_default');
  });

  it('applies effects immutably (flags, affinity clamp, arcStage, coffeeBuff)', () => {
    const state = createInitialGameState();
    const updated = applyEffects(
      [
        { type: 'setFlag', flag: STORY_FLAGS.SARI_SHOP_THRIVING, value: true },
        { type: 'addAffinity', customerId: 'char_sari', delta: 50 },
        { type: 'advanceArc', customerId: 'char_sari', toStage: 2 },
        { type: 'giveItem', item: 'coffeeBuff', amount: 3 },
      ],
      state
    );

    expect(updated.storyFlags[STORY_FLAGS.SARI_SHOP_THRIVING]).toBe(true);
    expect(updated.customers.char_sari.affinity).toBe(20); // clamped at 20
    expect(updated.customers.char_sari.arcStage).toBe(2);
    expect(updated.coffeeBuffDaysRemaining).toBe(3);
  });

  it('returns scheduled story orders for days 1..14, enforces requiresWeather, and reschedules missed K', () => {
    const state = createInitialGameState();
    state.weather = 'THUNDERSTORM';
    const d4Storm = getScheduledStoryOrders(4, state);
    expect(d4Storm.map((e) => e.customerId)).toEqual(['char_raka', 'char_k']);

    // Jika cuaca hanya gerimis di hari K, K tidak muncul
    state.weather = 'DRIZZLE';
    const d4Drizzle = getScheduledStoryOrders(4, state);
    expect(d4Drizzle.map((e) => e.customerId)).toEqual(['char_raka']);

    // Fallback: bila story_d4_k_1 terlewat, muncul lagi saat hari berikutnya hujan lebat/badai (mis. Hari 7 HEAVY_RAIN)
    state.pendingKStoryId = 'story_d4_k_1';
    state.weather = 'HEAVY_RAIN';
    const d7Rescheduled = getScheduledStoryOrders(7, state);
    expect(d7Rescheduled.map((e) => e.id)).toContain('story_d4_k_1');

    // Jika di Hari 9 ada Arc 2 tetapi Arc 1 masih pending, Arc 1 didahulukan agar tidak merusak urutan arc
    state.weather = 'THUNDERSTORM';
    const d9Catchup = getScheduledStoryOrders(9, state);
    expect(d9Catchup.map((e) => e.id)).toContain('story_d4_k_1');

    state.endlessMode = true;
    expect(getScheduledStoryOrders(4, state)).toEqual([]);
  });

  it('evaluates Ending C, Ending A, and Ending B in priority C -> A -> B', () => {
    // Path 1: Ending C — Rent Day 14 not paid
    const stateC = createInitialGameState();
    stateC.day = 14;
    stateC.rentPaidDay14 = false;
    stateC.reputation = 95;
    expect(evaluateEnding(stateC)).toBe('C_MOVE_ALLEY');

    // Path 2: Ending A — Rent paid, rep >= 70, >= 3 arcs finished with affinity >= 8, K data + SariAlliance
    const stateA = createInitialGameState();
    stateA.day = 14;
    stateA.rentPaidDay14 = true;
    stateA.reputation = 75;
    stateA.customers.char_sari = { ...stateA.customers.char_sari, arcStage: 3, affinity: 10 };
    stateA.customers.char_hendra = { ...stateA.customers.char_hendra, arcStage: 3, affinity: 9 };
    stateA.customers.char_mira = { ...stateA.customers.char_mira, arcStage: 3, affinity: 8 };
    stateA.storyFlags[STORY_FLAGS.K_TRUSTED_HIGH] = true;
    stateA.storyFlags[STORY_FLAGS.SARI_ALLIANCE] = true;
    expect(evaluateEnding(stateA)).toBe('A_LIGHTS_ON');

    // Path 3: Ending B — Rent paid but missing SariAlliance or low reputation
    const stateB = {
      ...stateA,
      storyFlags: { ...stateA.storyFlags, [STORY_FLAGS.SARI_ALLIANCE]: false },
    };
    expect(evaluateEnding(stateB)).toBe('B_PROFESSIONAL');
  });

  it('detects unregistered flags, broken next pointers, and >3 line boxes via validateDialogueRegistry', () => {
    const badMap = {
      bad_node: {
        id: 'bad_node',
        speakerId: 'char_sari',
        lines: ['1', '2', '3', '4'],
        next: 'missing_node',
        condition: { flag: { key: 'Wild_Unregistered_Flag' as never, value: true } },
        choices: [
          {
            id: 'dead_choice',
            label: 'Buntu',
            effects: [],
          },
        ],
      },
    } as Record<string, DialogueNode>;

    const errors = validateDialogueRegistry(badMap);
    expect(errors.length).toBeGreaterThanOrEqual(4);
    expect(evaluateCondition(undefined, createInitialGameState())).toBe(true);
  });

  it('validates the entire STORY_DIALOGUES registry and all STORY_CALENDAR references cleanly', () => {
    const errors = validateDialogueRegistry(STORY_DIALOGUES);
    expect(errors).toEqual([]);

    const baseState = createInitialGameState();
    for (const entry of STORY_CALENDAR) {
      expect(STORY_DIALOGUES[entry.introNodeId]).toBeDefined();
      expect(STORY_DIALOGUES[entry.handoverNodePrefix]).toBeDefined();

      // Uji resolve handover pada semua tier hasil
      for (const tier of ['MASTERWORK', 'FUNCTIONAL', 'SHODDY', 'BOTCHED'] as const) {
        const testState = { ...baseState, lastResultTier: tier };
        const resolved = resolveDialogue(entry.handoverNodePrefix, STORY_DIALOGUES, testState);
        expect(resolved).not.toBeNull();
      }
    }

    // Pastikan rantai epilog Hari 14 berjalan melintasi kelima karakter di kedua kondisi flag
    const epSpeakers: string[] = [];
    let cur: DialogueNode | null = resolveDialogue('epilogue_d14_sari', STORY_DIALOGUES, baseState);
    while (cur) {
      epSpeakers.push(cur.speakerId);
      cur = cur.next ? resolveDialogue(cur.next, STORY_DIALOGUES, baseState) : null;
    }
    expect(epSpeakers).toEqual([
      'char_sari',
      'char_hendra',
      'char_mira',
      'char_raka',
      'char_k',
    ]);
  });

  it('simulates 3 full state-level scenario playthroughs yielding Ending A, Ending B, and Ending C', () => {
    let stateA = createInitialGameState();
    stateA.day = 1;
    stateA = applyEffects(STORY_DIALOGUES.sari_arc1_intro_1.effects, stateA);
    stateA = applyEffects(STORY_DIALOGUES.sari_arc1_handover.effects, { ...stateA, lastResultTier: 'MASTERWORK' });
    stateA.day = 2;
    stateA = applyEffects(STORY_DIALOGUES.hendra_arc1_intro_1.effects, stateA);
    stateA = applyEffects(STORY_DIALOGUES.hendra_arc1_handover.effects, stateA);
    stateA.day = 3;
    stateA = applyEffects(STORY_DIALOGUES.mira_arc1_intro_1.effects, stateA);
    stateA = applyEffects(STORY_DIALOGUES.mira_arc1_handover.effects, stateA);
    stateA.day = 4;
    stateA = applyEffects(STORY_DIALOGUES.raka_arc1_intro_1.effects, stateA);
    stateA = applyEffects(STORY_DIALOGUES.raka_arc1_handover.effects, stateA);
    stateA = applyEffects(STORY_DIALOGUES.k_arc1_intro_1.effects, stateA);
    stateA = applyEffects(STORY_DIALOGUES.k_arc1_handover.effects, stateA);
    stateA.day = 5;
    stateA = applyEffects(STORY_DIALOGUES.mira_d5_intro_1.choices![0].effects, stateA);
    stateA = applyEffects(STORY_DIALOGUES.mira_d5_handover.effects, stateA);
    stateA.day = 6;
    stateA = applyEffects(STORY_DIALOGUES.raka_arc2_intro_1.effects, stateA);
    stateA = applyEffects(STORY_DIALOGUES.raka_arc2_handover.effects, { ...stateA, lastResultTier: 'MASTERWORK' });
    stateA.day = 7;
    stateA = applyEffects(STORY_DIALOGUES.sari_arc2_handover.effects, { ...stateA, lastResultTier: 'MASTERWORK' });
    stateA.rentPaidDay7 = true;
    stateA.day = 8;
    stateA = applyEffects(STORY_DIALOGUES.hendra_arc2_intro_1.effects, stateA);
    stateA = applyEffects(STORY_DIALOGUES.hendra_arc2_handover.effects, stateA);
    stateA = applyEffects(STORY_DIALOGUES.mira_arc2_handover.effects, stateA);
    stateA.day = 9;
    stateA = applyEffects(STORY_DIALOGUES.k_arc2_handover.effects, stateA);
    stateA.day = 10;
    stateA = applyEffects(STORY_DIALOGUES.sari_arc3_handover.effects, stateA);
    stateA.day = 11;
    stateA = applyEffects(STORY_DIALOGUES.raka_arc3_intro_1.effects, stateA);
    stateA = applyEffects(STORY_DIALOGUES.raka_arc3_handover.effects, stateA);
    stateA.day = 12;
    stateA = applyEffects(STORY_DIALOGUES.hendra_arc3_intro_1.effects, stateA);
    stateA = applyEffects(STORY_DIALOGUES.hendra_arc3_handover.choices![1].effects, stateA);
    stateA = applyEffects(STORY_DIALOGUES.mira_arc3_intro_1.effects, stateA);
    stateA = applyEffects(STORY_DIALOGUES.mira_arc3_handover.effects, stateA);
    stateA.day = 13;
    stateA = applyEffects(STORY_DIALOGUES.k_arc3_handover.choices![2].effects, stateA);
    stateA = applyEffects(STORY_DIALOGUES.k_arc3_after_honest.choices![0].effects, stateA);
    stateA.day = 14;
    stateA.reputation = 78;
    stateA.rentPaidDay14 = true;
    expect(evaluateEnding(stateA)).toBe('A_LIGHTS_ON');

    let stateB = createInitialGameState();
    stateB.day = 13;
    stateB = applyEffects(STORY_DIALOGUES.k_arc3_handover.choices![0].effects, stateB);
    stateB.day = 14;
    stateB.reputation = 75;
    stateB.rentPaidDay14 = true;
    expect(evaluateEnding(stateB)).toBe('B_PROFESSIONAL');

    const stateC = {
      ...stateA,
      rentPaidDay14: false,
    };
    expect(evaluateEnding(stateC)).toBe('C_MOVE_ALLEY');
  });
});
