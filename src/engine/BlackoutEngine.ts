import { BLACKOUT_BALANCE } from '../data/balance';
import { STORY_DIALOGUES } from '../data/dialogue';
import { BlackoutState, GameState, WeatherType } from '../types/game';
import { clamp } from '../utils/math';
import { createSeededRng, randomInt } from '../utils/rng';

export function createInactiveBlackoutState(): BlackoutState {
  return {
    active: false,
    triggeredTonight: false,
    scheduledMinute: null,
    remainingSeconds: 0,
    resolved: 'NONE',
  };
}

export function scheduleBlackoutForNight(
  weather: WeatherType,
  day: number,
  seed: number
): BlackoutState {
  if (weather !== 'THUNDERSTORM') {
    return createInactiveBlackoutState();
  }

  const rng = createSeededRng(seed + day * 5381 + 19);
  if (rng() >= BLACKOUT_BALANCE.chanceOnThunderstorm) {
    return createInactiveBlackoutState();
  }

  const scheduledMinute = randomInt(
    rng,
    BLACKOUT_BALANCE.minMinute,
    BLACKOUT_BALANCE.maxMinute
  );

  return {
    active: false,
    triggeredTonight: false,
    scheduledMinute,
    remainingSeconds: 0,
    resolved: 'NONE',
  };
}

export function isKStoryDialogueActive(state: GameState): boolean {
  if (state.nightSubState !== 'STORY_SCENE' || !state.activeStoryNodeId) {
    return false;
  }
  const node = STORY_DIALOGUES[state.activeStoryNodeId];
  return (
    node?.speakerId === 'char_k' ||
    state.activeStoryNodeId.startsWith('k_') ||
    state.activeStoryNodeId.startsWith('epilogue_d14_k')
  );
}

export function shouldTriggerBlackoutNow(state: GameState): boolean {
  if (state.phase !== 'NIGHT_SHIFT' || state.isPaused) return false;
  if (state.blackoutState.active || state.blackoutState.triggeredTonight) {
    return false;
  }
  if (state.blackoutState.scheduledMinute === null) return false;
  if (state.clockMinutes < state.blackoutState.scheduledMinute) return false;
  if (isKStoryDialogueActive(state)) return false;
  return true;
}

export function activateBlackout(blackoutState: BlackoutState): BlackoutState {
  return {
    ...blackoutState,
    active: true,
    triggeredTonight: true,
    remainingSeconds: BLACKOUT_BALANCE.durationSeconds,
    resolved: 'NONE',
  };
}

export function tickBlackoutTimer(
  blackoutState: BlackoutState,
  deltaRealSeconds: number,
  zenMode: boolean
): {
  nextState: BlackoutState;
  timedOut: boolean;
} {
  if (!blackoutState.active) {
    return { nextState: blackoutState, timedOut: false };
  }
  if (zenMode) {
    return { nextState: blackoutState, timedOut: false };
  }

  const nextRemaining = Math.max(0, blackoutState.remainingSeconds - deltaRealSeconds);
  if (nextRemaining <= 0) {
    return {
      nextState: {
        ...blackoutState,
        remainingSeconds: 0,
      },
      timedOut: true,
    };
  }

  return {
    nextState: {
      ...blackoutState,
      remainingSeconds: nextRemaining,
    },
    timedOut: false,
  };
}

export function applyBlackoutSuccess(state: GameState): GameState {
  return {
    ...state,
    focus: clamp(state.focus + BLACKOUT_BALANCE.rewardFocus, 0, 100),
    blackoutState: {
      ...state.blackoutState,
      active: false,
      remainingSeconds: 0,
      resolved: 'RESTORED',
    },
  };
}

export function applyBlackoutTimeout(state: GameState): GameState {
  const nextFocus = state.settings.zenMode
    ? state.focus
    : clamp(state.focus + BLACKOUT_BALANCE.penaltyFocus, 0, 100);

  return {
    ...state,
    focus: nextFocus,
    blackoutState: {
      ...state.blackoutState,
      active: false,
      remainingSeconds: 0,
      resolved: 'TIMEOUT',
    },
  };
}
