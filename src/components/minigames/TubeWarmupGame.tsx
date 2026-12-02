import { useEffect, useRef, useState } from 'react';
import { ParticlePool } from '../../art/Particles';
import {
  TubeWarmupInstance,
  computeTubeWarmupAccuracy,
  generateTubeWarmupInstance,
  stepTubeThermalSimulation,
} from '../../engine/games/TubeWarmupEngine';
import { SoundEngine } from '../../engine/SoundEngine';
import { MiniGameResult } from '../../types/game';
import { clamp } from '../../utils/math';
import type { MiniGameDefinition, MiniGameRenderProps } from './core/types';

function TubeWarmupCanvas({
  instance,
  assistMode,
  reduceMotion,
  isPaused,
  inputAdapter,
  onProgress,
  onCaption,
  onComplete,
}: MiniGameRenderProps<TubeWarmupInstance>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [heater, setHeater] = useState(instance.initialHeater);
  const [bias, setBias] = useState(instance.initialBias);
  const [tempDisplay, setTempDisplay] = useState(instance.initialTemp);
  const [lockRatio, setLockRatio] = useState(0);
  const [done, setDone] = useState(false);

  const stateRef = useRef({
    sim: {
      temp: instance.initialTemp,
      elapsed: 0,
      stableTimer: 0,
      thermalTrips: 0,
    },
    heater: instance.initialHeater,
    bias: instance.initialBias,
    attempts: 1,
    lastUiAt: 0,
    lastEmission: 50,
    done: false,
    startedAtMs: Date.now(),
    pool: new ParticlePool(36),
    assistMode,
    reduceMotion,
    isPaused,
    inputAdapter,
    onProgress,
    onCaption,
    onComplete,
  });

  stateRef.current.heater = heater;
  stateRef.current.bias = bias;
  stateRef.current.done = done;
  stateRef.current.assistMode = assistMode;
  stateRef.current.reduceMotion = reduceMotion;
  stateRef.current.isPaused = isPaused;
  stateRef.current.inputAdapter = inputAdapter;
  stateRef.current.onProgress = onProgress;
  stateRef.current.onCaption = onCaption;
  stateRef.current.onComplete = onComplete;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    let rafId = 0;
    let lastTime = performance.now();
    let cancelled = false;

    const draw = (now: number) => {
      if (cancelled) return;
      const st = stateRef.current;
      const paused = document.hidden || st.isPaused;
      const dt = paused ? 0 : Math.min(Math.max(0, (now - lastTime) / 1000), 0.05);
      lastTime = now;

      if (!paused && !st.done) {
        const dir = st.inputAdapter.getDirection();
        if (dir.dx !== 0) {
          const nextH = clamp(Math.round(st.heater + dir.dx * 36 * dt), 0, 100);
          if (nextH !== st.heater) {
            st.heater = nextH;
            setHeater(nextH);
          }
        }
        if (dir.dy !== 0) {
          const nextB = clamp(Math.round(st.bias - dir.dy * 36 * dt), 0, 100);
          if (nextB !== st.bias) {
            st.bias = nextB;
            setBias(nextB);
          }
        }

        const stepRes = stepTubeThermalSimulation(
          st.sim,
          { heater: st.heater, bias: st.bias },
          instance,
          dt,
          st.assistMode
        );
        st.sim = stepRes.nextState;
        st.lastEmission = stepRes.emissionQuality;

        if (stepRes.trippedNow) {
          st.heater = 42;
          setHeater(42);
          SoundEngine.playErrorBuzz();
          st.pool.spawn('SCORCH_EMBER', width / 2, 105, 14, st.reduceMotion);
          st.onCaption('Tabung terlalu panas — pendinginan otomatis!');
          st.onProgress(
            0.2,
            'Suhu melewati batas! Turunkan Filamen sejenak lalu sejajarkan Bias.',
            'bad'
          );
        } else if (st.sim.stableTimer >= instance.holdSecondsRequired) {
          st.done = true;
          setDone(true);
          setLockRatio(1);
          const accuracy = computeTubeWarmupAccuracy({
            thermalTrips: st.sim.thermalTrips,
            elapsedSeconds: st.sim.elapsed,
            emissionQuality: stepRes.emissionQuality,
          });
          SoundEngine.playSuccessTing();
          st.pool.spawn('LED_FLASH', width / 2, 100, 12, st.reduceMotion);
          st.onCaption(`Emisi tabung vakum hangat dan stabil (${accuracy}%)`);
          st.onProgress(1, `Tabung hangat stabil (${accuracy}%)!`, 'good');

          const result: MiniGameResult = {
            accuracy,
            durationMs: Date.now() - st.startedAtMs,
            attempts: st.attempts,
            mistakes: st.sim.thermalTrips,
            usedAssist: st.assistMode,
            skipped: false,
            flawless: st.sim.thermalTrips === 0 && accuracy >= 92,
          };
          st.onComplete(result);
        } else if (now - st.lastUiAt > 90) {
          st.lastUiAt = now;
          setTempDisplay(Math.round(st.sim.temp));
          const lr = st.sim.stableTimer / instance.holdSecondsRequired;
          setLockRatio(lr);
          st.onProgress(
            clamp(lr * 0.95, 0.05, 0.98),
            stepRes.inTargetZone
              ? 'Zona hangat stabil! Tahan posisi kenop sebentar lagi...'
              : undefined,
            stepRes.inTargetZone ? 'good' : 'normal'
          );
        }

        if (st.sim.temp > 65 && Math.random() < 0.12) {
          st.pool.spawn('SOLDER_SMOKE', width / 2, 56, 1, st.reduceMotion);
        }
      }

      st.pool.update(dt);

      ctx.fillStyle = '#0F1423';
      ctx.fillRect(0, 0, width, height);

      // Gambar 1 atau 2 tabung vakum retro di soket kuningan
      const tubeXPositions =
        instance.variant === 'DualTube' ? [width * 0.36, width * 0.64] : [width * 0.5];
      const glowRatio = clamp((st.sim.temp - 24) / 70, 0, 1);

      for (const tx of tubeXPositions) {
        // Soket metalik
        ctx.fillStyle = '#4B566E';
        ctx.fillRect(tx - 28, 134, 56, 22);
        ctx.strokeStyle = '#080B14';
        ctx.lineWidth = 2;
        ctx.strokeRect(tx - 28, 134, 56, 22);

        // Kaca tabung
        ctx.fillStyle = 'rgba(200, 235, 255, 0.1)';
        ctx.beginPath();
        ctx.roundRect(tx - 24, 42, 48, 92, [22, 22, 4, 4]);
        ctx.fill();
        ctx.strokeStyle = st.sim.temp >= instance.tripThreshold - 5 ? '#E05A47' : '#ADB8CC';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Filamen berpijar hangat sesuai suhu
        const glowColor =
          st.sim.temp > instance.targetTempMax + 4
            ? '#E05A47'
            : st.sim.temp >= instance.targetTempMin
              ? '#FFE099'
              : '#F5A623';
        ctx.fillStyle = `rgba(245, 166, 35, ${0.15 + glowRatio * 0.48})`;
        ctx.beginPath();
        ctx.arc(tx, 94, 18 + glowRatio * 8, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = glowColor;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(tx - 8, 128);
        ctx.lineTo(tx - 8, 72);
        ctx.lineTo(tx, 64);
        ctx.lineTo(tx + 8, 72);
        ctx.lineTo(tx + 8, 128);
        ctx.stroke();
      }

      // Bar indikator Suhu Kiri & Bias Anoda Kanan
      const barW = width - 80;
      const tempBarY = height - 48;
      ctx.fillStyle = '#080B14';
      ctx.fillRect(40, tempBarY, barW, 14);
      const tMinX = 40 + (instance.targetTempMin / 100) * barW;
      const tMaxX = 40 + (instance.targetTempMax / 100) * barW;
      ctx.fillStyle = 'rgba(78, 240, 208, 0.35)';
      ctx.fillRect(tMinX, tempBarY, tMaxX - tMinX, 14);
      const tCurX = 40 + (st.sim.temp / 100) * barW;
      ctx.fillStyle =
        st.sim.temp >= instance.targetTempMin && st.sim.temp <= instance.targetTempMax
          ? '#4EF0D0'
          : '#F5A623';
      ctx.fillRect(tCurX - 3, tempBarY - 2, 6, 18);
      ctx.strokeStyle = '#EAE4D3';
      ctx.strokeRect(40, tempBarY, barW, 14);

      const biasBarY = height - 22;
      ctx.fillStyle = '#080B14';
      ctx.fillRect(40, biasBarY, barW, 12);
      const bMinX =
        40 + ((instance.idealBias - instance.biasTolerance) / 100) * barW;
      const bW = ((instance.biasTolerance * 2) / 100) * barW;
      ctx.fillStyle = 'rgba(245, 166, 35, 0.35)';
      ctx.fillRect(bMinX, biasBarY, bW, 12);
      const bCurX = 40 + (st.bias / 100) * barW;
      ctx.fillStyle = '#FFE099';
      ctx.fillRect(bCurX - 3, biasBarY - 2, 6, 16);
      ctx.strokeStyle = '#EAE4D3';
      ctx.strokeRect(40, biasBarY, barW, 12);

      ctx.fillStyle = '#EAE4D3';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`Suhu Tabung: ${Math.round(st.sim.temp)}°C`, 40, tempBarY - 4);
      ctx.fillText(`Tegangan Bias: ${st.bias}V`, 40, biasBarY - 3);

      st.pool.render(ctx);

      if (!cancelled) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw(lastTime);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [instance]);

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <span className="px-2.5 py-1 rounded bg-[#1A3B3A] border border-[#4EF0D0]/40 text-[#4EF0D0]">
          Suhu: {tempDisplay}°C (Target {instance.targetTempMin}–{instance.targetTempMax}°C)
        </span>
        <div className="flex items-center gap-2 min-w-[170px]">
          <span>Stabil:</span>
          <div className="flex-1 h-2 rounded-full bg-[#19223B] overflow-hidden border border-[#EAE4D3]/20">
            <div
              className="h-full bg-[#F5A623]"
              style={{ width: `${Math.round(lockRatio * 100)}%` }}
            />
          </div>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={520}
        height={226}
        className="w-full rounded-lg border border-[#EAE4D3]/25 select-none"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
        <label className="flex flex-col gap-1 bg-[#19223B] border border-[#EAE4D3]/15 rounded-lg p-2">
          <div className="flex justify-between">
            <span className="text-[#F5A623]">Pemanas Filamen (◀ / ▶)</span>
            <span>{heater}%</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={heater}
            disabled={done}
            onChange={(e) => setHeater(Number(e.target.value))}
            className="accent-[#F5A623]"
          />
        </label>

        <label className="flex flex-col gap-1 bg-[#19223B] border border-[#EAE4D3]/15 rounded-lg p-2">
          <div className="flex justify-between">
            <span className="text-[#4EF0D0]">Tegangan Bias Anoda (▲ / ▼)</span>
            <span>{bias}V</span>
          </div>
          <input
            type="range"
            min={0}
            max={100}
            value={bias}
            disabled={done}
            onChange={(e) => setBias(Number(e.target.value))}
            className="accent-[#4EF0D0]"
          />
        </label>
      </div>
    </div>
  );
}

