import { useMemo, useRef, useState } from 'react';
import { Award, BookOpen, CheckCircle2, Lock, Play, ShieldCheck, X } from 'lucide-react';
import { EXAM_BALANCE } from '../../data/balance';
import { EXAM_BY_ID, EXAM_CATALOG, EXAM_MINI_CASES } from '../../data/exams';
import {
  buildExamCalibrationGhostReplay,
  buildExamModuleSpec,
  computeExamScore,
  ExamBotProfile,
  isExamUnlocked,
} from '../../engine/ExamEngine';
import { useGameStore } from '../../store/useGameStore';
import { ExamGrade, ExamSpec, ExamTierId } from '../../types/game';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';
import { DialogueBox } from '../counter/DialogueBox';
import { getMiniGameDefinition } from '../minigames/core/MiniGameRegistry';
import { MiniGameShell } from '../minigames/core/MiniGameShell';

interface ExamModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const GRADE_STYLE: Record<ExamGrade, string> = {
  SEMPURNA: 'bg-[#F5A623] text-[#0F1423] border-[#FFE099]',
  CUM_LAUDE: 'bg-[#4EF0D0] text-[#0F1423] border-[#C2FFF1]',
  LULUS: 'bg-[#1E5631] text-[#4EF0D0] border-[#4EF0D0]',
  BELUM_LULUS: 'bg-[#521C29] text-[#FFC4A8] border-[#E05A47]',
};

