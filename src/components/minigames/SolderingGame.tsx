import { useEffect, useRef } from 'react';
import { ParticlePool } from '../../art/Particles';
import {
  SolderingInstance,
  computeSinglePinSolderAccuracy,
  computeSolderingAccuracy,
  generateSolderingInstance,
} from '../../engine/games/ClassicMiniGamesEngine';
import {
  computeDriftingGoldBounds,
  computeSerialPinCoords,
} from '../../engine/MiniGameVariationEngine';
import { SoundEngine } from '../../engine/SoundEngine';
import { isTutorialPracticeMode } from '../../engine/TutorialEngine';
import {
  getEffectiveStats,
  getSolderFocusGoldZoneBonus,
  getSolderJitterAmplitude,
} from '../../engine/UpgradeEngine';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { MiniGameResult, RepairModule } from '../../types/game';
import { clamp } from '../../utils/math';
import { getCanvasCoords } from './core/InputAdapter';
import { MiniGameShell } from './core/MiniGameShell';
import type { MiniGameDefinition, MiniGameRenderProps } from './core/types';

function SolderingCanvas({
  module,
  spec,
  instance,
  assistMode,
  zenMode,
  reduceMotion,
  toggleHoldMode,
  isPaused,
  isPractice,
  inputAdapter,
  onProgress,
  onCaption,
  onComplete,
}: MiniGameRenderProps<SolderingInstance>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const solderTin = useGameStore((s) => s.inventory.solderTin);
  const day = useGameStore((s) => s.day);
  const tutorialProgress = useGameStore((s) => s.tutorialProgress);
  const practiceFreeTin =
    isPractice || isTutorialPracticeMode({ day, tutorialProgress });
  const focus = useGameStore((s) => s.focus);
  const ownedUpgrades = useGameStore((s) => s.ownedUpgrades);
  const coffeeBuffDaysRemaining = useGameStore((s) => s.coffeeBuffDaysRemaining);
  const perks = useGameStore((s) => s.perks);
  const difficultyPreset = useGameStore((s) => s.difficultyPreset);
  const equippedTechniques = useGameStore((s) => s.equippedTechniques);
  const workshopStyle = useGameStore((s) => s.workshopStyle);
  const level = useGameStore((s) => s.level);
  const toolLoadouts = useGameStore((s) => s.toolLoadouts);
  const isBlackout = useGameStore((s) => s.blackoutState.active);
  const consumeSolderTin = useGameStore((s) => s.consumeSolderTin);
  const recordSolderOverheat = useGameStore((s) => s.recordSolderOverheat);
  const completeSolderingModule = useGameStore((s) => s.completeSolderingModule);

  const effectiveStats = getEffectiveStats(ownedUpgrades, coffeeBuffDaysRemaining, {
    perks,
    difficultyPreset,
    equippedTechniques,
    workshopStyle,
    level,
    toolLoadouts,
  });
  const jitterAmplitude = getSolderJitterAmplitude(focus, zenMode);
  const focusGoldBonus = getSolderFocusGoldZoneBonus(focus, zenMode);
  const assistBonus = assistMode ? 0.45 : 0;
  const goldWidthScale =
    effectiveStats.solderGoldZoneMultiplier + focusGoldBonus + assistBonus;

  const baseCenter =
    (instance.baseGoldMin + instance.baseGoldMax) / 2;
  const baseHalf = Math.max(4, (instance.baseGoldMax - instance.baseGoldMin) / 2);
  const scaledHalf = Math.min(26, baseHalf * goldWidthScale);
  const goldMin = Math.round(baseCenter - scaledHalf);
  const goldMax = Math.round(baseCenter + scaledHalf);

  const stateRef = useRef({
    pointerX: 260,
    pointerY: 132,
    isPointerDown: false,
    wasActionActive: false,
    temp: 0,
    elapsed: 0,
    activePinIdx: 0,
    pinAccuracies: [] as number[],
    scorchMarks: 0,
    attempts: 0,
    mistakes: 0,
    lastSizzleAt: 0,
    pool: new ParticlePool(64),
    hitstopRemaining: 0,
    finished: false,
    startedAtMs: Date.now(),
    solderTinCount: solderTin,
    reduceMotion,
    toggleHoldMode,
    isPaused,
    isBlackout,
    jitterAmplitude,
    jitterX: 0,
    jitterY: 0,
    goldMin,
    goldMax,
    assistMode,
    practiceFreeTin,
    inputAdapter,
    consumeSolderTin,
    recordSolderOverheat,
    completeSolderingModule,
    onProgress,
    onCaption,
    onComplete,
  });

  stateRef.current.solderTinCount = solderTin;
  stateRef.current.reduceMotion = reduceMotion;
  stateRef.current.toggleHoldMode = toggleHoldMode;
  stateRef.current.isPaused = isPaused;
  stateRef.current.isBlackout = isBlackout;
  stateRef.current.jitterAmplitude = jitterAmplitude;
  stateRef.current.goldMin = goldMin;
  stateRef.current.goldMax = goldMax;
  stateRef.current.assistMode = assistMode;
  stateRef.current.practiceFreeTin = practiceFreeTin;
  stateRef.current.inputAdapter = inputAdapter;
  stateRef.current.consumeSolderTin = consumeSolderTin;
  stateRef.current.recordSolderOverheat = recordSolderOverheat;
  stateRef.current.completeSolderingModule = completeSolderingModule;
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
    const baseY = 132;
    const pinCoords = computeSerialPinCoords(instance.pinCount, width, baseY);
    stateRef.current.pointerX = pinCoords[0]?.x ?? width * 0.5;
    stateRef.current.pointerY = baseY;
    const pinHitRadius = instance.variation === 'TIGHT_PINS' && !stateRef.current.assistMode ? 24 : 40;

    let rafId = 0;
    let lastTime = performance.now();

    const getHeatSpeed = () =>
      instance.heatRatePerSec *
      effectiveStats.solderSpeedMultiplier *
      (stateRef.current.assistMode ? 0.65 : 1) *
      (spec.mutator === 'TANGAN_LICIN' ? 1.15 : 1);
    const coolSpeed = instance.coolRatePerSec;

    const getGoldRange = (elapsedSec: number): { min: number; max: number } => {
      const st = stateRef.current;
      if (instance.variation !== 'DRIFTING_GOLD' || st.assistMode) {
        return { min: st.goldMin, max: st.goldMax };
      }
      return computeDriftingGoldBounds(
        st.goldMin,
        st.goldMax,
        elapsedSec,
        st.reduceMotion
      );
    };

    const handleRelease = () => {
      const st = stateRef.current;
      if (st.finished) return;
      const activePin = pinCoords[st.activePinIdx] ?? pinCoords[0];
      const activeGold = getGoldRange(st.elapsed);
      const distToPin = Math.hypot(
        st.pointerX + st.jitterX - activePin.x,
        st.pointerY + st.jitterY - activePin.y
      );

      if (distToPin > pinHitRadius) {
        st.temp = 0;
        return;
      }

      st.attempts += 1;

      if (st.temp >= activeGold.min && st.temp <= activeGold.max) {
        const pinAcc = computeSinglePinSolderAccuracy(
          st.temp,
          activeGold.min,
          activeGold.max
        );
        st.pool.spawn('TIN_SPARKLE', activePin.x, activePin.y, 12, st.reduceMotion);
        st.pool.spawn('LED_FLASH', activePin.x, activePin.y, 8, st.reduceMotion);

        if (st.activePinIdx + 1 < pinCoords.length) {
          st.pinAccuracies.push(pinAcc);
          st.activePinIdx += 1;
          st.temp = 0;
          SoundEngine.playScrewClick();
          st.onCaption(`Timah pin ${st.activePinIdx} menempel rapi (${pinAcc}%)`);
          st.onProgress(
            st.activePinIdx / pinCoords.length,
            `Pin ${st.activePinIdx}/${pinCoords.length} selesai (${pinAcc}%)! Lanjut pin berikutnya.`,
            'good'
          );
          return;
        }

        const allAccs = [...st.pinAccuracies, pinAcc];
        const avgAccuracy = computeSolderingAccuracy({ pinAccuracies: allAccs });
        st.finished = true;
        if (!st.reduceMotion && avgAccuracy >= 90) {
          st.hitstopRemaining = 0.05;
        }
        const msg =
          avgAccuracy >= 92
            ? `${ID_STRINGS.minigames.soldering.perfect} (${avgAccuracy}%)`
            : `${ID_STRINGS.minigames.soldering.good} (${avgAccuracy}%)`;
        st.onCaption(`Sambungan solder matang sempurna (${avgAccuracy}%)`);
        st.onProgress(1, msg, 'good');

        const result: MiniGameResult = {
          accuracy: avgAccuracy,
          durationMs: Date.now() - st.startedAtMs,
          attempts: st.attempts,
          mistakes: st.mistakes,
          usedAssist: st.assistMode,
          skipped: false,
          flawless: st.mistakes === 0 && avgAccuracy >= 92,
        };
        st.onComplete(result, () => {
          if (!isPractice) {
            st.completeSolderingModule(module.id, avgAccuracy, true);
          }
        });
      } else if (st.temp < activeGold.min) {
        st.mistakes += 1;
        if (!isPractice) st.consumeSolderTin();
        SoundEngine.playErrorBuzz();
        st.onCaption('Sambungan dingin! Panaskan lagi sampai zona emas');
        st.onProgress(
          st.activePinIdx / pinCoords.length,
          ID_STRINGS.minigames.soldering.coldJoint,
          'warn'
        );
        st.temp = 0;
      } else {
        st.mistakes += 1;
        st.scorchMarks += 1;
        st.pool.spawn('SCORCH_EMBER', activePin.x, activePin.y, 12, st.reduceMotion);
        if (!st.reduceMotion) st.hitstopRemaining = 0.045;
        if (!isPractice) st.recordSolderOverheat();
        st.onCaption('Terlalu panas! Suhu lewat zona aman');
        st.onProgress(
          st.activePinIdx / pinCoords.length,
          ID_STRINGS.minigames.soldering.overheat,
          'bad'
        );
        st.temp = 0;
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      const coords = getCanvasCoords(canvas, e.clientX, e.clientY);
      stateRef.current.pointerX = clamp(coords.x, 12, width - 12);
      stateRef.current.pointerY = clamp(coords.y, 12, height - 12);
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      SoundEngine.unlock();
      const coords = getCanvasCoords(canvas, e.clientX, e.clientY);
      const st = stateRef.current;
      st.pointerX = clamp(coords.x, 12, width - 12);
      st.pointerY = clamp(coords.y, 12, height - 12);
      if (st.finished || st.isPaused) return;

      if (st.toggleHoldMode) {
        st.inputAdapter.setPointerActionDown(true);
        if (!st.inputAdapter.isActionActive()) {
          handleRelease();
        }
        return;
      }

      if (st.solderTinCount <= 0 && !st.practiceFreeTin) {
        SoundEngine.playErrorBuzz();
        st.onProgress(
          st.activePinIdx / pinCoords.length,
          ID_STRINGS.workbench.noSolderTin,
          'bad'
        );
        return;
      }
      st.isPointerDown = true;
    };

    const onPointerUp = () => {
      const st = stateRef.current;
      if (!st.toggleHoldMode && st.isPointerDown) {
        st.isPointerDown = false;
        handleRelease();
      }
    };

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointerup', onPointerUp);

    let cancelled = false;
    const draw = (now: number) => {
      if (cancelled) return;
      const st = stateRef.current;
      const paused = document.hidden || st.isBlackout || st.isPaused;
      const dt = paused ? 0 : Math.min(Math.max(0, (now - lastTime) / 1000), 0.05);
      lastTime = now;

      // Dukungan Keyboard InputAdapter: Panah/WASD menggerakkan solder, Q/E lompat ke pin aktif, Spasi/Enter tahan panas
      if (!paused && !st.finished) {
        const dir = st.inputAdapter.getDirection();
        if (dir.dx !== 0 || dir.dy !== 0) {
          st.pointerX = clamp(st.pointerX + dir.dx * 210 * dt, 12, width - 12);
          st.pointerY = clamp(st.pointerY + dir.dy * 210 * dt, 12, height - 12);
        }
        const rot = st.inputAdapter.consumeRotate();
        if (rot !== 0) {
          const targetPin = pinCoords[st.activePinIdx] ?? pinCoords[0];
          st.pointerX = targetPin.x;
          st.pointerY = targetPin.y;
        }
        const keyHold = st.inputAdapter.isActionActive();
        if (st.wasActionActive && !keyHold && !st.isPointerDown) {
          handleRelease();
        }
        st.wasActionActive = keyHold;
      }

      const isHolding = st.isPointerDown || st.inputAdapter.isActionActive();
      const hitstopActive = st.hitstopRemaining > 0;
      if (hitstopActive) {
        st.hitstopRemaining = Math.max(0, st.hitstopRemaining - dt);
      }

      if (st.jitterAmplitude > 0 && !st.finished && !hitstopActive && !paused) {
        st.jitterX =
          Math.sin(now * 0.028) * st.jitterAmplitude +
          (Math.random() - 0.5) * st.jitterAmplitude * 0.5;
        st.jitterY =
          Math.cos(now * 0.034) * st.jitterAmplitude +
          (Math.random() - 0.5) * st.jitterAmplitude * 0.5;
      } else if (!hitstopActive) {
        st.jitterX = 0;
        st.jitterY = 0;
      }

      if (!st.finished && !hitstopActive && !paused) {
        st.elapsed += dt;
      }

      const activePin = pinCoords[st.activePinIdx] ?? pinCoords[0];
      const activeGold = getGoldRange(st.elapsed);
      const tipX = st.pointerX + st.jitterX;
      const tipY = st.pointerY + st.jitterY;
      const distToPin = Math.hypot(tipX - activePin.x, tipY - activePin.y);
      const onPin = distToPin <= pinHitRadius;

      if (!st.finished && !hitstopActive && !paused) {
        if (isHolding && onPin && (st.solderTinCount > 0 || st.practiceFreeTin)) {
          st.temp = clamp(st.temp + getHeatSpeed() * dt, 0, 100);
          if (now - st.lastSizzleAt > 240) {
            st.lastSizzleAt = now;
            SoundEngine.playSolderSizzle();
          }
          if (Math.random() < 0.45) {
            st.pool.spawn(
              'SOLDER_SMOKE',
              activePin.x + (Math.random() - 0.5) * 10,
              activePin.y - 6,
              1,
              st.reduceMotion
            );
          }
          if (st.temp >= instance.overheatThreshold) {
            st.isPointerDown = false;
            st.inputAdapter.reset();
            st.wasActionActive = false;
            st.mistakes += 1;
            st.scorchMarks += 1;
            st.pool.spawn('SCORCH_EMBER', activePin.x, activePin.y, 12, st.reduceMotion);
            if (!st.reduceMotion) st.hitstopRemaining = 0.045;
            if (!isPractice) st.recordSolderOverheat();
            st.onCaption('Overheat! Timah terbakar di papan PCB');
            st.onProgress(
              st.activePinIdx / pinCoords.length,
              ID_STRINGS.minigames.soldering.overheat,
              'bad'
            );
            st.temp = 0;
          }
        } else {
          st.temp = clamp(st.temp - coolSpeed * dt, 0, 100);
        }
      }

      st.pool.update(dt);

      // Render papan PCB
      ctx.fillStyle = '#1E5631';
      ctx.fillRect(0, 0, width, height);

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

      ctx.strokeStyle = '#D99B38';
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(40, baseY);
      ctx.lineTo(width - 40, baseY);
      ctx.stroke();

      if (st.scorchMarks > 0) {
        ctx.fillStyle = `rgba(20, 14, 10, ${Math.min(0.65, st.scorchMarks * 0.25)})`;
        ctx.beginPath();
        ctx.arc(activePin.x, activePin.y, 36, 0, Math.PI * 2);
        ctx.fill();
      }

      for (let idx = 0; idx < pinCoords.length; idx++) {
        const pt = pinCoords[idx];
        const isCurrent = idx === st.activePinIdx && !st.finished;
        const isCompletedPin = idx < st.activePinIdx || st.finished;

        if (isCurrent) {
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pinHitRadius, 0, Math.PI * 2);
          ctx.strokeStyle = onPin ? '#4EF0D0' : 'rgba(245, 166, 35, 0.75)';
          ctx.lineWidth = 2;
          ctx.setLineDash([5, 4]);
          ctx.stroke();
          ctx.setLineDash([]);
        }

        const meltRatio = isCurrent ? clamp(st.temp / Math.max(1, activeGold.max), 0, 1.1) : 0;
        const meltRadius = isCurrent ? 11 + meltRatio * 10 : 12;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, meltRadius, 0, Math.PI * 2);
        ctx.fillStyle = isCompletedPin
          ? '#4EF0D0'
          : isCurrent && st.temp >= activeGold.min && st.temp <= activeGold.max
            ? '#E2E8F5'
            : isCurrent
              ? '#ADB8CC'
              : '#3A465C';
        ctx.fill();
        ctx.lineWidth = isCurrent ? 3 : 2;
        ctx.strokeStyle = isCurrent ? '#F5A623' : '#7A8599';
        ctx.stroke();

        if (isCompletedPin || (isCurrent && st.temp > 25)) {
          ctx.fillStyle = '#FFFDF5';
          ctx.fillRect(pt.x - 5, pt.y - 5, 3, 3);
        }

        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4, 0, Math.PI * 2);
        ctx.fillStyle = '#0F1423';
        ctx.fill();
      }

      st.pool.render(ctx);

      // Ujung solder retro membara
      ctx.save();
      ctx.translate(tipX, tipY);
      ctx.rotate(-0.45);
      ctx.fillStyle = 'rgba(8, 11, 20, 0.45)';
      ctx.fillRect(10, -2, 48, 12);
      ctx.fillStyle = '#1A3B3A';
      ctx.fillRect(28, -7, 30, 14);
      ctx.fillStyle = '#C87D1C';
      ctx.fillRect(12, -5, 16, 10);
      ctx.fillStyle = isHolding && onPin ? '#FFE099' : '#ADB8CC';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(13, -5);
      ctx.lineTo(13, 5);
      ctx.closePath();
      ctx.fill();
      if (isHolding && onPin) {
        ctx.fillStyle = 'rgba(245, 166, 35, 0.45)';
        ctx.beginPath();
        ctx.arc(2, 0, 9, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();

      // Bar suhu bergaya termometer retro
      const barX = 64;
      const barY = height - 46;
      const barW = width - 112;
      const barH = 18;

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
        st.temp > activeGold.max
          ? '#E05A47'
          : st.temp >= activeGold.min
            ? '#4EF0D0'
            : '#F5A623';
      ctx.fill();

      ctx.fillStyle = '#0F1423';
      ctx.fillRect(barX, barY, barW, barH);

      const gx = barX + (activeGold.min / 100) * barW;
      const gw = ((activeGold.max - activeGold.min) / 100) * barW;
      ctx.fillStyle = 'rgba(245, 166, 35, 0.32)';
      ctx.fillRect(gx, barY, gw, barH);
      ctx.strokeStyle = '#F5A623';
      ctx.lineWidth = 2;
      ctx.strokeRect(gx, barY, gw, barH);

      const ox = barX + (activeGold.max / 100) * barW;
      const ow = ((100 - activeGold.max) / 100) * barW;
      ctx.fillStyle = 'rgba(224, 90, 71, 0.32)';
      ctx.fillRect(ox, barY, ow, barH);

      const fillW = (st.temp / 100) * barW;
      ctx.fillStyle =
        st.temp >= activeGold.min && st.temp <= activeGold.max
          ? '#4EF0D0'
          : st.temp > activeGold.max
            ? '#E05A47'
            : '#EAE4D3';
      ctx.fillRect(barX, barY + 4, fillW, barH - 8);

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
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [instance, module.id, isPractice, spec.mutator]);

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#EAE4D3]/80">
        <span className="px-2 py-0.5 rounded bg-[#1A3B3A] border border-[#4EF0D0]/40 text-[#4EF0D0]">
          {practiceFreeTin ? 'Latihan: Timah Gratis' : `Timah: ${solderTin}x`}
        </span>
        <div className="flex flex-wrap gap-2">
          {jitterAmplitude > 0 && (
            <span className="text-[#E05A47]">({ID_STRINGS.focus.lowWarning})</span>
          )}
          {focusGoldBonus > 0 && (
            <span className="text-[#4EF0D0]">({ID_STRINGS.focus.highBonus})</span>
          )}
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={520}
        height={260}
        className="w-full rounded-lg border border-[#EAE4D3]/25 cursor-none select-none"
      />
      <p className="text-[11px] font-mono text-[#EAE4D3]/65">
        {ID_STRINGS.minigames.soldering.tempLabel}: tahan klik / Spasi saat di pin hingga Zona Emas (Q untuk pusatkan ke pin)
      </p>
    </div>
  );
}

