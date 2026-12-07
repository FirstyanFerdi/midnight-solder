import { useRef } from 'react';
import { CheckCircle2, Sparkles, UserCheck, UserMinus, Users, X } from 'lucide-react';
import { INTERN_BALANCE } from '../../data/balance';
import { INTERN_TASKS, isInternEligible } from '../../engine/InternEngine';
import { useGameStore } from '../../store/useGameStore';
import { InternTaskId } from '../../types/game';
import { formatRupiah } from '../../utils/format';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';

interface InternModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function InternModal({ isOpen, onClose }: InternModalProps) {
  const level = useGameStore((s) => s.level);
  const neighborhoodWarmth = useGameStore((s) => s.neighborhoodWarmth);
  const internState = useGameStore((s) => s.internState);
  const recruitOrResumeIntern = useGameStore((s) => s.recruitOrResumeIntern);
  const dismissInternSoftly = useGameStore((s) => s.dismissInternSoftly);
  const setInternTask = useGameStore((s) => s.setInternTask);

  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen, modalRef, onClose);

  if (!isOpen) return null;

  const eligibility = isInternEligible(level, neighborhoodWarmth);
  const isActive = internState.recruited && !internState.dismissed;
  const rank = internState.rank;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label="Magang Sore — Dimas"
        className="w-full max-w-xl rounded-xl border-2 border-[#4EF0D0] bg-[#0F1423] shadow-2xl p-5 space-y-4 animate-pop-in"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#EAE4D3]/15 pb-3">
          <div>
            <h2 className="text-lg font-bold text-[#F5A623] font-pixel-heading flex items-center gap-2">
              <Users className="w-5 h-5 text-[#4EF0D0]" />
              Magang Sore: {internState.name}
            </h2>
            <p className="text-xs text-[#EAE4D3]/75 mt-0.5">
              Bantuan opsional sore hari sebelum toko buka · Rank {rank}/3 · Upah {formatRupiah(INTERN_BALANCE.dailyWage)}/sore
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Panel Magang"
            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded border border-[#EAE4D3]/25 hover:border-[#4EF0D0] text-[#EAE4D3]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {!internState.recruited ? (
          <div className="space-y-3">
            <div className="rounded-lg border border-[#EAE4D3]/15 bg-[#161B2C] p-3.5 text-xs space-y-2">
              <p className="text-[#EAE4D3]/90 leading-relaxed">
                Dimas, siswa SMK elektronika tetangga sebelah, ingin belajar merawat peralatan bengkel setiap sore selama satu jam sebelum rolling door dibuka.
              </p>
              <div className="font-mono text-[11px] space-y-1 pt-1 border-t border-[#EAE4D3]/10">
                <div className={eligibility.levelMet ? 'text-[#4EF0D0]' : 'text-[#F5A623]'}>
                  {eligibility.levelMet ? '✓' : '○'} Syarat Level Bengkel ≥ {INTERN_BALANCE.unlockMinLevel} (Saat ini: Lv.{level})
                </div>
                <div className={eligibility.warmthMet ? 'text-[#4EF0D0]' : 'text-[#F5A623]'}>
                  {eligibility.warmthMet ? '✓' : '○'} Syarat Kehangatan Gang ≥ {INTERN_BALANCE.unlockMinGangWarmth} (Saat ini: {eligibility.totalWarmth})
                </div>
              </div>
            </div>

            <button
              type="button"
              disabled={!eligibility.eligible}
              onClick={recruitOrResumeIntern}
              className={`w-full py-2.5 px-4 rounded-lg font-bold text-sm inline-flex items-center justify-center gap-2 ${
                eligibility.eligible
                  ? 'bg-[#4EF0D0] text-[#0F1423] hover:brightness-110'
                  : 'bg-[#2C353D] text-[#EAE4D3]/45 cursor-not-allowed'
              }`}
            >
              <UserCheck className="w-4 h-4" />
              <span>
                {eligibility.eligible ? 'Terima Dimas sebagai Magang Sore' : 'Syarat Rekrut Belum Terpenuhi'}
              </span>
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="rounded-lg border border-[#4EF0D0]/30 bg-[#161B2C] p-3 text-xs space-y-1">
              <div className="flex items-center justify-between font-mono">
                <span className="text-[#4EF0D0] font-bold inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  Status: {isActive ? `Aktif · Rank ${rank}/3` : 'Sedang Istirahat (Nonaktif Aman)'}
                </span>
                <span className="text-[#EAE4D3]/70">
                  Sore selesai: {internState.tasksCompleted} · Babak cerita: {internState.arcStage}/3
                </span>
              </div>
              {internState.lastReportText && (
                <p className="italic text-[#EAE4D3]/85 pt-1">"{internState.lastReportText}"</p>
              )}
            </div>

            <div className="space-y-2">
              <div className="text-xs font-mono text-[#F5A623] font-bold">
                Pilih Tugas Harian Sore (Berjalan otomatis saat buka toko):
              </div>
              {(['CLEAN_DUST', 'SORT_JUNK', 'TIDY_DRAWER'] as InternTaskId[]).map((tid) => {
                const task = INTERN_TASKS[tid];
                const picked = internState.activeTask === tid;
                return (
                  <button
                    key={tid}
                    type="button"
                    onClick={() => setInternTask(tid)}
                    className={`w-full text-left p-3 rounded-lg border transition-colors text-xs space-y-0.5 ${
                      picked
                        ? 'bg-[#1E5631]/60 border-[#4EF0D0] text-[#EAE4D3]'
                        : 'bg-[#161B2C] border-[#EAE4D3]/15 hover:border-[#F5A623]'
                    }`}
                  >
                    <div className="flex items-center justify-between font-bold">
                      <span className="text-[#EAE4D3]">{task.title}</span>
                      {picked && <CheckCircle2 className="w-4 h-4 text-[#4EF0D0]" />}
                    </div>
                    <p className="text-[#EAE4D3]/75">{task.shortDesc}</p>
                    <div className="font-mono text-[11px] text-[#4EF0D0]">
                      Efek Rank {rank}: {task.effectSummaryByRank[rank]}
                    </div>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#EAE4D3]/10">
              {isActive ? (
                <button
                  type="button"
                  onClick={dismissInternSoftly}
                  className="px-3 py-1.5 rounded-lg bg-[#161B2C] border border-[#EAE4D3]/20 text-xs font-mono text-[#EAE4D3]/75 hover:border-[#F5A623] inline-flex items-center gap-1.5"
                >
                  <UserMinus className="w-3.5 h-3.5" />
                  <span>Istirahatkan Sementara (Tanpa Penalti)</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={recruitOrResumeIntern}
                  className="px-4 py-1.5 rounded-lg bg-[#4EF0D0] text-[#0F1423] font-bold text-xs inline-flex items-center gap-1.5 hover:brightness-110"
                >
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Panggil Dimas Kembali</span>
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
