import { describe, expect, it } from 'vitest';
import { GENERIC_CUSTOMERS } from '../src/data/customers';
import { STORY_DIALOGUES } from '../src/data/dialogue';
import { MICRO_STORIES, MICRO_STORY_DIALOGUES } from '../src/data/dialogue/microStories';
import { createOrderFromDevice } from '../src/engine/DayScheduler';
import { calculateRepairPayout } from '../src/engine/EconomyEngine';
import {
  evaluateGenericCustomerLoyalty,
  getCustomerTraitModifiers,
  pickCustomerWeightedByLoyalty,
} from '../src/engine/LoyaltyEngine';
import { createInitialGameState } from '../src/engine/SaveManager';
import { validateDialogueRegistry } from '../src/engine/StoryEngine';
import { createSeededRng } from '../src/utils/rng';

describe('LoyaltyEngine, Traits & 20 Micro-Stories', () => {
  it('assigns unique traits to the first 10 generic customers', () => {
    const withTraits = GENERIC_CUSTOMERS.slice(0, 10);
    expect(withTraits.every((c) => Boolean(c.trait && c.traitLabel && c.traitNote))).toBe(
      true
    );
    const modsRewel = getCustomerTraitModifiers('cust_tania', undefined, 'MASTERWORK');
    expect(modsRewel.patienceMultiplier).toBeLessThan(1);
    expect(modsRewel.extraTipMultiplier).toBeGreaterThan(0.15);

    const orderTania = createOrderFromDevice({
      orderId: 'trait_tip',
      customerId: 'cust_tania',
      customerName: 'Kak Tania',
      deviceId: 'senter_jadul',
      dueDay: 1,
    });
    orderTania.dustLevel = 0;
    orderTania.powerTested = true;
    orderTania.modules = orderTania.modules.map((m) => ({
      ...m,
      isDiagnosed: true,
      isCompleted: true,
      accuracyScore: 98,
      partQuality: 100,
    }));
    const noTrait = calculateRepairPayout(orderTania, 0.5);
    const withTrait = calculateRepairPayout(orderTania, 0.5, { applyCustomerTraits: true });
    expect(withTrait.tip).toBeGreaterThan(noTrait.tip);
  });

  it('contains 20 valid one-night micro-stories passing validateDialogueRegistry', () => {
    expect(MICRO_STORIES.length).toBeGreaterThanOrEqual(20);
    const errors = validateDialogueRegistry(STORY_DIALOGUES);
    expect(errors).toEqual([]);
    for (const ms of MICRO_STORIES) {
      expect(MICRO_STORY_DIALOGUES[ms.entryNodeId]).toBeDefined();
    }
  });

  it('grants loyalty affinity 0..10, gift at affinity 5, and micro-story unlock at affinity 10', () => {
    const state = createInitialGameState(123);
    let cust = state.customers.cust_darma;
    expect(cust.affinity).toBe(0);

    // Masterwork x2 -> affinity 4 -> Masterwork -> affinity 6 -> gift at 5!
    const r1 = evaluateGenericCustomerLoyalty({
      customerId: 'cust_darma',
      customerState: cust,
      resultTier: 'MASTERWORK',
      microStoriesSeen: [],
    });
    cust = { ...cust, affinity: r1.nextAffinity };
    const r2 = evaluateGenericCustomerLoyalty({
      customerId: 'cust_darma',
      customerState: cust,
      resultTier: 'MASTERWORK',
      microStoriesSeen: [],
    });
    cust = { ...cust, affinity: r2.nextAffinity };
    const r3 = evaluateGenericCustomerLoyalty({
      customerId: 'cust_darma',
      customerState: cust,
      resultTier: 'MASTERWORK',
      microStoriesSeen: [],
    });
    expect(r3.nextAffinity).toBe(6);
    expect(r3.giftAt5).not.toBeNull();

    cust = {
      ...cust,
      affinity: 9,
      flags: { loyalty_gift_5: true },
    };
    const r4 = evaluateGenericCustomerLoyalty({
      customerId: 'cust_darma',
      customerState: cust,
      resultTier: 'MASTERWORK',
      microStoriesSeen: [],
    });
    expect(r4.nextAffinity).toBe(10);
    expect(r4.microStoryEntryNodeId).toBe('ms_darma_pos_1');
  });

  it('biases return probability toward loyal customers with higher affinity', () => {
    const state = createInitialGameState(777);
    state.customers.cust_rina.affinity = 10; // weight = 6 vs weight = 1
    const rng = createSeededRng(99);
    let rinaCount = 0;
    for (let i = 0; i < 60; i++) {
      if (pickCustomerWeightedByLoyalty(GENERIC_CUSTOMERS, state.customers, rng).id === 'cust_rina') {
        rinaCount += 1;
      }
    }
    expect(rinaCount).toBeGreaterThan(10);
  });
});
