import { NIGHT_EVENT_BALANCE } from '../data/balance';
import {
  NIGHT_EVENTS,
  NIGHT_EVENTS_BY_ID,
  NightEventChoice,
  NightEventDefinition,
} from '../data/nightEvents';
import { NightSubState, WeatherType } from '../types/game';
import { createSeededRng } from '../utils/rng';

export function shouldTriggerNightEventNow(params: {
  clockMinutes: number;
  nightSubState: NightSubState;
  activeNightEventId: string | null;
  blackoutActive: boolean;
  nightEventsShownTonight: number;
  day: number;
  seed: number;
}): boolean {
  if (params.activeNightEventId) return false;
  if (params.blackoutActive) return false;
  // Jangan memotong cerita utama, inspeksi, atau serah terima
  if (params.nightSubState !== 'COUNTER_IDLE') return false;
  if (params.nightEventsShownTonight >= NIGHT_EVENT_BALANCE.maxEventsPerNight) {
    return false;
  }

  // Slot 1 sekitar 22:30+ (menit 90+), slot 2 sekitar 00:50+ (menit 230+)
  if (params.nightEventsShownTonight === 0 && params.clockMinutes >= 90) {
    return true;
  }
  if (params.nightEventsShownTonight === 1 && params.clockMinutes >= 230) {
    const rng = createSeededRng(params.seed + params.day * 2207 + 71);
    return rng() < NIGHT_EVENT_BALANCE.triggerChance;
  }
  return false;
}

export function getEligibleNightEvents(params: {
  day: number;
  weather: WeatherType;
  isWeekendRush: boolean;
  lastNightEventId: string | null;
}): NightEventDefinition[] {
  const pool = NIGHT_EVENTS.filter((ev) => {
    if (ev.id === params.lastNightEventId) return false;
    if (ev.minDay && params.day < ev.minDay) return false;
    if (ev.weekendOnly && !params.isWeekendRush) return false;
    if (ev.weatherFilter && !ev.weatherFilter.includes(params.weather)) return false;
    return true;
  });

  if (pool.length > 0) return pool;
  return NIGHT_EVENTS.filter((ev) => ev.id !== params.lastNightEventId);
}

export function pickNextNightEvent(params: {
  day: number;
  seed: number;
  weather: WeatherType;
  isWeekendRush: boolean;
  nightEventsShownTonight: number;
  lastNightEventId: string | null;
  nightEventHistory: readonly string[];
  positiveBias?: number;
}): NightEventDefinition {
  const eligible = getEligibleNightEvents({
    day: params.day,
    weather: params.weather,
    isWeekendRush: params.isWeekendRush,
    lastNightEventId: params.lastNightEventId,
  });

  const rng = createSeededRng(
    params.seed + params.day * 4093 + params.nightEventsShownTonight * 313
  );

  // Utamakan kejadian yang belum pernah ditemui agar malam terasa selalu baru
  const seenSet = new Set(params.nightEventHistory);
  const unseen = eligible.filter((ev) => !seenSet.has(ev.id));
  const candidates = unseen.length > 0 ? unseen : eligible;

  const positiveBias = Math.max(0, Math.min(0.15, params.positiveBias ?? 0));
  if (positiveBias > 0 && rng() < 0.55 + positiveBias) {
    const posPool = candidates.filter((ev) => ev.positive);
    if (posPool.length > 0) {
      return posPool[Math.floor(rng() * posPool.length)];
    }
  }

  return candidates[Math.floor(rng() * candidates.length)] ?? NIGHT_EVENTS[0];
}

export function resolveNightEventChoice(
  eventId: string,
  choiceId: string
): {
  event: NightEventDefinition;
  choice: NightEventChoice;
} | null {
  const event = NIGHT_EVENTS_BY_ID[eventId];
  if (!event) return null;
  const choice = event.choices.find((c) => c.id === choiceId) ?? event.choices[0];
  if (!choice) return null;
  return { event, choice };
}
