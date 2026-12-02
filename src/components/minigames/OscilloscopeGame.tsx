import { useEffect, useRef, useState } from 'react';
import { WORKBENCH_BALANCE } from '../../data/balance';
import {
  OscilloscopeInstance,
  computeOscilloscopeModuleAccuracy,
  generateOscilloscopeInstance,
} from '../../engine/games/ClassicMiniGamesEngine';
import { computeMovingTargetWave } from '../../engine/MiniGameVariationEngine';
import {
  WaveParams,
  calculateWaveAlignment,
} from '../../engine/OscilloscopeEngine';
import { SoundEngine } from '../../engine/SoundEngine';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { MiniGameResult, RepairModule } from '../../types/game';
import { clamp } from '../../utils/math';
import { MiniGameShell } from './core/MiniGameShell';
import type { MiniGameDefinition, MiniGameRenderProps } from './core/types';

interface RotaryKnobProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  displayValue: string;
  disabled: boolean;
  isSelected: boolean;
  onSelect: () => void;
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
  isSelected,
  onSelect,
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
    <div
      onClick={onSelect}
      className={`flex flex-col items-center gap-1.5 rounded-lg p-2.5 min-w-[125px] border transition-colors ${
        isSelected
          ? 'bg-[#1A3B3A] border-[#F5A623]'
          : 'bg-[#1A3B3A]/60 border-[#EAE4D3]/15'
      }`}
    >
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
          onSelect();
          dragRef.current = { startY: e.clientY, startVal: value };
        }}
        onWheel={(e) => {
          if (disabled) return;
          e.preventDefault();
          const dir = e.deltaY < 0 ? 1 : -1;
          onChange(clamp(Number((value + dir * step).toFixed(3)), min, max));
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
        className="relative w-14 h-14 rounded-full border-2 border-[#4EF0D0] bg-[#0F1423] shadow-inner cursor-ns-resize flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-[#F5A623]"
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
          className="min-w-[30px] min-h-[28px] rounded bg-[#0F1423] border border-[#EAE4D3]/25 text-xs font-mono hover:border-[#4EF0D0]"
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
          className="min-w-[30px] min-h-[28px] rounded bg-[#0F1423] border border-[#EAE4D3]/25 text-xs font-mono hover:border-[#4EF0D0]"
        >
          +
        </button>
      </div>
    </div>
  );
}

