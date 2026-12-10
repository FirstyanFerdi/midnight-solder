import { Award, Lock, Play, Sparkles, Star, Wrench, X } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { GHOST_BALANCE } from '../../data/balance';
import {
  getSecretVariantForModule,
  getTechniquesForModule,
} from '../../data/techniques';
import { getLegacyTechniquesForModule } from '../../data/workshopStyles';
import { isLegacyTechniqueUnlocked, resolveTechniqueById } from '../../engine/WorkshopStyleEngine';
import { formatDateKey } from '../../engine/DailyShiftEngine';
import {
  computeModuleMasteryStars,
  getDailySpotlightModule,
  getModuleMasteryXpProgress,
  isModuleUnlockedInPractice,
  TOOL_SKIN_CATALOG,
} from '../../engine/MasteryEngine';
import { useGameStore } from '../../store/useGameStore';
import { MiniGameResult, MiniGameType, RepairModule } from '../../types/game';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';
import { getAllMiniGameDefinitions } from '../minigames/core/MiniGameRegistry';
import { MiniGameShell } from '../minigames/core/MiniGameShell';
import type { MiniGameDefinition } from '../minigames/core/types';

interface PracticeRoomModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialGhostTarget?: {
    moduleType: MiniGameType;
    variant: string;
    seedIndex?: 0 | 1 | 2;
  } | null;
}

