import { useRef } from 'react';
import { Award, BookOpen, CheckCircle2, Heart } from 'lucide-react';
import { MAIN_CHARACTER_PROFILES } from '../../data/customers';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';

interface JournalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function JournalModal({ isOpen, onClose }: JournalModalProps) {
  const customers = useGameStore((s) => s.customers);
  const journalEntries = useGameStore((s) => s.journalEntries);
  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen, modalRef, onClose);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label={ID_STRINGS.journal.title}
        className="w-full max-w-2xl rounded-xl border-2 border-[#4EF0D0] bg-[#0F1423] p-6 shadow-2xl animate-pop-in space-y-4"
      >
        <div className="flex items-center justify-between border-b border-[#EAE4D3]/15 pb-3">
          <div>
            <h2 className="text-lg font-bold text-[#F5A623] flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#4EF0D0]" />
              {ID_STRINGS.journal.title}
            </h2>
            <p className="text-xs text-[#EAE4D3]/70 mt-0.5">{ID_STRINGS.journal.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1 rounded bg-[#F5A623] text-[#0F1423] font-bold text-xs"
          >
            {ID_STRINGS.journal.close}
          </button>
        </div>

        <div className="space-y-3 max-h-[460px] overflow-y-auto pr-1">
          {MAIN_CHARACTER_PROFILES.map((profile) => {
            const cState = customers[profile.id];
            const arcStage = cState?.arcStage ?? 0;
            const affinity = cState?.affinity ?? 0;
            const entries = journalEntries.filter((e) => e.customerId === profile.id);

            return (
              <div
                key={profile.id}
                className="rounded-lg border border-[#EAE4D3]/15 bg-[#161B2C] p-4 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="font-bold text-sm text-[#F5A623]">{profile.name}</span>
                    <span className="text-xs text-[#EAE4D3]/65 ml-2">· {profile.role}</span>
                  </div>
                  <div className="flex items-center gap-3 text-xs font-mono">
                    <span className="inline-flex items-center gap-1 text-[#4EF0D0]">
                      <Award className="w-3.5 h-3.5" />
                      {ID_STRINGS.journal.arcLabel} {arcStage}/3
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#F5A623]">
                      <Heart className="w-3.5 h-3.5" />
                      {ID_STRINGS.journal.affinityLabel}: {affinity}
                    </span>
                  </div>
                </div>

                {entries.length === 0 ? (
                  <p className="text-xs font-mono text-[#EAE4D3]/50">
                    {ID_STRINGS.journal.emptyEntry}
                  </p>
                ) : (
                  <ul className="space-y-1 text-xs text-[#EAE4D3]/90">
                    {entries.map((entry, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#4EF0D0] shrink-0 mt-0.5" />
                        <span>
                          <strong className="font-mono text-[#4EF0D0]">H{entry.day}:</strong>{' '}
                          {entry.summary}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}

                {arcStage < 3 && (
                  <p className="text-[11px] font-mono text-[#EAE4D3]/45 italic">
                    {ID_STRINGS.journal.lockedHint}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
