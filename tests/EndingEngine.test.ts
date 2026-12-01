import { describe, expect, it } from 'vitest';
import { ENDINGS_DATA } from '../src/data/endings';
import { STORY_FLAGS } from '../src/data/storyFlags';
import { buildEndingSummary, composeEpilogue } from '../src/engine/EndingEngine';
import { createInitialGameState } from '../src/engine/SaveManager';

describe('EndingEngine & endings data', () => {
  it('ENDINGS_DATA has 4-6 frames for every ending ID', () => {
    for (const key of ['A_LIGHTS_ON', 'B_PROFESSIONAL', 'C_MOVE_ALLEY'] as const) {
      const script = ENDINGS_DATA[key];
      expect(script.frames.length).toBeGreaterThanOrEqual(4);
      expect(script.frames.length).toBeLessThanOrEqual(6);
      expect(script.frames.every((f) => f.durationMs >= 2000)).toBe(true);
    }
  });

  it('composeEpilogue adapts paragraphs for Ending A flags (Sari alliance, Mira cassette, K trusted, Hendra old freq)', () => {
    const base = createInitialGameState();
    base.ending = 'A_LIGHTS_ON';
    base.hasMiraCassette = true;
    base.runStats = {
      totalRevenue: 3_100_000,
      totalTips: 420_000,
      masterworkCount: 9,
      totalRepairs: 18,
    };
    base.storyFlags = {
      [STORY_FLAGS.SARI_ALLIANCE]: true,
      [STORY_FLAGS.HENDRA_OLD_FREQ]: true,
      [STORY_FLAGS.RAKA_TRUSTED]: true,
      [STORY_FLAGS.K_TRUSTED_HIGH]: true,
    };

    const lines = composeEpilogue(base);
    expect(lines.some((l) => l.includes('Warung Bu Sari'))).toBe(true);
    expect(lines.some((l) => l.includes('frekuensi lama'))).toBe(true);
    expect(lines.some((l) => l.includes('Korslet Kenangan'))).toBe(true);
    expect(lines.some((l) => l.includes('18 perangkat'))).toBe(true);
    expect(lines.some((l) => l.includes('sengketa lahan'))).toBe(true);
  });

  it('composeEpilogue switches tone for Ending B and Ending C', () => {
    const bState = createInitialGameState();
    bState.ending = 'B_PROFESSIONAL';
    bState.storyFlags = { [STORY_FLAGS.HENDRA_LEGAL]: true };
    const bLines = composeEpilogue(bState);
    expect(bLines[0]).toContain('pusat kota');
    expect(bLines.some((l) => l.includes('Siaran legal'))).toBe(true);

    const cState = createInitialGameState();
    cState.ending = 'C_MOVE_ALLEY';
    const cLines = composeEpilogue(cState);
    expect(cLines[0]).toContain('Kardus-kardus');
  });

  it('buildEndingSummary computes completed main cast arcs and seenEndings count', () => {
    const state = createInitialGameState();
    state.ending = 'A_LIGHTS_ON';
    state.seenEndings = ['B_PROFESSIONAL', 'A_LIGHTS_ON'];
    state.customers.char_sari.arcStage = 3;
    state.customers.char_hendra.arcStage = 3;
    state.customers.char_mira.arcStage = 2;

    const summary = buildEndingSummary(state);
    expect(summary.completedArcs).toBe(2);
    expect(summary.seenEndingsCount).toBe(2);
    expect(summary.ending).toBe('A_LIGHTS_ON');
  });
});
