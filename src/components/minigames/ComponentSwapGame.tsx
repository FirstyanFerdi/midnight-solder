import { useEffect, useMemo, useRef, useState } from 'react';
import { RotateCw, Syringe, X } from 'lucide-react';
import { ParticlePool } from '../../art/Particles';
import { WORKBENCH_BALANCE } from '../../data/balance';
import { COMPONENT_CATALOG } from '../../data/components';
import { SoundEngine } from '../../engine/SoundEngine';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { ComponentKey, RepairModule } from '../../types/game';

interface ComponentSwapGameProps {
  module: RepairModule;
  onClose: () => void;
}

export function ComponentSwapGame({ module, onClose }: ComponentSwapGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const inventory = useGameStore((s) => s.inventory);
  const rareParts = useGameStore((s) => s.rareParts);
  const reduceMotion = useGameStore((s) => s.settings.reduceMotion);
  const completeComponentSwapModule = useGameStore((s) => s.completeComponentSwapModule);
  const recordComponentSwapError = useGameStore((s) => s.recordComponentSwapError);
  const pushFeedback = useGameStore((s) => s.pushFeedback);

  const requiredPart: ComponentKey = module.requiredPart ?? 'resistor';
  const partMeta = COMPONENT_CATALOG[requiredPart];
  const originalStock = inventory[requiredPart];
  const scrapStock = inventory.scrapPart;

  const targetPolarity = useMemo<'LEFT_PLUS' | 'RIGHT_PLUS'>(() => {
    const hash = module.id.split('').reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    return hash % 2 === 0 ? 'LEFT_PLUS' : 'RIGHT_PLUS';
  }, [module.id]);

  const [extracted, setExtracted] = useState(false);
  const [selectedSource, setSelectedSource] = useState<'ORIGINAL' | 'SCRAP' | 'RARE'>(
    originalStock > 0 ? 'ORIGINAL' : rareParts > 0 ? 'RARE' : 'SCRAP'
  );
  const [polarity, setPolarity] = useState<'LEFT_PLUS' | 'RIGHT_PLUS'>(
    targetPolarity === 'LEFT_PLUS' ? 'RIGHT_PLUS' : 'LEFT_PLUS'
  );
  const [wrongAttempts, setWrongAttempts] = useState(0);
  const [statusText, setStatusText] = useState<string>(ID_STRINGS.minigames.swap.instruction);
  const [statusTone, setStatusTone] = useState<'normal' | 'good' | 'bad'>('normal');
  const [done, setDone] = useState(false);

  const refState = useRef({
    pointerX: 260,
    pointerY: 140,
    extracted,
    selectedSource,
    polarity,
    wrongAttempts,
    done,
    sparkTimer: 0,
    hitstopRemaining: 0,
    pool: new ParticlePool(48),
    reduceMotion,
    originalStock,
    scrapStock,
    rareParts,
    partMeta,
    targetPolarity,
    completeComponentSwapModule,
    recordComponentSwapError,
    pushFeedback,
    onClose,
  });

  refState.current.extracted = extracted;
  refState.current.selectedSource = selectedSource;
  refState.current.polarity = polarity;
  refState.current.wrongAttempts = wrongAttempts;
  refState.current.done = done;
  refState.current.reduceMotion = reduceMotion;
  refState.current.originalStock = originalStock;
  refState.current.scrapStock = scrapStock;
  refState.current.rareParts = rareParts;
  refState.current.partMeta = partMeta;
  refState.current.targetPolarity = targetPolarity;
  refState.current.completeComponentSwapModule = completeComponentSwapModule;
  refState.current.recordComponentSwapError = recordComponentSwapError;
  refState.current.pushFeedback = pushFeedback;
  refState.current.onClose = onClose;

  const togglePolarity = () => {
    SoundEngine.playSwitchClick();
    setPolarity((p) => (p === 'LEFT_PLUS' ? 'RIGHT_PLUS' : 'LEFT_PLUS'));
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 520;
    const height = 250;
    const slotX = width * 0.5;
    const slotY = height * 0.5;
    const slotW = 140;
    const slotH = 74;

    let rafId = 0;
    let lastTime = performance.now();

    const toCanvasCoords = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      return {
        x: ((clientX - rect.left) / rect.width) * width,
        y: ((clientY - rect.top) / rect.height) * height,
      };
    };

    const onPointerMove = (e: PointerEvent) => {
      const pos = toCanvasCoords(e.clientX, e.clientY);
      refState.current.pointerX = pos.x;
      refState.current.pointerY = pos.y;
    };

    const onContextMenu = (e: MouseEvent) => {
      e.preventDefault();
      SoundEngine.playSwitchClick();
      setPolarity((p) => (p === 'LEFT_PLUS' ? 'RIGHT_PLUS' : 'LEFT_PLUS'));
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button === 2) return;
      SoundEngine.unlock();
      const st = refState.current;
      if (st.done) return;

      const pos = toCanvasCoords(e.clientX, e.clientY);
      st.pointerX = pos.x;
      st.pointerY = pos.y;
      const insideSlot =
        Math.abs(pos.x - slotX) <= slotW * 0.65 && Math.abs(pos.y - slotY) <= slotH * 0.75;
      if (!insideSlot) return;

      if (!st.extracted) {
        SoundEngine.playScrewClick();
        setExtracted(true);
        setStatusTone('normal');
        setStatusText(
          'Komponen gosong tercabut! Putar polaritas (klik kanan) lalu klik slot untuk memasang.'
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
        setStatusTone('bad');
        setStatusText(ID_STRINGS.minigames.swap.noStock);
        return;
      }

      if (st.polarity !== st.targetPolarity) {
        SoundEngine.playSparkError();
        st.sparkTimer = 0.45;
        st.pool.spawn('ELECTRIC_SPARK', slotX, slotY, 16, st.reduceMotion);
        if (!st.reduceMotion) st.hitstopRemaining = 0.05; // 50ms hitstop saat percikan salah polaritas
        setWrongAttempts((w) => w + 1);
        st.recordComponentSwapError();
        setStatusTone('bad');
        setStatusText(ID_STRINGS.minigames.swap.sparkError);
        st.pushFeedback(ID_STRINGS.minigames.swap.sparkError, 'error', true);
        return;
      }

      const accuracy = Math.max(
        WORKBENCH_BALANCE.componentSwap.minAccuracy,
        WORKBENCH_BALANCE.componentSwap.baseAccuracy -
          st.wrongAttempts * WORKBENCH_BALANCE.componentSwap.wrongAttemptPenalty
      );
      st.pool.spawn('LED_FLASH', slotX, slotY, 12, st.reduceMotion);
      setDone(true);
      setStatusTone('good');
      setStatusText(`${ID_STRINGS.minigames.swap.success} (${accuracy}%)`);
      st.completeComponentSwapModule(
        module.id,
        accuracy,
        requiredPart,
        st.selectedSource === 'SCRAP',
        st.selectedSource === 'RARE'
      );
      window.setTimeout(() => refState.current.onClose(), 520);
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('contextmenu', onContextMenu);

    let cancelled = false;
    const draw = (now: number) => {
      if (cancelled) return;
      const dt = document.hidden
        ? 0
        : Math.min(Math.max(0, (now - lastTime) / 1000), 0.05);
      lastTime = now;
      const st = refState.current;
      const hitstop = st.hitstopRemaining > 0;
      if (hitstop) {
        st.hitstopRemaining = Math.max(0, st.hitstopRemaining - dt);
      } else {
        if (st.sparkTimer > 0) {
          st.sparkTimer = Math.max(0, st.sparkTimer - dt);
        }
        st.pool.update(dt);
      }

      // Background PCB
      ctx.fillStyle = '#1E5631';
      ctx.fillRect(0, 0, width, height);

      // Jalur PCB kiri & kanan
      ctx.strokeStyle = '#C5D0D8';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(40, slotY);
      ctx.lineTo(slotX - slotW / 2, slotY);
      ctx.moveTo(slotX + slotW / 2, slotY);
      ctx.lineTo(width - 40, slotY);
      ctx.stroke();

      // Slot komponen di PCB
      ctx.fillStyle = '#0F1423';
      ctx.fillRect(slotX - slotW / 2, slotY - slotH / 2, slotW, slotH);
      ctx.strokeStyle = st.extracted ? '#4EF0D0' : '#E05A47';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(slotX - slotW / 2, slotY - slotH / 2, slotW, slotH);

      // Label polaritas target pada PCB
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
        // Komponen gosong di dalam slot
        ctx.fillStyle = '#2B2220';
        ctx.fillRect(slotX - 46, slotY - 22, 92, 44);
        ctx.strokeStyle = '#E05A47';
        ctx.lineWidth = 2;
        ctx.strokeRect(slotX - 46, slotY - 22, 92, 44);
        ctx.fillStyle = '#E05A47';
        ctx.font = 'bold 12px monospace';
        ctx.fillText('GOSONG - KLIK CABUT', slotX, slotY);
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

        // Kaki pin slot PCB berkilau saat posisi & polaritas valid
        ctx.fillStyle = hoverSlot && polarityMatch ? '#4EF0D0' : '#ADB8CC';
        for (let pyOffset = -18; pyOffset <= 18; pyOffset += 12) {
          ctx.fillRect(slotX - slotW / 2 - 12, slotY + pyOffset - 2, 12, 4);
          ctx.fillRect(slotX + slotW / 2, slotY + pyOffset - 2, 12, 4);
        }
        if (hoverSlot && polarityMatch) {
          ctx.strokeStyle = '#4EF0D0';
          ctx.lineWidth = 2.5;
          ctx.strokeRect(slotX - slotW / 2 - 4, slotY - slotH / 2 - 4, slotW + 8, slotH + 8);
        }

        ctx.fillStyle = hoverSlot && polarityMatch ? '#4EF0D0' : 'rgba(78, 240, 208, 0.35)';
        ctx.font = '12px monospace';
        ctx.fillText('KLIK SLOT UNTUK PASANG', slotX, slotY);

        // Preview komponen pengganti di kursor dengan kaki logam + strip katoda (-) jelas
        const cx = st.pointerX;
        const cy = st.pointerY;
        ctx.fillStyle = '#E2E8F5';
        for (let pyOffset = -12; pyOffset <= 12; pyOffset += 12) {
          ctx.fillRect(cx - 50, cy + pyOffset - 2, 8, 4);
          ctx.fillRect(cx + 42, cy + pyOffset - 2, 8, 4);
        }

        ctx.fillStyle = st.selectedSource === 'SCRAP' ? '#9B6B43' : st.partMeta.colorHex;
        ctx.fillRect(cx - 42, cy - 18, 84, 36);
        // Garis putih di sisi negatif (-) agar tidak tergantung warna saja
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

      // Percikan error polaritas & LED sukses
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
  }, [module.id, requiredPart]);

  const statusColor =
    statusTone === 'good'
      ? 'text-[#4EF0D0]'
      : statusTone === 'bad'
        ? 'text-[#E05A47]'
        : 'text-[#EAE4D3]/85';

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-xl border-2 border-[#4EF0D0] bg-[#0F1423] p-5 shadow-2xl animate-pop-in space-y-3">
        <div className="flex items-center justify-between border-b border-[#EAE4D3]/15 pb-2.5">
          <div>
            <div className="text-xs font-mono text-[#4EF0D0] flex items-center gap-1.5">
              <Syringe className="w-3.5 h-3.5" />
              {ID_STRINGS.minigames.swap.title}
            </div>
            <h3 className="text-base font-bold text-[#F5A623]">{module.label}</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={done}
            className="p-1 rounded hover:bg-[#EAE4D3]/10 text-[#EAE4D3]"
            aria-label={ID_STRINGS.minigames.swap.cancel}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className={`text-xs font-mono min-h-[20px] ${statusColor}`}>{statusText}</p>

        {/* Pilihan stok & kontrol polaritas */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={originalStock <= 0 || done}
              onClick={() => setSelectedSource('ORIGINAL')}
              className={`px-2.5 py-1 rounded border ${
                selectedSource === 'ORIGINAL' && originalStock > 0
                  ? 'bg-[#1E5631] border-[#4EF0D0] text-[#4EF0D0]'
                  : 'bg-[#1A3B3A]/60 border-[#EAE4D3]/20 text-[#EAE4D3]/70 disabled:opacity-40'
              }`}
            >
              {partMeta.shortName} Asli ({originalStock})
            </button>

            <button
              type="button"
              disabled={scrapStock <= 0 || done}
              onClick={() => setSelectedSource('SCRAP')}
              className={`px-2.5 py-1 rounded border ${
                selectedSource === 'SCRAP' && scrapStock > 0
                  ? 'bg-[#1E5631] border-[#F5A623] text-[#F5A623]'
                  : 'bg-[#1A3B3A]/60 border-[#EAE4D3]/20 text-[#EAE4D3]/70 disabled:opacity-40'
              }`}
            >
              Rongsokan K=75 ({scrapStock})
            </button>

            <button
              type="button"
              disabled={rareParts <= 0 || done}
              onClick={() => setSelectedSource('RARE')}
              className={`px-2.5 py-1 rounded border ${
                selectedSource === 'RARE' && rareParts > 0
                  ? 'bg-[#1E5631] border-[#4EF0D0] text-[#4EF0D0]'
                  : 'bg-[#1A3B3A]/60 border-[#EAE4D3]/20 text-[#EAE4D3]/70 disabled:opacity-40'
              }`}
            >
              Langka K=100 ({rareParts})
            </button>
          </div>

          <button
            type="button"
            disabled={done}
            onClick={togglePolarity}
            className="px-2.5 py-1 rounded border border-[#F5A623]/60 bg-[#1A3B3A] text-[#F5A623] inline-flex items-center gap-1.5 hover:bg-[#1E5631]"
          >
            <RotateCw className="w-3.5 h-3.5" />
            <span>
              Putar Polaritas: {polarity === 'LEFT_PLUS' ? '[+  -]' : '[-  +]'}
            </span>
          </button>
        </div>

        <canvas
          ref={canvasRef}
          width={520}
          height={250}
          className="w-full rounded-lg border border-[#EAE4D3]/25 cursor-pointer select-none"
        />

        <div className="flex justify-between items-center text-[11px] font-mono text-[#EAE4D3]/65">
          <span>
            {ID_STRINGS.minigames.swap.requiredLabel}: {partMeta.name}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 rounded border border-[#EAE4D3]/25 hover:border-[#F5A623] text-[#EAE4D3]"
          >
            {ID_STRINGS.minigames.swap.cancel}
          </button>
        </div>
      </div>
    </div>
  );
}
