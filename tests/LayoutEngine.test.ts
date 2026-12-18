import { describe, expect, it } from 'vitest';
import { LAYOUT_BALANCE } from '../src/data/balance';
import { DECOR_ITEMS } from '../src/data/decorations';
import {
  FURNITURE_BY_ID,
  FURNITURE_CATALOG,
  LEGACY_DECOR_TO_FURNITURE_ID,
} from '../src/data/furniture';
import { SYNERGY_RULES } from '../src/data/synergies';
import {
  applyPresetToOwnedLayout,
  autoArrangeLayout,
  canPlaceFurniture,
  convertLegacyDecorToLayout,
  decodeLayoutCode,
  encodeLayoutCode,
  evaluateLayoutSynergies,
  isRoomConnectivityValid,
  LAYOUT_PRESETS,
  mapLayoutToVisualAnchorSlots,
  placeFurnitureInLayout,
  redoLayoutEdit,
  removeFurnitureFromLayout,
  rotateFurnitureInLayout,
  undoLayoutEdit,
  WORKSHOP_ROOMS,
  WORKSHOP_ROOM_ORDER,
} from '../src/engine/LayoutEngine';
import { PlacedFurnitureItem, WorkshopLayoutState } from '../src/types/game';
import { getEffectiveStats } from '../src/engine/UpgradeEngine';
import { computeLiveAmbience } from '../src/engine/AmbienceEngine';
import { useGameStore } from '../src/store/useGameStore';
import { createSeededRng } from '../src/utils/rng';

function createEmptyLayout(): WorkshopLayoutState {
  return {
    unlockedRooms: [...WORKSHOP_ROOM_ORDER],
    ownedFurnitureIds: FURNITURE_CATALOG.map((f) => f.id),
    placements: [],
    savedSlots: [null, null, null],
    historyPast: [],
    historyFuture: [],
    activeSynergyIdsSeen: [],
    shareImportCount: 0,
  };
}

