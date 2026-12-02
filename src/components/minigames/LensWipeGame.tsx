import { useEffect, useRef, useState } from 'react';
import { ParticlePool } from '../../art/Particles';
import {
  LensWipeInstance,
  LensWipeRawInput,
  applyLensWipeStroke,
  computeLensClearRatio,
  computeLensWipeAccuracy,
  generateLensWipeInstance,
} from '../../engine/games/LensWipeEngine';
import { SoundEngine } from '../../engine/SoundEngine';
import { useGameStore } from '../../store/useGameStore';
import { MiniGameResult } from '../../types/game';
import { clamp } from '../../utils/math';
import { getCanvasCoords } from './core/InputAdapter';
import type { MiniGameDefinition, MiniGameRenderProps } from './core/types';

function LensWipeCanvas({
  instance,
  assistMode,
  reduceMotion,
  toggleHoldMode,
  isPaused,
  inputAdapter,
  onProgress,
  onCaption,
  onComplete,
}: MiniGameRenderProps<LensWipeInstance>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const perks = useGameStore((s) => s.perks);
  const brushPerkBonus = 1 + (perks?.kuas_lembut ?? 0) * 0.14;

  const [clearPct, setClearPct] = useState(0);
  const [fungusLeft, setFungusLeft] = useState(instance.fungusCellCount);
  const [holdingState, setHoldingState] = useState(false);

  const stateRef = useRef({
    cells: instance.cells.map((c) => ({ ...c })),
    cursorX: 0.5,
    cursorY: 0.5,
    prevWipeX: 0.5,
    prevWipeY: 0.5,
    isPointerDown: false,
    toggleActive: false,
    overScrubs: 0,
    elapsed: 0,
    lastUiAt: 0,
    lastSwishAt: 0,
    done: false,
    startedAtMs: Date.now(),
    pool: new ParticlePool(40),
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

    const applyStrokeAt = (normX: number, normY: number, isSweep = false) => {
      const st = stateRef.current;
      if (st.done) return;
      const radiusNorm =
        instance.wipeRadiusNorm *
        st.brushPerkBonus *
        (st.assistMode ? 1.25 : 1) *
        (isSweep ? 1.35 : 1);
      const distMoved = Math.hypot(normX - st.prevWipeX, normY - st.prevWipeY);
      const power = isSweep
        ? 0.65
        : clamp(0.18 + distMoved * 2.4, 0.14, 0.45);

      const res = applyLensWipeStroke(st.cells, normX, normY, radiusNorm, power);
      st.cells = res.nextCells;
      st.prevWipeX = normX;
      st.prevWipeY = normY;

      const nowMs = performance.now();
      if (res.cleanedAmount > 0.03) {
        if (nowMs - st.lastSwishAt > 140) {
          SoundEngine.playBrushSwish();
          st.lastSwishAt = nowMs;
        }
        if (!st.reduceMotion) {
          st.pool.spawn('TIN_SPARKLE', normX * width, normY * height, 2, st.reduceMotion);
        }
      } else if (res.touchedCleanOnly && distMoved > 0.03 && nowMs - st.lastSwishAt > 240) {
        st.overScrubs += 1;
        st.lastSwishAt = nowMs;
      }

      const ratio = computeLensClearRatio(st.cells);
      if (ratio >= instance.targetClearRatio && !st.done) {
        st.done = true;
        SoundEngine.playSuccessTing();
        st.onCaption('Lensa optik berkilau jernih tanpa bercak!');
        const accuracy = computeLensWipeAccuracy({
          clearRatio: ratio,
          targetClearRatio: instance.targetClearRatio,
          overScrubs: st.overScrubs,
          elapsedSeconds: st.elapsed,
        });
        const result: MiniGameResult = {
          accuracy,
          durationMs: Math.max(300, Date.now() - st.startedAtMs),
          attempts: 1 + st.overScrubs,
          mistakes: Math.max(0, st.overScrubs - 4),
          usedAssist: st.assistMode,
          skipped: false,
          flawless: accuracy >= 95,
        };
        st.onProgress(1, 'Lensa bersih bening!', 'good');
        st.onComplete(result);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      const st = stateRef.current;
      if (st.done || st.isPaused) return;
      const pt = getCanvasCoords(canvas, e.clientX, e.clientY);
      const nx = clamp(pt.x / width, 0.05, 0.95);
      const ny = clamp(pt.y / height, 0.05, 0.95);
      st.cursorX = nx;
      st.cursorY = ny;
      if (st.toggleHoldMode) {
        st.toggleActive = !st.toggleActive;
        setHoldingState(st.toggleActive);
        if (st.toggleActive) {
          applyStrokeAt(nx, ny);
        }
      } else {
        st.isPointerDown = true;
        setHoldingState(true);
        applyStrokeAt(nx, ny);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const st = stateRef.current;
      if (st.done || st.isPaused) return;
      const pt = getCanvasCoords(canvas, e.clientX, e.clientY);
      const nx = clamp(pt.x / width, 0.05, 0.95);
      const ny = clamp(pt.y / height, 0.05, 0.95);
      st.cursorX = nx;
      st.cursorY = ny;
      if (st.isPointerDown || st.toggleActive) {
        applyStrokeAt(nx, ny);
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
        const dir = st.inputAdapter.getDirection();
        if (dir.dx !== 0 || dir.dy !== 0) {
          st.cursorX = clamp(st.cursorX + dir.dx * 0.45 * dt, 0.08, 0.92);
          st.cursorY = clamp(st.cursorY + dir.dy * 0.45 * dt, 0.08, 0.92);
        }

        const rot = st.inputAdapter.consumeRotate();
        if (rot !== 0) {
          applyStrokeAt(st.cursorX, st.cursorY, true);
        } else if (st.inputAdapter.isActionActive()) {
          applyStrokeAt(st.cursorX, st.cursorY);
        }

        st.pool.update(dt);

        if (now - st.lastUiAt > 90) {
          st.lastUiAt = now;
          const ratio = computeLensClearRatio(st.cells);
          const pct = Math.min(100, Math.round((ratio / instance.targetClearRatio) * 100));
          setClearPct(pct);
          const remainingFungus = st.cells.filter((c) => c.insideLens && c.isFungus && c.dirt > 0.14).length;
          setFungusLeft(remainingFungus);
          st.onProgress(
            ratio / instance.targetClearRatio,
            remainingFungus > 0
              ? `Kejernihan ${pct}% · ${remainingFungus} bercak jamur membandel`
              : `Kejernihan lensa ${pct}%`,
            pct >= 75 ? 'good' : 'normal'
          );
        }
      }

      // Render kanvas optik hi-bit
      ctx.fillStyle = '#090D18';
      ctx.fillRect(0, 0, width, height);

      // Alas bengkel mikro
      ctx.strokeStyle = 'rgba(78, 240, 208, 0.08)';
      ctx.lineWidth = 1;
      for (let gx = 20; gx < width; gx += 28) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }

      const cx = width * 0.5;
      const cy = height * 0.5;
      const lensR = Math.min(width, height) * 0.43;

      // Bingkai lensa kuningan gelap
      if (instance.variant === 'OPTIC_PRISM') {
        const lx = width * 0.43;
        const ly = height * 0.56;
        const px = width * 0.78;
        const py = height * 0.24;
        ctx.fillStyle = '#18243A';
        ctx.beginPath();
        ctx.arc(lx, ly, width * 0.36 + 10, 0, Math.PI * 2);
        ctx.arc(px, py, width * 0.17 + 8, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#C98A3A';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(lx, ly, width * 0.36, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(px, py, width * 0.17, 0, Math.PI * 2);
        ctx.stroke();
      } else {
        ctx.fillStyle = '#151E33';
        ctx.beginPath();
        ctx.arc(cx, cy, lensR + 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#C98A3A';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.arc(cx, cy, lensR + 2, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Pantulan cahaya biru optik di balik kaca
      const clearNow = computeLensClearRatio(st.cells);
      const glowAlpha = 0.14 + clearNow * 0.34;
      const grad = ctx.createRadialGradient(
        cx - 24,
        cy - 20,
        12,
        cx,
        cy,
        lensR
      );
      grad.addColorStop(0, `rgba(126, 249, 255, ${glowAlpha.toFixed(2)})`);
      grad.addColorStop(0.65, `rgba(42, 128, 165, ${(glowAlpha * 0.6).toFixed(2)})`);
      grad.addColorStop(1, 'rgba(13, 24, 42, 0.92)');

      ctx.fillStyle = grad;
      if (instance.variant === 'OPTIC_PRISM') {
        ctx.beginPath();
        ctx.arc(width * 0.43, height * 0.56, width * 0.36, 0, Math.PI * 2);
        ctx.arc(width * 0.78, height * 0.24, width * 0.17, 0, Math.PI * 2);
        ctx.fill();
      } else {
        ctx.beginPath();
        ctx.arc(cx, cy, lensR, 0, Math.PI * 2);
        ctx.fill();
      }

      // Bercak debu, minyak, dan jamur pada tiap sel
      const cellW = width / instance.gridSize;
      const cellH = height / instance.gridSize;
      for (const cell of st.cells) {
        if (!cell.insideLens || cell.dirt <= 0.14) continue;
        const px = cell.normX * width;
        const py = cell.normY * height;
        const ratio = clamp(cell.dirt / Math.max(0.5, cell.initialDirt), 0, 1);

        if (cell.isFungus) {
          ctx.fillStyle = `rgba(155, 224, 114, ${(0.25 + ratio * 0.55).toFixed(2)})`;
          ctx.beginPath();
          ctx.arc(px, py, Math.max(8, cellW * 0.38 * ratio), 0, Math.PI * 2);
          ctx.fill();
          // Pola silang/bintik ramah buta warna
          ctx.strokeStyle = 'rgba(255, 248, 200, 0.75)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(px - 4, py);
          ctx.lineTo(px + 4, py);
          ctx.moveTo(px, py - 4);
          ctx.lineTo(px, py + 4);
          ctx.stroke();
        } else {
          ctx.fillStyle = `rgba(218, 210, 192, ${(0.18 + ratio * 0.52).toFixed(2)})`;
          ctx.beginPath();
          ctx.ellipse(
            px,
            py,
            Math.max(7, cellW * 0.44),
            Math.max(6, cellH * 0.4),
            cell.id * 0.4,
            0,
            Math.PI * 2
          );
          ctx.fill();
        }
      }

      // Assist indicator untuk sel sisa terbesar
      if (st.assistMode) {
        const dirtiest = st.cells
          .filter((c) => c.insideLens && c.dirt > 0.14)
          .sort((a, b) => b.dirt - a.dirt)[0];
        if (dirtiest) {
          ctx.strokeStyle = '#F5A623';
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.arc(dirtiest.normX * width, dirtiest.normY * height, 14, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }

      // Kursor lap mikrofiber
      const curPx = st.cursorX * width;
      const curPy = st.cursorY * height;
      const curRadius =
        instance.wipeRadiusNorm *
        st.brushPerkBonus *
        (st.assistMode ? 1.25 : 1) *
        Math.min(width, height);
      ctx.strokeStyle =
        st.isPointerDown || st.toggleActive || st.inputAdapter.isActionActive()
          ? '#4EF0D0'
          : '#EAE4D3';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(curPx, curPy, Math.min(48, Math.max(18, curRadius * 0.45)), 0, Math.PI * 2);
      ctx.stroke();
      ctx.fillStyle = 'rgba(78, 240, 208, 0.16)';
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
        <span className="px-2.5 py-1 rounded bg-[#142334] border border-[#4EF0D0]/60 text-[#4EF0D0]">
          Kejernihan Lensa: {clearPct}% {fungusLeft > 0 ? `· Jamur: ${fungusLeft}` : ''}
        </span>
        <span className="text-[#EAE4D3]/75">
          {holdingState ? 'Lap aktif · geser melingkar' : 'Tahan klik / Spasi / Q-E untuk menyeka'}
        </span>
      </div>

      <canvas
        ref={canvasRef}
        width={480}
        height={260}
        className="w-full rounded-lg border border-[#EAE4D3]/25 cursor-none select-none"
      />
    </div>
  );
}

export const LensWipeMiniGameDef: MiniGameDefinition<
  LensWipeInstance,
  LensWipeRawInput
> = {
  id: 'LENS_WIPE',
  displayName: 'Pembersihan Lensa',
  shortHint: 'Seka kaca optik dan bercak jamur secara memutar hingga lensa jernih.',
  requiredTool: 'BRUSH',
  needsDiagnosisFirst: true,
  difficultyRange: [1, 3],
  variants: [
    { id: 'CLASSIC', label: 'Lensa Tunggal', minDifficulty: 1, description: 'Bersihkan debu dan sidik jari di kaca optik.' },
    { id: 'FUNGUS_SPOT', label: 'Jamur Optik', minDifficulty: 2, description: 'Seka koloni jamur hijau tipis (+) yang membandel.' },
    { id: 'OPTIC_PRISM', label: 'Prisma & Cermin', minDifficulty: 2, description: 'Dua bidang kaca optik utama dan jendela bidik.' },
  ],
  assistOptions: ['Memperlebar radius lap & menandai bercak tersisa paling tebal'],
  tutorialSteps: [
    'Tahan klik atau tekan Spasi sambil menggerakkan lap mikrofiber di atas lensa.',
    'Tekan Q atau E untuk sapuan memutar lebar saat membersihkan bercak jamur bertanda (+).',
    'Kejernihan akan penuh otomatis setelah kotoran utama terangkat bersih.',
  ],
  captionAriaText: 'Mini-game Pembersihan Lensa: gosok permukaan optik hingga jernih.',
  requiredTools: ['BRUSH'],
  estimatedSeconds: 20,
  minDayUnlock: 3,
  canUseInPractice: true,
  canSkip: true,
  generate: generateLensWipeInstance,
  computeAccuracy: computeLensWipeAccuracy,
  Component: LensWipeCanvas,
};
