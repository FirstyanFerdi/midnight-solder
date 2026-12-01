import { useEffect, useState } from 'react';
import { ArrowDownLeft, BatteryCharging, ZapOff } from 'lucide-react';
import { BLACKOUT_BALANCE } from '../../data/balance';
import { useGameStore } from '../../store/useGameStore';

export function BlackoutOverlay() {
  const blackoutState = useGameStore((s) => s.blackoutState);
  const zenMode = useGameStore((s) => s.settings.zenMode);
  const reduceMotion = useGameStore((s) => s.settings.reduceMotion);
  const resolveBlackoutBackupSwitch = useGameStore(
    (s) => s.resolveBlackoutBackupSwitch
  );

  const [cursor, setCursor] = useState({ x: 640, y: 360 });

  useEffect(() => {
    if (!blackoutState.active) return;
    const onMove = (e: PointerEvent) => {
      setCursor({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, [blackoutState.active]);

  if (!blackoutState.active) return null;

  const elapsed = BLACKOUT_BALANCE.durationSeconds - blackoutState.remainingSeconds;
  const showHintArrow = elapsed >= BLACKOUT_BALANCE.hintDelaySeconds || zenMode;

  return (
    <div className="fixed inset-0 z-[60] select-none">
      {/* Mask gelap dengan lingkaran cahaya senter mengikuti kursor */}
      <div
        className="absolute inset-0 pointer-events-none transition-[background] duration-75"
        style={{
          background: `radial-gradient(circle 135px at ${cursor.x}px ${cursor.y}px, rgba(245, 166, 35, 0.14) 0%, rgba(15, 20, 35, 0.55) 55%, rgba(6, 9, 16, 0.96) 100%)`,
        }}
      />

      {/* Info status listrik padam di atas */}
      <div className="relative z-10 flex justify-center pt-5 pointer-events-none">
        <div className="px-4 py-2 rounded-full border border-[#E05A47] bg-[#0F1423]/90 text-xs font-mono text-[#EAE4D3] flex items-center gap-2 shadow-xl">
          <ZapOff className="w-4 h-4 text-[#E05A47]" />
          <span>LISTRIK PADAM! Cari & klik Sakelar Aki Cadangan di pojok ruangan.</span>
          <span className="px-2 py-0.5 rounded bg-[#E05A47]/20 text-[#F5A623] font-bold">
            {zenMode ? 'ZEN' : `${Math.ceil(blackoutState.remainingSeconds)}s`}
          </span>
        </div>
      </div>

      {/* Petunjuk panah lembut setelah 8 detik */}
      {showHintArrow && (
        <div
          className={`fixed left-28 bottom-24 z-10 pointer-events-none flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0F1423]/90 border border-[#4EF0D0]/60 text-xs font-mono text-[#4EF0D0] ${
            reduceMotion ? '' : 'animate-pulse'
          }`}
        >
          <ArrowDownLeft className="w-4 h-4" />
          <span>Sakelar Aki di pojok ini</span>
        </div>
      )}

      {/* Sakelar Aki Cadangan di pojok kiri bawah ruangan */}
      <button
        type="button"
        onClick={resolveBlackoutBackupSwitch}
        className="fixed left-8 bottom-8 z-20 px-4 py-3 rounded-xl border-2 border-[#4EF0D0] bg-[#161B2C]/95 text-[#4EF0D0] font-mono text-xs font-bold shadow-[0_0_24px_rgba(78,240,208,0.45)] hover:bg-[#1E5631] inline-flex items-center gap-2 cursor-pointer"
      >
        <BatteryCharging className="w-5 h-5 text-[#F5A623]" />
        <span>SAKELAR AKI CADANGAN</span>
      </button>
    </div>
  );
}
