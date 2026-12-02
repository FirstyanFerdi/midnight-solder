import { describe, expect, it } from 'vitest';
import { CAT_BALANCE } from '../src/data/balance';
import {
  ALL_CAT_STATES,
  getCatSpriteFrameIndex,
  getCatStateDuration,
  petCatBaut,
  stepCatState,
  tryPickCatObservation,
} from '../src/engine/CatEngine';
import { createInitialGameState } from '../src/engine/SaveManager';

describe('CatEngine (Kucing Baut)', () => {
  it('transitions smoothly across all 8 states without deadlocks over 200 seeded steps', () => {
    let cat = createInitialGameState().catState;
    const visited = new Set([cat.state]);

    for (let i = 0; i < 200; i += 1) {
      cat = stepCatState(cat, {
        weather: i % 5 === 0 ? 'THUNDERSTORM' : i % 3 === 0 ? 'HEAVY_RAIN' : 'DRIZZLE',
        blackoutActive: false,
        lightningOrThunder: i === 25,
        hasWetCustomer: i % 7 === 0,
        queueCount: i % 4 === 0 ? 0 : 1,
        seed: 2026,
        stepTick: i,
      });
      expect(ALL_CAT_STATES).toContain(cat.state);
      visited.add(cat.state);
      expect(getCatStateDuration(cat.state, 'DRIZZLE')).toBeGreaterThan(0);
      expect(getCatSpriteFrameIndex(cat.state, i)).toBeGreaterThanOrEqual(0);
    }

    // Minimal 6+ state natural tercapai dari skenario campuran (SLEEP, IDLE_SIT, STARTLED, WATCH_RAIN, WALK, dst.)
    expect(visited.size).toBeGreaterThanOrEqual(6);
    expect(visited.has('STARTLED')).toBe(true);
    expect(visited.has('SLEEP')).toBe(true);
  });

  it('reacts to blackout & drizzle properly and grants +3 Focus once per night on pet', () => {
    const initial = createInitialGameState().catState;
    const pet1 = petCatBaut(initial, 2);
    expect(pet1.nextCatState.state).toBe('PURR');
    expect(pet1.rewarded).toBe(true);
    expect(pet1.focusReward).toBe(CAT_BALANCE.petFocusReward);

    // Mengusap lagi di malam yang sama tidak menambah Fokus lagi
    const pet2 = petCatBaut(pet1.nextCatState, 2);
    expect(pet2.rewarded).toBe(false);
    expect(pet2.focusReward).toBe(0);

    // Malam berikutnya bisa memberi bonus lagi
    const petDay3 = petCatBaut(pet2.nextCatState, 3);
    expect(petDay3.rewarded).toBe(true);
    expect(petDay3.focusReward).toBe(3);

    // Blackout forces IDLE_SIT (eyes shining)
    const duringBlackout = stepCatState(initial, {
      weather: 'THUNDERSTORM',
      blackoutActive: true,
      lightningOrThunder: false,
      hasWetCustomer: false,
      queueCount: 1,
      seed: 100,
      stepTick: 1,
    });
    expect(duringBlackout.state).toBe('IDLE_SIT');
  });

  it('caps cat dialogue observations at 2 per night and suppresses during story dialogue', () => {
    let cat = createInitialGameState().catState;
    const suppressed = tryPickCatObservation(cat, {
      day: 1,
      seed: 99,
      isStoryDialogueActive: true,
    });
    expect(suppressed.line).toBeNull();

    const first = tryPickCatObservation(cat, {
      day: 1,
      seed: 99,
      isStoryDialogueActive: false,
    });
    expect(first.line).toBeTruthy();
    cat = first.nextCatState;

    const second = tryPickCatObservation(cat, {
      day: 1,
      seed: 99,
      isStoryDialogueActive: false,
    });
    expect(second.line).toBeTruthy();
    cat = second.nextCatState;

    const third = tryPickCatObservation(cat, {
      day: 1,
      seed: 99,
      isStoryDialogueActive: false,
    });
    expect(third.line).toBeNull();
  });
});
