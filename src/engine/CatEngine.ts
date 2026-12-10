import { CAT_BALANCE } from '../data/balance';
import { CAT_LINES } from '../data/catLines';
import { CatRuntimeState, CatState, WeatherType } from '../types/game';
import { createSeededRng } from '../utils/rng';

export const ALL_CAT_STATES: readonly CatState[] = [
  'SLEEP',
  'IDLE_SIT',
  'STRETCH',
  'GROOM',
  'WATCH_RAIN',
  'STARTLED',
  'PURR',
  'WALK',
];

export const VALID_CAT_TRANSITIONS: Record<CatState, readonly CatState[]> = {
  SLEEP: ['STRETCH', 'IDLE_SIT', 'STARTLED', 'PURR'],
  IDLE_SIT: ['SLEEP', 'GROOM', 'WATCH_RAIN', 'WALK', 'STRETCH', 'STARTLED', 'PURR'],
  STRETCH: ['IDLE_SIT', 'WALK', 'SLEEP'],
  GROOM: ['IDLE_SIT', 'SLEEP', 'WATCH_RAIN'],
  WATCH_RAIN: ['IDLE_SIT', 'SLEEP', 'WALK', 'STARTLED'],
  STARTLED: ['IDLE_SIT', 'WATCH_RAIN', 'SLEEP'],
  PURR: ['IDLE_SIT', 'SLEEP', 'GROOM'],
  WALK: ['IDLE_SIT', 'WATCH_RAIN', 'SLEEP'],
};

export interface CatContext {
  weather: WeatherType;
  blackoutActive: boolean;
  lightningOrThunder: boolean;
  hasWetCustomer: boolean;
  queueCount: number;
  seed: number;
  stepTick: number;
  ambienceScore?: number;
}

/**
 * Mengembalikan durasi wajar (detik) tiap state kucing sesuai cuaca.
 */
export function getCatStateDuration(state: CatState, weather: WeatherType): number {
  if (state === 'SLEEP') {
    return weather === 'DRIZZLE' ? 18 : 11;
  }
  if (state === 'STARTLED') return 3;
  if (state === 'PURR') return 5;
  if (state === 'STRETCH') return 3.5;
  if (state === 'WALK') return 4.5;
  return 8;
}

/**
 * Transisi state machine murni untuk kucing Baut:
 * - Tidak pernah macet (selalu memilih state valid berikutnya)
 * - Reaksi kontekstual terhadap petir/blackout/hujan/pelanggan basah
 */
export function stepCatState(
  current: CatRuntimeState,
  ctx: CatContext
): CatRuntimeState {
  if (ctx.blackoutActive) {
    // Saat blackout, Baut duduk diam mengabaikan sekeliling (mata kecilnya bersinar)
    if (ctx.lightningOrThunder) {
      return { ...current, state: 'STARTLED' };
    }
    return { ...current, state: 'IDLE_SIT' };
  }

  if (ctx.lightningOrThunder) {
    return { ...current, state: 'STARTLED' };
  }

  const rng = createSeededRng(ctx.seed + ctx.stepTick * 977 + current.state.length * 31);

  // Pelanggan basah datang -> lebih suka mengamati hujan / naik ke konter kardus
  if (ctx.hasWetCustomer && current.state !== 'PURR' && rng() < 0.55) {
    return {
      ...current,
      state: 'WATCH_RAIN',
      location: 'COUNTER',
    };
  }

  // Suasana Nyaman/Legendaris (>=75) -> Baut betah rebahan/mendengkur di konter
  if ((ctx.ambienceScore ?? 0) >= 75 && rng() < 0.6) {
    return {
      ...current,
      state: rng() < 0.5 ? 'PURR' : 'SLEEP',
      location: 'COUNTER',
    };
  }

  // Gerimis -> tidur lebih sering & lebih lama
  if (ctx.weather === 'DRIZZLE' && current.state !== 'SLEEP' && rng() < 0.45) {
    return { ...current, state: 'SLEEP' };
  }

  const candidates = VALID_CAT_TRANSITIONS[current.state] ?? ['IDLE_SIT'];
  const nextState = candidates[Math.floor(rng() * candidates.length)] ?? 'IDLE_SIT';

  // Saat WALK dan toko sepi (queueCount === 0), pindah lokasi antara Konter & Meja Kerja
  const nextLocation =
    nextState === 'WALK' && ctx.queueCount === 0
      ? current.location === 'COUNTER'
        ? 'WORKBENCH'
        : 'COUNTER'
      : current.location;

  return {
    ...current,
    state: nextState,
    location: nextLocation,
  };
}

/**
 * Interaksi usap kucing: masuk ke state PURR dan memberi +3 Fokus maks 1x per malam.
 */
export function petCatBaut(
  current: CatRuntimeState,
  day: number
): {
  nextCatState: CatRuntimeState;
  focusReward: number;
  rewarded: boolean;
} {
  const canReward = current.lastPetNight < day;
  return {
    nextCatState: {
      ...current,
      state: 'PURR',
      lastPetNight: canReward ? day : current.lastPetNight,
    },
    focusReward: canReward ? CAT_BALANCE.petFocusReward : 0,
    rewarded: canReward,
  };
}

/**
 * Mengambil komentar nyeleneh kucing (maks 2 per malam, tidak muncul saat dialog cerita).
 */
export function tryPickCatObservation(
  current: CatRuntimeState,
  opts: {
    day: number;
    seed: number;
    isStoryDialogueActive: boolean;
  }
): { line: string | null; nextCatState: CatRuntimeState } {
  if (opts.isStoryDialogueActive) {
    return { line: null, nextCatState: current };
  }
  if (current.linesShownTonight >= CAT_BALANCE.maxLinesPerNight) {
    return { line: null, nextCatState: current };
  }
  const rng = createSeededRng(
    opts.seed + opts.day * 503 + current.linesShownTonight * 71
  );
  const idx = Math.floor(rng() * CAT_LINES.length);
  return {
    line: CAT_LINES[idx] ?? CAT_LINES[0],
    nextCatState: {
      ...current,
      linesShownTonight: current.linesShownTonight + 1,
    },
  };
}

/**
 * Memetakan state & tick animasi ke index frame sprite `cat_baut` (0..10).
 */
export function getCatSpriteFrameIndex(state: CatState, animTick: number): number {
  switch (state) {
    case 'SLEEP':
      return animTick % 2;
    case 'IDLE_SIT':
      return 2;
    case 'STRETCH':
      return 3;
    case 'GROOM':
      return 4;
    case 'WATCH_RAIN':
      return 5 + (animTick % 2);
    case 'STARTLED':
      return 7;
    case 'PURR':
      return 8;
    case 'WALK':
      return 9 + (animTick % 2);
  }
}