export function PracticeRoomModal({
  isOpen,
  onClose,
  initialGhostTarget,
}: PracticeRoomModalProps) {
  const modulesSeen = useGameStore((s) => s.modulesSeen);
  const masteryStats = useGameStore((s) => s.masteryStats);
  const masteryStars = useGameStore((s) => s.masteryStars);
  const practiceRecords = useGameStore((s) => s.practiceRecords);
  const dailyPracticeXpEarned = useGameStore((s) => s.dailyPracticeXpEarned);
  const toolSkins = useGameStore((s) => s.toolSkins);
  const masteryXp = useGameStore((s) => s.masteryXp);
  const equippedTechniques = useGameStore((s) => s.equippedTechniques);
  const secretVariantsFound = useGameStore((s) => s.secretVariantsFound);
  const heirlooms = useGameStore((s) => s.heirlooms);
  const equipTechnique = useGameStore((s) => s.equipTechnique);
  const recordPracticeResult = useGameStore((s) => s.recordPracticeResult);
  const dailySpotlight = useMemo(() => getDailySpotlightModule(formatDateKey()), []);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [activeDef, setActiveDef] = useState<MiniGameDefinition<any, any> | null>(null);
  const [selectedVariant, setSelectedVariant] = useState<string>('CLASSIC');
  const [selectedDiff, setSelectedDiff] = useState<1 | 2 | 3>(1);
  const [variantChoiceByType, setVariantChoiceByType] = useState<Record<string, string>>({});
  const [diffChoiceByType, setDiffChoiceByType] = useState<Record<string, 1 | 2 | 3>>({});
  const [fixedSeedIdx, setFixedSeedIdx] = useState<0 | 1 | 2 | null>(null);

  useEffect(() => {
    if (!isOpen || !initialGhostTarget) return;
    const def = getAllMiniGameDefinitions().find((d) => d.id === initialGhostTarget.moduleType);
    if (!def) return;
    setSelectedVariant(initialGhostTarget.variant || def.variants[0]?.id || 'CLASSIC');
    setSelectedDiff(1);
    setFixedSeedIdx(initialGhostTarget.seedIndex ?? 0);
    setActiveDef(def);
  }, [initialGhostTarget, isOpen]);

  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen && !activeDef, modalRef, onClose);

  if (!isOpen) return null;

  const definitions = getAllMiniGameDefinitions().filter((d) => d.canUseInPractice);

  const handleLaunchPractice = (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    def: MiniGameDefinition<any, any>
  ) => {
    setSelectedVariant(variantChoiceByType[def.id] ?? def.variants[0]?.id ?? 'CLASSIC');
    setSelectedDiff(diffChoiceByType[def.id] ?? 1);
    setActiveDef(def);
  };

  const resolvedPracticeSeed =
    fixedSeedIdx !== null
      ? GHOST_BALANCE.fixedPracticeSeeds[fixedSeedIdx]
      : activeDef
        ? 4040 + activeDef.id.length * 73 + selectedDiff * 19
        : 4040;

  const practiceModule: RepairModule | null = activeDef
    ? {
        id: `practice_${activeDef.id}_${fixedSeedIdx !== null ? `seed${fixedSeedIdx}` : Date.now()}`,
        label:
          fixedSeedIdx !== null
            ? `Tantangan Seed ${['A', 'B', 'C'][fixedSeedIdx]} · ${activeDef.displayName}`
            : `Latihan · ${activeDef.displayName}`,
        type: activeDef.id,
        variant: selectedVariant,
        moduleSeed: resolvedPracticeSeed,
        position: { x: 50, y: 50 },
        requiredPart: activeDef.id === 'COMPONENT_SWAP' ? 'resistor' : undefined,
        difficulty: selectedDiff,
        isDiagnosed: true,
        isCompleted: false,
        accuracyScore: 0,
      }
    : null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label="Ruang Latihan & Penguasaan Bengkel"
        className="w-full max-w-4xl max-h-[90vh] flex flex-col retro-panel rounded-xl border-2 border-[#4EF0D0] bg-[#0F1423] shadow-2xl animate-pop-in overflow-hidden"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE4D3]/15 shrink-0">
          <div>
            <h2 className="text-lg font-bold text-[#F5A623] flex items-center gap-2 font-pixel-heading">
              <Wrench className="w-5 h-5 text-[#4EF0D0]" />
              Ruang Latihan &amp; Penguasaan
            </h2>
            <p className="text-xs text-[#EAE4D3]/75 mt-0.5">
              Latih ulang modul yang pernah kamu temui tanpa biaya atau batas waktu · XP Latihan hari ini: {dailyPracticeXpEarned}/20
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Ruang Latihan"
            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded border border-[#EAE4D3]/25 hover:border-[#4EF0D0] text-[#EAE4D3]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Sorotan Harian */}
          <div className="rounded-lg border border-[#F5A623]/45 bg-[#241B0D] px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <span className="text-[#F5A623] font-bold inline-flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{dailySpotlight.label}</span>
            </span>
            <span className="text-[11px] text-[#EAE4D3]/75">
              Ganti Teknik gratis kapan saja · Tanpa risiko jika dilewatkan
            </span>
          </div>

          {/* Pilihan Seed Tetap (Tantangan Hantu A / B / C) */}
          <div className="rounded-lg border border-[#4EF0D0]/30 bg-[#141D31] p-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <span className="text-[#4EF0D0] font-bold">
              Mode Seed Latihan (Hantu Rekor):
            </span>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setFixedSeedIdx(null)}
                className={`px-2.5 py-1 rounded border text-[11px] ${
                  fixedSeedIdx === null
                    ? 'bg-[#4EF0D0] text-[#0F1423] border-[#4EF0D0] font-bold'
                    : 'bg-[#0F1423] text-[#EAE4D3]/80 border-[#EAE4D3]/20'
                }`}
              >
                Acak Harian
              </button>
              {(['A', 'B', 'C'] as const).map((lbl, idx) => {
                const sIdx = idx as 0 | 1 | 2;
                return (
                  <button
                    key={lbl}
                    type="button"
                    onClick={() => setFixedSeedIdx(sIdx)}
                    className={`px-2.5 py-1 rounded border text-[11px] ${
                      fixedSeedIdx === sIdx
                        ? 'bg-[#F5A623] text-[#0F1423] border-[#F5A623] font-bold'
                        : 'bg-[#0F1423] text-[#EAE4D3]/80 border-[#EAE4D3]/20'
                    }`}
                  >
                    Tantangan {lbl} (#{GHOST_BALANCE.fixedPracticeSeeds[sIdx]})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Ringkasan Skin Alat */}
          <div className="rounded-lg border border-[#F5A623]/30 bg-[#161B2C] p-3 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
            <span className="text-[#F5A623] inline-flex items-center gap-1.5 font-bold">
              <Award className="w-4 h-4" />
              Skin Alat Kosmetik ({Object.keys(toolSkins).length}/{TOOL_SKIN_CATALOG.length}):
            </span>
            <div className="flex flex-wrap gap-2">
              {TOOL_SKIN_CATALOG.map((skin) => {
                const owned = Boolean(toolSkins[skin.tool]);
                return (
                  <span
                    key={skin.id}
                    title={skin.requirementText}
                    className={`px-2 py-0.5 rounded border ${
                      owned
                        ? 'bg-[#1E5631]/70 border-[#4EF0D0] text-[#4EF0D0]'
                        : 'bg-[#0F1423] border-[#EAE4D3]/15 text-[#EAE4D3]/45'
                    }`}
                  >
                    {owned ? skin.name : `🔒 ${skin.name}`}
                  </span>
                );
              })}
            </div>
          </div>

          {/* Grid Modul */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {definitions.map((def) => {
              const unlocked = isModuleUnlockedInPractice(def.id, modulesSeen);
              const stat = masteryStats[def.id];
              const stars = masteryStars[def.id] ?? computeModuleMasteryStars(stat);
              const xpInfo = getModuleMasteryXpProgress(masteryXp?.[def.id] ?? 0);
              const rec = practiceRecords[def.id];
              const curVariant = variantChoiceByType[def.id] ?? def.variants[0]?.id ?? 'CLASSIC';
              const curDiff = diffChoiceByType[def.id] ?? 1;
              const modTechs = getTechniquesForModule(def.id);
              const legacyTechs = getLegacyTechniquesForModule(def.id);
              const activeTechId = equippedTechniques?.[def.id] ?? '';
              const activeTech = resolveTechniqueById(activeTechId);
              const secVar = getSecretVariantForModule(def.id);
              const hasSecretVariant =
                secVar !== undefined && (secretVariantsFound ?? []).includes(secVar.variantId);
              const isSpotlight = dailySpotlight.moduleType === def.id;

              if (!unlocked) {
                return (
                  <div
                    key={def.id}
                    className="rounded-xl border border-[#EAE4D3]/10 bg-[#161B2C]/50 p-4 flex items-center justify-between gap-3 text-[#EAE4D3]/45"
                  >
                    <div className="space-y-1">
                      <div className="font-mono text-sm font-bold flex items-center gap-1.5">
                        <Lock className="w-3.5 h-3.5" />
                        <span>???</span>
                      </div>
                      <p className="text-[11px] font-mono">
                        Temui &amp; kerjakan modul ini di bengkel malam untuk membukanya di Ruang Latihan.
                      </p>
                    </div>
                  </div>
                );
              }

              return (
                <div
                  key={def.id}
                  className="rounded-xl border border-[#4EF0D0]/30 bg-[#161B2C] p-4 flex flex-col justify-between gap-3"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-bold text-sm text-[#F5A623] inline-flex items-center gap-1.5">
                          <span>{def.displayName}</span>
                          {isSpotlight && (
                            <span className="px-1.5 py-0.5 rounded bg-[#3A280A] text-[#F5A623] text-[10px] font-mono">
                              Sorotan
                            </span>
                          )}
                        </h3>
                        <div className="text-[11px] font-mono text-[#EAE4D3]/65">
                          Peringkat {xpInfo.rank}/5 · Selesai: {stat?.completions ?? 0}× · Rekord:{' '}
                          {rec ? `${rec.bestAccuracy}% (${(rec.bestDurationMs / 1000).toFixed(1)}d)` : '-'}
                        </div>
                      </div>
                      <div className="flex items-center gap-0.5 shrink-0" title={`Penguasaan ${stars}/3 bintang`}>
                        {[1, 2, 3].map((idx) => (
                          <Star
                            key={idx}
                            className={`w-4 h-4 ${
                              idx <= stars
                                ? 'text-[#F5A623] fill-[#F5A623]'
                                : 'text-[#EAE4D3]/20'
                            }`}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#0A0E17] border border-[#EAE4D3]/15 overflow-hidden">
                      <div
                        className="h-full bg-[#4EF0D0]"
                        style={{ width: `${Math.round(xpInfo.progressRatio * 100)}%` }}
                      />
                    </div>
                    <p className="text-xs text-[#EAE4D3]/80">{def.shortHint}</p>

                    {modTechs.length > 0 && (
                      <div className="rounded-lg bg-[#0F1423] border border-[#EAE4D3]/15 p-2 space-y-1 text-[11px]">
                        <div className="flex items-center justify-between gap-2 font-mono">
                          <span className="text-[#4EF0D0] font-bold">Teknik Aktif (Gratis):</span>
                          <select
                            aria-label={`Teknik untuk ${def.displayName}`}
                            value={activeTechId}
                            onChange={(e) =>
                              equipTechnique(def.id, e.target.value ? e.target.value : null)
                            }
                            className="rounded bg-[#161B2C] border border-[#4EF0D0]/40 px-2 py-0.5 text-[11px] text-[#EAE4D3]"
                          >
                            <option value="">Standar (Tanpa Teknik)</option>
                            {modTechs.map((t) => {
                              const unlockedT = xpInfo.rank >= t.requiredRank;
                              return (
                                <option key={t.id} value={t.id} disabled={!unlockedT}>
                                  {unlockedT ? t.name : `🔒 ${t.name} (Peringkat ${t.requiredRank})`}
                                </option>
                              );
                            })}
                            {legacyTechs.map((lt) => {
                              const unlockedL = isLegacyTechniqueUnlocked(lt.id, heirlooms);
                              return (
                                <option key={lt.id} value={lt.id} disabled={!unlockedL}>
                                  {unlockedL ? `✨ ${lt.name}` : `🔒 ${lt.name} (Pusaka Istimewa)`}
                                </option>
                              );
                            })}
                          </select>
                        </div>
                        {activeTech ? (
                          <div className="text-[10px] text-[#EAE4D3]/75 leading-snug">
                            <span className="text-[#4EF0D0]">+ {activeTech.upsideText}</span> ·{' '}
                            <span className="text-[#F5A623]">- {activeTech.tradeOffText}</span>
                          </div>
                        ) : secVar && !hasSecretVariant ? (
                          <div className="text-[10px] font-mono text-[#EAE4D3]/50">
                            Varian Rahasia: {secVar.hint}
                          </div>
                        ) : null}
                      </div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#EAE4D3]/10 text-xs font-mono">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <select
                        value={curVariant}
                        onChange={(e) =>
                          setVariantChoiceByType((prev) => ({
                            ...prev,
                            [def.id]: e.target.value,
                          }))
                        }
                        aria-label={`Pilih varian ${def.displayName}`}
                        className="rounded bg-[#0F1423] border border-[#EAE4D3]/25 px-2 py-1 text-[11px] text-[#EAE4D3]"
                      >
                        {def.variants.map((v) => (
                          <option key={v.id} value={v.id}>
                            {v.label}
                          </option>
                        ))}
                        {hasSecretVariant && secVar && (
                          <option value={secVar.variantId}>★ {secVar.label} (Rahasia)</option>
                        )}
                      </select>

                      <div className="inline-flex rounded border border-[#EAE4D3]/20 overflow-hidden">
                        {([1, 2, 3] as const).map((lv) => (
                          <button
                            key={lv}
                            type="button"
                            onClick={() =>
                              setDiffChoiceByType((prev) => ({ ...prev, [def.id]: lv }))
                            }
                            className={`px-2 py-1 text-[11px] ${
                              curDiff === lv
                                ? 'bg-[#4EF0D0] text-[#0F1423] font-bold'
                                : 'bg-[#0F1423] text-[#EAE4D3]/70'
                            }`}
                          >
                            L{lv}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleLaunchPractice(def)}
                      className="px-3 py-1.5 rounded-lg bg-[#4EF0D0] text-[#0F1423] font-bold text-xs inline-flex items-center gap-1 hover:brightness-110"
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>Latih</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {activeDef && practiceModule && (
        <MiniGameShell
          definition={activeDef}
          module={practiceModule}
          isPractice={true}
          ghostEligible={fixedSeedIdx !== null}
          onComplete={(res: MiniGameResult) => {
            recordPracticeResult(activeDef.id, res);
          }}
          onClose={() => setActiveDef(null)}
        />
      )}
    </div>
  );
}
