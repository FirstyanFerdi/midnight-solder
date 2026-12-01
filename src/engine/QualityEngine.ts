import { GraphicsQuality } from '../types/game';

export interface QualityProfileConfig {
  level: GraphicsQuality;
  label: string;
  enableBloom: boolean;
  enableFilmGrain: boolean;
  rainDensityMultiplier: number;
  maxParticles: number;
  enableParallax: boolean;
}

export const QUALITY_PROFILES: Record<GraphicsQuality, QualityProfileConfig> = {
  LOW: {
    level: 'LOW',
    label: 'Rendah (Ringan)',
    enableBloom: false,
    enableFilmGrain: false,
    rainDensityMultiplier: 0.5,
    maxParticles: 24,
    enableParallax: false,
  },
  MEDIUM: {
    level: 'MEDIUM',
    label: 'Sedang (Rekomendasi)',
    enableBloom: true,
    enableFilmGrain: false,
    rainDensityMultiplier: 1,
    maxParticles: 64,
    enableParallax: true,
  },
  HIGH: {
    level: 'HIGH',
    label: 'Tinggi (Penuh)',
    enableBloom: true,
    enableFilmGrain: true,
    rainDensityMultiplier: 1.35,
    maxParticles: 120,
    enableParallax: true,
  },
};

export function getQualityConfig(level: GraphicsQuality): QualityProfileConfig {
  return QUALITY_PROFILES[level] ?? QUALITY_PROFILES.MEDIUM;
}

export function stepDownQuality(level: GraphicsQuality): GraphicsQuality | null {
  if (level === 'HIGH') return 'MEDIUM';
  if (level === 'MEDIUM') return 'LOW';
  return null;
}

export interface FpsMonitorState {
  windowElapsedSec: number;
  frameCount: number;
  lastAverageFps: number;
}

export const FPS_DOWNGRADE_THRESHOLD = 45;
export const FPS_EVAL_WINDOW_SECONDS = 5;

export function createFpsMonitorState(): FpsMonitorState {
  return {
    windowElapsedSec: 0,
    frameCount: 0,
    lastAverageFps: 60,
  };
}

/**
 * Mengevaluasi sampel delta-time tiap frame. Jika rata-rata FPS < 45 selama 5 detik
 * penuh dan belum pada level LOW, mengembalikan level kualitas yang diturunkan satu tingkat.
 */
export function recordFrameAndCheckDowngrade(
  monitor: FpsMonitorState,
  deltaSec: number,
  currentLevel: GraphicsQuality
): {
  nextMonitor: FpsMonitorState;
  downgradedTo: GraphicsQuality | null;
  averageFps: number;
} {
  if (deltaSec <= 0 || deltaSec > 1) {
    return {
      nextMonitor: monitor,
      downgradedTo: null,
      averageFps: monitor.lastAverageFps,
    };
  }

  const nextElapsed = monitor.windowElapsedSec + deltaSec;
  const nextFrames = monitor.frameCount + 1;

  if (nextElapsed < FPS_EVAL_WINDOW_SECONDS) {
    return {
      nextMonitor: {
        windowElapsedSec: nextElapsed,
        frameCount: nextFrames,
        lastAverageFps: monitor.lastAverageFps,
      },
      downgradedTo: null,
      averageFps: monitor.lastAverageFps,
    };
  }

  const avgFps = nextFrames / nextElapsed;
  const shouldDowngrade = avgFps < FPS_DOWNGRADE_THRESHOLD;
  const downgradedTo = shouldDowngrade ? stepDownQuality(currentLevel) : null;

  return {
    nextMonitor: {
      windowElapsedSec: 0,
      frameCount: 0,
      lastAverageFps: Math.round(avgFps * 10) / 10,
    },
    downgradedTo,
    averageFps: Math.round(avgFps * 10) / 10,
  };
}
