import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Disc3,
  Gift,
  Mail,
  MailOpen,
  MessageCircle,
  Sparkles,
  X,
} from 'lucide-react';
import { renderPostcardToCanvas } from '../../art/sprites/postcardSprites';
import { LETTERS_BY_ID } from '../../data/letters';
import { useGameStore } from '../../store/useGameStore';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';

interface MailboxModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function MailboxModal({ isOpen, onClose }: MailboxModalProps) {
  const mailbox = useGameStore((s) => s.mailbox);
  const openMailLetter = useGameStore((s) => s.openMailLetter);
  const claimMailAttachment = useGameStore((s) => s.claimMailAttachment);
  const replyToMailLetter = useGameStore((s) => s.replyToMailLetter);
  const markAllMailReadLater = useGameStore((s) => s.markAllMailReadLater);

  const [selectedItemId, setSelectedItemId] = useState<string>(
    mailbox.items[0]?.id ?? ''
  );

  const modalRef = useRef<HTMLDivElement | null>(null);
  const postcardCanvasRef = useRef<HTMLCanvasElement | null>(null);
  useModalFocusTrap(isOpen, modalRef, onClose);

  const activeItem = useMemo(
    () => mailbox.items.find((i) => i.id === selectedItemId) ?? mailbox.items[0] ?? null,
    [mailbox.items, selectedItemId]
  );

  const activeDef = activeItem ? LETTERS_BY_ID[activeItem.letterId] : undefined;

  // Tandai dibuka saat dipilih & render kartu pos
  useEffect(() => {
    if (!isOpen || !activeItem) return;
    if (!activeItem.opened) {
      openMailLetter(activeItem.id);
    }
  }, [isOpen, activeItem, openMailLetter]);