describe('LayoutEngine & Katalog Furnitur / Sinergi (M2)', () => {
  it('menyediakan >= 40 furnitur (termasuk seluruh dekorasi lama) dan tepat 14 aturan sinergi valid', () => {
    expect(FURNITURE_CATALOG.length).toBeGreaterThanOrEqual(40);
    expect(SYNERGY_RULES.length).toBe(LAYOUT_BALANCE.maxSynergyRules);

    const seenIds = new Set<string>();
    for (const f of FURNITURE_CATALOG) {
      expect(seenIds.has(f.id)).toBe(false);
      seenIds.add(f.id);
      expect(f.width).toBeGreaterThanOrEqual(1);
      expect(f.width).toBeLessThanOrEqual(3);
      expect(f.height).toBeGreaterThanOrEqual(1);
      expect(f.height).toBeLessThanOrEqual(2);
    }

    // Seluruh 24 dekorasi lama terpetakan tanpa hilang
    for (const dec of DECOR_ITEMS) {
      const furnId = LEGACY_DECOR_TO_FURNITURE_ID[dec.id];
      expect(furnId).toBeDefined();
      expect(FURNITURE_BY_ID[furnId]).toBeDefined();
    }
  });

  it('menegakkan batas ruang, tumpang tindih, larangan ruang khusus, dan konektivitas BFS pintu-konter-meja', () => {
    const empty = createEmptyLayout();

    // Tolak furnitur khusus Gudang di Ruang Depan
    const wrongRoom = canPlaceFurniture({
      candidate: {
        uid: 'u1',
        furnitureId: 'furn_rak_gudang_besi',
        roomId: 'RUANG_DEPAN',
        x: 6,
        y: 3,
        rotation: 0,
      },
      existingPlacements: [],
      unlockedRooms: WORKSHOP_ROOM_ORDER,
    });
    expect(wrongRoom.ok).toBe(false);

    // Tolak menaruh tepat di akses pintu (0,5)
    const blockDoor = canPlaceFurniture({
      candidate: {
        uid: 'u_door',
        furnitureId: 'furn_keset_ramah',
        roomId: 'RUANG_DEPAN',
        x: 0,
        y: 5,
        rotation: 0,
      },
      existingPlacements: [],
      unlockedRooms: WORKSHOP_ROOM_ORDER,
    });
    expect(blockDoor.ok).toBe(false);

    // Tutup akses menyamping dari pintu (0,5) dengan menutup (0,4) DAN (1,5) -> BFS gagal
    const layout1 = placeFurnitureInLayout({
      layout: empty,
      unlockedRooms: WORKSHOP_ROOM_ORDER,
      item: {
        uid: 'p_up',
        furnitureId: 'furn_lemari_arsip',
        roomId: 'RUANG_DEPAN',
        x: 0,
        y: 4,
        rotation: 0,
      },
    });
    expect(layout1.ok).toBe(true);

    const layoutBlockRight = canPlaceFurniture({
      candidate: {
        uid: 'p_right',
        furnitureId: 'furn_keset_ramah',
        roomId: 'RUANG_DEPAN',
        x: 1,
        y: 5,
        rotation: 0,
      },
      existingPlacements: layout1.nextLayout.placements,
      unlockedRooms: WORKSHOP_ROOM_ORDER,
    });
    expect(layoutBlockRight.ok).toBe(false);
    expect(layoutBlockRight.reason).toContain('Jalur jalan');

    // Rotasi, Undo, Redo & Remove bekerja deterministik
    const p2 = placeFurnitureInLayout({
      layout: empty,
      unlockedRooms: WORKSHOP_ROOM_ORDER,
      item: {
        uid: 'p_aux',
        furnitureId: 'furn_meja_aux_solder',
        roomId: 'RUANG_DEPAN',
        x: 6,
        y: 2,
        rotation: 0,
      },
    });
    expect(p2.ok).toBe(true);
    const rotated = rotateFurnitureInLayout({
      layout: p2.nextLayout,
      uid: 'p_aux',
      unlockedRooms: WORKSHOP_ROOM_ORDER,
    });
    expect(rotated.ok).toBe(true);
    expect(rotated.nextLayout.placements[0].rotation).toBe(90);

    const undone = undoLayoutEdit(rotated.nextLayout);
    expect(undone.placements[0].rotation).toBe(0);
    const redone = redoLayoutEdit(undone);
    expect(redone.placements[0].rotation).toBe(90);
    const removed = removeFurnitureFromLayout(redone, 'p_aux');
    expect(removed.placements).toHaveLength(0);
  });

  it('Susun Otomatis & semua 6 Preset menghasilkan denah sah yang menjaga BFS dan menghitung sinergi berbatas', () => {
    const arranged = autoArrangeLayout(
      FURNITURE_CATALOG.slice(0, 18).map((f) => f.id),
      WORKSHOP_ROOM_ORDER
    );
    expect(arranged.length).toBeGreaterThanOrEqual(8);
    for (const roomId of WORKSHOP_ROOM_ORDER) {
      const inRoom = arranged.filter((p) => p.roomId === roomId);
      expect(isRoomConnectivityValid(roomId, inRoom)).toBe(true);
    }

    const syn = evaluateLayoutSynergies(arranged, 'AMBER_KLASIK');
    expect(syn.ambienceBonus).toBeLessThanOrEqual(LAYOUT_BALANCE.synergyCaps.ambience + 6);
    expect(syn.focusRecoveryBonus).toBeLessThanOrEqual(LAYOUT_BALANCE.synergyCaps.focusRecovery);
    expect(syn.partSpeedBonus).toBeLessThanOrEqual(LAYOUT_BALANCE.synergyCaps.partSpeed);
    expect(syn.rainPatienceBonus).toBeLessThanOrEqual(LAYOUT_BALANCE.synergyCaps.rainPatience);
    expect(syn.bautCheerBonus).toBeLessThanOrEqual(LAYOUT_BALANCE.synergyCaps.bautCheer);
    expect(syn.storyChanceBonus).toBeLessThanOrEqual(LAYOUT_BALANCE.synergyCaps.storyChance);
    expect(syn.explanationLines.length).toBeGreaterThanOrEqual(1);
    expect(syn.suggestionLine.trim().length).toBeGreaterThan(5);

    expect(LAYOUT_PRESETS).toHaveLength(6);
    const allIds = FURNITURE_CATALOG.map((f) => f.id);
    for (const preset of LAYOUT_PRESETS) {
      const placed = applyPresetToOwnedLayout({
        presetId: preset.id,
        ownedFurnitureIds: allIds,
        unlockedRooms: WORKSHOP_ROOM_ORDER,
      });
      expect(placed.length).toBe(preset.template.length);
      for (const roomId of WORKSHOP_ROOM_ORDER) {
        expect(isRoomConnectivityValid(roomId, placed.filter((p) => p.roomId === roomId))).toBe(true);
      }
    }

    const visual = mapLayoutToVisualAnchorSlots(arranged, {});
    expect(visual.placedIds.length).toBe(arranged.length);
  });

  it('kode berbagi MSROOM- round-trip identik dan tahan uji fuzz 1.000 input rusak tanpa crash', () => {
    const sample = applyPresetToOwnedLayout({
      presetId: 'preset_kafe_solder',
      ownedFurnitureIds: FURNITURE_CATALOG.map((f) => f.id),
      unlockedRooms: WORKSHOP_ROOM_ORDER,
    });
    const code = encodeLayoutCode(sample);
    expect(code.startsWith('MSROOM-1-')).toBe(true);

    const decoded = decodeLayoutCode(code);
    expect(decoded.ok).toBe(true);
    expect(decoded.placements?.map((p) => `${p.furnitureId}:${p.roomId}:${p.x},${p.y}:${p.rotation}`)).toEqual(
      sample.map((p) => `${p.furnitureId}:${p.roomId}:${p.x},${p.y}:${p.rotation}`)
    );

    // Uji 1.000 input acak/rusak (fuzz) — tidak boleh throw dan selalu mengembalikan ok: false
    const rng = createSeededRng(13002);
    const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-!@# ';
    for (let i = 0; i < 1000; i += 1) {
      const len = Math.floor(rng() * 64);
      let garbage = i % 3 === 0 ? 'MSROOM-1-' : '';
      for (let c = 0; c < len; c += 1) {
        garbage += chars[Math.floor(rng() * chars.length)];
      }
      const res = decodeLayoutCode(garbage);
      expect(res.ok).toBe(false);
    }

    // Tolak mutasi checksum pada kode sah
    const tampered = `${code.slice(0, -1)}${code.endsWith('0') ? '1' : '0'}`;
    expect(decodeLayoutCode(tampered).ok).toBe(false);
  });

  it('konversi save lama menjaga seluruh kepemilikan item dan simulasi 5.000 tata letak acak bebas dominasi ekstrem', () => {
    const legacyConverted = convertLegacyDecorToLayout({
      decorSlots: {
        WALL_SHELF: 'decor_poster_hujan',
        WINDOW: 'decor_monstera_jendela',
        FLOOR: 'decor_bantal_baut',
      },
      ownedDecor: ['decor_poster_hujan', 'decor_monstera_jendela', 'decor_bantal_baut', 'decor_palem_sudut'],
      ownedUpgrades: ['kucing_baut', 'pemutar_lofi', 'mesin_kopi'],
      etalaseHeirloomIds: ['heirloom_radio_sultan'],
      level: 5,
      starsWorkshop: 1,
      completedHeirloomsCount: 1,
      gangWarmthTotal: 16,
    });
    expect(legacyConverted.ownedFurnitureIds.length).toBeGreaterThanOrEqual(8);
    expect(legacyConverted.placements.length).toBeGreaterThanOrEqual(7);
    expect(isRoomConnectivityValid('RUANG_DEPAN', legacyConverted.placements.filter((p) => p.roomId === 'RUANG_DEPAN'))).toBe(true);

    // Simulasi penelusuran acak 5.000 tata letak sah
    const rng = createSeededRng(998877);
    const pool = FURNITURE_CATALOG.filter((f) => !f.allowedRooms || f.allowedRooms.includes('RUANG_DEPAN'));
    const room = WORKSHOP_ROOMS.RUANG_DEPAN;
    const scores: number[] = [];

    for (let sim = 0; sim < 5000; sim += 1) {
      const layout: PlacedFurnitureItem[] = [];
      const count = 4 + (sim % 5);
      for (let k = 0; k < count; k += 1) {
        const spec = pool[Math.floor(rng() * pool.length)];
        const cand: PlacedFurnitureItem = {
          uid: `s_${sim}_${k}`,
          furnitureId: spec.id,
          roomId: 'RUANG_DEPAN',
          x: Math.floor(rng() * room.width),
          y: Math.floor(rng() * room.height),
          rotation: rng() < 0.3 && spec.width !== spec.height ? 90 : 0,
        };
        if (
          canPlaceFurniture({
            candidate: cand,
            existingPlacements: layout,
            unlockedRooms: ['RUANG_DEPAN'],
          }).ok
        ) {
          layout.push(cand);
        }
      }
      scores.push(evaluateLayoutSynergies(layout).compositeLayoutScore);
    }

    const maxScore = Math.max(...scores);
    const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
    expect(maxScore).toBeLessThanOrEqual(100);
    expect(maxScore).toBeGreaterThan(avgScore);
    // Pastikan batas bonus menjaga celah antara skor acak maksimum & rata-rata tetap sehat (tidak meledak tak terhingga)
    expect(maxScore - avgScore).toBeLessThanOrEqual(65);
  });

  it('integrasi Store Mode Tata, UpgradeEngine & AmbienceEngine memperbarui efek secara konsisten dan berbatas', () => {
    const store = useGameStore.getState();
    store.startNewGame('NORMAL');
    useGameStore.setState({ money: 500_000, starsWorkshop: 5, level: 6 });

    expect(store.buyFurniture('furn_meja_aux_solder')).toBe(true);
    expect(store.buyFurniture('furn_sofa_sudut_l')).toBe(true);

    const placeRes = store.placeLayoutItem({
      uid: 'test_aux',
      furnitureId: 'furn_meja_aux_solder',
      roomId: 'RUANG_DEPAN',
      x: 6,
      y: 2,
      rotation: 0,
    });
    expect(placeRes.ok).toBe(true);

    const rotRes = store.rotateLayoutItem('test_aux');
    expect(rotRes.ok).toBe(true);
    expect(useGameStore.getState().layout.placements.find((p) => p.uid === 'test_aux')?.rotation).toBe(90);

    expect(store.undoLayout()).toBe(true);
    expect(useGameStore.getState().layout.placements.find((p) => p.uid === 'test_aux')?.rotation).toBe(0);
    expect(store.redoLayout()).toBe(true);
    expect(useGameStore.getState().layout.placements.find((p) => p.uid === 'test_aux')?.rotation).toBe(90);

    expect(store.saveLayoutToSlot(0, 'Malam Tenang')).toBe(true);
    store.removeLayoutItem('test_aux');
    expect(useGameStore.getState().layout.placements.some((p) => p.uid === 'test_aux')).toBe(false);
    expect(store.loadLayoutFromSlot(0)).toBe(true);
    expect(useGameStore.getState().layout.placements.some((p) => p.uid === 'test_aux')).toBe(true);

    const autoOut = store.autoArrangeShopLayout();
    expect(autoOut.placedCount).toBeGreaterThanOrEqual(2);
    const code = encodeLayoutCode(useGameStore.getState().layout.placements);
    const impOut = store.importLayoutShareCode(code);
    expect(impOut.ok).toBe(true);

    const stateAfter = useGameStore.getState();
    const ambEval = computeLiveAmbience(stateAfter);
    expect(stateAfter.ambienceScore).toBe(ambEval.score);

    const effRain = getEffectiveStats(stateAfter.ownedUpgrades, 0, {
      layoutFocusRecoveryBonus: 0.99, // harus ter-cap oleh LAYOUT_BALANCE.synergyCaps.focusRecovery
      layoutPartSpeedBonus: 0.99,
      layoutRainPatienceBonus: 0.99,
      weather: 'HEAVY_RAIN',
    });
    const effClear = getEffectiveStats(stateAfter.ownedUpgrades, 0, {
      layoutFocusRecoveryBonus: 0.99,
      layoutPartSpeedBonus: 0.99,
      layoutRainPatienceBonus: 0.99,
      weather: undefined,
    });
    expect(effRain.layoutFocusRecoveryBonus).toBe(LAYOUT_BALANCE.synergyCaps.focusRecovery);
    expect(effRain.layoutPartSpeedBonus).toBe(LAYOUT_BALANCE.synergyCaps.partSpeed);
    expect(effRain.customerPatienceMultiplier).toBeGreaterThan(effClear.customerPatienceMultiplier);
  });
});
