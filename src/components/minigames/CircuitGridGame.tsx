import { useEffect, useMemo, useRef, useState } from 'react';
import { Cable, RotateCcw, X } from 'lucide-react';
import {
  calculateRoutingScore,
  generateRoutingLevel,
  GridPoint,
  isAdjacent,
  samePoint,
} from '../../engine/CircuitRoutingEngine';
import { SoundEngine } from '../../engine/SoundEngine';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { RepairModule } from '../../types/game';
import { ContextualHintBanner } from '../hud/ContextualHintBanner';

interface CircuitGridGameProps {
  module: RepairModule;
  orderSeedOffset: number;
  onClose: () => void;
}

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

export function CircuitGridGame({
  module,
  orderSeedOffset,
  onClose,
}: CircuitGridGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const seed = useGameStore((s) => s.seed);
  const copperWire = useGameStore((s) => s.inventory.copperWire);
  const scrapPart = useGameStore((s) => s.inventory.scrapPart);
  const snapRouting = useGameStore((s) => s.settings.snapRouting);
  const colorMode = useGameStore((s) => s.settings.colorMode);
  const perks = useGameStore((s) => s.perks);
  const showObstacleHints = (perks.mata_elang ?? 0) >= 2;
  const completeCircuitRouteModule = useGameStore(
    (s) => s.completeCircuitRouteModule
  );

  const level = useMemo(() => {
    const modHash = module.id
      .split('')
      .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    return generateRoutingLevel(seed + orderSeedOffset + modHash, module.difficulty);
  }, [seed, orderSeedOffset, module.id, module.difficulty]);

  const [paths, setPaths] = useState<GridPoint[][]>(() =>
    level.pairs.map(() => [])
  );
  const [statusText, setStatusText] = useState<string>(
    ID_STRINGS.minigames.routing.instruction
  );
  const [statusTone, setStatusTone] = useState<'normal' | 'good' | 'bad'>('normal');
  const [done, setDone] = useState(false);

  const stateRef = useRef({
    paths: level.pairs.map(() => [] as GridPoint[]),
    activePairId: null as number | null,
    done: false,
    copperWire,
    scrapPart,
    snapRouting,
    colorMode,
    pulsePhase: 0,
    completeCircuitRouteModule,
    onClose,
  });

  stateRef.current.copperWire = copperWire;
  stateRef.current.scrapPart = scrapPart;
  stateRef.current.snapRouting = snapRouting;
  stateRef.current.colorMode = colorMode;
  stateRef.current.completeCircuitRouteModule = completeCircuitRouteModule;
  stateRef.current.onClose = onClose;

  const totalUsedCells = paths.reduce(
    (sum, p) => sum + Math.max(0, p.length - 1),
    0
  );

  const handleResetAll = () => {
    if (stateRef.current.done) return;
    SoundEngine.playSwitchClick();
    const empty = level.pairs.map(() => []);
    stateRef.current.paths = empty;
    stateRef.current.activePairId = null;
    setPaths(empty);
    setStatusTone('normal');
    setStatusText(ID_STRINGS.minigames.routing.instruction);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const canvasSize = 420;
    const pad = 24;
    const boardPx = canvasSize - pad * 2;
    const cellPx = boardPx / level.gridSize;

    const obstacleSet = new Set(level.obstacles.map((o) => `${o.r},${o.c}`));

    const getCellFromPointer = (clientX: number, clientY: number): GridPoint | null => {
      const rect = canvas.getBoundingClientRect();
      const x = ((clientX - rect.left) / rect.width) * canvasSize;
      const y = ((clientY - rect.top) / rect.height) * canvasSize;
      const c = Math.floor((x - pad) / cellPx);
      const r = Math.floor((y - pad) / cellPx);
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

    const checkAllCompleted = () => {
      const st = stateRef.current;
      const allConnected = level.pairs.every((pair) =>
        isPairComplete(pair.id, st.paths[pair.id])
      );
      if (!allConnected) return;

      const playerLen = st.paths.reduce(
        (sum, p) => sum + Math.max(0, p.length - 1),
        0
      );

      if (st.copperWire <= 0 && st.scrapPart <= 0) {
        SoundEngine.playErrorBuzz();
        setStatusTone('bad');
        setStatusText(ID_STRINGS.minigames.routing.noWire);
        return;
      }

      const useScrapFallback = st.copperWire < playerLen && st.scrapPart > 0;
      const score = calculateRoutingScore(level.optimalTotalLength, playerLen);
      st.done = true;
      setDone(true);
      setStatusTone('good');
      setStatusText(
        `${ID_STRINGS.minigames.routing.success} (${score}% · ${playerLen} petak)`
      );
      stateRef.current.completeCircuitRouteModule(
        module.id,
        score,
        playerLen,
        useScrapFallback
      );
      window.setTimeout(() => stateRef.current.onClose(), 550);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button === 2) return;
      SoundEngine.unlock();
      if (stateRef.current.done) return;
      const cell = getCellFromPointer(e.clientX, e.clientY);
      if (!cell) return;

      // Cek apakah klik pada endpoint A/B
      for (const pair of level.pairs) {
        if (samePoint(cell, pair.start) || samePoint(cell, pair.end)) {
          SoundEngine.playSwitchClick();
          const next = stateRef.current.paths.map((p, idx) =>
            idx === pair.id ? [cell] : p
          );
          stateRef.current.paths = next;
          stateRef.current.activePairId = pair.id;
          setPaths([...next]);
          return;
        }
      }

      // Cek apakah klik pada ujung jalur yang sedang digambar
      for (const pair of level.pairs) {
        const p = stateRef.current.paths[pair.id];
        if (p.length > 0 && samePoint(cell, p[p.length - 1])) {
          stateRef.current.activePairId = pair.id;
          return;
        }
      }

      // Snap Routing (aksesibilitas): klik sel lurus sejajar untuk menyambung otomatis langkah demi langkah
      if (stateRef.current.snapRouting && stateRef.current.activePairId !== null) {
        const pairId = stateRef.current.activePairId;
        const curPath = stateRef.current.paths[pairId];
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
              const next = stateRef.current.paths.map((p, idx) =>
                idx === pairId ? stepped : p
              );
              stateRef.current.paths = next;
              setPaths([...next]);
              if (isPairComplete(pairId, stepped)) {
                stateRef.current.activePairId = null;
                checkAllCompleted();
              }
            }
          }
        }
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const st = stateRef.current;
      if (st.done || st.activePairId === null) return;
      if ((e.buttons & 1) === 0 && e.pointerType === 'mouse') return;

      const cell = getCellFromPointer(e.clientX, e.clientY);
      if (!cell) return;

      const pairId = st.activePairId;
      const currentPath = st.paths[pairId];
      if (currentPath.length === 0) return;

      const head = currentPath[currentPath.length - 1];
      if (samePoint(cell, head)) return;

      // Backtrack bila menyeret mundur ke sel sebelumnya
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

      // Jika sudah tersambung penuh pada pair ini, berhenti memperpanjang
      if (isPairComplete(pairId, currentPath)) return;

      if (!isAdjacent(head, cell)) return;
      if (obstacleSet.has(`${cell.r},${cell.c}`)) return;
      if (isCellOccupiedByOtherPair(cell, pairId)) return;
      if (currentPath.some((p) => samePoint(p, cell))) return;

      SoundEngine.playScrewClick();
      const extended = [...currentPath, cell];
      const next = st.paths.map((p, idx) => (idx === pairId ? extended : p));
      st.paths = next;
      setPaths([...next]);

      if (isPairComplete(pairId, extended)) {
        st.activePairId = null;
        checkAllCompleted();
      }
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
      const dt = document.hidden ? 0 : Math.min(Math.max(0, (now - lastTime) / 1000), 0.05);
      lastTime = now;
      const st = stateRef.current;
      st.pulsePhase += dt * 4;

      // Latar PCB
      ctx.fillStyle = '#1E5631';
      ctx.fillRect(0, 0, canvasSize, canvasSize);

      // Sel grid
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

      // Rintangan hangus & lubang baut
      for (const obs of level.obstacles) {
        const cx = pad + (obs.c + 0.5) * cellPx;
        const cy = pad + (obs.r + 0.5) * cellPx;
        if (showObstacleHints) {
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

      // Jalur kabel tembaga berkilau + pola berbeda per pasangan (ramah buta warna)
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

          // Outline gelap jalur tembaga
          ctx.strokeStyle = '#0B0F1A';
          ctx.lineWidth = Math.max(10, cellPx * 0.28);
          ctx.stroke();

          // Inti tembaga / warna pasangan
          ctx.strokeStyle = pairColor;
          ctx.lineWidth = Math.max(6, cellPx * 0.2);
          ctx.stroke();

          // Kilau & pola garis unik per pair
          ctx.strokeStyle = '#FFFDF5';
          ctx.lineWidth = 2;
          ctx.setLineDash(dashPatterns[pair.id % dashPatterns.length]);
          ctx.stroke();
          ctx.restore();
        }
      }

      // Titik A dan B per pasangan (warna + simbol unik)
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
  }, [level, module.id]);

  const statusColor =
    statusTone === 'good'
      ? 'text-[#4EF0D0]'
      : statusTone === 'bad'
        ? 'text-[#E05A47]'
        : 'text-[#EAE4D3]/85';

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-xl border-2 border-[#F5A623] bg-[#0F1423] p-5 shadow-2xl animate-pop-in space-y-3">
        <div className="flex items-center justify-between border-b border-[#EAE4D3]/15 pb-2.5">
          <div>
            <div className="text-xs font-mono text-[#4EF0D0] flex items-center gap-1.5">
              <Cable className="w-3.5 h-3.5" />
              {ID_STRINGS.minigames.routing.title} ({level.gridSize}×{level.gridSize})
            </div>
            <h3 className="text-base font-bold text-[#F5A623]">{module.label}</h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={done}
            className="p-1 rounded hover:bg-[#EAE4D3]/10 text-[#EAE4D3]"
            aria-label={ID_STRINGS.minigames.routing.cancel}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className={`text-xs font-mono min-h-[20px] ${statusColor}`}>{statusText}</p>
        <ContextualHintBanner hintId="circuit_routing" />

        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <div className="flex items-center gap-3">
            <span className="px-2 py-1 rounded bg-[#1A3B3A] border border-[#4EF0D0]/40">
              {ID_STRINGS.minigames.routing.optimalLabel}: {level.optimalTotalLength} petak
            </span>
            <span className="px-2 py-1 rounded bg-[#1A3B3A] border border-[#F5A623]/40">
              {ID_STRINGS.minigames.routing.lengthLabel}: {totalUsedCells} petak
            </span>
            <span
              className={`px-2 py-1 rounded border ${
                copperWire > 0
                  ? 'bg-[#1E5631]/60 border-[#4EF0D0]/40 text-[#4EF0D0]'
                  : 'bg-[#E05A47]/20 border-[#E05A47] text-[#E05A47]'
              }`}
            >
              {ID_STRINGS.minigames.routing.wireStockLabel}: {copperWire} petak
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
            width={420}
            height={420}
            className="w-full max-w-[380px] aspect-square rounded-lg border border-[#EAE4D3]/25 cursor-crosshair select-none"
          />
        </div>

        <div className="flex justify-between items-center text-[11px] font-mono text-[#EAE4D3]/65">
          <span>
            Simbol: {level.pairs.map((p) => p.label).join(' · ')}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 rounded border border-[#EAE4D3]/25 hover:border-[#F5A623] text-[#EAE4D3]"
          >
            {ID_STRINGS.minigames.routing.cancel}
          </button>
        </div>
      </div>
    </div>
  );
}
