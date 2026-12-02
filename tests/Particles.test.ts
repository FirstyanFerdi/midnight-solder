import { describe, expect, it } from 'vitest';
import { ParticlePool } from '../src/art/Particles';

describe('ParticlePool', () => {
  it('pre-allocates fixed capacity and expires particles cleanly without resizing', () => {
    const pool = new ParticlePool(32);
    expect(pool.items.length).toBe(32);
    expect(pool.getActiveCount()).toBe(0);

    pool.spawn('TIN_SPARKLE', 100, 100, 10, false);
    expect(pool.getActiveCount()).toBe(10);

    // Overflowing capacity wraps around cleanly without allocating extra slots
    pool.spawn('SOLDER_SMOKE', 100, 100, 30, false);
    expect(pool.items.length).toBe(32);
    expect(pool.getActiveCount()).toBe(32);

    // Advance past maxLife
    pool.update(2.0);
    expect(pool.getActiveCount()).toBe(0);
  });

  it('reduces spawned particles when reduceMotion is active', () => {
    const pool = new ParticlePool(32);
    pool.spawn('MASTERWORK_CONFETTI', 50, 50, 12, true);
    expect(pool.getActiveCount()).toBeLessThanOrEqual(2);
  });
});
