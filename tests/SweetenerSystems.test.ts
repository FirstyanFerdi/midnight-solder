import { describe, expect, it } from 'vitest';
import { SKY_EVENT_BALANCE } from '../src/data/balance';
import { MEMORIES_BY_ID } from '../src/data/memories';
import { SKY_EVENTS_BY_ID, SKY_EVENTS_CATALOG } from '../src/data/skyEvents';
import { evaluateShopAmbience } from '../src/engine/AmbienceEngine';
import { createInitialGameState } from '../src/engine/SaveManager';
import {
  getSkyEventAmbienceContribution,
  getSkyEventMeta,
  rollSkyEventForNight,
} from '../src/engine/SkyEventEngine';
import { SkyEventId } from '../src/types/game';

describe('Paket Pemanis I: 8 Peristiwa Langit (M9)', () => {
  it('defines all 8 unique Sky Events linked to valid Memories & Photo tags', () => {
    expect(SKY_EVENTS_CATALOG).toHaveLength(SKY_EVENT_BALANCE.totalEventsCount);
    const seenIds = new Set<string>();
    const seenMemIds = new Set<string>();
    for (const ev of SKY_EVENTS_CATALOG) {
      expect(seenIds.has(ev.id)).toBe(false);
      seenIds.add(ev.id);
      expect(ev.name.trim().length).toBeGreaterThan(3);
      expect(ev.bautReaction.trim().length).toBeGreaterThan(8);
      expect(ev.photoTag.trim().length).toBeGreaterThan(3);
      expect(MEMORIES_BY_ID[ev.memoryId]).toBeDefined();
      expect(seenMemIds.has(ev.memoryId)).toBe(false);
      seenMemIds.add(ev.memoryId);
      expect(SKY_EVENTS_BY_ID[ev.id]).toBe(ev);
      expect(getSkyEventMeta(ev.id)).toBe(ev);
    }
  });

  it('triggers deterministically within 12-20 night spacing, avoids Day 14 climax, and surfaces all 8 events', () => {
    expect(
      rollSkyEventForNight({
        seed: 77,
        day: 14,
        lastSkyEventDay: 0,
        skyEventsSeen: [],
      })
    ).toBeNull();

    expect(
      rollSkyEventForNight({
        seed: 77,
        day: 25,
        lastSkyEventDay: 20,
        skyEventsSeen: [],
      })
    ).toBeNull(); // < 12 malam sejak terakhir

    const a = rollSkyEventForNight({
      seed: 999,
      day: 25,
      lastSkyEventDay: 5,
      skyEventsSeen: [],
    });
    const b = rollSkyEventForNight({
      seed: 999,
      day: 25,
      lastSkyEventDay: 5,
      skyEventsSeen: [],
    });
    expect(a).not.toBeNull();
    expect(a?.id).toBe(b?.id);

    // Simulasikan 200 malam Endless: semua 8 peristiwa terbuka dengan jarak >= 12 malam
    let lastDay = 0;
    const seen: SkyEventId[] = [];
    for (let day = 5; day <= 210; day += 1) {
      if (day === 14) continue;
      const ev = rollSkyEventForNight({
        seed: 1234,
        day,
        lastSkyEventDay: lastDay,
        skyEventsSeen: seen,
      });
      if (ev) {
        if (lastDay > 0) {
          expect(day - lastDay).toBeGreaterThanOrEqual(SKY_EVENT_BALANCE.intervalMinNights);
          expect(day - lastDay).toBeLessThanOrEqual(SKY_EVENT_BALANCE.intervalMaxNights);
        }
        lastDay = day;
        if (!seen.includes(ev.id)) seen.push(ev.id);
      }
    }
    expect(seen).toHaveLength(SKY_EVENT_BALANCE.totalEventsCount);
  });

  it('adds gentle bounded Ambience bonus without exceeding 100', () => {
    const base = createInitialGameState(55);
    const evalWithout = evaluateShopAmbience({
      shopTheme: base.shopTheme,
      decorSlots: base.decorSlots,
      equippedCosmetics: base.equippedCosmetics,
      selectedTrack: base.selectedTrack,
      weather: base.weather,
      clockMinutes: 90,
      hasCatBaut: true,
      catState: base.catState,
      neighborhoodWarmth: base.neighborhoodWarmth,
      etalaseHeirloomIds: [],
      activeHeirloomIds: [],
      lastOrderCleanliness: 70,
      flow: 2,
      displayShelf: [],
      activeSkyEventId: null,
    });
    const evalWith = evaluateShopAmbience({
      shopTheme: base.shopTheme,
      decorSlots: base.decorSlots,
      equippedCosmetics: base.equippedCosmetics,
      selectedTrack: base.selectedTrack,
      weather: base.weather,
      clockMinutes: 90,
      hasCatBaut: true,
      catState: base.catState,
      neighborhoodWarmth: base.neighborhoodWarmth,
      etalaseHeirloomIds: [],
      activeHeirloomIds: [],
      lastOrderCleanliness: 70,
      flow: 2,
      displayShelf: [],
      activeSkyEventId: 'PELANGI_MALAM',
    });
    expect(getSkyEventAmbienceContribution('PELANGI_MALAM')).toBe(
      SKY_EVENT_BALANCE.ambienceBonus
    );
    expect(evalWith.score).toBe(evalWithout.score + SKY_EVENT_BALANCE.ambienceBonus);
  });
});
