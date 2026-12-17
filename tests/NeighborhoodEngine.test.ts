import { beforeEach, describe, expect, it } from 'vitest';
import { GANG_WARMTH_BALANCE } from '../src/data/balance';
import { GANG_SPOTS, validateNeighborhoodRegistry } from '../src/data/neighborhood';
import { composeEpilogue } from '../src/engine/EndingEngine';
import {
  applySpotWarmth,
  composeNeighborhoodEpilogueLine,
  computeNeighborhoodBonuses,
  getTotalGangWarmth,
} from '../src/engine/NeighborhoodEngine';
import { createInitialGameState } from '../src/engine/SaveManager';
import { useGameStore } from '../src/store/useGameStore';

describe('Peta Gang, Kehangatan (0-5) & Epilog (NeighborhoodEngine)', () => {
  beforeEach(() => {
    useGameStore.getState().startNewGame('NORMAL');
  });

  it('memvalidasi seluruh titik gang dengan nama dan penghuni lengkap', () => {
    const check = validateNeighborhoodRegistry();
    expect(check.valid).toBe(true);
    expect(check.errors).toEqual([]);
    expect(GANG_SPOTS.length).toBeGreaterThanOrEqual(9);
  });

  it('membatasi nilai kehangatan 0..5 dan menjaga bonus tetap seimbang (terbatas)', () => {
    const st = createInitialGameState(123);
    let warmth = applySpotWarmth(st.neighborhoodWarmth, 'kedai_sari', 99);
    expect(warmth.kedai_sari).toBe(GANG_WARMTH_BALANCE.maxWarmth);

    for (const spot of GANG_SPOTS) {
      warmth = applySpotWarmth(warmth, spot.id, 5);
    }
    expect(getTotalGangWarmth(warmth)).toBe(GANG_SPOTS.length * 5);

    const bonuses = computeNeighborhoodBonuses(warmth);
    expect(bonuses.warungDiscountRate).toBeLessThanOrEqual(GANG_WARMTH_BALANCE.maxWarungDiscount);
    expect(bonuses.extraPatienceRate).toBeLessThanOrEqual(GANG_WARMTH_BALANCE.maxExtraPatienceRate);
    expect(bonuses.positiveEventBias).toBeLessThanOrEqual(GANG_WARMTH_BALANCE.maxPositiveEventBias);
    expect(bonuses.litWindowsCount).toBe(GANG_SPOTS.length);
  });

  it('menambah paragraf penutup kehangatan gang ke epilog tanpa mengubah cabang ending', () => {
    const base = createInitialGameState(44);
    base.ending = 'A_LIGHTS_ON';
    base.neighborhoodWarmth = {
      kedai_sari: 5,
      pos_ronda: 5,
      warung_rokok: 4,
      kios_fotokopi: 4,
      bengkel_motor: 3,
      rumah_hendra: 3,
      kos_mira: 2,
      menara_raka: 2,
      bengkel_jarot: 2,
    };
    const epilogue = composeEpilogue(base);
    expect(epilogue[epilogue.length - 1]).toBe(
      composeNeighborhoodEpilogueLine(base.neighborhoodWarmth)
    );
  });

  it('Store membatasi interaksi kunjungan gang 1x/titik/hari dan maks 3 kunjungan/hari', () => {
    const ok1 = useGameStore.getState().interactNeighborhoodSpot('pos_ronda');
    expect(ok1).toBe(true);
    expect(useGameStore.getState().neighborhoodWarmth.pos_ronda).toBe(1);

    const dup = useGameStore.getState().interactNeighborhoodSpot('pos_ronda');
    expect(dup).toBe(false);

    expect(useGameStore.getState().interactNeighborhoodSpot('kos_mira')).toBe(true);
    expect(useGameStore.getState().interactNeighborhoodSpot('menara_raka')).toBe(true);
    expect(useGameStore.getState().interactNeighborhoodSpot('bengkel_motor')).toBe(false);
  });
});
