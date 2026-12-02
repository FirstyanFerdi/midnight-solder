import { useEffect, useRef, useState } from 'react';
import { ParticlePool } from '../../art/Particles';
import {
  SalvageTrayItem,
  TweezerSalvageInstance,
  TweezerSalvageRawInput,
  computeTweezerSalvageAccuracy,
  findNearestTrayItem,
  generateTweezerSalvageInstance,
} from '../../engine/games/TweezerSalvageEngine';
import { SoundEngine } from '../../engine/SoundEngine';
import { MiniGameResult } from '../../types/game';
import { clamp } from '../../utils/math';
import { getCanvasCoords } from './core/InputAdapter';
import type { MiniGameDefinition, MiniGameRenderProps } from './core/types';

function TweezerSalvageCanvas({
  instance,
  assistMode,
  reduceMotion,
  isPaused,
  inputAdapter,
  onProgress,
  onCaption,
  onComplete,
}: MiniGameRenderProps<TweezerSalvageInstance>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [goodPicked, setGoodPicked] = useState(0);
  const [burntHits, setBurntHits] = useState(0);
  const [rarePicked, setRarePicked] = useState(false);

  const stateRef = useRef({
    items: instance.items.map((it) => ({ ...it })),
    cursorX: 0.5,
    cursorY: 0.52,
    goodPicked: 0,
    burntHits: 0,
    rarePicked: false,
    attempts: 0,
    elapsed: 0,
    lastUiAt: 0,
    done: false,
    startedAtMs: Date.now(),
    pool: new ParticlePool(32),
    assistMode,
    reduceMotion,
    isPaused,
    inputAdapter,
    onProgress,
    onCaption,
    onComplete,
  });

  stateRef.current.assistMode = assistMode;
  stateRef.current.reduceMotion = reduceMotion;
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

    const width = canvas.width;
    const height = canvas.height;
    let rafId = 0;
    let lastTime = performance.now();
    let cancelled = false;

    const finishGame = () => {
      const st = stateRef.current;
      if (st.done) return;
      st.done = true;
      SoundEngine.playSuccessTing();
      const accuracy = computeTweezerSalvageAccuracy({
        goodPicked: st.goodPicked,
        totalGood: instance.totalGood,
        rarePicked: st.rarePicked,
        burntHits: st.burntHits,
      });
      const result: MiniGameResult = {
        accuracy,
        durationMs: Math.max(300, Date.now() - st.startedAtMs),
        attempts: Math.max(1, st.attempts),
        mistakes: st.burntHits,
        usedAssist: st.assistMode,
        skipped: false,
        flawless: st.burntHits === 0 && accuracy >= 95,
      };
      st.onProgress(
        1,
        st.rarePicked
          ? 'Sortir selesai + komponen langka terambil!'
          : 'Semua komponen utuh berhasil diselamatkan!',
        'good'
      );
      st.onComplete(result);
    };

    const pluckAt = (normX: number, normY: number) => {
      const st = stateRef.current;
      if (st.done || st.isPaused) return;
      const radius = instance.pickRadiusNorm * (st.assistMode ? 1.2 : 1);
      const target = findNearestTrayItem(st.items, normX, normY, radius);
      if (!target) {
        SoundEngine.playSwitchClick();
        return;
      }

      st.attempts += 1;
      if (target.stickyGrip > 0 && target.kind !== 'BURNT') {
        target.stickyGrip -= 1;
        SoundEngine.playSwitchClick();
        st.onCaption(`${target.label} agak lengket fluks — tarik sekali lagi!`);
        return;
      }

      target.picked = true;
      if (target.kind === 'BURNT') {
        st.burntHits += 1;
        setBurntHits(st.burntHits);
        SoundEngine.playSparkError();
        st.onCaption(`Tertarik arang hangus (${target.label}) — hanya sedikit jelaga.`);
        if (!st.reduceMotion) {
          st.pool.spawn('SCORCH_EMBER', target.x * width, target.y * height, 8, st.reduceMotion);
        }
        return;
      }

      if (target.kind === 'RARE') {
        st.rarePicked = true;
        setRarePicked(true);
        SoundEngine.playMemoryUnlock();
        st.onCaption('Tabung emas langka terselamatkan dengan pinset!');
        if (!st.reduceMotion) {
          st.pool.spawn('MASTERWORK_CONFETTI', target.x * width, target.y * height, 12, st.reduceMotion);
        }
      } else {
        st.goodPicked += 1;
        setGoodPicked(st.goodPicked);
        SoundEngine.playSnapPart(st.goodPicked);
        st.onCaption(`Berhasil ambil ${target.label} utuh.`);
        if (!st.reduceMotion) {
          st.pool.spawn('LED_FLASH', target.x * width, target.y * height, 7, st.reduceMotion);
        }
      }

      if (st.goodPicked >= instance.totalGood && (!instance.hasRare || st.rarePicked)) {
        finishGame();
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const st = stateRef.current;
      const pt = getCanvasCoords(canvas, e.clientX, e.clientY);
      st.cursorX = clamp(pt.x / width, 0.05, 0.95);
      st.cursorY = clamp(pt.y / height, 0.18, 0.94);
    };

    const onPointerDown = (e: PointerEvent) => {
      const st = stateRef.current;
      if (st.done || st.isPaused) return;
      const pt = getCanvasCoords(canvas, e.clientX, e.clientY);
      st.cursorX = clamp(pt.x / width, 0.05, 0.95);
      st.cursorY = clamp(pt.y / height, 0.18, 0.94);
      pluckAt(st.cursorX, st.cursorY);
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);

    const drawItem = (it: SalvageTrayItem) => {
      const px = it.x * width;
      const py = it.y * height;
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(it.angleRad);

      if (it.kind === 'GOOD') {
        ctx.fillStyle = '#1E3C4B';
        ctx.strokeStyle = '#4EF0D0';
        ctx.lineWidth = 2;
        ctx.fillRect(-15, -9, 30, 18);
        ctx.strokeRect(-15, -9, 30, 18);
        // Pin logam kiri-kanan
        ctx.fillStyle = '#D5DFEB';
        ctx.fillRect(-20, -3, 5, 6);
        ctx.fillRect(15, -3, 5, 6);
        if (it.stickyGrip > 0) {
          ctx.fillStyle = 'rgba(245, 166, 35, 0.45)';
          ctx.fillRect(-12, -12, 24, 4);
        }
      } else if (it.kind === 'RARE') {
        ctx.fillStyle = '#4A3410';
        ctx.strokeStyle = '#FFD166';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(0, 0, 13, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = '#FFF5D6';
        ctx.font = 'bold 11px monospace';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('★', 0, 1);
      } else {
        // Sisa arang hangus dengan tanda X tegas
        ctx.fillStyle = '#2B1F22';
        ctx.strokeStyle = '#8F5149';
        ctx.lineWidth = 2;
        ctx.fillRect(-13, -10, 26, 20);
        ctx.strokeRect(-13, -10, 26, 20);
        ctx.strokeStyle = '#E05A47';
        ctx.beginPath();
        ctx.moveTo(-6, -5);
        ctx.lineTo(6, 5);
        ctx.moveTo(6, -5);
        ctx.lineTo(-6, 5);
        ctx.stroke();
      }
      ctx.restore();

      ctx.fillStyle =
        it.kind === 'RARE'
          ? '#FFD166'
          : it.kind === 'GOOD'
            ? '#B7F7EB'
            : '#C9908A';
      ctx.font = '10px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(it.label, px, py + 21);
    };

    let wasActionHeld = false;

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
          st.cursorX = clamp(st.cursorX + dir.dx * 0.55 * dt, 0.05, 0.95);
          st.cursorY = clamp(st.cursorY + dir.dy * 0.55 * dt, 0.18, 0.94);
        }

        // Q/E melompat ke komponen utuh berikutnya
        const rot = st.inputAdapter.consumeRotate();
        if (rot !== 0) {
          const candidates = st.items.filter(
            (it) => !it.picked && (it.kind === 'GOOD' || it.kind === 'RARE')
          );
          if (candidates.length > 0) {
            const pick = candidates[rot > 0 ? 0 : candidates.length - 1];
            st.cursorX = pick.x;
            st.cursorY = pick.y;
          }
        }

        // Efek magnet halus pada varian MAGNET_TRAY
        if (instance.variant === 'MAGNET_TRAY') {
          for (const it of st.items) {
            if (it.picked) continue;
            const dx = st.cursorX - it.x;
            const dy = st.cursorY - it.y;
            const dist = Math.hypot(dx, dy);
            if (dist > 0.02 && dist < 0.18) {
              const pull = it.kind === 'BURNT' ? 0.04 : -0.025;
              it.x = clamp(it.x + (dx / dist) * pull * dt, 0.1, 0.9);
              it.y = clamp(it.y + (dy / dist) * pull * dt, 0.22, 0.9);
            }
          }
        }

        const actionHeld = st.inputAdapter.isActionActive();
        if (actionHeld && !wasActionHeld) {
          pluckAt(st.cursorX, st.cursorY);
        }
        wasActionHeld = actionHeld;

        st.pool.update(dt);

        if (now - st.lastUiAt > 90) {
          st.lastUiAt = now;
          const totalTargets = instance.totalGood + (instance.hasRare ? 1 : 0);
          const got = st.goodPicked + (st.rarePicked ? 1 : 0);
          st.onProgress(
            totalTargets > 0 ? got / totalTargets : 1,
            `Diambil: ${st.goodPicked}/${instance.totalGood} utuh${instance.hasRare ? (st.rarePicked ? ' · Langka ★' : ' · Ada Tabung ★!') : ''}`,
            st.burntHits > 1 ? 'warn' : 'good'
          );
        }
      }

      // Gambar baki logam rongsokan
      ctx.fillStyle = '#0B101D';
      ctx.fillRect(0, 0, width, height);

      // Zona baki bagian atas
      ctx.fillStyle = '#142033';
      ctx.fillRect(14, 10, width - 28, 34);
      ctx.strokeStyle = '#4EF0D0';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(14, 10, width - 28, 34);
      ctx.fillStyle = '#EAE4D3';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(
        `WADAH HASIL: ${st.goodPicked}/${instance.totalGood} Utuh${st.rarePicked ? ' + 1 Langka ★' : ''}`,
        24,
        31
      );

      // Lantai baki komponen
      ctx.fillStyle = '#121725';
      ctx.strokeStyle = '#384661';
      ctx.lineWidth = 3;
      ctx.fillRect(14, 52, width - 28, height - 64);
      ctx.strokeRect(14, 52, width - 28, height - 64);

      for (const it of st.items) {
        if (!it.picked) {
          drawItem(it);
        }
      }

      // Highlight assist pada item utuh terdekat
      if (st.assistMode) {
        const nextGood = st.items.find((it) => !it.picked && it.kind !== 'BURNT');
        if (nextGood) {
          ctx.strokeStyle = '#4EF0D0';
          ctx.lineWidth = 2;
          ctx.setLineDash([4, 3]);
          ctx.beginPath();
          ctx.arc(nextGood.x * width, nextGood.y * height, 22, 0, Math.PI * 2);
          ctx.stroke();
          ctx.setLineDash([]);
        }
      }

      // Ujung pinset baja di posisi kursor
      const tx = st.cursorX * width;
      const ty = st.cursorY * height;
      ctx.strokeStyle = '#EAE4D3';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.moveTo(tx - 6, ty);
      ctx.lineTo(tx + 14, ty - 22);
      ctx.moveTo(tx + 6, ty);
      ctx.lineTo(tx + 16, ty - 20);
      ctx.stroke();
      ctx.fillStyle = '#F5A623';
      ctx.beginPath();
      ctx.arc(tx, ty, 3, 0, Math.PI * 2);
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
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
    };
  }, [instance]);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <span className="px-2.5 py-1 rounded bg-[#162733] border border-[#4EF0D0]/60 text-[#4EF0D0]">
          Utuh: {goodPicked}/{instance.totalGood} {rarePicked ? '· Langka ★ OK' : ''}
        </span>
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-[#331B20] border border-[#E05A47]/50 text-[#FFC4A8]">
            Arang: {burntHits}
          </span>
          {goodPicked >= instance.totalGood && instance.hasRare && !rarePicked && (
            <button
              type="button"
              onClick={() => {
                const st = stateRef.current;
                if (st.done) return;
                st.done = true;
                const accuracy = computeTweezerSalvageAccuracy({
                  goodPicked: st.goodPicked,
                  totalGood: instance.totalGood,
                  rarePicked: st.rarePicked,
                  burntHits: st.burntHits,
                });
                onComplete({
                  accuracy,
                  durationMs: Math.max(300, Date.now() - st.startedAtMs),
                  attempts: Math.max(1, st.attempts),
                  mistakes: st.burntHits,
                  usedAssist: st.assistMode,
                  skipped: false,
                  flawless: st.burntHits === 0 && accuracy >= 95,
                });
              }}
              className="px-2.5 py-1 rounded bg-[#4EF0D0] text-[#0F1423] font-bold"
            >
              Selesaikan Sortir
            </button>
          )}
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={520}
        height={270}
        className="w-full rounded-lg border border-[#EAE4D3]/25 cursor-crosshair select-none"
      />
    </div>
  );
}

