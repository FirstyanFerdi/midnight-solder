import { ChangeEvent, useRef, useState } from 'react';
import { AlertTriangle, Download, RotateCcw, ShieldCheck, Upload, X } from 'lucide-react';
import { ID_STRINGS } from '../../i18n/id';
import { SaveBackupSlot } from '../../types/game';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';

interface SafeModeModalProps {
  isOpen: boolean;
  errorText: string;
  rawCorruptText?: string;
  backupSlots: SaveBackupSlot[];
  onRestoreBackup: (slotIndex: number) => boolean;
  onImportJson: (jsonText: string) => { ok: boolean; error?: string };
  onStartFreshDefault: () => void;
  onClose: () => void;
}

export function SafeModeModal({
  isOpen,
  errorText,
  rawCorruptText,
  backupSlots,
  onRestoreBackup,
  onImportJson,
  onStartFreshDefault,
  onClose,
}: SafeModeModalProps) {
  const modalRef = useRef<HTMLDivElement | null>(null);
  const fileRef = useRef<HTMLInputElement | null>(null);
  const [statusMsg, setStatusMsg] = useState<{ text: string; ok: boolean } | null>(null);

  useModalFocusTrap(isOpen, modalRef, onClose);

  if (!isOpen) return null;

  const handleDownloadCorrupt = () => {
    if (!rawCorruptText) return;
    const blob = new Blob([rawCorruptText], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'midnight-solder-corrupt-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const txt = await file.text();
      const res = onImportJson(txt);
      if (res.ok) {
        setStatusMsg({ text: 'Berkas save berhasil dipulihkan!', ok: true });
        onClose();
      } else {
        setStatusMsg({ text: res.error ?? 'Berkas tetap tidak valid.', ok: false });
      }
    } catch {
      setStatusMsg({ text: 'Gagal membaca berkas dari disk.', ok: false });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-[80] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label="Mode Aman Pemulihan Save"
        className="w-full max-w-xl retro-panel rounded-xl border-2 border-[#E05A47] bg-[#0F1423] p-5 sm:p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
      >
        <div className="flex items-start justify-between gap-3 border-b border-[#EAE4D3]/15 pb-3">
          <div className="flex items-center gap-2.5 text-[#F5A623]">
            <AlertTriangle className="w-6 h-6 text-[#E05A47] shrink-0" aria-hidden="true" />
            <div>
              <h2 className="font-pixel-heading text-base font-bold">
                {ID_STRINGS.safeMode.title}
              </h2>
              <p className="text-xs font-mono text-[#EAE4D3]/75">
                {ID_STRINGS.safeMode.subtitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={ID_STRINGS.safeMode.closeLabel}
            className="min-w-[34px] min-h-[34px] inline-flex items-center justify-center rounded border border-[#EAE4D3]/25 hover:border-[#4EF0D0]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="rounded-lg bg-[#251A24] border border-[#E05A47]/45 px-3 py-2 text-xs font-mono text-[#FFC4A8]">
          Diagnosa: {errorText}
        </div>

        <div className="space-y-2">
          <div className="text-xs font-mono uppercase tracking-wider text-[#4EF0D0]">
            Pulihkan dari Backup Bergulir Otomatis ({backupSlots.length}/3 Slot)
          </div>
          {backupSlots.length === 0 ? (
            <div className="rounded-lg bg-[#161B2C] border border-[#EAE4D3]/15 p-3 text-xs font-mono text-[#EAE4D3]/65">
              Belum ada backup otomatis yang tercatat di browser ini.
            </div>
          ) : (
            <div className="space-y-1.5">
              {backupSlots.map((slot) => (
                <div
                  key={`${slot.slotIndex}_${slot.checksum}`}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-[#161B2C] border border-[#4EF0D0]/30 p-2.5 text-xs font-mono"
                >
                  <div>
                    <div className="text-[#EAE4D3] font-bold">
                      Slot #{slot.slotIndex} · Hari {slot.day} ({slot.phase})
                    </div>
                    <div className="text-[11px] text-[#EAE4D3]/65">
                      {slot.reason} · Checksum {slot.checksum}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const ok = onRestoreBackup(slot.slotIndex);
                      if (ok) {
                        onClose();
                      } else {
                        setStatusMsg({ text: 'Slot backup ini rusak.', ok: false });
                      }
                    }}
                    className="px-3 py-1.5 rounded bg-[#4EF0D0] text-[#0F1423] font-bold inline-flex items-center gap-1 hover:brightness-110"
                  >
                    <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Pulihkan 1-Klik</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-wrap gap-2 pt-2 border-t border-[#EAE4D3]/15">
          <button
            type="button"
            onClick={() => fileRef.current?.click()}
            className="retro-btn px-3 py-2 rounded-lg bg-[#1A3B3A] border border-[#F5A623]/60 text-xs font-mono text-[#EAE4D3] inline-flex items-center gap-1.5"
          >
            <Upload className="w-3.5 h-3.5 text-[#F5A623]" aria-hidden="true" />
            <span>Impor Berkas Save .json</span>
          </button>
          <input
            ref={fileRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            className="hidden"
          />

          {rawCorruptText && (
            <button
              type="button"
              onClick={handleDownloadCorrupt}
              className="retro-btn px-3 py-2 rounded-lg bg-[#161B2C] border border-[#EAE4D3]/25 text-xs font-mono text-[#EAE4D3] inline-flex items-center gap-1.5"
            >
              <Download className="w-3.5 h-3.5 text-[#4EF0D0]" aria-hidden="true" />
              <span>Simpan Salinan Data Rusak</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              onStartFreshDefault();
              onClose();
            }}
            className="ml-auto retro-btn px-3 py-2 rounded-lg bg-[#251A24] border border-[#E05A47]/60 text-xs font-mono text-[#FFC4A8] inline-flex items-center gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Mulai Default Minimal</span>
          </button>
        </div>

        {statusMsg && (
          <div
            className={`text-xs font-mono px-3 py-1.5 rounded ${
              statusMsg.ok ? 'bg-[#1E5631]/60 text-[#4EF0D0]' : 'bg-[#E05A47]/20 text-[#E05A47]'
            }`}
          >
            {statusMsg.text}
          </div>
        )}
      </div>
    </div>
  );
}
