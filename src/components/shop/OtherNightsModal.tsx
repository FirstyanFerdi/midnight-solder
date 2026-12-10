import { useRef, useState } from 'react';
import {
  Compass,
  HelpCircle,
  Lock,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Trophy,
  X,
} from 'lucide-react';
import { SCENARIO_BALANCE } from '../../data/balance';
import {
  getScenarioById,
  SCENARIO_CHAPTER_META,
  SCENARIOS_CATALOG,
} from '../../data/scenarios';
import {
  computeChapterStars,
  getScenarioHint,
  isScenarioChapterUnlocked,
} from '../../engine/ScenarioEngine';
import { useGameStore } from '../../store/useGameStore';
import { ScenarioChapterId } from '../../types/game';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';

interface OtherNightsModalProps {
  isOpen: boolean;
  onClose: () => void;
  embedded?: boolean;
  searchQuery?: string;
}

export function OtherNightsModal({
  isOpen,
  onClose,
  embedded = false,
  searchQuery = '',
}: OtherNightsModalProps) {
  const scenarioRecords = useGameStore((s) => s.scenarioRecords);
  const unlockedScenarioChapters = useGameStore((s) => s.unlockedScenarioChapters);
  const lastScenarioOutcome = useGameStore((s) => s.lastScenarioOutcome);
  const startScenarioRun = useGameStore((s) => s.startScenarioRun);
  const retryActiveScenarioRun = useGameStore((s) => s.retryActiveScenarioRun);
  const dismissScenarioOutcome = useGameStore((s) => s.dismissScenarioOutcome);

  const [selectedChapter, setSelectedChapter] = useState<ScenarioChapterId>(1);
  const [hintOpenIds, setHintOpenIds] = useState<Record<string, boolean>>({});
  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen && !embedded, modalRef, onClose);

  if (!isOpen) return null;

  const toggleHint = (id: string) => {
    setHintOpenIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const qLower = searchQuery.trim().toLowerCase();
  const chapterSpecs = SCENARIOS_CATALOG.filter((s) => {
    if (qLower) {
      return `${s.title} ${s.intro}`.toLowerCase().includes(qLower);
    }
    return s.chapter === selectedChapter;
  });
  const chapterUnlocked = isScenarioChapterUnlocked(
    selectedChapter,
    unlockedScenarioChapters,
    SCENARIOS_CATALOG,
    scenarioRecords
  );

  const totalStarsAll = SCENARIOS_CATALOG.reduce(
    (sum, s) => sum + (scenarioRecords[s.id]?.stars ?? 0),
    0
  );

  const outcomeSpec = lastScenarioOutcome
    ? getScenarioById(lastScenarioOutcome.scenarioId)
    : undefined;

  const panel = (
    <div
      ref={embedded ? undefined : modalRef}
      className={
        embedded
          ? 'flex-1 flex flex-col min-h-0 overflow-hidden text-[#EAE4D3]'
          : 'w-full max-w-4xl max-h-[90vh] flex flex-col retro-panel rounded-xl border-2 border-[#4EF0D0] bg-[#0F1423] text-[#EAE4D3] shadow-2xl overflow-hidden'
      }
    >
      {/* Header */}
      {!embedded && (
        <div className="px-5 py-3.5 border-b border-[#EAE4D3]/15 bg-[#141A2C] flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-bold text-[#4EF0D0] font-pixel-heading flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#F5A623]" />
              <span>Malam Lain (Skenario Buatan Tangan)</span>
            </h2>
            <p className="text-xs font-mono text-[#EAE4D3]/70">
              Mode terpisah — tidak mengubah cerita atau save utama · Total Bintang: {totalStarsAll}/
              {SCENARIOS_CATALOG.length * 3}★
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Malam Lain"
            className="p-1.5 rounded-lg border border-[#EAE4D3]/20 hover:border-[#4EF0D0] text-[#EAE4D3]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

        {/* Kartu Ringkasan Skenario Baru Selesai */}
        {lastScenarioOutcome && outcomeSpec && (
          <div className="m-4 mb-0 rounded-xl border-2 border-[#F5A623] bg-[#1D1A14] p-4 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-xs font-mono text-[#F5A623] font-bold">
                  HASIL SKENARIO: {outcomeSpec.title}
                </div>
                <div className="text-sm font-bold text-[#EAE4D3] mt-0.5">
                  {outcomeSpec.closingMessage}
                </div>
              </div>
              <div className="text-right font-mono">
                <div className="text-lg font-bold text-[#F5A623]">
                  {'★'.repeat(lastScenarioOutcome.result.stars)}
                  {'☆'.repeat(3 - lastScenarioOutcome.result.stars)}
                </div>
                <div className="text-xs text-[#4EF0D0]">
                  Skor {lastScenarioOutcome.result.score}
                </div>
              </div>
            </div>
            <ul className="text-xs font-mono text-[#EAE4D3]/85 space-y-0.5">
              {lastScenarioOutcome.result.breakdown.map((b, i) => (
                <li key={i}>• {b}</li>
              ))}
            </ul>
            {lastScenarioOutcome.newlyUnlockedChapter && (
              <div className="px-2.5 py-1 rounded bg-[#1E5631] text-[#4EF0D0] text-xs font-mono font-bold inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                <span>
                  Bab {lastScenarioOutcome.newlyUnlockedChapter} kini terbuka!
                </span>
              </div>
            )}
            <div className="flex flex-wrap gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  const id = lastScenarioOutcome.scenarioId;
                  dismissScenarioOutcome();
                  onClose();
                  retryActiveScenarioRun(id);
                }}
                className="px-3.5 py-1.5 rounded-lg bg-[#4EF0D0] text-[#0F1423] font-bold text-xs inline-flex items-center gap-1.5"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Coba Lagi (Seed Sama)</span>
              </button>
              <button
                type="button"
                onClick={dismissScenarioOutcome}
                className="px-3.5 py-1.5 rounded-lg border border-[#EAE4D3]/25 bg-[#161B2C] text-[#EAE4D3] font-mono text-xs"
              >
                Pilih Skenario Lain
              </button>
            </div>
          </div>
        )}

        {/* Tab Bab 1..4 */}
        <div className="px-5 pt-3 flex flex-wrap gap-2 border-b border-[#EAE4D3]/10 bg-[#121728]">
          {([1, 2, 3, 4] as ScenarioChapterId[]).map((ch) => {
            const meta = SCENARIO_CHAPTER_META[ch];
            const unlocked = isScenarioChapterUnlocked(
              ch,
              unlockedScenarioChapters,
              SCENARIOS_CATALOG,
              scenarioRecords
            );
            const chStars = computeChapterStars(ch, SCENARIOS_CATALOG, scenarioRecords);
            return (
              <button
                key={ch}
                type="button"
                onClick={() => setSelectedChapter(ch)}
                className={`px-3 py-2 text-xs font-mono rounded-t-lg border-b-2 inline-flex items-center gap-1.5 transition-colors ${
                  selectedChapter === ch
                    ? 'border-[#4EF0D0] bg-[#19223B] text-[#4EF0D0] font-bold'
                    : 'border-transparent text-[#EAE4D3]/70 hover:text-[#EAE4D3]'
                }`}
              >
                {!unlocked && <Lock className="w-3 h-3 text-[#EAE4D3]/50" />}
                <span>{meta.title}</span>
                <span className="text-[10px] text-[#F5A623]">
                  ({chStars.earnedStars}/{chStars.maxStars}★)
                </span>
              </button>
            );
          })}
        </div>

        {/* Isi Bab */}
        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          <div className="rounded-lg bg-[#161D33] border border-[#EAE4D3]/15 p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div>
              <div className="font-bold text-[#F5A623]">
                {SCENARIO_CHAPTER_META[selectedChapter].title}
              </div>
              <div className="text-[#EAE4D3]/75">
                {SCENARIO_CHAPTER_META[selectedChapter].subtitle}
              </div>
            </div>
            {!chapterUnlocked && (
              <span className="px-2.5 py-1 rounded bg-[#251A24] border border-[#E05A47]/60 text-[#FFC4A8] font-mono text-[11px]">
                Kumpulkan {SCENARIO_BALANCE.starsToUnlockNextChapter}★ di Bab {selectedChapter - 1} untuk membuka
              </span>
            )}
          </div>

          {!chapterUnlocked ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {Array.from({ length: Math.max(2, chapterSpecs.length || 6) }).map((_, i) => (
                <div
                  key={i}
                  className="rounded-xl border border-[#EAE4D3]/10 bg-[#0B0F1A] p-4 flex items-center gap-3 opacity-70"
                >
                  <Lock className="w-5 h-5 text-[#EAE4D3]/40 shrink-0" />
                  <div>
                    <div className="font-mono font-bold text-sm text-[#EAE4D3]/60">
                      ??? — Skenario Terkunci
                    </div>
                    <div className="text-xs text-[#EAE4D3]/45">
                      Terbuka tanpa urutan kaku begitu Bab {selectedChapter} siap dimasuki.
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : chapterSpecs.length === 0 ? (
            <div className="text-xs font-mono text-[#EAE4D3]/65 text-center py-8">
              Skenario untuk bab ini belum dimuat.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {chapterSpecs.map((spec) => {
                const rec = scenarioRecords[spec.id];
                const stars = rec?.stars ?? 0;
                const showHint = Boolean(hintOpenIds[spec.id]);

                return (
                  <div
                    key={spec.id}
                    className="rounded-xl border border-[#EAE4D3]/20 bg-[#161D33] p-4 flex flex-col justify-between gap-3"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-bold text-sm text-[#F5A623]">{spec.title}</h3>
                        <span className="font-mono text-xs text-[#F5A623] shrink-0 inline-flex items-center gap-1">
                          <Star className="w-3.5 h-3.5" />
                          {stars}/3★
                        </span>
                      </div>
                      <p className="text-xs text-[#EAE4D3]/80 leading-snug">{spec.intro}</p>

                      <div className="flex flex-wrap gap-1.5">
                        {spec.rules.map((r, ri) => (
                          <span
                            key={ri}
                            className="px-2 py-0.5 rounded bg-[#0F1423] border border-[#4EF0D0]/30 text-[10px] font-mono text-[#4EF0D0]"
                          >
                            {r.description}
                          </span>
                        ))}
                      </div>

                      <div className="rounded-lg bg-[#0F1423] border border-[#EAE4D3]/10 p-2.5 text-[11px] font-mono space-y-0.5">
                        <div className={stars >= 1 ? 'text-[#4EF0D0]' : 'text-[#EAE4D3]/75'}>
                          ★☆☆ {spec.starTargets.star1Desc}
                        </div>
                        <div className={stars >= 2 ? 'text-[#4EF0D0]' : 'text-[#EAE4D3]/75'}>
                          ★★☆ {spec.starTargets.star2Desc}
                        </div>
                        <div className={stars >= 3 ? 'text-[#4EF0D0]' : 'text-[#EAE4D3]/75'}>
                          ★★★ {spec.starTargets.star3Desc}
                        </div>
                      </div>

                      {showHint && (
                        <div className="rounded-lg bg-[#1A2932] border border-[#4EF0D0]/40 p-2 text-[11px] text-[#4EF0D0]">
                          Petunjuk Gratis: {getScenarioHint(spec)}
                        </div>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-[#EAE4D3]/10">
                      <span className="text-[10px] font-mono text-[#EAE4D3]/60 inline-flex items-center gap-1">
                        <Trophy className="w-3 h-3 text-[#F5A623]" />
                        {spec.rewardLabel}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleHint(spec.id)}
                          className="px-2.5 py-1.5 rounded border border-[#EAE4D3]/25 bg-[#0F1423] text-[11px] font-mono text-[#EAE4D3]/85 hover:border-[#4EF0D0] inline-flex items-center gap-1"
                        >
                          <HelpCircle className="w-3 h-3" />
                          <span>{showHint ? 'Tutup' : 'Petunjuk'}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            onClose();
                            startScenarioRun(spec.id);
                          }}
                          className="px-3.5 py-1.5 rounded-lg bg-[#4EF0D0] text-[#0F1423] font-bold text-xs inline-flex items-center gap-1 hover:brightness-110"
                        >
                          <Play className="w-3.5 h-3.5" />
                          <span>{stars > 0 ? 'Main Lagi' : 'Mulai'}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
  );

  if (embedded) return panel;

  return (
    <div
      className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Mode Malam Lain"
    >
      {panel}
    </div>
  );
}
