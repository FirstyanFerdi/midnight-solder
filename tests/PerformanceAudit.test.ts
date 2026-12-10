import { describe, expect, it } from 'vitest';
import { ParticlePool } from '../src/art/Particles';
import { SpriteFactory, SpriteDefinition } from '../src/art/SpriteFactory';

describe('Audit Performa & Batas Memori (ParticlePool & SpriteFactory)', () => {
  it('ParticlePool menjaga kapasitas tetap tanpa alokasi berlebih meski ratusan spawn berulang', () => {
    const pool = new ParticlePool(64);
    expect(pool.items).toHaveLength(64);

    for (let i = 0; i < 500; i++) {
      pool.spawn(i % 2 === 0 ? 'SOLDER_SMOKE' : 'TIN_SPARKLE', 100, 100, 4, false, () => 0.5);
      pool.update(0.05);
    }

    expect(pool.items).toHaveLength(64);
    expect(pool.getActiveCount()).toBeLessThanOrEqual(64);
    pool.clear();
    expect(pool.getActiveCount()).toBe(0);
  });

  it('SpriteFactory membatasi ukuran cache LRU maksimal 256 entri bila OffscreenCanvas tersedia', () => {
    SpriteFactory.clearCache();
    expect(SpriteFactory.getCacheSize()).toBe(0);

    if (typeof OffscreenCanvas !== 'undefined') {
      const dummySprite: SpriteDefinition = {
        id: 'perf_dummy_test',
        category: 'ui',
        width: 4,
        height: 4,
        frames: [['####', '#..#', '#..#', '####']],
        paletteMap: { '#': '#F5A623' },
      };
      for (let scale = 1; scale <= 300; scale++) {
        SpriteFactory.getSurface(dummySprite, { scale });
      }
      expect(SpriteFactory.getCacheSize()).toBeLessThanOrEqual(256);
      SpriteFactory.clearCache();
    }
  });
});
