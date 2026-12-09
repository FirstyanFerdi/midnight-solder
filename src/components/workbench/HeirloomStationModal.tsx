import { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Crown,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import {
  ALL_HEIRLOOM_SPRITES,
  getHeirloomSpriteVisualState,
  HEIRLOOM_SPRITE_BY_ID,
} from '../../art/sprites/heirloomSprites';
import { HEIRLOOM_BALANCE } from '../../data/balance';
import { COMPONENT_CATALOG } from '../../data/components';
import { HEIRLOOMS_BY_ID, HEIRLOOMS_CATALOG } from '../../data/heirlooms';
import {
  canStartHeirloomStage,
  computeHeirloomPassiveFocusBonus,
  getMaxActiveHeirlooms,
} from '../../engine/HeirloomEngine';
import { useGameStore } from '../../store/useGameStore';
import { ComponentKey, MiniGameResult, RepairModule } from '../../types/game';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';
import { SpriteIcon } from '../common/SpriteIcon';
import { getMiniGameDefinition } from '../minigames/core/MiniGameRegistry';
import { MiniGameShell } from '../minigames/core/MiniGameShell';

interface HeirloomStationModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const COMP_LABELS: Record<string, string> = Object.fromEntries(
  Object.values(COMPONENT_CATALOG).map((c) => [c.key, c.shortName])
);

export function HeirloomStationModal({ isOpen, onClose }: HeirloomStationModalProps) {
  const day = useGameStore((s) => s.day);
  const phase = useGameStore((s) => s.phase);
  const focus = useGameStore((s) => s.focus);
  const clockMinutes = useGameStore((s) => s.clockMinutes);
  const level = useGameStore((s) => s.level);
  const starsWorkshop = useGameStore((s) => s.starsWorkshop);
  const settings = useGameStore((s) => s.settings);
  const inventory = useGameStore((s) => s.inventory);
  const rareParts = useGameStore((s) => s.rareParts);
  const heirlooms = useGameStore((s) => s.heirlooms);
  const activeHeirloomIds = useGameStore((s) => s.activeHeirloomIds);
  const heirloomVaultIds = useGameStore((s) => s.heirloomVaultIds);
  const etalaseHeirloomIds = useGameStore((s) => s.etalaseHeirloomIds);
  const heirloomStageDoneMorningDay = useGameStore((s) => s.heirloomStageDoneMorningDay);

  const activateHeirloom = useGameStore((s) => s.activateHeirloom);
  const startHeirloomStageCost = useGameStore((s) => s.startHeirloomStageCost);
  const completeHeirloomStage = useGameStore((s) => s.completeHeirloomStage);
  const liftHeirloomCurtain = useGameStore((s) => s.liftHeirloomCurtain);

  const [tab, setTab] = useState<'ACTIVE' | 'VAULT' | 'ETALASE'>('ACTIVE');
  const [activeRun, setActiveRun] = useState<{
    heirloomId: string;
    stageIndex: number;
    isFreeRetry: boolean;
    module: RepairModule;
  } | null>(null);

  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen && !activeRun, modalRef, onClose);

  const mode = phase === 'MORNING_PREP' ? 'MORNING' : 'NIGHT';
  const maxActiveSlots = getMaxActiveHeirlooms(level, starsWorkshop);
  const passiveFocusTotal = useMemo(
    () => computeHeirloomPassiveFocusBonus(heirlooms),
    [heirlooms]
  );

  if (!isOpen) return null;

  const launchStage = (heirloomId: string, stageIndex: number, isFreeRetry: boolean) => {
    const spec = HEIRLOOMS_BY_ID[heirloomId];
    if (!spec) return;
    const stage = spec.stages[stageIndex];
    if (!stage) return;

    const ok = startHeirloomStageCost(
      heirloomId,
      isFreeRetry ? 'RETRY_FREE' : mode,
      stageIndex
    );
    if (!ok) return;

    const mockModule: RepairModule = {
      id: `hr_${heirloomId}_${stage.id}`,
      type: stage.moduleType,
      label: stage.label,
      variant: 'CLASSIC',
      moduleSeed: spec.eraYear * 17 + stageIndex * 101 + day * 13,
      position: { x: 50, y: 50 },
      difficulty: stage.difficulty,
      isDiagnosed: true,
      isCompleted: false,
      accuracyScore: 0,
    };

    setActiveRun({
      heirloomId,
      stageIndex,
      isFreeRetry,
      module: mockModule,
    });
  };

  const handleStageComplete = (res: MiniGameResult) => {
    if (!activeRun) return;
    completeHeirloomStage(
      activeRun.heirloomId,
      activeRun.stageIndex,
      res.accuracy,
      activeRun.isFreeRetry
    );
  };

  const pendingCurtainIds = Object.values(heirlooms)
    .filter((h) => h.status === 'COMPLETED' && !h.curtainLifted)
    .map((h) => h.heirloomId);

  const activeAndAwaitingIds = Array.from(
    new Set([...activeHeirloomIds, ...pendingCurtainIds])
  );

  return (
    <div
      className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Stasiun Restorasi Pusaka"
    >
      <div
        ref={modalRef}
        className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-xl border-2 border-[#F5A623] bg-[#0F1423] text-[#EAE4D3] shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-5 py-3.5 border-b border-[#EAE4D3]/15 bg-[#141A2C] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-[#F5A623] flex items-center gap-2">
              <Wrench className="w-5 h-5" />
              <span>Stasiun Restorasi Pusaka</span>
            </h2>
            <p className="text-xs font-mono text-[#EAE4D3]/75">
              Slot Aktif: {activeHeirloomIds.length}/{maxActiveSlots} · Bonus Fokus Etalase: +{passiveFocusTotal}/{HEIRLOOM_BALANCE.maxPassiveFocusBonusTotal}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Stasiun Restorasi"
            className="p-1.5 rounded-lg border border-[#EAE4D3]/20 hover:border-[#F5A623] text-[#EAE4D3]/80"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-5 pt-3 flex flex-wrap gap-2 border-b border-[#EAE4D3]/10 bg-[#121728]">
          {[
            { id: 'ACTIVE' as const, label: `Meja Restorasi (${activeAndAwaitingIds.length})` },
            { id: 'VAULT' as const, label: `Gudang Pusaka (${heirloomVaultIds.length})` },
            { id: 'ETALASE' as const, label: `Etalase Selesai (${etalaseHeirloomIds.length})` },
          ].map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3.5 py-2 text-xs font-mono font-bold rounded-t-lg border-b-2 transition-colors ${
                tab === t.id
                  ? 'border-[#4EF0D0] bg-[#19223B] text-[#4EF0D0]'
                  : 'border-transparent text-[#EAE4D3]/65 hover:text-[#EAE4D3]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {tab === 'ACTIVE' && (
            <div className="space-y-4">
              {activeAndAwaitingIds.length === 0 ? (
                <div className="rounded-xl border border-dashed border-[#EAE4D3]/20 p-6 text-center space-y-2">
                  <p className="text-sm font-bold text-[#F5A623]">Belum ada Pusaka di Meja Restorasi</p>
                  <p className="text-xs text-[#EAE4D3]/70">
                    Pusaka pertama muncul mulai Hari ke-{HEIRLOOM_BALANCE.unlockDay} lewat Lapak Misterius Pasar Loak, Pak Hendra, Kejadian Malam, atau Kotak Surat.
                  </p>
                  {heirloomVaultIds.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setTab('VAULT')}
                      className="mt-2 px-4 py-2 rounded-lg bg-[#4EF0D0] text-[#0F1423] text-xs font-bold"
                    >
                      Pilih dari Gudang ({heirloomVaultIds.length})
                    </button>
                  )}
                </div>
              ) : (
                activeAndAwaitingIds.map((hid) => {
                  const spec = HEIRLOOMS_BY_ID[hid];
                  const prog = heirlooms[hid];
                  if (!spec || !prog) return null;

                  const sprite = HEIRLOOM_SPRITE_BY_ID[hid] ?? ALL_HEIRLOOM_SPRITES[0];
                  const vis = getHeirloomSpriteVisualState(prog);
                  const currentIdx = prog.currentStageIndex;
                  const nextStage = spec.stages[currentIdx];
                  const lastDoneIdx = prog.stageScores.length - 1;
                  const canRetryLast =
                    prog.status === 'ACTIVE' &&
                    lastDoneIdx >= 0 &&
                    !prog.retriedStagesTonight.includes(lastDoneIdx);

                  const startCheck = canStartHeirloomStage(
                    {
                      phase,
                      day,
                      focus,
                      clockMinutes,
                      settings,
                      inventory,
                      rareParts,
                      heirlooms,
                      heirloomStageDoneMorningDay,
                    },
                    hid,
                    mode
                  );

                  const unlockedFrags = spec.storyFragments.filter(
                    (f) => f.stageIndex < prog.stageScores.length
                  );

                  return (
                    <div
                      key={hid}
                      className="rounded-xl border border-[#4EF0D0]/35 bg-[#161D33] p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-start gap-4">
                        <div className="w-20 h-20 rounded-xl bg-[#0A0E17] border border-[#F5A623]/40 flex items-center justify-center shrink-0">
                          <SpriteIcon sprite={sprite} variant={vis.variant} frame={vis.frame} scale={3} />
                        </div>
                        <div className="flex-1 min-w-[220px] space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="font-bold text-base text-[#EAE4D3]">
                              {spec.name} <span className="text-xs font-mono text-[#F5A623]">({spec.eraYear})</span>
                            </h3>
                            <span className="text-xs font-mono px-2 py-0.5 rounded bg-[#0F1423] border border-[#4EF0D0]/40 text-[#4EF0D0]">
                              Tahap {Math.min(prog.stageScores.length, spec.stages.length)}/{spec.stages.length} · Kemilau {prog.lusterScore}%
                            </span>
                          </div>
                          <p className="text-xs text-[#EAE4D3]/75">{spec.introSummary}</p>
                          <p className="text-[11px] font-mono text-[#4EF0D0]/90">
                            Pemilik Lama: {spec.oldOwnerName} ({spec.oldOwnerRole})
                          </p>
                        </div>
                      </div>

                      {/* Stepper Progress */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-1.5">
                        {spec.stages.map((st, idx) => {
                          const score = prog.stageScores[idx];
                          const isDone = typeof score === 'number';
                          const isCurrent = idx === currentIdx && prog.status === 'ACTIVE';
                          return (
                            <div
                              key={st.id}
                              className={`p-2 rounded-lg border text-[11px] font-mono ${
                                isDone
                                  ? 'bg-[#14352B] border-[#4EF0D0]/55 text-[#4EF0D0]'
                                  : isCurrent
                                    ? 'bg-[#2A2016] border-[#F5A623] text-[#F5A623]'
                                    : 'bg-[#0F1423] border-[#EAE4D3]/15 text-[#EAE4D3]/45'
                              }`}
                            >
                              <div className="font-bold">#{idx + 1} {isDone ? `${score}%` : isCurrent ? 'Berikut' : 'Tunggu'}</div>
                              <div className="truncate" title={st.label}>{st.label}</div>
                            </div>
                          );
                        })}
                      </div>

                      {/* Fragmen Asal-Usul yang Sudah Terbuka */}
                      {unlockedFrags.length > 0 && (
                        <div className="rounded-lg bg-[#0B101D] border border-[#F5A623]/25 p-3 space-y-1.5">
                          <div className="text-[11px] font-mono font-bold text-[#F5A623]">
                            Kisah Asal-Usul Terungkap ({unlockedFrags.length}/{spec.storyFragments.length}):
                          </div>
                          {unlockedFrags.map((fr) => (
                            <p key={fr.title} className="text-xs text-[#EAE4D3]/85 leading-snug">
                              <strong className="text-[#4EF0D0]">{fr.title}:</strong> {fr.text}
                            </p>
                          ))}
                        </div>
                      )}

                      {/* Aksi Tahap / Buka Tirai */}
                      {prog.status === 'COMPLETED' && !prog.curtainLifted ? (
                        <div className="rounded-xl border border-[#F5A623] bg-[#281F12] p-3.5 flex flex-wrap items-center justify-between gap-3">
                          <div>
                            <div className="text-sm font-bold text-[#F5A623] flex items-center gap-1.5">
                              <Crown className="w-4 h-4" />
                              <span>Restorasi Rampung · Mutu {prog.grade}!</span>
                            </div>
                            <div className="text-xs text-[#EAE4D3]/80">
                              Siap dipajang di Etalase konter untuk menambah Fokus awal & hadiah permanen.
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => liftHeirloomCurtain(hid)}
                            className="px-4 py-2 rounded-lg bg-[#F5A623] text-[#0F1423] font-bold text-xs flex items-center gap-1.5 hover:brightness-110"
                          >
                            <Sparkles className="w-4 h-4" />
                            <span>Buka Tirai Etalase!</span>
                          </button>
                        </div>
                      ) : (
                        nextStage && (
                          <div className="rounded-lg bg-[#101628] border border-[#EAE4D3]/15 p-3 flex flex-wrap items-center justify-between gap-3">
                            <div className="space-y-1">
                              <div className="text-xs font-bold text-[#EAE4D3]">
                                Tahap Berikutnya: {nextStage.label}
                              </div>
                              <div className="text-[11px] font-mono text-[#EAE4D3]/75 flex flex-wrap gap-2">
                                <span>
                                  Bahan:{' '}
                                  {Object.entries(nextStage.materials)
                                    .map(([k, q]) => `${COMP_LABELS[k as ComponentKey] ?? k} ×${q}`)
                                    .join(', ')}
                                  {nextStage.rareParts ? `, Komponen Langka ×${nextStage.rareParts}` : ''}
                                </span>
                                <span>·</span>
                                <span className="text-[#F5A623]">
                                  {mode === 'MORNING'
                                    ? settings.zenMode
                                      ? 'Mode Zen (Gratis Fokus)'
                                      : `Biaya Fokus Awal Malam -${nextStage.focusCostEvening}`
                                    : settings.zenMode
                                      ? 'Mode Zen (Tanpa Potong Jam)'
                                      : `Waktu Malam +${nextStage.minutesNight} menit`}
                                </span>
                              </div>
                              {!startCheck.ok && startCheck.reason && (
                                <p className="text-[11px] font-mono text-[#E05A47]">
                                  {startCheck.reason}
                                </p>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-2">
                              {canRetryLast && (
                                <button
                                  type="button"
                                  onClick={() => launchStage(hid, lastDoneIdx, true)}
                                  className="px-3 py-2 rounded-lg border border-[#4EF0D0]/60 bg-[#13292D] text-[#4EF0D0] text-xs font-bold flex items-center gap-1.5 hover:bg-[#193A40]"
                                >
                                  <RotateCcw className="w-3.5 h-3.5" />
                                  <span>Ulangi Tahap #{lastDoneIdx + 1} (1× Gratis)</span>
                                </button>
                              )}
                              <button
                                type="button"
                                disabled={!startCheck.ok}
                                onClick={() => launchStage(hid, currentIdx, false)}
                                className={`px-4 py-2 rounded-lg font-bold text-xs flex items-center gap-1.5 ${
                                  startCheck.ok
                                    ? 'bg-[#4EF0D0] text-[#0F1423] hover:brightness-110'
                                    : 'bg-[#252D3F] text-[#EAE4D3]/40 cursor-not-allowed'
                                }`}
                              >
                                <Play className="w-3.5 h-3.5" />
                                <span>Kerjakan Tahap #{currentIdx + 1}</span>
                              </button>
                            </div>
                          </div>
                        )
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}

          {tab === 'VAULT' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {HEIRLOOMS_CATALOG.map((spec) => {
                const prog = heirlooms[spec.id];
                const isUnlocked = Boolean(prog);
                const isVault = prog?.status === 'VAULT';
                const isActive = prog?.status === 'ACTIVE';
                const isCompleted = prog?.status === 'COMPLETED';
                const sprite = HEIRLOOM_SPRITE_BY_ID[spec.id] ?? ALL_HEIRLOOM_SPRITES[0];

                return (
                  <div
                    key={spec.id}
                    className={`rounded-xl border p-3.5 flex items-start gap-3 ${
                      isUnlocked
                        ? 'bg-[#161D33] border-[#EAE4D3]/20'
                        : 'bg-[#0B0F1A] border-[#EAE4D3]/10 opacity-75'
                    }`}
                  >
                    <div className="w-14 h-14 rounded-lg bg-[#090C15] border border-[#EAE4D3]/15 flex items-center justify-center shrink-0">
                      {isUnlocked ? (
                        <SpriteIcon
                          sprite={sprite}
                          variant={getHeirloomSpriteVisualState(prog).variant}
                          scale={2}
                        />
                      ) : (
                        <Lock className="w-5 h-5 text-[#EAE4D3]/35" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="font-bold text-sm text-[#EAE4D3] truncate">
                        {isUnlocked ? spec.name : '??? (Pusaka Belum Ditemukan)'}
                      </div>
                      <p className="text-[11px] text-[#EAE4D3]/70">
                        {isUnlocked
                          ? spec.introSummary
                          : `Mulai tersedia Hari ${spec.minDay}+ melalui ${
                              spec.unlockSource === 'STORY_HENDRA'
                                ? 'titipan Pak Hendra'
                                : spec.unlockSource === 'FLEA_MARKET'
                                  ? 'Lapak Misterius Pasar Loak'
                                  : spec.unlockSource === 'NIGHT_EVENT'
                                    ? 'kejadian malam gang'
                                    : spec.unlockSource === 'MAILBOX'
                                      ? 'kiriman Kotak Surat'
                                      : 'musim spesial gang'
                            }.`}
                      </p>
                      {isVault && (
                        <button
                          type="button"
                          onClick={() => {
                            if (activateHeirloom(spec.id)) setTab('ACTIVE');
                          }}
                          className="mt-1 px-3 py-1.5 rounded bg-[#4EF0D0] text-[#0F1423] text-xs font-bold"
                        >
                          Mulai Restorasi
                        </button>
                      )}
                      {isActive && (
                        <span className="inline-block text-[10px] font-mono text-[#F5A623]">
                          Sedang di Meja Restorasi ({prog?.stageScores.length}/{spec.stages.length})
                        </span>
                      )}
                      {isCompleted && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[#4EF0D0]">
                          <CheckCircle2 className="w-3 h-3" /> Selesai · {prog?.grade}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {tab === 'ETALASE' && (
            <div className="space-y-3">
              {etalaseHeirloomIds.length === 0 ? (
                <p className="text-xs font-mono text-[#EAE4D3]/65 text-center py-6">
                  Belum ada Pusaka yang terpajang di Etalase bengkel.
                </p>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {etalaseHeirloomIds.map((hid) => {
                    const spec = HEIRLOOMS_BY_ID[hid];
                    const prog = heirlooms[hid];
                    if (!spec || !prog) return null;
                    const sprite = HEIRLOOM_SPRITE_BY_ID[hid] ?? ALL_HEIRLOOM_SPRITES[0];
                    return (
                      <div
                        key={hid}
                        className="rounded-xl border border-[#F5A623]/45 bg-[#161D33] p-4 flex items-start gap-3"
                      >
                        <div className="w-16 h-16 rounded-lg bg-[#090C15] border border-[#F5A623]/50 flex items-center justify-center shrink-0">
                          <SpriteIcon sprite={sprite} variant="polished" scale={2.5} />
                        </div>
                        <div className="space-y-1 flex-1">
                          <div className="font-bold text-sm text-[#F5A623]">{spec.name}</div>
                          <div className="text-xs font-mono text-[#4EF0D0]">
                            Mutu {prog.grade} · Kemilau {prog.lusterScore}% · Fokus +{HEIRLOOM_BALANCE.focusBonusByGrade[prog.grade ?? 'BIASA']}
                          </div>
                          <p className="text-xs text-[#EAE4D3]/75">{spec.oldOwnerName}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Runner MiniGameShell untuk tahap restorasi */}
      {activeRun && (() => {
        const def = getMiniGameDefinition(activeRun.module.type);
        if (!def) return null;
        return (
          <MiniGameShell
            definition={def}
            module={activeRun.module}
            orderSeedOffset={activeRun.stageIndex * 43 + day * 11}
            isPractice={true}
            onComplete={handleStageComplete}
            onClose={() => setActiveRun(null)}
          />
        );
      })()}
    </div>
  );
}
