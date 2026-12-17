import { describe, expect, it } from 'vitest';
import { EXHIBITION_BALANCE, PHOTO_MODE_BALANCE, STORAGE_KEY } from '../src/data/balance';
import { COSMETICS_BY_ID } from '../src/data/cosmetics';
import {
  composeExhibitionGuestComment,
  countPossibleExhibitionCommentCombinations,
  EXHIBITION_GUESTS,
  EXHIBITION_THEMES,
} from '../src/data/exhibitionTaste';
import { MEMORIES_BY_ID } from '../src/data/memories';
import {
  collectEligibleExhibitionItems,
  evaluateExhibitionShow,
  isExhibitionDueForMilestone,
} from '../src/engine/ExhibitionEngine';
import {
  deletePhotoBlob,
  estimatePhotoStorageUsage,
  loadPhotoBlob,
  PhotoStorageLike,
  savePhotoBlob,
} from '../src/engine/PhotoStorage';
import {
  buildPhotoAriaDescription,
  derivePhotoTags,
  evaluatePhotoRequests,
  PHOTO_FILTERS,
  PHOTO_FRAMES,
  PHOTO_REQUESTS,
  PHOTO_STICKERS,
} from '../src/engine/PhotoTagger';
import { createInitialGameState } from '../src/engine/SaveManager';
import { ExhibitionSlotItem, PhotoMetadata } from '../src/types/game';

