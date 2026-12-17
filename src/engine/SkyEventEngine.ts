import { SKY_EVENT_BALANCE } from '../data/balance';
import { SKY_EVENTS_BY_ID, SKY_EVENTS_CATALOG, SkyEventSpec } from '../data/skyEvents';
import { SkyEventId } from '../types/game';
import { createSeededRng } from '../utils/rng';

/**
 * Memilih Peristiwa Langit opsional 1 kali setiap 12–20 malam secara seeded.
 * Selalu aman dilewati, memprioritaskan peristiwa yang belum pernah dialami,
 * dan menghindari malam klimaks cerita Hari 14.
 */
export function rollSkyEventForNight(params: {
  seed: number;
  day: number;
  lastSkyEventDay: number;
  skyEventsSeen: readonly SkyEventId[];
  pendingKStoryId?: string | null;
}): SkyEventSpec | null {
  if (params.day < 5) return null;
  if (params.day === 14) return null;
  if (params.pendingKStoryId) return null;

  const daysSince = params.lastSkyEventDay > 0 ? params.day - params.lastSkyEventDay : params.day;
  const minWait = SKY_EVENT_BALANCE.intervalMinNights;
  const maxWait = SKY_EVENT_BALANCE.intervalMaxNights;

  if (params.lastSkyEventDay > 0 && daysSince < minWait) {
    return null;
  }

  const rng = createSeededRng(params.seed + params.day * 977 + params.lastSkyEventDay * 53);
  const progress = (daysSince - minWait) / Math.max(1, maxWait - minWait);
  const chance = daysSince >= maxWait ? 1 : 0.25 + Math.max(0, progress) * 0.75;

  if (rng() > chance) return null;

  const seenSet = new Set(params.skyEventsSeen);
  const unseenPool = SKY_EVENTS_CATALOG.filter((e) => !seenSet.has(e.id));
  const pool = unseenPool.length > 0 ? unseenPool : SKY_EVENTS_CATALOG;
  const picked = pool[Math.floor(rng() * pool.length) % pool.length];
  return picked ?? SKY_EVENTS_CATALOG[0];
}

export function getSkyEventMeta(id: SkyEventId | null | undefined): SkyEventSpec | null {
  if (!id) return null;
  return SKY_EVENTS_BY_ID[id] ?? null;
}

export function getSkyEventAmbienceContribution(id: SkyEventId | null | undefined): number {
  return id ? SKY_EVENT_BALANCE.ambienceBonus : 0;
}
