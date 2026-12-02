import { describe, expect, it } from 'vitest';
import { NIGHT_CARDS } from '../src/data/nightCards';
import {
  drawNightCardOffers,
  getNightCardModifiers,
  simulateCardBalanceScore,
} from '../src/engine/CardEngine';

describe('CardEngine & Night Cards Balance', () => {
  it('provides at least 20 distinct night cards with deterministic 3-card draws', () => {
    expect(NIGHT_CARDS.length).toBeGreaterThanOrEqual(20);
    const ids = new Set(NIGHT_CARDS.map((c) => c.id));
    expect(ids.size).toBe(NIGHT_CARDS.length);

    const d1 = drawNightCardOffers(2026, 15, 3);
    const d2 = drawNightCardOffers(2026, 15, 3);
    expect(d1).toEqual(d2);
    expect(d1.length).toBe(3);
    expect(new Set(d1.map((c) => c.id)).size).toBe(3);
  });

  it('ensures every card has both upside and downside (no strictly dominant card)', () => {
    for (const card of NIGHT_CARDS) {
      const sim = simulateCardBalanceScore(card);
      expect(sim.upsideScore).toBeGreaterThan(0);
      expect(sim.downsideScore).toBeGreaterThan(0);
      expect(Math.abs(sim.netScore)).toBeLessThanOrEqual(25);
    }

    const neutral = getNightCardModifiers(null);
    expect(neutral.focusDecayMultiplier).toBe(1);
    expect(neutral.tipMultiplierDelta).toBe(0);
  });
});
