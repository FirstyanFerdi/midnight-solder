import { Flame } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ParticlePool } from '../../art/Particles';
import {
  ReflowInstance,
  computeReflowAccuracy,
  generateReflowInstance,
  getTargetReflowTempAt,
  stepReflowSimulation,
} from '../../engine/games/ReflowEngine';
import { SoundEngine } from '../../engine/SoundEngine';
import { useGameStore } from '../../store/useGameStore';
import { MiniGameResult } from '../../types/game';
import { clamp } from '../../utils/math';
import type { MiniGameDefinition, MiniGameRenderProps } from './core/types';

function ReflowCanvas({
  instance,
  assistMode,
  reduceMotion,
  toggleHoldMode,
  isPaused,
  isPractice,
  inputAdapter,
  onProgress,
  onCaption,
  onComplete,
}: MiniGameRenderProps<ReflowInstance>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const recordSolderOverheat = useGameStore((s) => s.recordSolderOverheat);
  const [tempDisplay, setTempDisplay] = useState(instance.ambientTempC);
  const [targetDisplay, setTargetDisplay] = useState(instance.keyframes[0]?.targetTempC ?? 45);
  const [timeRemaining, setTimeRemaining] = useState(instance.totalDurationSec);

  const stateRef = useRef({
    sim: {
      elapsedSec: 0,
      tempC: instance.ambientTempC,
      deviationSum: 0,
      sampleCount: 0,
      overheatSeconds: 0,
      overheatEvents: 0,
      lastTripCooldownSec: 0,
    },
    history: [] as Array<{ tSec: number; tempC: number }>,
    isPointerHeating: false,
    attempts: 1,
    lastUiAt: 0,
    lastSizzleAt: 0,
    done: false,
    startedAtMs: Date.now(),
    pool: new ParticlePool(44),
    assistMode,
    reduceMotion,
    toggleHoldMode,
    isPaused,
    inputAdapter,
    recordSolderOverheat,
    onProgress,
    onCaption,
    onComplete,
  });

  stateRef.current.assistMode = assistMode;
  stateRef.current.reduceMotion = reduceMotion;
  stateRef.current.toggleHoldMode = toggleHoldMode;
  stateRef.current.isPaused = isPaused;
  stateRef.current.inputAdapter = inputAdapter;
  stateRef.current.recordSolderOverheat = recordSolderOverheat;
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
    const chartX0 = 46;
    const chartY0 = 24;
    const chartW = width - 70;
    const chartH = height - 62;

    const tempToY = (tempC: number) =>
      chartY0 + chartH - (clamp(tempC, 30, 300) - 30) * (chartH / 270);
    const tToX = (tSec: number) =>
      chartX0 + (clamp(tSec, 0, instance.totalDurationSec) / instance.totalDurationSec) * chartW;

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      SoundEngine.unlock();
      const st = stateRef.current;
      if (st.done || st.isPaused) return;
      if (st.toggleHoldMode) {
        st.inputAdapter.setPointerActionDown(true);
      } else {
        st.isPointerHeating = true;
      }
    };

    const onPointerUp = () => {
      if (!stateRef.current.toggleHoldMode) {
        stateRef.current.isPointerHeating = false;
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);

    let rafId = 0;
    let lastTime = performance.now();
    let cancelled = false;

    const draw = (now: number) => {
      if (cancelled) return;
      const st = stateRef.current;
      const paused = document.hidden || st.isPaused;
      const dt = paused ? 0 : Math.min(Math.max(0, (now - lastTime) / 1000), 0.05);
      lastTime = now;

      const isHeating = st.isPointerHeating || st.inputAdapter.isActionActive();

      if (!paused && !st.done) {
        const res = stepReflowSimulation(st.sim, isHeating, instance, dt, st.assistMode);
        st.sim = res.nextState;

        if (
          st.history.length === 0 ||
          st.sim.elapsedSec - st.history[st.history.length - 1].tSec >= 0.08
        ) {
          st.history.push({ tSec: st.sim.elapsedSec, tempC: st.sim.tempC });
        }

        if (isHeating && now - st.lastSizzleAt > 280) {
          st.lastSizzleAt = now;
          SoundEngine.playSolderSizzle();
        }
        if (isHeating && Math.random() < 0.35) {
          st.pool.spawn(
            'SOLDER_SMOKE',
            tToX(st.sim.elapsedSec),
            tempToY(st.sim.tempC),
            1,
            st.reduceMotion
          );
        }

        if (res.trippedOverheatNow) {
          if (!isPractice) st.recordSolderOverheat();
          SoundEngine.playErrorBuzz();
          st.pool.spawn(
            'SCORCH_EMBER',
            tToX(st.sim.elapsedSec),
            tempToY(st.sim.tempC),
            12,
            st.reduceMotion
          );
          st.onCaption('Panas berlebih! Heat gun dimundurkan sejenak');
          st.onProgress(
            st.sim.elapsedSec / instance.totalDurationSec,
            'Terlalu panas! Lepas panas saat suhu mendekati garis merah.',
            'bad'
          );
        } else if (res.isFinished) {
          st.done = true;
          const avgDev = st.sim.deviationSum / Math.max(1, st.sim.sampleCount);
          const accuracy = computeReflowAccuracy({
            avgDeviationC: avgDev,
            overheatEvents: st.sim.overheatEvents,
          });
          SoundEngine.playSuccessTing();
          st.pool.spawn('LED_FLASH', chartX0 + chartW, tempToY(st.sim.tempC), 14, st.reduceMotion);
          st.onCaption(`Proses reflow BGA selesai (${accuracy}%)`);
          st.onProgress(1, `Kurva panas selesai (${accuracy}%)!`, 'good');

          const result: MiniGameResult = {
            accuracy,
            durationMs: Date.now() - st.startedAtMs,
            attempts: st.attempts,
            mistakes: st.sim.overheatEvents,
            usedAssist: st.assistMode,
            skipped: false,
            flawless: st.sim.overheatEvents === 0 && accuracy >= 90,
          };
          st.onComplete(result);
        } else if (now - st.lastUiAt > 95) {
          st.lastUiAt = now;
          setTempDisplay(Math.round(st.sim.tempC));
          setTargetDisplay(Math.round(res.targetTempC));
          setTimeRemaining(Math.max(0, Math.ceil(instance.totalDurationSec - st.sim.elapsedSec)));
          st.onProgress(clamp(st.sim.elapsedSec / instance.totalDurationSec, 0.05, 0.99));
        }
      }

      st.pool.update(dt);

      ctx.fillStyle = '#0F1423';
      ctx.fillRect(0, 0, width, height);

      // Bingkai grafik kurva termal
      ctx.fillStyle = '#19223B';
      ctx.fillRect(chartX0, chartY0, chartW, chartH);
      ctx.strokeStyle = '#4B566E';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(chartX0, chartY0, chartW, chartH);

      // Garis batas bahaya overheat
      const ohY = tempToY(instance.overheatTripC);
      ctx.strokeStyle = 'rgba(224, 90, 71, 0.65)';
      ctx.setLineDash([5, 4]);
      ctx.beginPath();
      ctx.moveTo(chartX0, ohY);
      ctx.lineTo(chartX0 + chartW, ohY);
      ctx.stroke();
      ctx.setLineDash([]);

      // Zona pita toleransi target kurva amber
      ctx.strokeStyle = 'rgba(245, 166, 35, 0.25)';
      ctx.lineWidth = 22;
      ctx.lineJoin = 'round';
      ctx.beginPath();
      for (let t = 0; t <= instance.totalDurationSec; t += 0.4) {
        const px = tToX(t);
        const py = tempToY(getTargetReflowTempAt(instance, t));
        if (t === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Garis tengah kurva target
      ctx.strokeStyle = '#F5A623';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      for (let t = 0; t <= instance.totalDurationSec; t += 0.4) {
        const px = tToX(t);
        const py = tempToY(getTargetReflowTempAt(instance, t));
        if (t === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();

      // Jejak suhu aktual pemain (cyan)
      if (st.history.length >= 2) {
        ctx.strokeStyle = '#4EF0D0';
        ctx.lineWidth = 3;
        ctx.beginPath();
        st.history.forEach((pt, idx) => {
          const px = tToX(pt.tSec);
          const py = tempToY(pt.tempC);
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        ctx.stroke();
      }

      // Titik nozzle heat gun saat ini
      const curX = tToX(st.sim.elapsedSec);
      const curY = tempToY(st.sim.tempC);
      ctx.fillStyle = isHeating ? '#FFE099' : '#4EF0D0';
      ctx.beginPath();
      ctx.arc(curX, curY, 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#080B14';
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.fillStyle = '#EAE4D3';
      ctx.font = 'bold 10px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`--- TARGET (${instance.peakTempC}°C maks)`, chartX0 + 8, chartY0 + 14);
      ctx.fillStyle = '#4EF0D0';
      ctx.fillText('--- SUHU BGA', chartX0 + 180, chartY0 + 14);
      ctx.fillStyle = '#E05A47';
      ctx.fillText(`BATAS ${instance.overheatTripC}°C`, chartX0 + 6, ohY - 5);

      ctx.fillStyle = '#EAE4D3';
      ctx.textAlign = 'right';
      ctx.fillText('260°', chartX0 - 6, tempToY(260));
      ctx.fillText('150°', chartX0 - 6, tempToY(150));
      ctx.fillText('45°', chartX0 - 6, tempToY(45));

      st.pool.render(ctx);

      if (!cancelled) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw(lastTime);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [instance, isPractice]);

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex items-center gap-2">
          <span className="px-2.5 py-1 rounded bg-[#1A3B3A] border border-[#4EF0D0]/40 text-[#4EF0D0]">
            Suhu: {tempDisplay}°C / Target {targetDisplay}°C
          </span>
          <span className="px-2.5 py-1 rounded bg-[#19223B] border border-[#F5A623]/40 text-[#FFE099]">
            Sisa: {timeRemaining}d
          </span>
        </div>

        <button
          type="button"
          onPointerDown={() => {
            SoundEngine.unlock();
            stateRef.current.isPointerHeating = true;
          }}
          onPointerUp={() => {
            stateRef.current.isPointerHeating = false;
          }}
          onPointerLeave={() => {
            stateRef.current.isPointerHeating = false;
          }}
          className="px-3.5 py-1 rounded bg-[#E05A47] text-[#FFFDF5] font-bold inline-flex items-center gap-1.5 hover:brightness-110"
        >
          <Flame className="w-3.5 h-3.5" />
          <span>Tahan Hembus Panas (Klik / Spasi)</span>
        </button>
      </div>

      <canvas
        ref={canvasRef}
        width={520}
        height={225}
        className="w-full rounded-lg border border-[#EAE4D3]/25 cursor-pointer select-none"
      />
      <p className="text-[11px] font-mono text-[#EAE4D3]/65">
        Tahan klik pada grafik atau Spasi untuk memanaskan chip mengikuti pita amber; lepas untuk pendinginan alami.
      </p>
    </div>
  );
}

export const ReflowMiniGameDef: MiniGameDefinition<
  ReflowInstance,
  { avgDeviationC: number; overheatEvents: number }
> = {
  id: 'REFLOW',
  displayName: 'Kurva Panas Reflow',
  shortHint: 'Tahan dan lepas panas heat gun mengikuti kurva reflow amber di layar.',
  requiredTool: 'SOLDER',
  needsDiagnosisFirst: true,
  difficultyRange: [1, 3],
  variants: [
    { id: 'CLASSIC', label: 'Reflow Timbal', minDifficulty: 1, description: 'Ikuti kurva standar hingga puncak 228°C.' },
    { id: 'LeadFreeRamp', label: 'Bebas Timbal', minDifficulty: 2, description: 'Butuh suhu puncak 248°C tanpa menyentuh overheat.' },
    { id: 'BgaArray', label: 'Array BGA', minDifficulty: 3, description: 'Fase perendaman panas stabil lebih lama untuk IC padat.' },
  ],
  assistOptions: ['Mematikan overheat trip keras', 'Respons pemanasan lebih halus'],
  tutorialSteps: [
    'Tahan klik atau tekan Spasi untuk mengaktifkan semburan udara panas.',
    'Jaga garis cyan sedekat mungkin dengan pita target amber.',
    'Lepas saat turun kurva agar timah BGA mengeras sempurna tanpa gosong.',
  ],
  captionAriaText: 'Mini-game Kurva Panas Reflow: kendalikan heat gun mengikuti profil suhu.',
  requiredTools: ['SOLDER'],
  estimatedSeconds: 16,
  minDayUnlock: 10,
  canUseInPractice: true,
  canSkip: true,
  generate: generateReflowInstance,
  computeAccuracy: computeReflowAccuracy,
  Component: ReflowCanvas,
};
