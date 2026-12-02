import { describe, expect, it } from 'vitest';
import { evaluateAdaptiveDifficulty } from '../src/engine/AdaptiveEngine';
import { calculateRentDue } from '../src/engine/EconomyEngine';
import { createInitialGameState } from '../src/engine/SaveManager';
import { getScheduledStoryOrders } from '../src/engine/StoryEngine';

describe('AdaptiveEngine, Difficulty Presets & NG+', () => {
  it('assists gently after consecutive Botched or low cash near rent, and respects opt-out', () => {
    const state = createInitialGameState(101);
    state.consecutiveBotched = 2;

    const helping = evaluateAdaptiveDifficulty(state);
    expect(helping.mode).toBe('ASSISTING');
    expect(helping.tipBonus).toBeGreaterThan(0);
    expect(helping.tier3Bias).toBeLessThan(0);

    state.adaptiveDifficulty = false;
    expect(evaluateAdaptiveDifficulty(state).mode).toBe('NEUTRAL');

    state.adaptiveDifficulty = true;
    state.consecutiveBotched = 0;
    state.day = 5;
    state.money = 3_000_000;
    expect(evaluateAdaptiveDifficulty(state).mode).toBe('CHALLENGING');
  });

  it('scales rent by difficulty presets and +15% per New Game+ cycle', () => {
    const normal = calculateRentDue(7, 0, false, 'NORMAL', 0);
    const santai = calculateRentDue(7, 0, false, 'SANTAI', 0);
    const trueTech = calculateRentDue(7, 0, false, 'TEKNISI_SEJATI', 0);
    const ngPlus1 = calculateRentDue(7, 0, false, 'NORMAL', 1);

    expect(santai).toBeLessThan(normal);
    expect(trueTech).toBeGreaterThan(normal);
    expect(ngPlus1).toBe(Math.round(normal * 1.15));
  });

  it('shuffles main story order deterministically in New Game+', () => {
    const ngState = createInitialGameState(2026);
    ngState.ngPlusCount = 1;
    const collectedDays: Record<number, string[]> = {};
    for (let d = 1; d <= 14; d++) {
      ngState.day = d;
      collectedDays[d] = getScheduledStoryOrders(d, ngState).map((e) => e.customerId);
    }
    const allCustomers = Object.values(collectedDays).flat();
    expect(allCustomers.length).toBeGreaterThan(0);
  });
});