  useEffect(() => {
    if (!isOpen || !activeDef) return;
    const canvas = postcardCanvasRef.current;
    if (!canvas) return;
    renderPostcardToCanvas(canvas, activeDef.postcardTemplateId);
  }, [isOpen, activeDef]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="mailbox-modal-title"
        className="w-full max-w-4xl max-h-[90vh] flex flex-col rounded-xl border-2 border-[#4EF0D0]/75 bg-[#0F1423] shadow-2xl overflow-hidden animate-pop-in"
      >
        {/* Header tenang tanpa tekanan */}
        <div className="px-5 py-3.5 bg-[#161B2C] border-b border-[#EAE4D3]/15 flex flex-wrap items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Mail className="w-5 h-5 text-[#4EF0D0] shrink-0" />
            <div>
              <h2
                id="mailbox-modal-title"
                className="text-base sm:text-lg font-bold text-[#4EF0D0] truncate"
              >
                Kotak Surat & Kartu Pos Bengkel
              </h2>
              <p className="text-[11px] font-mono text-[#EAE4D3]/70">
                Surat tersimpan rapi selamanya dan boleh dibaca kapan saja
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {mailbox.unreadIds.length > 0 && (
              <button
                type="button"
                onClick={markAllMailReadLater}
                className="px-3 py-1.5 rounded-lg border border-[#EAE4D3]/20 bg-[#0F1423] text-xs font-mono text-[#EAE4D3]/85 hover:border-[#4EF0D0]"
              >
                Baca semua nanti
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Kotak Surat"
              className="p-2 rounded-lg border border-[#EAE4D3]/20 text-[#EAE4D3]/80 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 grid grid-cols-1 md:grid-cols-12 gap-4">
          {/* Daftar Surat Kiri */}
          <div className="md:col-span-4 space-y-2 max-h-[65vh] overflow-y-auto pr-1">
            {mailbox.items.length === 0 ? (
              <div className="rounded-xl border border-[#EAE4D3]/15 bg-[#161B2C] p-5 text-center space-y-2">
                <MailOpen className="w-7 h-7 text-[#4EF0D0]/60 mx-auto" />
                <div className="text-xs font-bold text-[#EAE4D3]">
                  Kotak Surat Masih Kosong
                </div>
                <p className="text-[11px] text-[#EAE4D3]/70">
                  Pelanggan akan mulai mengirim kartu pos setelah kamu menyelesaikan beberapa
                  perbaikan atau pesanan khusus.
                </p>
              </div>
            ) : (
              mailbox.items.map((item) => {
                const def = LETTERS_BY_ID[item.letterId];
                const isSelected = activeItem?.id === item.id;
                const isUnread = mailbox.unreadIds.includes(item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedItemId(item.id)}
                    className={`w-full p-2.5 rounded-lg border text-left transition-colors space-y-1 ${
                      isSelected
                        ? 'bg-[#1A3B3A] border-[#4EF0D0] text-[#EAE4D3]'
                        : 'bg-[#161B2C] border-[#EAE4D3]/15 text-[#EAE4D3]/85 hover:border-[#F5A623]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-bold">
                      <span className="truncate flex items-center gap-1.5">
                        {isUnread && (
                          <span
                            className="w-2 h-2 rounded-full bg-[#F5A623] shrink-0"
                            title="Surat baru"
                          />
                        )}
                        <span className="truncate">{def?.senderName ?? 'Pengirim'}</span>
                      </span>
                      <span className="text-[10px] font-mono text-[#EAE4D3]/60 shrink-0">
                        H-{item.receivedDay}
                      </span>
                    </div>
                    <div className="text-[11px] truncate text-[#F5A623]">
                      {def?.subject ?? item.letterId}
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Detail Surat & Kartu Pos Kanan */}
          <div className="md:col-span-8">
            {activeItem && activeDef ? (
              <div className="rounded-xl border border-[#EAE4D3]/20 bg-[#161B2C] p-4 space-y-4">
                {/* Kartu Pos Prosedural */}
                <div className="flex flex-col sm:flex-row gap-4 items-start">
                  <canvas
                    ref={postcardCanvasRef}
                    width={220}
                    height={120}
                    className="w-full sm:w-52 rounded-lg border-2 border-[#080B14] shadow-lg shrink-0 [image-rendering:pixelated]"
                  />
                  <div className="space-y-1 min-w-0">
                    <div className="text-[11px] font-mono text-[#4EF0D0]">
                      Dari: {activeDef.senderName} · Cap Pos: {activeDef.postmarkCity} (Hari{' '}
                      {activeItem.receivedDay})
                    </div>
                    <h3 className="text-base font-bold text-[#F5A623]">{activeDef.subject}</h3>
                    <div className="pt-1 space-y-2 text-xs sm:text-sm text-[#EAE4D3]/90 leading-relaxed">
                      {activeDef.body.map((para, idx) => (
                        <p key={idx}>{para}</p>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Lampiran Hadiah */}
                {activeDef.attachment && (
                  <div className="rounded-lg border border-[#F5A623]/40 bg-[#0F1423] p-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2 text-xs font-mono">
                      {activeDef.attachment.kind === 'NPC_TAPE' ? (
                        <Disc3 className="w-4 h-4 text-[#4EF0D0]" />
                      ) : (
                        <Gift className="w-4 h-4 text-[#F5A623]" />
                      )}
                      <span className="text-[#EAE4D3]">
                        Lampiran: <strong className="text-[#F5A623]">{activeDef.attachment.label}</strong>
                      </span>
                    </div>
                    {activeItem.attachmentClaimed ? (
                      <span className="inline-flex items-center gap-1 text-xs font-mono text-[#4EF0D0]">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Sudah Diterima</span>
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => claimMailAttachment(activeItem.id)}
                        className="px-3 py-1.5 rounded-lg bg-[#F5A623] text-[#0F1423] font-bold text-xs inline-flex items-center gap-1.5 hover:brightness-110"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>
                          {activeDef.attachment.kind === 'NPC_TAPE'
                            ? 'Ambil & Putar Kaset'
                            : 'Ambil Lampiran'}
                        </span>
                      </button>
                    )}
                  </div>
                )}

                {/* Balasan Hangat / Jenaka (opsional, tanpa jawaban salah) */}
                {activeDef.replyOptions && (
                  <div className="border-t border-[#EAE4D3]/15 pt-3 space-y-2">
                    <div className="text-xs font-mono text-[#4EF0D0] flex items-center gap-1.5">
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Kirim Balasan Singkat (Opsional)</span>
                    </div>

                    {activeItem.selectedReplyId ? (
                      <div className="rounded-lg border border-[#4EF0D0]/40 bg-[#1E5631]/40 p-3 text-xs space-y-1">
                        <div className="font-mono text-[#4EF0D0]">Balasan terkirim!</div>
                        <p className="italic text-[#EAE4D3]/90">
                          "{activeItem.replyFollowUpText}"
                        </p>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                        {activeDef.replyOptions.map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => replyToMailLetter(activeItem.id, opt.id)}
                            className="p-2.5 rounded-lg border border-[#EAE4D3]/20 bg-[#0F1423] hover:border-[#4EF0D0] text-left text-xs text-[#EAE4D3] space-y-1 transition-colors"
                          >
                            <div className="text-[10px] font-mono uppercase text-[#F5A623]">
                              {opt.tone === 'WARM' ? 'Nada Hangat' : 'Nada Jenaka'}
                            </div>
                            <div>"{opt.label}"</div>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className="rounded-xl border border-[#EAE4D3]/15 bg-[#161B2C] p-6 text-center text-xs font-mono text-[#EAE4D3]/60">
                Pilih salah satu surat di sebelah kiri untuk melihat kartu pos dan isinya.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
