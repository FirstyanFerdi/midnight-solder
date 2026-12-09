import { describe, expect, it } from 'vitest';
import { validateSpriteDefinition } from '../src/art/SpriteFactory';
import {
  ALL_HEIRLOOM_SPRITES,
  getHeirloomSpriteVisualState,
} from '../src/art/sprites/heirloomSprites';
import { hasMiniGame } from '../src/components/minigames/core/MiniGameRegistry';
import { HEIRLOOM_BALANCE } from '../src/data/balance';
import { HEIRLOOMS_CATALOG, validateHeirloomsRegistry } from '../src/data/heirlooms';
import {
  activateHeirloomFromVault,
  canStartHeirloomStage,
  computeHeirloomGrade,
  computeHeirloomLuster,
  computeHeirloomPassiveFocusBonus,
  getMaxActiveHeirlooms,
  pickEligibleHeirloomToUnlock,
  recordHeirloomStageOutcome,
  resetHeirloomNightRetries,
  unlockHeirloomToVault,
} from '../src/engine/HeirloomEngine';
import { createInitialGameState } from '../src/engine/SaveManager';

describe('HeirloomEngine & 6 Pusaka Catalog', () => {
  it('validates all 6 Heirlooms catalog entries, stage modules, materials, and non-spoiler fragments', () => {
    const res = validateHeirloomsRegistry(hasMiniGame);
    expect(res.errors).toEqual([]);
    expect(res.valid).toBe(true);
    expect(HEIRLOOMS_CATALOG.length).toBeGreaterThanOrEqual(6);
  });

  it('unlocks to vault, enforces active slot limits (1 default, 2 at Level >= 6), and respects minDay', () => {
    expect(pickEligibleHeirloomToUnlock(5, [])).toBeUndefined();
    expect(pickEligibleHeirloomToUnlock(6, [], 'FLEA_MARKET')?.id).toBe(
      'heirloom_mesin_jahit_antik'
    );

    const state = createInitialGameState(101);
    state.level = 3;
    expect(getMaxActiveHeirlooms(state.level, state.starsWorkshop)).toBe(1);

    const u1 = unlockHeirloomToVault(state, 'heirloom_radio_sultan_1962');
    expect(u1.changed).toBe(true);
    state.heirlooms = u1.heirlooms;
    state.heirloomVaultIds = u1.heirloomVaultIds;

    const u2 = unlockHeirloomToVault(state, 'heirloom_mesin_jahit_antik');
    expect(u2.changed).toBe(true);
    state.heirlooms = u2.heirlooms;
    state.heirloomVaultIds = u2.heirloomVaultIds;

    const a1 = activateHeirloomFromVault(state, 'heirloom_radio_sultan_1962');
    expect(a1.ok).toBe(true);
    state.heirlooms = a1.heirlooms;
    state.heirloomVaultIds = a1.heirloomVaultIds;
    state.activeHeirloomIds = a1.activeHeirloomIds;

    // Slot ke-2 ditolak di level < 6
    const a2Blocked = activateHeirloomFromVault(state, 'heirloom_mesin_jahit_antik');
    expect(a2Blocked.ok).toBe(false);

    // Naik ke level 6 -> slot aktif jadi 2
    state.level = 6;
    expect(getMaxActiveHeirlooms(state.level, 0)).toBe(2);
    const a2Ok = activateHeirloomFromVault(state, 'heirloom_mesin_jahit_antik');
    expect(a2Ok.ok).toBe(true);
  });

  it('progresses stages, permits 1x free retry per night keeping best score, and finishes cleanly', () => {
    const state = createInitialGameState(202);
    state.day = 8;
    state.rareParts = 2;
    state.inventory.capacitor = 3;
    state.inventory.copperWire = 4;
    state.inventory.resistor = 3;
    state.inventory.solderTin = 5;
    state.inventory.scrapPart = 4;

    const unlocked = unlockHeirloomToVault(state, 'heirloom_radio_sultan_1962');
    state.heirlooms = unlocked.heirlooms;
    state.heirloomVaultIds = unlocked.heirloomVaultIds;
    const activated = activateHeirloomFromVault(state, 'heirloom_radio_sultan_1962');
    state.heirlooms = activated.heirlooms;
    state.activeHeirloomIds = activated.activeHeirloomIds;

    expect(canStartHeirloomStage(state, 'heirloom_radio_sultan_1962', 'MORNING').ok).toBe(true);

    // Tahap 0 skor rendah 60 -> ulangi gratis 1x dapat 92 -> tersimpan 92
    let progress = state.heirlooms['heirloom_radio_sultan_1962'];
    const r0 = recordHeirloomStageOutcome(progress, 0, 60, 8, false);
    progress = r0.nextProgress;
    expect(progress.stageScores[0]).toBe(60);
    expect(r0.newlyUnlockedFragmentTitles).toEqual(['Nota Pembelian 1962']);

    state.heirlooms['heirloom_radio_sultan_1962'] = progress;
    expect(canStartHeirloomStage(state, 'heirloom_radio_sultan_1962', 'RETRY_FREE', 0).ok).toBe(true);
    const retry0 = recordHeirloomStageOutcome(progress, 0, 92, 8, true);
    progress = retry0.nextProgress;
    expect(progress.stageScores[0]).toBe(92);

    // Retry kedua pada malam yang sama untuk tahap sama ditolak
    state.heirlooms['heirloom_radio_sultan_1962'] = progress;
    expect(canStartHeirloomStage(state, 'heirloom_radio_sultan_1962', 'RETRY_FREE', 0).ok).toBe(false);

    // Reset pagi membuka retry baru lagi jika perlu
    const nextMorning = resetHeirloomNightRetries(state.heirlooms);
    expect(nextMorning['heirloom_radio_sultan_1962'].retriedStagesTonight).toEqual([]);

    // Selesaikan semua 6 tahap Sultan dengan skor tinggi -> ISTIMEWA
    for (let i = 1; i < 6; i += 1) {
      const res = recordHeirloomStageOutcome(progress, i, 94, 8 + i, false);
      progress = res.nextProgress;
      if (i === 5) {
        expect(res.justCompleted).toBe(true);
      }
    }
    expect(progress.status).toBe('COMPLETED');
    expect(progress.grade).toBe('ISTIMEWA');
    expect(progress.lusterScore).toBeGreaterThanOrEqual(88);
  });

  it('caps passive Focus bonus from completed Heirlooms at HEIRLOOM_BALANCE.maxPassiveFocusBonusTotal', () => {
    expect(computeHeirloomGrade(90)).toBe('ISTIMEWA');
    expect(computeHeirloomGrade(72)).toBe('BAGUS');
    expect(computeHeirloomGrade(50)).toBe('BIASA');
    expect(computeHeirloomLuster([80, 90])).toBeGreaterThanOrEqual(80);

    const completed: ReturnType<typeof createInitialGameState>['heirlooms'] = {};
    for (const h of HEIRLOOMS_CATALOG) {
      completed[h.id] = {
        heirloomId: h.id,
        status: 'COMPLETED',
        currentStageIndex: h.stages.length,
        stageScores: h.stages.map(() => 96),
        retriedStagesTonight: [],
        lusterScore: 96,
        grade: 'ISTIMEWA',
        completedDay: 12,
        curtainLifted: true,
      };
    }
    // 6 x 3 = 18 -> di-cap menjadi maxPassiveFocusBonusTotal (10)
    expect(computeHeirloomPassiveFocusBonus(completed)).toBe(
      HEIRLOOM_BALANCE.maxPassiveFocusBonusTotal
    );

    // Validasi seluruh sprite Pusaka beserta varian progresifnya
    expect(ALL_HEIRLOOM_SPRITES.length).toBe(6);
    for (const spr of ALL_HEIRLOOM_SPRITES) {
      expect(validateSpriteDefinition(spr)).toEqual([]);
    }
    expect(getHeirloomSpriteVisualState(undefined).variant).toBe('rusty');
    expect(getHeirloomSpriteVisualState(completed['heirloom_radio_sultan_1962']).variant).toBe(
      'polished'
    );
  });
});
