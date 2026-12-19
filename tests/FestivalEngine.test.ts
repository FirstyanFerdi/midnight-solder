import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { FESTIVAL_BALANCE } from '../src/data/balance';
import { DEVICES } from '../src/data/devices';
import { DECOR_BY_ID } from '../src/data/decorations';
import { FESTIVALS_CATALOG } from '../src/data/festivals';
import { FURNITURE_BY_ID, LEGACY_DECOR_TO_FURNITURE_ID } from '../src/data/furniture';
import { MEMORIES_BY_ID } from '../src/data/memories';
import { MUSIC_CASSETTES_BY_ID } from '../src/data/musicTracks';
import { computeLiveAmbience } from '../src/engine/AmbienceEngine';
import { collectEligibleExhibitionItems, evaluateExhibitionShow } from '../src/engine/ExhibitionEngine';
import { generateProgression } from '../src/engine/MusicGenerator';
import { createInitialGameState } from '../src/engine/SaveManager';
import {
  advanceFestivalForMorning,
  completeFestivalActivity,
  computeFestivalAmbienceBonus,
  contributeFestivalBoard,
  createDefaultFestivalState,
  finishFestivalAndBuildOutcome,
  isMainStoryArcDay,
  pickFestivalByCycle,
  startFestival,
} from '../src/engine/FestivalEngine';
import { CounterSceneCanvas } from '../src/components/counter/CounterSceneCanvas';
import { FestivalModal } from '../src/components/shop/FestivalModal';
import { FestivalId, MusicTrackId } from '../src/types/game';

