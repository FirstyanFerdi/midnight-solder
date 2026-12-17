import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  Gift,
  Handshake,
  HelpCircle,
  MessageCircle,
  Package,
  Recycle,
  Store,
  Tag,
  X,
  Zap,
} from 'lucide-react';
import { PALETTE } from '../../art/palette';
import { getGenericCustomerSprite } from '../../art/sprites/genericCustomerSprites';
import { getJarotCharacterSprite } from '../../art/sprites/jarotSprites';
import { FLEA_MARKET_BALANCE } from '../../data/balance';
import { COMPONENT_CATALOG } from '../../data/components';
import { FLEA_STALL_META, FLEA_VENDORS_BY_ID } from '../../data/vendors';
import {
  BargainSession,
  evaluateBargainOffer,
  initBargainSession,
  isMysteryStallOpen,
  peekMysteryBoxPreview,
  rollVendorRumor,
} from '../../engine/FleaMarketEngine';
import { useGameStore } from '../../store/useGameStore';
import { FleaMarketListing, FleaStallId, FleaVendorMood } from '../../types/game';
import { formatRupiah } from '../../utils/format';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';
import { SpriteIcon } from '../common/SpriteIcon';

interface FleaMarketModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSwitchQuickBuy: () => void;
}

const STALL_ORDER: readonly FleaStallId[] = [
  'RONGSOKAN',
  'KOMPONEN_BEKAS',
  'KASET_PIRINGAN',
  'MISTERIUS',
];

function moodBadge(mood: FleaVendorMood): { icon: string; label: string; colorClass: string } {
  switch (mood) {
    case 'PLEASED':
      return {
        icon: '😄',
        label: 'Senyum Puas',
        colorClass: 'border-[#4EF0D0] bg-[#1E5631]/60 text-[#4EF0D0]',
      };
    case 'SUSPICIOUS':
      return {
        icon: '🤨',
        label: 'Alis Naik',
        colorClass: 'border-[#F5A623] bg-[#3D2E15]/70 text-[#F5A623]',
      };
    case 'ANNOYED':
      return {
        icon: '😠',
        label: 'Dahi Berkerut',
        colorClass: 'border-[#E05A47] bg-[#521C29]/70 text-[#FFC4A8]',
      };
    case 'CLOSED':
      return {
        icon: '🙅',
        label: 'Tawaran Tutup (Bisa Harga Normal)',
        colorClass: 'border-[#EAE4D3]/30 bg-[#161B2C] text-[#EAE4D3]/75',
      };
    default:
      return {
        icon: '🙂',
        label: 'Tenang',
        colorClass: 'border-[#4EF0D0]/45 bg-[#1A3B3A] text-[#EAE4D3]',
      };
  }
}

