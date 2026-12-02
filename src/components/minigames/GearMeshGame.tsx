import { RotateCcw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ParticlePool } from '../../art/Particles';
import {
  GearMeshInstance,
  computeGearMeshAccuracy,
  evaluateGearTrain,
  generateGearMeshInstance,
} from '../../engine/games/GearMeshEngine';
import { SoundEngine } from '../../engine/SoundEngine';
import { MiniGameResult } from '../../types/game';
import { clamp } from '../../utils/math';
import { getCanvasCoords } from './core/InputAdapter';
import type { MiniGameDefinition, MiniGameRenderProps } from './core/types';

function drawToothedGear(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  teeth: number,
  angle: number,
  fill: string,
  stroke: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(angle);

  ctx.fillStyle = fill;
  ctx.strokeStyle = stroke;
  ctx.lineWidth = 2;

  const toothDepth = Math.max(4, radius * 0.16);
  const innerR = radius - toothDepth * 0.4;
  const outerR = radius + toothDepth * 0.5;
  ctx.beginPath();
  for (let i = 0; i < teeth; i++) {
    const a0 = (i / teeth) * Math.PI * 2;
    const a1 = ((i + 0.35) / teeth) * Math.PI * 2;
    const a2 = ((i + 0.5) / teeth) * Math.PI * 2;
    const a3 = ((i + 0.85) / teeth) * Math.PI * 2;
    if (i === 0) ctx.moveTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    else ctx.lineTo(Math.cos(a0) * innerR, Math.sin(a0) * innerR);
    ctx.lineTo(Math.cos(a1) * outerR, Math.sin(a1) * outerR);
    ctx.lineTo(Math.cos(a2) * outerR, Math.sin(a2) * outerR);
    ctx.lineTo(Math.cos(a3) * innerR, Math.sin(a3) * innerR);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Lubang as tengah
  ctx.fillStyle = '#080B14';
  ctx.beginPath();
  ctx.arc(0, 0, Math.max(5, radius * 0.24), 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

function GearMeshCanvas({
  instance,
  assistMode,
  reduceMotion,
  isPaused,
  inputAdapter,
  onProgress,
  onCaption,
  onComplete,
}: MiniGameRenderProps<GearMeshInstance>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const middleShafts = instance.shafts.filter((s) => typeof s.fixedRadius !== 'number');

  const [selectedShaftIdx, setSelectedShaftIdx] = useState<number>(middleShafts[0]?.id ?? 1);
  const [selectedSizeIdx, setSelectedSizeIdx] = useState<number>(0);
  const [assignedRadii, setAssignedRadii] = useState<Array<number | null>>(() =>
    instance.shafts.map((s) => s.fixedRadius ?? null)
  );
  const [wrongPlacements, setWrongPlacements] = useState(0);
  const [done, setDone] = useState(false);

  const stateRef = useRef({
    selectedShaftIdx: middleShafts[0]?.id ?? 1,
    selectedSizeIdx: 0,
    assignedRadii: instance.shafts.map((s) => s.fixedRadius ?? null) as Array<number | null>,
    angles: instance.shafts.map(() => 0),
    wrongPlacements: 0,
    attempts: 0,
    done: false,
    startedAtMs: Date.now(),
    wasKeyAction: false,
    pool: new ParticlePool(36),
    assistMode,
    reduceMotion,
    isPaused,
    inputAdapter,
    onProgress,
    onCaption,
    onComplete,
  });

  stateRef.current.selectedShaftIdx = selectedShaftIdx;
  stateRef.current.selectedSizeIdx = selectedSizeIdx;
  stateRef.current.assignedRadii = assignedRadii;
  stateRef.current.wrongPlacements = wrongPlacements;
  stateRef.current.done = done;
  stateRef.current.assistMode = assistMode;
  stateRef.current.reduceMotion = reduceMotion;
  stateRef.current.isPaused = isPaused;
  stateRef.current.inputAdapter = inputAdapter;
  stateRef.current.onProgress = onProgress;
  stateRef.current.onCaption = onCaption;
  stateRef.current.onComplete = onComplete;

  const placeGearOnShaft = (shaftId: number, radius: number) => {
    const st = stateRef.current;
    if (st.done || st.isPaused) return;
    if (typeof instance.shafts[shaftId]?.fixedRadius === 'number') return;

    st.attempts += 1;
    const nextRadii = [...st.assignedRadii];
    nextRadii[shaftId] = radius;
    setAssignedRadii(nextRadii);
    st.assignedRadii = nextRadii;

    const evalRes = evaluateGearTrain(instance, nextRadii);
    const sh = instance.shafts[shaftId];

    if (evalRes.hasCollision || evalRes.hasWallHit) {
      const nextWrong = st.wrongPlacements + 1;
      setWrongPlacements(nextWrong);
      SoundEngine.playErrorBuzz();
      st.pool.spawn('SCORCH_EMBER', sh.x, sh.y, 10, st.reduceMotion);
      st.onCaption(
        evalRes.hasWallHit
          ? 'Roda gigi menabrak dinding ruang mekanik!'
          : 'Roda gigi terlalu besar hingga bertabrakan!'
      );
      st.onProgress(
        0.35,
        evalRes.hasWallHit
          ? 'Terlalu besar—menabrak batas ruang! Pilih ukuran lebih kecil.'
          : 'Bertabrakan dengan roda sebelah! Pilih ukuran lain.',
        'bad'
      );
      return;
    }

    SoundEngine.playSnapPart(shaftId + 2);
    st.pool.spawn('TIN_SPARKLE', sh.x, sh.y, 6, st.reduceMotion);

    const filledCount = nextRadii.filter((r) => r !== null).length;
    st.onProgress(
      clamp(filledCount / instance.shafts.length, 0.2, 0.92),
      evalRes.hasGap ? 'Pilih as lain atau sesuaikan ukuran agar gigi mengait.' : 'Semua gigi mengait!'
    );

    if (evalRes.isComplete) {
      st.done = true;
      setDone(true);
      const accuracy = computeGearMeshAccuracy({ wrongPlacements: st.wrongPlacements });
      SoundEngine.playSuccessTing();
      for (const s of instance.shafts) {
        st.pool.spawn('LED_FLASH', s.x, s.y, 8, st.reduceMotion);
      }
      st.onCaption(`Transmisi roda gigi tersambung lancar (${accuracy}%)`);
      st.onProgress(1, `Transmisi berputar mulus (${accuracy}%)!`, 'good');

      const result: MiniGameResult = {
        accuracy,
        durationMs: Date.now() - st.startedAtMs,
        attempts: st.attempts,
        mistakes: st.wrongPlacements,
        usedAssist: st.assistMode,
        skipped: false,
        flawless: st.wrongPlacements === 0,
      };
      st.onComplete(result);
    }
  };

  const handleResetBoard = () => {
    if (stateRef.current.done || stateRef.current.isPaused) return;
    SoundEngine.playSwitchClick();
    const initial = instance.shafts.map((s) => s.fixedRadius ?? null);
    setAssignedRadii(initial);
    onProgress(0, 'As kosong dibersihkan, pasang roda gigi sesuai ukuran.');
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    const onPointerDown = (e: PointerEvent) => {
      SoundEngine.unlock();
      const st = stateRef.current;
      if (st.done || st.isPaused) return;
      const coords = getCanvasCoords(canvas, e.clientX, e.clientY);

      for (const sh of instance.shafts) {
        if (typeof sh.fixedRadius === 'number') continue;
        if (Math.hypot(coords.x - sh.x, coords.y - sh.y) <= 38) {
          setSelectedShaftIdx(sh.id);
          const chosenOpt = instance.availableSizes[st.selectedSizeIdx];
          if (chosenOpt) {
            placeGearOnShaft(sh.id, chosenOpt.radius);
          }
          return;
        }
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);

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
        if (step.dx !== 0 && middleShafts.length > 0) {
          const curIdx = Math.max(
            0,
            middleShafts.findIndex((s) => s.id === st.selectedShaftIdx)
          );
          const next = middleShafts[(curIdx + step.dx + middleShafts.length) % middleShafts.length];
          if (next) setSelectedShaftIdx(next.id);
        }
        const rot = st.inputAdapter.consumeRotate();
        if (rot !== 0) {
          const nextSize =
            (st.selectedSizeIdx + rot + instance.availableSizes.length) %
            instance.availableSizes.length;
          setSelectedSizeIdx(nextSize);
        }
        const keyDown = st.inputAdapter.isActionActive();
        if (keyDown && !st.wasKeyAction) {
          const opt = instance.availableSizes[st.selectedSizeIdx];
          if (opt) placeGearOnShaft(st.selectedShaftIdx, opt.radius);
        }
        st.wasKeyAction = keyDown;
      }

      const evalRes = evaluateGearTrain(instance, st.assignedRadii);
      const spinBase = st.reduceMotion ? 0.8 : 2.6;
      if (!paused) {
        for (let i = 0; i < instance.shafts.length; i++) {
          st.angles[i] += evalRes.gearRotations[i] * spinBase * dt;
        }
      }
      st.pool.update(dt);

      ctx.fillStyle = '#0F1423';
      ctx.fillRect(0, 0, width, height);

      // Ruang mekanik & batas atas/bawah
      ctx.fillStyle = '#19223B';
      ctx.fillRect(16, instance.chamberTop, width - 32, instance.chamberBottom - instance.chamberTop);
      ctx.strokeStyle = evalRes.hasWallHit ? '#E05A47' : '#4B566E';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(16, instance.chamberTop, width - 32, instance.chamberBottom - instance.chamberTop);

      // Pin as kosong & bayangan solusi Assist
      for (let i = 0; i < instance.shafts.length; i++) {
        const sh = instance.shafts[i];
        const r = st.assignedRadii[i];

        if (st.assistMode && typeof sh.fixedRadius !== 'number') {
          ctx.save();
          ctx.setLineDash([4, 4]);
          ctx.strokeStyle = 'rgba(78, 240, 208, 0.4)';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(sh.x, sh.y, instance.solutionRadii[i], 0, Math.PI * 2);
          ctx.stroke();
          ctx.restore();
        }

        if (r === null) {
          ctx.fillStyle = sh.id === st.selectedShaftIdx ? '#28365C' : '#0B0F1A';
          ctx.beginPath();
          ctx.arc(sh.x, sh.y, 12, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = sh.id === st.selectedShaftIdx ? '#FFE099' : '#7A879C';
          ctx.lineWidth = 2;
          ctx.stroke();
        } else {
          const isDriver = i === 0;
          const isOutput = i === instance.shafts.length - 1;
          const teeth = Math.max(10, Math.round(r * 0.6));
          const fill = isDriver
            ? '#C87D1C'
            : isOutput
              ? '#21878A'
              : evalRes.hasCollision || evalRes.hasWallHit
                ? '#942F36'
                : '#7A879C';
          const stroke = isDriver
            ? '#FFE099'
            : isOutput
              ? '#4EF0D0'
              : sh.id === st.selectedShaftIdx && !st.done
                ? '#F5A623'
                : '#E2E8F5';
          drawToothedGear(ctx, sh.x, sh.y, r, teeth, st.angles[i], fill, stroke);
        }

        ctx.fillStyle = '#EAE4D3';
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(sh.label, sh.x, instance.chamberBottom - 6);
      }

      if (instance.requiredOutputDir !== 0) {
        ctx.fillStyle = '#4EF0D0';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'right';
        ctx.fillText(
          `Arah Output: ${instance.requiredOutputDir === 1 ? '↻ Searah Motor' : '↺ Berlawanan'}`,
          width - 24,
          14
        );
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
    };
  }, [instance, middleShafts]);

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex flex-wrap items-center gap-1.5">
          {instance.availableSizes.map((opt, idx) => (
            <button
              key={opt.radius}
              type="button"
              disabled={done}
              onClick={() => {
                SoundEngine.playSwitchClick();
                setSelectedSizeIdx(idx);
              }}
              className={`px-2.5 py-1 rounded border ${
                selectedSizeIdx === idx
                  ? 'bg-[#1E5631] border-[#4EF0D0] text-[#4EF0D0]'
                  : 'bg-[#19223B] border-[#EAE4D3]/25 text-[#EAE4D3]/80'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={done}
          onClick={handleResetBoard}
          className="px-2.5 py-1 rounded border border-[#EAE4D3]/25 bg-[#19223B] hover:border-[#F5A623] inline-flex items-center gap-1"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Lepas Gir</span>
        </button>
      </div>

      <canvas
        ref={canvasRef}
        width={520}
        height={240}
        className="w-full rounded-lg border border-[#EAE4D3]/25 cursor-pointer select-none"
      />
      <p className="text-[11px] font-mono text-[#EAE4D3]/65">
        Pilih ukuran roda gigi lalu klik As kosong (atau Q/E pilih ukuran, Panah pilih as, Spasi pasang).
      </p>
    </div>
  );
}

export const GearMeshMiniGameDef: MiniGameDefinition<
  GearMeshInstance,
  { wrongPlacements: number }
> = {
  id: 'GEAR_MESH',
  displayName: 'Roda Gigi',
  shortHint: 'Pasang ukuran roda gigi yang tepat pada setiap as agar putaran tersambung mulus.',
  requiredTool: 'SCREWDRIVER',
  needsDiagnosisFirst: true,
  difficultyRange: [1, 3],
  variants: [
    { id: 'CLASSIC', label: 'Transmisi Standar', minDifficulty: 1, description: 'Hubungkan motor ke roda keluaran.' },
    { id: 'CompactChamber', label: 'Ruang Sempit', minDifficulty: 2, description: 'Perhatikan dinding batas atas dan bawah chamber.' },
    { id: 'ReverseGear', label: 'Putar Balik', minDifficulty: 3, description: 'Pastikan rantai gigi menghasilkan arah sesuai target.' },
  ],
  assistOptions: ['Tampilkan lingkaran ukuran pas secara samar di setiap as'],
  tutorialSteps: [
    'Pilih ukuran roda gigi (Kecil / Sedang / Besar) lewat tombol di atas atau tekan Q/E.',
    'Klik As yang masih kosong (atau arahkan dengan Panah lalu tekan Spasi) untuk memasang.',
    'Pastikan semua gigi bersentuhan rapi tanpa celah maupun tabrakan.',
  ],
  captionAriaText: 'Mini-game Roda Gigi: sambungkan transmisi mekanik dari motor ke keluaran.',
  requiredTools: ['SCREWDRIVER'],
  estimatedSeconds: 22,
  minDayUnlock: 7,
  canUseInPractice: true,
  canSkip: true,
  generate: generateGearMeshInstance,
  computeAccuracy: computeGearMeshAccuracy,
  Component: GearMeshCanvas,
};
