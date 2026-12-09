import { useEffect, useRef, useState } from 'react';
import { ParticlePool } from '../../art/Particles';
import {
  CoilWindingInstance,
  CoilWindingRawInput,
  computeCoilUniformity,
  computeCoilWindingAccuracy,
  evaluateCoilTurn,
  generateCoilWindingInstance,
} from '../../engine/games/CoilWindingEngine';
import { SoundEngine } from '../../engine/SoundEngine';
import { useGameStore } from '../../store/useGameStore';
import { MiniGameResult } from '../../types/game';
import { clamp } from '../../utils/math';
import type { MiniGameDefinition, MiniGameRenderProps } from './core/types';

function CoilWindingCanvas({
  instance,
  assistMode,
  reduceMotion,
  toggleHoldMode,
  isPaused,
  inputAdapter,
  onProgress,
  onCaption,
  onComplete,
}: MiniGameRenderProps<CoilWindingInstance>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const perks = useGameStore((s) => s.perks);
  const steadyPerkBonus = perks?.tangan_dingin ?? 0;

  const [layerIdx, setLayerIdx] = useState(0);
  const [layerTurnsDone, setLayerTurnsDone] = useState(0);
  const [densityPct, setDensityPct] = useState(50);
  const [statusBadge, setStatusBadge] = useState('Siap menggulung');

  const stateRef = useRef({
    layerIdx: 0,
    layerTurnsDone: 0,
    totalTurnsDone: 0,
    turnProgress: 0,
    density: 0.48,
    spoolAngle: 0,
    isPointerWinding: false,
    toggleWinding: false,
    perfectTurns: 0,
    looseTurns: 0,
    overlapTurns: 0,
    elapsed: 0,
    lastUiAt: 0,
    done: false,
    startedAtMs: Date.now(),
    pool: new ParticlePool(36),
    assistMode,
    reduceMotion,
    toggleHoldMode,
    isPaused,
    steadyPerkBonus,
    inputAdapter,
    onProgress,
    onCaption,
    onComplete,
  });

  stateRef.current.assistMode = assistMode;
  stateRef.current.reduceMotion = reduceMotion;
  stateRef.current.toggleHoldMode = toggleHoldMode;
  stateRef.current.isPaused = isPaused;
  stateRef.current.steadyPerkBonus = steadyPerkBonus;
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

    const recordCompletedTurn = () => {
      const st = stateRef.current;
      if (st.done) return;
      const currentLayer = instance.layers[st.layerIdx];
      if (!currentLayer) return;

      const evalRes = evaluateCoilTurn(
        st.density,
        currentLayer,
        st.assistMode,
        st.steadyPerkBonus
      );

      st.totalTurnsDone += 1;
      st.layerTurnsDone += 1;

      if (evalRes.quality === 'PERFECT') {
        st.perfectTurns += 1;
        setStatusBadge('Lilitan Rapi!');
        SoundEngine.playLedgerTick(st.totalTurnsDone / instance.totalTurnsRequired);
        if (!st.reduceMotion) {
          st.pool.spawn('TIN_SPARKLE', width * 0.5, height * 0.48, 3, false);
        }
      } else if (evalRes.quality === 'LOOSE') {
        st.looseTurns += 1;
        setStatusBadge('Terlalu renggang (naikkan ritme)');
        SoundEngine.playRubberCreak(0.25);
      } else {
        st.overlapTurns += 1;
        setStatusBadge('Kawat bertumpuk (kendurkan sedikit)');
        SoundEngine.playSparkError();
        if (!st.reduceMotion) {
          st.pool.spawn('ELECTRIC_SPARK', width * 0.5, height * 0.48, 3, false);
        }
      }

      if (st.layerTurnsDone >= currentLayer.turnsRequired) {
        SoundEngine.playSnapPart(st.layerIdx);
        st.onCaption(`[${currentLayer.label} selesai digulung]`);
        st.layerIdx += 1;
        st.layerTurnsDone = 0;
      }

      setLayerIdx(Math.min(st.layerIdx, instance.layers.length - 1));
      setLayerTurnsDone(st.layerTurnsDone);

      if (st.layerIdx >= instance.layers.length) {
        st.done = true;
        SoundEngine.playSuccessTing();
        st.onCaption('[kumparan tembaga rapat sempurna!]');
        const accuracy = computeCoilWindingAccuracy({
          layersCompleted: instance.layers.length,
          totalLayers: instance.layers.length,
          perfectTurns: st.perfectTurns,
          looseTurns: st.looseTurns,
          overlapTurns: st.overlapTurns,
          totalTurns: st.totalTurnsDone,
        });
        const result: MiniGameResult = {
          accuracy,
          durationMs: Math.max(300, Date.now() - st.startedAtMs),
          attempts: st.totalTurnsDone,
          mistakes: st.overlapTurns,
          usedAssist: st.assistMode,
          skipped: false,
          flawless: st.overlapTurns === 0 && st.looseTurns <= 1 && accuracy >= 92,
        };
        st.onProgress(1, 'Seluruh lapisan kumparan selesai!', 'good');
        st.onComplete(result);
      }
    };

    const onPointerDown = () => {
      const st = stateRef.current;
      if (st.done || st.isPaused) return;
      if (st.toggleHoldMode) {
        st.toggleWinding = !st.toggleWinding;
      } else {
        st.isPointerWinding = true;
      }
    };

    const onPointerUp = () => {
      const st = stateRef.current;
      if (!st.toggleHoldMode) {
        st.isPointerWinding = false;
      }
    };

    const onWheel = (e: WheelEvent) => {
      const st = stateRef.current;
      if (st.done || st.isPaused) return;
      e.preventDefault();
      st.density = clamp(st.density + (e.deltaY < 0 ? 0.08 : -0.08), 0.12, 0.94);
      st.turnProgress += 0.35;
      st.spoolAngle += 0.6;
      if (st.turnProgress >= 1) {
        st.turnProgress -= 1;
        recordCompletedTurn();
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);
    canvas.addEventListener('wheel', onWheel, { passive: false });

    const draw = (now: number) => {
      if (cancelled) return;
      const st = stateRef.current;
      const paused = document.hidden || st.isPaused;
      const dt = paused ? 0 : Math.min(Math.max(0, (now - lastTime) / 1000), 0.05);
      lastTime = now;

      if (!paused && !st.done) {
        st.elapsed += dt;
        const keyHold = st.inputAdapter.isActionActive();
        const dir = st.inputAdapter.getDirection();
        const rot = st.inputAdapter.consumeRotate();
        const winding = st.isPointerWinding || st.toggleWinding || keyHold || rot > 0 || dir.dx > 0;

        if (rot !== 0) {
          st.density = clamp(st.density + rot * 0.1, 0.12, 0.94);
        } else if (dir.dy !== 0) {
          st.density = clamp(st.density - dir.dy * 0.45 * dt, 0.12, 0.94);
        } else if (winding) {
          st.density = clamp(st.density + 0.32 * dt, 0.12, 0.94);
        } else {
          st.density = clamp(st.density - 0.34 * dt, 0.16, 0.94);
        }

        if (winding) {
          const speed = 1.05 + st.density * 1.15;
          st.turnProgress += speed * dt;
          if (!st.reduceMotion) {
            st.spoolAngle += speed * Math.PI * 2 * dt;
          }
          while (st.turnProgress >= 1 && !st.done) {
            st.turnProgress -= 1;
            recordCompletedTurn();
          }
        }

        st.pool.update(dt);

        if (now - st.lastUiAt > 85) {
          st.lastUiAt = now;
          const totalRatio = clamp(
            st.totalTurnsDone / Math.max(1, instance.totalTurnsRequired),
            0,
            1
          );
          setDensityPct(Math.round(st.density * 100));
          const activeLayer = instance.layers[st.layerIdx];
          if (activeLayer) {
            st.onProgress(
              totalRatio,
              `${activeLayer.label}: lilitan ${st.layerTurnsDone}/${activeLayer.turnsRequired} · Ketegangan ${Math.round(st.density * 100)}%`,
              'normal'
            );
          }
        }
      }

      // Latar
      ctx.fillStyle = '#0D1320';
      ctx.fillRect(0, 0, width, height);

      // Poros besi & flensa kuningan bobbin
      const coreX = 95;
      const coreY = 82;
      const coreW = width - 190;
      const coreH = 86;

      ctx.fillStyle = '#334155';
      ctx.fillRect(coreX - 18, coreY + 26, coreW + 36, 34);
      ctx.fillStyle = '#B7791F';
      ctx.fillRect(coreX - 10, coreY - 8, 12, coreH + 16);
      ctx.fillRect(coreX + coreW - 2, coreY - 8, 12, coreH + 16);

      // Kawat tembaga yang sudah tergulung per lapisan
      for (let li = 0; li < instance.layers.length; li += 1) {
        const layer = instance.layers[li];
        const doneInLayer =
          li < st.layerIdx ? layer.turnsRequired : li === st.layerIdx ? st.layerTurnsDone : 0;
        if (doneInLayer <= 0) continue;

        const insetY = 8 + li * 7;
        const strCount = Math.round((doneInLayer / layer.turnsRequired) * 28);
        ctx.strokeStyle = layer.wireColor;
        ctx.lineWidth = instance.wireThicknessPx;
        for (let s = 0; s < strCount; s += 1) {
          const sx = coreX + 6 + (s / 28) * (coreW - 12);
          ctx.beginPath();
          ctx.moveTo(sx, coreY + insetY);
          ctx.lineTo(sx + 2, coreY + coreH - insetY);
          ctx.stroke();
        }
      }

      // Indikator putaran roda bobbin di kanan
      const wheelX = width - 48;
      const wheelY = height / 2;
      ctx.strokeStyle = '#F5A623';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(wheelX, wheelY, 24, 0, Math.PI * 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(wheelX, wheelY);
      ctx.lineTo(
        wheelX + Math.cos(st.spoolAngle) * 20,
        wheelY + Math.sin(st.spoolAngle) * 20
      );
      ctx.stroke();

      // Garis pengumpan kawat bergerak horizontal sesuai lilitan
      const feederX = coreX + 12 + st.turnProgress * (coreW - 24);
      ctx.strokeStyle = '#FCD34D';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(feederX, 24);
      ctx.lineTo(feederX, coreY + 12);
      ctx.stroke();
      ctx.fillStyle = '#4EF0D0';
      ctx.beginPath();
      ctx.arc(feederX, 24, 5, 0, Math.PI * 2);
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
      window.removeEventListener('pointerup', onPointerUp);
      canvas.removeEventListener('wheel', onWheel);
    };
  }, [instance]);

  const activeLayer = instance.layers[layerIdx] ?? instance.layers[instance.layers.length - 1];
  const minPct = Math.round(activeLayer.idealDensityMin * 100);
  const maxPct = Math.round(activeLayer.idealDensityMax * 100);
  const uniformityPct = Math.round(
    computeCoilUniformity(
      stateRef.current.perfectTurns,
      stateRef.current.looseTurns,
      stateRef.current.overlapTurns
    ) * 100
  );

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <span className="px-2.5 py-1 rounded bg-[#142334] border border-[#4EF0D0]/60 text-[#4EF0D0]">
          {activeLayer.label} ({layerTurnsDone}/{activeLayer.turnsRequired} lilitan)
        </span>
        <span className="px-2 py-1 rounded bg-[#1A202C] border border-[#EAE4D3]/20 text-[#EAE4D3]/85">
          Kerapian: {uniformityPct}% · {statusBadge}
        </span>
      </div>

      {/* Bar Ketegangan & Zona Emas */}
      <div className="space-y-1">
        <div className="flex justify-between text-[11px] font-mono text-[#EAE4D3]/75">
          <span>Ketegangan Kawat: {densityPct}%</span>
          <span>Zona Rapi: {minPct}%–{maxPct}%</span>
        </div>
        <div className="h-3 w-full rounded-full bg-[#0A0E17] border border-[#EAE4D3]/20 relative overflow-hidden">
          <div
            className="absolute top-0 bottom-0 bg-[#4EF0D0]/25 border-x border-[#4EF0D0]"
            style={{
              left: `${minPct}%`,
              width: `${Math.max(4, maxPct - minPct)}%`,
            }}
          />
          <div
            className={`h-full transition-all ${
              densityPct >= minPct && densityPct <= maxPct
                ? 'bg-[#4EF0D0]'
                : densityPct > maxPct
                  ? 'bg-[#E05A47]'
                  : 'bg-[#F5A623]'
            }`}
            style={{ width: `${densityPct}%` }}
          />
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={480}
        height={235}
        className="w-full rounded-lg border border-[#EAE4D3]/25 cursor-pointer select-none"
      />
      <p className="text-[11px] font-mono text-[#EAE4D3]/70">
        Tahan klik / Spasi untuk menggulung, lepaskan sejenak bila jarum mendekati batas merah (Q/E atau Scroll untuk atur rapat).
      </p>
    </div>
  );
}

