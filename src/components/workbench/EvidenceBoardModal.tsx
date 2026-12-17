import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Cpu,
  Ear,
  FileSearch,
  History,
  Lightbulb,
  MessageSquare,
  Pin,
  Search,
  ShieldAlert,
  Volume2,
  Wrench,
  X,
  XCircle,
} from 'lucide-react';
import { MYSTERY_CASE_BALANCE } from '../../data/balance';
import { CASE_AUDIO_LIBRARY } from '../../data/cases/audioLibrary';
import { MYSTERY_CASES_BY_ID, MYSTERY_CASES_CATALOG } from '../../data/cases';
import { DEVICES } from '../../data/devices';
import {
  CASE_TOOL_META,
  areColdCasesUnlocked,
  computeDetectiveRank,
  evaluateActiveCaseBoard,
  getDetectiveRankTitle,
  getEvidenceHypothesisRelation,
  rollCaseOfferForNight,
} from '../../engine/CaseEngine';
import { SoundEngine } from '../../engine/SoundEngine';
import { useGameStore } from '../../store/useGameStore';
import {
  CaseAudioHintId,
  CaseToolId,
  MiniGameResult,
  RepairModule,
} from '../../types/game';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';
import { getMiniGameDefinition } from '../minigames/core/MiniGameRegistry';
import { MiniGameShell } from '../minigames/core/MiniGameShell';

interface EvidenceBoardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const TOOL_ORDER: readonly CaseToolId[] = [
  'INTERVIEW',
  'AUDIO_SMELL',
  'ISOLATION_TEST',
  'SCHEMATIC',
  'HISTORY',
];

function getToolIcon(tool: CaseToolId) {
  switch (tool) {
    case 'INTERVIEW':
      return MessageSquare;
    case 'AUDIO_SMELL':
      return Ear;
    case 'ISOLATION_TEST':
      return Cpu;
    case 'SCHEMATIC':
      return Search;
    case 'HISTORY':
      return History;
  }
}