function FleaAlleyPixelBanner({
  selectedStall,
  mysteryOpen,
  reduceMotion,
  onSelectStall,
}: {
  selectedStall: FleaStallId;
  mysteryOpen: boolean;
  reduceMotion: boolean;
  onSelectStall: (stall: FleaStallId) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stateRef = useRef({ selectedStall, mysteryOpen, reduceMotion });
  stateRef.current = { selectedStall, mysteryOpen, reduceMotion };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    let rafId = 0;
    let last = performance.now();
    let t = 0;
    let cancelled = false;

    const draw = (now: number) => {
      if (cancelled) return;
      const st = stateRef.current;
      const dt = document.hidden ? 0 : Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (!st.reduceMotion) t += dt;

      // Langit sore pasar loak & aspal basah
      ctx.fillStyle = PALETTE.indigo1;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#141B2E';
      ctx.fillRect(0, h - 26, w, 26);

      // Gambar 4 lapak berjajar sepanjang lorong
      const slotW = w / 4;
      STALL_ORDER.forEach((stallId, idx) => {
        const meta = FLEA_STALL_META[stallId];
        const x = idx * slotW + 10;
        const boxW = slotW - 20;
        const active = st.selectedStall === stallId;
        const locked = stallId === 'MISTERIUS' && !st.mysteryOpen;

        // Kanopi & rangka kayu lapak
        ctx.fillStyle = locked ? '#121622' : '#1A243B';
        ctx.fillRect(x, 22, boxW, h - 48);
        ctx.strokeStyle = active ? '#4EF0D0' : locked ? '#2E3446' : meta.colorHex;
        ctx.lineWidth = active ? 2.5 : 1.5;
        ctx.strokeRect(x, 22, boxW, h - 48);

        // Atap bergaris awning
        ctx.fillStyle = locked ? '#222738' : meta.colorHex;
        ctx.fillRect(x - 2, 14, boxW + 4, 10);

        // Lentera gantung hangat
        const sway = st.reduceMotion ? 0 : Math.sin(t * 2 + idx) * 1.5;
        const lx = x + boxW * 0.5 + sway;
        if (!locked) {
          const glow = ctx.createRadialGradient(lx, 36, 2, lx, 36, 28);
          glow.addColorStop(0, active ? 'rgba(78, 240, 208, 0.35)' : 'rgba(245, 166, 35, 0.25)');
          glow.addColorStop(1, 'rgba(15, 20, 35, 0)');
          ctx.fillStyle = glow;
          ctx.fillRect(x, 22, boxW, h - 48);

          ctx.fillStyle = active ? '#4EF0D0' : '#F5A623';
          ctx.fillRect(lx - 3, 31, 6, 7);
        }

        ctx.fillStyle = locked ? '#EAE4D3' : '#EAE4D3';
        ctx.globalAlpha = locked ? 0.35 : 1;
        ctx.font = 'bold 10px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(meta.name.replace('Lapak ', ''), x + boxW / 2, h - 34);
        ctx.font = '9px monospace';
        ctx.fillStyle = active ? '#4EF0D0' : locked ? '#E05A47' : '#F5A623';
        ctx.fillText(
          locked ? 'TUTUP (Cuaca Cerah)' : active ? '▶ DIPILIH' : 'KLIK LAPAK',
          x + boxW / 2,
          h - 10
        );
        ctx.globalAlpha = 1;
      });

      // Rintik hujan sore lembut
      if (!st.reduceMotion) {
        ctx.strokeStyle = 'rgba(126, 249, 255, 0.22)';
        ctx.lineWidth = 1;
        for (let r = 0; r < 18; r++) {
          const rx = ((r * 37 + t * 50) % (w - 10)) + 5;
          const ry = (r * 19 + t * 140) % (h - 24);
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 2, ry + 7);
          ctx.stroke();
        }
      }

      if (!cancelled) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw(last);
    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / Math.max(1, rect.width);
    const idx = Math.min(3, Math.max(0, Math.floor(relX * 4)));
    onSelectStall(STALL_ORDER[idx]);
  };

  return (
    <canvas
      ref={canvasRef}
      width={560}
      height={112}
      onClick={handleCanvasClick}
      aria-label="Peta lorong Pasar Loak sore: pilih lapak 1 sampai 4"
      className="w-full rounded-lg border border-[#EAE4D3]/20 cursor-pointer block"
      style={{ imageRendering: 'pixelated' }}
    />
  );
}

