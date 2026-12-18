import {
  Activity,
  Cable,
  Coffee,
  Cog,
  Compass,
  Cpu,
  Disc,
  Flame,
  GitBranch,
  HelpCircle,
  Palette,
  Pause,
  Play,
  Radio,
  RotateCcw,
  Search,
  SkipForward,
  Sparkles,
  Star,
  Syringe,
  Thermometer,
  Volume2,
  Wrench,
  X,
  ZapOff,
} from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { GAS_TERUS_BALANCE, MINIGAME_SHELL_BALANCE } from '../../../data/balance';
import { FeelPreset, getModuleFeelPreset } from '../../../data/feelPresets';
import { NIGHT_GUEST_MUTATOR_CATALOG } from '../../../engine/NightGuestEngine';
import { formatDateKey } from '../../../engine/DailyShiftEngine';
import { resolveTechniqueById } from '../../../engine/WorkshopStyleEngine';
import {
  computeModuleMasteryRank,
  getDailySpotlightModule,
  getMomentumMultiplier,
  shouldOfferGasTerus,
} from '../../../engine/MasteryEngine';
import { SoundEngine } from '../../../engine/SoundEngine';
import {
  buildGhostRecordKey,
  deltaAtTime,
  GhostRecorder,
  sampleGhostAtTime,
} from '../../../engine/GhostEngine';
import { loadGhostForPlayback } from '../../../engine/GhostStorage';
import { useGameStore } from '../../../store/useGameStore';
import {
  GhostReplayData,
  MiniGameResult,
  MiniGameType,
  ModuleSpec,
  RepairModule,
} from '../../../types/game';
import { clamp } from '../../../utils/math';
import { createSeededRng } from '../../../utils/rng';
import { UnifiedInputController } from './InputAdapter';
import type { MiniGameDefinition } from './types';

