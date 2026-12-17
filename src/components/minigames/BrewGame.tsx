import { useEffect, useState } from 'react';
import {
  BrewInstance,
  BrewRawResult,
  computeBrewAccuracy,
  generateBrewInstance,
  gradeBrewAccuracy,
} from '../../engine/games/BrewEngine';
import { SoundEngine } from '../../engine/SoundEngine';
import { clamp } from '../../utils/math';
import type { MiniGameDefinition, MiniGameRenderProps } from './core/types';

function BrewCanvas({
  instance,
  assistMode,
  reduceMotion,
  isPaused,
  inputAdapter,
  onProgress,
  onCaption,
  onComplete,
}: MiniGameRenderProps<BrewInstance>) {
  const [tempPct, setTempPct] = useState(50);
  const [pourPct, setPourPct] = useState(15);
  const [stirs, setStirs] = useState(0);
  const [done, setDone] = useState(false);
  const [startedAt] = useState(() => Date.now());

  const effTempTol = assistMode ? instance.tempTolerance * 1.4 : instance.tempTolerance;
  const effPourTol = assistMode ? instance.pourTolerance * 1.4 : instance.pourTolerance;

  const tempRatio = tempPct / 100;
  const pourRatio = pourPct / 100;
  const idealTempLo = Math.round((instance.idealTempRatio - effTempTol * 0.5) * 100);
  const idealTempHi = Math.round((instance.idealTempRatio + effTempTol * 0.5) * 100);
  const idealPourLo = Math.round((instance.idealPourRatio - effPourTol * 0.5) * 100);
  const idealPourHi = Math.round((instance.idealPourRatio + effPourTol * 0.5) * 100);

  const inTempZone = tempPct >= idealTempLo && tempPct <= idealTempHi;
  const inPourZone = pourPct >= idealPourLo && pourPct <= idealPourHi;
  const progressRatio = clamp(
    (inTempZone ? 0.34 : 0.14) +
      (inPourZone ? 0.33 : clamp(pourPct / 100, 0, 1) * 0.2) +
      (stirs / Math.max(1, instance.stirTargetCount)) * 0.33,
    0,
    1
  );

  useEffect(() => {
    onProgress(progressRatio);
  }, [onProgress, progressRatio]);

  // Dukungan keyboard melalui InputAdapter (Panah kiri/kanan suhu, atas/bawah tuang, Spasi/Enter aduk/selesai)
  useEffect(() => {
    if (isPaused || done) return;
    const id = window.setInterval(() => {
      const axis = inputAdapter.getDirection();
      if (axis.dx !== 0) {
        setTempPct((t) => clamp(t + axis.dx * 4, 15, 98));
      }
      if (axis.dy !== 0) {
        setPourPct((p) => clamp(p - axis.dy * 4, 5, 98));
      }
    }, 90);
    return () => window.clearInterval(id);
  }, [done, inputAdapter, isPaused]);

  const handleStir = () => {
    if (done || isPaused) return;
    SoundEngine.playLedgerTick(stirs);
    onCaption('[sendok menyentuh cangkir: klink pelan]');
    setStirs((s) => Math.min(instance.stirTargetCount, s + 1));
  };

  const handleFinishBrew = () => {
    if (done || isPaused) return;
    setDone(true);
    const acc = computeBrewAccuracy({
      tempRatio,
      idealTempRatio: instance.idealTempRatio,
      tempTolerance: effTempTol,
      pourRatio,
      idealPourRatio: instance.idealPourRatio,
      pourTolerance: effPourTol,
      stirsDone: stirs,
      stirTargetCount: instance.stirTargetCount,
      usedAssist: assistMode,
    });
    const grade = gradeBrewAccuracy(acc);
    if (acc >= 85) {
      SoundEngine.playSuccessTing();
    } else {
      SoundEngine.playSwitchClick();
    }
    onCaption(`[seduhan selesai · mutu ${grade}]`);
    onComplete({
      accuracy: acc,
      durationMs: Math.max(1500, Date.now() - startedAt),
      attempts: Math.max(1, stirs + 1),
      mistakes: (!inTempZone ? 1 : 0) + (!inPourZone ? 1 : 0),
      usedAssist: assistMode,
      skipped: false,
      flawless: acc >= 92 && inTempZone && inPourZone && stirs >= instance.stirTargetCount,
    });
  };

  return (
    <div className="space-y-4 p-3 rounded-lg bg-[#0D1323] border border-[#F5A623]/30 text-xs font-mono">
      {/* Visual Cangkir Hangat */}
      <div className="flex flex-col sm:flex-row items-center gap-4 bg-[#121A2E] rounded-lg p-3 border border-[#EAE4D3]/15">
        <div
          className="relative w-28 h-28 rounded-xl bg-[#080B14] border-2 border-[#F5A623]/50 flex flex-col items-center justify-end p-2 shrink-0 overflow-hidden"
          aria-hidden="true"
        >
          {/* Uap hangat (nonaktif gerak saat Reduce Motion) */}
          <div
            className={`text-[10px] tracking-widest text-[#EAE4D3]/60 mb-1 ${
              reduceMotion ? '' : 'animate-pulse'
            }`}
          >
            ~ ~ ~
          </div>
          <div className="w-16 h-12 rounded-b-lg border-2 border-[#EAE4D3] bg-[#1D1714] relative overflow-hidden">
            <div
              className="absolute bottom-0 inset-x-0 transition-all"
              style={{
                height: `${clamp(pourPct, 8, 95)}%`,
                backgroundColor:
                  instance.variant === 'TEH_TUBRUK'
                    ? '#B55B24'
                    : instance.variant === 'WEDANG_JAHE'
                      ? '#D98829'
                      : '#3B2316',
              }}
            />
          </div>
        </div>

        <div className="flex-1 space-y-1">
          <div className="text-sm font-bold text-[#F5A623]">{instance.recipe.name}</div>
          <p className="text-[11px] text-[#EAE4D3]/80">{instance.recipe.subtitle}</p>
          <div className="flex flex-wrap gap-2 pt-1 text-[11px]">
            <span
              className={`px-2 py-0.5 rounded border ${
                inTempZone
                  ? 'border-[#4EF0D0] bg-[#163638] text-[#4EF0D0] font-bold'
                  : 'border-[#EAE4D3]/20 text-[#EAE4D3]/75'
              }`}
            >
              Suhu: {tempPct}° (Target {idealTempLo}–{idealTempHi}°)
            </span>
            <span
              className={`px-2 py-0.5 rounded border ${
                inPourZone
                  ? 'border-[#4EF0D0] bg-[#163638] text-[#4EF0D0] font-bold'
                  : 'border-[#EAE4D3]/20 text-[#EAE4D3]/75'
              }`}
            >
              Tuang: {pourPct}% (Target {idealPourLo}–{idealPourHi}%)
            </span>
            <span
              className={`px-2 py-0.5 rounded border ${
                stirs >= instance.stirTargetCount
                  ? 'border-[#4EF0D0] bg-[#163638] text-[#4EF0D0] font-bold'
                  : 'border-[#F5A623]/40 text-[#F5A623]'
              }`}
            >
              Aduk: {stirs}/{instance.stirTargetCount}×
            </span>
          </div>
        </div>
      </div>

      {/* Kontrol Suhu & Tuang */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="rounded border border-[#EAE4D3]/15 bg-[#151E34] p-2.5 space-y-1.5">
          <label htmlFor="brew-temp-slider" className="flex justify-between text-[#F5A623] font-bold">
            <span>1. Panas Ketel (Panah Kiri/Kanan)</span>
            <span>{tempPct}°</span>
          </label>
          <input
            id="brew-temp-slider"
            type="range"
            min={15}
            max={98}
            value={tempPct}
            disabled={isPaused || done}
            onChange={(e) => setTempPct(Number(e.target.value))}
            className="w-full accent-[#F5A623]"
          />
        </div>

        <div className="rounded border border-[#EAE4D3]/15 bg-[#151E34] p-2.5 space-y-1.5">
          <label htmlFor="brew-pour-slider" className="flex justify-between text-[#4EF0D0] font-bold">
            <span>2. Volume Tuang (Panah Atas/Bawah)</span>
            <span>{pourPct}%</span>
          </label>
          <input
            id="brew-pour-slider"
            type="range"
            min={5}
            max={98}
            value={pourPct}
            disabled={isPaused || done}
            onChange={(e) => setPourPct(Number(e.target.value))}
            className="w-full accent-[#4EF0D0]"
          />
        </div>
      </div>

      {/* Aksi Aduk & Sajikan */}
      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
        <button
          type="button"
          onClick={handleStir}
          disabled={done || isPaused || stirs >= instance.stirTargetCount}
          className="min-h-[38px] px-4 py-1.5 rounded bg-[#1A3B3A] border border-[#4EF0D0]/60 text-[#4EF0D0] font-bold hover:bg-[#224d4b] disabled:opacity-45"
        >
          Aduk Sendok ({stirs}/{instance.stirTargetCount})
        </button>

        <button
          type="button"
          onClick={handleFinishBrew}
          disabled={done || isPaused}
          className="min-h-[38px] px-5 py-1.5 rounded bg-[#F5A623] text-[#0F1423] font-bold hover:bg-[#ffc057] disabled:opacity-45"
        >
          Sajikan Seduhan
        </button>
      </div>
    </div>
  );
}

export const BrewMiniGameDef: MiniGameDefinition<BrewInstance, BrewRawResult> = {
  id: 'BREW',
  displayName: 'Ritual Seduh Bengkel',
  shortHint: 'Atur panas ketel, takaran tuang, dan aduk hangat sebelum menghidangkan.',
  requiredTool: 'MULTIMETER',
  needsDiagnosisFirst: false,
  difficultyRange: [1, 3],
  variants: [
    {
      id: 'KOPI_TUBRUK',
      label: 'Kopi Tubruk Hujan',
      minDifficulty: 1,
      description: 'Racikan kopi tubruk pekat hangat untuk menjaga ketahanan Fokus.',
    },
    {
      id: 'TEH_TUBRUK',
      label: 'Teh Tubruk Melati',
      minDifficulty: 1,
      description: 'Teh daun melati seduh pelan yang menenangkan suasana antrean.',
    },
    {
      id: 'WEDANG_JAHE',
      label: 'Wedang Jahe Bakar',
      minDifficulty: 2,
      description: 'Minuman jahe bakar hangat peningkat kenyamanan malam berbadai.',
    },
  ],
  requiredTools: [],
  estimatedSeconds: 22,
  minDayUnlock: 1,
  canUseInPractice: true,
  canSkip: true,
  assistOptions: ['Zona suhu & volume tuang diperlebar +40%.'],
  tutorialSteps: [
    'Sesuaikan suhu ketel ke zona target memakai slider atau tombol Panah Kiri/Kanan.',
    'Tuangkan air secukupnya (slider kedua atau Panah Atas/Bawah), lalu tekan Aduk sesuai takaran.',
    'Tekan "Sajikan Seduhan" untuk mendapatkan buff hangat bengkel semalam penuh!',
  ],
  captionAriaText: 'Mini-game meracik minuman hangat bengkel lewat pengaturan suhu, tuangan, dan adukan.',
  generate: generateBrewInstance,
  computeAccuracy: computeBrewAccuracy,
  Component: BrewCanvas,
};