export function ExamModal({ isOpen, onClose }: ExamModalProps) {
  const level = useGameStore((s) => s.level);
  const masteryXp = useGameStore((s) => s.masteryXp);
  const settings = useGameStore((s) => s.settings);
  const examState = useGameStore((s) => s.examState);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const recordExamAttemptResult = useGameStore((s) => s.recordExamAttemptResult);
  const triggerTeguhArcIfPending = useGameStore((s) => s.triggerTeguhArcIfPending);

  const [practiceGhostMode, setPracticeGhostMode] = useState<'NONE' | 'BIASA' | 'AHLI'>('BIASA');
  const [session, setSession] = useState<{
    examId: ExamTierId;
    isPractice: boolean;
    stepIndex: number;
    accuracies: number[];
    cleanlinessScores: number[];
    efficiencyScores: number[];
    usedFriendlyAssist: boolean;
    stage: 'RUNNING_MODULES' | 'MINI_CASE' | 'SUMMARY';
    miniCaseCorrect?: boolean;
    teguhComment?: string;
    lastResult?: ReturnType<typeof computeExamScore>;
  } | null>(null);

  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen, modalRef, onClose);

  const currentSpec: ExamSpec | null = useMemo(
    () => (session ? EXAM_BY_ID[session.examId] : null),
    [session]
  );

  if (!isOpen) return null;

  const friendlyMode = Boolean(settings.examFriendlyMode);

  const startSession = (examId: ExamTierId, isPractice: boolean) => {
    setSession({
      examId,
      isPractice,
      stepIndex: 0,
      accuracies: [],
      cleanlinessScores: [],
      efficiencyScores: [],
      usedFriendlyAssist: !isPractice && friendlyMode,
      stage: 'RUNNING_MODULES',
    });
  };

  const finalizeSession = (nextAcc: number[], nextClean: number[], nextEff: number[], miniCorrect?: boolean) => {
    if (!session) return;
    const spec = EXAM_BY_ID[session.examId];
    if (session.isPractice) {
      const evalRes = computeExamScore({
        moduleAccuracies: nextAcc,
        cleanlinessScores: nextClean,
        efficiencyScores: nextEff,
        includesMiniCase: spec.includesMiniCase,
        miniCaseCorrect: miniCorrect,
        usedFriendlyAssist: false,
      });
      setSession({
        ...session,
        accuracies: nextAcc,
        cleanlinessScores: nextClean,
        efficiencyScores: nextEff,
        miniCaseCorrect: miniCorrect,
        teguhComment:
          'Latihan selesai! Bila sudah siap, coba langsung mode Ujian Resmi untuk mengunci sertifikat dan komentar Pak Teguh.',
        lastResult: evalRes,
        stage: 'SUMMARY',
      });
      return;
    }

    const res = recordExamAttemptResult({
      examId: session.examId,
      moduleAccuracies: nextAcc,
      cleanlinessScores: nextClean,
      efficiencyScores: nextEff,
      miniCaseCorrect: miniCorrect,
      usedFriendlyAssist: session.usedFriendlyAssist,
    });
    setSession({
      ...session,
      accuracies: nextAcc,
      cleanlinessScores: nextClean,
      efficiencyScores: nextEff,
      miniCaseCorrect: miniCorrect,
      teguhComment: res.teguhComment,
      lastResult: {
        finalScore: res.finalScore,
        grade: res.grade,
        passed: res.passed,
        breakdown: {
          accuracyAvg: Math.round((nextAcc.reduce((a, b) => a + b, 0) / Math.max(1, nextAcc.length)) * 10) / 10,
          cleanlinessAvg: 95,
          efficiencyAvg: Math.round((nextEff.reduce((a, b) => a + b, 0) / Math.max(1, nextEff.length)) * 10) / 10,
          caseDelta: spec.includesMiniCase ? (miniCorrect ? 4 : -4) : 0,
          assistMultiplier: session.usedFriendlyAssist ? EXAM_BALANCE.friendlyAssistMultiplier : 1,
        },
      },
      stage: 'SUMMARY',
    });
  };

  // Runner MiniGameShell bila sedang menjalankan tahap ujian
  if (session && currentSpec && session.stage === 'RUNNING_MODULES') {
    const modSpec = buildExamModuleSpec(currentSpec, session.stepIndex, session.isPractice);
    const def = getMiniGameDefinition(modSpec.type);
    const ghostReplay =
      session.isPractice && practiceGhostMode !== 'NONE'
        ? buildExamCalibrationGhostReplay({
            examId: currentSpec.id,
            stepIndex: session.stepIndex,
            profile: practiceGhostMode as Extract<ExamBotProfile, 'BIASA' | 'AHLI'>,
          })
        : null;

    if (def) {
      return (
        <MiniGameShell
          key={`exam_shell_${currentSpec.id}_${session.stepIndex}_${session.isPractice}`}
          definition={def}
          module={modSpec}
          isPractice={session.isPractice}
          ghostEligible={session.isPractice && practiceGhostMode !== 'NONE'}
          externalGhostReplay={ghostReplay}
          onComplete={(res) => {
            const effScore = Math.max(55, Math.min(100, Math.round(105 - res.durationMs / 650)));
            const nextAcc = [...session.accuracies, res.accuracy];
            const nextClean = [...session.cleanlinessScores, res.mistakes === 0 ? 100 : Math.max(70, 96 - res.mistakes * 8)];
            const nextEff = [...session.efficiencyScores, effScore];
            const usedAssistNow = session.usedFriendlyAssist || res.usedAssist;

            if (session.stepIndex + 1 < currentSpec.modules.length) {
              setSession({
                ...session,
                stepIndex: session.stepIndex + 1,
                accuracies: nextAcc,
                cleanlinessScores: nextClean,
                efficiencyScores: nextEff,
                usedFriendlyAssist: usedAssistNow,
              });
            } else if (currentSpec.includesMiniCase) {
              setSession({
                ...session,
                accuracies: nextAcc,
                cleanlinessScores: nextClean,
                efficiencyScores: nextEff,
                usedFriendlyAssist: usedAssistNow,
                stage: 'MINI_CASE',
              });
            } else {
              finalizeSession(nextAcc, nextClean, nextEff);
            }
          }}
          onClose={() => setSession(null)}
        />
      );
    }
  }

  const miniPuzzle =
    session && session.stage === 'MINI_CASE' ? EXAM_MINI_CASES[session.examId] : undefined;

  return (
    <div className="fixed inset-0 z-50 bg-black/82 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="exam-modal-title"
        className="w-full max-w-4xl max-h-[92vh] flex flex-col retro-panel rounded-xl border-2 border-[#F5A623] bg-[#0F1423] shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-6 py-4 border-b border-[#EAE4D3]/15 bg-[#121829]">
          <div>
            <h2
              id="exam-modal-title"
              className="text-base sm:text-lg font-bold text-[#F5A623] font-pixel-heading inline-flex items-center gap-2"
            >
              <Award className="w-5 h-5 text-[#4EF0D0]" aria-hidden="true" />
              <span>Ujian Sertifikasi Teknisi · Pak Haji Teguh</span>
            </h2>
            <p className="text-xs font-mono text-[#EAE4D3]/75 mt-0.5">
              Gelar Aktif: <strong className="text-[#4EF0D0]">{examState.highestTitle ?? 'Belum Bersertifikat'}</strong> · Ulang tak terbatas tanpa penalti uang maupun reputasi.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Ujian Sertifikasi"
            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded border border-[#EAE4D3]/25 hover:border-[#4EF0D0]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto p-5 space-y-4">
          {/* Tahap Soal Kasus Mini pada TELITI / MASTER */}
          {session && session.stage === 'MINI_CASE' && miniPuzzle && (
            <div className="rounded-xl border-2 border-[#4EF0D0] bg-[#161B2C] p-5 space-y-3">
              <div className="text-xs font-mono text-[#4EF0D0] font-bold">
                SOAL DEDUKSI KASUS MINI · {EXAM_BY_ID[session.examId].name}
              </div>
              <p className="text-sm text-[#EAE4D3] leading-relaxed">{miniPuzzle.prompt}</p>
              <ul className="space-y-1 text-xs font-mono text-[#F5D67B] bg-[#0F1423] p-3 rounded border border-[#EAE4D3]/15">
                {miniPuzzle.symptoms.map((sym, idx) => (
                  <li key={idx}>• {sym}</li>
                ))}
              </ul>
              <div className="space-y-2">
                {miniPuzzle.options.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      finalizeSession(
                        session.accuracies,
                        session.cleanlinessScores,
                        session.efficiencyScores,
                        opt.id === miniPuzzle.correctOptionId
                      )
                    }
                    className="w-full text-left px-4 py-2.5 rounded-lg bg-[#19223B] border border-[#EAE4D3]/25 hover:border-[#4EF0D0] text-xs sm:text-sm text-[#EAE4D3] font-semibold"
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Ringkasan Hasil Ujian */}
          {session && session.stage === 'SUMMARY' && session.lastResult && (
            <div className="rounded-xl border-2 border-[#F5A623] bg-[#161B2C] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="text-xs font-mono text-[#4EF0D0]">
                    {session.isPractice ? 'HASIL LATIHAN UJIAN' : 'LAPORAN PENILAIAN PAK HAJI TEGUH'}
                  </div>
                  <h3 className="text-base font-bold text-[#EAE4D3]">
                    {EXAM_BY_ID[session.examId].name}
                  </h3>
                </div>
                <span
                  className={`px-3 py-1 rounded-lg border text-xs font-mono font-bold ${GRADE_STYLE[session.lastResult.grade]}`}
                >
                  {session.lastResult.grade} · {session.lastResult.finalScore}/100
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs font-mono">
                <div className="rounded bg-[#0F1423] p-2.5 border border-[#EAE4D3]/15">
                  <span className="text-[#EAE4D3]/65 block">Akurasi (65%)</span>
                  <strong className="text-[#4EF0D0]">{session.lastResult.breakdown.accuracyAvg}%</strong>
                </div>
                <div className="rounded bg-[#0F1423] p-2.5 border border-[#EAE4D3]/15">
                  <span className="text-[#EAE4D3]/65 block">Kebersihan (20%)</span>
                  <strong className="text-[#4EF0D0]">{session.lastResult.breakdown.cleanlinessAvg}%</strong>
                </div>
                <div className="rounded bg-[#0F1423] p-2.5 border border-[#EAE4D3]/15">
                  <span className="text-[#EAE4D3]/65 block">Efisiensi (15%)</span>
                  <strong className="text-[#F5A623]">{session.lastResult.breakdown.efficiencyAvg}%</strong>
                </div>
                <div className="rounded bg-[#0F1423] p-2.5 border border-[#EAE4D3]/15">
                  <span className="text-[#EAE4D3]/65 block">Pengali Ramah</span>
                  <strong className="text-[#EAE4D3]">×{session.lastResult.breakdown.assistMultiplier}</strong>
                </div>
              </div>

              {session.teguhComment && (
                <DialogueBox
                  speaker="Pak Haji Teguh"
                  role="Ketua Dewan Penguji"
                  portraitCustomerId="char_teguh"
                  expression={session.lastResult.passed ? 'happy' : 'anxious'}
                  text={session.teguhComment}
                  reduceMotion={settings.reduceMotion}
                />
              )}

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => startSession(session.examId, session.isPractice)}
                  className="px-4 py-2 rounded-lg bg-[#F5A623] text-[#0F1423] font-bold text-xs"
                >
                  Ulangi {session.isPractice ? 'Latihan' : 'Ujian Resmi'} (Gratis)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setSession(null);
                    triggerTeguhArcIfPending();
                  }}
                  className="px-4 py-2 rounded-lg bg-[#1A3B3A] border border-[#4EF0D0]/45 text-[#4EF0D0] font-mono text-xs"
                >
                  Kembali ke Daftar Ujian
                </button>
              </div>
            </div>
          )}

          {/* Pengaturan Ujian Ramah & Hantu Latihan */}
          {!session && (
            <>
              <div className="rounded-xl border border-[#4EF0D0]/30 bg-[#161B2C] p-3.5 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
                <label className="inline-flex items-center gap-2 cursor-pointer text-[#EAE4D3]">
                  <input
                    type="checkbox"
                    checked={friendlyMode}
                    onChange={(e) => updateSettings({ examFriendlyMode: e.target.checked })}
                    className="rounded border-[#4EF0D0]"
                  />
                  <ShieldCheck className="w-4 h-4 text-[#4EF0D0]" aria-hidden="true" />
                  <span>
                    Mode Ujian Ramah (aktifkan Assist saat ujian · skor akhir ×{EXAM_BALANCE.friendlyAssistMultiplier})
                  </span>
                </label>

                <div className="flex items-center gap-2">
                  <span className="text-[#EAE4D3]/70">Hantu Latihan:</span>
                  {(['NONE', 'BIASA', 'AHLI'] as const).map((gm) => (
                    <button
                      key={gm}
                      type="button"
                      onClick={() => setPracticeGhostMode(gm)}
                      className={`px-2 py-1 rounded border text-[11px] ${
                        practiceGhostMode === gm
                          ? 'bg-[#4EF0D0] text-[#0F1423] font-bold border-[#4EF0D0]'
                          : 'bg-[#0F1423] border-[#EAE4D3]/20 text-[#EAE4D3]/75'
                      }`}
                    >
                      {gm === 'NONE' ? 'Off' : gm}
                    </button>
                  ))}
                </div>
              </div>

              {/* Daftar 5 Tingkat Ujian */}
              <div className="space-y-3">
                {EXAM_CATALOG.map((spec) => {
                  const lockCheck = isExamUnlocked(spec, {
                    level,
                    masteryXp,
                    records: examState.records,
                  });
                  const rec = examState.records[spec.id];
                  const passed = Boolean(rec && rec.bestGrade !== 'BELUM_LULUS');

                  return (
                    <div
                      key={spec.id}
                      className={`rounded-xl border p-4 space-y-2.5 ${
                        passed
                          ? 'bg-[#1E5631]/28 border-[#4EF0D0]/65'
                          : lockCheck.unlocked
                            ? 'bg-[#161B2C] border-[#F5A623]/45'
                            : 'bg-[#0C101B] border-[#EAE4D3]/15 opacity-85'
                      }`}
                    >
                      <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-[#EAE4D3]">{spec.name}</span>
                            <span className="px-1.5 py-0.5 rounded bg-[#080B14] border border-[#EAE4D3]/15 text-[10px] font-mono text-[#F5A623]">
                              Seed #{spec.fixedSeed}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-[#080B14] text-[10px] font-mono text-[#4EF0D0]">
                              Gelar: {spec.grantedTitle}
                            </span>
                          </div>
                          <div className="text-[11px] font-mono text-[#EAE4D3]/75 mt-1">
                            Modul berurutan ({spec.modules.length}):{' '}
                            {spec.modules.map((m) => `${m.moduleType} (Lv.${m.difficulty})`).join(' → ')}
                            {spec.includesMiniCase ? ' + Kasus Mini' : ''}
                          </div>
                        </div>

                        {rec && (
                          <span
                            className={`px-2.5 py-1 rounded border text-[11px] font-mono font-bold ${GRADE_STYLE[rec.bestGrade]}`}
                          >
                            {passed && <CheckCircle2 className="w-3 h-3 inline mr-1" />}
                            {rec.bestGrade} ({rec.bestScore}/100)
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                        <div className="text-[11px] font-mono text-[#EAE4D3]/70">
                          {lockCheck.unlocked ? (
                            <span className="text-[#4EF0D0]">
                              Hadiah: Sertifikat Denah{spec.grantsExtraTechniqueSlot ? ' + Slot Teknik' : ''}
                              {spec.rewardToolSkinId ? ' + Skin Alat' : ''}
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[#F5A623]">
                              <Lock className="w-3 h-3" aria-hidden="true" />
                              <span>{lockCheck.reason}</span>
                            </span>
                          )}
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => startSession(spec.id, true)}
                            className="px-3 py-1.5 rounded-lg bg-[#19223B] border border-[#4EF0D0]/45 text-[#4EF0D0] text-xs font-mono inline-flex items-center gap-1 hover:border-[#F5A623]"
                          >
                            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>Latihan Ujian</span>
                          </button>
                          <button
                            type="button"
                            disabled={!lockCheck.unlocked}
                            onClick={() => startSession(spec.id, false)}
                            className="px-3.5 py-1.5 rounded-lg bg-[#F5A623] text-[#0F1423] font-bold text-xs inline-flex items-center gap-1 hover:brightness-110 disabled:opacity-40"
                          >
                            <Play className="w-3.5 h-3.5" aria-hidden="true" />
                            <span>{passed ? 'Ulangi Ujian' : 'Ikuti Ujian Resmi'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