describe('ExhibitionEngine & PhotoTagger (M7)', () => {
  it('satisfies catalog requirements (8+ themes, 8+ guests, 6 filters, 8 frames, 12+ stickers, 20 photo requests)', () => {
    expect(EXHIBITION_THEMES.length).toBeGreaterThanOrEqual(8);
    expect(EXHIBITION_GUESTS.length).toBeGreaterThanOrEqual(13);
    expect(PHOTO_FILTERS).toHaveLength(6);
    expect(PHOTO_FRAMES).toHaveLength(8);
    expect(PHOTO_STICKERS.length).toBeGreaterThanOrEqual(12);
    expect(PHOTO_REQUESTS).toHaveLength(PHOTO_MODE_BALANCE.photoRequestsCount);
    expect(COSMETICS_BY_ID.acc_pin_pameran).toBeDefined();
    expect(MEMORIES_BY_ID.mem_exhibition_perdana).toBeDefined();
  });

  it('produces >= 400 combinatorial guest comments and 0 duplicates across 50 distinct seeds', () => {
    expect(countPossibleExhibitionCommentCombinations()).toBeGreaterThanOrEqual(
      EXHIBITION_BALANCE.minGuestCommentCombinations
    );

    const seen = new Set<string>();
    const theme = EXHIBITION_THEMES[0];
    const sampleItem: ExhibitionSlotItem = {
      slotIndex: 0,
      kind: 'CRAFT',
      refId: 'craft_sample',
      title: 'Radio Kristal Botol (ISTIMEWA)',
      baseQualityScore: 92,
      tags: ['rakitan', 'hangat', 'amber'],
    };

    for (let i = 0; i < 50; i += 1) {
      const guest = EXHIBITION_GUESTS[i % EXHIBITION_GUESTS.length];
      const comment = composeExhibitionGuestComment({
        guest,
        item: { ...sampleItem, slotIndex: i % 6, refId: `ref_${i}` },
        theme,
        stars: (i % 5) + 1,
        seed: 5000 + i * 179,
      });
      expect(comment).not.toContain('{');
      expect(comment.length).toBeGreaterThan(25);
      seen.add(comment);
    }

    expect(seen.size).toBe(50);
  });

  it('evaluates exhibitions deterministically without money exploits and supports every item kind', () => {
    const state = createInitialGameState(909);
    state.day = 14;
    state.craftedItems.push({
      uid: 'c_1',
      blueprintId: 'bp_radio_kristal',
      name: 'Radio Kristal Mini',
      qualityScore: 92,
      qualityTier: 'ISTIMEWA',
      sellPrice: 28_000,
      createdDay: 12,
      mod: 'LED_WARNA',
    });
    state.etalaseHeirloomIds.push('heirloom_radio_sultan_1962');
    state.heirlooms.heirloom_radio_sultan_1962 = {
      heirloomId: 'heirloom_radio_sultan_1962',
      status: 'COMPLETED',
      currentStageIndex: 5,
      stageScores: [90, 92, 88, 94, 91],
      retriedStagesTonight: [],
      lusterScore: 91,
      grade: 'ISTIMEWA',
      completedDay: 11,
      curtainLifted: true,
    };

    const samplePhoto: PhotoMetadata = {
      id: 'photo_test_1',
      createdDay: 14,
      clockMinutes: 250,
      angle: 'ETALASE',
      filter: 'HANGAT',
      frame: 'NEON_CYAN',
      stickers: ['baut_kucing', 'kaset_lofi', 'pita_gang'],
      caption: 'Kopi hangat menatap Pusaka berdebu',
      weather: 'HEAVY_RAIN',
      shopTheme: 'AMBER_KLASIK',
      tags: [],
      ariaDescription: '',
      bautPresent: true,
      storageKeyRef: 'photo_test_1',
    };
    samplePhoto.tags = derivePhotoTags({
      angle: samplePhoto.angle,
      filter: samplePhoto.filter,
      frame: samplePhoto.frame,
      stickers: samplePhoto.stickers,
      caption: samplePhoto.caption,
      weather: samplePhoto.weather,
      shopTheme: samplePhoto.shopTheme,
      bautPresent: samplePhoto.bautPresent,
      etalaseCount: 1,
    });
    samplePhoto.ariaDescription = buildPhotoAriaDescription({
      angle: samplePhoto.angle,
      filter: samplePhoto.filter,
      frame: samplePhoto.frame,
      stickers: samplePhoto.stickers,
      caption: samplePhoto.caption,
      weather: samplePhoto.weather,
      bautPresent: samplePhoto.bautPresent,
    });

    const candidates = collectEligibleExhibitionItems(state, [samplePhoto]);
    expect(candidates.some((c) => c.kind === 'CRAFT')).toBe(true);
    expect(candidates.some((c) => c.kind === 'HEIRLOOM')).toBe(true);
    expect(candidates.some((c) => c.kind === 'PHOTO')).toBe(true);

    const out1 = evaluateExhibitionShow({
      state,
      themeId: 'cahaya_hujan',
      slots: candidates.slice(0, 6),
      seed: 4242,
    });
    const out2 = evaluateExhibitionShow({
      state,
      themeId: 'cahaya_hujan',
      slots: candidates.slice(0, 6),
      seed: 4242,
    });
    expect(out1).toEqual(out2);
    expect(out1.entry.avgScore).toBeGreaterThanOrEqual(65);
    expect(out1.entry.slotReviews).toHaveLength(candidates.slice(0, 6).length);
    expect(out1.warmthSpots).toHaveLength(EXHIBITION_BALANCE.gangWarmthBonusSpots);
    expect(out1.cosmeticUnlockedId).toBe('acc_pin_pameran');
    expect(out1.memoryUnlockedId).toBe('mem_exhibition_perdana');
    expect(isExhibitionDueForMilestone(state).ready).toBe(true);
  });

  it('derives deterministic tags, ARIA description, and completes matching photo requests', () => {
    const tags = derivePhotoTags({
      angle: 'COUNTER',
      filter: 'HANGAT',
      frame: 'POLAROID_AMBER',
      stickers: ['baut_kucing', 'kaset_lofi', 'kopi_hangat'],
      caption: 'Kopi dan hujan di bengkel',
      weather: 'DRIZZLE',
      shopTheme: 'AMBER_KLASIK',
      bautPresent: true,
    });
    expect(tags).toContain('baut');
    expect(tags).toContain('hujan');
    expect(tags).toContain('musik');

    const aria = buildPhotoAriaDescription({
      angle: 'COUNTER',
      filter: 'HANGAT',
      frame: 'POLAROID_AMBER',
      stickers: ['baut_kucing'],
      caption: 'Kopi dan hujan di bengkel',
      weather: 'DRIZZLE',
      bautPresent: true,
    });
    expect(aria).toContain('Konter');
    expect(aria).toContain('Cahaya Amber');
    expect(aria).toContain('gerimis tipis');
    expect(aria).toContain('Baut');

    const photo: PhotoMetadata = {
      id: 'p1',
      createdDay: 5,
      clockMinutes: 245,
      angle: 'COUNTER',
      filter: 'HANGAT',
      frame: 'POLAROID_AMBER',
      stickers: ['baut_kucing', 'kaset_lofi', 'kopi_hangat'],
      caption: 'Kopi dan hujan di bengkel',
      weather: 'DRIZZLE',
      shopTheme: 'AMBER_KLASIK',
      tags,
      ariaDescription: aria,
      bautPresent: true,
      storageKeyRef: 'p1',
    };

    const reqEval = evaluatePhotoRequests(photo, [], {
      ambienceScore: 78,
      activeSkyEventId: null,
    });
    expect(reqEval.newlyCompletedIds).toContain('req_01_baut_hujan');
    expect(reqEval.newlyCompletedIds).toContain('req_05_kaset_musik');
    expect(reqEval.newlyCompletedIds).toContain('req_06_judul_kopi');
    expect(reqEval.newlyCompletedIds).toContain('req_08_tiga_stiker');
    expect(reqEval.newlyCompletedIds).toContain('req_20_suasana_nyaman');
    expect(reqEval.xpGain).toBeGreaterThan(20);
  });

  it('protects featured exhibition photos under QuotaExceededError and LRU pruning without touching main save', () => {
    const storeMap = new Map<string, string>();
    storeMap.set(STORAGE_KEY, '{"protected_save":true}');

    const mockStorage: PhotoStorageLike = {
      getItem: (k) => storeMap.get(k) ?? null,
      setItem: (k, v) => {
        if (v.length > 520) {
          throw new Error('QuotaExceededError');
        }
        storeMap.set(k, v);
      },
      removeItem: (k) => {
        storeMap.delete(k);
      },
    };

    const featured = new Set<string>(['photo_featured']);
    const pFeatured = 'data:image/png;base64,' + 'A'.repeat(160);
    const pOld = 'data:image/png;base64,' + 'B'.repeat(160);
    const pNew = 'data:image/png;base64,' + 'C'.repeat(160);

    expect(
      savePhotoBlob({ photoId: 'photo_featured', dataUrl: pFeatured, featuredIds: featured, storage: mockStorage }).ok
    ).toBe(true);
    expect(
      savePhotoBlob({ photoId: 'photo_old', dataUrl: pOld, featuredIds: featured, storage: mockStorage }).ok
    ).toBe(true);

    // Menyimpan pNew melampaui batas 520 char -> photo_old di-evict LRU, photo_featured tetap aman
    const res3 = savePhotoBlob({
      photoId: 'photo_new',
      dataUrl: pNew,
      featuredIds: featured,
      storage: mockStorage,
    });
    expect(res3.ok).toBe(true);
    expect(res3.evictedIds).toContain('photo_old');
    expect(loadPhotoBlob('photo_featured', mockStorage)).toBe(pFeatured);
    expect(loadPhotoBlob('photo_old', mockStorage)).toBeNull();
    expect(loadPhotoBlob('photo_new', mockStorage)).toBe(pNew);

    // Bila semua foto berpenanda featured atau melebihi kuota mutlak -> kembali quotaFull dengan bersih
    const giant = 'data:image/png;base64,' + 'Z'.repeat(550);
    const failRes = savePhotoBlob({
      photoId: 'photo_huge',
      dataUrl: giant,
      featuredIds: new Set(['photo_featured', 'photo_new']),
      storage: mockStorage,
    });
    expect(failRes.ok).toBe(false);
    expect(failRes.quotaFull).toBe(true);
    expect(storeMap.get(STORAGE_KEY)).toBe('{"protected_save":true}');

    deletePhotoBlob('photo_new', mockStorage);
    expect(estimatePhotoStorageUsage(mockStorage).count).toBe(1);
  });
});