export const CoilWindingMiniGameDef: MiniGameDefinition<
  CoilWindingInstance,
  CoilWindingRawInput
> = {
  id: 'COIL_WINDING',
  displayName: 'Gulung Kumparan',
  shortHint: 'Gulung kawat tembaga berirama sambil menjaga ketegangan di Zona Rapi.',
  requiredTool: 'CABLE',
  needsDiagnosisFirst: true,
  difficultyRange: [1, 3],
  variants: [
    {
      id: 'CLASSIC',
      label: 'Trafo Tunggal',
      minDifficulty: 1,
      description: 'Tiga sampai empat lapisan lilitan tembaga standar.',
    },
    {
      id: 'DUAL_BOBBIN',
      label: 'Kumparan Ganda',
      minDifficulty: 2,
      description: 'Empat lapisan bergantian antara Bobbin A dan Bobbin B.',
    },
    {
      id: 'FINE_WIRE',
      label: 'Kawat Halus',
      minDifficulty: 2,
      description: 'Kawat tembaga tipis dengan zona kerapian yang lebih sempit.',
    },
  ],
  assistOptions: ['Melebarkan zona kerapian lilitan secara otomatis'],
  tutorialSteps: [
    'Tahan klik di papan atau tekan Spasi agar bobbin berputar dan menaikkan ketegangan kawat.',
    'Jaga indikator ketegangan berada di pita hijau (Zona Rapi) setiap kali kawat menuntaskan 1 lilitan.',
    'Gunakan Q/E atau scroll mouse bila ingin menyetel kerapatan lilitan lebih cepat.',
  ],
  captionAriaText: 'Mini-game Gulung Kumparan: jaga ketegangan kawat tetap di zona rapi.',
  requiredTools: ['CABLE'],
  estimatedSeconds: 26,
  minDayUnlock: 4,
  canUseInPractice: true,
  canSkip: true,
  generate: generateCoilWindingInstance,
  computeAccuracy: computeCoilWindingAccuracy,
  Component: CoilWindingCanvas,
};
