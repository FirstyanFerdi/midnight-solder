import { RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import {
  GridPoint,
  calculateRoutingScore,
  isAdjacent,
  samePoint,
} from '../../engine/CircuitRoutingEngine';
import {
  CircuitRouteInstance,
  computeCircuitRouteAccuracy,
  generateCircuitRouteInstance,
} from '../../engine/games/ClassicMiniGamesEngine';
import { SoundEngine } from '../../engine/SoundEngine';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { MiniGameResult, RepairModule } from '../../types/game';
import { clamp } from '../../utils/math';
import { getCanvasCoords } from './core/InputAdapter';
import { MiniGameShell } from './core/MiniGameShell';
import type { MiniGameDefinition, MiniGameRenderProps } from './core/types';

function drawSymbol(
  ctx: CanvasRenderingContext2D,
  symbol: 'circle' | 'triangle' | 'square',
  cx: number,
  cy: number,
  r: number,
  fill: string
) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  if (symbol === 'circle') {
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
  } else if (symbol === 'square') {
    ctx.rect(cx - r, cy - r, r * 2, r * 2);
  } else {
    ctx.moveTo(cx, cy - r - 1);
    ctx.lineTo(cx + r + 1, cy + r);
    ctx.lineTo(cx - r - 1, cy + r);
    ctx.closePath();
  }
  ctx.fill();
}

