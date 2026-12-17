import { beforeEach, describe, expect, it } from 'vitest';
import { ACHIEVEMENTS } from '../src/data/achievements';
import { COSMETICS_CATALOG, validateCosmeticsRegistry } from '../src/data/cosmetics';
import { validateAchievementsRegistry } from '../src/engine/AchievementEngine';
import {
  buildTechnicianPortraitSprite,
  reorderToolLayout,
} from '../src/engine/CosmeticEngine';
import { useGameStore } from '../src/store/useGameStore';

describe('Kustomisasi Teknisi, Meja & Lencana Baru v1.2', () => {
  beforeEach(() => {
    useGameStore.getState().startNewGame('NORMAL');
  });

  it('memvalidasi katalog kosmetik (minimal 24 item) dan daftar lencana (60+ lencana)', () => {
    const cosCheck = validateCosmeticsRegistry();
    expect(cosCheck.valid).toBe(true);
    expect(cosCheck.errors).toEqual([]);
    expect(COSMETICS_CATALOG.length).toBeGreaterThanOrEqual(24);

    const achCheck = validateAchievementsRegistry();
    expect(achCheck.valid).toBe(true);
    expect(ACHIEVEMENTS.length).toBeGreaterThanOrEqual(172);
  });

  it('membangun sprite potret teknisi dari pilihan warna/item dan mengurutkan alat meja tanpa duplikasi', () => {
    const sprite = buildTechnicianPortraitSprite({
      hair: 'hair_ponytail',
      jacket: 'jacket_flannel',
      hat: 'hat_beret',
      accessory: 'acc_glasses',
      hairColor: '#6F4E37',
      jacketColor: '#8E354A',
      hatColor: '#F5A623',
    });
    expect(sprite.width).toBe(24);
    expect(sprite.height).toBe(24);
    expect(sprite.frames[0].length).toBe(24);

    const reordered = reorderToolLayout(
      ['SCREWDRIVER', 'BRUSH', 'MULTIMETER', 'SOLDER', 'DESOLDER_PUMP', 'CABLE'],
      0,
      'RIGHT'
    );
    expect(reordered[0]).toBe('BRUSH');
    expect(reordered[1]).toBe('SCREWDRIVER');
    expect(new Set(reordered).size).toBe(6);
  });

  it('Store membeli/mengenakan kosmetik tanpa bonus angka keras & menyimpan susunan meja', () => {
    useGameStore.setState({ money: 250_000 });
    const ok = useGameStore.getState().buyOrEquipCosmetic('hat_beanie');
    expect(ok).toBe(true);
    expect(useGameStore.getState().equippedCosmetics.hat).toBe('hat_beanie');
    expect(useGameStore.getState().cosmeticsUnlocked).toContain('hat_beanie');

    useGameStore.getState().updateCosmeticColor('hatColor', '#4EF0D0');
    expect(useGameStore.getState().equippedCosmetics.hatColor).toBe('#4EF0D0');

    useGameStore.getState().moveToolLayoutItem(0, 'RIGHT');
    expect(useGameStore.getState().toolLayout[0]).toBe('BRUSH');
    useGameStore.getState().resetToolLayout();
    expect(useGameStore.getState().toolLayout[0]).toBe('SCREWDRIVER');
  });
});
