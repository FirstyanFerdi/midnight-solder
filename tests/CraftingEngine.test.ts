import { beforeEach, describe, expect, it } from 'vitest';
import { CRAFT_SPRITE_BY_ID } from '../src/art/sprites/craftSprites';
import { getRegisteredMiniGameTypeSet } from '../src/components/minigames/core/MiniGameRegistry';
import { CRAFTING_BALANCE } from '../src/data/balance';
import {
  BLUEPRINTS,
  BLUEPRINTS_BY_ID,
  computeBlueprintMaterialValue,
  validateBlueprintsRegistry,
} from '../src/data/blueprints';
import {
  computeCraftQualityTier,
  computeEquippedCraftBuffs,
  computeUnlockedBlueprints,
  consumeMaterialsForBlueprint,
  evaluateCraftOutcome,
  hasMaterialsForBlueprint,
  pickDisplayShelfBuyerMatch,
  placeItemOnDisplayShelf,
  removeItemFromDisplayShelf,
} from '../src/engine/CraftingEngine';
import { createQueueCustomer } from '../src/engine/DayScheduler';
import { createInitialGameState } from '../src/engine/SaveManager';
import { useGameStore } from '../src/store/useGameStore';

describe('Bangku Proyek, 16+ Cetak Biru & Rak Pajangan (CraftingEngine)', () => {
  beforeEach(() => {
    useGameStore.getState().startNewGame('NORMAL');
  });

  it('memvalidasi 16 cetak biru, sprite unik, modul valid, dan keseimbangan anti-eksploitasi', () => {
    const check = validateBlueprintsRegistry();
    expect(check.valid).toBe(true);
    expect(check.errors).toEqual([]);
    expect(BLUEPRINTS.length).toBeGreaterThanOrEqual(16);

    const registeredModules = getRegisteredMiniGameTypeSet();
    for (const bp of BLUEPRINTS) {
      expect(CRAFT_SPRITE_BY_ID[bp.spriteId]).toBeDefined();
      for (const m of bp.modules) {
        expect(registeredModules.has(m)).toBe(true);
      }
      const matCost = computeBlueprintMaterialValue(bp);
      expect(matCost).toBeGreaterThan(0);
      expect(bp.baseSellPrice).toBeLessThanOrEqual(matCost * 2.2);
    }
  });

  it('menghitung kualitas rakitan, konsumsi komponen, dan batas Rak Pajangan 3 slot', () => {
    expect(computeCraftQualityTier(92)).toBe('ISTIMEWA');
    expect(computeCraftQualityTier(74)).toBe('BAGUS');
    expect(computeCraftQualityTier(52)).toBe('BIASA');

    const bp = BLUEPRINTS_BY_ID['bp_radio_kristal'];
    const baseState = createInitialGameState(123);
    expect(hasMaterialsForBlueprint(bp, baseState.inventory, baseState.rareParts)).toBe(true);

    const consumed = consumeMaterialsForBlueprint(bp, baseState.inventory, baseState.rareParts);
    expect(consumed).not.toBeNull();
    expect(consumed!.nextInventory.copperWire).toBe(baseState.inventory.copperWire - 3);

    const crafted = evaluateCraftOutcome({
      blueprint: bp,
      moduleAccuracies: [95, 90],
      day: 1,
      uid: 'craft_test_1',
    });
    expect(crafted.qualityTier).toBe('ISTIMEWA');
    expect(crafted.sellPrice).toBeGreaterThan(bp.baseSellPrice);

    let shelf = placeItemOnDisplayShelf([], 'c1');
    shelf = placeItemOnDisplayShelf(shelf, 'c2');
    shelf = placeItemOnDisplayShelf(shelf, 'c3');
    expect(shelf.length).toBe(CRAFTING_BALANCE.maxDisplayShelfSlots);
    shelf = removeItemFromDisplayShelf(shelf, 'c2');
    expect(shelf.length).toBe(2);
  });

  it('membuka cetak biru seiring Level/Kenangan/Affinity dan menjual dari Rak Pajangan maks 2/malam', () => {
    const base = createInitialGameState(99);
    const unlocked = computeUnlockedBlueprints(base.blueprintsUnlocked, {
      level: 6,
      memoriesUnlockedCount: 10,
      customers: base.customers,
    });
    expect(unlocked).toContain('bp_senter_dinamo');
    expect(unlocked).toContain('bp_jam_pasir');
    expect(unlocked).toContain('bp_amplifier_saku');

    const bp = BLUEPRINTS_BY_ID['bp_radio_kristal'];
    const it = evaluateCraftOutcome({
      blueprint: bp,
      moduleAccuracies: [88, 92],
      day: 2,
      uid: 'craft_shelf_buyer',
    });
    const shelf = placeItemOnDisplayShelf([], it.uid);

    // Batas 2 penjualan/malam harus ditegakkan
    const blocked = pickDisplayShelfBuyerMatch({
      shelf,
      craftedItems: [it],
      customerId: 'char_hendra',
      day: 2,
      seed: 99,
      alreadySoldTonight: CRAFTING_BALANCE.maxDisplaySalesPerNight,
    });
    expect(blocked).toBeNull();
  });

  it('menyelesaikan proyek di Zustand store, memajang ke rak, dan mencatat statistik karya', () => {
    useGameStore.setState((s) => ({
      inventory: {
        ...s.inventory,
        copperWire: 10,
        resistor: 10,
        capacitor: 10,
        solderTin: 10,
      },
    }));
    const crafted = useGameStore.getState().completeCraftProject('bp_radio_kristal', [90, 94]);
    expect(crafted).not.toBeNull();
    expect(useGameStore.getState().craftedItems.length).toBe(1);
    expect(useGameStore.getState().craftedAlbumIds).toContain('bp_radio_kristal');
    expect(useGameStore.getState().featureTelemetry.craftedCount).toBe(1);

    const placed = useGameStore.getState().placeCraftOnDisplayShelf(crafted!.uid);
    expect(placed).toBe(true);
    expect(useGameStore.getState().displayShelf.length).toBe(1);
  });

  it('mendukung modifikasi kosmetik, buff alat bantu terbatas, dan hadiah pelanggan', () => {
    useGameStore.setState((s) => ({
      money: 200_000,
      inventory: {
        ...s.inventory,
        copperWire: 10,
        resistor: 10,
        capacitor: 10,
        batteryBelt: 10,
        solderTin: 10,
        icChip: 5,
      },
      blueprintsUnlocked: [...s.blueprintsUnlocked, 'bp_pengingat_minum', 'bp_senter_dinamo'],
    }));

    const crafted = useGameStore.getState().completeCraftProject('bp_pengingat_minum', [90, 92]);
    expect(crafted).not.toBeNull();

    const modded = useGameStore.getState().applyCraftMod(crafted!.uid, 'LED_WARNA');
    expect(modded).toBe(true);
    expect(useGameStore.getState().craftedItems[0].mod).toBe('LED_WARNA');

    const buffOn = useGameStore.getState().toggleEquipCraftBuff('bp_pengingat_minum');
    expect(buffOn).toBe(true);
    const buffs = computeEquippedCraftBuffs(
      useGameStore.getState().activeCraftBuffIds,
      useGameStore.getState().craftedItems
    );
    expect(buffs.focusStartBonus).toBe(4);
    expect(buffs.focusStartBonus).toBeLessThanOrEqual(6);

    // Beri hadiah favorit Radio Kristal kepada Pak Hendra (+3 Affinity)
    const radio = useGameStore.getState().completeCraftProject('bp_radio_kristal', [88, 90]);
    const qc = createQueueCustomer(
      { minute: 10, customerId: 'char_hendra', deviceId: 'radio_tabung', spawned: true },
      1,
      555,
      0
    );
    useGameStore.setState({ queue: [qc] });

    const beforeAff = useGameStore.getState().customers['char_hendra'].affinity;
    const giftRes = useGameStore.getState().giftCraftedItemToCustomer(radio!.uid, qc.queueId);
    expect(giftRes).not.toBeNull();
    expect(giftRes!.loved).toBe(true);
    expect(giftRes!.dialogueLines?.length).toBeGreaterThan(0);
    expect(useGameStore.getState().customers['char_hendra'].affinity).toBe(beforeAff + 3);
    expect(useGameStore.getState().featureTelemetry.giftsGivenCount).toBe(1);
  });
});
