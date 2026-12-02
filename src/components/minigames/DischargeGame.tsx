import { useEffect, useRef, useState } from 'react';
import { ParticlePool } from '../../art/Particles';
import {
  DischargeInstance,
  computeDischargeAccuracy,
  generateDischargeInstance,
  isPointSafeInCorridor,
} from '../../engine/games/DischargeEngine';
import { SoundEngine } from '../../engine/SoundEngine';
import { MiniGameResult } from '../../types/game';
import { clamp } from '../../utils/math';
import { getCanvasCoords } from './core/InputAdapter';
import type { MiniGameDefinition, MiniGameRenderProps } from './core/types';

function projectAlongWaypoints(
  waypoints: ReadonlyArray<{ x: number; y: number }>,
  progressT: number
): { x: number; y: number } {
  const segCount = Math.max(1, waypoints.length - 1);
  const clampedT = clamp(progressT, 0, 1);
  const scaled = clampedT * segCount;
  const idx = Math.min(segCount - 1, Math.floor(scaled));
  const localT = scaled - idx;
  const a = waypoints[idx];
  const b = waypoints[idx + 1];
  return {
    x: a.x + (b.x - a.x) * localT,
    y: a.y + (b.y - a.y) * localT,
  };
}

function DischargeCanvas({
  instance,
  assistMode,
  reduceMotion,
  toggleHoldMode,
  isPaused,
  inputAdapter,
  onProgress,
  onCaption,
  onComplete,
}: MiniGameRenderProps<DischargeInstance>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [voltage, setVoltage] = useState(instance.initialVoltage);

  const stateRef = useRef({
    probeX: instance.waypoints[0].x,
    probeY: instance.waypoints[0].y,
    lastSafeX: instance.waypoints[0].x,
    lastSafeY: instance.waypoints[0].y,
    keyProgressT: 0,
    isPointerDown: false,
    voltage: instance.initialVoltage,
    wallHits: 0,
    elapsed: 0,
    attempts: 1,
    lastUiAt: 0,
    lastZapAt: 0,
    done: false,
    startedAtMs: Date.now(),
    pool: new ParticlePool(40),
    assistMode,
    reduceMotion,
    toggleHoldMode,
    isPaused,
    inputAdapter,
    onProgress,
    onCaption,
    onComplete,
  });

  stateRef.current.assistMode = assistMode;
  stateRef.current.reduceMotion = reduceMotion;
  stateRef.current.toggleHoldMode = toggleHoldMode;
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

    const applyMoveTo = (nx: number, ny: number) => {
      const st = stateRef.current;
      if (st.done || st.isPaused) return;
      const safe = isPointSafeInCorridor(nx, ny, instance, st.assistMode);
      if (!safe) {
        const now = performance.now();
        if (now - st.lastZapAt > 420) {
          st.lastZapAt = now;
          st.wallHits += 1;
          SoundEngine.playSparkError();
          st.pool.spawn('ELECTRIC_SPARK', nx, ny, 10, st.reduceMotion);
          st.onCaption('Percikan statis! Probe menyentuh dinding besi');
          st.onProgress(
            0.3,
            `Menyenggol batas logam (${st.wallHits}x)! Ikuti jalur aman ke kanan.`,
            'warn'
          );
        }
        st.probeX = st.lastSafeX;
        st.probeY = st.lastSafeY;
        return;
      }

      st.probeX = nx;
      st.probeY = ny;
      st.lastSafeX = nx;
      st.lastSafeY = ny;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      SoundEngine.unlock();
      const st = stateRef.current;
      if (st.done || st.isPaused) return;
      if (st.toggleHoldMode) {
        st.inputAdapter.setPointerActionDown(true);
      } else {
        st.isPointerDown = true;
      }
      const coords = getCanvasCoords(canvas, e.clientX, e.clientY);
      if (Math.hypot(coords.x - st.probeX, coords.y - st.probeY) <= 55) {
        applyMoveTo(coords.x, coords.y);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const st = stateRef.current;
      if (st.done || st.isPaused) return;
      if (!st.isPointerDown && !st.inputAdapter.isActionActive()) return;
      const coords = getCanvasCoords(canvas, e.clientX, e.clientY);
      applyMoveTo(coords.x, coords.y);
    };

    const onPointerUp = () => {
      if (!stateRef.current.toggleHoldMode) {
        stateRef.current.isPointerDown = false;
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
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

      if (!paused && !st.done) {
        st.elapsed += dt;
        const dir = st.inputAdapter.getDirection();
        if (dir.dx !== 0) {
          // Arah Kiri/Kanan menuntun probe mulus mengikuti rute tengah saat bermain dengan keyboard
          st.keyProgressT = clamp(st.keyProgressT + dir.dx * 0.42 * dt, 0, 1);
          const projected = projectAlongWaypoints(instance.waypoints, st.keyProgressT);
          st.probeX = projected.x;
          st.probeY = clamp(projected.y + dir.dy * 8, 24, height - 24);
          st.lastSafeX = st.probeX;
          st.lastSafeY = st.probeY;
        } else if (dir.dy !== 0) {
          applyMoveTo(st.probeX, clamp(st.probeY + dir.dy * 120 * dt, 24, height - 24));
        }

        const distTerminal = Math.hypot(
          st.probeX - instance.terminalX,
          st.probeY - instance.terminalY
        );
        const draining =
          distTerminal <= 28 && (st.isPointerDown || st.inputAdapter.isActionActive());

        if (draining) {
          st.voltage = Math.max(0, st.voltage - instance.drainRatePerSec * dt);
          if (Math.random() < 0.35) {
            st.pool.spawn(
              'TIN_SPARKLE',
              instance.terminalX,
              instance.terminalY,
              2,
              st.reduceMotion
            );
          }
          if (st.voltage <= 0) {
            st.done = true;
            setVoltage(0);
            const accuracy = computeDischargeAccuracy({
              wallHits: st.wallHits,
              elapsedSeconds: st.elapsed,
            });
            SoundEngine.playSuccessTing();
            st.pool.spawn(
              'LED_FLASH',
              instance.terminalX,
              instance.terminalY,
              14,
              st.reduceMotion
            );
            st.onCaption(`Kapasitor terkuras aman 0V (${accuracy}%)`);
            st.onProgress(1, `Muatan dikosongkan ke 0V (${accuracy}%)!`, 'good');

            const result: MiniGameResult = {
              accuracy,
              durationMs: Date.now() - st.startedAtMs,
              attempts: st.attempts,
              mistakes: st.wallHits,
              usedAssist: st.assistMode,
              skipped: false,
              flawless: st.wallHits === 0,
            };
            st.onComplete(result);
          }
        }

        if (now - st.lastUiAt > 80 && !st.done) {
          st.lastUiAt = now;
          setVoltage(Math.round(st.voltage));
          const walkProg =
            clamp(
              (st.probeX - instance.waypoints[0].x) /
                Math.max(1, instance.terminalX - instance.waypoints[0].x),
              0,
              1
            ) * 0.6;
          const drainProg =
            (1 - st.voltage / Math.max(1, instance.initialVoltage)) * 0.4;
          st.onProgress(clamp(walkProg + drainProg, 0.05, 0.98));
        }
      }

      st.pool.update(dt);

      ctx.fillStyle = '#0F1423';
      ctx.fillRect(0, 0, width, height);

      // Rangka koridor aman (luarnya zona berbahaya besi)
      const effectiveHalf = instance.corridorHalfWidth + (st.assistMode ? 10 : 0);
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      // Batas tepi luar koridor
      ctx.strokeStyle = '#E05A47';
      ctx.lineWidth = effectiveHalf * 2 + 6;
      ctx.beginPath();
      instance.waypoints.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();

      // Bagian aman koridor
      ctx.strokeStyle = '#1A3B3A';
      ctx.lineWidth = effectiveHalf * 2;
      ctx.beginPath();
      instance.waypoints.forEach((pt, idx) => {
        if (idx === 0) ctx.moveTo(pt.x, pt.y);
        else ctx.lineTo(pt.x, pt.y);
      });
      ctx.stroke();

      // Garis pandu tengah
      ctx.strokeStyle = 'rgba(78, 240, 208, 0.4)';
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 5]);
      ctx.stroke();
      ctx.restore();

      // Terminal Ground Target (kanan)
      const voltRatio = st.voltage / Math.max(1, instance.initialVoltage);
      ctx.fillStyle = voltRatio > 0.2 ? '#521C29' : '#1E5631';
      ctx.beginPath();
      ctx.arc(instance.terminalX, instance.terminalY, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = voltRatio > 0.2 ? '#F5A623' : '#4EF0D0';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.fillStyle = '#FFFDF5';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('GND', instance.terminalX, instance.terminalY);

      // Tabung Kapasitor Besar di pojok kanan atas
      ctx.fillStyle = '#19223B';
      ctx.fillRect(width - 96, 12, 82, 42);
      ctx.strokeStyle = voltRatio > 0.4 ? '#E05A47' : '#4EF0D0';
      ctx.strokeRect(width - 96, 12, 82, 42);
      ctx.fillStyle = voltRatio > 0.4 ? '#FFC4A8' : '#4EF0D0';
      ctx.font = 'bold 13px monospace';
      ctx.fillText(`${Math.round(st.voltage)} V`, width - 55, 33);

      // Probe isolator biru/amber yang dipegang pemain
      ctx.fillStyle = '#F5A623';
      ctx.beginPath();
      ctx.arc(st.probeX, st.probeY, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#080B14';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = '#4EF0D0';
      ctx.beginPath();
      ctx.arc(st.probeX, st.probeY, 4, 0, Math.PI * 2);
      ctx.fill();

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
      canvas.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [instance]);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <span className="px-2.5 py-1 rounded bg-[#521C29] border border-[#E05A47] text-[#FFC4A8]">
          Sisa Muatan: {voltage}V / {instance.initialVoltage}V
        </span>
        <span className="text-[#EAE4D3]/75">
          Seret probe (atau ▶ + tahan Spasi) ke titik GND di kanan
        </span>
      </div>

      <canvas
        ref={canvasRef}
        width={520}
        height={240}
        className="w-full rounded-lg border border-[#EAE4D3]/25 cursor-crosshair select-none"
      />
    </div>
  );
}

export const DischargeMiniGameDef: MiniGameDefinition<
  DischargeInstance,
  { wallHits: number; elapsedSeconds: number }
> = {
  id: 'DISCHARGE',
  displayName: 'Buang Muatan',
  shortHint: 'Tuntun probe ground sepanjang jalur aman tanpa menyentuh tepi, lalu tahan di GND sampai 0V.',
  requiredTool: 'MULTIMETER',
  needsDiagnosisFirst: true,
  difficultyRange: [1, 3],
  variants: [
    { id: 'CLASSIC', label: 'Pelepasan Aman', minDifficulty: 1, description: 'Kosongkan tegangan kapasitor besar secara bertahap.' },
  ],
  assistOptions: ['Memperlebar jalur koridor aman +10px'],
  tutorialSteps: [
    'Tahan klik di jalur kiri (atau tekan Panah Kanan ▶ dengan keyboard) mengikuti lorong teal.',
    'Hindari tepi merah agar tidak memicu percikan listrik.',
    'Sesampainya di lingkaran GND, terus tahan sampai tegangan turun ke 0V.',
  ],
  captionAriaText: 'Mini-game Buang Muatan: tuntun probe ground melewati jalur aman hingga 0V.',
  requiredTools: ['MULTIMETER'],
  estimatedSeconds: 18,
  minDayUnlock: 10,
  canUseInPractice: true,
  canSkip: true,
  generate: generateDischargeInstance,
  computeAccuracy: computeDischargeAccuracy,
  Component: DischargeCanvas,
};
