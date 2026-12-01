import { describe, expect, it } from 'vitest';
import { SAVE_VERSION } from '../src/data/balance';
import {
  createInitialGameState,
  parseAndValidateSave,
  serializeSave,
} from '../src/engine/SaveManager';

describe('SaveManager', () => {
  it('serializes and parses a valid save file cleanly', () => {
    const initial = createInitialGameState(12345);
    initial.day = 2;
    initial.money = 415000;
    initial.phase = 'NIGHT_SHIFT';

    const json = serializeSave(initial);
    const result = parseAndValidateSave(json);

    expect(result.ok).toBe(true);
    expect(result.save?.version).toBe(SAVE_VERSION);
    expect(result.save?.state.day).toBe(2);
    expect(result.save?.state.money).toBe(415000);
    expect(result.save?.state.phase).toBe('NIGHT_SHIFT');
  });

  it('rejects malformed JSON strings', () => {
    const result = parseAndValidateSave('{broken json');
    expect(result.ok).toBe(false);
    expect(result.error).toBeTruthy();
  });

  it('rejects saves missing required fields or with invalid phase', () => {
    const badPhase = JSON.stringify({
      version: 1,
      savedAt: '2026-12-01T00:00:00Z',
      state: {
        ...createInitialGameState(),
        phase: 'UNKNOWN_PHASE',
      },
    });
    const res1 = parseAndValidateSave(badPhase);
    expect(res1.ok).toBe(false);

    const missingInventory = JSON.stringify({
      version: 1,
      savedAt: '2026-12-01T00:00:00Z',
      state: {
        day: 1,
        money: 100000,
        reputation: 50,
        clockMinutes: 0,
        phase: 'MORNING_PREP',
      },
    });
    const res2 = parseAndValidateSave(missingInventory);
    expect(res2.ok).toBe(false);
  });

  it('rejects saves from a future version', () => {
    const future = JSON.stringify({
      version: SAVE_VERSION + 5,
      savedAt: '2026-12-01T00:00:00Z',
      state: createInitialGameState(),
    });
    const res = parseAndValidateSave(future);
    expect(res.ok).toBe(false);
  });
});
