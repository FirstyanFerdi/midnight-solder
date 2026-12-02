import { RotateCw } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ParticlePool } from '../../art/Particles';
import { COMPONENT_CATALOG } from '../../data/components';
import {
  ComponentSwapInstance,
  computeComponentSwapAccuracy,
  generateComponentSwapInstance,
} from '../../engine/games/ClassicMiniGamesEngine';
import { SoundEngine } from '../../engine/SoundEngine';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { ComponentKey, MiniGameResult, RepairModule } from '../../types/game';
import { clamp } from '../../utils/math';
import { getCanvasCoords } from './core/InputAdapter';
import { MiniGameShell } from './core/MiniGameShell';
import type { MiniGameDefinition, MiniGameRenderProps } from './core/types';

function ComponentSwapCanvas({
  module,
  instance,
  assistMode,
  reduceMotion,
  isPaused,
  isPractice,
  inputAdapter,
  onProgress,
  onCaption,
  onComplete,
}: MiniGameRenderProps<ComponentSwapInstance>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inventory = useGameStore((s) => s.inventory);
  const rareParts = useGameStore((s) => s.rareParts);
  const completeComponentSwapModule = useGameStore((s) => s.completeComponentSwapModule);
  const recordComponentSwapError = useGameStore((s) => s.recordComponentSwapError);
  const pushFeedback = useGameStore((s) => s.pushFeedback);

  const requiredPart: ComponentKey = instance.requiredPart;
  const partMeta = COMPONENT_CATALOG[requiredPart];
  const originalStock = inventory[requiredPart];
  const scrapStock = inventory.scrapPart;

  const [extracted, setExtracted] = useState(false);
  const [selectedSource, setSelectedSource] = useState<'ORIGINAL' | 'SCRAP' | 'RARE'>(
    originalStock > 0 ? 'ORIGINAL' : rareParts > 0 ? 'RARE' : 'SCRAP'
  );
  const [polarity, setPolarity] = useState<'LEFT_PLUS' | 'RIGHT_PLUS'>(
    instance.initialPolarity
  );
  const [selectedSlotIdx, setSelectedSlotIdx] = useState(0);
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [done, setDone] = useState(false);

  const refState = useRef({
    pointerX: 260,
    pointerY: 125,
    extracted,
    selectedSource,
    polarity,
    wrongAttempts,
    done,
    sparkTimer: 0,
    hitstopRemaining: 0,
    startedAtMs: Date.now(),
    attempts: 0,
    pool: new ParticlePool(48),
    reduceMotion,
    isPaused,
    assistMode,
    wasKeyAction: false,
    originalStock: isPractice ? Math.max(3, originalStock) : originalStock,
    scrapStock: isPractice ? Math.max(2, scrapStock) : scrapStock,
    rareParts: isPractice ? Math.max(1, rareParts) : rareParts,
    partMeta,
    targetPolarity: instance.targetPolarity,
    selectedSlotIdx: 0,
    inputAdapter,
    completeComponentSwapModule,
    recordComponentSwapError,
    pushFeedback,
    onProgress,
    onCaption,
    onComplete,
  });

  refState.current.extracted = extracted;
  refState.current.selectedSource = selectedSource;
  refState.current.polarity = polarity;
  refState.current.wrongAttempts = wrongAttempts;
  refState.current.done = done;
  refState.current.reduceMotion = reduceMotion;
  refState.current.isPaused = isPaused;
  refState.current.assistMode = assistMode;
  refState.current.originalStock = isPractice ? Math.max(3, originalStock) : originalStock;
  refState.current.scrapStock = isPractice ? Math.max(2, scrapStock) : scrapStock;
  refState.current.rareParts = isPractice ? Math.max(1, rareParts) : rareParts;
  refState.current.partMeta = partMeta;
  refState.current.targetPolarity = instance.targetPolarity;
  refState.current.selectedSlotIdx = selectedSlotIdx;
  refState.current.inputAdapter = inputAdapter;
  refState.current.completeComponentSwapModule = completeComponentSwapModule;
  refState.current.recordComponentSwapError = recordComponentSwapError;
  refState.current.pushFeedback = pushFeedback;
  refState.current.onProgress = onProgress;
  refState.current.onCaption = onCaption;
  refState.current.onComplete = onComplete;

  const togglePolarity = () => {
    if (refState.current.done || refState.current.isPaused) return;
    SoundEngine.playSwitchClick();
    setPolarity((p) => (p === 'LEFT_PLUS' ? 'RIGHT_PLUS' : 'LEFT_PLUS'));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const slotX = width * 0.5;
    const slotY = height * 0.5;
    const slotW = 132;
    const slotH = 68;

    let rafId = 0;
    let lastTime = performance.now();

    const performSlotAction = (byKeyboard = false) => {
      const st = refState.current;
      if (st.done || st.isPaused) return;

      const insideSlot =
        byKeyboard ||
        (Math.abs(st.pointerX - slotX) <= slotW * 0.65 &&
          Math.abs(st.pointerY - slotY) <= slotH * 0.7);
      if (!insideSlot) return;

      st.attempts += 1;

      if (!st.extracted) {
        SoundEngine.playScrewClick();
        setExtracted(true);
        st.onCaption('Komponen rusak berhasil dicabut dari papan');
        st.onProgress(
          0.5,
          'Komponen gosong tercabut! Putar polaritas (Klik kanan / Q / E) lalu pasang.',
          'normal'
        );
        return;
      }

      const hasStock =
        st.selectedSource === 'ORIGINAL'
          ? st.originalStock > 0
          : st.selectedSource === 'RARE'
            ? st.rareParts > 0
            : st.scrapStock > 0;
      if (!hasStock) {
        SoundEngine.playErrorBuzz();
        st.onProgress(0.5, ID_STRINGS.minigames.swap.noStock, 'bad');
        return;
      }

      const slotWrong =
        instance.slotCount > 1 && st.selectedSlotIdx !== instance.correctSlotIdx;
      if (slotWrong && !st.assistMode) {
        SoundEngine.playErrorBuzz();
        const nextWrong = st.wrongAttempts + 1;
        setWrongAttempts(nextWrong);
        st.onCaption('Slot salah! Cocokkan konektor komponen');
        st.onProgress(
          0.5,
          `Slot #${st.selectedSlotIdx + 1} tidak sesuai! Pilih Slot #${instance.correctSlotIdx + 1}.`,
          'warn'
        );
        return;
      }

      const effectiveMatch =
        st.polarity === st.targetPolarity || (st.assistMode && st.wrongAttempts >= 1);

      if (!effectiveMatch) {
        SoundEngine.playSparkError();
        st.sparkTimer = 0.45;
        st.pool.spawn('ELECTRIC_SPARK', slotX, slotY, 16, st.reduceMotion);
        if (!st.reduceMotion) st.hitstopRemaining = 0.05;
        const nextWrong = st.wrongAttempts + 1;
        setWrongAttempts(nextWrong);
        if (!isPractice) {
          st.recordComponentSwapError();
          st.pushFeedback(ID_STRINGS.minigames.swap.sparkError, 'error', true);
        }
        st.onCaption('Percikan korsleting! Polaritas komponen terbalik');
        st.onProgress(0.5, ID_STRINGS.minigames.swap.sparkError, 'bad');
        return;
      }

      const accuracy = computeComponentSwapAccuracy({ wrongAttempts: st.wrongAttempts });
      st.pool.spawn('LED_FLASH', slotX, slotY, 12, st.reduceMotion);
      setDone(true);
      st.onCaption(`Komponen terpasang rapi (${accuracy}%)`);
      st.onProgress(1, `${ID_STRINGS.minigames.swap.success} (${accuracy}%)`, 'good');

      const result: MiniGameResult = {
        accuracy,
        durationMs: Date.now() - st.startedAtMs,
        attempts: st.attempts,
        mistakes: st.wrongAttempts,
        usedAssist: st.assistMode,
        skipped: false,
        flawless: st.wrongAttempts === 0,
      };
      st.onComplete(result, () => {
        if (!isPractice) {
          st.completeComponentSwapModule(
            module.id,
            accuracy,
            requiredPart,
            st.selectedSource === 'SCRAP',
            st.selectedSource === 'RARE'
          );
        }
      });
    };

    const onPointerMove = (e: PointerEvent) => {
      const coords = getCanvasCoords(canvas, e.clientX, e.clientY);
      refState.current.pointerX = clamp(coords.x, 12, width - 12);
      refState.current.pointerY = clamp(coords.y, 12, height - 12);
    };

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      SoundEngine.unlock();
      if (!refState.current.done && !refState.current.isPaused) {
        SoundEngine.playSwitchClick();
        setPolarity((p) => (p === 'LEFT_PLUS' ? 'RIGHT_PLUS' : 'LEFT_PLUS'));
      }
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button === 2) return;
      SoundEngine.unlock();
      const coords = getCanvasCoords(canvas, e.clientX, e.clientY);
      refState.current.pointerX = clamp(coords.x, 12, width - 12);
      refState.current.pointerY = clamp(coords.y, 12, height - 12);
      performSlotAction(false);
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('contextmenu', onContextMenu);

    let cancelled = false;
    const draw = (now: number) => {
      if (cancelled) return;
      const st = refState.current;
      const paused = document.hidden || st.isPaused;
      const dt = paused ? 0 : Math.min(Math.max(0, (now - lastTime) / 1000), 0.05);
      lastTime = now;

      if (!paused && !st.done) {
        const dir = st.inputAdapter.getDirection();
        if (dir.dx !== 0 || dir.dy !== 0) {
          st.pointerX = clamp(st.pointerX + dir.dx * 240 * dt, 12, width - 12);
          st.pointerY = clamp(st.pointerY + dir.dy * 240 * dt, 12, height - 12);
        }
        const step = st.inputAdapter.consumeStep();
        if (step.dx !== 0) {
          const sources: Array<'ORIGINAL' | 'SCRAP' | 'RARE'> = ['ORIGINAL', 'SCRAP', 'RARE'];
          const curIdx = sources.indexOf(st.selectedSource);
          const nextIdx = (curIdx + step.dx + sources.length) % sources.length;
          setSelectedSource(sources[nextIdx]);
        }
        const rot = st.inputAdapter.consumeRotate();
        if (rot !== 0) {
          SoundEngine.playSwitchClick();
          setPolarity((p) => (p === 'LEFT_PLUS' ? 'RIGHT_PLUS' : 'LEFT_PLUS'));
        }
        const keyDown = st.inputAdapter.isActionActive();
        if (keyDown && !st.wasKeyAction) {
          performSlotAction(true);
        }
        st.wasKeyAction = keyDown;
      }

      const hitstop = st.hitstopRemaining > 0;
      if (hitstop) {
        st.hitstopRemaining = Math.max(0, st.hitstopRemaining - dt);
      } else if (!paused) {
        if (st.sparkTimer > 0) {
          st.sparkTimer = Math.max(0, st.sparkTimer - dt);
        }
        st.pool.update(dt);
      }

      ctx.fillStyle = '#1E5631';
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = '#C5D0D8';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(40, slotY);
      ctx.lineTo(slotX - slotW / 2, slotY);
      ctx.moveTo(slotX + slotW / 2, slotY);
      ctx.lineTo(width - 40, slotY);
      ctx.stroke();

      ctx.fillStyle = '#0F1423';
      ctx.fillRect(slotX - slotW / 2, slotY - slotH / 2, slotW, slotH);
      ctx.strokeStyle = st.extracted ? '#4EF0D0' : '#E05A47';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(slotX - slotW / 2, slotY - slotH / 2, slotW, slotH);

      ctx.font = 'bold 16px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const leftSign = st.targetPolarity === 'LEFT_PLUS' ? '+' : '-';
      const rightSign = st.targetPolarity === 'RIGHT_PLUS' ? '+' : '-';
      ctx.fillStyle = leftSign === '+' ? '#4EF0D0' : '#F5A623';
      ctx.fillText(leftSign, slotX - slotW / 2 - 22, slotY);
      ctx.fillStyle = rightSign === '+' ? '#4EF0D0' : '#F5A623';
      ctx.fillText(rightSign, slotX + slotW / 2 + 22, slotY);

      if (!st.extracted) {
        ctx.fillStyle = '#2B2220';
        ctx.fillRect(slotX - 46, slotY - 22, 92, 44);
        ctx.strokeStyle = '#E05A47';
        ctx.lineWidth = 2;
        ctx.strokeRect(slotX - 46, slotY - 22, 92, 44);
        ctx.fillStyle = '#E05A47';
        ctx.font = 'bold 12px monospace';
        ctx.fillText('GOSONG - KLIK / SPASI CABUT', slotX, slotY);
      } else if (st.done) {
        ctx.fillStyle = st.partMeta.colorHex;
        ctx.fillRect(slotX - 46, slotY - 22, 92, 44);
        ctx.fillStyle = '#0F1423';
        ctx.font = 'bold 12px monospace';
        ctx.fillText('TERPASANG', slotX, slotY);
      } else {
        const hoverSlot =
          Math.abs(st.pointerX - slotX) <= slotW * 0.65 &&
          Math.abs(st.pointerY - slotY) <= slotH * 0.7;
        const polarityMatch = st.polarity === st.targetPolarity;

        ctx.fillStyle = hoverSlot && polarityMatch ? '#4EF0D0' : '#ADB8CC';
        for (let pyOffset = -18; pyOffset <= 18; pyOffset += 12) {
          ctx.fillRect(slotX - slotW / 2 - 12, slotY + pyOffset - 2, 12, 4);
          ctx.fillRect(slotX + slotW / 2, slotY + pyOffset - 2, 12, 4);
        }
        if ((hoverSlot || st.assistMode) && polarityMatch) {
          ctx.strokeStyle = '#4EF0D0';
          ctx.lineWidth = 2.5;
          ctx.strokeRect(slotX - slotW / 2 - 4, slotY - slotH / 2 - 4, slotW + 8, slotH + 8);
        }

        ctx.fillStyle = hoverSlot && polarityMatch ? '#4EF0D0' : 'rgba(78, 240, 208, 0.45)';
        ctx.font = '12px monospace';
        ctx.fillText('KLIK / SPASI PASANG DI SLOT', slotX, slotY);

        const cx = st.pointerX;
        const cy = st.pointerY;
        ctx.fillStyle = '#E2E8F5';
        for (let pyOffset = -12; pyOffset <= 12; pyOffset += 12) {
          ctx.fillRect(cx - 50, cy + pyOffset - 2, 8, 4);
          ctx.fillRect(cx + 42, cy + pyOffset - 2, 8, 4);
        }

        ctx.fillStyle = st.selectedSource === 'SCRAP' ? '#9B6B43' : st.partMeta.colorHex;
        ctx.fillRect(cx - 42, cy - 18, 84, 36);
        ctx.fillStyle = '#EAE4D3';
        if (st.polarity === 'LEFT_PLUS') {
          ctx.fillRect(cx + 34, cy - 18, 8, 36);
        } else {
          ctx.fillRect(cx - 42, cy - 18, 8, 36);
        }
        ctx.strokeStyle = '#0B0F1A';
        ctx.lineWidth = 2;
        ctx.strokeRect(cx - 42, cy - 18, 84, 36);

        ctx.fillStyle = '#0F1423';
        ctx.font = 'bold 14px monospace';
        const pLeft = st.polarity === 'LEFT_PLUS' ? '[+]' : '[-]';
        const pRight = st.polarity === 'RIGHT_PLUS' ? '[+]' : '[-]';
        ctx.fillText(pLeft, cx - 25, cy);
        ctx.fillText(pRight, cx + 25, cy);
        ctx.font = 'bold 10px monospace';
        ctx.fillText(st.partMeta.shortName, cx, cy);
      }

      if (st.sparkTimer > 0) {
        ctx.strokeStyle = '#E05A47';
        ctx.lineWidth = 2.5;
        for (let i = 0; i < 6; i++) {
          const ang = (Math.PI * 2 * i) / 6 + now * 0.01;
          ctx.beginPath();
          ctx.moveTo(slotX, slotY);
          ctx.lineTo(slotX + Math.cos(ang) * 48, slotY + Math.sin(ang) * 48);
          ctx.stroke();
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
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('contextmenu', onContextMenu);
    };
  }, [instance, module.id, requiredPart, isPractice]);

  const effectiveOrig = isPractice ? Math.max(3, originalStock) : originalStock;
  const effectiveScrap = isPractice ? Math.max(2, scrapStock) : scrapStock;
  const effectiveRare = isPractice ? Math.max(1, rareParts) : rareParts;

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            disabled={effectiveOrig <= 0 || done}
            onClick={() => setSelectedSource('ORIGINAL')}
            className={`px-2.5 py-1 rounded border ${
              selectedSource === 'ORIGINAL' && effectiveOrig > 0
                ? 'bg-[#1E5631] border-[#4EF0D0] text-[#4EF0D0]'
                : 'bg-[#1A3B3A]/60 border-[#EAE4D3]/20 text-[#EAE4D3]/70 disabled:opacity-40'
            }`}
          >
            {partMeta.shortName} Asli ({effectiveOrig})
          </button>

          <button
            type="button"
            disabled={effectiveScrap <= 0 || done}
            onClick={() => setSelectedSource('SCRAP')}
            className={`px-2.5 py-1 rounded border ${
              selectedSource === 'SCRAP' && effectiveScrap > 0
                ? 'bg-[#1E5631] border-[#F5A623] text-[#F5A623]'
                : 'bg-[#1A3B3A]/60 border-[#EAE4D3]/20 text-[#EAE4D3]/70 disabled:opacity-40'
            }`}
          >
            Rongsokan K=75 ({effectiveScrap})
          </button>

          <button
            type="button"
            disabled={effectiveRare <= 0 || done}
            onClick={() => setSelectedSource('RARE')}
            className={`px-2.5 py-1 rounded border ${
              selectedSource === 'RARE' && effectiveRare > 0
                ? 'bg-[#1E5631] border-[#4EF0D0] text-[#4EF0D0]'
                : 'bg-[#1A3B3A]/60 border-[#EAE4D3]/20 text-[#EAE4D3]/70 disabled:opacity-40'
            }`}
          >
            Langka K=100 ({effectiveRare})
          </button>
        </div>

        <button
          type="button"
          disabled={done}
          onClick={togglePolarity}
          className="px-2.5 py-1 rounded border border-[#F5A623]/60 bg-[#1A3B3A] text-[#F5A623] inline-flex items-center gap-1.5 hover:bg-[#1E5631]"
        >
          <RotateCw className="w-3.5 h-3.5" />
          <span>Putar (Q/E): {polarity === 'LEFT_PLUS' ? '[+  -]' : '[-  +]'}</span>
        </button>
      </div>

      <canvas
        ref={canvasRef}
        width={520}
        height={240}
        className="w-full rounded-lg border border-[#EAE4D3]/25 cursor-pointer select-none"
      />
      <p className="text-[11px] font-mono text-[#EAE4D3]/65">
        {ID_STRINGS.minigames.swap.requiredLabel}: {partMeta.name}
        {instance.slotCount > 1 && ` · Slot Spesifikasi Tepat: #${instance.correctSlotIdx + 1}`}
        {' · '}Klik kanan atau Q/E memutar polaritas
      </p>
      {instance.slotCount > 1 && (
        <div className="flex flex-wrap gap-1.5 text-[11px] font-mono">
          {Array.from({ length: instance.slotCount }).map((_, idx) => (
            <button
              key={idx}
              type="button"
              disabled={done}
              onClick={() => {
                SoundEngine.playSwitchClick();
                setSelectedSlotIdx(idx);
              }}
              className={`px-2 py-0.5 rounded border ${
                selectedSlotIdx === idx
                  ? 'bg-[#1E5631] border-[#4EF0D0] text-[#4EF0D0]'
                  : 'bg-[#19223B] border-[#EAE4D3]/20 text-[#EAE4D3]/75'
              }`}
            >
              Slot #{idx + 1} {idx === instance.correctSlotIdx ? `(${partMeta.shortName})` : '(Konektor Lain)'}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

export const ComponentSwapMiniGameDef: MiniGameDefinition<
  ComponentSwapInstance,
  { wrongAttempts: number }
> = {
  id: 'COMPONENT_SWAP',
  displayName: ID_STRINGS.minigames.swap.title,
  shortHint: ID_STRINGS.minigames.swap.instruction,
  requiredTool: 'DESOLDER_PUMP',
  needsDiagnosisFirst: true,
  difficultyRange: [1, 3],
  variants: [
    { id: 'CLASSIC', label: 'Klasik', minDifficulty: 1, description: 'Cabut komponen rusak, samakan kutub + / -, lalu pasang.' },
    { id: 'QUICK_POLARITY', label: 'Polaritas Cepat', minDifficulty: 2, description: 'Pemasangan komponen sensitif dengan pencocokan kutub.' },
    { id: 'DRAWER_SORT', label: 'Tata Laci', minDifficulty: 2, description: 'Pilih tipe part tepat di laci komponen.' },
    { id: 'WRONG_SLOT', label: 'Slot Ganda', minDifficulty: 3, description: 'Cocokkan komponen hanya pada slot yang benar.' },
  ],
  assistOptions: ['Sorot batas hijau saat polaritas cocok', 'Penyelarasan otomatis setelah 1 percobaan'],
  tutorialSteps: [
    'Klik slot atau tekan Spasi untuk mencabut komponen gosong.',
    'Pilih jenis stok komponen (Asli, Rongsokan, atau Langka).',
    'Putar polaritas (+ / -) memakai Klik Kanan atau Q/E agar cocok dengan PCB, lalu klik/Spasi.',
  ],
  captionAriaText: 'Mini-game Tukar Komponen: cabut part lama, putar kutub + -, lalu pasang part baru.',
  requiredTools: ['DESOLDER_PUMP'],
  estimatedSeconds: 18,
  minDayUnlock: 1,
  canUseInPractice: true,
  canSkip: true,
  generate: generateComponentSwapInstance,
  computeAccuracy: computeComponentSwapAccuracy,
  Component: ComponentSwapCanvas,
};

export function ComponentSwapGame({
  module,
  onClose,
}: {
  module: RepairModule;
  onClose: () => void;
}) {
  return (
    <MiniGameShell
      definition={ComponentSwapMiniGameDef}
      module={module}
      onClose={onClose}
    />
  );
}
