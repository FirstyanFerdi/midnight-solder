import { describe, expect, it } from 'vitest';
import {
  createFpsMonitorState,
  getQualityConfig,
  recordFrameAndCheckDowngrade,
  stepDownQuality,
} from '../src/engine/QualityEngine';

describe('QualityEngine', () => {
  it('configures LOW to disable bloom, film grain, and parallax while reducing particles', () => {
    const low = getQualityConfig('LOW');
    const med = getQualityConfig('MEDIUM');
    const high = getQualityConfig('HIGH');

    expect(low.enableBloom).toBe(false);
    expect(low.enableFilmGrain).toBe(false);
    expect(low.enableParallax).toBe(false);
    expect(low.rainDensityMultiplier).toBeLessThan(med.rainDensityMultiplier);
    expect(high.maxParticles).toBeGreaterThan(med.maxParticles);
  });

  it('automatically steps down quality when average FPS < 45 for 5 seconds', () => {
    let monitor = createFpsMonitorState();
    let downgraded: string | null = null;

    // 30 FPS -> delta 1/30s = 0.0333s over ~5.1s (155 frames)
    for (let i = 0; i < 160; i += 1) {
      const res = recordFrameAndCheckDowngrade(monitor, 1 / 30, 'MEDIUM');
      monitor = res.nextMonitor;
      if (res.downgradedTo) {
        downgraded = res.downgradedTo;
        break;
      }
    }

    expect(downgraded).toBe('LOW');
  });

  it('does not downgrade when FPS stays >= 55 and respects LOW floor', () => {
    let monitor = createFpsMonitorState();
    let downgraded: string | null = null;

    for (let i = 0; i < 320; i += 1) {
      const res = recordFrameAndCheckDowngrade(monitor, 1 / 60, 'HIGH');
      monitor = res.nextMonitor;
      if (res.downgradedTo) downgraded = res.downgradedTo;
    }

    expect(downgraded).toBeNull();
    expect(stepDownQuality('LOW')).toBeNull();
  });
});