describe('FestivalEngine, Tugu Lampu Gang & Siklus Netral (M9)', () => {
  it('menyediakan tepat 6 festival budaya inklusif dengan identitas, tema, dan aktivitas lengkap', () => {
    expect(FESTIVALS_CATALOG.length).toBe(FESTIVAL_BALANCE.totalFestivals);
    const ids = new Set<FestivalId>();
    const tracks = new Set<string>();
    const decors = new Set<string>();

    for (const f of FESTIVALS_CATALOG) {
      ids.add(f.id);
      tracks.add(f.rewardTapeTrackId);
      decors.add(f.rewardDecorId);
      expect(f.activities.length).toBe(3);
      expect(f.boardTarget).toBe(100);
      expect(/korslet\s+kenangan/i.test(`${f.name} ${f.description}`)).toBe(false);
    }

    expect(ids.size).toBe(6);
    expect(tracks.size).toBe(6);
    expect(decors.size).toBe(6);
  });

  it('tidak pernah menggusur hari cerita utama H1-H14 & memutar ke-6 festival secara adil pasca H14 / Endless', () => {
    let state = createDefaultFestivalState();
    const seenStarts: FestivalId[] = [];

    // Simulasikan Hari 2 s/d Hari 14 dalam mode cerita utama
    for (let d = 2; d <= 14; d += 1) {
      expect(isMainStoryArcDay(d, false)).toBe(true);
      const step = advanceFestivalForMorning({
        state,
        nextDay: d,
        endlessMode: false,
      });
      state = step.nextState;
      expect(step.startedFestival).toBeNull();
      expect(state.activeFestivalId).toBeNull();
    }

    // Begitu masuk Hari 15..100 (pasca cerita / Endless), seluruh 6 festival berputar merata tiap 14 hari
    for (let d = 15; d <= 105; d += 1) {
      const step = advanceFestivalForMorning({
        state,
        nextDay: d,
        endlessMode: true,
      });
      state = step.nextState;
      if (step.startedFestival) {
        seenStarts.push(step.startedFestival.id);
      }
    }

    expect(seenStarts.length).toBeGreaterThanOrEqual(6);
    const uniqueSeen = new Set(seenStarts);
    expect(uniqueSeen.size).toBe(FESTIVALS_CATALOG.length);
    expect(pickFestivalByCycle(0).id).toBe('PASAR_MALAM_GANG');
    expect(pickFestivalByCycle(6).id).toBe('PASAR_MALAM_GANG');
  });

  it('mengakomodasi Papan Gotong Royong anti-bersalah (0% tetap sah & Tugu naik bertahap 0..6)', () => {
    let state = createDefaultFestivalState();

    // Uji 0% partisipasi ("Ikut Sebisanya") -> tetap sah menaikkan Tugu Tahap 1 dan memberi hadiah
    state = startFestival(state, 'PASAR_MALAM_GANG', 15);
    const zeroOutcome = finishFestivalAndBuildOutcome(state, 16);
    expect(zeroOutcome).not.toBeNull();
    expect(zeroOutcome?.boardPercent).toBe(0);
    expect(zeroOutcome?.landmarkStageAfter).toBe(1);
    expect(zeroOutcome?.summaryText).toBeTruthy();

    state = zeroOutcome!.nextState;
    expect(state.completedFestivalIds).toContain('PASAR_MALAM_GANG');
    expect(state.unlockedDecorIds).toContain('decor_fest_lampion_pasar');

    // Uji kemajuan papan lewat aktivitas + servis lalu naikkan Tugu sampai Tahap 6 maks
    state = startFestival(state, 'MALAM_HAJATAN', 30);
    const actRes = completeFestivalActivity(state, 'act_hajat_mic');
    expect(actRes.completed).toBe(true);
    state = contributeFestivalBoard(actRes.nextState, 40, { servedThemedOrder: true });
    expect(state.communityBoardProgress).toBe(75);
    expect(state.themedOrdersServed).toBe(1);

    for (let stage = 1; stage < 8; stage += 1) {
      if (!state.activeFestivalId) {
        state = startFestival(state, FESTIVALS_CATALOG[stage % 6]!.id, 32 + stage);
      }
      state = finishFestivalAndBuildOutcome(state, 33 + stage)!.nextState;
    }
    expect(state.landmarkStage).toBe(FESTIVAL_BALANCE.landmarkMaxStage);
  });

  it('menghitung bonus Suasana berbatas <= 8 & merender CounterSceneCanvas di semua tahap Tugu 0..6', () => {
    let state = createDefaultFestivalState();
    expect(computeFestivalAmbienceBonus(state)).toBe(0);

    state = startFestival(state, 'PANEN_HUJAN', 15);
    state = { ...state, landmarkStage: 6 };
    const maxFestBonus = computeFestivalAmbienceBonus(state);
    expect(maxFestBonus).toBeLessThanOrEqual(FESTIVAL_BALANCE.ambienceMaxBonus);
    expect(maxFestBonus).toBe(FESTIVAL_BALANCE.ambienceMaxBonus);

    const baseSave = createInitialGameState(101);
    const ambBase = computeLiveAmbience({
      ...baseSave,
      festivalState: createDefaultFestivalState(),
    });
    const ambFest = computeLiveAmbience({
      ...baseSave,
      festivalState: state,
    });
    expect(ambFest.score - ambBase.score).toBe(FESTIVAL_BALANCE.ambienceMaxBonus);

    const html = renderToStaticMarkup(
      createElement(CounterSceneCanvas, {
        weather: 'DRIZZLE',
        day: 16,
        clockMinutes: 90,
        carryOverCount: 0,
        hasWetCustomer: false,
        isWeekendRush: false,
        blackoutActive: false,
        qualityLevel: 'MEDIUM',
        filmGrain: false,
        reduceMotion: true,
        seed: 101,
        isPaused: false,
        tuguLandmarkStage: 6,
        activeFestivalId: 'PANEN_HUJAN',
      })
    );
    expect(html).toContain('canvas');
  });

  it('memvalidasi 30 Kenangan Festival, dekorasi, furnitur, 6 trek musik, 2 babak pelanggan, sinergi Pameran & SSR FestivalModal (M10)', () => {
    const festMemoryIds = new Set<string>();
    const themeTagSet = new Set<string>();

    for (const f of FESTIVALS_CATALOG) {
      expect(f.rewardMemoryIds.length).toBe(FESTIVAL_BALANCE.minMemoriesPerFestival);
      for (const mid of f.rewardMemoryIds) {
        const mem = MEMORIES_BY_ID[mid];
        expect(mem).toBeDefined();
        expect(DEVICES[mem.deviceId]).toBeDefined();
        expect(/korslet\s+kenangan/i.test(`${mem.title} ${mem.text}`)).toBe(false);
        festMemoryIds.add(mid);
      }

      expect(DECOR_BY_ID[f.rewardDecorId]).toBeDefined();
      expect(FURNITURE_BY_ID[f.rewardFurnitureId]).toBeDefined();
      expect(LEGACY_DECOR_TO_FURNITURE_ID[f.rewardDecorId]).toBe(f.rewardFurnitureId);
      const track = MUSIC_CASSETTES_BY_ID[f.rewardTapeTrackId as MusicTrackId];
      expect(track).toBeDefined();
      const prog = generateProgression(101, track.id, 'DRIZZLE');
      expect(prog.bars.length).toBe(4);

      expect(f.themedCustomerActs.length).toBe(2);
      for (const act of f.themedCustomerActs) {
        expect(DEVICES[act.deviceId]).toBeDefined();
      }
      expect(f.crossSystemLinks.exhibitionBonusHint).toBeTruthy();
      expect(f.crossSystemLinks.rivalChallengeHint).toBeTruthy();
      expect(f.crossSystemLinks.mysteryCaseHint).toBeTruthy();
      expect(f.crossSystemLinks.dayPhaseHint).toBeTruthy();
      expect(f.crossSystemLinks.mixtapeMoodHint).toBeTruthy();
      themeTagSet.add(f.suggestedThemeId);
    }

    expect(festMemoryIds.size).toBe(30);
    expect(themeTagSet.size).toBe(6);

    const s = createInitialGameState(404);
    const richState = {
      ...s,
      shopTheme: 'NEON_BASAH' as const,
      craftedItems: [
        {
          uid: 'craft_test_fest',
          blueprintId: 'bp_lampu_kaleng',
          name: 'Lampu Kaleng Neon',
          qualityScore: 88,
          qualityTier: 'BAGUS' as const,
          mod: 'LED_WARNA' as const,
          sellPrice: 45_000,
          createdDay: 10,
        },
      ],
    };
    const items = collectEligibleExhibitionItems(richState, []);
    const normalExh = evaluateExhibitionShow({
      state: { ...richState, festivalState: createDefaultFestivalState() },
      themeId: 'NEON_KOTA',
      slots: items,
      seed: 123,
    });
    const festExh = evaluateExhibitionShow({
      state: {
        ...richState,
        festivalState: startFestival(createDefaultFestivalState(), 'PASAR_MALAM_GANG', 15),
      },
      themeId: 'NEON_KOTA',
      slots: items,
      seed: 123,
    });
    expect(festExh.entry.avgScore).toBeGreaterThanOrEqual(normalExh.entry.avgScore);

    const modalHtml = renderToStaticMarkup(
      createElement(FestivalModal, { isOpen: true, onClose: () => {} })
    );
    expect(modalHtml).toContain('Festival Gang');
    expect(modalHtml).toContain('Tugu Lampu Gang');
  });
});
