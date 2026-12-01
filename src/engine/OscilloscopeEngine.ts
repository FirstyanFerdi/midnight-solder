import { WORKBENCH_BALANCE } from '../data/balance';
import { clamp } from '../utils/math';
import { createSeededRng } from '../utils/rng';

export interface WaveParams {
  frequency: number; // 1.0 .. 5.0
  amplitude: number; // 0.25 .. 1.0
  phase: number; // 0 .. 2*PI
}

export interface OscilloscopePuzzle {
  target: WaveParams;
  initialPlayer: WaveParams;
  knobCount: 2 | 3;
}

export function sampleWaveform(
  params: WaveParams,
  sampleCount = 64
): number[] {
  const samples: number[] = [];
  for (let i = 0; i < sampleCount; i++) {
    const t = (i / sampleCount) * Math.PI * 2;
    samples.push(params.amplitude * Math.sin(params.frequency * t + params.phase));
  }
  return samples;
}

/**
 * Menghitung persentase kesejajaran dua gelombang (0..100) memakai selisih RMS ternormalisasi.
 * Gelombang identik -> 100%; fase terbalik (180 deg) -> 0% (< 50%).
 */
export function calculateWaveAlignment(
  target: WaveParams,
  player: WaveParams,
  sampleCount = 64
): number {
  const targetSamples = sampleWaveform(target, sampleCount);
  const playerSamples = sampleWaveform(player, sampleCount);

  let sumSqDiff = 0;
  let sumSqTarget = 0;
  let sumSqPlayer = 0;

  for (let i = 0; i < sampleCount; i++) {
    const t = targetSamples[i];
    const p = playerSamples[i];
    const diff = t - p;
    sumSqDiff += diff * diff;
    sumSqTarget += t * t;
    sumSqPlayer += p * p;
  }

  const rmsDiff = Math.sqrt(sumSqDiff / sampleCount);
  const rmsTarget = Math.sqrt(sumSqTarget / sampleCount);
  const rmsPlayer = Math.sqrt(sumSqPlayer / sampleCount);
  const norm = Math.max(0.0001, rmsTarget + rmsPlayer);

  const alignment = (1 - rmsDiff / norm) * 100;
  return clamp(Math.round(alignment * 100) / 100, 0, 100);
}

export function calculateOscilloscopeAccuracy(elapsedSeconds: number): number {
  const extraSeconds = Math.max(
    0,
    elapsedSeconds - WORKBENCH_BALANCE.oscilloscope.graceSeconds
  );
  const raw = 100 - extraSeconds * WORKBENCH_BALANCE.oscilloscope.penaltyPerExtraSecond;
  return clamp(
    Math.round(raw),
    WORKBENCH_BALANCE.oscilloscope.minAccuracy,
    WORKBENCH_BALANCE.oscilloscope.maxAccuracy
  );
}

export function generateOscilloscopePuzzle(
  seed: number,
  difficulty: 1 | 2 | 3
): OscilloscopePuzzle {
  const rng = createSeededRng(seed + difficulty * 409);
  const knobCount: 2 | 3 = difficulty >= 3 ? 3 : 2;

  const targetFreq = Math.round((1.5 + rng() * 3.0) * 4) / 4; // kelipatan 0.25
  const targetAmp = Math.round((0.45 + rng() * 0.45) * 20) / 20; // kelipatan 0.05
  const targetPhase =
    knobCount === 3 ? Math.round((rng() * Math.PI * 1.8) * 10) / 10 : 0;

  // Pastikan nilai awal cukup berbeda dari target
  const initFreq = targetFreq > 3.0 ? targetFreq - 1.25 : targetFreq + 1.25;
  const initAmp = targetAmp > 0.68 ? targetAmp - 0.3 : targetAmp + 0.25;
  const initPhase = knobCount === 3 ? (targetPhase + 2.1) % (Math.PI * 2) : targetPhase;

  return {
    target: {
      frequency: targetFreq,
      amplitude: targetAmp,
      phase: targetPhase,
    },
    initialPlayer: {
      frequency: clamp(initFreq, 1.0, 5.0),
      amplitude: clamp(initAmp, 0.25, 1.0),
      phase: initPhase,
    },
    knobCount,
  };
}