export const TubeWarmupMiniGameDef: MiniGameDefinition<
  TubeWarmupInstance,
  { thermalTrips: number; elapsedSeconds: number; emissionQuality: number }
> = {
  id: 'TUBE_WARMUP',
  displayName: 'Pemanasan Tabung',
  shortHint: 'Atur Filamen & Bias Anoda agar suhu tabung stabil di zona target selama ~2 detik.',
  requiredTool: 'DESOLDER_PUMP',
  needsDiagnosisFirst: true,
  difficultyRange: [1, 3],
  variants: [
    { id: 'CLASSIC', label: 'Tabung Tunggal', minDifficulty: 1, description: 'Panaskan tabung vakum perlahan tanpa kejutan.' },
    { id: 'DualTube', label: 'Tabung Ganda', minDifficulty: 2, description: 'Seimbangkan daya dua tabung amplifier.' },
    { id: 'FluctuatingLoad', label: 'Beban Bergoyang', minDifficulty: 3, description: 'Jaga kestabilan termal di tengah fluktuasi arus.' },
  ],
  assistOptions: ['Mencegah thermal trip overheat', 'Toleransi target suhu dan bias lebih lega'],
  tutorialSteps: [
    'Naikkan penggeser Pemanas Filamen agar suhu tabung masuk ke zona cyan.',
    'Geser Tegangan Bias Anoda ke pita amber untuk menyempurnakan emisi.',
    'Tahan keduanya stabil selama 2 detik hingga indikator penuh.',
  ],
  captionAriaText: 'Mini-game Pemanasan Tabung: seimbangkan termal dan tegangan bias tabung vakum.',
  requiredTools: ['DESOLDER_PUMP'],
  estimatedSeconds: 20,
  minDayUnlock: 10,
  canUseInPractice: true,
  canSkip: true,
  generate: generateTubeWarmupInstance,
  computeAccuracy: computeTubeWarmupAccuracy,
  Component: TubeWarmupCanvas,
};
