import { useEffect, useRef, useState } from 'react';
import { ParticlePool } from '../../art/Particles';
import {
  DIR_E,
  DIR_N,
  DIR_S,
  DIR_W,
  FlowTilesInstance,
  computeFlowTilesAccuracy,
  evaluateFlowTilesNetwork,
  generateFlowTilesInstance,
  getTileEffectiveMask,
  minSymmetricSteps,
} from '../../engine/games/FlowTilesEngine';
import { SoundEngine } from '../../engine/SoundEngine';
import { MiniGameResult } from '../../types/game';
import { clamp } from '../../utils/math';
import { getCanvasCoords } from './core/InputAdapter';
import type { MiniGameDefinition, MiniGameRenderProps } from './core/types';

function FlowTilesCanvas({
  instance,
  assistMode,
  reduceMotion,
  colorMode,
  isPaused,
  inputAdapter,
  onProgress,
  onCaption,
  onComplete,
}: MiniGameRenderProps<FlowTilesInstance>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [moves, setMoves] = useState(0);

  const stateRef = useRef({
    rotations: instance.tiles.map((row) => row.map((t) => t.initialRot)),
    moves: 0,
    mistakes: 0,
    cursor: { r: 0, c: 0 },
    done: false,
    startedAtMs: Date.now(),
    wasKeyAction: false,
    pool: new ParticlePool(40),
    assistMode,
    reduceMotion,
    colorMode,
    isPaused,
    inputAdapter,
    onProgress,
    onCaption,
    onComplete,
  });

  stateRef.current.assistMode = assistMode;
  stateRef.current.reduceMotion = reduceMotion;
  stateRef.current.colorMode = colorMode;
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

    const size = canvas.width;
    const pad = 20;
    const boardPx = size - pad * 2;
    const cellPx = boardPx / instance.gridSize;

    const rotateCell = (r: number, c: number, delta: number) => {
      const st = stateRef.current;
      if (st.done || st.isPaused) return;
      const tile = instance.tiles[r][c];
      if (
        tile.locked ||
        tile.shape === 'EMPTY' ||
        tile.shape === 'SOURCE' ||
        tile.shape === 'SINK' ||
        tile.shape === 'SHORT_RED'
      ) {
        return;
      }

      st.rotations[r][c] = (st.rotations[r][c] + delta + 4) % 4;
      st.moves += 1;
      setMoves(st.moves);

      const cx = pad + (c + 0.5) * cellPx;
      const cy = pad + (r + 0.5) * cellPx;
      const net = evaluateFlowTilesNetwork(instance, st.rotations);
      SoundEngine.playSnapPart(net.sinksPowered * 2 + (st.moves % 5));
      st.pool.spawn('TIN_SPARKLE', cx, cy, 4, st.reduceMotion);

      if (net.shortedRed) {
        st.mistakes += 1;
        SoundEngine.playErrorBuzz();
        st.onCaption('Waspada! Alur arus menyentuh petak korslet merah');
        st.onProgress(
          0.25,
          'Awas! Arus masuk ke ubin korslet merah — putar menjauh.',
          'bad'
        );
        return;
      }

      st.onProgress(
        clamp(net.energizedKeys.size / Math.max(4, instance.gridSize * 2), 0.1, 0.95),
        `${net.sinksPowered}/${net.totalSinks} terminal keluaran menyala.`
      );

      if (net.isComplete) {
        st.done = true;
        const accuracy = computeFlowTilesAccuracy({
          moves: st.moves,
          minRotations: instance.minRotations,
        });
        SoundEngine.playSuccessTing();
        for (const sk of instance.sinks) {
          st.pool.spawn(
            'LED_FLASH',
            pad + (sk.c + 0.5) * cellPx,
            pad + (sk.r + 0.5) * cellPx,
            12,
            st.reduceMotion
          );
        }
        st.onCaption(`Aliran listrik tersambung utuh (${accuracy}%)`);
        st.onProgress(1, `Arus lancar menyala (${accuracy}%)!`, 'good');

        const result: MiniGameResult = {
          accuracy,
          durationMs: Date.now() - st.startedAtMs,
          attempts: st.moves,
          mistakes: st.mistakes,
          usedAssist: st.assistMode,
          skipped: false,
          flawless: st.mistakes === 0 && st.moves <= instance.minRotations + 2,
        };
        st.onComplete(result);
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      SoundEngine.unlock();
      if (stateRef.current.done || stateRef.current.isPaused) return;
      const coords = getCanvasCoords(canvas, e.clientX, e.clientY);
      const c = Math.floor((coords.x - pad) / cellPx);
      const r = Math.floor((coords.y - pad) / cellPx);
      if (r < 0 || r >= instance.gridSize || c < 0 || c >= instance.gridSize) return;
      stateRef.current.cursor = { r, c };
      rotateCell(r, c, e.button === 2 ? -1 : 1);
    };

    const onContextMenu = (e: MouseEvent) => e.preventDefault();
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('contextmenu', onContextMenu);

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
        const step = st.inputAdapter.consumeStep();
        if (step.dx !== 0 || step.dy !== 0) {
          st.cursor = {
            r: clamp(st.cursor.r + step.dy, 0, instance.gridSize - 1),
            c: clamp(st.cursor.c + step.dx, 0, instance.gridSize - 1),
          };
        }
        const rot = st.inputAdapter.consumeRotate();
        if (rot !== 0) {
          rotateCell(st.cursor.r, st.cursor.c, rot);
        }
        const keyDown = st.inputAdapter.isActionActive();
        if (keyDown && !st.wasKeyAction) {
          rotateCell(st.cursor.r, st.cursor.c, 1);
        }
        st.wasKeyAction = keyDown;
      }

      st.pool.update(dt);
      const net = evaluateFlowTilesNetwork(instance, st.rotations);
      const poweredColor = st.colorMode === 'TRITAN' ? '#34D399' : '#4EF0D0';
      const unpoweredCopper = '#C87D1C';

      ctx.fillStyle = '#0F1423';
      ctx.fillRect(0, 0, size, size);

      for (let r = 0; r < instance.gridSize; r++) {
        for (let c = 0; c < instance.gridSize; c++) {
          const tile = instance.tiles[r][c];
          const x = pad + c * cellPx;
          const y = pad + r * cellPx;
          const cx = x + cellPx / 2;
          const cy = y + cellPx / 2;
          const energized = net.energizedKeys.has(`${r},${c}`);
          const needsTurnHint =
            st.assistMode &&
            !tile.locked &&
            minSymmetricSteps(tile.shape, st.rotations[r][c], tile.solutionRot) > 0;

          ctx.fillStyle =
            tile.shape === 'SHORT_RED'
              ? '#521C29'
              : energized
                ? '#133A22'
                : '#19223B';
          ctx.fillRect(x + 3, y + 3, cellPx - 6, cellPx - 6);
          ctx.strokeStyle =
            tile.shape === 'SHORT_RED'
              ? '#E05A47'
              : needsTurnHint
                ? '#F5A623'
                : energized
                  ? poweredColor
                  : 'rgba(234, 228, 211, 0.2)';
          ctx.lineWidth = needsTurnHint || energized ? 2 : 1;
          ctx.strokeRect(x + 3, y + 3, cellPx - 6, cellPx - 6);

          if (tile.shape === 'SHORT_RED') {
            ctx.fillStyle = '#FFC4A8';
            ctx.font = 'bold 18px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('⚠', cx, cy);
          } else {
            const mask = getTileEffectiveMask(tile.shape, st.rotations[r][c], tile.customMask);
            ctx.strokeStyle = energized ? poweredColor : unpoweredCopper;
            ctx.lineWidth = Math.max(6, cellPx * 0.16);
            ctx.lineCap = 'round';
            const arm = cellPx * 0.44;
            ctx.beginPath();
            if (mask & DIR_N) {
              ctx.moveTo(cx, cy);
              ctx.lineTo(cx, cy - arm);
            }
            if (mask & DIR_E) {
              ctx.moveTo(cx, cy);
              ctx.lineTo(cx + arm, cy);
            }
            if (mask & DIR_S) {
              ctx.moveTo(cx, cy);
              ctx.lineTo(cx, cy + arm);
            }
            if (mask & DIR_W) {
              ctx.moveTo(cx, cy);
              ctx.lineTo(cx - arm, cy);
            }
            ctx.stroke();

            // Hub tengah ubin
            ctx.fillStyle = energized ? '#FFFDF5' : '#0B0F1A';
            ctx.beginPath();
            ctx.arc(cx, cy, cellPx * 0.11, 0, Math.PI * 2);
            ctx.fill();
          }

          if (tile.shape === 'SOURCE') {
            ctx.fillStyle = '#F5A623';
            ctx.beginPath();
            ctx.arc(cx, cy, cellPx * 0.24, 0, Math.PI * 2);
            ctx.fill();
            ctx.fillStyle = '#0F1423';
            ctx.font = 'bold 14px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('+', cx, cy);
          } else if (tile.shape === 'SINK') {
            ctx.fillStyle = energized ? poweredColor : '#28365C';
            ctx.beginPath();
            ctx.arc(cx, cy, cellPx * 0.24, 0, Math.PI * 2);
            ctx.fill();
            ctx.strokeStyle = '#FFFDF5';
            ctx.lineWidth = 2;
            ctx.stroke();
            ctx.fillStyle = energized ? '#0F1423' : '#EAE4D3';
            ctx.font = 'bold 12px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('◎', cx, cy);
          } else if (tile.locked) {
            ctx.fillStyle = '#ADB8CC';
            ctx.beginPath();
            ctx.arc(x + cellPx - 12, y + 12, 4, 0, Math.PI * 2);
            ctx.fill();
          }

          if (r === st.cursor.r && c === st.cursor.c && !st.done) {
            ctx.strokeStyle = '#FFE099';
            ctx.lineWidth = 2.5;
            ctx.strokeRect(x + 2, y + 2, cellPx - 4, cellPx - 4);
          }
        }
      }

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
      canvas.removeEventListener('contextmenu', onContextMenu);
    };
  }, [instance]);

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <span className="px-2.5 py-1 rounded bg-[#1A3B3A] border border-[#4EF0D0]/40 text-[#4EF0D0]">
          Putaran: {moves}x (Target hemat: ~{instance.minRotations}x)
        </span>
        <span className="text-[#EAE4D3]/70">
          Klik ubin / Spasi: Putar 90° · Q: Putar Balik
        </span>
      </div>

      <div className="flex justify-center">
        <canvas
          ref={canvasRef}
          width={380}
          height={380}
          className="w-full max-w-[350px] aspect-square rounded-lg border border-[#EAE4D3]/25 cursor-pointer select-none"
        />
      </div>
    </div>
  );
}