function hashString(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function getModuleIcon(type: MiniGameType) {
  switch (type) {
    case 'SOLDERING':
      return Flame;
    case 'COMPONENT_SWAP':
      return Syringe;
    case 'CIRCUIT_ROUTE':
      return Cable;
    case 'OSCILLOSCOPE':
      return Activity;
    case 'PROBE_HUNT':
      return Search;
    case 'COLOR_CODE':
      return Palette;
    case 'FLOW_TILES':
      return GitBranch;
    case 'BELT_PULLEY':
      return Disc;
    case 'GEAR_MESH':
      return Cog;
    case 'TUBE_WARMUP':
      return Cpu;
    case 'DISCHARGE':
      return ZapOff;
    case 'TUNER_DIAL':
      return Radio;
    case 'REFLOW':
      return Thermometer;
    case 'TWEEZER_SALVAGE':
      return Wrench;
    case 'LENS_WIPE':
    case 'RUST_SCRUB':
      return Sparkles;
    case 'COIL_WINDING':
      return Disc;
    case 'BREW':
      return Coffee;
    case 'SCAVENGE':
      return Compass;
  }
}

function computeStarCount(accuracy: number): 1 | 2 | 3 {
  if (accuracy >= MINIGAME_SHELL_BALANCE.resultStepStars.threeStars) return 3;
  if (accuracy >= MINIGAME_SHELL_BALANCE.resultStepStars.twoStars) return 2;
  return 1;
}

function pickResultMicrocopy(result: MiniGameResult): string {
  if (result.skipped) return 'Dilewati aman — bengkel tidak menghukum hari yang pelan.';
  if (result.flawless && result.accuracy >= 95) {
    return 'Bersih, presisi, tanpa satu percikan pun. Kucing Baut sampai ikut mengangguk.';
  }
  if (result.accuracy >= 85) return 'Rapi seperti baru keluar dari buku manual.';
  if (result.accuracy >= 65) return 'Bukan karya pameran, tapi cukup tangguh menerjang hujan malam ini.';
  return 'Agak berliku jalannya, namun barang ini tetap kembali menyala.';
}

export interface MiniGameShellProps<TInstance = unknown, TRawInput = never> {
  definition: MiniGameDefinition<TInstance, TRawInput>;
  module: RepairModule;
  orderSeedOffset?: number;
  isPractice?: boolean;
  ghostEligible?: boolean;
  externalGhostReplay?: GhostReplayData | null;
  externalGhostLabel?: string;
  feelOverride?: Partial<FeelPreset>;
  onComplete?: (result: MiniGameResult) => void;
  onClose: () => void;
}

export function MiniGameShell<TInstance = unknown, TRawInput = never>({
  definition,
  module,
  orderSeedOffset = 0,
  isPractice = false,
  ghostEligible = false,
  externalGhostReplay = null,
  externalGhostLabel,
  feelOverride,
  onComplete,
  onClose,
}: MiniGameShellProps<TInstance, TRawInput>) {
  const seed = useGameStore((s) => s.seed);
  const day = useGameStore((s) => s.day);
  const settings = useGameStore((s) => s.settings);
  const modulesSeen = useGameStore((s) => s.modulesSeen);
  const hintsSeen = useGameStore((s) => s.hintsSeen);
  const ghostSettings = useGameStore((s) => s.ghostSettings);
  const markHintSeen = useGameStore((s) => s.markHintSeen);
  const markModuleSeen = useGameStore((s) => s.markModuleSeen);
  const completeModuleWithResult = useGameStore((s) => s.completeModuleWithResult);
  const completeGasTerusChallenge = useGameStore((s) => s.completeGasTerusChallenge);
  const recordPersonalAndGhostRun = useGameStore((s) => s.recordPersonalAndGhostRun);
  const momentumStreak = useGameStore((s) => s.momentumStreak);
  const equippedTechniques = useGameStore((s) => s.equippedTechniques);
  const masteryXpMap = useGameStore((s) => s.masteryXp);

  const activeTechId = equippedTechniques?.[definition.id];
  const activeTech = resolveTechniqueById(activeTechId);
  const modMasteryRank = computeModuleMasteryRank(masteryXpMap?.[definition.id] ?? 0);
  const dailySpotlight = useMemo(() => getDailySpotlightModule(formatDateKey()), []);
  const isSpotlightModule = dailySpotlight.moduleType === definition.id;
  const activeFeel = useMemo(
    () => ({ ...getModuleFeelPreset(definition.id), ...(feelOverride ?? {}) }),
    [definition.id, feelOverride]
  );

  const introHintKey = `mod_intro_${definition.id}`;
  const shouldOfferFirstIntro =
    !isPractice &&
    settings.hintsEnabled &&
    !modulesSeen.includes(definition.id) &&
    !hintsSeen.includes(introHintKey);

  const [introDismissed, setIntroDismissed] = useState(false);
  const [introStepIdx, setIntroStepIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [localAssist, setLocalAssist] = useState(settings.assistMode);
  const [usedAssistEver, setUsedAssistEver] = useState(settings.assistMode);
  const [resetNonce, setResetNonce] = useState(0);
  const [progress, setProgress] = useState(0);
  const [statusText, setStatusText] = useState(definition.shortHint);
  const [statusTone, setStatusTone] = useState<'normal' | 'good' | 'warn' | 'bad'>('normal');
  const [audioCaption, setAudioCaption] = useState('');
  const [showTutorialTips, setShowTutorialTips] = useState(false);
  const [resultState, setResultState] = useState<MiniGameResult | null>(null);
  const [gasTerusPhase, setGasTerusPhase] = useState<'IDLE' | 'OFFER' | 'PLAYING' | 'DONE'>('IDLE');
  const [gasCursorPos, setGasCursorPos] = useState(15);
  const [gasTimerSec, setGasTimerSec] = useState<number>(GAS_TERUS_BALANCE.bonusDurationSec);
  const [gasWon, setGasWon] = useState<boolean | null>(null);
  const [untangledWire, setUntangledWire] = useState(false);
  const [untangledCrossWire, setUntangledCrossWire] = useState(false);
  const [spotlightPos, setSpotlightPos] = useState({ x: 50, y: 50 });
  const [ghostOutcomeBadge, setGhostOutcomeBadge] = useState<{
    isNewBest: boolean;
    beatGhost: boolean;
  } | null>(null);
  const [ghostTickMs, setGhostTickMs] = useState(0);

  const mountedAtRef = useRef<number>(Date.now());
  const ghostRecorderRef = useRef<GhostRecorder | null>(null);
  const ghostReplayRef = useRef<GhostReplayData | null>(null);
  const onCloseRef = useRef(onClose);
  const onCompleteRef = useRef(onComplete);
  onCloseRef.current = onClose;
  onCompleteRef.current = onComplete;

  const inputControllerRef = useRef<UnifiedInputController>(new UnifiedInputController());
  const inputHandle = useMemo(() => inputControllerRef.current.getHandle(), []);

  useEffect(() => {
    inputControllerRef.current.setToggleHoldMode(settings.toggleHoldMode);
  }, [settings.toggleHoldMode]);

  useEffect(() => {
    mountedAtRef.current = Date.now();
    inputControllerRef.current.reset();
    setProgress(0);
    setStatusText(definition.shortHint);
    setStatusTone('normal');
    setResultState(null);
    setGasTerusPhase('IDLE');
    setGasWon(null);
    setUntangledWire(false);
    setUntangledCrossWire(false);
    setGhostOutcomeBadge(null);
    setGhostTickMs(0);
    if (!isPractice) {
      markModuleSeen(definition.id);
    }
  }, [definition, module.id, resetNonce, isPractice, markModuleSeen]);

  // Spec deterministik per modul & seed
  const activeNightGuestMutator =
    settings.zenMode || localAssist ? undefined : module.nightGuestMutator;

  const spec: ModuleSpec = useMemo(() => {
    const resolvedSeed =
      module.moduleSeed ?? seed + orderSeedOffset + hashString(module.id) + module.difficulty * 97;
    return {
      type: definition.id,
      variant: module.variant ?? definition.variants[0]?.id,
      difficulty: module.difficulty,
      seed: resolvedSeed,
      mutator: settings.zenMode ? undefined : module.mutator,
      nightGuestMutator: activeNightGuestMutator,
      partsRequired: module.requiredPart ? [module.requiredPart] : undefined,
    };
  }, [
    activeNightGuestMutator,
    definition.id,
    definition.variants,
    module.difficulty,
    module.id,
    module.moduleSeed,
    module.mutator,
    module.requiredPart,
    orderSeedOffset,
    seed,
    settings.zenMode,
  ]);

  useEffect(() => {
    if (externalGhostReplay) {
      ghostRecorderRef.current = null;
      ghostReplayRef.current = externalGhostReplay;
      return;
    }
    if (!ghostEligible) {
      ghostRecorderRef.current = null;
      ghostReplayRef.current = null;
      return;
    }
    const v = spec.variant ?? 'CLASSIC';
    ghostRecorderRef.current = new GhostRecorder({
      seed: spec.seed,
      moduleType: definition.id,
      variant: v,
      recordedAtDay: day,
    });
    const gKey = buildGhostRecordKey(definition.id, v, spec.seed);
    ghostReplayRef.current = ghostSettings.enabled
      ? loadGhostForPlayback(gKey, ghostSettings.mode)
      : null;
  }, [day, definition.id, externalGhostReplay, ghostEligible, ghostSettings.enabled, ghostSettings.mode, resetNonce, spec.seed, spec.variant]);

  useEffect(() => {
    const hasReplay = Boolean(externalGhostReplay) || (ghostEligible && ghostSettings.enabled && Boolean(ghostReplayRef.current));
    if (!hasReplay || isPaused || resultState) {
      return;
    }
    const id = window.setInterval(() => {
      setGhostTickMs(Math.max(0, Date.now() - mountedAtRef.current));
    }, 80);
    return () => window.clearInterval(id);
  }, [externalGhostReplay, ghostEligible, ghostSettings.enabled, isPaused, resetNonce, resultState]);

  // Binding keyboard terpadu pada shell (Arrow/WASD, Enter/Space, Q/E, Escape)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (resultState) {
        if (gasTerusPhase === 'PLAYING' && (e.key === ' ' || e.key === 'Enter')) {
          e.preventDefault();
          const hit = gasCursorPos >= 36 && gasCursorPos <= 64;
          const updatedAcc = completeGasTerusChallenge(module.id, hit);
          setGasWon(hit);
          setGasTerusPhase('DONE');
          setResultState((prev) => (prev ? { ...prev, accuracy: updatedAcc } : prev));
          return;
        }
        if (gasTerusPhase === 'IDLE' || gasTerusPhase === 'DONE') {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onCloseRef.current();
          }
        }
        return;
      }
      if (isPaused) return;

      const activeTag = document.activeElement?.tagName;
      if (activeTag === 'INPUT' || activeTag === 'TEXTAREA') return;

      const res = inputControllerRef.current.handleKeyDown(e.key, e.code);
      if (res.handled && (e.key.startsWith('Arrow') || e.key === ' ')) {
        // Jangan biarkan Scroll/Button focus terpicu tidak sengaja saat main di canvas
        if (activeTag !== 'BUTTON' && activeTag !== 'SELECT') {
          e.preventDefault();
        }
      }
    };

    const onKeyUp = (e: KeyboardEvent) => {
      inputControllerRef.current.handleKeyUp(e.key, e.code);
    };

    const onBlur = () => {
      inputControllerRef.current.reset();
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [isPaused, resultState, gasTerusPhase, gasCursorPos, completeGasTerusChallenge, module.id]);

  const instance = useMemo(() => {
    const rng = createSeededRng(spec.seed);
    return definition.generate(spec, rng);
  }, [definition, spec]);

  const variantMeta = useMemo(
    () => definition.variants.find((v) => v.id === spec.variant),
    [definition.variants, spec.variant]
  );

  const handleProgress = useCallback(
    (
      ratio: number,
      text?: string,
      tone: 'normal' | 'good' | 'warn' | 'bad' = 'normal'
    ) => {
      setProgress(clamp(ratio, 0, 1));
      if (typeof text === 'string' && text.length > 0) {
        setStatusText(text);
        setStatusTone(tone);
      }
    },
    []
  );

  const handleCaption = useCallback((caption: string) => {
    setAudioCaption(caption);
  }, []);

  const handleComplete = useCallback(
    (rawResult: MiniGameResult, storeCommit?: () => void) => {
      if (resultState) return;
      const finalResult: MiniGameResult = {
        ...rawResult,
        usedAssist: rawResult.usedAssist || usedAssistEver,
        durationMs: Math.max(200, rawResult.durationMs || Date.now() - mountedAtRef.current),
      };
      setProgress(1);
      setResultState(finalResult);
      if (!finalResult.skipped) {
        SoundEngine.playLedgerTick(clamp(finalResult.accuracy / 100, 0.2, 1));
      }
      const canOfferGas = shouldOfferGasTerus({
        accuracy: finalResult.accuracy,
        usedAssist: finalResult.usedAssist,
        skipped: finalResult.skipped,
        assistMode: settings.assistMode,
        zenMode: settings.zenMode,
        gasTerusEnabled: settings.gasTerusEnabled,
        isPractice,
      });
      setGasTerusPhase(canOfferGas ? 'OFFER' : 'IDLE');
      const ghostData = ghostRecorderRef.current
        ? ghostRecorderRef.current.finish({
            accuracy: finalResult.accuracy,
            durationMs: finalResult.durationMs,
            flawless: finalResult.flawless,
          })
        : null;
      const badge = recordPersonalAndGhostRun({
        moduleType: definition.id,
        variant: spec.variant ?? 'CLASSIC',
        seed: spec.seed,
        result: finalResult,
        ghostRunData: ghostEligible ? ghostData : null,
      });
      setGhostOutcomeBadge(badge);
      if (storeCommit) {
        storeCommit();
        if (!isPractice) {
          completeModuleWithResult(module.id, finalResult, { preservePartMeta: true });
        }
      } else if (!isPractice) {
        completeModuleWithResult(module.id, finalResult);
      }
      onCompleteRef.current?.(finalResult);
    },
    [
      completeModuleWithResult,
      definition.id,
      ghostEligible,
      isPractice,
      module.id,
      recordPersonalAndGhostRun,
      resultState,
      spec.seed,
      spec.variant,
      usedAssistEver,
    ]
  );

  const handleSkip = () => {
    if (!definition.canSkip || resultState) return;
    SoundEngine.playSwitchClick();
    const skipResult: MiniGameResult = {
      accuracy: MINIGAME_SHELL_BALANCE.skipMaxAccuracy,
      durationMs: Math.max(200, Date.now() - mountedAtRef.current),
      attempts: 1,
      mistakes: 0,
      usedAssist: usedAssistEver,
      skipped: true,
      flawless: false,
    };
    setProgress(1);
    setResultState(skipResult);
    if (!isPractice) {
      completeModuleWithResult(module.id, skipResult);
    }
    onCompleteRef.current?.(skipResult);
  };

  // Tutup otomatis sebentar setelah hasil tampil (kecuali Gas Terus sedang ditawarkan/aktif)
  useEffect(() => {
    if (!resultState || gasTerusPhase === 'OFFER' || gasTerusPhase === 'PLAYING') return;
    const delay = settings.reduceMotion ? 600 : 1000;
    const timer = window.setTimeout(() => {
      onCloseRef.current();
    }, delay);
    return () => window.clearTimeout(timer);
  }, [resultState, gasTerusPhase, settings.reduceMotion]);

  // Loop mikro Gas Terus (<= 10 detik, opsional tanpa penalti)
  useEffect(() => {
    if (gasTerusPhase !== 'PLAYING') return;
    let dir = 1;
    let pos = 12;
    let rem: number = GAS_TERUS_BALANCE.bonusDurationSec;
    setGasCursorPos(pos);
    setGasTimerSec(rem);
    const id = window.setInterval(() => {
      pos += dir * (settings.reduceMotion ? 5.5 : 4.2);
      if (pos >= 94) {
        pos = 94;
        dir = -1;
      } else if (pos <= 6) {
        pos = 6;
        dir = 1;
      }
      rem = Math.max(0, rem - 0.04);
      setGasCursorPos(Math.round(pos));
      setGasTimerSec(Number(rem.toFixed(1)));
      if (rem <= 0) {
        const updatedAcc = completeGasTerusChallenge(module.id, false);
        setGasWon(false);
        setGasTerusPhase('DONE');
        setResultState((prev) => (prev ? { ...prev, accuracy: updatedAcc } : prev));
      }
    }, 40);
    return () => window.clearInterval(id);
  }, [gasTerusPhase, settings.reduceMotion, completeGasTerusChallenge, module.id]);

  const Icon = getModuleIcon(definition.id);
  const Component = definition.Component;

  const statusToneClass =
    statusTone === 'good'
      ? 'text-[#4EF0D0]'
      : statusTone === 'warn'
        ? 'text-[#F5A623]'
        : statusTone === 'bad'
          ? 'text-[#E05A47]'
          : 'text-[#EAE4D3]/85';

  const starCount = resultState ? computeStarCount(resultState.accuracy) : 0;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`${definition.displayName}: ${module.label}`}
      data-color-mode={settings.colorMode}
    >
      <div
        className={`w-full max-w-xl max-h-[94vh] overflow-y-auto rounded-xl border-2 border-[#F5A623] bg-[#0F1423] p-4 sm:p-5 shadow-2xl space-y-3 ${
          settings.reduceMotion ? '' : 'animate-pop-in'
        }`}
        style={
          settings.reduceMotion
            ? undefined
            : { animationDuration: `${activeFeel.introDurationMs}ms` }
        }
      >
        {/* Header Seragam */}
        <div className="flex flex-wrap items-start justify-between gap-2 border-b border-[#EAE4D3]/15 pb-2.5">
          <div className="min-w-0">
            <div className="text-xs font-mono text-[#4EF0D0] flex flex-wrap items-center gap-1.5">
              <Icon className="w-3.5 h-3.5 shrink-0" />
              <span>{definition.displayName}</span>
              {variantMeta && variantMeta.id !== 'CLASSIC' && (
                <span className="px-1.5 py-0.5 rounded bg-[#1A3B3A] border border-[#4EF0D0]/45 text-[10px] text-[#4EF0D0]">
                  {variantMeta.label}
                </span>
              )}
              {spec.mutator && (
                <span className="px-1.5 py-0.5 rounded bg-[#521C29] border border-[#E05A47]/70 text-[10px] text-[#FFC4A8]">
                  Kondisi: {spec.mutator}
                </span>
              )}
              {spec.nightGuestMutator && (
                <span
                  className="px-1.5 py-0.5 rounded bg-[#1E2346] border border-[#89DCEB]/60 text-[10px] text-[#89DCEB]"
                  title={NIGHT_GUEST_MUTATOR_CATALOG[spec.nightGuestMutator].captionText}
                >
                  02:00: {NIGHT_GUEST_MUTATOR_CATALOG[spec.nightGuestMutator].label}
                </span>
              )}
              <span className="px-1.5 py-0.5 rounded bg-[#161B2C] border border-[#EAE4D3]/20 text-[10px] text-[#EAE4D3]/80">
                Peringkat {modMasteryRank}/5
              </span>
              {activeTech && (
                <span className="px-1.5 py-0.5 rounded bg-[#272042] border border-[#B392F0]/50 text-[10px] text-[#E2CCFF]">
                  Teknik: {activeTech.name}
                </span>
              )}
              {isSpotlightModule && (
                <span className="px-1.5 py-0.5 rounded bg-[#3A280A] border border-[#F5A623]/60 text-[10px] text-[#F5A623]">
                  Sorotan +25% XP
                </span>
              )}
              {!isPractice && momentumStreak > 0 && (
                <span className="px-1.5 py-0.5 rounded bg-[#1E3B2E] border border-[#4EF0D0]/60 text-[10px] text-[#4EF0D0]">
                  Momentum ×{getMomentumMultiplier(momentumStreak).toFixed(1)}
                </span>
              )}
              {settings.zenMode && (
                <span className="px-1.5 py-0.5 rounded bg-[#1E5631] border border-[#4EF0D0]/45 text-[10px] text-[#EAE4D3]">
                  Zen
                </span>
              )}
              {isPractice && (
                <span className="px-1.5 py-0.5 rounded bg-[#28365C] border border-[#4EF0D0]/40 text-[10px] text-[#EAE4D3]">
                  Latihan
                </span>
              )}
            </div>
            <h3 className="text-base font-bold text-[#F5A623] truncate">{module.label}</h3>
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                SoundEngine.playSwitchClick();
                setIsPaused((p) => !p);
              }}
              disabled={Boolean(resultState)}
              className="px-2 py-1 rounded border border-[#EAE4D3]/25 bg-[#19223B] hover:border-[#4EF0D0] text-[11px] font-mono text-[#EAE4D3] inline-flex items-center gap-1 disabled:opacity-40"
              aria-label={isPaused ? 'Lanjut modul' : 'Jeda modul'}
            >
              {isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
              <span>{isPaused ? 'Lanjut' : 'Jeda'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                SoundEngine.playSwitchClick();
                setIsPaused(false);
                setResetNonce((n) => n + 1);
              }}
              disabled={Boolean(resultState)}
              className="px-2 py-1 rounded border border-[#EAE4D3]/25 bg-[#19223B] hover:border-[#F5A623] text-[11px] font-mono text-[#EAE4D3] inline-flex items-center gap-1 disabled:opacity-40"
              aria-label="Reset modul"
            >
              <RotateCcw className="w-3 h-3" />
              <span>Reset</span>
            </button>

            <button
              type="button"
              onClick={() => {
                SoundEngine.playSwitchClick();
                setLocalAssist((prev) => {
                  const next = !prev;
                  if (next) setUsedAssistEver(true);
                  return next;
                });
              }}
              disabled={Boolean(resultState)}
              className={`px-2 py-1 rounded border text-[11px] font-mono inline-flex items-center gap-1 disabled:opacity-40 ${
                localAssist
                  ? 'bg-[#1E5631] border-[#4EF0D0] text-[#4EF0D0]'
                  : 'bg-[#19223B] border-[#EAE4D3]/25 text-[#EAE4D3]/80 hover:border-[#4EF0D0]'
              }`}
              aria-pressed={localAssist}
            >
              <span>Assist: {localAssist ? 'ON' : 'OFF'}</span>
            </button>

            {definition.canSkip && (
              <button
                type="button"
                onClick={handleSkip}
                disabled={Boolean(resultState)}
                className="px-2 py-1 rounded border border-[#F5A623]/40 bg-[#4D2D18]/60 hover:bg-[#4D2D18] text-[11px] font-mono text-[#FFE099] inline-flex items-center gap-1 disabled:opacity-40"
                title={`Lewati modul (akurasi dibatasi maks ${MINIGAME_SHELL_BALANCE.skipMaxAccuracy}%)`}
              >
                <SkipForward className="w-3 h-3" />
                <span>Lewati</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowTutorialTips((v) => !v)}
              className="p-1 rounded border border-[#EAE4D3]/20 hover:border-[#4EF0D0] text-[#EAE4D3]/80"
              aria-label="Panduan langkah modul"
              title="Panduan singkat modul"
            >
              <HelpCircle className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={() => onCloseRef.current()}
              className="p-1 rounded hover:bg-[#EAE4D3]/10 text-[#EAE4D3]"
              aria-label="Tutup modul"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Bar Kemajuan Seragam */}
        <div className="space-y-1">
          <div className="h-1.5 w-full rounded-full bg-[#19223B] overflow-hidden border border-[#EAE4D3]/15">
            <div
              className="h-full bg-[#4EF0D0] transition-all duration-150"
              style={{ width: `${Math.round(clamp(progress, 0, 1) * 100)}%` }}
            />
          </div>
          <p
            aria-live="polite"
            className={`text-xs font-mono min-h-[18px] ${statusToneClass}`}
          >
            {statusText}
          </p>
        </div>

        {showTutorialTips && definition.tutorialSteps.length > 0 && (
          <div className="rounded-lg border border-[#4EF0D0]/35 bg-[#19223B]/90 px-3 py-2 text-xs text-[#EAE4D3] space-y-1">
            <div className="font-mono font-bold text-[#4EF0D0]">
              Langkah Cepat:
            </div>
            <ol className="list-decimal list-inside space-y-0.5 text-[11px] text-[#EAE4D3]/85">
              {definition.tutorialSteps.map((step, idx) => (
                <li key={idx}>{step}</li>
              ))}
            </ol>
          </div>
        )}

        {settings.captionsEnabled && (audioCaption || spec.nightGuestMutator === 'SENYAP') && (
          <div className="px-2.5 py-1 rounded bg-[#19223B] border border-[#4EF0D0]/35 text-[11px] font-mono text-[#4EF0D0] flex items-center gap-1.5">
            <Volume2 className="w-3.5 h-3.5 shrink-0" />
            <span>
              [Audio]{' '}
              {audioCaption ||
                (spec.nightGuestMutator
                  ? NIGHT_GUEST_MUTATOR_CATALOG[spec.nightGuestMutator].captionText
                  : '')}
            </span>
          </div>
        )}

        {/* Area Interaksi Modul */}
        {(() => {
          const activeGhost =
            externalGhostReplay ??
            (ghostEligible && ghostSettings.enabled ? ghostReplayRef.current : null);
          const ghostSample = activeGhost
            ? sampleGhostAtTime(activeGhost, ghostTickMs)
            : null;
          const ghostDelta =
            activeGhost && !resultState
              ? deltaAtTime(ghostTickMs, progress, activeGhost.durationMs)
              : null;

          const recordPointer = (
            e: React.PointerEvent<HTMLDivElement>,
            ev: 'MOVE' | 'DOWN' | 'UP'
          ) => {
            if (!ghostRecorderRef.current || resultState || isPaused) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const nx = ((e.clientX - rect.left) / Math.max(1, rect.width)) * 480;
            const ny = ((e.clientY - rect.top) / Math.max(1, rect.height)) * 250;
            ghostRecorderRef.current.record(
              nx,
              ny,
              Math.max(0, Date.now() - mountedAtRef.current),
              ev
            );
          };

          return (
            <div
              onPointerDown={(e) => recordPointer(e, 'DOWN')}
              onPointerUp={(e) => recordPointer(e, 'UP')}
              onPointerMove={(e) => {
                recordPointer(e, 'MOVE');
                if (spec.mutator !== 'REMANG') return;
                const rect = e.currentTarget.getBoundingClientRect();
                setSpotlightPos({
                  x: ((e.clientX - rect.left) / Math.max(1, rect.width)) * 100,
                  y: ((e.clientY - rect.top) / Math.max(1, rect.height)) * 100,
                });
              }}
              className={`relative ${
                spec.mutator === 'MEJA_GOYANG' && !settings.reduceMotion && !isPaused
                  ? 'animate-wobble-subtle'
                  : ''
              } ${
                spec.nightGuestMutator === 'NOCTURNE_RINGAN'
                  ? 'ring-1 ring-[#89DCEB]/45 rounded-lg'
                  : spec.nightGuestMutator === 'DETAK_LAMPU'
                    ? settings.reduceMotion
                      ? 'ring-1 ring-[#FFE099]/40 rounded-lg'
                      : 'ring-1 ring-[#FFE099]/55 rounded-lg transition-shadow duration-1000'
                    : spec.nightGuestMutator === 'REKAMAN_USANG'
                      ? 'ring-1 ring-[#D8A47F]/45 rounded-lg'
                      : ''
              }`}
            >
              {ghostDelta && (
                <div
                  className={`mb-1.5 px-2.5 py-1 rounded border text-[11px] font-mono flex items-center justify-between ${
                    ghostDelta.isAhead
                      ? 'bg-[#122D2D] border-[#4EF0D0]/60 text-[#4EF0D0]'
                      : 'bg-[#2A1D12] border-[#F5A623]/60 text-[#F5A623]'
                  }`}
                >
                  <span>
                    {externalGhostLabel
                      ? `Hantu ${externalGhostLabel}: `
                      : `Hantu (${ghostSettings.mode === 'BEST' ? 'Rekor' : 'Terakhir'}): `}
                    <strong>{ghostDelta.label}</strong>
                  </span>
                  {settings.captionsEnabled && (
                    <span className="text-[10px] opacity-85">{ghostDelta.caption}</span>
                  )}
                </div>
              )}

              {ghostSample && !resultState && !ghostSample.finished && (
                <svg
                  viewBox="0 0 480 250"
                  className="absolute inset-0 w-full h-full pointer-events-none z-20"
                  aria-hidden="true"
                >
                  {ghostSettings.showTrail &&
                    !settings.reduceMotion &&
                    ghostSample.trail.length > 1 && (
                      <polyline
                        fill="none"
                        stroke="rgba(78, 240, 208, 0.35)"
                        strokeWidth="2"
                        strokeDasharray="4 4"
                        points={ghostSample.trail.map((pt) => `${pt.x},${pt.y}`).join(' ')}
                      />
                    )}
                  <polygon
                    points={`${ghostSample.x},${ghostSample.y - 7} ${ghostSample.x + 7},${ghostSample.y} ${ghostSample.x},${ghostSample.y + 7} ${ghostSample.x - 7},${ghostSample.y}`}
                    fill="rgba(245, 166, 35, 0.45)"
                    stroke="#4EF0D0"
                    strokeWidth="1.5"
                  />
                </svg>
              )}
          {shouldOfferFirstIntro && !introDismissed && !resultState && definition.tutorialSteps.length > 0 && (
            <div className="mb-2 rounded-lg border-2 border-[#4EF0D0] bg-[#19223B]/95 p-3 space-y-2 shadow-lg">
              <div className="flex items-center justify-between gap-2 text-xs font-mono">
                <span className="text-[#F5A623] font-bold">
                  Panduan Pertama Kali · Langkah {introStepIdx + 1}/{definition.tutorialSteps.length}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    markHintSeen(introHintKey);
                    setIntroDismissed(true);
                  }}
                  className="text-[11px] text-[#EAE4D3]/75 underline hover:text-[#4EF0D0]"
                >
                  Lewati Panduan
                </button>
              </div>
              <p className="text-xs text-[#EAE4D3]">
                {definition.tutorialSteps[introStepIdx] ?? definition.tutorialSteps[0]}
              </p>
              <div className="flex justify-end gap-2">
                {introStepIdx + 1 < definition.tutorialSteps.length ? (
                  <button
                    type="button"
                    onClick={() => setIntroStepIdx((i) => i + 1)}
                    className="px-3 py-1 rounded bg-[#4EF0D0] text-[#0F1423] font-bold text-xs"
                  >
                    Langkah Berikutnya
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      markHintSeen(introHintKey);
                      setIntroDismissed(true);
                    }}
                    className="px-3 py-1 rounded bg-[#F5A623] text-[#0F1423] font-bold text-xs"
                  >
                    Mengerti, Mulai!
                  </button>
                )}
              </div>
            </div>
          )}

          <Component
            key={`${module.id}_${resetNonce}`}
            module={module}
            spec={spec}
            instance={instance}
            orderSeedOffset={orderSeedOffset}
            assistMode={localAssist}
            zenMode={settings.zenMode}
            reduceMotion={settings.reduceMotion}
            toggleHoldMode={settings.toggleHoldMode}
            snapRouting={settings.snapRouting}
            colorMode={settings.colorMode}
            captionsEnabled={settings.captionsEnabled}
            isPaused={isPaused || Boolean(resultState)}
            isPractice={isPractice}
            resetNonce={resetNonce}
            inputAdapter={inputHandle}
            onProgress={handleProgress}
            onCaption={handleCaption}
            onComplete={handleComplete}
            onRequestClose={() => onCloseRef.current()}
          />

          {spec.mutator === 'KABEL_KUSUT' && !untangledWire && !resultState && (
            <div className="absolute inset-0 z-15 rounded-lg bg-[#080B14]/80 flex flex-col items-center justify-center gap-2 p-4 text-center border border-[#F5A623]/50">
              <div className="font-mono text-xs text-[#F5A623] font-bold">
                Kondisi Meja: Kabel Kusut!
              </div>
              <button
                type="button"
                onClick={() => {
                  SoundEngine.playSnapPart(2);
                  setUntangledWire(true);
                }}
                className="px-4 py-1.5 rounded-lg bg-[#F5A623] text-[#0F1423] font-bold text-xs hover:brightness-110"
              >
                Rapikan Simpul Kabel
              </button>
            </div>
          )}

          {spec.mutator === 'REMANG' && !settings.highContrast && !resultState && (
            <div
              className="absolute inset-0 pointer-events-none rounded-lg z-10"
              style={{
                background: `radial-gradient(circle 125px at ${spotlightPos.x}% ${spotlightPos.y}%, transparent 0%, rgba(8, 11, 20, 0.72) 100%)`,
              }}
              aria-hidden="true"
            />
          )}

          {spec.nightGuestMutator === 'KABEL_SILANG' && !untangledCrossWire && !resultState && (
            <div className="absolute inset-0 z-15 rounded-lg bg-[#080B14]/82 flex flex-col items-center justify-center gap-2 p-4 text-center border border-[#89DCEB]/55">
              <div className="font-mono text-xs text-[#89DCEB] font-bold">
                Nuansa 02:00: Kabel Silang
              </div>
              <p className="text-[11px] text-[#EAE4D3]/80 max-w-xs">
                Rapikan 1 simpul kabel pelindung terlebih dahulu (otomatis dilewati jika Assist aktif).
              </p>
              <button
                type="button"
                onClick={() => {
                  SoundEngine.playSnapPart(2);
                  setUntangledCrossWire(true);
                }}
                className="px-4 py-1.5 rounded-lg bg-[#89DCEB] text-[#0F1423] font-bold text-xs hover:brightness-110"
              >
                Urutkan Kabel Malam
              </button>
            </div>
          )}

          {spec.nightGuestMutator === 'KABUT' && !settings.highContrast && !resultState && (
            <div
              className="absolute inset-0 pointer-events-none rounded-lg z-10"
              style={{
                background:
                  'radial-gradient(circle at 50% 50%, transparent 56%, rgba(167, 184, 216, 0.24) 100%)',
              }}
              aria-hidden="true"
            />
          )}

          {spec.nightGuestMutator &&
            spec.nightGuestMutator !== 'KABEL_SILANG' &&
            spec.nightGuestMutator !== 'KABUT' &&
            !resultState && (
              <div
                className="mt-1 px-2 py-0.5 rounded bg-[#141B30]/90 border border-[#89DCEB]/35 text-[10px] font-mono text-[#89DCEB]/90 flex items-center justify-between gap-2"
                aria-hidden="true"
              >
                <span>
                  {spec.nightGuestMutator === 'EMBUN_TETES' && '💧 '}
                  {spec.nightGuestMutator === 'GEMA' && '〰 '}
                  {spec.nightGuestMutator === 'CERMIN' && '⇄ '}
                  {spec.nightGuestMutator === 'WAKTU_LAMBAT' && '◔ '}
                  {spec.nightGuestMutator === 'SENYAP' && '◌ '}
                  {spec.nightGuestMutator === 'DETAK_LAMPU' && '💡 '}
                  {spec.nightGuestMutator === 'REKAMAN_USANG' && '▥ '}
                  {spec.nightGuestMutator === 'NOCTURNE_RINGAN' && '☾ '}
                  {NIGHT_GUEST_MUTATOR_CATALOG[spec.nightGuestMutator].label}
                </span>
                <span className="truncate opacity-80">
                  {NIGHT_GUEST_MUTATOR_CATALOG[spec.nightGuestMutator].captionText}
                </span>
              </div>
            )}

          {spec.mutator === 'KOPI_TUMPAH' && !resultState && (
            <div
              className="absolute top-2 right-2 w-12 h-10 rounded-full bg-[#4A2E20]/70 border border-[#8F5319] pointer-events-none flex items-center justify-center text-[9px] font-mono text-[#FFE099]/80"
              aria-hidden="true"
            >
              ☕ Noda
            </div>
          )}

          {isPaused && !resultState && (
            <div className="absolute inset-0 z-20 rounded-lg bg-[#080B14]/88 backdrop-blur-xs flex flex-col items-center justify-center gap-2 p-4 text-center border border-[#F5A623]/40">
              <div className="font-mono text-sm font-bold text-[#F5A623]">MODUL DIJEDA</div>
              <p className="text-xs text-[#EAE4D3]/80 max-w-xs">
                Istirahat sebentar, timer internal dan kesabaran bengkel tidak memaksamu terburu-buru.
              </p>
              <button
                type="button"
                onClick={() => setIsPaused(false)}
                className="px-4 py-1.5 rounded-lg bg-[#4EF0D0] text-[#0F1423] font-bold text-xs hover:brightness-110"
              >
                Lanjutkan Modul
              </button>
            </div>
          )}

          {resultState && (
            <div className="absolute inset-0 z-30 rounded-lg bg-[#080B14]/90 backdrop-blur-xs flex flex-col items-center justify-center gap-2.5 p-4 text-center border border-[#4EF0D0]/60">
              <div className="flex items-center gap-1">
                {[1, 2, 3].map((idx) => (
                  <Star
                    key={idx}
                    className={`w-6 h-6 ${
                      idx <= starCount
                        ? 'text-[#F5A623] fill-[#F5A623]'
                        : 'text-[#EAE4D3]/25'
                    }`}
                  />
                ))}
              </div>
              <div className="font-mono text-base font-bold text-[#4EF0D0]">
                {resultState.skipped
                  ? `Dilewati · Akurasi ${resultState.accuracy}%`
                  : `Selesai · Akurasi ${resultState.accuracy}%`}
              </div>
              {!resultState.skipped && resultState.accuracy >= 65 && (
                <div className="px-2.5 py-0.5 rounded bg-[#142033] border border-[#4EF0D0]/45 text-[10px] font-mono text-[#4EF0D0]">
                  ✨ {activeFeel.outroSuccessStyle}
                </div>
              )}
              {resultState.flawless && !resultState.skipped && (
                <div className="px-2.5 py-0.5 rounded-full bg-[#1E5631] border border-[#4EF0D0] text-[11px] font-mono font-bold text-[#FFE099]">
                  MOMEN SEMPURNA · Tanpa Kesalahan (+2 XP)
                </div>
              )}
              {ghostOutcomeBadge?.isNewBest && !resultState.skipped && (
                <div className="px-2.5 py-0.5 rounded-full bg-[#3A270B] border border-[#F5A623] text-[11px] font-mono font-bold text-[#F5A623]">
                  {ghostOutcomeBadge.beatGhost
                    ? 'REKOR BARU · Hantu Terkalahkan!'
                    : 'REKOR PRIBADI BARU!'}
                </div>
              )}
              <p className="text-[11px] text-[#EAE4D3]/80 italic max-w-xs">
                "
                {!resultState.skipped && resultState.accuracy < 65
                  ? activeFeel.softFailCue
                  : pickResultMicrocopy(resultState)}
                "
              </p>

              {gasTerusPhase === 'OFFER' && (
                <div className="w-full max-w-xs rounded-xl border border-[#F5A623]/70 bg-[#181B2C] p-3 space-y-2 text-left">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="font-bold text-[#F5A623]">⚡ Gas Terus! (Opsional)</span>
                    <span className="text-[#4EF0D0]">+{GAS_TERUS_BALANCE.accuracyBonusOnSuccess}% / +{GAS_TERUS_BALANCE.xpBonusOnSuccess} XP</span>
                  </div>
                  <p className="text-[11px] text-[#EAE4D3]/80">
                    Selesaikan tes kilat ≤10 dtk. Gagal tidak mengurangi akurasi sebelumnya!
                  </p>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        SoundEngine.playSwitchClick();
                        setGasTerusPhase('PLAYING');
                      }}
                      className="flex-1 py-1.5 rounded bg-[#F5A623] text-[#0F1423] font-bold text-xs hover:brightness-110"
                    >
                      Coba (+Bonus)
                    </button>
                    <button
                      type="button"
                      onClick={() => setGasTerusPhase('IDLE')}
                      className="px-3 py-1.5 rounded border border-[#EAE4D3]/25 text-xs font-mono text-[#EAE4D3]/80 hover:border-[#4EF0D0]"
                    >
                      Cukup
                    </button>
                  </div>
                </div>
              )}

              {gasTerusPhase === 'PLAYING' && (
                <div className="w-full max-w-xs rounded-xl border border-[#4EF0D0] bg-[#161B2C] p-3 space-y-2">
                  <div className="flex justify-between text-[11px] font-mono">
                    <span className="text-[#4EF0D0] font-bold">Tangkap Zona Hijau!</span>
                    <span className="text-[#F5A623]">{gasTimerSec.toFixed(1)}d</span>
                  </div>
                  <div className="relative h-5 rounded-full bg-[#080B14] border border-[#EAE4D3]/25 overflow-hidden">
                    <div
                      className="absolute top-0 bottom-0 bg-[#1E5631] border-x border-[#4EF0D0]"
                      style={{ left: '36%', width: '28%' }}
                    />
                    <div
                      className="absolute top-0 bottom-0 w-1.5 bg-[#F5A623]"
                      style={{ left: `${gasCursorPos}%` }}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const hit = gasCursorPos >= 36 && gasCursorPos <= 64;
                      const updatedAcc = completeGasTerusChallenge(module.id, hit);
                      setGasWon(hit);
                      setGasTerusPhase('DONE');
                      setResultState((prev) => (prev ? { ...prev, accuracy: updatedAcc } : prev));
                    }}
                    className="w-full py-1.5 rounded bg-[#4EF0D0] text-[#0F1423] font-bold text-xs hover:brightness-110"
                  >
                    TANGKAP! (Spasi)
                  </button>
                </div>
              )}

              {gasTerusPhase === 'DONE' && (
                <div
                  className={`text-xs font-mono px-2.5 py-1 rounded ${
                    gasWon
                      ? 'bg-[#1E5631]/70 text-[#4EF0D0]'
                      : 'bg-[#251A24] text-[#EAE4D3]/80'
                  }`}
                >
                  {gasWon
                    ? `Mantap! Akurasi naik jadi ${resultState.accuracy}% (+${GAS_TERUS_BALANCE.xpBonusOnSuccess} XP)!`
                    : 'Meleset tipis — hasil awalmu tetap aman tersimpan!'}
                </div>
              )}

              {gasTerusPhase !== 'OFFER' && gasTerusPhase !== 'PLAYING' && (
                <button
                  type="button"
                  onClick={() => onCloseRef.current()}
                  className="mt-1 px-4 py-1.5 rounded-lg bg-[#F5A623] text-[#0F1423] font-bold text-xs hover:brightness-110"
                >
                  Lanjutkan (Enter)
                </button>
              )}
            </div>
          )}
            </div>
          );
        })()}

        <div className="flex flex-wrap items-center justify-between gap-2 text-[10px] font-mono text-[#EAE4D3]/60 pt-1">
          <span>{definition.captionAriaText}</span>
          <span>Keyboard: Panah/WASD · Spasi/Enter · Q/E Putar · Esc Keluar</span>
        </div>
      </div>
    </div>
  );
}