function OscilloscopeCanvas({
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
}: MiniGameRenderProps<OscilloscopeInstance>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const perks = useGameStore((s) => s.perks);
  const oscToleranceBonus = (perks.gelombang_jinak ?? 0) * 5;
  const isBlackout = useGameStore((s) => s.blackoutState.active);
  const completeOscilloscopeModule = useGameStore(
    (s) => s.completeOscilloscopeModule
  );

  const puzzle = instance.puzzle;
  const [playerWave, setPlayerWave] = useState<WaveParams>(puzzle.initialPlayer);
  const [alignment, setAlignment] = useState<number>(() =>
    calculateWaveAlignment(puzzle.target, puzzle.initialPlayer)
  );
  const [lockProgress, setLockProgress] = useState(0);
  const [done, setDone] = useState(false);
  const [activeKnobIdx, setActiveKnobIdx] = useState(0);

  const effectiveLockThreshold = Math.max(
    80,
    WORKBENCH_BALANCE.oscilloscope.lockThresholdPercent -
      (assistMode ? 4 : 0) -
      oscToleranceBonus
  );
  const movingTarget = instance.variant === 'MOVING_SIGNAL' && !assistMode;
  const effectiveHoldSec = assistMode
    ? WORKBENCH_BALANCE.oscilloscope.lockHoldSeconds * 0.6
    : WORKBENCH_BALANCE.oscilloscope.lockHoldSeconds;

  const stateRef = useRef({
    playerWave: puzzle.initialPlayer,
    elapsed: 0,
    lockTimer: 0,
    done: false,
    startedAtMs: Date.now(),
    attempts: 1,
    activeKnobIdx: 0,
    reduceMotion,
    isPaused,
    isBlackout,
    assistMode,
    movingTarget,
    effectiveLockThreshold,
    effectiveHoldSec,
    lastUiAlign: -1,
    lastUiLock: -1,
    inputAdapter,
    completeOscilloscopeModule,
    onProgress,
    onCaption,
    onComplete,
  });

  stateRef.current.playerWave = playerWave;
  stateRef.current.activeKnobIdx = activeKnobIdx;
  stateRef.current.reduceMotion = reduceMotion;
  stateRef.current.isPaused = isPaused;
  stateRef.current.isBlackout = isBlackout;
  stateRef.current.assistMode = assistMode;
  stateRef.current.movingTarget = movingTarget;
  stateRef.current.effectiveLockThreshold = effectiveLockThreshold;
  stateRef.current.effectiveHoldSec = effectiveHoldSec;
  stateRef.current.inputAdapter = inputAdapter;
  stateRef.current.completeOscilloscopeModule = completeOscilloscopeModule;
  stateRef.current.onProgress = onProgress;
  stateRef.current.onCaption = onCaption;
  stateRef.current.onComplete = onComplete;

  useEffect(() => {
    SoundEngine.startOscilloscopeStatic();
    return () => {
      SoundEngine.stopOscilloscopeStatic();
    };
  }, []);

  useEffect(() => {
    const align = calculateWaveAlignment(puzzle.target, playerWave);
    setAlignment(align);
    if (!stateRef.current.done && !isPaused) {
      SoundEngine.updateOscilloscopeStatic(align);
    }
  }, [puzzle.target, playerWave, isPaused]);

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

    const applyKnobDelta = (knobIdx: number, deltaDir: number) => {
      setPlayerWave((prev) => {
        if (knobIdx === 0) {
          return {
            ...prev,
            frequency: clamp(Number((prev.frequency + deltaDir * 0.25).toFixed(3)), 1.0, 5.0),
          };
        }
        if (knobIdx === 1) {
          return {
            ...prev,
            amplitude: clamp(Number((prev.amplitude + deltaDir * 0.05).toFixed(3)), 0.25, 1.0),
          };
        }
        return {
          ...prev,
          phase: clamp(Number((prev.phase + deltaDir * 0.2).toFixed(3)), 0, 6.2),
        };
      });
    };

    const draw = (now: number) => {
      if (cancelled) return;
      const st = stateRef.current;
      const pausedLoop = document.hidden || st.isBlackout || st.isPaused;
      const dt = pausedLoop ? 0 : Math.min(Math.max(0, (now - lastTime) / 1000), 0.05);
      lastTime = now;

      if (!pausedLoop && !st.done) {
        const rot = st.inputAdapter.consumeRotate();
        if (rot !== 0) {
          const nextIdx = (st.activeKnobIdx + rot + puzzle.knobCount) % puzzle.knobCount;
          st.activeKnobIdx = nextIdx;
          setActiveKnobIdx(nextIdx);
        }
        const step = st.inputAdapter.consumeStep();
        if (step.dx !== 0) {
          applyKnobDelta(st.activeKnobIdx, step.dx);
        } else if (step.dy !== 0) {
          applyKnobDelta(st.activeKnobIdx, -step.dy);
        }
      }

      const activeTarget = computeMovingTargetWave(
        puzzle.target,
        st.elapsed,
        st.movingTarget,
        st.reduceMotion
      );
      const currentAlign = calculateWaveAlignment(activeTarget, st.playerWave);
      const roundedAlign = Math.round(currentAlign * 10) / 10;
      if (roundedAlign !== st.lastUiAlign) {
        st.lastUiAlign = roundedAlign;
        setAlignment(currentAlign);
      }

      if (!st.done && !pausedLoop) {
        st.elapsed += dt;
        if (currentAlign >= st.effectiveLockThreshold) {
          st.lockTimer = Math.min(st.effectiveHoldSec, st.lockTimer + dt);
          if (st.lockTimer >= st.effectiveHoldSec) {
            st.done = true;
            setDone(true);
            SoundEngine.stopOscilloscopeStatic();
            const accuracy = computeOscilloscopeModuleAccuracy({
              elapsedSeconds: st.elapsed,
              alignment: currentAlign,
            });
            st.onCaption(`Gelombang terkunci selaras (${accuracy}%)`);
            st.onProgress(1, `Sinyal terkunci presisi (${accuracy}%)!`, 'good');

            const result: MiniGameResult = {
              accuracy,
              durationMs: Date.now() - st.startedAtMs,
              attempts: st.attempts,
              mistakes: 0,
              usedAssist: st.assistMode,
              skipped: false,
              flawless: accuracy >= 95,
            };
            st.onComplete(result, () => {
              if (!isPractice) {
                st.completeOscilloscopeModule(module.id, accuracy);
              }
            });
          }
        } else {
          st.lockTimer = Math.max(0, st.lockTimer - dt * 1.5);
        }
        const ratioPct = Math.round((st.lockTimer / st.effectiveHoldSec) * 100);
        if (ratioPct !== st.lastUiLock) {
          st.lastUiLock = ratioPct;
          setLockProgress(ratioPct / 100);
          st.onProgress(clamp(ratioPct / 100, 0, 0.99));
        }
      }

      ctx.fillStyle = '#0B161B';
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = 'rgba(78, 240, 208, 0.16)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= width; gx += 26) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }
      for (let gy = 0; gy <= height; gy += 23) {
        ctx.beginPath();
        ctx.moveTo(0, gy);
        ctx.lineTo(width, gy);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(234, 228, 211, 0.25)';
      ctx.beginPath();
      ctx.moveTo(0, height / 2);
      ctx.lineTo(width, height / 2);
      ctx.stroke();

      drawWave(activeTarget, '#F5A623', 2.5, 0);
      if (instance.secondaryTarget) {
        ctx.save();
        ctx.setLineDash([5, 5]);
        drawWave(instance.secondaryTarget, 'rgba(168, 85, 247, 0.7)', 1.8, 0);
        ctx.restore();
      }

      const jitter = st.reduceMotion ? 0 : Math.max(0, (95 - currentAlign) * 0.12);
      drawWave(st.playerWave, '#4EF0D0', 3, jitter);

      ctx.font = 'bold 11px monospace';
      ctx.fillStyle = '#F5A623';
      ctx.fillText('--- TARGET', 14, 20);
      ctx.fillStyle = '#4EF0D0';
      ctx.fillText('--- SINYALMU', 110, 20);
      if (st.done) {
        ctx.fillStyle = '#4EF0D0';
        ctx.font = 'bold 14px monospace';
        ctx.fillText('TERKUNCI!', width - 102, 24);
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
  }, [puzzle, module.id, isPractice]);

  return (
    <div className="space-y-2.5">
      <div className="grid grid-cols-2 gap-3 text-xs font-mono">
        <div className="rounded bg-[#1A3B3A]/70 border border-[#4EF0D0]/30 px-3 py-1.5 flex justify-between">
          <span>{ID_STRINGS.minigames.oscilloscope.alignmentLabel}</span>
          <strong className={alignment >= 95 ? 'text-[#4EF0D0]' : 'text-[#F5A623]'}>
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

      <canvas
        ref={canvasRef}
        width={520}
        height={220}
        className="w-full rounded-lg border-2 border-[#4EF0D0]/50 shadow-[0_0_20px_rgba(78,240,208,0.18)]"
      />

      <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
        <RotaryKnob
          label={ID_STRINGS.minigames.oscilloscope.freqLabel}
          value={playerWave.frequency}
          min={1.0}
          max={5.0}
          step={0.25}
          displayValue={`${playerWave.frequency.toFixed(2)}Hz`}
          disabled={done}
          isSelected={activeKnobIdx === 0}
          onSelect={() => setActiveKnobIdx(0)}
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
          isSelected={activeKnobIdx === 1}
          onSelect={() => setActiveKnobIdx(1)}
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
            isSelected={activeKnobIdx === 2}
            onSelect={() => setActiveKnobIdx(2)}
            onChange={(phase) =>
              setPlayerWave((prev) => ({ ...prev, phase }))
            }
          />
        )}
      </div>
      <p className="text-[11px] font-mono text-[#EAE4D3]/65 text-center">
        Q/E pindah knob aktif · Panah Kiri/Kanan ubah nilai · Drag/Scroll langsung di kenop
      </p>
    </div>
  );
}