export const FlowTilesMiniGameDef: MiniGameDefinition<
  FlowTilesInstance,
  { moves: number; minRotations: number }
> = {
  id: 'FLOW_TILES',
  displayName: 'Alur Arus',
  shortHint: 'Putar ubin jalur tembaga dari sumber (+) agar semua terminal (◎) dialiri listrik.',
  requiredTool: 'CABLE',
  needsDiagnosisFirst: true,
  difficultyRange: [1, 3],
  variants: [
    { id: 'CLASSIC', label: 'Jalur Tunggal', minDifficulty: 1, description: 'Sambungkan satu sumber listrik ke terminal keluaran.' },
    { id: 'TwoSources', label: 'Dua Sumber', minDifficulty: 2, description: 'Pastikan dua terminal tersambung serentak.' },
    { id: 'LockedTile', label: 'Ubin Terkunci', minDifficulty: 2, description: 'Beberapa ubin berbaut tidak dapat diputar.' },
    { id: 'ShortCircuitRed', label: 'Hindari Korslet', minDifficulty: 3, description: 'Jangan arahkan jalur ke petak merah ⚠.' },
    { id: 'Skema', label: 'Skema Lusuh', minDifficulty: 1, description: 'Telusur sambungan jalur skema untuk penyelidikan Berkas Gang.' },
  ],
  assistOptions: ['Sorot ubin jalur yang masih salah arah'],
  tutorialSteps: [
    'Klik ubin (atau geser dengan Panah + Spasi) untuk memutar belokan tembaga.',
    'Ubin akan menyala cyan ketika tersambung langsung dengan sumber (+).',
    'Hindari menghubungkan alur ke petak peringatan merah (⚠).',
  ],
  captionAriaText: 'Mini-game Alur Arus: putar ubin hingga sumber daya tersambung ke terminal.',
  requiredTools: ['CABLE'],
  estimatedSeconds: 22,
  minDayUnlock: 4,
  canUseInPractice: true,
  canSkip: true,
  generate: generateFlowTilesInstance,
  computeAccuracy: computeFlowTilesAccuracy,
  Component: FlowTilesCanvas,
};
