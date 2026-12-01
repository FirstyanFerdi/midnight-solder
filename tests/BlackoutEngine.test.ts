import { describe, expect, it } from 'vitest';
import { BLACKOUT_BALANCE } from '../src/data/balance';
import {
  activateBlackout,
  applyBlackoutSuccess,
  applyBlackoutTimeout,
  scheduleBlackoutForNight,
  shouldTriggerBlackoutNow,
  tickBlackoutTimer,
} from '../src/engine/BlackoutEngine';
import { createInitialGameState } from '../src/engine/SaveManager';

describe('BlackoutEngine', () => {
  it('only schedules blackout on THUNDERSTORM within 22:30-02:00 at ~35% rate', () => {
    expect(scheduleBlackoutForNight('DRIZZLE', 4, 100).scheduledMinute).toBeNull();
    expect(scheduleBlackoutForNight('HEAVY_RAIN', 4, 100).scheduledMinute).toBeNull();

    let triggered = 0;
    for (let s = 1; s <= 200; s++) {
      const b = scheduleBlackoutForNight('THUNDERSTORM', 4, s * 13);
      if (b.scheduledMinute !== null) {
        triggered += 1;
        expect(b.scheduledMinute).toBeGreaterThanOrEqual(BLACKOUT_BALANCE.minMinute);
        expect(b.scheduledMinute).toBeLessThanOrEqual(BLACKOUT_BALANCE.maxMinute);
      }
    }
    expect(triggered).toBeGreaterThan(45);
    expect(triggered).toBeLessThan(95);
  });

  it('defers blackout during K dialogue and triggers once finished', () => {
    const state = createInitialGameState();
    state.phase = 'NIGHT_SHIFT';
    state.weather = 'THUNDERSTORM';
    state.clockMinutes = 250;
    state.blackoutState = {
      active: false,
      triggeredTonight: false,
      scheduledMinute: 245,
      remainingSeconds: 0,
      resolved: 'NONE',
    };
    state.nightSubState = 'STORY_SCENE';
    state.activeStoryNodeId = 'k_arc1_intro_1';

    expect(shouldTriggerBlackoutNow(state)).toBe(false);

    state.nightSubState = 'COUNTER_IDLE';
    state.activeStoryNodeId = null;
    expect(shouldTriggerBlackoutNow(state)).toBe(true);
  });

  it('applies +10 Focus on success, -15 Focus without rep penalty on timeout, and protects Zen Mode', () => {
    const state = createInitialGameState();
    state.focus = 60;
    state.reputation = 55;
    state.blackoutState = activateBlackout(state.blackoutState);

    const restored = applyBlackoutSuccess(state);
    expect(restored.blackoutState.active).toBe(false);
    expect(restored.blackoutState.resolved).toBe('RESTORED');
    expect(restored.focus).toBe(70);
    expect(restored.reputation).toBe(55);

    const timedOut = applyBlackoutTimeout(state);
    expect(timedOut.blackoutState.active).toBe(false);
    expect(timedOut.blackoutState.resolved).toBe('TIMEOUT');
    expect(timedOut.focus).toBe(45);
    expect(timedOut.reputation).toBe(55);

    // Zen Mode: timer tidak habis & tidak ada penalti
    const zenTick = tickBlackoutTimer(state.blackoutState, 25, true);
    expect(zenTick.timedOut).toBe(false);
    const zenTimeout = applyBlackoutTimeout({
      ...state,
      settings: { ...state.settings, zenMode: true },
    });
    expect(zenTimeout.focus).toBe(60);
  });
});