export const OscilloscopeMiniGameDef: MiniGameDefinition<
  OscilloscopeInstance,
  { elapsedSeconds: number; alignment?: number }
> = {
  id: 'OSCILLOSCOPE',
  displayName: ID_STRINGS.minigames.oscilloscope.title,
  shortHint: ID_STRINGS.minigames.oscilloscope.instruction,
  requiredTool: 'MULTIMETER',
  needsDiagnosisFirst: true,
  difficultyRange: [1, 3],
  variants: [
    { id: 'CLASSIC', label: 'Klasik', minDifficulty: 1, description: 'Samakan frekuensi dan amplitudo gelombang.' },
    { id: 'MOVING_SIGNAL', label: 'Gelombang Bergerak', minDifficulty: 3, description: 'Gelombang target bergeser pelan, kunci saat selaras.' },
    { id: 'DUAL_CHANNEL', label: 'Dua Saluran', minDifficulty: 2, description: 'Sinkronisasi gelombang tambahan pada osiloskop.' },
  ],
  assistOptions: ['Ambang kunci lebih toleran (-4%)', 'Target gelombang berhenti bergeser', 'Waktu tahan lock lebih singkat'],
  tutorialSteps: [
    'Putar kenop Frekuensi (Hz) hingga jarak puncak gelombang sama dengan garis target.',
    'Putar kenop Amplitudo (%) agar tinggi gelombang cocok.',
    'Tahan keselarasan di atas 95% sejenak sampai indikator Terkunci penuh.',
  ],
  captionAriaText: 'Mini-game Kalibrasi Osiloskop: samakan gelombang cyan dengan target amber.',
  requiredTools: ['MULTIMETER'],
  estimatedSeconds: 24,
  minDayUnlock: 1,
  canUseInPractice: true,
  canSkip: true,
  generate: generateOscilloscopeInstance,
  computeAccuracy: computeOscilloscopeModuleAccuracy,
  Component: OscilloscopeCanvas,
};

export function OscilloscopeGame({
  module,
  orderSeedOffset,
  onClose,
}: {
  module: RepairModule;
  orderSeedOffset: number;
  onClose: () => void;
}) {
  return (
    <MiniGameShell
      definition={OscilloscopeMiniGameDef}
      module={module}
      orderSeedOffset={orderSeedOffset}
      onClose={onClose}
    />
  );
}
