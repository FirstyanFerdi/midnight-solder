import { describe, expect, it } from 'vitest';
import { CLOSING_RITUAL_BALANCE } from '../src/data/balance';
import { CLOSING_LINES } from '../src/data/closingLines';
import {
  appendClosingLineHistory,
  selectClosingLine,
} from '../src/engine/ClosingRitualEngine';

describe('ClosingRitualEngine & 60+ Closing Lines', () => {
  it('contains >= 60 distinct closing lines across all categories', () => {
    expect(CLOSING_LINES.length).toBeGreaterThanOrEqual(60);
    const ids = new Set(CLOSING_LINES.map((l) => l.id));
    const texts = new Set(CLOSING_LINES.map((l) => l.text));
    expect(ids.size).toBe(CLOSING_LINES.length);
    expect(texts.size).toBe(CLOSING_LINES.length);
  });

  it('never repeats any line within noRepeatWindow (5 consecutive nights) across 30 simulated nights', () => {
    let history: string[] = [];
    for (let day = 1; day <= 30; day += 1) {
      const picked = selectClosingLine({
        weather: day % 3 === 0 ? 'THUNDERSTORM' : day % 2 === 0 ? 'HEAVY_RAIN' : 'DRIZZLE',
        isWeekendRush: day % 7 === 0,
        hasHeirloomShowcase: day >= 6 && day % 2 === 1,
        repairsCompleted: 2 + (day % 3),
        masterworksToday: day % 2,
        lastClosingLines: history,
        seed: 7777,
        day,
      });
      const recentWindow = history.slice(-CLOSING_RITUAL_BALANCE.noRepeatWindow);
      expect(recentWindow.includes(picked.id)).toBe(false);
      history = appendClosingLineHistory(history, picked.id);
    }
  });

  it('prioritizes contextual category matches when fresh options exist', () => {
    const heirloomLine = selectClosingLine({
      weather: 'DRIZZLE',
      isWeekendRush: false,
      hasHeirloomShowcase: true,
      repairsCompleted: 1,
      masterworksToday: 0,
      lastClosingLines: [],
      seed: 123,
      day: 8,
    });
    expect(heirloomLine.category).toBe('HEIRLOOM');

    const thunderLine = selectClosingLine({
      weather: 'THUNDERSTORM',
      isWeekendRush: false,
      hasHeirloomShowcase: false,
      repairsCompleted: 1,
      masterworksToday: 0,
      lastClosingLines: [],
      seed: 123,
      day: 4,
    });
    expect(thunderLine.category).toBe('THUNDER');
  });
});