export function FleaMarketModal({
  isOpen,
  onClose,
  onSwitchQuickBuy,
}: FleaMarketModalProps) {
  const day = useGameStore((s) => s.day);
  const seed = useGameStore((s) => s.seed);
  const weather = useGameStore((s) => s.weather);
  const isWeekendRush = useGameStore((s) => s.isWeekendRush);
  const money = useGameStore((s) => s.money);
  const marketState = useGameStore((s) => s.marketState);
  const marketRumor = useGameStore((s) => s.marketRumor);
  const vendorMissions = useGameStore((s) => s.vendorMissions);
  const vendorAffinity = useGameStore((s) => s.vendorAffinity);
  const ownedUpgrades = useGameStore((s) => s.ownedUpgrades);
  const perks = useGameStore((s) => s.perks);
  const memoriesUnlockedCount = useGameStore((s) => s.memoriesUnlocked.length);
  const inventory = useGameStore((s) => s.inventory);
  const reduceMotion = useGameStore((s) => s.settings.reduceMotion);

  const ensureFleaMarketToday = useGameStore((s) => s.ensureFleaMarketToday);
  const applyMarketListingBargain = useGameStore((s) => s.applyMarketListingBargain);
  const buyFleaMarketListing = useGameStore((s) => s.buyFleaMarketListing);
  const acceptOrCompleteVendorMission = useGameStore((s) => s.acceptOrCompleteVendorMission);
  const recordVendorRumorRead = useGameStore((s) => s.recordVendorRumorRead);

  const [selectedStall, setSelectedStall] = useState<FleaStallId>('RONGSOKAN');
  const [bargainSession, setBargainSession] = useState<BargainSession | null>(null);
  const [offerSliderPct, setOfferSliderPct] = useState<number>(10);
  const [rumorShown, setRumorShown] = useState<string | null>(null);
  const [peekedBoxes, setPeekedBoxes] = useState<Record<string, string>>({});

  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen && !bargainSession, modalRef, onClose);

  useEffect(() => {
    if (isOpen) {
      ensureFleaMarketToday();
      setRumorShown(null);
    }
  }, [isOpen, ensureFleaMarketToday]);

  // Navigasi panah kiri/kanan antar lapak dengan keyboard
  useEffect(() => {
    if (!isOpen || bargainSession) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        const curIdx = STALL_ORDER.indexOf(selectedStall);
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        const nextIdx = (curIdx + dir + STALL_ORDER.length) % STALL_ORDER.length;
        setSelectedStall(STALL_ORDER[nextIdx]);
        setRumorShown(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, bargainSession, selectedStall]);

  const mysteryOpen = isMysteryStallOpen(weather, isWeekendRush);
  const canPeekMysteryBox =
    ownedUpgrades.includes('kaca_pembesar') || (perks.mata_elang ?? 0) >= 1;

  const activeVendorId = useMemo(() => {
    const match = marketState.activeVendorIds.find(
      (id) => FLEA_VENDORS_BY_ID[id]?.stallId === selectedStall
    );
    if (match) return match;
    if (selectedStall === 'MISTERIUS') return 'vendor_oma_sinta';
    return (
      Object.values(FLEA_VENDORS_BY_ID).find((v) => v.stallId === selectedStall)?.id ??
      'vendor_koh_ahmad'
    );
  }, [marketState.activeVendorIds, selectedStall]);

  if (!isOpen) return null;

  const vendor = FLEA_VENDORS_BY_ID[activeVendorId] ?? Object.values(FLEA_VENDORS_BY_ID)[0];
  const stallMeta = FLEA_STALL_META[selectedStall];
  const stallListings = marketState.listings.filter((l) => l.stallId === selectedStall);
  const vendorMission = vendorMissions.find((m) => m.vendorId === vendor.id);
  const vendorMissionCompleted = vendorMission?.status === 'COMPLETED';
  const vendorSprite =
    vendor.visualSeedId === 'char_jarot'
      ? getJarotCharacterSprite('neutral')
      : getGenericCustomerSprite(vendor.visualSeedId);
  const vendorAffinityVal = vendorAffinity[vendor.id] ?? 0;

  const startBargain = (listing: FleaMarketListing) => {
    const session = initBargainSession({
      listing,
      seed,
      day,
      negotiationBonusRank: perks.tawar_menawar ?? 0,
      memoriesUnlockedCount,
    });
    setOfferSliderPct(10);
    setBargainSession(session);
  };

  const submitOfferPct = (pct: number) => {
    if (!bargainSession) return;
    const next = evaluateBargainOffer(bargainSession, pct / 100);
    setBargainSession(next);
    if (next.accepted) {
      applyMarketListingBargain(
        next.listingId,
        next.currentOfferPrice,
        next.requestedDiscountRate,
        false
      );
    } else if (next.closed) {
      applyMarketListingBargain(next.listingId, next.basePrice, 0, true);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label="Pasar Loak Sore Interaktif"
        className="w-full max-w-4xl max-h-[92vh] flex flex-col retro-panel rounded-xl border-2 border-[#F5A623] bg-[#0F1423] shadow-2xl animate-pop-in overflow-hidden"
      >
        {/* Header + tombol Beli Cepat */}
        <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-3.5 border-b border-[#EAE4D3]/15 shrink-0">
          <div>
            <h2 className="text-lg font-bold text-[#F5A623] flex items-center gap-2 font-pixel-heading">
              <Store className="w-5 h-5 text-[#4EF0D0]" />
              <span>Lorong Pasar Loak Sore</span>
            </h2>
            <p className="text-xs font-mono text-[#EAE4D3]/70">
              Jelajahi 4 lapak (←/→), tawar-menawar 0–35%, atau pilih Beli Cepat · Kas:{' '}
              <strong className="text-[#4EF0D0]">{formatRupiah(money)}</strong>
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onSwitchQuickBuy}
              className="min-h-[34px] px-3 py-1 rounded bg-[#1A3B3A] border border-[#4EF0D0]/60 text-xs font-mono text-[#4EF0D0] hover:bg-[#1E5631] inline-flex items-center gap-1.5"
            >
              <Zap className="w-3.5 h-3.5" />
              <span>Beli Cepat</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Pasar Loak"
              className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded border border-[#EAE4D3]/25 hover:border-[#4EF0D0] text-[#EAE4D3]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {/* Lorong piksel + pemilih lapak */}
          <FleaAlleyPixelBanner
            selectedStall={selectedStall}
            mysteryOpen={mysteryOpen}
            reduceMotion={reduceMotion}
            onSelectStall={(st) => {
              setSelectedStall(st);
              setRumorShown(null);
            }}
          />

          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => {
                const idx = STALL_ORDER.indexOf(selectedStall);
                setSelectedStall(STALL_ORDER[(idx + STALL_ORDER.length - 1) % STALL_ORDER.length]);
                setRumorShown(null);
              }}
              className="px-2.5 py-1 rounded border border-[#EAE4D3]/20 text-xs font-mono text-[#EAE4D3]/80 hover:border-[#4EF0D0] inline-flex items-center gap-1"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Lapak Sebelumnya</span>
            </button>

            <div className="flex flex-wrap justify-center gap-1.5">
              {STALL_ORDER.map((id) => {
                const active = selectedStall === id;
                const locked = id === 'MISTERIUS' && !mysteryOpen;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      setSelectedStall(id);
                      setRumorShown(null);
                    }}
                    className={`px-2.5 py-1 rounded text-[11px] font-mono border ${
                      active
                        ? 'bg-[#4EF0D0] text-[#0F1423] border-[#4EF0D0] font-bold'
                        : locked
                          ? 'bg-[#121622] text-[#EAE4D3]/45 border-[#EAE4D3]/15'
                          : 'bg-[#161B2C] text-[#EAE4D3]/85 border-[#EAE4D3]/20 hover:border-[#F5A623]'
                    }`}
                  >
                    {FLEA_STALL_META[id].name}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => {
                const idx = STALL_ORDER.indexOf(selectedStall);
                setSelectedStall(STALL_ORDER[(idx + 1) % STALL_ORDER.length]);
                setRumorShown(null);
              }}
              className="px-2.5 py-1 rounded border border-[#EAE4D3]/20 text-xs font-mono text-[#EAE4D3]/80 hover:border-[#4EF0D0] inline-flex items-center gap-1"
            >
              <span>Lapak Berikutnya</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {selectedStall === 'MISTERIUS' && !mysteryOpen ? (
            <div className="rounded-xl border border-[#EAE4D3]/20 bg-[#161B2C] p-6 text-center space-y-2">
              <HelpCircle className="w-8 h-8 text-[#D884FF] mx-auto" />
              <div className="font-bold text-[#EAE4D3]">Lapak Misterius Sedang Tutup</div>
              <p className="text-xs font-mono text-[#EAE4D3]/70 max-w-md mx-auto">
                Payung ungu Oma Sinta hanya dibuka ketika hujan deras, badai petir, atau pada Malam Minggu.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-[270px_1fr] gap-4 items-start">
              {/* Kiri: Kartu Pedagang, Rumor & Misi Kecil */}
              <div className="rounded-xl border border-[#EAE4D3]/15 bg-[#161B2C] p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="shrink-0 rounded-lg border border-[#F5A623]/50 bg-[#080B14] p-1.5">
                    <SpriteIcon sprite={vendorSprite} scale={1} />
                  </div>
                  <div className="min-w-0">
                    <div className="text-[10px] font-mono uppercase text-[#4EF0D0]">
                      {stallMeta.name}
                    </div>
                    <h3 className="font-bold text-sm text-[#F5A623]">{vendor.name}</h3>
                    <div className="text-[11px] text-[#EAE4D3]/70">{vendor.role}</div>
                    <div className="text-[10px] font-mono text-[#4EF0D0] mt-1">
                      Kedekatan: {vendorAffinityVal}
                    </div>
                  </div>
                </div>

                <p className="text-xs italic text-[#EAE4D3]/85 border-l-2 border-[#F5A623]/60 pl-2.5">
                  {vendor.personalityQuote}
                </p>

                <div className="space-y-2 pt-1 border-t border-[#EAE4D3]/10">
                  <button
                    type="button"
                    onClick={() => {
                      const txt = rollVendorRumor(vendor.id, day, seed, weather, marketRumor);
                      setRumorShown(txt);
                      recordVendorRumorRead(txt);
                    }}
                    className="w-full min-h-[32px] px-3 py-1.5 rounded bg-[#1A3B3A] border border-[#4EF0D0]/45 text-xs font-mono text-[#4EF0D0] hover:bg-[#1E5631] inline-flex items-center justify-center gap-1.5"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Tanya Kabar &amp; Rumor</span>
                  </button>

                  {rumorShown && (
                    <div className="rounded bg-[#0F1423] border border-[#4EF0D0]/30 p-2 text-xs text-[#EAE4D3]/90 leading-snug">
                      "{rumorShown}"
                    </div>
                  )}
                </div>

                <div className="space-y-2 pt-2 border-t border-[#EAE4D3]/10 text-xs">
                  <div className="font-mono font-bold text-[#F5A623] flex items-center gap-1.5">
                    <Gift className="w-3.5 h-3.5" />
                    <span>Misi Kecil Pedagang</span>
                  </div>
                  {vendorMissionCompleted ? (
                    <p className="text-[11px] font-mono text-[#4EF0D0]">
                      ✓ Terima kasih! Misi untuk {vendor.name} telah selesai.
                    </p>
                  ) : vendorMission ? (
                    <div className="space-y-1.5">
                      <p className="text-[#EAE4D3]/85">{vendorMission.description}</p>
                      <div className="text-[11px] font-mono text-[#4EF0D0]">
                        Hadiah: {vendorMission.rewardLabel}
                      </div>
                      <button
                        type="button"
                        onClick={() => acceptOrCompleteVendorMission(vendor.id)}
                        className="w-full min-h-[32px] px-3 py-1.5 rounded bg-[#F5A623] text-[#0F1423] font-bold text-xs hover:brightness-110"
                      >
                        Serahkan ({inventory[vendorMission.requestedPart] ?? 0}/
                        {vendorMission.requestedCount})
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      <p className="text-[11px] text-[#EAE4D3]/70">
                        {vendor.name} butuh titipan{' '}
                        {COMPONENT_CATALOG[vendor.preferredMissionPart].shortName}. Tanpa tenggat!
                      </p>
                      <button
                        type="button"
                        onClick={() => acceptOrCompleteVendorMission(vendor.id)}
                        className="w-full min-h-[32px] px-3 py-1.5 rounded bg-[#1A3B3A] border border-[#F5A623]/50 text-[#F5A623] font-bold text-xs hover:bg-[#1E5631]"
                      >
                        Ambil Misi ({vendor.missionRewardLabel})
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Kanan: Daftar Barang Lapak */}
              <div className="space-y-2.5">
                {selectedStall === 'MISTERIUS' && (
                  <div className="rounded-lg border border-[#D884FF]/45 bg-[#20162E] p-3 text-xs font-mono text-[#EAE4D3] flex flex-wrap items-center justify-between gap-2">
                    <span>
                      Transparansi Kotak Misterius: <strong>1–3 komponen</strong> · Peluang Langka (K=100):{' '}
                      <strong className="text-[#4EF0D0]">22%</strong>
                    </span>
                    <span className="text-[#F5A623]">
                      Terbuka: {marketState.mysteryBoxesOpenedToday}/
                      {FLEA_MARKET_BALANCE.maxMysteryBoxesPerMorning} sore ini
                    </span>
                  </div>
                )}

                {stallListings.length === 0 ? (
                  <div className="rounded-xl border border-[#EAE4D3]/15 bg-[#161B2C] p-6 text-center text-xs font-mono text-[#EAE4D3]/60">
                    Tidak ada barang lagi di lapak ini hari ini.
                  </div>
                ) : (
                  stallListings.map((item, idx) => {
                    const priceNow = item.currentOfferPrice ?? item.basePrice;
                    const discountPct = Math.round((item.negotiatedDiscountRate ?? 0) * 100);
                    const peekedPart = peekedBoxes[item.listingId];
                    const canAfford = money >= priceNow;
                    const mysteryCapReached =
                      item.kind === 'MYSTERY_BOX' &&
                      marketState.mysteryBoxesOpenedToday >=
                        FLEA_MARKET_BALANCE.maxMysteryBoxesPerMorning;

                    return (
                      <div
                        key={item.listingId}
                        className={`rounded-xl border p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                          item.sold
                            ? 'border-[#EAE4D3]/10 bg-[#121622]/60 opacity-60'
                            : 'border-[#EAE4D3]/15 bg-[#161B2C]'
                        }`}
                      >
                        <div className="space-y-1 min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="font-bold text-sm text-[#EAE4D3]">{item.name}</span>
                            {discountPct > 0 && (
                              <span className="px-1.5 py-0.5 rounded bg-[#1E5631] text-[#4EF0D0] text-[10px] font-mono">
                                Hemat {discountPct}%
                              </span>
                            )}
                            {item.sold && (
                              <span className="px-1.5 py-0.5 rounded bg-[#2C353D] text-[#EAE4D3]/75 text-[10px] font-mono">
                                TERJUAL
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-[#EAE4D3]/75">{item.description}</p>
                          {peekedPart && (
                            <div className="text-[11px] font-mono text-[#4EF0D0] inline-flex items-center gap-1">
                              <Eye className="w-3.5 h-3.5" />
                              <span>Intip Mata Elang: minimal berisi {peekedPart}</span>
                            </div>
                          )}
                        </div>

                        {!item.sold && (
                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {item.kind === 'MYSTERY_BOX' && !peekedPart && (
                              <button
                                type="button"
                                disabled={!canPeekMysteryBox}
                                title={
                                  canPeekMysteryBox
                                    ? 'Intip isi pertama kotak ini secara gratis'
                                    : 'Butuh Kaca Pembesar LED atau Spesialisasi Mata Elang Lv.1'
                                }
                                onClick={() => {
                                  const peek = peekMysteryBoxPreview(
                                    seed,
                                    day,
                                    marketState.mysteryBoxesOpenedToday + idx
                                  );
                                  setPeekedBoxes((prev) => ({
                                    ...prev,
                                    [item.listingId]: COMPONENT_CATALOG[peek.peekPart].shortName,
                                  }));
                                }}
                                className={`min-h-[34px] px-2.5 py-1 rounded text-xs font-mono border inline-flex items-center gap-1 ${
                                  canPeekMysteryBox
                                    ? 'border-[#4EF0D0] text-[#4EF0D0] hover:bg-[#1A3B3A]'
                                    : 'border-[#EAE4D3]/15 text-[#EAE4D3]/35 cursor-not-allowed'
                                }`}
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>Intip</span>
                              </button>
                            )}

                            {!item.bargainLocked && item.kind !== 'MYSTERY_BOX' && (
                              <button
                                type="button"
                                onClick={() => startBargain(item)}
                                className="min-h-[34px] px-3 py-1 rounded border border-[#F5A623]/60 text-[#F5A623] text-xs font-mono font-bold hover:bg-[#3D2E15]/60 inline-flex items-center gap-1"
                              >
                                <Handshake className="w-3.5 h-3.5" />
                                <span>Tawar</span>
                              </button>
                            )}

                            <button
                              type="button"
                              disabled={!canAfford || mysteryCapReached}
                              onClick={() => buyFleaMarketListing(item.listingId)}
                              className={`min-h-[34px] px-3.5 py-1 rounded font-bold text-xs font-mono inline-flex items-center gap-1.5 ${
                                canAfford && !mysteryCapReached
                                  ? 'bg-[#F5A623] text-[#0F1423] hover:brightness-110'
                                  : 'bg-[#2C353D] text-[#EAE4D3]/40 cursor-not-allowed'
                              }`}
                            >
                              <Tag className="w-3.5 h-3.5" />
                              <span>{formatRupiah(priceNow)}</span>
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        <div className="px-5 py-3 border-t border-[#EAE4D3]/15 flex items-center justify-between text-xs font-mono shrink-0">
          <span className="text-[#EAE4D3]/60 inline-flex items-center gap-1.5">
            <Recycle className="w-3.5 h-3.5 text-[#4EF0D0]" />
            <span>Misi pedagang tidak memiliki tenggat keras—pedagang kembali tiap 2–3 hari.</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="min-h-[36px] px-4 py-1.5 rounded bg-[#4EF0D0] text-[#0F1423] font-bold"
          >
            Selesai Jelajah
          </button>
        </div>
      </div>

      {/* Sub-Modal BargainGame (Tawar-Menawar) */}
      {bargainSession && (
        <div className="fixed inset-0 z-[60] bg-black/75 flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-xl border-2 border-[#4EF0D0] bg-[#0F1423] p-5 space-y-4 shadow-2xl animate-pop-in">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-xs font-mono text-[#4EF0D0] uppercase">
                  Tawar-Menawar (0–35% Diskon)
                </div>
                <h3 className="font-bold text-base text-[#F5A623]">{vendor.name}</h3>
              </div>
              <button
                type="button"
                aria-label="Tutup tawar-menawar"
                onClick={() => setBargainSession(null)}
                className="min-w-[32px] min-h-[32px] inline-flex items-center justify-center rounded border border-[#EAE4D3]/20 text-[#EAE4D3]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {(() => {
              const badge = moodBadge(bargainSession.mood);
              return (
                <div className={`rounded-lg border p-3 text-xs space-y-1.5 ${badge.colorClass}`}>
                  <div className="flex items-center justify-between font-mono font-bold">
                    <span>
                      {badge.icon} Bahasa Tubuh: {badge.label}
                    </span>
                    <span>Sabar: {bargainSession.patienceLeft}/{bargainSession.maxPatience}</span>
                  </div>
                  <p className="text-[#EAE4D3] italic">{bargainSession.reactionLine}</p>
                </div>
              );
            })()}

            {!bargainSession.accepted && !bargainSession.closed ? (
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[#EAE4D3]/70">
                    Harga Normal: {formatRupiah(bargainSession.basePrice)}
                  </span>
                  <span className="text-[#4EF0D0] font-bold">
                    Tawaran ({offerSliderPct}% turun):{' '}
                    {formatRupiah(
                      Math.max(
                        1000,
                        Math.round((bargainSession.basePrice * (1 - offerSliderPct / 100)) / 500) *
                          500
                      )
                    )}
                  </span>
                </div>

                <input
                  type="range"
                  aria-label="Persentase diskon yang ditawarkan"
                  min={5}
                  max={35}
                  step={5}
                  value={offerSliderPct}
                  onChange={(e) => setOfferSliderPct(Number(e.target.value))}
                  className="w-full accent-[#4EF0D0]"
                />

                <div className="grid grid-cols-4 gap-1.5 text-xs font-mono">
                  {[5, 10, 20, 30].map((pct) => (
                    <button
                      key={pct}
                      type="button"
                      onClick={() => setOfferSliderPct(pct)}
                      className={`py-1.5 rounded border ${
                        offerSliderPct === pct
                          ? 'bg-[#4EF0D0] text-[#0F1423] border-[#4EF0D0] font-bold'
                          : 'bg-[#161B2C] border-[#EAE4D3]/20 text-[#EAE4D3]'
                      }`}
                    >
                      -{pct}%
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => submitOfferPct(offerSliderPct)}
                  className="w-full min-h-[38px] py-2 rounded-lg bg-[#F5A623] text-[#0F1423] font-bold text-sm hover:brightness-110"
                >
                  Ajukan Tawaran (-{offerSliderPct}%)
                </button>
              </div>
            ) : (
              <div className="space-y-2.5">
                <div className="rounded-lg bg-[#161B2C] border border-[#EAE4D3]/15 p-3 flex items-center justify-between text-xs font-mono">
                  <span className="inline-flex items-center gap-1.5 text-[#EAE4D3]/80">
                    <Package className="w-4 h-4 text-[#4EF0D0]" />
                    Harga Akhir:
                  </span>
                  <span className="text-base font-bold text-[#F5A623]">
                    {formatRupiah(bargainSession.currentOfferPrice)}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    disabled={money < bargainSession.currentOfferPrice}
                    onClick={() => {
                      buyFleaMarketListing(bargainSession.listingId);
                      setBargainSession(null);
                    }}
                    className="min-h-[36px] py-2 rounded bg-[#4EF0D0] text-[#0F1423] font-bold text-xs disabled:opacity-40"
                  >
                    {bargainSession.closed ? 'Beli Harga Normal' : 'Bayar & Ambil'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setBargainSession(null)}
                    className="min-h-[36px] py-2 rounded bg-[#161B2C] border border-[#EAE4D3]/25 text-[#EAE4D3] text-xs"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
