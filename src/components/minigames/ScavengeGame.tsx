import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { PALETTE } from '../../art/palette';
import {
  attemptMagnetPull,
  computeScavengeAccuracy,
  evaluateProbeTemperature,
  generateScavengeInstance,
  ScavengeInstance,
  ScavengeRawResult,
} from '../../engine/games/ScavengeEngine';
import { SoundEngine } from '../../engine/SoundEngine';
import { clamp } from '../../utils/math';
import type { MiniGameDefinition, MiniGameRenderProps } from './core/types';

function ScavengeCanvas({
  instance,
  assistMode,
  reduceMotion,
  isPaused,
  inputAdapter,
  onProgress,
  onCaption,
  onComplete,
}: MiniGameRenderProps<ScavengeInstance>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [cursorX, setCursorX] = useState(instance.fieldW * 0.5);
  const [cursorY, setCursorY] = useState(instance.fieldH * 0.5);
  const [foundIds, setFoundIds] = useState<string[]>([]);
  const [precisions, setPrecisions] = useState<number[]>([]);
  const [misses, setMisses] = useState(0);
  const [lastNote, setLastNote] = useState('Geser pemindai magnet, dengar nada panas-dingin, klik / Enter untuk tarik.');
  const [finished, setFinished] = useState(false);
  const startedAtRef = useRef(Date.now());
  const lastBeepMsRef = useRef(0);

  const effectiveRadius = assistMode
    ? Math.round(instance.magnetRadius * 1.45)
    : instance.magnetRadius;

  const remainingTargets = useMemo(
    () => instance.targets.filter((t) => !foundIds.includes(t.id)),
    [instance.targets, foundIds]
  );

  const reading = useMemo(
    () => evaluateProbeTemperature(cursorX, cursorY, remainingTargets, effectiveRadius),
    [cursorX, cursorY, remainingTargets, effectiveRadius]
  );

  useEffect(() => {
    onProgress(clamp(foundIds.length / Math.max(1, instance.targets.length), 0, 1));
  }, [foundIds.length, instance.targets.length, onProgress]);

  // Umpan balik audio panas-dingin pelan saat menggeser pemindai
  useEffect(() => {
    if (finished || isPaused || remainingTargets.length === 0) return;
    const now = Date.now();
    const intervalMs =
      reading.tempTier === 'PAS'
        ? 260
        : reading.tempTier === 'PANAS'
          ? 380
          : reading.tempTier === 'HANGAT'
            ? 560
            : 820;
    if (now - lastBeepMsRef.current >= intervalMs) {
      lastBeepMsRef.current = now;
      const numIdx =
        reading.tempTier === 'PAS'
          ? 3
          : reading.tempTier === 'PANAS'
            ? 2
            : reading.tempTier === 'HANGAT'
              ? 1
              : 0;
      SoundEngine.playProbeBeep(numIdx);
      onCaption(reading.captionLabel);
    }
  }, [cursorX, cursorY, finished, isPaused, onCaption, reading, remainingTargets.length]);

  const handlePull = useCallback(
    (pullX: number, pullY: number) => {
      if (finished || isPaused) return;
      const foundSet = new Set(foundIds);
      const outcome = attemptMagnetPull(
        pullX,
        pullY,
        instance.targets,
        foundSet,
        effectiveRadius
      );
      if (outcome.hitTarget) {
        const nextFound = [...foundIds, outcome.hitTarget.id];
        const nextPrec = [...precisions, outcome.precision];
        setFoundIds(nextFound);
        setPrecisions(nextPrec);
        SoundEngine.playSnapPart();
        onCaption(`[magnet menarik ${outcome.hitTarget.label}: presisi ${outcome.precision}%]`);
        setLastNote(`Ditemukan: ${outcome.hitTarget.label}! (${nextFound.length}/${instance.targets.length})`);

        if (nextFound.length >= instance.targets.length) {
          setFinished(true);
          const acc = computeScavengeAccuracy({
            foundCount: nextFound.length,
            targetCount: instance.targets.length,
            precisions: nextPrec,
            misses,
            usedAssist: assistMode,
          });
          SoundEngine.playSuccessTing();
          onComplete({
            accuracy: acc,
            durationMs: Math.max(1500, Date.now() - startedAtRef.current),
            attempts: nextFound.length + misses,
            mistakes: misses,
            usedAssist: assistMode,
            skipped: false,
            flawless: misses === 0 && acc >= 92,
          });
        }
      } else {
        const nextMisses = misses + 1;
        setMisses(nextMisses);
        SoundEngine.playErrorBuzz();
        onCaption('[tarikan meleset: hanya serbuk kertas atau tutup botol]');
        setLastNote('Kosong — geser ke tempat berbunyi lebih cepat & tinggi.');
      }
    },
    [
      assistMode,
      effectiveRadius,
      finished,
      foundIds,
      instance.targets,
      isPaused,
      misses,
      onCaption,
      onComplete,
      precisions,
    ]
  );

  // Navigasi keyboard via InputAdapter + Enter/Space
  useEffect(() => {
    if (finished || isPaused) return;
    const intervalId = window.setInterval(() => {
      const axis = inputAdapter.getDirection();
      if (axis.dx !== 0 || axis.dy !== 0) {
        setCursorX((x) => clamp(x + axis.dx * 8, 16, instance.fieldW - 16));
        setCursorY((y) => clamp(y + axis.dy * 8, 16, instance.fieldH - 16));
      }
    }, 55);
    return () => window.clearInterval(intervalId);
  }, [finished, inputAdapter, instance.fieldH, instance.fieldW, isPaused]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (finished || isPaused) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handlePull(cursorX, cursorY);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [cursorX, cursorY, finished, handlePull, isPaused]);

  // Render kanvas tumpukan piksel
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = instance.fieldW;
    const h = instance.fieldH;
    ctx.imageSmoothingEnabled = false;

    // Latar permukaan varian
    ctx.fillStyle =
      instance.variant === 'GOT_KERING'
        ? '#1B2230'
        : instance.variant === 'LACI_KIOS'
          ? '#291E19'
          : '#2B2118';
    ctx.fillRect(0, 0, w, h);

    // Tekstur tumpukan kardus / sekat laci / ubin got
    ctx.strokeStyle = 'rgba(234, 228, 211, 0.12)';
    ctx.lineWidth = 1;
    for (let gx = 40; gx < w; gx += 40) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let gy = 40; gy < h; gy += 40) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }

    // Pengecoh terlihat samar
    for (const d of instance.decoys) {
      ctx.fillStyle = PALETTE.indigo3;
      ctx.fillRect(d.x - 5, d.y - 3, 10, 6);
    }

    // Target yang sudah ditemukan tampil berkilau
    for (const t of instance.targets) {
      const isFound = foundIds.includes(t.id);
      if (isFound) {
        ctx.fillStyle = PALETTE.cyan3;
        ctx.fillRect(t.x - 7, t.y - 5, 14, 10);
        ctx.fillStyle = PALETTE.amber4;
        ctx.font = 'bold 8px monospace';
        ctx.fillText(t.label, t.x - 14, t.y - 9);
      } else if (assistMode) {
        ctx.strokeStyle = 'rgba(78, 240, 208, 0.3)';
        ctx.beginPath();
        ctx.arc(t.x, t.y, effectiveRadius * 0.7, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Lingkar pemindai magnet + petunjuk teks/cincin non-warna
    const ringColor =
      reading.tempTier === 'PAS'
        ? '#4EF0D0'
        : reading.tempTier === 'PANAS'
          ? '#F5A623'
          : reading.tempTier === 'HANGAT'
            ? '#FFE099'
            : '#8F897D';

    ctx.strokeStyle = ringColor;
    ctx.lineWidth = reading.tempTier === 'PAS' ? 2.5 : 1.5;
    ctx.beginPath();
    ctx.arc(cursorX, cursorY, effectiveRadius, 0, Math.PI * 2);
    ctx.stroke();

    if (!reduceMotion && (reading.tempTier === 'PANAS' || reading.tempTier === 'PAS')) {
      ctx.strokeStyle = 'rgba(245, 166, 35, 0.45)';
      ctx.beginPath();
      ctx.arc(cursorX, cursorY, effectiveRadius * 0.52, 0, Math.PI * 2);
      ctx.stroke();
    }

    // Garis silang tengah
    ctx.fillStyle = ringColor;
    ctx.fillRect(cursorX - 4, cursorY, 9, 1);
    ctx.fillRect(cursorX, cursorY - 4, 1, 9);
  }, [
    assistMode,
    cursorX,
    cursorY,
    effectiveRadius,
    foundIds,
    instance.decoys,
    instance.fieldH,
    instance.fieldW,
    instance.targets,
    instance.variant,
    reading.tempTier,
    reduceMotion,
  ]);

  const toCanvasCoords = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: cursorX, y: cursorY };
    const rect = canvas.getBoundingClientRect();
    const rx = ((clientX - rect.left) / Math.max(1, rect.width)) * instance.fieldW;
    const ry = ((clientY - rect.top) / Math.max(1, rect.height)) * instance.fieldH;
    return {
      x: clamp(Math.round(rx), 0, instance.fieldW),
      y: clamp(Math.round(ry), 0, instance.fieldH),
    };
  };

  const tierText =
    reading.tempTier === 'PAS'
      ? 'PAS! Tarik!'
      : reading.tempTier === 'PANAS'
        ? 'PANAS'
        : reading.tempTier === 'HANGAT'
          ? 'HANGAT'
          : 'DINGIN';

  return (
    <div className="space-y-3 select-none">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <span className="text-[#4EF0D0] font-bold">
          Lokasi: {instance.variantLabel} · Temuan {foundIds.length}/{instance.targets.length}
        </span>
        <span className="px-2 py-0.5 rounded bg-[#080B14] border border-[#F5A623]/40 text-[#F5A623] font-bold">
          Sensor: {tierText} ({Math.round(reading.proximityRatio * 100)}%)
        </span>
      </div>

      {/* Bilah sinyal non-warna */}
      <div className="h-2.5 w-full rounded-full bg-[#080B14] border border-[#EAE4D3]/15 overflow-hidden">
        <div
          className="h-full bg-[#4EF0D0] transition-all duration-100"
          style={{ width: `${Math.round(reading.proximityRatio * 100)}%` }}
        />
      </div>

      <canvas
        ref={canvasRef}
        width={instance.fieldW}
        height={instance.fieldH}
        onPointerMove={(e) => {
          if (isPaused || finished) return;
          const pt = toCanvasCoords(e.clientX, e.clientY);
          setCursorX(pt.x);
          setCursorY(pt.y);
        }}
        onClick={(e) => {
          const pt = toCanvasCoords(e.clientX, e.clientY);
          setCursorX(pt.x);
          setCursorY(pt.y);
          handlePull(pt.x, pt.y);
        }}
        style={{ imageRendering: 'pixelated' }}
        className="w-full max-w-[480px] mx-auto block rounded-lg border-2 border-[#F5A623]/45 cursor-crosshair bg-[#080B14]"
        aria-label={`Area pemindai magnet ${instance.variantLabel}`}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <span className="text-[#EAE4D3]/85">{lastNote}</span>
        <button
          type="button"
          disabled={finished || isPaused}
          onClick={() => handlePull(cursorX, cursorY)}
          className="px-3.5 py-1.5 rounded bg-[#F5A623] text-[#0F1423] font-bold hover:brightness-110 disabled:opacity-45"
        >
          Tarik Magnet (Enter/Spasi)
        </button>
      </div>
    </div>
  );
}

