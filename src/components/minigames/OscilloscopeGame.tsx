import { useEffect, useMemo, useRef, useState } from 'react';
import { Activity, X } from 'lucide-react';
import { WORKBENCH_BALANCE } from '../../data/balance';
import {
  calculateOscilloscopeAccuracy,
  calculateWaveAlignment,
  generateOscilloscopePuzzle,
  WaveParams,
} from '../../engine/OscilloscopeEngine';
import {
  computeMovingTargetWave,
  isMovingOscilloscopeTarget,
} from '../../engine/MiniGameVariationEngine';
import { SoundEngine } from '../../engine/SoundEngine';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { RepairModule } from '../../types/game';
import { clamp } from '../../utils/math';
import { ContextualHintBanner } from '../hud/ContextualHintBanner';

interface OscilloscopeGameProps {
  module: RepairModule;
  orderSeedOffset: number;
  onClose: () => void;
}

interface RotaryKnobProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  displayValue: string;
  disabled: boolean;
  onChange: (next: number) => void;
}

function RotaryKnob({
  label,
  value,
  min,
  max,
  step,
  displayValue,
  disabled,
  onChange,
}: RotaryKnobProps) {
  const dragRef = useRef<{ startY: number; startVal: number } | null>(null);
  const ratio = clamp((value - min) / Math.max(0.0001, max - min), 0, 1);
  const angle = -135 + ratio * 270;

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (!dragRef.current || disabled) return;
      const dy = dragRef.current.startY - e.clientY;
      const span = max - min;
      const nextRaw = dragRef.current.startVal + (dy / 130) * span;
      const snapped = Math.round(nextRaw / step) * step;
      onChange(clamp(Number(snapped.toFixed(3)), min, max));
    };

    const onPointerUp = () => {
      dragRef.current = null;
    };

    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [min, max, step, disabled, onChange]);

  return (
    <div className="flex flex-col items-center gap-1.5 bg-[#1A3B3A]/60 border border-[#EAE4D3]/15 rounded-lg p-3 min-w-[130px]">
      <div className="text-[11px] font-mono uppercase text-[#4EF0D0]">{label}</div>

      <div
        role="slider"
        aria-label={label}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuenow={value}
        tabIndex={0}
        onPointerDown={(e) => {
          if (disabled) return;
          SoundEngine.unlock();
          dragRef.current = { startY: e.clientY, startVal: value };
        }}
        onWheel={(e) => {
          if (disabled) return;
          e.preventDefault();
          const dir = e.deltaY < 0 ? 1 : -1;
          const next = clamp(Number((value + dir * step).toFixed(3)), min, max);
          onChange(next);
        }}
        onKeyDown={(e) => {
          if (disabled) return;
          if (e.key === 'ArrowRight' || e.key === 'ArrowUp') {
            e.preventDefault();
            onChange(clamp(Number((value + step).toFixed(3)), min, max));
          } else if (e.key === 'ArrowLeft' || e.key === 'ArrowDown') {
            e.preventDefault();
            onChange(clamp(Number((value - step).toFixed(3)), min, max));
          }
        }}
        className="w-16 h-16 rounded-full border-2 border-[#F5A623] bg-[#0F1423] relative cursor-ns-resize flex items-center justify-center shadow-[3px_3px_0_#080B14] select-none"
        title="Seret atas/bawah atau gulir mouse wheel"
      >
        <div className="absolute inset-1.5 rounded-full border border-[#4EF0D0]/30 pointer-events-none" />
        <div
          className="w-full h-full flex items-start justify-center pt-1.5"
          style={{ transform: `rotate(${angle}deg)` }}
        >
          <span className="w-2 h-4 rounded-sm bg-[#4EF0D0] shadow-[0_0_6px_#4EF0D0]" />
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={disabled}
          aria-label={`Kurangi ${label}`}
          onClick={() => onChange(clamp(Number((value - step).toFixed(3)), min, max))}
          className="min-w-[32px] min-h-[32px] rounded bg-[#0F1423] border border-[#EAE4D3]/25 text-xs font-mono hover:border-[#4EF0D0]"
        >
          -
        </button>
        <span className="font-mono text-xs font-bold text-[#EAE4D3] w-14 text-center">
          {displayValue}
        </span>
        <button
          type="button"
          disabled={disabled}
          aria-label={`Tambah ${label}`}
          onClick={() => onChange(clamp(Number((value + step).toFixed(3)), min, max))}
          className="min-w-[32px] min-h-[32px] rounded bg-[#0F1423] border border-[#EAE4D3]/25 text-xs font-mono hover:border-[#4EF0D0]"
        >
          +
        </button>
      </div>
    </div>
  );
}