export function EvidenceBoardModal({ isOpen, onClose }: EvidenceBoardModalProps) {
  const day = useGameStore((s) => s.day);
  const level = useGameStore((s) => s.level);
  const seed = useGameStore((s) => s.seed);
  const endlessMode = useGameStore((s) => s.endlessMode);
  const neighborhoodWarmth = useGameStore((s) => s.neighborhoodWarmth);
  const lastCaseOfferDay = useGameStore((s) => s.lastCaseOfferDay);
  const activeCases = useGameStore((s) => s.activeCases);
  const casesSolved = useGameStore((s) => s.casesSolved);
  const detectiveXp = useGameStore((s) => s.detectiveXp);
  const detectiveRank = useGameStore((s) => s.detectiveRank);
  const settings = useGameStore((s) => s.settings);

  const acceptMysteryCaseOffer = useGameStore((s) => s.acceptMysteryCaseOffer);
  const dismissMysteryCase = useGameStore((s) => s.dismissMysteryCase);
  const runMysteryCaseTool = useGameStore((s) => s.runMysteryCaseTool);
  const matchMysteryCaseAudio = useGameStore((s) => s.matchMysteryCaseAudio);
  const toggleCaseHypothesisPin = useGameStore((s) => s.toggleCaseHypothesisPin);
  const toggleCaseHypothesisEliminate = useGameStore((s) => s.toggleCaseHypothesisEliminate);
  const submitMysteryCaseGuess = useGameStore((s) => s.submitMysteryCaseGuess);
  const useMysteryCaseTrialPath = useGameStore((s) => s.useMysteryCaseTrialPath);
  const launchMysteryCaseToWorkbench = useGameStore((s) => s.launchMysteryCaseToWorkbench);

  const [selectedCaseId, setSelectedCaseId] = useState<string>(
    activeCases[0]?.caseId ?? ''
  );
  const [selectedEvidenceId, setSelectedEvidenceId] = useState<string | null>(null);
  const [focusedHypIdx, setFocusedHypIdx] = useState(0);
  const [audioDrawerOpen, setAudioDrawerOpen] = useState(false);
  const [statusBanner, setStatusBanner] = useState<string>(
    'Pilih alat selidik (1–5) di kiri untuk mengumpulkan Kartu Bukti, lalu cek hipotesis di kanan.'
  );
  const [schematicRun, setSchematicRun] = useState<{
    caseId: string;
    module: RepairModule;
  } | null>(null);

  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen && !schematicRun, modalRef, onClose);

  useEffect(() => {
    if (!activeCases.some((c) => c.caseId === selectedCaseId)) {
      setSelectedCaseId(activeCases[0]?.caseId ?? '');
      setSelectedEvidenceId(null);
      setFocusedHypIdx(0);
    }
  }, [activeCases, selectedCaseId]);

  const activeCase = activeCases.find((c) => c.caseId === selectedCaseId) ?? activeCases[0];
  const caseSpec = activeCase ? MYSTERY_CASES_BY_ID[activeCase.caseId] : undefined;

  const availableOffer = useMemo(() => {
    if (!isOpen || activeCases.length >= MYSTERY_CASE_BALANCE.maxActiveCases) return null;
    return rollCaseOfferForNight({
      state: {
        day,
        level,
        seed,
        activeCases,
        casesSolved,
        lastCaseOfferDay,
        neighborhoodWarmth,
        endlessMode,
      },
      catalog: MYSTERY_CASES_CATALOG,
      hasMainStoryArcTonight: false,
    });
  }, [
    isOpen,
    day,
    level,
    seed,
    activeCases,
    casesSolved,
    lastCaseOfferDay,
    neighborhoodWarmth,
    endlessMode,
  ]);

  const board = useMemo(
    () => (caseSpec && activeCase ? evaluateActiveCaseBoard(caseSpec, activeCase) : null),
    [caseSpec, activeCase]
  );

  const handleRunTool = (tool: CaseToolId) => {
    if (!caseSpec || !activeCase) return;
    if (tool === 'SCHEMATIC') {
      const schEvidence = caseSpec.evidencePool.find((e) => e.tool === 'SCHEMATIC');
      const alreadyCollected =
        schEvidence && activeCase.collectedEvidenceIds.includes(schEvidence.id);
      if (alreadyCollected) {
        setStatusBanner('Skema Lusuh kasus ini sudah selesai dipecahkan.');
        return;
      }
      const modType = schEvidence?.requiresSchematicModule ?? 'PROBE_HUNT';
      setSchematicRun({
        caseId: caseSpec.id,
        module: {
          id: `case_sch_${caseSpec.id}`,
          label: `Skema Lusuh: ${caseSpec.title}`,
          type: modType,
          variant: 'Skema',
          difficulty: caseSpec.tier,
          moduleSeed: seed + day * 31 + caseSpec.id.length * 13,
          position: { x: 50, y: 50 },
          isDiagnosed: true,
          isCompleted: false,
          accuracyScore: 0,
        },
      });
      return;
    }

    if (tool === 'AUDIO_SMELL') {
      setAudioDrawerOpen(true);
    }

    const res = runMysteryCaseTool(caseSpec.id, tool);
    setStatusBanner(res.bonusHint ? `${res.message} (${res.bonusHint})` : res.message);
  };

  useEffect(() => {
    if (!isOpen || schematicRun || !caseSpec || !activeCase) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      const k = e.key.toLowerCase();
      if (k >= '1' && k <= '5') {
        const tool = TOOL_ORDER[Number(k) - 1];
        if (tool) {
          e.preventDefault();
          handleRunTool(tool);
        }
        return;
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        setFocusedHypIdx((prev) => (prev + 1) % caseSpec.hypotheses.length);
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setFocusedHypIdx(
          (prev) => (prev - 1 + caseSpec.hypotheses.length) % caseSpec.hypotheses.length
        );
      } else if (k === 'p') {
        e.preventDefault();
        const hyp = caseSpec.hypotheses[focusedHypIdx];
        if (hyp) toggleCaseHypothesisPin(caseSpec.id, hyp.id);
      } else if (k === 'x') {
        e.preventDefault();
        const hyp = caseSpec.hypotheses[focusedHypIdx];
        if (hyp) toggleCaseHypothesisEliminate(caseSpec.id, hyp.id);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  if (!isOpen) return null;

  if (schematicRun) {
    const def = getMiniGameDefinition(schematicRun.module.type);
    if (def) {
      return (
        <MiniGameShell
          definition={def}
          module={schematicRun.module}
          orderSeedOffset={seed + day * 11}
          isPractice={false}
          onComplete={(res: MiniGameResult) => {
            const success = res.accuracy >= 60 && !res.skipped;
            const out = runMysteryCaseTool(schematicRun.caseId, 'SCHEMATIC', success);
            setSchematicRun(null);
            setStatusBanner(out.message);
          }}
          onClose={() => {
            setSchematicRun(null);
            setStatusBanner('Pembacaan Skema Lusuh ditunda tanpa penalti.');
          }}
        />
      );
    }
  }

  const computedRank = computeDetectiveRank(detectiveXp);
  const rankTitle = getDetectiveRankTitle(Math.max(detectiveRank, computedRank));
  const coldUnlocked = areColdCasesUnlocked(casesSolved, MYSTERY_CASES_CATALOG);

  const collectedCards =
    caseSpec && activeCase
      ? caseSpec.evidencePool.filter((e) =>
          activeCase.collectedEvidenceIds.includes(e.id) ||
          (e.tool === 'SCHEMATIC' &&
            activeCase.collectedEvidenceIds.includes(`${e.id}__fuzzy`))
        )
      : [];
  const fuzzySch =
    caseSpec &&
    activeCase?.collectedEvidenceIds.some((id) => id.endsWith('__fuzzy')) &&
    caseSpec.evidencePool.find((e) => e.tool === 'SCHEMATIC');

  const focusedEvidence =
    collectedCards.find((e) => e.id === selectedEvidenceId) ??
    collectedCards[collectedCards.length - 1] ??
    null;

  const targetAudioId = caseSpec?.evidencePool.find(
    (e) => e.tool === 'AUDIO_SMELL' && e.audioClueId
  )?.audioClueId;

  return (
    <div className="fixed inset-0 z-50 bg-[#080B14]/85 flex items-center justify-center p-3 sm:p-5">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label="Papan Bukti — Berkas Gang"
        className="w-full max-w-5xl max-h-[92vh] flex flex-col retro-panel rounded-xl border-2 border-[#4EF0D0] bg-[#0F1423] shadow-2xl animate-pop-in overflow-hidden"
      >
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b border-[#EAE4D3]/15 bg-[#13192D] shrink-0">
          <div>
            <h2 className="text-lg font-bold text-[#F5A623] font-pixel-heading flex items-center gap-2">
              <FileSearch className="w-5 h-5 text-[#4EF0D0]" />
              Berkas Gang — Papan Bukti Detektif
            </h2>
            <p className="text-xs font-mono text-[#EAE4D3]/75 mt-0.5">
              Peringkat {computedRank}/5 ({rankTitle}) · Tuntas: {casesSolved.length}/
              {MYSTERY_CASES_CATALOG.length} · Kasus Dingin:{' '}
              {coldUnlocked ? 'Terbuka' : 'Selesaikan semua kasus Tier 1–2'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            {activeCase && (
              <button
                type="button"
                onClick={() => {
                  dismissMysteryCase(activeCase.caseId);
                  setStatusBanner('Kasus dikembalikan dengan sopan tanpa penalti.');
                }}
                className="px-3 py-1.5 rounded border border-[#E05A47]/60 text-xs font-mono text-[#E05A47] hover:bg-[#E05A47]/15"
              >
                Tolak / Tunda Halus
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Papan Bukti"
              className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded border border-[#EAE4D3]/25 hover:border-[#4EF0D0] text-[#EAE4D3]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Pemilih berkas aktif + penawaran baru bila tersedia */}
        {(activeCases.length > 0 || availableOffer) && (
          <div className="px-5 py-2.5 bg-[#161B2C] border-b border-[#EAE4D3]/10 flex flex-wrap items-center gap-2 shrink-0">
            {activeCases.map((c) => {
              const sp = MYSTERY_CASES_BY_ID[c.caseId];
              const isCur = activeCase?.caseId === c.caseId;
              return (
                <button
                  key={c.caseId}
                  type="button"
                  onClick={() => {
                    setSelectedCaseId(c.caseId);
                    setSelectedEvidenceId(null);
                    setFocusedHypIdx(0);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-mono border transition-colors ${
                    isCur
                      ? 'bg-[#1A3B3A] border-[#4EF0D0] text-[#4EF0D0] font-bold'
                      : 'bg-[#0F1423] border-[#EAE4D3]/20 text-[#EAE4D3]/80 hover:border-[#F5A623]'
                  }`}
                >
                  {sp?.isColdCase ? '[Dingin] ' : `T${sp?.tier ?? 1} · `}
                  {sp?.title ?? c.caseId}
                </button>
              );
            })}

            {availableOffer && (
              <button
                type="button"
                onClick={() => {
                  const ok = acceptMysteryCaseOffer(availableOffer.id);
                  if (ok) {
                    setSelectedCaseId(availableOffer.id);
                    setStatusBanner(
                      `Berkas "${availableOffer.title}" dibuka. Gunakan alat 1–5 untuk menyelidiki.`
                    );
                  }
                }}
                className="ml-auto px-3 py-1.5 rounded-lg bg-[#F5A623] text-[#0F1423] text-xs font-bold hover:brightness-110"
              >
                + Terima Berkas Baru: {availableOffer.title}
              </button>
            )}
          </div>
        )}

        <div
          aria-live="polite"
          className="px-5 py-2 bg-[#0B101E] border-b border-[#4EF0D0]/20 text-xs font-mono text-[#4EF0D0] shrink-0"
        >
          {statusBanner}
        </div>

        {!activeCase || !caseSpec || !board ? (
          <div className="flex-1 p-8 flex flex-col items-center justify-center text-center gap-3">
            <FileSearch className="w-10 h-10 text-[#4EF0D0]/70" />
            <h3 className="text-base font-bold text-[#F5A623]">
              Belum Ada Berkas Gang Aktif
            </h3>
            <p className="text-xs font-mono text-[#EAE4D3]/75 max-w-md leading-relaxed">
              Mulai Hari {MYSTERY_CASE_BALANCE.unlockDay}, sesekali warga membawa perangkat
              dengan gejala misterius setiap 3–4 malam. Semuanya opsional, tanpa tenggat, dan
              bisa dibawa ke meja kerja kapan pun.
            </p>
            {availableOffer && (
              <button
                type="button"
                onClick={() => {
                  acceptMysteryCaseOffer(availableOffer.id);
                  setSelectedCaseId(availableOffer.id);
                }}
                className="mt-2 px-4 py-2 rounded-lg bg-[#4EF0D0] text-[#0F1423] font-bold text-xs"
              >
                Periksa Berkas Tersedia: {availableOffer.title}
              </button>
            )}
          </div>
        ) : (
          <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-[1.05fr_1.15fr] gap-4">
            {/* SISI KIRI: Gejala, 5 Alat Selidik, & Kartu Bukti */}
            <div className="space-y-4">
              <div className="p-3.5 rounded-xl bg-[#161B2C] border border-[#F5A623]/35">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono uppercase tracking-wider text-[#F5A623]">
                    Laporan Gejala · {caseSpec.customerName} (
                    {DEVICES[caseSpec.deviceId]?.name ?? caseSpec.deviceId})
                  </span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#0F1423] border border-[#EAE4D3]/20 text-[#EAE4D3]/80">
                    Salah gratis: {activeCase.wrongGuessCount}/
                    {MYSTERY_CASE_BALANCE.maxFreeWrongGuesses}
                  </span>
                </div>
                <ul className="mt-2 space-y-1 text-xs text-[#EAE4D3]/90 list-disc pl-4">
                  {caseSpec.symptoms.map((sym, i) => (
                    <li key={i}>{sym}</li>
                  ))}
                </ul>
              </div>

              {/* 5 Alat Penyelidikan */}
              <div>
                <div className="text-xs font-mono font-bold text-[#4EF0D0] mb-2">
                  Alat Penyelidikan (Pintasan Keyboard 1–5)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {TOOL_ORDER.map((toolId, idx) => {
                    const meta = CASE_TOOL_META[toolId];
                    const Icon = getToolIcon(toolId);
                    const hasCardsInPool = caseSpec.evidencePool.some((e) => e.tool === toolId);
                    const used = activeCase.completedTools.includes(toolId);
                    const costSample =
                      caseSpec.evidencePool.find((e) => e.tool === toolId)?.costMinutes ?? 3;
                    return (
                      <button
                        key={toolId}
                        type="button"
                        disabled={!hasCardsInPool}
                        onClick={() => handleRunTool(toolId)}
                        className={`p-2.5 rounded-lg border text-left transition-colors ${
                          !hasCardsInPool
                            ? 'bg-[#0F1423]/50 border-[#EAE4D3]/10 text-[#EAE4D3]/35 cursor-not-allowed'
                            : used
                              ? 'bg-[#1A3B3A]/60 border-[#4EF0D0]/60 text-[#EAE4D3]'
                              : 'bg-[#161B2C] border-[#EAE4D3]/25 hover:border-[#F5A623] text-[#EAE4D3]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1.5 text-xs font-bold">
                          <span className="inline-flex items-center gap-1.5 text-[#F5A623]">
                            <Icon className="w-3.5 h-3.5 text-[#4EF0D0]" />
                            [{idx + 1}] {meta.label}
                          </span>
                          <span className="text-[10px] font-mono text-[#EAE4D3]/70">
                            {used
                              ? '✓ Dicatat'
                              : hasCardsInPool
                                ? `${settings.zenMode ? '0m' : `${costSample}m`}`
                                : 'Nihil'}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#EAE4D3]/75 mt-1 leading-snug">
                          {meta.shortAction}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Drawer Telinga & Hidung + Pustaka Bunyi */}
              {audioDrawerOpen && (
                <div className="p-3.5 rounded-xl bg-[#111829] border border-[#4EF0D0]/50 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-[#4EF0D0] inline-flex items-center gap-1.5">
                      <Volume2 className="w-4 h-4" />
                      Pustaka Bunyi &amp; Bau Bengkel
                    </span>
                    {targetAudioId && (
                      <button
                        type="button"
                        onClick={() => SoundEngine.playCaseAcousticClue(targetAudioId)}
                        className="px-2.5 py-1 rounded bg-[#F5A623] text-[#0F1423] text-[11px] font-bold"
                      >
                        Putar Bunyi Perangkat Ini
                      </button>
                    )}
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                    {CASE_AUDIO_LIBRARY.map((item) => {
                      const matched = activeCase.audioMatchedId === item.id;
                      return (
                        <div
                          key={item.id}
                          className={`p-2 rounded border text-[11px] space-y-1 ${
                            matched
                              ? 'bg-[#1E5631]/40 border-[#4EF0D0] text-[#EAE4D3]'
                              : 'bg-[#0F1423] border-[#EAE4D3]/15 text-[#EAE4D3]/85'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1 font-bold">
                            <span>{item.name}</span>
                            <button
                              type="button"
                              onClick={() => SoundEngine.playCaseAcousticClue(item.id)}
                              className="px-1.5 py-0.5 rounded bg-[#1A3B3A] text-[#4EF0D0] text-[10px]"
                            >
                              Dengar
                            </button>
                          </div>
                          <div className="text-[10px] text-[#EAE4D3]/70">{item.smellProfile}</div>
                          <button
                            type="button"
                            onClick={() => {
                              const out = matchMysteryCaseAudio(
                                caseSpec.id,
                                item.id as CaseAudioHintId
                              );
                              setStatusBanner(out.message);
                            }}
                            className="w-full py-1 rounded border border-[#4EF0D0]/40 hover:bg-[#4EF0D0]/15 text-[#4EF0D0] font-mono text-[10px]"
                          >
                            {matched ? '✓ Pola Cocok' : 'Cocokkan ke Kasus Ini'}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Daftar Kartu Bukti Terkumpul */}
              <div className="space-y-2">
                <div className="text-xs font-mono font-bold text-[#F5A623]">
                  Kartu Bukti Terkumpul ({collectedCards.length}/{caseSpec.evidencePool.length})
                </div>
                {collectedCards.length === 0 ? (
                  <div className="p-3 rounded-lg border border-dashed border-[#EAE4D3]/20 text-xs font-mono text-[#EAE4D3]/60">
                    Belum ada Kartu Bukti. Jalankan minimal 2 alat selidik untuk mengeliminasi
                    penyebab yang salah.
                  </div>
                ) : (
                  <div className="space-y-2">
                    {collectedCards.map((ev) => {
                      const isSelected = focusedEvidence?.id === ev.id;
                      const isFuzzy = Boolean(
                        fuzzySch && ev.id === fuzzySch.id && activeCase.schematicResult === 'FUZZY'
                      );
                      return (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => setSelectedEvidenceId(ev.id)}
                          className={`w-full text-left p-3 rounded-lg border transition-colors ${
                            isSelected
                              ? 'bg-[#1A3B3A]/70 border-[#4EF0D0]'
                              : 'bg-[#161B2C] border-[#EAE4D3]/20 hover:border-[#F5A623]/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 text-xs font-bold">
                            <span className="text-[#EAE4D3]">
                              {ev.title} {isFuzzy ? '(Samar)' : ''}
                            </span>
                            <span className="text-[10px] font-mono text-[#4EF0D0]">
                              {CASE_TOOL_META[ev.tool].label}
                            </span>
                          </div>
                          <p className="text-[11px] text-[#EAE4D3]/80 mt-1">{ev.detailText}</p>
                          {ev.audioCaption && (
                            <p className="text-[10px] font-mono text-[#F5A623] mt-1">
                              Bunyi: {ev.audioCaption} · Bau: {ev.smellText}
                            </p>
                          )}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* SISI KANAN: 4-6 Hipotesis Penyebab & Deduksi Akhir */}
            <div className="flex flex-col justify-between gap-4">
              <div className="space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-mono font-bold text-[#F5A623]">
                    Hipotesis Penyebab (↑/↓ · P: Tandai · X: Coret)
                  </span>
                  <span className="text-[11px] font-mono text-[#4EF0D0]">
                    Tersisa konsisten: {board.survivingHypotheses.length}/
                    {caseSpec.hypotheses.length}
                  </span>
                </div>

                {activeCase.hintRevealed && (
                  <div className="p-2.5 rounded-lg bg-[#F5A623]/15 border border-[#F5A623] text-xs font-mono text-[#F5A623] flex items-center gap-2">
                    <Lightbulb className="w-4 h-4 shrink-0" />
                    <span>
                      Petunjuk Lembut Aktif: satu pilihan keliru sudah dicoret otomatis. Kamu
                      bebas mengunci dugaan ulang atau langsung memilih Jalur Trial &amp; Error.
                    </span>
                  </div>
                )}

                <div className="space-y-2">
                  {caseSpec.hypotheses.map((hyp, idx) => {
                    const isAutoElim = board.autoEliminatedIds.includes(hyp.id);
                    const isManualElim = activeCase.eliminatedHypothesisIds.includes(hyp.id);
                    const isPinned = activeCase.pinnedHypothesisIds.includes(hyp.id);
                    const isFocused = focusedHypIdx === idx;
                    const supCount = board.supportScoreByHypId[hyp.id] ?? 0;
                    const weakCount = board.weakenScoreByHypId[hyp.id] ?? 0;
                    const relWithSelected = focusedEvidence
                      ? getEvidenceHypothesisRelation(focusedEvidence, hyp.id)
                      : null;

                    return (
                      <div
                        key={hyp.id}
                        onClick={() => setFocusedHypIdx(idx)}
                        className={`p-3 rounded-xl border transition-colors ${
                          isFocused
                            ? 'border-[#4EF0D0] bg-[#162738]'
                            : isAutoElim || isManualElim
                              ? 'border-[#EAE4D3]/10 bg-[#0B101E]/80 opacity-65'
                              : 'border-[#EAE4D3]/20 bg-[#161B2C]'
                        }`}
                      >
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <div className="flex flex-wrap items-center gap-1.5">
                              {isPinned && (
                                <span className="px-1.5 py-0.5 rounded bg-[#F5A623]/25 text-[#F5A623] text-[10px] font-mono font-bold">
                                  ★ Ditandai
                                </span>
                              )}
                              {isAutoElim && (
                                <span className="px-1.5 py-0.5 rounded bg-[#E05A47]/20 text-[#E05A47] text-[10px] font-mono font-bold">
                                  [X] Tercoret Bukti
                                </span>
                              )}
                              {!isAutoElim && isManualElim && (
                                <span className="px-1.5 py-0.5 rounded bg-[#EAE4D3]/15 text-[#EAE4D3]/80 text-[10px] font-mono">
                                  [Coret Manual]
                                </span>
                              )}
                              <span
                                className={`text-xs font-bold ${
                                  isAutoElim || isManualElim
                                    ? 'line-through text-[#EAE4D3]/55'
                                    : 'text-[#EAE4D3]'
                                }`}
                              >
                                {hyp.label}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#EAE4D3]/75 mt-1">
                              {hyp.description}
                            </p>
                            <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[10px] font-mono">
                              <span className="text-[#4EF0D0]">[+] Menguatkan: {supCount}</span>
                              <span className="text-[#F5A623]">[-] Melemahkan: {weakCount}</span>
                              {relWithSelected && relWithSelected.relation !== 'NEUTRAL' && (
                                <span className="px-1.5 py-0.5 rounded bg-[#0F1423] border border-[#EAE4D3]/20 text-[#EAE4D3]">
                                  Kartu Dipilih: {relWithSelected.iconText} {relWithSelected.label}
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <button
                              type="button"
                              aria-label={`Tandai hipotesis ${hyp.shortTag}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleCaseHypothesisPin(caseSpec.id, hyp.id);
                              }}
                              className={`p-1.5 rounded border text-xs ${
                                isPinned
                                  ? 'bg-[#F5A623] text-[#0F1423] border-[#F5A623]'
                                  : 'bg-[#0F1423] text-[#EAE4D3]/80 border-[#EAE4D3]/20 hover:border-[#F5A623]'
                              }`}
                              title="Tandai kandidat (P)"
                            >
                              <Pin className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Coret hipotesis ${hyp.shortTag}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                toggleCaseHypothesisEliminate(caseSpec.id, hyp.id);
                              }}
                              className={`p-1.5 rounded border text-xs ${
                                isManualElim
                                  ? 'bg-[#E05A47]/25 text-[#E05A47] border-[#E05A47]'
                                  : 'bg-[#0F1423] text-[#EAE4D3]/80 border-[#EAE4D3]/20 hover:border-[#E05A47]'
                              }`}
                              title="Coret manual (X)"
                            >
                              <XCircle className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Panel Aksi Deduksi & Jalur Perbaikan */}
              <div className="p-3.5 rounded-xl bg-[#13192D] border border-[#4EF0D0]/40 space-y-2.5">
                {activeCase.status === 'OPEN' ? (
                  <>
                    <div className="text-xs font-mono text-[#EAE4D3]/85">
                      Kandidat terpilih:{' '}
                      <strong className="text-[#4EF0D0]">
                        {caseSpec.hypotheses[focusedHypIdx]?.label ?? '—'}
                      </strong>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          const hyp = caseSpec.hypotheses[focusedHypIdx];
                          if (!hyp) return;
                          const out = submitMysteryCaseGuess(caseSpec.id, hyp.id);
                          setStatusBanner(out.message);
                        }}
                        className="flex-1 min-w-[180px] px-4 py-2 rounded-lg bg-[#4EF0D0] text-[#0F1423] font-bold text-xs inline-flex items-center justify-center gap-1.5 hover:brightness-110"
                      >
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Kunci Dugaan Akhir</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          useMysteryCaseTrialPath(caseSpec.id);
                          setStatusBanner(
                            'Jalur Trial & Error dipilih. Perangkat siap diperbaiki secara penuh di Meja Kerja.'
                          );
                        }}
                        className="px-3.5 py-2 rounded-lg bg-[#161B2C] border border-[#F5A623]/60 text-[#F5A623] font-bold text-xs inline-flex items-center gap-1.5 hover:bg-[#F5A623]/15"
                      >
                        <ShieldAlert className="w-4 h-4" />
                        <span>Jalur Trial &amp; Error (Nol Penalti)</span>
                      </button>
                    </div>
                  </>
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="text-xs font-mono text-[#4EF0D0]">
                      {activeCase.status === 'SOLVED_DEDUCTION'
                        ? `Jalur Efisien terbuka: modul tunggal (${caseSpec.recommendedModule}) + komponen gratis (${caseSpec.recommendedPart})!`
                        : 'Jalur Trial & Error siap di Meja Kerja dengan modul perbaikan standar.'}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const ok = launchMysteryCaseToWorkbench(caseSpec.id);
                        if (ok) onClose();
                      }}
                      className="px-4 py-2 rounded-lg bg-[#F5A623] text-[#0F1423] font-bold text-xs inline-flex items-center gap-1.5 hover:brightness-110"
                    >
                      <Wrench className="w-4 h-4" />
                      <span>Bawa ke Meja Kerja</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
