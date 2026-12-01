import { useEffect, useRef, useState } from 'react';
import { Flame, X } from 'lucide-react';
import { WORKBENCH_BALANCE } from '../../data/balance';
import { SoundEngine } from '../../engine/SoundEngine';
import {
  getEffectiveStats,
  getSolderFocusGoldZoneBonus,
  getSolderJitterAmplitude,
} from '../../engine/UpgradeEngine';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { RepairModule } from '../../types/game';
import { clamp } from '../../utils/math';

interface SolderingGameProps {
  module: RepairModule;
  onClose: () => void;
}

interface SmokeParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

export function SolderingGame({ module, onClose }: SolderingGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const solderTin = useGameStore((s) => s.inventory.solderTin);
  const focus = useGameStore((s) => s.focus);
  const ownedUpgrades = useGameStore((s) => s.ownedUpgrades);
  const zenMode = useGameStore((s) => s.settings.zenMode);
  const reduceMotion = useGameStore((s) => s.settings.reduceMotion);
  const isBlackout = useGameStore((s) => s.blackoutState.active);
  const consumeSolderTin = useGameStore((s) => s.consumeSolderTin);
  const recordSolderOverheat = useGameStore((s) => s.recordSolderOverheat);
  const completeSolderingModule = useGameStore((s) => s.completeSolderingModule);

  const effectiveStats = getEffectiveStats(ownedUpgrades);
  const jitterAmplitude = getSolderJitterAmplitude(focus, zenMode);
  const focusGoldBonus = getSolderFocusGoldZoneBonus(focus, zenMode);
  const goldWidthScale = effectiveStats.solderGoldZoneMultiplier + focusGoldBonus;

  const baseCenter =
    (WORKBENCH_BALANCE.solder.goldZoneBaseMin + WORKBENCH_BALANCE.solder.goldZoneBaseMax) / 2;
  const baseHalf =
    (WORKBENCH_BALANCE.solder.goldZoneBaseMax - WORKBENCH_BALANCE.solder.goldZoneBaseMin) / 2;
  const scaledHalf = Math.min(20, baseHalf * goldWidthScale);
  const goldMin = Math.round(baseCenter - scaledHalf);
  const goldMax = Math.round(baseCenter + scaledHalf);

  const [statusText, setStatusText] = useState<string>(ID_STRINGS.minigames.soldering.instruction);
  const [statusTone, setStatusTone] = useState<'normal' | 'good' | 'warn' | 'bad'>('normal');
  const [isDone, setIsDone] = useState(false);

  const stateRef = useRef({
    pointerX: 260,
    pointerY: 160,
    isHolding: false,
    temp: 0,
    scorchMarks: 0,
    lastSizzleAt: 0,
    particles: [] as SmokeParticle[],
    finished: false,
    solderTinCount: solderTin,
    reduceMotion,
    isBlackout,
    jitterAmplitude,
    jitterX: 0,
    jitterY: 0,
  });

  stateRef.current.solderTinCount = solderTin;
  stateRef.current.reduceMotion = reduceMotion;
  stateRef.current.isBlackout = isBlackout;
  stateRef.current.jitterAmplitude = jitterAmplitude;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 520;
    const height = 280;
    const pinX = width * 0.5;
    const pinY = height * 0.44;
    const pinHitRadius = 46;

    const heatSpeed =
      WORKBENCH_BALANCE.solder.heatRatePerSec * (1 + (module.difficulty - 1) * 0.16);
    const coolSpeed = WORKBENCH_BALANCE.solder.coolRatePerSec;

    let rafId = 0;
    let lastTime = performance.now();

    const updatePointer = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      stateRef.current.pointerX = ((clientX - rect.left) / rect.width) * width;
      stateRef.current.pointerY = ((clientY - rect.top) / rect.height) * height;
    };

    const handleRelease = () => {
      const st = stateRef.current;
      if (!st.isHolding || st.finished) return;
      st.isHolding = false;

      if (st.temp <= 4) {
        st.temp = 0;
        return;
      }

      if (st.temp >= goldMin && st.temp <= goldMax) {
        const center = (goldMin + goldMax) / 2;
        const halfWidth = (goldMax - goldMin) / 2;
        const distFromCenter = Math.abs(st.temp - center) / Math.max(1, halfWidth);
        const accuracy = Math.round(
          WORKBENCH_BALANCE.solder.centerAccuracy -
            distFromCenter *
              (WORKBENCH_BALANCE.solder.centerAccuracy - WORKBENCH_BALANCE.solder.edgeAccuracy)
        );
        st.finished = true;
        setIsDone(true);
        setStatusTone('good');
        setStatusText(
          accuracy >= 92
            ? `${ID_STRINGS.minigames.soldering.perfect} (${accuracy}%)`
            : `${ID_STRINGS.minigames.soldering.good} (${accuracy}%)`
        );
        completeSolderingModule(module.id, accuracy, true);
        window.setTimeout(() => onClose(), 520);
      } else if (st.temp < goldMin) {
        consumeSolderTin();
        setStatusTone('warn');
        setStatusText(ID_STRINGS.minigames.soldering.coldJoint);
        SoundEngine.playErrorBuzz();
        st.temp = 0;
      } else {
        st.scorchMarks += 1;
        recordSolderOverheat();
        setStatusTone('bad');
        setStatusText(ID_STRINGS.minigames.soldering.overheat);
        st.temp = 0;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      updatePointer(e.clientX, e.clientY);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      SoundEngine.unlock();
      updatePointer(e.clientX, e.clientY);
      const st = stateRef.current;
      if (st.finished) return;
      if (st.solderTinCount <= 0) {
        SoundEngine.playErrorBuzz();
        setStatusTone('bad');
        setStatusText(ID_STRINGS.workbench.noSolderTin);
        return;
      }
      st.isHolding = true;
    };

    const onPointerUp = () => {
      handleRelease();
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);

    const draw = (now: number) => {
      rafId = window.requestAnimationFrame(draw);
      if (document.hidden || stateRef.current.isBlackout) {
        lastTime = now;
        return;
      }
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;
      const st = stateRef.current;

      // Getaran kursor solder saat Fokus < 40 (maks 6 px)
      if (st.jitterAmplitude > 0 && !st.finished) {
        st.jitterX =
          Math.sin(now * 0.028) * st.jitterAmplitude +
          (Math.random() - 0.5) * st.jitterAmplitude * 0.5;
        st.jitterY =
          Math.cos(now * 0.034) * st.jitterAmplitude +
          (Math.random() - 0.5) * st.jitterAmplitude * 0.5;
      } else {
        st.jitterX = 0;
        st.jitterY = 0;
      }

      const tipX = st.pointerX + st.jitterX;
      const tipY = st.pointerY + st.jitterY;
      const distToPin = Math.hypot(tipX - pinX, tipY - pinY);
      const onPin = distToPin <= pinHitRadius;

      if (!st.finished) {
        if (st.isHolding && onPin && st.solderTinCount > 0) {
          st.temp = clamp(st.temp + heatSpeed * dt, 0, 100);
          if (now - st.lastSizzleAt > 240) {
            st.lastSizzleAt = now;
            SoundEngine.playSolderSizzle();
          }
          if (!st.reduceMotion && Math.random() < 0.45) {
            st.particles.push({
              x: pinX + (Math.random() - 0.5) * 10,
              y: pinY - 6,
              vx: (Math.random() - 0.5) * 18,
              vy: -28 - Math.random() * 25,
              life: 0,
              maxLife: 0.7,
            });
          }
          if (st.temp >= WORKBENCH_BALANCE.solder.overheatThreshold) {
            st.isHolding = false;
            st.scorchMarks += 1;
            recordSolderOverheat();
            setStatusTone('bad');
            setStatusText(ID_STRINGS.minigames.soldering.overheat);
            st.temp = 0;
          }
        } else {
          st.temp = clamp(st.temp - coolSpeed * dt, 0, 100);
        }
      }

      // Update partikel asap
      st.particles = st.particles.filter((p) => {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.life += dt;
        return p.life < p.maxLife;
      });

      // Background PCB
      ctx.fillStyle = '#1E5631';
      ctx.fillRect(0, 0, width, height);

      // Grid PCB
      ctx.strokeStyle = 'rgba(78, 240, 208, 0.12)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= width; gx += 26) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = 0; gy <= height; gy += 26) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      // Trace tembaga menuju pin
      ctx.strokeStyle = '#D99B38';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(40, pinY);
      ctx.lineTo(pinX - 24, pinY);
      ctx.moveTo(pinX + 24, pinY);
      ctx.lineTo(width - 40, pinY);
      ctx.stroke();

      // Noda hangus jika overheat
      if (st.scorchMarks > 0) {
        ctx.fillStyle = `rgba(20, 14, 10, ${Math.min(0.65, st.scorchMarks * 0.25)})`;
        ctx.beginPath();
        ctx.arc(pinX, pinY, 36, 0, Math.PI * 2);
        ctx.fill();
      }

      // Pad & Pin target
      ctx.beginPath();
      ctx.arc(pinX, pinY, pinHitRadius, 0, Math.PI * 2);
      ctx.strokeStyle = onPin ? '#4EF0D0' : 'rgba(234, 228, 211, 0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      ctx.beginPath();
      ctx.arc(pinX, pinY, 18, 0, Math.PI * 2);
      ctx.fillStyle = st.finished ? '#4EF0D0' : '#C5D0D8';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#F5A623';
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(pinX, pinY, 6, 0, Math.PI * 2);
      ctx.fillStyle = '#0F1423';
      ctx.fill();

      // Asap solder
      for (const p of st.particles) {
        const alpha = (1 - p.life / p.maxLife) * 0.45;
        ctx.fillStyle = `rgba(234, 228, 211, ${alpha})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 4 + p.life * 8, 0, Math.PI * 2);
        ctx.fill();
      }

      // Ujung solder mengikuti kursor + getaran Fokus
      ctx.save();
      ctx.translate(tipX, tipY);
      ctx.rotate(-0.45);
      ctx.fillStyle = '#2C353D';
      ctx.fillRect(8, -6, 48, 12);
      ctx.fillStyle = st.isHolding && onPin ? '#FFE4A0' : '#C5D0D8';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(12, -5);
      ctx.lineTo(12, 5);
      ctx.closePath();
      ctx.fill();
      ctx.restore();

      // Bar suhu di bawah
      const barX = 48;
      const barY = height - 48;
      const barW = width - 96;
      const barH = 20;

      ctx.fillStyle = '#0F1423';
      ctx.fillRect(barX, barY, barW, barH);

      // Zona emas
      const gx = barX + (goldMin / 100) * barW;
      const gw = ((goldMax - goldMin) / 100) * barW;
      ctx.fillStyle = 'rgba(245, 166, 35, 0.35)';
      ctx.fillRect(gx, barY, gw, barH);
      ctx.strokeStyle = '#F5A623';
      ctx.lineWidth = 2;
      ctx.strokeRect(gx, barY, gw, barH);

      // Zona overheat
      const ox = barX + (goldMax / 100) * barW;
      const ow = ((100 - goldMax) / 100) * barW;
      ctx.fillStyle = 'rgba(224, 90, 71, 0.35)';
      ctx.fillRect(ox, barY, ow, barH);

      // Indikator suhu saat ini
      const fillW = (st.temp / 100) * barW;
      ctx.fillStyle =
        st.temp >= goldMin && st.temp <= goldMax
          ? '#4EF0D0'
          : st.temp > goldMax
            ? '#E05A47'
            : '#EAE4D3';
      ctx.fillRect(barX, barY + 4, fillW, barH - 8);

      ctx.strokeStyle = '#EAE4D3';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(barX, barY, barW, barH);

      ctx.fillStyle = '#F5A623';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(ID_STRINGS.minigames.soldering.goldZone, gx + 10, barY - 6);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [
    module.id,
    module.difficulty,
    goldMin,
    goldMax,
    consumeSolderTin,
    recordSolderOverheat,
    completeSolderingModule,
    onClose,
  ]);

  const statusColor =
    statusTone === 'good'
      ? 'text-[#4EF0D0]'
      : statusTone === 'warn'
        ? 'text-[#F5A623]'
        : statusTone === 'bad'
          ? 'text-[#E05A47]'
          : 'text-[#EAE4D3]/85';

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-xl rounded-xl border-2 border-[#F5A623] bg-[#0F1423] p-5 shadow-2xl animate-pop-in space-y-3">
        <div className="flex items-center justify-between border-b border-[#EAE4D3]/15 pb-2.5">
          <div>
            <div className="text-xs font-mono text-[#4EF0D0] flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5" />
              {ID_STRINGS.minigames.soldering.title}
            </div>
            <h3 className="text-base font-bold text-[#F5A623]">{module.label}</h3>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#1A3B3A] border border-[#4EF0D0]/40">
              Timah: {solderTin}x
            </span>
            <button
              type="button"
              onClick={onClose}
              disabled={isDone}
              className="p-1 rounded hover:bg-[#EAE4D3]/10 text-[#EAE4D3]"
              aria-label={ID_STRINGS.minigames.soldering.cancel}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <p className={`text-xs font-mono min-h-[20px] ${statusColor}`}>
          {statusText}
          {jitterAmplitude > 0 && (
            <span className="ml-2 text-[#E05A47]">
              ({ID_STRINGS.focus.lowWarning})
            </span>
          )}
          {focusGoldBonus > 0 && (
            <span className="ml-2 text-[#4EF0D0]">
              ({ID_STRINGS.focus.highBonus})
            </span>
          )}
        </p>

        <canvas
          ref={canvasRef}
          width={520}
          height={280}
          className="w-full rounded-lg border border-[#EAE4D3]/25 cursor-none select-none"
        />

        <div className="flex justify-between items-center text-[11px] font-mono text-[#EAE4D3]/65">
          <span>{ID_STRINGS.minigames.soldering.tempLabel}: arahkan ke pin & tahan klik kiri</span>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 rounded border border-[#EAE4D3]/25 hover:border-[#F5A623] text-[#EAE4D3]"
          >
            {ID_STRINGS.minigames.soldering.cancel}
          </button>
        </div>
      </div>
    </div>
  );
}
