import { useCallback, useEffect, useRef, useState } from 'react';
import { Lightbulb, Lock, Moon, Sparkles } from 'lucide-react';
import { CLOSING_RITUAL_BALANCE } from '../../data/balance';
import { CLOSING_LINES_BY_ID } from '../../data/closingLines';
import { SoundEngine } from '../../engine/SoundEngine';
import { useGameStore } from '../../store/useGameStore';
import { Z_LAYERS } from '../../ui/tokens';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';

export function ClosingRitualOverlay() {
  const settings = useGameStore((s) => s.settings);
  const lastClosingLines = useGameStore((s) => s.lastClosingLines);
  const activeHeirloomIds = useGameStore((s) => s.activeHeirloomIds);
  const etalaseHeirloomIds = useGameStore((s) => s.etalaseHeirloomIds);
  const finishClosingRitual = useGameStore((s) => s.finishClosingRitual);

  const hasHeirloom = activeHeirloomIds.length > 0 || etalaseHeirloomIds.length > 0;
  const currentLineId = lastClosingLines[lastClosingLines.length - 1];
  const closingLine =
    (currentLineId ? CLOSING_LINES_BY_ID[currentLineId] : null)?.text ??
    'Pintu bengkel terkunci rapat; saatnya membiarkan malam beristirahat.';

  // Urutan sakelar: 0=Neon Papan, 1=Lampu Meja, (2=Lampu Etalase terakhir bila ada Pusaka), + Kunci Pintu
  const [neonOff, setNeonOff] = useState(false);
  const [deskOff, setDeskOff] = useState(false);
  const [etalaseOff, setEtalaseOff] = useState(!hasHeirloom);
  const [doorLocked, setDoorLocked] = useState(false);
  const [catAsleep, setCatAsleep] = useState(false);
  const doneRef = useRef(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);

  const finishOnce = useCallback(
    (watchedFull: boolean) => {
      if (doneRef.current) return;
      doneRef.current = true;
      SoundEngine.playSwitchClick();
      finishClosingRitual(watchedFull);
    },
    [finishClosingRitual]
  );

  // Bila semua langkah selesai, lanjutkan ke Rekap Malam dengan jeda hangat singkat
  useEffect(() => {
    if (!neonOff || !deskOff || !etalaseOff || !doorLocked) return;
    setCatAsleep(true);
    SoundEngine.playCatPurr();
    const timer = window.setTimeout(
      () => finishOnce(true),
      settings.reduceMotion || settings.skipAnimations ? 260 : 1700
    );
    return () => window.clearTimeout(timer);
  }, [neonOff, deskOff, etalaseOff, doorLocked, finishOnce, settings.reduceMotion, settings.skipAnimations]);

  // Bila opsi veteran Lewati Animasi aktif, selesaikan ritual penutupan secara instan dan lembut
  useEffect(() => {
    if (!settings.skipAnimations) return;
    const fastTimer = window.setTimeout(() => {
      finishOnce(false);
    }, 180);
    return () => window.clearTimeout(fastTimer);
  }, [settings.skipAnimations, finishOnce]);

  // Batas maksimum 7,5 detik agar tidak pernah menahan pemain
  useEffect(() => {
    const autoTimer = window.setTimeout(() => {
      finishOnce(false);
    }, CLOSING_RITUAL_BALANCE.maxAutoDurationMs);
    return () => window.clearTimeout(autoTimer);
  }, [finishOnce]);

  // Tombol Space / Escape melompati seketika + jebak fokus keyboard
  useModalFocusTrap(true, dialogRef, () => finishOnce(false));

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Escape') {
        e.preventDefault();
        finishOnce(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [finishOnce]);

  const lightsReadyForEtalase = neonOff && deskOff;
  const readyForDoor = neonOff && deskOff && etalaseOff;

  return (
    <div
      className="ms-modal-backdrop transition-colors duration-700"
      style={{ zIndex: Z_LAYERS.modalTop }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-label="Penutup Malam — Ritual Tutup Bengkel"
        className="ms-modal-dialog max-w-lg p-5 sm:p-6 space-y-4 text-center"
      >
        <div className="flex items-center justify-between ms-text-caption font-mono ms-text-secondary">
          <span className="inline-flex items-center gap-1.5 ms-text-cyan">
            <Moon className="w-4 h-4" />
            <span>03:00 WIB · Waktunya Tutup Toko</span>
          </span>
          <button
            type="button"
            onClick={() => finishOnce(false)}
            className="ms-btn ms-btn-ghost ms-text-caption"
          >
            Lewati (Spasi)
          </button>
        </div>

        <h2 className="text-lg font-bold font-pixel-heading text-[#F5A623]">
          Penutup Malam
        </h2>

        {/* Deretan Sakelar Interaktif */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs font-mono">
          <button
            type="button"
            disabled={neonOff}
            onClick={() => {
              SoundEngine.playSwitchClick();
              setNeonOff(true);
            }}
            aria-label="Matikan Papan Neon"
            className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
              neonOff
                ? 'bg-[#0A0E17] border-[#EAE4D3]/15 text-[#EAE4D3]/45'
                : 'bg-[#19223B] border-[#4EF0D0] text-[#4EF0D0] hover:brightness-110'
            }`}
          >
            <Lightbulb className="w-4 h-4" />
            <span>{neonOff ? 'Neon Padam' : 'Matikan Neon'}</span>
          </button>

          <button
            type="button"
            disabled={deskOff}
            onClick={() => {
              SoundEngine.playSwitchClick();
              setDeskOff(true);
            }}
            aria-label="Matikan Lampu Meja"
            className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
              deskOff
                ? 'bg-[#0A0E17] border-[#EAE4D3]/15 text-[#EAE4D3]/45'
                : 'bg-[#19223B] border-[#F5A623] text-[#F5A623] hover:brightness-110'
            }`}
          >
            <Lightbulb className="w-4 h-4" />
            <span>{deskOff ? 'Meja Gelap' : 'Lampu Meja'}</span>
          </button>

          {hasHeirloom && (
            <button
              type="button"
              disabled={!lightsReadyForEtalase || etalaseOff}
              onClick={() => {
                SoundEngine.playSwitchClick();
                setEtalaseOff(true);
              }}
              aria-label="Matikan Lampu Etalase Pusaka"
              className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
                etalaseOff
                  ? 'bg-[#0A0E17] border-[#EAE4D3]/15 text-[#EAE4D3]/45'
                  : lightsReadyForEtalase
                    ? 'bg-[#281E12] border-[#FFE099] text-[#FFE099] hover:brightness-110'
                    : 'bg-[#111524] border-[#EAE4D3]/15 text-[#EAE4D3]/40 cursor-not-allowed'
              }`}
            >
              <Sparkles className="w-4 h-4" />
              <span>{etalaseOff ? 'Etalase Redup' : 'Sorot Etalase'}</span>
            </button>
          )}

          <button
            type="button"
            disabled={!readyForDoor || doorLocked}
            onClick={() => {
              SoundEngine.playDoorBell();
              setDoorLocked(true);
            }}
            aria-label="Kunci Pintu Depan"
            className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all ${
              !hasHeirloom ? 'sm:col-span-2' : ''
            } ${
              doorLocked
                ? 'bg-[#142D24] border-[#4EF0D0] text-[#4EF0D0]'
                : readyForDoor
                  ? 'bg-[#1E5631] border-[#4EF0D0] text-[#EAE4D3] hover:brightness-110'
                  : 'bg-[#111524] border-[#EAE4D3]/15 text-[#EAE4D3]/40 cursor-not-allowed'
            }`}
          >
            <Lock className="w-4 h-4" />
            <span>{doorLocked ? 'Pintu Terkunci' : 'Kunci Pintu'}</span>
          </button>
        </div>

        {/* Status Kucing Baut & Kutipan Selamat Malam */}
        <div
          aria-live="polite"
          className="rounded-xl border border-[#EAE4D3]/15 bg-[#0B0F1A] p-4 space-y-1.5"
        >
          <div className="text-xs font-mono text-[#4EF0D0]">
            {catAsleep
              ? '🐾 Baut melingkar tidur mendengkur di kardus sudut meja...'
              : '🐾 Baut memandangimu dari sudut konter, menunggu sakelar dimatikan.'}
          </div>
          <p className="text-sm text-[#EAE4D3]/90 italic leading-relaxed">
            "{closingLine}"
          </p>
        </div>
      </div>
    </div>
  );
}