export const ScavengeMiniGameDef: MiniGameDefinition<ScavengeInstance, ScavengeRawResult> = {
  id: 'SCAVENGE',
  displayName: 'Cari di Tumpukan (Pemindai Magnet)',
  shortHint: 'Geser sensor mendengar bunyi panas-dingin, lalu tarik komponen utuh di titik pas.',
  requiredTool: 'MULTIMETER',
  needsDiagnosisFirst: false,
  difficultyRange: [1, 3],
  variants: [
    {
      id: 'TUMPUKAN_KARDUS',
      label: 'Tumpukan Kardus Bekas',
      minDifficulty: 1,
      description: 'Tumpukan kardus sumbangan pos ronda yang penuh resistor dan kabel utuh.',
    },
    {
      id: 'GOT_KERING',
      label: 'Got Kering Depan Kios',
      minDifficulty: 1,
      description: 'Kisi besi dan sela trotoar kering tempat komponen kecil sering terjatuh.',
    },
    {
      id: 'LACI_KIOS',
      label: 'Laci Kios Komponen Lama',
      minDifficulty: 2,
      description: 'Laci berdebu penuh barang campuran—dengarkan nada tertinggi sebelum menarik.',
    },
  ],
  requiredTools: [],
  estimatedSeconds: 26,
  minDayUnlock: 2,
  canUseInPractice: true,
  canSkip: true,
  assistOptions: ['Radius tarik magnet diperlebar +45% dengan cincin sonar samar.'],
  tutorialSteps: [
    'Gerakkan kursor atau tombol Panah/WASD untuk menyapu permukaan tumpukan.',
    'Perhatikan nada bip dan bar panas-dingin: makin cepat & tinggi berarti komponen semakin dekat.',
    'Klik atau tekan Enter/Spasi tepat saat indikator bertuliskan PAS! untuk menarik komponen.',
  ],
  captionAriaText: 'Mini-game mencari komponen bekas dengan pemindai magnet audio dan indikator panas-dingin.',
  generate: generateScavengeInstance,
  computeAccuracy: computeScavengeAccuracy,
  Component: ScavengeCanvas,
};