export const SolderingMiniGameDef: MiniGameDefinition<
  SolderingInstance,
  { pinAccuracies: number[] }
> = {
  id: 'SOLDERING',
  displayName: ID_STRINGS.minigames.soldering.title,
  shortHint: ID_STRINGS.minigames.soldering.instruction,
  requiredTool: 'SOLDER',
  needsDiagnosisFirst: true,
  difficultyRange: [1, 3],
  variants: [
    { id: 'CLASSIC', label: 'Klasik', minDifficulty: 1, description: 'Solder satu pin utama dengan presisi zona emas.' },
    { id: 'SERIAL_PINS', label: 'Solder Beruntun', minDifficulty: 2, description: 'Solder beberapa kaki komponen berurutan.' },
    { id: 'DRIFTING_GOLD', label: 'Pin Bergeser', minDifficulty: 3, description: 'Zona suhu ideal bergerak pelan mengikuti ritme.' },
    { id: 'TIGHT_PINS', label: 'Pin Rapat', minDifficulty: 2, description: 'Deretan 4 pin jarak rapat tanpa menyentuh sebelah.' },
    { id: 'BROKEN_WIRE', label: 'Kabel Putus', minDifficulty: 1, description: 'Sambung dua ujung kabel terputus pada papan.' },
  ],
  assistOptions: ['Zona emas +45%', 'Laju panas lebih lambat', 'Zona berhenti bergeser'],
  tutorialSteps: [
    'Arahkan ujung solder ke pin bercahaya (atau tekan Q untuk memusatkan).',
    'Tahan klik kiri / Spasi hingga raksa naik masuk ke kotak Zona Emas.',
    'Lepas sebelum melewati batas merah agar tidak overheat.',
  ],
  captionAriaText: 'Mini-game Solder Presisi: panaskan timah ke Zona Emas lalu lepas.',
  requiredTools: ['SOLDER'],
  estimatedSeconds: 22,
  minDayUnlock: 1,
  canUseInPractice: true,
  canSkip: true,
  generate: generateSolderingInstance,
  computeAccuracy: computeSolderingAccuracy,
  Component: SolderingCanvas,
};

export function SolderingGame({
  module,
  onClose,
}: {
  module: RepairModule;
  onClose: () => void;
}) {
  return <MiniGameShell definition={SolderingMiniGameDef} module={module} onClose={onClose} />;
}
