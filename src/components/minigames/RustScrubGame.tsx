import { useEffect, useRef, useState } from 'react';
import { ParticlePool } from '../../art/Particles';
import {
  RustScrubInstance,
  RustScrubRawInput,
  applyRustScrubStroke,
  computeRustClearRatio,
  computeRustScrubAccuracy,
  generateRustScrubInstance,
} from '../../engine/games/RustScrubEngine';
import { SoundEngine } from '../../engine/SoundEngine';
import { useGameStore } from '../../store/useGameStore';
import { MiniGameResult } from '../../types/game';
import { clamp } from '../../utils/math';
import { getCanvasCoords } from './core/InputAdapter';
import type { MiniGameDefinition, MiniGameRenderProps } from './core/types';

function RustScrubCanvas({
  instance,
  assistMode,
  reduceMotion,
  toggleHoldMode,
  isPaused,
  inputAdapter,
  onProgress,
  onCaption,
  onComplete,
}: MiniGameRenderProps<RustScrubInstance>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const perks = useGameStore((s) => s.perks);
  const brushPerkBonus = 1 + (perks?.kuas_lembut ?? 0) * 0.1;

  const [clearPct, setClearPct] = useState(0);
  const [pressurePct, setPressurePct] = useState(45);
  const [holdingState, setHoldingState] = useState(false);

  const stateRef = useRef({
    cells: instance.cells.map((c) => ({ ...c })),
    cursorX: 0.5,
    cursorY: 0.5,
    prevX: 0.5,
    prevY: 0.5,
    pressure: 0.45,
    isPointerDown: false,
    toggleActive: false,
    scratches: 0,
    wrongGrainStrokes: 0,
    elapsed: 0,
    lastUiAt: 0,
    lastSfxAt: 0,
    done: false,
    startedAtMs: Date.now(),
    pool: new ParticlePool(44),
    assistMode,
    reduceMotion,
    toggleHoldMode,
    isPaused,
    brushPerkBonus,
    inputAdapter,
    onProgress,
    onCaption,
    onComplete,
  });

  stateRef.current.assistMode = assistMode;
  stateRef.current.reduceMotion = reduceMotion;
  stateRef.current.toggleHoldMode = toggleHoldMode;
  stateRef.current.isPaused = isPaused;
  stateRef.current.brushPerkBonus = brushPerkBonus;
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

    const scrubAt = (normX: number, normY: number, moveDx: number, moveDy: number) => {
      const st = stateRef.current;
      if (st.done) return;
      const radiusNorm =
        instance.scrubRadiusNorm *
        st.brushPerkBonus *
        (st.assistMode ? 1.24 : 1);

      const res = applyRustScrubStroke(
        st.cells,
        normX,
        normY,
        moveDx,
        moveDy,
        radiusNorm,
        st.pressure,
        instance.grainAngleDeg,
        instance.maxSafePressure,
        st.assistMode
      );
      st.cells = res.nextCells;

      const nowMs = performance.now();
      const ratio = computeRustClearRatio(st.cells);

      if (res.overpressured && nowMs - st.lastSfxAt > 260) {
        st.scratches += 1;
        st.lastSfxAt = nowMs;
        SoundEngine.playSparkError();
        st.onCaption('[terlalu keras: pelat hampir tergores]');
        if (!st.reduceMotion) {
          st.pool.spawn('ELECTRIC_SPARK', normX * width, normY * height, 4, false);
        }
      } else if (res.removedAmount > 0.025) {
        if (res.offGrain && nowMs - st.lastSfxAt > 240) {
          st.wrongGrainStrokes += 1;
        }
        if (nowMs - st.lastSfxAt > 140) {
          SoundEngine.playBrushSwish();
          SoundEngine.playLedgerTick(ratio);
          st.lastSfxAt = nowMs;
        }
        if (!st.reduceMotion) {
          st.pool.spawn(
            ratio > 0.65 ? 'TIN_SPARKLE' : 'DUST_PUFF',
            normX * width,
            normY * height,
            2,
            false
          );
        }
      }

      if (ratio >= instance.targetClearRatio && !st.done) {
        st.done = true;
        SoundEngine.playSuccessTing();
        st.onCaption('[logam berkilau bersih!]');
        const accuracy = computeRustScrubAccuracy({
          clearRatio: ratio,
          targetClearRatio: instance.targetClearRatio,
          scratches: st.scratches,
          wrongGrainStrokes: st.wrongGrainStrokes,
          elapsedSeconds: st.elapsed,
        });
        const result: MiniGameResult = {
          accuracy,
          durationMs: Math.max(300, Date.now() - st.startedAtMs),
          attempts: 1 + st.scratches,
          mistakes: st.scratches,
          usedAssist: st.assistMode,
          skipped: false,
          flawless: st.scratches === 0 && accuracy >= 92,
        };
        st.onProgress(1, 'Karat bersih tanpa goresan!', 'good');
        st.onComplete(result);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const st = stateRef.current;
      if (st.done || st.isPaused) return;
      const pt = getCanvasCoords(canvas, e.clientX, e.clientY);
      const nx = clamp(pt.x / width, 0.08, 0.92);
      const ny = clamp(pt.y / height, 0.08, 0.92);
      st.prevX = st.cursorX;
      st.prevY = st.cursorY;
      st.cursorX = nx;
      st.cursorY = ny;
      if (st.toggleHoldMode) {
        st.toggleActive = !st.toggleActive;
        setHoldingState(st.toggleActive);
        if (st.toggleActive) {
          scrubAt(nx, ny, 0, 0);
        }
      } else {
        st.isPointerDown = true;
        setHoldingState(true);
        scrubAt(nx, ny, 0, 0);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const st = stateRef.current;
      if (st.done || st.isPaused) return;
      const pt = getCanvasCoords(canvas, e.clientX, e.clientY);
      const nx = clamp(pt.x / width, 0.08, 0.92);
      const ny = clamp(pt.y / height, 0.08, 0.92);
      const dx = nx - st.cursorX;
      const dy = ny - st.cursorY;
      st.prevX = st.cursorX;
      st.prevY = st.cursorY;
      st.cursorX = nx;
      st.cursorY = ny;
      if (st.isPointerDown || st.toggleActive) {
        scrubAt(nx, ny, dx, dy);
      }
    };

    const onPointerUp = () => {
      const st = stateRef.current;
      st.isPointerDown = false;
      if (!st.toggleHoldMode) {
        setHoldingState(false);
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const draw = (now: number) => {
      if (cancelled) return;
      const st = stateRef.current;
      const paused = document.hidden || st.isPaused;
      const dt = paused ? 0 : Math.min(Math.max(0, (now - lastTime) / 1000), 0.05);
      lastTime = now;

      if (!paused && !st.done) {
        st.elapsed += dt;
        const holding = st.isPointerDown || st.toggleActive || st.inputAdapter.isActionActive();
        if (holding) {
          st.pressure = clamp(st.pressure + dt * 0.28, 0.25, 0.95);
        } else {
          st.pressure = clamp(st.pressure - dt * 0.42, 0.42, 0.95);
        }

        const dir = st.inputAdapter.getDirection();
        if (dir.dx !== 0 || dir.dy !== 0) {
          const nextX = clamp(st.cursorX + dir.dx * 0.46 * dt, 0.1, 0.9);
          const nextY = clamp(st.cursorY + dir.dy * 0.46 * dt, 0.1, 0.9);
          const mdx = nextX - st.cursorX;
          const mdy = nextY - st.cursorY;
          st.cursorX = nextX;
          st.cursorY = nextY;
          if (holding) {
            scrubAt(nextX, nextY, mdx, mdy);
          }
        } else if (holding && st.inputAdapter.isActionActive()) {
          const rad = (instance.grainAngleDeg * Math.PI) / 180;
          scrubAt(st.cursorX, st.cursorY, Math.cos(rad) * 0.03, Math.sin(rad) * 0.03);
        }

        const rot = st.inputAdapter.consumeRotate();
        if (rot !== 0) {
          st.pressure = clamp(st.pressure + rot * 0.12, 0.25, 0.92);
          const rad = (instance.grainAngleDeg * Math.PI) / 180;
          scrubAt(st.cursorX, st.cursorY, Math.cos(rad) * 0.04, Math.sin(rad) * 0.04);
        }

        st.pool.update(dt);

        if (now - st.lastUiAt > 90) {
          st.lastUiAt = now;
          const ratio = computeRustClearRatio(st.cells);
          const pct = Math.min(100, Math.round((ratio / instance.targetClearRatio) * 100));
          setClearPct(pct);
          setPressurePct(Math.round(st.pressure * 100));
          st.onProgress(
            clamp(ratio / instance.targetClearRatio, 0, 1),
            st.pressure > instance.maxSafePressure
              ? 'Tekanan terlalu keras! Lepas sebentar agar tidak tergores.'
              : `Bersihkan karat searah serat ${instance.grainLabel}: ${pct}%`,
            st.pressure > instance.maxSafePressure ? 'warn' : 'normal'
          );
        }
      }

      // Latar meja gelap & pelat logam
      ctx.fillStyle = '#0D1320';
      ctx.fillRect(0, 0, width, height);

      ctx.fillStyle = instance.variant === 'BRASS_CHASSIS' ? '#3B2F1D' : '#1E2736';
      ctx.strokeStyle = instance.variant === 'BRASS_CHASSIS' ? '#D4A373' : '#64748B';
      ctx.lineWidth = 2;
      ctx.fillRect(44, 30, width - 88, height - 60);
      ctx.strokeRect(44, 30, width - 88, height - 60);

      // Garis serat logam (visual arah gosok)
      ctx.strokeStyle = 'rgba(234, 228, 211, 0.08)';
      ctx.lineWidth = 1;
      for (let i = -4; i < 16; i += 1) {
        ctx.beginPath();
        if (instance.grainAngleDeg === 90) {
          const x = 60 + i * 28;
          ctx.moveTo(x, 36);
          ctx.lineTo(x, height - 36);
        } else if (instance.grainAngleDeg === 45) {
          ctx.moveTo(50 + i * 32, 36);
          ctx.lineTo(50 + i * 32 + 120, height - 36);
        } else {
          const y = 38 + i * 16;
          ctx.moveTo(50, y);
          ctx.lineTo(width - 50, y);
        }
        ctx.stroke();
      }

      // Sel karat
      let targetCell = null as (typeof st.cells)[number] | null;
      for (const c of st.cells) {
        if (!c.active) continue;
        const cx = c.normX * width;
        const cy = c.normY * height;
        const rPx = (width / instance.gridSize) * 0.44;
        if (c.rust <= 0.15) {
          // Kilap logam bersih
          ctx.fillStyle =
            instance.variant === 'BRASS_CHASSIS'
              ? 'rgba(235, 194, 120, 0.22)'
              : 'rgba(148, 163, 184, 0.22)';
          ctx.beginPath();
          ctx.arc(cx, cy, rPx * 0.65, 0, Math.PI * 2);
          ctx.fill();
          continue;
        }
        if (!targetCell || c.rust > targetCell.rust) {
          targetCell = c;
        }
        const alpha = clamp(c.rust / 1.7, 0.2, 0.92);
        ctx.fillStyle = c.isStubborn
          ? `rgba(154, 52, 18, ${alpha})`
          : `rgba(194, 88, 32, ${alpha})`;
        ctx.beginPath();
        ctx.arc(cx, cy, rPx * 0.92, 0, Math.PI * 2);
        ctx.fill();
        if (c.isStubborn) {
          ctx.strokeStyle = 'rgba(254, 215, 170, 0.78)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(cx - 4, cy - 4);
          ctx.lineTo(cx + 4, cy + 4);
          ctx.moveTo(cx + 4, cy - 4);
          ctx.lineTo(cx - 4, cy + 4);
          ctx.stroke();
        }
      }

      if (st.assistMode && targetCell) {
        ctx.strokeStyle = '#F5A623';
        ctx.lineWidth = 2;
        ctx.setLineDash([4, 3]);
        ctx.beginPath();
        ctx.arc(targetCell.normX * width, targetCell.normY * height, 18, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }

      // Kursor sabut gosok
      const curPx = st.cursorX * width;
      const curPy = st.cursorY * height;
      const danger = st.pressure > instance.maxSafePressure;
      ctx.strokeStyle = danger ? '#E05A47' : holdingState ? '#4EF0D0' : '#EAE4D3';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(curPx, curPy, 22, 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = danger
        ? 'rgba(224, 90, 71, 0.2)'
        : 'rgba(78, 240, 208, 0.14)';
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
  }, [instance, holdingState]);

  const maxSafePct = Math.round(instance.maxSafePressure * 100);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <span className="px-2.5 py-1 rounded bg-[#142334] border border-[#4EF0D0]/60 text-[#4EF0D0]">
          Karat Bersih: {clearPct}% · Serat: {instance.grainLabel}
        </span>
        <span className="px-2 py-1 rounded bg-[#1A202C] border border-[#EAE4D3]/20 text-[#EAE4D3]/85">
          Tekanan: {pressurePct}% (Aman ≤ {maxSafePct}%)
        </span>
      </div>

      <div className="h-2 w-full rounded-full bg-[#0A0E17] border border-[#EAE4D3]/15 overflow-hidden relative">
        <div
          className={`h-full transition-all ${
            pressurePct > maxSafePct ? 'bg-[#E05A47]' : 'bg-[#4EF0D0]'
          }`}
          style={{ width: `${pressurePct}%` }}
        />
      </div>

      <canvas
        ref={canvasRef}
        width={480}
        height={250}
        className="w-full rounded-lg border border-[#EAE4D3]/25 cursor-none select-none"
      />
      <p className="text-[11px] font-mono text-[#EAE4D3]/70">
        {holdingState
          ? 'Gosok mengikuti arah serat; lepas sebentar bila meter tekanan memerah.'
          : 'Tahan klik / Spasi dan geser (atau Q/E) searah serat untuk mengikis karat.'}
      </p>
    </div>
  );
}

export const RustScrubMiniGameDef: MiniGameDefinition<
  RustScrubInstance,
  RustScrubRawInput
> = {
  id: 'RUST_SCRUB',
  displayName: 'Gosok Karat Logam',
  shortHint: 'Gosok kerak karat mengikuti arah serat logam dengan tekanan stabil.',
  requiredTool: 'BRUSH',
  needsDiagnosisFirst: true,
  difficultyRange: [1, 3],
  variants: [
    {
      id: 'CLASSIC',
      label: 'Pelat Kontak',
      minDifficulty: 1,
      description: 'Gosok pelat baja searah garis serat horizontal.',
    },
    {
      id: 'BRASS_CHASSIS',
      label: 'Rangka Kuningan',
      minDifficulty: 2,
      description: 'Ikuti serat diagonal 45° pada rangka kuningan tua.',
    },
    {
      id: 'CORNER_BOLTS',
      label: 'Dudukan Baut Berkerak',
      minDifficulty: 2,
      description: 'Kikis titik karat membandel (×) pada lima dudukan baut.',
    },
  ],
  assistOptions: ['Memperlebar sapuan gosok, memperlonggar batas tekanan & menyorot karat sisa'],
  tutorialSteps: [
    'Tahan klik atau tekan Spasi sambil menggerakkan sabut mengikuti arah serat di layar.',
    'Perhatikan bar Tekanan: tahan di zona hijau/biru agar pelat tidak tergores.',
    'Tekan Q atau E untuk mengatur tekanan sekaligus menyapu titik karat bertanda silang (×).',
  ],
  captionAriaText: 'Mini-game Gosok Karat: bersihkan permukaan logam mengikuti arah serat.',
  requiredTools: ['BRUSH'],
  estimatedSeconds: 24,
  minDayUnlock: 4,
  canUseInPractice: true,
  canSkip: true,
  generate: generateRustScrubInstance,
  computeAccuracy: computeRustScrubAccuracy,
  Component: RustScrubCanvas,
};
