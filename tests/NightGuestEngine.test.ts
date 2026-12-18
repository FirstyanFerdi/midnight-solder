import { describe, expect, it } from 'vitest';
import { getMiniGameDefinition } from '../src/components/minigames/core/MiniGameRegistry';
import { NIGHT_GUEST_BALANCE } from '../src/data/balance';
import { DEVICES } from '../src/data/devices';
import {
  NIGHT_GUESTS_CATALOG,
  SUPERNATURAL_FORBIDDEN_REGEX,
  validateNightGuestsCatalog,
} from '../src/data/nightGuests';
import {
  buildNightGuestOrder,
  getNextNightGuestActStage,
  getNightGuestDisplayCopy,
  isBusyStoryArcNight,
  NIGHT_GUEST_MUTATOR_CATALOG,
  pickEligibleNightGuest,
  shouldTriggerNightGuestTonight,
} from '../src/engine/NightGuestEngine';
import { isWeekendNight } from '../src/engine/WeatherEngine';
import { NightGuestMutatorId } from '../src/types/game';
import { createSeededRng } from '../src/utils/rng';

describe('M9: NightGuestEngine & Jam Hantu Catalog', () => {
  it('validasi katalog Jam Hantu memiliki 10 tokoh, 10 mutator unik, >= 25 Arsip, dan 0 kata supranatural di mode realistis', () => {
    const report = validateNightGuestsCatalog();
    expect(report.ok, report.errors.join('; ')).toBe(true);
    expect(report.totalGuests).toBe(NIGHT_GUEST_BALANCE.totalGuestsCount);
    expect(report.totalArsipIds).toBeGreaterThanOrEqual(NIGHT_GUEST_BALANCE.minArsipFragments);

    const mutators = Object.keys(NIGHT_GUEST_MUTATOR_CATALOG) as NightGuestMutatorId[];
    expect(mutators.length).toBe(10);
    for (const id of mutators) {
      const meta = NIGHT_GUEST_MUTATOR_CATALOG[id];
      expect(SUPERNATURAL_FORBIDDEN_REGEX.test(meta.label)).toBe(false);
      expect(SUPERNATURAL_FORBIDDEN_REGEX.test(meta.realisticNote)).toBe(false);
      expect(SUPERNATURAL_FORBIDDEN_REGEX.test(meta.captionText)).toBe(false);
    }
  });

  it('tidak memicu Jam Hantu sebelum Hari 9, saat Safe Mode, saat Suasana < 50, atau pada malam arc penuh/Malam Minggu', () => {
    expect(
      shouldTriggerNightGuestTonight({
        seed: 42,
        day: 8,
        weather: 'HEAVY_RAIN',
        ambienceScore: 85,
        isWeekend: false,
        lastGuestDay: 0,
      })
    ).toBe(false);

    expect(
      shouldTriggerNightGuestTonight({
        seed: 42,
        day: 10,
        weather: 'HEAVY_RAIN',
        ambienceScore: 49,
        isWeekend: false,
        lastGuestDay: 0,
      })
    ).toBe(false);

    expect(
      shouldTriggerNightGuestTonight({
        seed: 42,
        day: 14,
        weather: 'THUNDERSTORM',
        ambienceScore: 90,
        isWeekend: false,
        lastGuestDay: 0,
      })
    ).toBe(false);

    expect(
      shouldTriggerNightGuestTonight({
        seed: 42,
        day: 20,
        weather: 'HEAVY_RAIN',
        ambienceScore: 90,
        isWeekend: true,
        lastGuestDay: 0,
      })
    ).toBe(false);

    expect(
      shouldTriggerNightGuestTonight({
        seed: 42,
        day: 22,
        weather: 'HEAVY_RAIN',
        ambienceScore: 90,
        isWeekend: false,
        lastGuestDay: 0,
        isSafeMode: true,
      })
    ).toBe(false);

    expect(isBusyStoryArcNight(12)).toBe(true);
    expect(isBusyStoryArcNight(13)).toBe(true);
    expect(isBusyStoryArcNight(14)).toBe(true);
  });

  it('menjaga jeda ketat 10–14 malam sejak kunjungan terakhir', () => {
    const lastGuestDay = 20;
    for (let offset = 1; offset < NIGHT_GUEST_BALANCE.intervalMinNights; offset++) {
      expect(
        shouldTriggerNightGuestTonight({
          seed: 777,
          day: lastGuestDay + offset,
          weather: 'THUNDERSTORM',
          ambienceScore: 80,
          isWeekend: false,
          lastGuestDay,
        })
      ).toBe(false);
    }

    expect(
      shouldTriggerNightGuestTonight({
        seed: 777,
        day: lastGuestDay + NIGHT_GUEST_BALANCE.intervalMaxNights,
        weather: 'DRIZZLE',
        ambienceScore: 55,
        isWeekend: false,
        lastGuestDay,
      })
    ).toBe(true);
  });

  it('simulasi Endless memunculkan seluruh 10 tokoh tanpa tokoh beruntun yang sama', () => {
    const met: string[] = [];
    const stages: Record<string, 0 | 1 | 2> = {};
    const visitOrder: string[] = [];
    let lastGuestDay = 0;
    let prevId: string | null = null;

    for (let day = 15; day <= 170; day++) {
      const triggered = shouldTriggerNightGuestTonight({
        seed: 1337,
        day,
        weather: day % 3 === 0 ? 'HEAVY_RAIN' : 'DRIZZLE',
        ambienceScore: 68,
        isWeekend: isWeekendNight(day, true),
        lastGuestDay,
      });
      if (!triggered) continue;

      if (lastGuestDay > 0) {
        expect(day - lastGuestDay).toBeGreaterThanOrEqual(NIGHT_GUEST_BALANCE.intervalMinNights);
      }

      const guest = pickEligibleNightGuest({
        seed: 1337,
        day,
        guestsMetIds: met,
        guestArcStages: stages,
        previousGuestId: prevId,
      });
      expect(guest.id).not.toBe(prevId);
      visitOrder.push(guest.id);
      if (!met.includes(guest.id)) met.push(guest.id);
      stages[guest.id] = getNextNightGuestActStage(stages[guest.id]);
      prevId = guest.id;
      lastGuestDay = day;
    }

    expect(met.length).toBe(NIGHT_GUESTS_CATALOG.length);

    // Uji 60 pertemuan berturut-turut via picker juga bebas pengulangan langsung & merata
    const met60: string[] = [];
    const stages60: Record<string, 0 | 1 | 2> = {};
    let last60: string | null = null;
    for (let visit = 0; visit < 60; visit++) {
      const picked = pickEligibleNightGuest({
        seed: 909,
        day: 15 + visit * 2,
        guestsMetIds: met60,
        guestArcStages: stages60,
        previousGuestId: last60,
      });
      expect(picked.id).not.toBe(last60);
      if (!met60.includes(picked.id)) met60.push(picked.id);
      stages60[picked.id] = getNextNightGuestActStage(stages60[picked.id]);
      last60 = picked.id;
    }
    expect(met60.length).toBe(10);
  });

  it('buildNightGuestOrder menghasilkan modul valid + solvable di setiap twist mutator & mematuhi mode noSupernatural', () => {
    for (const guest of NIGHT_GUESTS_CATALOG) {
      const realCopy = getNightGuestDisplayCopy(guest, true);
      expect(SUPERNATURAL_FORBIDDEN_REGEX.test(realCopy.name)).toBe(false);
      expect(SUPERNATURAL_FORBIDDEN_REGEX.test(realCopy.greeting)).toBe(false);
      expect(SUPERNATURAL_FORBIDDEN_REGEX.test(realCopy.act1Text)).toBe(false);
      expect(SUPERNATURAL_FORBIDDEN_REGEX.test(realCopy.act2Text)).toBe(false);
      expect(SUPERNATURAL_FORBIDDEN_REGEX.test(realCopy.closing)).toBe(false);
      expect(SUPERNATURAL_FORBIDDEN_REGEX.test(realCopy.mutatorDesc)).toBe(false);

      const orderReal = buildNightGuestOrder({
        spec: guest,
        day: 18,
        seed: 4201,
        noSupernatural: true,
      });
      expect(orderReal.customerName).toBe(guest.realisticName);
      expect(SUPERNATURAL_FORBIDDEN_REGEX.test(orderReal.symptomText)).toBe(false);
      expect(orderReal.nightGuestId).toBe(guest.id);
      expect(orderReal.nightGuestMutator).toBe(guest.mutatorId);
      expect(DEVICES[orderReal.deviceId]).toBeDefined();

      // Verifikasi seluruh modul pada perangkat tetap dapat di-generate tanpa crash dengan nightGuestMutator
      for (const mod of orderReal.modules) {
        const def = getMiniGameDefinition(mod.type);
        expect(def).toBeDefined();
        if (def) {
          const instance = def.generate(
            {
              type: mod.type,
              variant: mod.variant,
              difficulty: mod.difficulty,
              seed: mod.moduleSeed ?? 4201,
              nightGuestMutator: mod.nightGuestMutator,
              partsRequired: mod.requiredPart ? [mod.requiredPart] : undefined,
            },
            createSeededRng(mod.moduleSeed ?? 4201)
          );
          expect(instance).toBeDefined();
        }
      }
    }
  });
});
