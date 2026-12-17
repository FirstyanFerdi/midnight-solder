import { describe, expect, it } from 'vitest';
import { getMiniGameDefinition } from '../src/components/minigames/core/MiniGameRegistry';
import { BAUT_EVOLUTION_BALANCE, BREW_BALANCE, SKY_EVENT_BALANCE } from '../src/data/balance';
import { BAUT_COSTUMES, BAUT_PERSONALITIES, BAUT_TRICKS } from '../src/data/bautEvolution';
import { MEMORIES_BY_ID } from '../src/data/memories';
import { SKY_EVENTS_BY_ID, SKY_EVENTS_CATALOG } from '../src/data/skyEvents';
import { evaluateShopAmbience } from '../src/engine/AmbienceEngine';
import {
  assignBautPersonality,
  isKittenVisitorEligible,
  performBautTrick,
  syncBautEvolutionProgress,
} from '../src/engine/CatEngine';
import {
  BREW_RECIPES,
  buildBrewBuffEffect,
  computeBrewAccuracy,
  generateBrewInstance,
  gradeBrewAccuracy,
} from '../src/engine/games/BrewEngine';
import { createInitialGameState } from '../src/engine/SaveManager';
import {
  getSkyEventAmbienceContribution,
  getSkyEventMeta,
  rollSkyEventForNight,
} from '../src/engine/SkyEventEngine';
import { getEffectiveStats } from '../src/engine/UpgradeEngine';
import { buildTomorrowTeaser } from '../src/engine/LedgerSummaryEngine';
import { serializeTelemetryLogs } from '../src/engine/TelemetryEngine';
import { useGameStore } from '../src/store/useGameStore';
import { SkyEventId } from '../src/types/game';
import { createSeededRng } from '../src/utils/rng';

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

  it('BREW module passes 200 seeds x 3 difficulties reachability, determinism, pure grading & bounded buffs', () => {
    const def = getMiniGameDefinition('BREW');
    expect(def).toBeDefined();
    expect(def?.canUseInPractice).toBe(true);
    expect(Object.keys(BREW_RECIPES)).toHaveLength(3);

    const variants = ['KOPI_TUBRUK', 'TEH_TUBRUK', 'WEDANG_JAHE'] as const;
    for (const difficulty of [1, 2, 3] as const) {
      for (let seed = 1; seed <= 200; seed += 1) {
        const variant = variants[seed % variants.length];
        const instA = generateBrewInstance(
          { type: 'BREW', variant, difficulty, seed },
          createSeededRng(seed)
        );
        const instB = generateBrewInstance(
          { type: 'BREW', variant, difficulty, seed },
          createSeededRng(seed)
        );
        expect(instA).toEqual(instB);
        expect(instA.tempTolerance).toBeGreaterThanOrEqual(0.14);
        expect(instA.pourTolerance).toBeGreaterThanOrEqual(0.14);

        const perfect = computeBrewAccuracy({
          tempRatio: instA.idealTempRatio,
          idealTempRatio: instA.idealTempRatio,
          tempTolerance: instA.tempTolerance,
          pourRatio: instA.idealPourRatio,
          idealPourRatio: instA.idealPourRatio,
          pourTolerance: instA.pourTolerance,
          stirsDone: instA.stirTargetCount,
          stirTargetCount: instA.stirTargetCount,
        });
        expect(perfect).toBe(100);
      }
    }

    expect(gradeBrewAccuracy(92)).toBe('JUARA');
    expect(gradeBrewAccuracy(70)).toBe('MANTAP');
    expect(gradeBrewAccuracy(42)).toBe('BIASA');

    const buff = buildBrewBuffEffect('KOPI_TUBRUK', 94);
    expect(buff.ambienceBonus).toBe(BREW_BALANCE.grades.JUARA.ambienceBonus);
    const stats = getEffectiveStats([], 0, {
      brewFocusDecayScale: buff.focusDecayScale,
      brewPatienceBonus: buff.patienceBonus,
    });
    expect(stats.focusDecayMultiplier).toBeLessThan(1);
    expect(stats.customerPatienceMultiplier).toBeGreaterThan(1);
  });

  it('Baut Berkembang enforces 4 personalities, 16 costumes, 10 tricks (1/night cap), cosmetic kitten visitor & zero harm mechanics', () => {
    expect(Object.keys(BAUT_PERSONALITIES)).toHaveLength(4);
    expect(BAUT_COSTUMES).toHaveLength(BAUT_EVOLUTION_BALANCE.totalCostumesCount);
    expect(BAUT_TRICKS).toHaveLength(BAUT_EVOLUTION_BALANCE.totalTricksCount);

    const state = createInitialGameState(717);
    state.ownedUpgrades.push('kucing_baut');
    state.ambienceScore = 82;
    state.neighborhoodWarmth.kedai_sari = 5;
    state.neighborhoodWarmth.pos_ronda = 5;
    state.neighborhoodWarmth.rumah_hendra = 5;
    state.neighborhoodWarmth.kos_mira = 5; // total 20 >= threshold 20
    state.bautEvolution.petTotal = 12;

    const synced = syncBautEvolutionProgress(state.bautEvolution, state);
    expect(synced.personality).toBe(
      assignBautPersonality({ calmNights: 0, busyNights: 0, petTotal: 12, seed: 717 })
    );
    expect(synced.unlockedTricks).toHaveLength(10);
    expect(synced.kittenPresentTonight).toBe(true);
    expect(synced.kittenVisitCount).toBe(1);
    expect(
      isKittenVisitorEligible({
        hasCatBaut: true,
        ambienceScore: 70,
        totalGangWarmth: 20,
      })
    ).toBe(false);

    // Pastikan tidak ada field lapar / sakit / mati
    const keys = Object.keys(synced).join(',').toLowerCase();
    expect(keys).not.toContain('hunger');
    expect(keys).not.toContain('sick');
    expect(keys).not.toContain('dead');
    expect(keys).not.toContain('death');

    // Batas 1 trik per malam
    const t1 = performBautTrick(synced, 5, 717);
    expect(t1.performed).toBe(true);
    expect(t1.focusReward).toBe(2);
    const t2 = performBautTrick(t1.nextBaut, 5, 717);
    expect(t2.performed).toBe(false);
    expect(t2.focusReward).toBe(0);
  });

  it('menghubungkan seduhan_cermat ke BrewEngine, Telemetri v1.7.0, dan Teaser Rekap Malam', () => {
    const baseBuff = buildBrewBuffEffect('KOPI_TUBRUK', 92, 0);
    const skilledBuff = buildBrewBuffEffect('KOPI_TUBRUK', 92, 3);
    expect(skilledBuff.patienceBonus).toBeGreaterThan(baseBuff.patienceBonus);
    expect(skilledBuff.ambienceBonus).toBeGreaterThan(baseBuff.ambienceBonus);

    const teaser = buildTomorrowTeaser({
      day: 11,
      seed: 123,
      endlessMode: false,
      weatherByDay: {},
      pendingKStoryId: null,
      pendingExhibitionShow: true,
      rivalIntroduced: true,
    });
    expect(teaser).toContain('Pameran Gang');
    expect(teaser).toContain('Bang Jarot');

    useGameStore.getState().startNewGame('NORMAL');
    const jsonStr = useGameStore.getState().exportTelemetryLogsJson();
    const parsed = JSON.parse(jsonStr) as {
      app: string;
      version: string;
      fase12Summary: { detectiveRank: number; bautPersonality: string } | null;
    };
    expect(parsed.app).toBe('Midnight Solder');
    expect(parsed.version).toBe('1.7.0');
    expect(parsed.fase12Summary?.detectiveRank).toBe(1);
    expect(parsed.fase12Summary?.bautPersonality).toBeTruthy();

    const rawDirect = JSON.parse(serializeTelemetryLogs([])) as { version: string };
    expect(rawDirect.version).toBe('1.7.0');
  });
});
