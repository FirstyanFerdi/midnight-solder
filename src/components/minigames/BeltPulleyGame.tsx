import { Play } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ParticlePool } from '../../art/Particles';
import {
  BeltPulleyInstance,
  computeBeltPulleyAccuracy,
  generateBeltPulleyInstance,
  isBeltLoopClosed,
  isTensionInSafeBand,
} from '../../engine/games/BeltPulleyEngine';
import { SoundEngine } from '../../engine/SoundEngine';
import { MiniGameResult } from '../../types/game';
import { clamp } from '../../utils/math';
import { getCanvasCoords } from './core/InputAdapter';
import type { MiniGameDefinition, MiniGameRenderProps } from './core/types';

function BeltPulleyCanvas({
  instance,
  assistMode,
  reduceMotion,
  isPaused,
  inputAdapter,
  onProgress,
  onCaption,
  onComplete,
}: MiniGameRenderProps<BeltPulleyInstance>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<number[]>([]);
  const [loopDoneCount, setLoopDoneCount] = useState(0);
  const [tension, setTension] = useState(instance.initialTension);
  const [snapOvershoots, setSnapOvershoots] = useState(0);
  const [wrongOrderCount, setWrongOrderCount] = useState(0);
  const [done, setDone] = useState(false);

  const beltFinished = loopDoneCount >= instance.loopTargetCount;
  const inSafeBand = isTensionInSafeBand(tension, instance);

  const stateRef = useRef({
    selectedOrder: [] as number[],
    loopDoneCount: 0,
    tension: instance.initialTension,
    snapOvershoots: 0,
    wrongOrderCount: 0,
    attempts: 0,
    wheelAngle: 0,
    draggingTension: false,
    done: false,
    startedAtMs: Date.now(),
    wasKeyAction: false,
    lastCreakAt: 0,
    pool: new ParticlePool(32),
    assistMode,
    reduceMotion,
    isPaused,
    inputAdapter,
    onProgress,
    onCaption,
    onComplete,
  });

  stateRef.current.selectedOrder = selectedOrder;
  stateRef.current.loopDoneCount = loopDoneCount;
  stateRef.current.tension = tension;
  stateRef.current.snapOvershoots = snapOvershoots;
  stateRef.current.wrongOrderCount = wrongOrderCount;
  stateRef.current.done = done;
  stateRef.current.assistMode = assistMode;
  stateRef.current.reduceMotion = reduceMotion;
  stateRef.current.isPaused = isPaused;
  stateRef.current.inputAdapter = inputAdapter;
  stateRef.current.onProgress = onProgress;
  stateRef.current.onCaption = onCaption;
  stateRef.current.onComplete = onComplete;

  const updateTension = (nextVal: number) => {
    const st = stateRef.current;
    if (st.done || st.isPaused) return;
    const clamped = clamp(Math.round(nextVal), 10, 100);
    if (clamped >= instance.snapThreshold && !st.assistMode) {
      const nextSnaps = st.snapOvershoots + 1;
      setSnapOvershoots(nextSnaps);
      setTension(42);
      SoundEngine.playErrorBuzz();
      st.pool.spawn('SCORCH_EMBER', 260, 118, 12, st.reduceMotion);
      st.onCaption('Pfft! Karet terlepas karena ditarik terlalu kencang');
      st.onProgress(0.6, 'Pfft! Karet lepas—tarik lebih lembut ke zona hijau.', 'bad');
      return;
    }

    const now = performance.now();
    if (now - st.lastCreakAt > 180) {
      st.lastCreakAt = now;
      SoundEngine.playRubberCreak(clamped / 100);
    }
    setTension(clamped);
    if (isTensionInSafeBand(clamped, instance)) {
      st.onProgress(0.9, 'Ketegangan pas! Klik "Uji Putar Motor" atau tekan Spasi.', 'good');
    } else {
      st.onProgress(0.7, 'Atur ketegangan karet ke zona hijau.', 'normal');
    }
  };

  const handleStepPulley = (pulleyId: number) => {
    const st = stateRef.current;
    if (st.done || st.isPaused || st.loopDoneCount >= instance.loopTargetCount) return;
    st.attempts += 1;

    const expectedIdx = st.selectedOrder.length;
    if (pulleyId !== expectedIdx) {
      const nextWrong = st.wrongOrderCount + 1;
      setWrongOrderCount(nextWrong);
      SoundEngine.playErrorBuzz();
      st.onCaption(`Urutan salah! Sentuh katrol nomor ${expectedIdx + 1}`);
      st.onProgress(
        0.25,
        `Pilih katrol nomor ${expectedIdx + 1} terlebih dahulu.`,
        'warn'
      );
      return;
    }

    const nextOrder = [...st.selectedOrder, pulleyId];
    SoundEngine.playSnapPart(pulleyId);
    const p = instance.pulleys[pulleyId];
    st.pool.spawn('TIN_SPARKLE', p.x, p.y, 6, st.reduceMotion);

    if (isBeltLoopClosed(nextOrder, instance.pulleys.length)) {
      const nextDone = st.loopDoneCount + 1;
      setLoopDoneCount(nextDone);
      if (nextDone < instance.loopTargetCount) {
        setSelectedOrder([]);
        st.onCaption('Sabuk pertama terpasang! Lanjut pasang sabuk kedua.');
        st.onProgress(0.45, 'Sabuk 1 OK! Pasang sabuk ke-2 (1 -> akhir).', 'normal');
      } else {
        setSelectedOrder(nextOrder);
        st.onCaption('Karet melingkari katrol! Atur ketegangan sekarang.');
        st.onProgress(0.65, 'Sabuk terpasang! Atur ketegangan karet ke zona hijau.', 'normal');
      }
      return;
    }

    setSelectedOrder(nextOrder);
    st.onProgress(
      (nextOrder.length / instance.pulleys.length) * 0.55,
      `Katrol ${pulleyId + 1} tersambung — lanjut ke katrol ${pulleyId + 2}.`,
      'normal'
    );
  };

  const handleMotorTest = () => {
    const st = stateRef.current;
    if (st.done || st.isPaused || st.loopDoneCount < instance.loopTargetCount) return;
    st.attempts += 1;

    if (!isTensionInSafeBand(st.tension, instance) && !st.assistMode) {
      SoundEngine.playErrorBuzz();
      st.onCaption('Ketegangan sabuk belum di zona aman');
      st.onProgress(
        0.75,
        st.tension < instance.targetTensionMin
          ? 'Sabuk masih kendor, kencangkan sedikit lagi!'
          : 'Terlalu tegang! Kendorkan agar sabuk tidak putus.',
        'warn'
      );
      return;
    }

    const accuracy = computeBeltPulleyAccuracy({
      tension: st.tension,
      targetTensionMin: instance.targetTensionMin,
      targetTensionMax: instance.targetTensionMax,
      snapOvershoots: st.snapOvershoots,
      wrongOrderCount: st.wrongOrderCount,
    });
    st.done = true;
    setDone(true);
    SoundEngine.playSuccessTing();
    for (const p of instance.pulleys) {
      st.pool.spawn('LED_FLASH', p.x, p.y, 10, st.reduceMotion);
    }
    st.onCaption(`Motor berputar senyap dan stabil (${accuracy}%)`);
    st.onProgress(1, `Sabuk kencang ideal & motor mulus (${accuracy}%)!`, 'good');

    const result: MiniGameResult = {
      accuracy,
      durationMs: Date.now() - st.startedAtMs,
      attempts: st.attempts,
      mistakes: st.snapOvershoots + st.wrongOrderCount,
      usedAssist: st.assistMode,
      skipped: false,
      flawless: st.snapOvershoots === 0 && st.wrongOrderCount === 0 && accuracy >= 92,
    };
    st.onComplete(result);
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

      if (st.loopDoneCount < instance.loopTargetCount) {
        for (const p of instance.pulleys) {
          if (Math.hypot(coords.x - p.x, coords.y - p.y) <= p.radius + 14) {
            handleStepPulley(p.id);
            return;
          }
        }
      } else {
        st.draggingTension = true;
        updateTension(((coords.x - 60) / (width - 120)) * 100);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const st = stateRef.current;
      if (!st.draggingTension || st.done || st.isPaused) return;
      const coords = getCanvasCoords(canvas, e.clientX, e.clientY);
      updateTension(((coords.x - 60) / (width - 120)) * 100);
    };

    const onPointerUp = () => {
      stateRef.current.draggingTension = false;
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
        const step = st.inputAdapter.consumeStep();
        const rot = st.inputAdapter.consumeRotate();
        if (st.loopDoneCount >= instance.loopTargetCount) {
          if (step.dx !== 0) {
            updateTension(st.tension + step.dx * 5);
          } else if (rot !== 0) {
            updateTension(st.tension + rot * 4);
          }
        }
        const keyDown = st.inputAdapter.isActionActive();
        if (keyDown && !st.wasKeyAction) {
          if (st.loopDoneCount < instance.loopTargetCount) {
            handleStepPulley(st.selectedOrder.length);
          } else {
            handleMotorTest();
          }
        }
        st.wasKeyAction = keyDown;
      }

      if (st.done && !paused) {
        st.wheelAngle += dt * (st.reduceMotion ? 1.5 : 7);
      }
      st.pool.update(dt);

      ctx.fillStyle = '#0F1423';
      ctx.fillRect(0, 0, width, height);

      // Rangka logam bengkel
      ctx.fillStyle = '#19223B';
      ctx.fillRect(28, 22, width - 56, height - 86);
      ctx.strokeStyle = '#4B566E';
      ctx.lineWidth = 2;
      ctx.strokeRect(28, 22, width - 56, height - 86);

      // Gambar lintasan sabuk karet
      const activeList = st.selectedOrder;
      if (activeList.length >= 2) {
        ctx.strokeStyle =
          st.loopDoneCount >= instance.loopTargetCount ? '#4EF0D0' : '#F5A623';
        ctx.lineWidth = clamp(4 + (st.tension / 100) * 3, 4, 8);
        ctx.beginPath();
        activeList.forEach((id, idx) => {
          const p = instance.pulleys[id];
          if (idx === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        });
        if (st.loopDoneCount >= instance.loopTargetCount) {
          const p0 = instance.pulleys[activeList[0]];
          ctx.lineTo(p0.x, p0.y);
        }
        ctx.stroke();
      }

      // Gambar katrol
      for (const p of instance.pulleys) {
        const isNext =
          st.loopDoneCount < instance.loopTargetCount && p.id === st.selectedOrder.length;
        const picked = st.selectedOrder.includes(p.id);

        ctx.fillStyle = picked ? '#265855' : '#2A3245';
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = isNext ? '#FFE099' : picked ? '#4EF0D0' : '#7A879C';
        ctx.lineWidth = isNext ? 3 : 2;
        ctx.stroke();

        // Jari-jari katrol yang berputar saat uji motor sukses
        ctx.strokeStyle = '#ADB8CC';
        ctx.lineWidth = 2;
        for (let k = 0; k < 3; k++) {
          const ang = st.wheelAngle + (k * Math.PI) / 3;
          ctx.beginPath();
          ctx.moveTo(p.x - Math.cos(ang) * (p.radius * 0.65), p.y - Math.sin(ang) * (p.radius * 0.65));
          ctx.lineTo(p.x + Math.cos(ang) * (p.radius * 0.65), p.y + Math.sin(ang) * (p.radius * 0.65));
          ctx.stroke();
        }

        ctx.fillStyle = '#080B14';
        ctx.beginPath();
        ctx.arc(p.x, p.y, 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFDF5';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(p.label, p.x, p.y);
      }

      // Meter Ketegangan Sabuk di bagian bawah
      const barX = 60;
      const barY = height - 42;
      const barW = width - 120;
      const barH = 18;
      ctx.fillStyle = '#080B14';
      ctx.fillRect(barX, barY, barW, barH);

      const safeX = barX + (instance.targetTensionMin / 100) * barW;
      const safeW = ((instance.targetTensionMax - instance.targetTensionMin) / 100) * barW;
      ctx.fillStyle = 'rgba(78, 240, 208, 0.35)';
      ctx.fillRect(safeX, barY, safeW, barH);
      ctx.strokeStyle = '#4EF0D0';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(safeX, barY, safeW, barH);

      const dangerX = barX + (instance.snapThreshold / 100) * barW;
      ctx.fillStyle = 'rgba(224, 90, 71, 0.45)';
      ctx.fillRect(dangerX, barY, barX + barW - dangerX, barH);

      const curX = barX + (st.tension / 100) * barW;
      ctx.fillStyle = isTensionInSafeBand(st.tension, instance) ? '#4EF0D0' : '#F5A623';
      ctx.fillRect(curX - 4, barY - 3, 8, barH + 6);

      ctx.strokeStyle = '#EAE4D3';
      ctx.strokeRect(barX, barY, barW, barH);
      ctx.fillStyle = '#EAE4D3';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(`Ketegangan: ${st.tension}%`, barX, barY - 10);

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
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <span className="px-2.5 py-1 rounded bg-[#1A3B3A] border border-[#4EF0D0]/40 text-[#4EF0D0]">
          {beltFinished
            ? `Sabuk Terpasang (${loopDoneCount}/${instance.loopTargetCount})`
            : `Sambung Katrol (${selectedOrder.length}/${instance.pulleys.length})`}
        </span>
        <span className="text-[#EAE4D3]/75">
          Zona Pas: {instance.targetTensionMin}–{instance.targetTensionMax}% (Batas putus {instance.snapThreshold}%)
        </span>
      </div>

      <canvas
        ref={canvasRef}
        width={520}
        height={240}
        className="w-full rounded-lg border border-[#EAE4D3]/25 cursor-pointer select-none"
      />

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex items-center gap-2 flex-1 min-w-[200px]">
          <span>Tarik Sabuk:</span>
          <input
            type="range"
            min={10}
            max={100}
            value={tension}
            disabled={!beltFinished || done}
            onChange={(e) => updateTension(Number(e.target.value))}
            aria-label="Atur ketegangan sabuk karet"
            className="flex-1 accent-[#4EF0D0]"
          />
        </div>

        <button
          type="button"
          disabled={!beltFinished || done}
          onClick={handleMotorTest}
          className={`px-3.5 py-1.5 rounded-lg font-bold inline-flex items-center gap-1.5 ${
            beltFinished && (inSafeBand || assistMode)
              ? 'bg-[#4EF0D0] text-[#0F1423] hover:brightness-110'
              : 'bg-[#19223B] border border-[#EAE4D3]/25 text-[#EAE4D3]/70'
          } disabled:opacity-45`}
        >
          <Play className="w-3.5 h-3.5" />
          <span>Uji Putar Motor (Spasi)</span>
        </button>
      </div>
    </div>
  );
}

export const BeltPulleyMiniGameDef: MiniGameDefinition<
  BeltPulleyInstance,
  {
    tension: number;
    targetTensionMin: number;
    targetTensionMax: number;
    snapOvershoots: number;
    wrongOrderCount: number;
  }
> = {
  id: 'BELT_PULLEY',
  displayName: 'Sabuk Karet',
  shortHint: 'Lingkari katrol sesuai urutan angka, lalu setel ketegangan sabuk ke zona hijau.',
  requiredTool: 'SCREWDRIVER',
  needsDiagnosisFirst: true,
  difficultyRange: [1, 3],
  variants: [
    { id: 'CLASSIC', label: 'Sabuk Tunggal', minDifficulty: 1, description: 'Hubungkan lintasan katrol utama dan uji motor.' },
    { id: 'DualBelt', label: 'Sabuk Ganda', minDifficulty: 2, description: 'Pasang dua putaran sabuk penggerak.' },
    { id: 'MovingPulley', label: 'Katrol Penegang', minDifficulty: 3, description: 'Zona ketegangan lebih sempit membutuhkan ketelitian.' },
  ],
  assistOptions: ['Mencegah karet putus saat terlalu tegang', 'Toleransi uji motor lebih luas'],
  tutorialSteps: [
    'Klik katrol 1 -> 2 -> dst secara berurutan (atau tekan Spasi berulang kali dengan keyboard).',
    'Setelah sabuk tersambung, atur penggeser ketegangan (atau Panah Kiri/Kanan) sampai masuk zona cyan.',
    'Tekan "Uji Putar Motor" sebelum melewati batas merah agar sabuk tidak lepas.',
  ],
  captionAriaText: 'Mini-game Sabuk Karet: pasang belt melingkari katrol dan setel ketegangannya.',
  requiredTools: ['SCREWDRIVER'],
  estimatedSeconds: 22,
  minDayUnlock: 7,
  canUseInPractice: true,
  canSkip: true,
  generate: generateBeltPulleyInstance,
  computeAccuracy: computeBeltPulleyAccuracy,
  Component: BeltPulleyCanvas,
};