function CircuitGridCanvas({
  module,
  instance,
  assistMode,
  snapRouting,
  colorMode,
  isPaused,
  isPractice,
  inputAdapter,
  onProgress,
  onCaption,
  onComplete,
}: MiniGameRenderProps<CircuitRouteInstance>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const copperWire = useGameStore((s) => s.inventory.copperWire);
  const scrapPart = useGameStore((s) => s.inventory.scrapPart);
  const perks = useGameStore((s) => s.perks);
  const showObstacleHints = (perks.mata_elang ?? 0) >= 2 || assistMode;
  const completeCircuitRouteModule = useGameStore(
    (s) => s.completeCircuitRouteModule
  );

  const level = instance.level;
  const [paths, setPaths] = useState<GridPoint[][]>(() =>
    level.pairs.map(() => [])
  );
  const [done, setDone] = useState(false);

  const stateRef = useRef({
    paths: level.pairs.map(() => [] as GridPoint[]),
    activePairId: null as number | null,
    cursor: { ...(level.pairs[0]?.start ?? { r: 0, c: 0 }) } as GridPoint,
    focusPairIdx: 0,
    done: false,
    startedAtMs: Date.now(),
    attempts: 0,
    mistakes: 0,
    copperWire: isPractice ? Math.max(25, copperWire) : copperWire,
    scrapPart: isPractice ? Math.max(5, scrapPart) : scrapPart,
    snapRouting,
    assistMode,
    colorMode,
    isPaused,
    showObstacleHints,
    pulsePhase: 0,
    wasKeyAction: false,
    inputAdapter,
    completeCircuitRouteModule,
    onProgress,
    onCaption,
    onComplete,
  });

  stateRef.current.copperWire = isPractice ? Math.max(25, copperWire) : copperWire;
  stateRef.current.scrapPart = isPractice ? Math.max(5, scrapPart) : scrapPart;
  stateRef.current.snapRouting = snapRouting || assistMode;
  stateRef.current.assistMode = assistMode;
  stateRef.current.colorMode = colorMode;
  stateRef.current.isPaused = isPaused;
  stateRef.current.showObstacleHints = showObstacleHints;
  stateRef.current.inputAdapter = inputAdapter;
  stateRef.current.completeCircuitRouteModule = completeCircuitRouteModule;
  stateRef.current.onProgress = onProgress;
  stateRef.current.onCaption = onCaption;
  stateRef.current.onComplete = onComplete;

  const totalUsedCells = paths.reduce(
    (sum, p) => sum + Math.max(0, p.length - 1),
    0
  );

  const handleResetAll = () => {
    if (stateRef.current.done || stateRef.current.isPaused) return;
    SoundEngine.playSwitchClick();
    const empty = level.pairs.map(() => []);
    stateRef.current.paths = empty;
    stateRef.current.activePairId = null;
    setPaths(empty);
    onProgress(0, ID_STRINGS.minigames.routing.instruction, 'normal');
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const canvasSize = canvas.width;
    const pad = 24;
    const boardPx = canvasSize - pad * 2;
    const cellPx = boardPx / level.gridSize;

    const obstacleSet = new Set(level.obstacles.map((o) => `${o.r},${o.c}`));

    const getCellFromPointer = (clientX: number, clientY: number): GridPoint | null => {
      const coords = getCanvasCoords(canvas, clientX, clientY);
      const c = Math.floor((coords.x - pad) / cellPx);
      const r = Math.floor((coords.y - pad) / cellPx);
      if (r < 0 || r >= level.gridSize || c < 0 || c >= level.gridSize) return null;
      return { r, c };
    };

    const isCellOccupiedByOtherPair = (pt: GridPoint, pairId: number): boolean => {
      for (const pair of level.pairs) {
        if (pair.id === pairId) continue;
        if (samePoint(pt, pair.start) || samePoint(pt, pair.end)) return true;
        const otherPath = stateRef.current.paths[pair.id];
        if (otherPath.some((p) => samePoint(p, pt))) return true;
      }
      return false;
    };

    const isPairComplete = (pairId: number, path: GridPoint[]): boolean => {
      if (path.length < 2) return false;
      const pair = level.pairs[pairId];
      const first = path[0];
      const last = path[path.length - 1];
      return (
        (samePoint(first, pair.start) && samePoint(last, pair.end)) ||
        (samePoint(first, pair.end) && samePoint(last, pair.start))
      );
    };

    const updateProgressBar = () => {
      const st = stateRef.current;
      const connectedCount = level.pairs.filter((pair) =>
        isPairComplete(pair.id, st.paths[pair.id])
      ).length;
      st.onProgress(connectedCount / Math.max(1, level.pairs.length));
    };

    const checkAllCompleted = () => {
      const st = stateRef.current;
      const allConnected = level.pairs.every((pair) =>
        isPairComplete(pair.id, st.paths[pair.id])
      );
      if (!allConnected) {
        updateProgressBar();
        return;
      }

      const playerLen = st.paths.reduce(
        (sum, p) => sum + Math.max(0, p.length - 1),
        0
      );

      if (st.copperWire <= 0 && st.scrapPart <= 0) {
        SoundEngine.playErrorBuzz();
        st.onProgress(0.85, ID_STRINGS.minigames.routing.noWire, 'bad');
        return;
      }

      const useScrapFallback = st.copperWire < playerLen && st.scrapPart > 0;
      const score = computeCircuitRouteAccuracy({
        optimalLength: level.optimalTotalLength,
        playerLength: playerLen,
      });
      st.done = true;
      setDone(true);
      st.onCaption(`Semua jalur tembaga tersambung (${score}%)`);
      st.onProgress(
        1,
        `${ID_STRINGS.minigames.routing.success} (${score}% · ${playerLen} petak)`,
        'good'
      );

      const result: MiniGameResult = {
        accuracy: score,
        durationMs: Date.now() - st.startedAtMs,
        attempts: st.attempts,
        mistakes: st.mistakes,
        usedAssist: st.assistMode,
        skipped: false,
        flawless: score >= 95 && st.mistakes === 0,
      };
      st.onComplete(result, () => {
        if (!isPractice) {
          st.completeCircuitRouteModule(
            module.id,
            score,
            playerLen,
            useScrapFallback
          );
        }
      });
    };

    const stepIntoCell = (cell: GridPoint) => {
      const st = stateRef.current;
      if (st.done || st.activePairId === null) return;
      const pairId = st.activePairId;
      const currentPath = st.paths[pairId];
      if (currentPath.length === 0) return;

      const head = currentPath[currentPath.length - 1];
      if (samePoint(cell, head)) return;

      if (
        currentPath.length >= 2 &&
        samePoint(cell, currentPath[currentPath.length - 2])
      ) {
        const trimmed = currentPath.slice(0, -1);
        const next = st.paths.map((p, idx) => (idx === pairId ? trimmed : p));
        st.paths = next;
        setPaths([...next]);
        return;
      }

      if (isPairComplete(pairId, currentPath)) return;
      if (!isAdjacent(head, cell)) return;
      if (obstacleSet.has(`${cell.r},${cell.c}`)) {
        st.mistakes += 1;
        return;
      }
      if (isCellOccupiedByOtherPair(cell, pairId)) return;
      if (currentPath.some((p) => samePoint(p, cell))) return;

      SoundEngine.playScrewClick();
      st.attempts += 1;
      const extended = [...currentPath, cell];
      const next = st.paths.map((p, idx) => (idx === pairId ? extended : p));
      st.paths = next;
      setPaths([...next]);

      if (isPairComplete(pairId, extended)) {
        st.activePairId = null;
        st.onCaption(`Pasangan jalur ${level.pairs[pairId]?.label} tersambung`);
        checkAllCompleted();
      } else {
        updateProgressBar();
      }
    };

    const activateCell = (cell: GridPoint) => {
      const st = stateRef.current;
      if (st.done || st.isPaused) return;
      st.cursor = { ...cell };

      for (const pair of level.pairs) {
        if (samePoint(cell, pair.start) || samePoint(cell, pair.end)) {
          SoundEngine.playSwitchClick();
          const next = st.paths.map((p, idx) =>
            idx === pair.id ? [cell] : p
          );
          st.paths = next;
          st.activePairId = pair.id;
          setPaths([...next]);
          updateProgressBar();
          return;
        }
      }

      for (const pair of level.pairs) {
        const p = st.paths[pair.id];
        if (p.length > 0 && samePoint(cell, p[p.length - 1])) {
          st.activePairId = pair.id;
          return;
        }
      }

      if (st.snapRouting && st.activePairId !== null) {
        const pairId = st.activePairId;
        const curPath = st.paths[pairId];
        if (curPath.length > 0 && !isPairComplete(pairId, curPath)) {
          const head = curPath[curPath.length - 1];
          const dr = cell.r === head.r ? 0 : cell.r > head.r ? 1 : -1;
          const dc = cell.c === head.c ? 0 : cell.c > head.c ? 1 : -1;
          if ((dr === 0) !== (dc === 0)) {
            const stepped = [...curPath];
            let r = head.r;
            let c = head.c;
            while (r !== cell.r || c !== cell.c) {
              r += dr;
              c += dc;
              const nextPt = { r, c };
              if (
                obstacleSet.has(`${r},${c}`) ||
                isCellOccupiedByOtherPair(nextPt, pairId) ||
                stepped.some((p) => samePoint(p, nextPt))
              ) {
                break;
              }
              stepped.push(nextPt);
              if (isPairComplete(pairId, stepped)) break;
            }
            if (stepped.length > curPath.length) {
              SoundEngine.playScrewClick();
              st.attempts += 1;
              const next = st.paths.map((p, idx) =>
                idx === pairId ? stepped : p
              );
              st.paths = next;
              setPaths([...next]);
              if (isPairComplete(pairId, stepped)) {
                st.activePairId = null;
                checkAllCompleted();
              } else {
                updateProgressBar();
              }
            }
          }
        }
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button === 2) return;
      SoundEngine.unlock();
      const cell = getCellFromPointer(e.clientX, e.clientY);
      if (!cell) return;
      activateCell(cell);
    };

    const onPointerMove = (e: PointerEvent) => {
      const st = stateRef.current;
      if (st.done || st.isPaused || st.activePairId === null) return;
      if ((e.buttons & 1) === 0 && e.pointerType === 'mouse') return;
      const cell = getCellFromPointer(e.clientX, e.clientY);
      if (!cell) return;
      st.cursor = { ...cell };
      stepIntoCell(cell);
    };

    const onPointerUp = () => {
      stateRef.current.activePairId = null;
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
      st.pulsePhase += dt * 4;

      // InputAdapter keyboard grid navigation & wire drawing
      if (!paused && !st.done) {
        const rot = st.inputAdapter.consumeRotate();
        if (rot !== 0 && level.pairs.length > 0) {
          st.focusPairIdx =
            (st.focusPairIdx + rot + level.pairs.length) % level.pairs.length;
          const pair = level.pairs[st.focusPairIdx];
          st.cursor = { ...pair.start };
          st.activePairId = null;
        }
        const step = st.inputAdapter.consumeStep();
        if (step.dx !== 0 || step.dy !== 0) {
          const nextCursor = {
            r: clamp(st.cursor.r + step.dy, 0, level.gridSize - 1),
            c: clamp(st.cursor.c + step.dx, 0, level.gridSize - 1),
          };
          st.cursor = nextCursor;
          if (st.activePairId !== null) {
            stepIntoCell(nextCursor);
          }
        }
        const keyDown = st.inputAdapter.isActionActive();
        if (keyDown && !st.wasKeyAction) {
          if (st.activePairId !== null) {
            st.activePairId = null;
          } else {
            activateCell(st.cursor);
          }
        }
        st.wasKeyAction = keyDown;
      }

      ctx.fillStyle = '#1E5631';
      ctx.fillRect(0, 0, canvasSize, canvasSize);

      for (let r = 0; r < level.gridSize; r++) {
        for (let c = 0; c < level.gridSize; c++) {
          const x = pad + c * cellPx;
          const y = pad + r * cellPx;
          ctx.fillStyle = '#133A22';
          ctx.fillRect(x + 2, y + 2, cellPx - 4, cellPx - 4);
          ctx.strokeStyle = 'rgba(78, 240, 208, 0.16)';
          ctx.lineWidth = 1;
          ctx.strokeRect(x + 2, y + 2, cellPx - 4, cellPx - 4);
        }
      }

      // Petunjuk solusi samar jika Assist aktif
      if (st.assistMode && level.guaranteedSolution.length > 0) {
        ctx.save();
        ctx.strokeStyle = 'rgba(78, 240, 208, 0.25)';
        ctx.lineWidth = 3;
        ctx.setLineDash([4, 4]);
        for (const solPath of level.guaranteedSolution) {
          if (solPath.length < 2) continue;
          ctx.beginPath();
          solPath.forEach((pt, idx) => {
            const px = pad + (pt.c + 0.5) * cellPx;
            const py = pad + (pt.r + 0.5) * cellPx;
            if (idx === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });
          ctx.stroke();
        }
        ctx.restore();
      }

      for (const obs of level.obstacles) {
        const cx = pad + (obs.c + 0.5) * cellPx;
        const cy = pad + (obs.r + 0.5) * cellPx;
        if (st.showObstacleHints) {
          ctx.save();
          ctx.setLineDash([4, 3]);
          ctx.strokeStyle = 'rgba(78, 240, 208, 0.55)';
          ctx.lineWidth = 1.5;
          ctx.strokeRect(
            pad + obs.c * cellPx + 2,
            pad + obs.r * cellPx + 2,
            cellPx - 4,
            cellPx - 4
          );
          ctx.restore();
        }
        if (obs.kind === 'SCORCHED') {
          ctx.fillStyle = '#2A1815';
          ctx.fillRect(
            pad + obs.c * cellPx + 4,
            pad + obs.r * cellPx + 4,
            cellPx - 8,
            cellPx - 8
          );
          ctx.strokeStyle = '#E05A47';
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(cx - 10, cy - 10);
          ctx.lineTo(cx + 10, cy + 10);
          ctx.moveTo(cx + 10, cy - 10);
          ctx.lineTo(cx - 10, cy + 10);
          ctx.stroke();
        } else {
          ctx.fillStyle = '#0F1423';
          ctx.beginPath();
          ctx.arc(cx, cy, cellPx * 0.28, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = '#C5D0D8';
          ctx.lineWidth = 3;
          ctx.stroke();
        }
      }

      const getPairColor = (pairId: number, defaultColor: string): string => {
        if (st.colorMode === 'PROTAN_DEUTAN') {
          return ['#38BDF8', '#F5A623', '#EAE4D3'][pairId % 3] ?? defaultColor;
        }
        if (st.colorMode === 'TRITAN') {
          return ['#34D399', '#FB7185', '#EAE4D3'][pairId % 3] ?? defaultColor;
        }
        return defaultColor;
      };

      const dashPatterns: number[][] = [[], [6, 4], [2, 4]];
      for (const pair of level.pairs) {
        const pairColor = getPairColor(pair.id, pair.colorHex);
        const path = st.paths[pair.id];
        if (path.length >= 2) {
          ctx.save();
          ctx.lineCap = 'round';
          ctx.lineJoin = 'round';
          ctx.beginPath();
          path.forEach((pt, idx) => {
            const px = pad + (pt.c + 0.5) * cellPx;
            const py = pad + (pt.r + 0.5) * cellPx;
            if (idx === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          });

          ctx.strokeStyle = '#0B0F1A';
          ctx.lineWidth = Math.max(10, cellPx * 0.28);
          ctx.stroke();

          ctx.strokeStyle = pairColor;
          ctx.lineWidth = Math.max(6, cellPx * 0.2);
          ctx.stroke();

          ctx.strokeStyle = '#FFFDF5';
          ctx.lineWidth = 2;
          ctx.setLineDash(dashPatterns[pair.id % dashPatterns.length]);
          ctx.stroke();
          ctx.restore();
        }
      }

      for (const pair of level.pairs) {
        const pairColor = getPairColor(pair.id, pair.colorHex);
        const connected = isPairComplete(pair.id, st.paths[pair.id]);
        for (const pt of [pair.start, pair.end]) {
          const cx = pad + (pt.c + 0.5) * cellPx;
          const cy = pad + (pt.r + 0.5) * cellPx;
          ctx.fillStyle = '#0F1423';
          ctx.beginPath();
          ctx.arc(cx, cy, cellPx * 0.34, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = pairColor;
          ctx.lineWidth = connected ? 3.5 : 2.2;
          ctx.stroke();

          drawSymbol(ctx, pair.symbol, cx, cy, cellPx * 0.16, pairColor);
        }
      }

      // Kursor keyboard terpadu
      if (!st.done) {
        const kx = pad + st.cursor.c * cellPx + 3;
        const ky = pad + st.cursor.r * cellPx + 3;
        ctx.strokeStyle = st.activePairId !== null ? '#4EF0D0' : '#FFE099';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(kx, ky, cellPx - 6, cellPx - 6);
      }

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
  }, [level, module.id, isPractice]);

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex flex-wrap items-center gap-2">
          <span className="px-2 py-1 rounded bg-[#1A3B3A] border border-[#4EF0D0]/40">
            {ID_STRINGS.minigames.routing.optimalLabel}: {level.optimalTotalLength} petak
          </span>
          <span className="px-2 py-1 rounded bg-[#1A3B3A] border border-[#F5A623]/40">
            {ID_STRINGS.minigames.routing.lengthLabel}: {totalUsedCells} petak
            {instance.variant === 'LIMITED_WIRE'
              ? ` (Batas hemat ${level.optimalTotalLength + instance.wireBudgetBuffer})`
              : ''}
          </span>
          <span
            className={`px-2 py-1 rounded border ${
              isPractice || copperWire > 0
                ? 'bg-[#1E5631]/60 border-[#4EF0D0]/40 text-[#4EF0D0]'
                : 'bg-[#E05A47]/20 border-[#E05A47] text-[#E05A47]'
            }`}
          >
            {ID_STRINGS.minigames.routing.wireStockLabel}: {isPractice ? '∞' : copperWire} petak
          </span>
        </div>

        <button
          type="button"
          disabled={done}
          onClick={handleResetAll}
          className="px-2.5 py-1 rounded border border-[#EAE4D3]/25 hover:border-[#F5A623] inline-flex items-center gap-1"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>{ID_STRINGS.minigames.routing.resetButton}</span>
        </button>
      </div>

      <div className="flex justify-center">
        <canvas
          ref={canvasRef}
          width={400}
          height={400}
          className="w-full max-w-[360px] aspect-square rounded-lg border border-[#EAE4D3]/25 cursor-crosshair select-none"
        />
      </div>

      <div className="flex flex-wrap justify-between items-center text-[11px] font-mono text-[#EAE4D3]/65">
        <span>Simbol: {level.pairs.map((p) => p.label).join(' · ')}</span>
        <span>Keyboard: Q/E pilih simpul · Spasi mulai tarik · Panah geser</span>
      </div>
    </div>
  );
}

export const CircuitRouteMiniGameDef: MiniGameDefinition<
  CircuitRouteInstance,
  { optimalLength: number; playerLength: number }
> = {
  id: 'CIRCUIT_ROUTE',
  displayName: ID_STRINGS.minigames.routing.title,
  shortHint: ID_STRINGS.minigames.routing.instruction,
  requiredTool: 'CABLE',
  needsDiagnosisFirst: true,
  difficultyRange: [1, 3],
  variants: [
    { id: 'CLASSIC', label: 'Klasik', minDifficulty: 1, description: 'Hubungkan semua pasangan titik tanpa bersilangan.' },
    { id: 'SHIFTING_OBSTACLE', label: 'Rintangan Bergeser', minDifficulty: 2, description: 'Perhatikan area hangus di papan PCB.' },
    { id: 'LIMITED_WIRE', label: 'Kabel Terbatas', minDifficulty: 3, description: 'Rute pendek sangat dianjurkan agar stok cukup.' },
  ],
  assistOptions: ['Aktifkan Snap Routing lurus', 'Tampilkan jalur referensi samar'],
  tutorialSteps: [
    'Tarik garis dari satu titik simbol ke pasangannya dengan huruf/simbol sama.',
    'Hindari titik hangus, lubang baut, dan jangan menyilang jalur lain.',
    'Gunakan Spasi + tombol Panah atau Q/E jika bermain penuh dengan keyboard.',
  ],
  captionAriaText: 'Mini-game Routing Jalur PCB: hubungkan pasangan titik sehemat mungkin.',
  requiredTools: ['CABLE'],
  estimatedSeconds: 26,
  minDayUnlock: 1,
  canUseInPractice: true,
  canSkip: true,
  generate: generateCircuitRouteInstance,
  computeAccuracy: computeCircuitRouteAccuracy,
  Component: CircuitGridCanvas,
};

export function CircuitGridGame({
  module,
  orderSeedOffset,
  onClose,
}: {
  module: RepairModule;
  orderSeedOffset: number;
  onClose: () => void;
}) {
  return (
    <MiniGameShell
      definition={CircuitRouteMiniGameDef}
      module={module}
      orderSeedOffset={orderSeedOffset}
      onClose={onClose}
    />
  );
}

export { calculateRoutingScore };