export const TweezerSalvageMiniGameDef: MiniGameDefinition<
  TweezerSalvageInstance,
  TweezerSalvageRawInput
> = {
  id: 'TWEEZER_SALVAGE',
  displayName: 'Pinset Rongsokan',
  shortHint: 'Pilah komponen utuh & tabung emas (★) dengan pinset sambil hindari arang bertanda [X].',
  requiredTool: 'DESOLDER_PUMP',
  needsDiagnosisFirst: false,
  difficultyRange: [1, 3],
  variants: [
    { id: 'CLASSIC', label: 'Baki Rongsokan', minDifficulty: 1, description: 'Pilah komponen bekas layak pakai dari kerak arang.' },
    { id: 'STICKY_FLUX', label: 'Lengket Fluks', minDifficulty: 2, description: 'Komponen lengket butuh 2 kali tarik pinset.' },
    { id: 'MAGNET_TRAY', label: 'Baki Magnetik', minDifficulty: 2, description: 'Kepingan logam bergeser halus saat pinset mendekat.' },
  ],
  assistOptions: ['Menyorot posisi komponen utuh berikutnya & memperlebar jangkauan pinset'],
  tutorialSteps: [
    'Klik langsung pada komponen biru/hijau (atau gerakkan pinset dengan Panah/WASD lalu tekan Spasi).',
    'Ambil komponen emas bertanda (★) bila ada untuk peluang suku cadang langka.',
    'Tekan Q atau E di keyboard untuk melompat cepat ke komponen utuh berikutnya.',
  ],
  captionAriaText: 'Mini-game Pinset Rongsokan: selamatkan komponen utuh tanpa mengangkut arang hangus.',
  requiredTools: ['DESOLDER_PUMP'],
  estimatedSeconds: 22,
  minDayUnlock: 1,
  canUseInPractice: true,
  canSkip: true,
  generate: generateTweezerSalvageInstance,
  computeAccuracy: computeTweezerSalvageAccuracy,
  Component: TweezerSalvageCanvas,
};
