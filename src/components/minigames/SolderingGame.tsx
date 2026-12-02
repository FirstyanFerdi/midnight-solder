import { useEffect, useRef, useState } from 'react';
import { Flame, X } from 'lucide-react';
import { ParticlePool } from '../../art/Particles';
import { WORKBENCH_BALANCE } from '../../data/balance';
import { SoundEngine } from '../../engine/SoundEngine';
import { isTutorialPracticeMode } from '../../engine/TutorialEngine';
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

export function SolderingGame({ module, onClose }: SolderingGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const solderTin = useGameStore((s) => s.inventory.solderTin);
  const day = useGameStore((s) => s.day);
  const tutorialProgress = useGameStore((s) => s.tutorialProgress);
  const practiceFreeTin = isTutorialPracticeMode({ day, tutorialProgress });
  const focus = useGameStore((s) => s.focus);
  const ownedUpgrades = useGameStore((s) => s.ownedUpgrades);
  const coffeeBuffDaysRemaining = useGameStore((s) => s.coffeeBuffDaysRemaining);
  const perks = useGameStore((s) => s.perks);
  const difficultyPreset = useGameStore((s) => s.difficultyPreset);
  const zenMode = useGameStore((s) => s.settings.zenMode);
  const reduceMotion = useGameStore((s) => s.settings.reduceMotion);
  const toggleHoldMode = useGameStore((s) => s.settings.toggleHoldMode);
  const assistMode = useGameStore((s) => s.settings.assistMode);
  const isBlackout = useGameStore((s) => s.blackoutState.active);
  const consumeSolderTin = useGameStore((s) => s.consumeSolderTin);
  const recordSolderOverheat = useGameStore((s) => s.recordSolderOverheat);
  const completeSolderingModule = useGameStore((s) => s.completeSolderingModule);

  const effectiveStats = getEffectiveStats(ownedUpgrades, coffeeBuffDaysRemaining, {
    perks,
    difficultyPreset,
  });
  const jitterAmplitude = getSolderJitterAmplitude(focus, zenMode);
  const focusGoldBonus = getSolderFocusGoldZoneBonus(focus, zenMode);
  const assistBonus = assistMode ? 0.45 : 0;
  const goldWidthScale = effectiveStats.solderGoldZoneMultiplier + focusGoldBonus + assistBonus;

  const baseCenter =
    (WORKBENCH_BALANCE.solder.goldZoneBaseMin + WORKBENCH_BALANCE.solder.goldZoneBaseMax) / 2;
  const baseHalf =
    (WORKBENCH_BALANCE.solder.goldZoneBaseMax - WORKBENCH_BALANCE.solder.goldZoneBaseMin) / 2;
  const scaledHalf = Math.min(26, baseHalf * goldWidthScale);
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
    pool: new ParticlePool(64),
    hitstopRemaining: 0,
    finished: false,
    solderTinCount: solderTin,
    reduceMotion,
    toggleHoldMode,
    isBlackout,
    jitterAmplitude,
    jitterX: 0,
    jitterY: 0,
  });

  stateRef.current.solderTinCount = solderTin;
  stateRef.current.reduceMotion = reduceMotion;
  stateRef.current.toggleHoldMode = toggleHoldMode;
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
      WORKBENCH_BALANCE.solder.heatRatePerSec *
      (1 + (module.difficulty - 1) * 0.16) *
      (assistMode ? 0.72 : 1);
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
        st.pool.spawn('TIN_SPARKLE', pinX, pinY, 14, st.reduceMotion);
        st.pool.spawn('LED_FLASH', pinX, pinY, 10, st.reduceMotion);
        if (!st.reduceMotion && accuracy >= 90) {
          st.hitstopRemaining = 0.05; // 50ms hitstop momen sempurna
        }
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
        st.pool.spawn('SCORCH_EMBER', pinX, pinY, 12, st.reduceMotion);
        if (!st.reduceMotion) st.hitstopRemaining = 0.045;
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
      if (st.toggleHoldMode && st.isHolding) {
        handleRelease();
        return;
      }
      if (st.solderTinCount <= 0 && !practiceFreeTin) {
        SoundEngine.playErrorBuzz();
        setStatusTone('bad');
        setStatusText(ID_STRINGS.workbench.noSolderTin);
        return;
      }
      st.isHolding = true;
    };

    const onPointerUp = () => {
      if (!stateRef.current.toggleHoldMode) {
        handleRelease();
      }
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

      if (st.hitstopRemaining > 0) {
        st.hitstopRemaining = Math.max(0, st.hitstopRemaining - dt);
        return;
      }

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
          if (Math.random() < 0.45) {
            st.pool.spawn(
              'SOLDER_SMOKE',
              pinX + (Math.random() - 0.5) * 10,
              pinY - 6,
              1,
              st.reduceMotion
            );
          }
          if (st.temp >= WORKBENCH_BALANCE.solder.overheatThreshold) {
            st.isHolding = false;
            st.scorchMarks += 1;
            st.pool.spawn('SCORCH_EMBER', pinX, pinY, 12, st.reduceMotion);
            if (!st.reduceMotion) st.hitstopRemaining = 0.045;
            recordSolderOverheat();
            setStatusTone('bad');
            setStatusText(ID_STRINGS.minigames.soldering.overheat);
            st.temp = 0;
          }
        } else {
          st.temp = clamp(st.temp - coolSpeed * dt, 0, 100);
        }
      }

      st.pool.update(dt);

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

      // Pad & Pin target + timah mencair
      ctx.beginPath();
      ctx.arc(pinX, pinY, pinHitRadius, 0, Math.PI * 2);
      ctx.strokeStyle = onPin ? '#4EF0D0' : 'rgba(234, 228, 211, 0.35)';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 4]);
      ctx.stroke();
      ctx.setLineDash([]);

      // Kolam timah mencair (membesar & berkilau saat suhu mendekati zona emas)
      const meltRatio = clamp(st.temp / Math.max(1, goldMax), 0, 1.1);
      const meltRadius = 11 + meltRatio * 10;
      ctx.beginPath();
      ctx.arc(pinX, pinY, meltRadius, 0, Math.PI * 2);
      ctx.fillStyle = st.finished
        ? '#4EF0D0'
        : st.temp >= goldMin && st.temp <= goldMax
          ? '#E2E8F5'
          : '#ADB8CC';
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = '#F5A623';
      ctx.stroke();

      // Kilau timah cair
      if (st.temp > 25 || st.finished) {
        ctx.fillStyle = '#FFFDF5';
        ctx.fillRect(pinX - 6, pinY - 6, 4, 4);
      }

      ctx.beginPath();
      ctx.arc(pinX, pinY, 5, 0, Math.PI * 2);
      ctx.fillStyle = '#0F1423';
      ctx.fill();

      // Asap solder, kilau timah & serbuk gosong (zero-allocation pool)
      st.pool.render(ctx);

      // Ujung solder retro membara mengikuti kursor + getaran Fokus
      ctx.save();
      ctx.translate(tipX, tipY);
      ctx.rotate(-0.45);
      // Bayangan solder
      ctx.fillStyle = 'rgba(8, 11, 20, 0.45)';
      ctx.fillRect(10, -2, 48, 12);
      // Gagang teal & leher tembaga
      ctx.fillStyle = '#1A3B3A';
      ctx.fillRect(28, -7, 30, 14);
      ctx.fillStyle = '#C87D1C';
      ctx.fillRect(12, -5, 16, 10);
      // Ujung membara
      ctx.fillStyle = st.isHolding && onPin ? '#FFE099' : '#ADB8CC';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(13, -5);
      ctx.lineTo(13, 5);
      ctx.closePath();
      ctx.fill();
      if (st.isHolding && onPin) {
        ctx.fillStyle = 'rgba(245, 166, 35, 0.45)';
        ctx.beginPath();
        ctx.arc(2, 0, 9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Bar suhu bergaya termometer retro dengan bohlam di kiri
      const barX = 64;
      const barY = height - 46;
      const barW = width - 112;
      const barH = 18;

      // Bohlam termometer kiri
      ctx.beginPath();
      ctx.arc(barX - 8, barY + barH / 2, 13, 0, Math.PI * 2);
      ctx.fillStyle = '#0F1423';
      ctx.fill();
      ctx.strokeStyle = '#EAE4D3';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(barX - 8, barY + barH / 2, 8, 0, Math.PI * 2);
      ctx.fillStyle =
        st.temp > goldMax ? '#E05A47' : st.temp >= goldMin ? '#4EF0D0' : '#F5A623';
      ctx.fill();

      ctx.fillStyle = '#0F1423';
      ctx.fillRect(barX, barY, barW, barH);

      // Zona emas bersinar
      const gx = barX + (goldMin / 100) * barW;
      const gw = ((goldMax - goldMin) / 100) * barW;
      ctx.fillStyle = 'rgba(245, 166, 35, 0.32)';
      ctx.fillRect(gx, barY, gw, barH);
      ctx.strokeStyle = '#F5A623';
      ctx.lineWidth = 2;
      ctx.strokeRect(gx, barY, gw, barH);

      // Zona overheat
      const ox = barX + (goldMax / 100) * barW;
      const ow = ((100 - goldMax) / 100) * barW;
      ctx.fillStyle = 'rgba(224, 90, 71, 0.32)';
      ctx.fillRect(ox, barY, ow, barH);

      // Merkuri/raksa suhu saat ini
      const fillW = (st.temp / 100) * barW;
      ctx.fillStyle =
        st.temp >= goldMin && st.temp <= goldMax
          ? '#4EF0D0'
          : st.temp > goldMax
            ? '#E05A47'
            : '#EAE4D3';
      ctx.fillRect(barX, barY + 4, fillW, barH - 8);

      // Garis skala termometer
      ctx.strokeStyle = 'rgba(234, 228, 211, 0.45)';
      ctx.lineWidth = 1;
      for (let tick = 10; tick < 100; tick += 10) {
        const tx = barX + (tick / 100) * barW;
        ctx.beginPath();
        ctx.moveTo(tx, barY);
        ctx.lineTo(tx, barY + 5);
        ctx.stroke();
      }

      ctx.strokeStyle = '#EAE4D3';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(barX, barY, barW, barH);

      ctx.fillStyle = '#F5A623';
      ctx.font = 'bold 11px monospace';
      ctx.fillText(`▲ ${ID_STRINGS.minigames.soldering.goldZone}`, gx + 4, barY - 6);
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
    assistMode,
    practiceFreeTin,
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
              {practiceFreeTin ? 'Latihan: Timah Gratis' : `Timah: ${solderTin}x`}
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