export function OscilloscopeGame({
  module,
  orderSeedOffset,
  onClose,
}: OscilloscopeGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const seed = useGameStore((s) => s.seed);
  const reduceMotion = useGameStore((s) => s.settings.reduceMotion);
  const assistMode = useGameStore((s) => s.settings.assistMode);
  const perks = useGameStore((s) => s.perks);
  const oscToleranceBonus = ((perks.gelombang_jinak ?? 0) * 5);
  const isBlackout = useGameStore((s) => s.blackoutState.active);
  const completeOscilloscopeModule = useGameStore(
    (s) => s.completeOscilloscopeModule
  );

  const puzzle = useMemo(() => {
    const modHash = module.id
      .split('')
      .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
    return generateOscilloscopePuzzle(seed + orderSeedOffset + modHash, module.difficulty);
  }, [seed, orderSeedOffset, module.id, module.difficulty]);

  const [playerWave, setPlayerWave] = useState<WaveParams>(puzzle.initialPlayer);
  const [alignment, setAlignment] = useState<number>(() =>
    calculateWaveAlignment(puzzle.target, puzzle.initialPlayer)
  );
  const [lockProgress, setLockProgress] = useState(0);
  const [done, setDone] = useState(false);

  const effectiveLockThreshold = Math.max(
    80,
    WORKBENCH_BALANCE.oscilloscope.lockThresholdPercent -
      (assistMode ? 4 : 0) -
      oscToleranceBonus
  );
  const movingTarget = isMovingOscilloscopeTarget(module.difficulty, assistMode);
  const effectiveHoldSec = assistMode
    ? WORKBENCH_BALANCE.oscilloscope.lockHoldSeconds * 0.6
    : WORKBENCH_BALANCE.oscilloscope.lockHoldSeconds;

  const stateRef = useRef({
    playerWave: puzzle.initialPlayer,
    elapsed: 0,
    lockTimer: 0,
    done: false,
    reduceMotion,
    isBlackout,
    effectiveLockThreshold,
    effectiveHoldSec,
    lastUiAlign: -1,
    lastUiLock: -1,
    completeOscilloscopeModule,
    onClose,
  });

  stateRef.current.playerWave = playerWave;
  stateRef.current.reduceMotion = reduceMotion;
  stateRef.current.isBlackout = isBlackout;
  stateRef.current.effectiveLockThreshold = effectiveLockThreshold;
  stateRef.current.effectiveHoldSec = effectiveHoldSec;
  stateRef.current.completeOscilloscopeModule = completeOscilloscopeModule;
  stateRef.current.onClose = onClose;

  useEffect(() => {
    SoundEngine.startOscilloscopeStatic();
    return () => {
      SoundEngine.stopOscilloscopeStatic();
    };
  }, []);

  useEffect(() => {
    const align = calculateWaveAlignment(puzzle.target, playerWave);
    setAlignment(align);
    if (!stateRef.current.done) {
      SoundEngine.updateOscilloscopeStatic(align);
    }
  }, [puzzle.target, playerWave]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = 520;
    const height = 230;
    let rafId = 0;
    let lastTime = performance.now();
    let cancelled = false;

    const drawWave = (
      params: WaveParams,
      color: string,
      lineWidth: number,
      jitter: number
    ) => {
      ctx.strokeStyle = color;
      ctx.lineWidth = lineWidth;
      ctx.beginPath();
      const midY = height / 2;
      const ampPx = params.amplitude * (height * 0.36);

      for (let x = 0; x <= width; x += 4) {
        const t = (x / width) * Math.PI * 2;
        const noise = jitter > 0 ? (Math.random() - 0.5) * jitter : 0;
        const y =
          midY -
          ampPx * Math.sin(params.frequency * t + params.phase) +
          noise;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    };

    const draw = (now: number) => {
      if (cancelled) return;
      const pausedLoop = document.hidden || stateRef.current.isBlackout;
      const dt = pausedLoop ? 0 : Math.min(Math.max(0, (now - lastTime) / 1000), 0.05);
      lastTime = now;
      const st = stateRef.current;

      const activeTarget = computeMovingTargetWave(
        puzzle.target,
        st.elapsed,
        movingTarget,
        st.reduceMotion
      );
      const currentAlign = calculateWaveAlignment(activeTarget, st.playerWave);
      const roundedAlign = Math.round(currentAlign * 10) / 10;
      if (roundedAlign !== st.lastUiAlign) {
        st.lastUiAlign = roundedAlign;
        setAlignment(currentAlign);
      }

      if (!st.done) {
        st.elapsed += dt;
        if (currentAlign >= st.effectiveLockThreshold) {
          st.lockTimer = Math.min(st.effectiveHoldSec, st.lockTimer + dt);
          if (st.lockTimer >= st.effectiveHoldSec) {
            st.done = true;
            setDone(true);
            SoundEngine.stopOscilloscopeStatic();
            const accuracy = calculateOscilloscopeAccuracy(st.elapsed);
            st.completeOscilloscopeModule(module.id, accuracy);
            window.setTimeout(() => stateRef.current.onClose(), 550);
          }
        } else {
          st.lockTimer = Math.max(0, st.lockTimer - dt * 1.5);
        }
        const ratioPct = Math.round((st.lockTimer / st.effectiveHoldSec) * 100);
        if (ratioPct !== st.lastUiLock) {
          st.lastUiLock = ratioPct;
          setLockProgress(ratioPct / 100);
        }
      }

      // Layar CRT
      ctx.fillStyle = '#0B161B';
      ctx.fillRect(0, 0, width, height);

      // Grid CRT Cyan
      ctx.strokeStyle = 'rgba(78, 240, 208, 0.16)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= width; gx += 40) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = 0; gy <= height; gy += 38) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      // Garis tengah horizontal
      ctx.strokeStyle = 'rgba(78, 240, 208, 0.35)';
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.stroke();

      // Gelombang target phosphor hijau (dengan echo glow CRT halus)
      ctx.save();
      ctx.globalAlpha = 0.28;
      drawWave(activeTarget, '#4EF0D0', 7, 0);
      ctx.globalAlpha = 1;
      drawWave(activeTarget, '#4EF0D0', 2.5, 0);

      // Gelombang pemain amber (dengan sedikit jitter statis bila belum selaras)
      const jitter = st.reduceMotion || st.done ? 0 : (1 - currentAlign / 100) * 5;
      ctx.globalAlpha = 0.24;
      drawWave(st.playerWave, '#F5A623', 6, jitter);
      ctx.globalAlpha = 1;
      drawWave(st.playerWave, '#FFE099', 2.2, jitter);
      ctx.restore();

      // Bingkai CRT sudut gelap + scanlines halus
      ctx.strokeStyle = '#1A3B3A';
      ctx.lineWidth = 8;
      ctx.strokeRect(0, 0, width, height);
      ctx.fillStyle = 'rgba(0, 0, 0, 0.20)';
      for (let sy = 0; sy < height; sy += 3) {
        ctx.fillRect(0, sy, width, 1);
      }
      if (!cancelled) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw(lastTime);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, [puzzle.target, module.id, movingTarget]);

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-xl max-h-[92vh] overflow-y-auto rounded-xl border-2 border-[#4EF0D0] bg-[#0F1423] p-5 shadow-2xl animate-pop-in space-y-3">
        <div className="flex items-center justify-between border-b border-[#EAE4D3]/15 pb-2.5">
          <div>
            <div className="text-xs font-mono text-[#4EF0D0] flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5" />
              {ID_STRINGS.minigames.oscilloscope.title}
            </div>
            <h3 className="text-base font-bold text-[#F5A623]">
              {module.label}
              {movingTarget && (
                <span className="ml-2 px-1.5 py-0.5 rounded bg-[#1A3B3A] border border-[#4EF0D0]/45 text-[10px] font-mono text-[#4EF0D0]">
                  Gelombang Bergerak
                </span>
              )}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={done}
            className="p-1 rounded hover:bg-[#EAE4D3]/10 text-[#EAE4D3]"
            aria-label={ID_STRINGS.minigames.oscilloscope.cancel}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <p className="text-xs font-mono text-[#EAE4D3]/85">
          {done
            ? ID_STRINGS.minigames.oscilloscope.success
            : ID_STRINGS.minigames.oscilloscope.instruction}
        </p>

        {/* Status bar kesejajaran & lock timer */}
        <div className="grid grid-cols-2 gap-3 text-xs font-mono">
          <div className="rounded bg-[#1A3B3A]/70 border border-[#4EF0D0]/30 px-3 py-1.5 flex justify-between">
            <span>{ID_STRINGS.minigames.oscilloscope.alignmentLabel}</span>
            <strong
              className={
                alignment >= 95 ? 'text-[#4EF0D0]' : 'text-[#F5A623]'
              }
            >
              {alignment.toFixed(1)}%
            </strong>
          </div>

          <div className="rounded bg-[#1A3B3A]/70 border border-[#EAE4D3]/20 px-3 py-1.5 flex items-center gap-2">
            <span>{ID_STRINGS.minigames.oscilloscope.lockLabel}</span>
            <div className="flex-1 h-2 rounded-full bg-[#0F1423] overflow-hidden">
              <div
                className="h-full bg-[#4EF0D0] transition-all duration-75"
                style={{ width: `${Math.round(lockProgress * 100)}%` }}
              />
            </div>
          </div>
        </div>

        <ContextualHintBanner hintId="oscilloscope" />

        <canvas
          ref={canvasRef}
          width={520}
          height={230}
          className="w-full rounded-lg border-2 border-[#4EF0D0]/50 shadow-[0_0_20px_rgba(78,240,208,0.18)]"
        />

        {/* Knob putar */}
        <div className="flex items-center justify-center gap-4 pt-1">
          <RotaryKnob
            label={ID_STRINGS.minigames.oscilloscope.freqLabel}
            value={playerWave.frequency}
            min={1.0}
            max={5.0}
            step={0.25}
            displayValue={`${playerWave.frequency.toFixed(2)}Hz`}
            disabled={done}
            onChange={(frequency) =>
              setPlayerWave((prev) => ({ ...prev, frequency }))
            }
          />
          <RotaryKnob
            label={ID_STRINGS.minigames.oscilloscope.ampLabel}
            value={playerWave.amplitude}
            min={0.25}
            max={1.0}
            step={0.05}
            displayValue={`${Math.round(playerWave.amplitude * 100)}%`}
            disabled={done}
            onChange={(amplitude) =>
              setPlayerWave((prev) => ({ ...prev, amplitude }))
            }
          />
          {puzzle.knobCount === 3 && (
            <RotaryKnob
              label={ID_STRINGS.minigames.oscilloscope.phaseLabel}
              value={playerWave.phase}
              min={0}
              max={6.2}
              step={0.2}
              displayValue={`${playerWave.phase.toFixed(1)}rad`}
              disabled={done}
              onChange={(phase) =>
                setPlayerWave((prev) => ({ ...prev, phase }))
              }
            />
          )}
        </div>

        <div className="flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 rounded border border-[#EAE4D3]/25 hover:border-[#F5A623] text-xs font-mono text-[#EAE4D3]"
          >
            {ID_STRINGS.minigames.oscilloscope.cancel}
          </button>
        </div>
      </div>
    </div>
  );
}
