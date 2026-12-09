import { useRef, useState } from 'react';
import { Award, Bell, BookOpen, CheckCircle2, Compass, Disc3, Heart, Mail, Play, Store, Trophy, Users, Wrench, X } from 'lucide-react';
import { POSTCARD_TEMPLATES } from '../../art/sprites/postcardSprites';
import {
  ALL_HEIRLOOM_SPRITES,
  getHeirloomSpriteVisualState,
  HEIRLOOM_SPRITE_BY_ID,
} from '../../art/sprites/heirloomSprites';
import { GENERIC_CUSTOMERS, MAIN_CHARACTER_PROFILES } from '../../data/customers';
import { MICRO_STORIES } from '../../data/dialogue/microStories';
import { HEIRLOOMS_CATALOG } from '../../data/heirlooms';
import { LETTERS_BY_ID, LETTERS_CATALOG } from '../../data/letters';
import { SCENARIOS_CATALOG } from '../../data/scenarios';
import { computeHeirloomPassiveFocusBonus } from '../../engine/HeirloomEngine';
import { SpriteIcon } from '../common/SpriteIcon';
import { NIGHT_EVENTS } from '../../data/nightEvents';
import { FLEA_STALL_META, FLEA_VENDORS } from '../../data/vendors';
import { TECHNICIAN_TIPS, TOOL_SKIN_CATALOG } from '../../engine/MasteryEngine';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { MiniGameType } from '../../types/game';
import { formatRupiah } from '../../utils/format';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';

interface JournalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onLaunchGhostChallenge?: (moduleType: MiniGameType, variant: string) => void;
}

export function JournalModal({
  isOpen,
  onClose,
  onLaunchGhostChallenge,
}: JournalModalProps) {
  const customers = useGameStore((s) => s.customers);
  const journalEntries = useGameStore((s) => s.journalEntries);
  const microStoriesSeen = useGameStore((s) => s.microStoriesSeen);
  const modulesSeen = useGameStore((s) => s.modulesSeen);
  const masteryStars = useGameStore((s) => s.masteryStars);
  const toolSkins = useGameStore((s) => s.toolSkins);
  const marketState = useGameStore((s) => s.marketState);
  const vendorMissions = useGameStore((s) => s.vendorMissions);
  const nightEventHistory = useGameStore((s) => s.nightEventHistory);
  const commissionHistory = useGameStore((s) => s.commissionHistory);
  const tapesOwned = useGameStore((s) => s.tapesOwned);
  const tapeTasteKnown = useGameStore((s) => s.tapeTasteKnown);
  const mailbox = useGameStore((s) => s.mailbox);
  const postcardsCollected = useGameStore((s) => s.postcardsCollected);
  const heirlooms = useGameStore((s) => s.heirlooms);
  const etalaseHeirloomIds = useGameStore((s) => s.etalaseHeirloomIds);
  const personalRecords = useGameStore((s) => s.personalRecords);
  const scenarioRecords = useGameStore((s) => s.scenarioRecords);
  const [tab, setTab] = useState<
    | 'MAIN'
    | 'LOYAL'
    | 'VENDORS'
    | 'EVENTS'
    | 'TIPS'
    | 'COMMISSIONS'
    | 'TAPES'
    | 'LETTERS'
    | 'HEIRLOOMS'
    | 'RECORDS'
  >('MAIN');

  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen, modalRef, onClose);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label={ID_STRINGS.journal.title}
        className="w-full max-w-2xl max-h-[90vh] flex flex-col retro-panel rounded-xl border-2 border-[#4EF0D0] bg-[#0F1423] shadow-2xl animate-pop-in overflow-hidden"
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE4D3]/15 shrink-0">
          <div>
            <h2 className="text-lg font-bold text-[#F5A623] flex items-center gap-2 font-pixel-heading">
              <BookOpen className="w-5 h-5 text-[#4EF0D0]" />
              {ID_STRINGS.journal.title}
            </h2>
            <p className="text-xs text-[#EAE4D3]/70 mt-0.5">{ID_STRINGS.journal.subtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={ID_STRINGS.journal.close}
            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded border border-[#EAE4D3]/25 hover:border-[#4EF0D0] text-[#EAE4D3]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-6 py-2.5 bg-[#161B2C] border-b border-[#EAE4D3]/10 flex flex-wrap items-center gap-2 shrink-0" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'MAIN'}
            onClick={() => setTab('MAIN')}
            className={`min-h-[32px] px-3 py-1 rounded text-xs font-mono border inline-flex items-center gap-1.5 ${
              tab === 'MAIN'
                ? 'bg-[#4EF0D0] text-[#0F1423] border-[#4EF0D0] font-bold'
                : 'bg-[#0F1423] text-[#EAE4D3]/80 border-[#EAE4D3]/20'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Tokoh Utama (5)</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'LOYAL'}
            onClick={() => setTab('LOYAL')}
            className={`min-h-[32px] px-3 py-1 rounded text-xs font-mono border inline-flex items-center gap-1.5 ${
              tab === 'LOYAL'
                ? 'bg-[#F5A623] text-[#0F1423] border-[#F5A623] font-bold'
                : 'bg-[#0F1423] text-[#EAE4D3]/80 border-[#EAE4D3]/20'
            }`}
          >
            <Users className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              Langganan &amp; Mikro-Cerita ({microStoriesSeen.length}/{MICRO_STORIES.length})
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'VENDORS'}
            onClick={() => setTab('VENDORS')}
            className={`min-h-[32px] px-3 py-1 rounded text-xs font-mono border inline-flex items-center gap-1.5 ${
              tab === 'VENDORS'
                ? 'bg-[#F5A623] text-[#0F1423] border-[#F5A623] font-bold'
                : 'bg-[#0F1423] text-[#EAE4D3]/80 border-[#EAE4D3]/20'
            }`}
          >
            <Store className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              Kartu Pedagang ({marketState.vendorsMetIds.length}/{FLEA_VENDORS.length})
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'EVENTS'}
            onClick={() => setTab('EVENTS')}
            className={`min-h-[32px] px-3 py-1 rounded text-xs font-mono border inline-flex items-center gap-1.5 ${
              tab === 'EVENTS'
                ? 'bg-[#4EF0D0] text-[#0F1423] border-[#4EF0D0] font-bold'
                : 'bg-[#0F1423] text-[#EAE4D3]/80 border-[#EAE4D3]/20'
            }`}
          >
            <Bell className="w-3.5 h-3.5" aria-hidden="true" />
            <span>
              Kejadian Gang ({nightEventHistory.length}/{NIGHT_EVENTS.length})
            </span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'TIPS'}
            onClick={() => setTab('TIPS')}
            className={`min-h-[32px] px-3 py-1 rounded text-xs font-mono border inline-flex items-center gap-1.5 ${
              tab === 'TIPS'
                ? 'bg-[#4EF0D0] text-[#0F1423] border-[#4EF0D0] font-bold'
                : 'bg-[#0F1423] text-[#EAE4D3]/80 border-[#EAE4D3]/20'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Catatan Teknisi ({modulesSeen.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'COMMISSIONS'}
            onClick={() => setTab('COMMISSIONS')}
            className={`min-h-[32px] px-3 py-1 rounded text-xs font-mono border inline-flex items-center gap-1.5 ${
              tab === 'COMMISSIONS'
                ? 'bg-[#F5A623] text-[#0F1423] border-[#F5A623] font-bold'
                : 'bg-[#0F1423] text-[#EAE4D3]/80 border-[#EAE4D3]/20'
            }`}
          >
            <Compass className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Pesanan ({commissionHistory.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'TAPES'}
            onClick={() => setTab('TAPES')}
            className={`min-h-[32px] px-3 py-1 rounded text-xs font-mono border inline-flex items-center gap-1.5 ${
              tab === 'TAPES'
                ? 'bg-[#4EF0D0] text-[#0F1423] border-[#4EF0D0] font-bold'
                : 'bg-[#0F1423] text-[#EAE4D3]/80 border-[#EAE4D3]/20'
            }`}
          >
            <Disc3 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Kaset ({tapesOwned.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'LETTERS'}
            onClick={() => setTab('LETTERS')}
            className={`min-h-[32px] px-3 py-1 rounded text-xs font-mono border inline-flex items-center gap-1.5 ${
              tab === 'LETTERS'
                ? 'bg-[#F5A623] text-[#0F1423] border-[#F5A623] font-bold'
                : 'bg-[#0F1423] text-[#EAE4D3]/80 border-[#EAE4D3]/20'
            }`}
          >
            <Mail className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Surat ({mailbox.items.length}/{LETTERS_CATALOG.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'HEIRLOOMS'}
            onClick={() => setTab('HEIRLOOMS')}
            className={`min-h-[32px] px-3 py-1 rounded text-xs font-mono border inline-flex items-center gap-1.5 ${
              tab === 'HEIRLOOMS'
                ? 'bg-[#4EF0D0] text-[#0F1423] border-[#4EF0D0] font-bold'
                : 'bg-[#0F1423] text-[#EAE4D3]/80 border-[#EAE4D3]/20'
            }`}
          >
            <Award className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Pusaka ({etalaseHeirloomIds.length}/{HEIRLOOMS_CATALOG.length})</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'RECORDS'}
            onClick={() => setTab('RECORDS')}
            className={`min-h-[32px] px-3 py-1 rounded text-xs font-mono border inline-flex items-center gap-1.5 ${
              tab === 'RECORDS'
                ? 'bg-[#F5A623] text-[#0F1423] border-[#F5A623] font-bold'
                : 'bg-[#0F1423] text-[#EAE4D3]/80 border-[#EAE4D3]/20'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Rekor ({Object.keys(personalRecords).length})</span>
          </button>
        </div>

        <div className="space-y-3 flex-1 overflow-y-auto p-6">
          {tab === 'RECORDS' ? (
            <div className="space-y-4">
              <div className="rounded-xl border border-[#F5A623]/40 bg-[#161B2C] p-3.5 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                <span className="text-[#F5A623] font-bold inline-flex items-center gap-1.5">
                  <Trophy className="w-4 h-4" />
                  Piala Gang (Malam Lain):{' '}
                  {Object.values(scenarioRecords).filter((r) => r.stars >= 3).length}/
                  {SCENARIOS_CATALOG.length} Skenario 3★
                </span>
                <span className="text-[#4EF0D0]">
                  Total Bintang:{' '}
                  {SCENARIOS_CATALOG.reduce((s, sc) => s + (scenarioRecords[sc.id]?.stars ?? 0), 0)}
                  /{SCENARIOS_CATALOG.length * 3}★
                </span>
              </div>

              {Object.keys(personalRecords).length === 0 ? (
                <p className="text-xs font-mono text-[#EAE4D3]/60 text-center py-6">
                  Belum ada rekaman rekor modul. Selesaikan perbaikan atau Latihan Seed Tetap untuk mencatat rekormu!
                </p>
              ) : (
                Object.entries(personalRecords).map(([recKey, rec]) => {
                  const [modTypeRaw, variantRaw] = recKey.split(':');
                  const modType = modTypeRaw as MiniGameType;
                  const variant = variantRaw || 'CLASSIC';
                  const info = TECHNICIAN_TIPS[modType];
                  const hist = rec.accuracyHistory ?? [rec.bestAccuracy];
                  const pts = hist
                    .map((v, i) => {
                      const px = hist.length > 1 ? (i / (hist.length - 1)) * 76 + 2 : 40;
                      const py = 22 - (Math.max(0, Math.min(100, v)) / 100) * 18;
                      return `${px.toFixed(1)},${py.toFixed(1)}`;
                    })
                    .join(' ');

                  return (
                    <div
                      key={recKey}
                      className="rounded-xl border border-[#EAE4D3]/15 bg-[#161B2C] p-3.5 flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="space-y-0.5">
                        <div className="font-bold text-sm text-[#4EF0D0]">
                          {info?.title ?? modType} · <span className="text-[#F5A623]">{variant}</span>
                        </div>
                        <div className="text-xs font-mono text-[#EAE4D3]/80">
                          Terbaik: <strong>{rec.bestAccuracy}%</strong> · Waktu:{' '}
                          <strong>{(rec.bestDurationMs / 1000).toFixed(1)}d</strong> · Percobaan:{' '}
                          {rec.attempts}×
                        </div>
                      </div>

                      <div className="flex items-center gap-3">
                        <svg
                          width="80"
                          height="24"
                          viewBox="0 0 80 24"
                          className="rounded bg-[#0A0E17] border border-[#EAE4D3]/15"
                          aria-label={`Tren akurasi ${hist.join(', ')}`}
                        >
                          <polyline
                            fill="none"
                            stroke="#4EF0D0"
                            strokeWidth="1.8"
                            points={pts}
                          />
                        </svg>
                        {onLaunchGhostChallenge && (
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onLaunchGhostChallenge(modType, variant);
                            }}
                            className="px-2.5 py-1.5 rounded bg-[#4EF0D0] text-[#0F1423] font-bold text-xs inline-flex items-center gap-1 hover:brightness-110"
                          >
                            <Play className="w-3 h-3" />
                            <span>Lawan Hantu</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          ) : tab === 'HEIRLOOMS' ? (
            <div className="space-y-3">
              <div className="rounded-lg border border-[#F5A623]/35 bg-[#161B2C] p-3 text-xs font-mono flex flex-wrap items-center justify-between gap-2">
                <span className="text-[#F5A623] font-bold">
                  Etalase Pusaka: {etalaseHeirloomIds.length}/{HEIRLOOMS_CATALOG.length} Dipajang
                </span>
                <span className="text-[#4EF0D0]">
                  Bonus Fokus Pasif: +{computeHeirloomPassiveFocusBonus(heirlooms)}/10
                </span>
              </div>
              {HEIRLOOMS_CATALOG.map((spec) => {
                const prog = heirlooms[spec.id];
                const isKnown = Boolean(prog);
                const sprite = HEIRLOOM_SPRITE_BY_ID[spec.id] ?? ALL_HEIRLOOM_SPRITES[0];
                const frags = prog
                  ? spec.storyFragments.filter((f) => f.stageIndex < prog.stageScores.length)
                  : [];

                return (
                  <div
                    key={spec.id}
                    className="rounded-xl border border-[#EAE4D3]/15 bg-[#161B2C] p-3.5 space-y-2"
                  >
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 rounded-lg bg-[#0A0E17] border border-[#EAE4D3]/15 flex items-center justify-center shrink-0">
                        <SpriteIcon
                          sprite={sprite}
                          variant={getHeirloomSpriteVisualState(prog).variant}
                          frame={getHeirloomSpriteVisualState(prog).frame}
                          scale={2}
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="font-bold text-sm text-[#F5A623]">
                            {isKnown ? spec.name : '??? (Pusaka Belum Terbuka)'}
                          </span>
                          <span className="text-[11px] font-mono text-[#4EF0D0]">
                            {!prog
                              ? `Terkunci · H${spec.minDay}+`
                              : prog.status === 'COMPLETED'
                                ? `${prog.grade ?? 'SELESAI'} · ${prog.lusterScore}%`
                                : `${prog.stageScores.length}/${spec.stages.length} Tahap`}
                          </span>
                        </div>
                        <p className="text-xs text-[#EAE4D3]/75 mt-0.5">
                          {isKnown
                            ? `${spec.oldOwnerName} — ${spec.introSummary}`
                            : 'Temukan melalui Pasar Loak, Pak Hendra, Kejadian Malam, Surat, atau Musim Gang.'}
                        </p>
                      </div>
                    </div>
                    {frags.length > 0 && (
                      <div className="pl-3 border-l-2 border-[#4EF0D0]/45 space-y-1">
                        {frags.map((fr) => (
                          <p key={fr.title} className="text-[11px] text-[#EAE4D3]/85">
                            <strong className="text-[#4EF0D0]">{fr.title}:</strong> {fr.text}
                          </p>
                        ))}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          ) : tab === 'COMMISSIONS' ? (
            <div className="space-y-2.5">
              {commissionHistory.length === 0 ? (
                <p className="text-xs font-mono text-[#EAE4D3]/60 text-center py-4">
                  Belum ada riwayat Pesanan Khusus selesai. Pesanan mulai datang dari Hari ke-5 ke atas.
                </p>
              ) : (
                commissionHistory.map((c) => (
                  <div
                    key={c.id}
                    className="rounded-lg border border-[#F5A623]/30 bg-[#161B2C] p-3 flex items-center justify-between gap-2 text-xs"
                  >
                    <div>
                      <div className="font-bold text-[#F5A623]">{c.title}</div>
                      <div className="text-[11px] font-mono text-[#EAE4D3]/75">
                        {c.customerName} · Hari {c.dayCompleted}{' '}
                        {c.revisionUsed ? '· Pakai 1× Revisi' : '· Sekali Jadi'}
                      </div>
                    </div>
                    <div className="text-right font-mono">
                      <div className="text-[#F5A623] font-bold">{c.stars}★</div>
                      <div className="text-[#4EF0D0]">{formatRupiah(c.totalEarned)}</div>
                    </div>
                  </div>
                ))
              )}
            </div>
          ) : tab === 'TAPES' ? (
            <div className="space-y-4">
              <div className="space-y-2">
                <div className="text-xs font-mono text-[#4EF0D0] font-bold">
                  Koleksi Kaset ({tapesOwned.length}/12)
                </div>
                {tapesOwned.length === 0 ? (
                  <p className="text-xs font-mono text-[#EAE4D3]/60">
                    Belum ada kaset buatan atau kiriman NPC. Buka Tape Deck di bar atas!
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {tapesOwned.map((t) => (
                      <div
                        key={t.id}
                        className="rounded-lg border border-[#EAE4D3]/15 bg-[#161B2C] p-3 text-xs space-y-1"
                      >
                        <div className="font-bold text-[#F5A623]">{t.title}</div>
                        <div className="text-[11px] font-mono text-[#4EF0D0]">
                          {t.params.mood} · {t.params.tempo} BPM · {t.params.instrument}
                        </div>
                        <div className="text-[10px] font-mono text-[#EAE4D3]/60 truncate">
                          {t.shareCode}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <div className="text-xs font-mono text-[#F5A623] font-bold">
                  Selera Musik Pelanggan Diketahui
                </div>
                {Object.keys(tapeTasteKnown).length === 0 ? (
                  <p className="text-xs font-mono text-[#EAE4D3]/60">
                    Hadiahkan kaset saat pelanggan datang di Konter untuk mencatat selera mereka.
                  </p>
                ) : (
                  Object.entries(tapeTasteKnown).map(([cid, traits]) => (
                    <div
                      key={cid}
                      className="rounded-lg border border-[#EAE4D3]/15 bg-[#161B2C] p-2.5 text-xs"
                    >
                      <span className="font-bold text-[#4EF0D0]">{cid}:</span>{' '}
                      <span className="text-[#EAE4D3]/85">{traits.join(' · ')}</span>
                    </div>
                  ))
                )}
              </div>
            </div>
          ) : tab === 'LETTERS' ? (
            <div className="space-y-4">
              <div className="rounded-lg border border-[#EAE4D3]/15 bg-[#161B2C] p-3 space-y-2">
                <div className="text-xs font-mono font-bold text-[#F5A623]">
                  Galeri Kartu Pos Terkumpul ({postcardsCollected.length}/{POSTCARD_TEMPLATES.length})
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {POSTCARD_TEMPLATES.map((pc) => {
                    const hasPc = postcardsCollected.includes(pc.id);
                    return (
                      <span
                        key={pc.id}
                        className={`px-2 py-0.5 rounded border text-[10px] font-mono ${
                          hasPc
                            ? 'bg-[#1A3B3A] border-[#4EF0D0] text-[#4EF0D0]'
                            : 'bg-[#0F1423] border-[#EAE4D3]/10 text-[#EAE4D3]/35'
                        }`}
                      >
                        {hasPc ? `✓ ${pc.title}` : '???'}
                      </span>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                {mailbox.items.length === 0 ? (
                  <p className="text-xs font-mono text-[#EAE4D3]/60 text-center py-3">
                    Belum ada surat diterima di Kotak Surat.
                  </p>
                ) : (
                  mailbox.items.map((it) => {
                    const def = LETTERS_BY_ID[it.letterId];
                    return (
                      <div
                        key={it.id}
                        className="rounded-lg border border-[#EAE4D3]/15 bg-[#161B2C] p-3 text-xs space-y-1"
                      >
                        <div className="flex justify-between font-bold text-[#F5A623]">
                          <span>{def?.subject ?? it.letterId}</span>
                          <span className="text-[10px] font-mono text-[#4EF0D0]">
                            H-{it.receivedDay}
                          </span>
                        </div>
                        <div className="text-[11px] font-mono text-[#EAE4D3]/70">
                          Dari {def?.senderName ?? 'Warga'} · {def?.postmarkCity ?? ''}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          ) : tab === 'VENDORS' ? (
            <div className="space-y-3">
              {FLEA_VENDORS.map((vendor) => {
                const isMet = marketState.vendorsMetIds.includes(vendor.id);
                const stall = FLEA_STALL_META[vendor.stallId];
                const completedCount = vendorMissions.filter(
                  (m) => m.vendorId === vendor.id && m.status === 'COMPLETED'
                ).length;
                const hasActive = vendorMissions.some(
                  (m) => m.vendorId === vendor.id && m.status === 'ACTIVE'
                );

                return (
                  <div
                    key={vendor.id}
                    className="rounded-lg border border-[#EAE4D3]/15 bg-[#161B2C] p-3.5 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-sm text-[#F5A623]">{vendor.name}</span>
                        <span className="text-xs text-[#EAE4D3]/65 ml-2">· {vendor.role}</span>
                      </div>
                      <span
                        className="text-[11px] font-mono px-2 py-0.5 rounded border"
                        style={{
                          borderColor: `${stall.colorHex}66`,
                          color: stall.colorHex,
                        }}
                      >
                        {stall.name}
                      </span>
                    </div>
                    <p className="text-xs text-[#EAE4D3]/85 italic">
                      {isMet
                        ? vendor.personalityQuote
                        : 'Temui di Pasar Loak sore untuk membuka catatan kepribadian pedagang.'}
                    </p>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#EAE4D3]/65">
                      <span>Status: {isMet ? 'Sudah Berkenalan' : 'Belum Bertemu'}</span>
                      <span>
                        Misi selesai: {completedCount}
                        {hasActive ? ' · 1 Misi Aktif' : ''}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : tab === 'EVENTS' ? (
            <div className="space-y-2.5">
              {NIGHT_EVENTS.map((ev) => {
                const seen = nightEventHistory.includes(ev.id);
                return (
                  <div
                    key={ev.id}
                    className="rounded-lg border border-[#EAE4D3]/15 bg-[#161B2C] p-3 space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2 text-xs font-mono">
                      <span className="font-bold text-[#F5A623]">
                        {seen ? ev.title : '??? (Kejadian Malam)'}
                      </span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-[#0F1423] text-[#4EF0D0]">
                        {ev.category} · {seen ? 'Tercatat' : 'Belum Dialami'}
                      </span>
                    </div>
                    <p className="text-xs text-[#EAE4D3]/80">
                      {seen
                        ? ev.description
                        : 'Akan muncul acak saat jaga malam di konter ketika suasana tenang.'}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : tab === 'TIPS' ? (
            <div className="space-y-3">
              <div className="rounded-lg border border-[#F5A623]/30 bg-[#161B2C] p-3 text-xs font-mono text-[#EAE4D3]/85">
                <span className="text-[#F5A623] font-bold">Skin Alat Terbuka:</span>{' '}
                {TOOL_SKIN_CATALOG.filter((sk) => toolSkins[sk.tool])
                  .map((sk) => sk.name)
                  .join(', ') || 'Belum ada (capai penguasaan bintang modul)'}
              </div>
              {Object.entries(TECHNICIAN_TIPS).map(([modType, info]) => {
                const unlocked = modulesSeen.includes(modType);
                const stars = masteryStars[modType] ?? 0;
                return (
                  <div
                    key={modType}
                    className="rounded-lg border border-[#EAE4D3]/15 bg-[#161B2C] p-3.5 space-y-1"
                  >
                    <div className="flex items-center justify-between text-xs font-mono">
                      <span className="font-bold text-[#4EF0D0]">
                        {unlocked ? info.title : '??? (Belum Ditemui)'}
                      </span>
                      {unlocked && stars > 0 && (
                        <span className="text-[#F5A623]">{'★'.repeat(stars)}</span>
                      )}
                    </div>
                    <p className="text-xs text-[#EAE4D3]/85 italic">
                      {unlocked
                        ? `"${info.dryTip}"`
                        : 'Temui modul ini saat memperbaiki barang pelanggan untuk membuka catatan lapangan.'}
                    </p>
                  </div>
                );
              })}
            </div>
          ) : tab === 'MAIN'
            ? MAIN_CHARACTER_PROFILES.map((profile) => {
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
              })
            : GENERIC_CUSTOMERS.map((profile) => {
                const cState = customers[profile.id];
                const affinity = cState?.affinity ?? 0;
                const customerStories = MICRO_STORIES.filter(
                  (ms) => ms.customerId === profile.id
                );
                const seenCount = customerStories.filter((ms) =>
                  microStoriesSeen.includes(ms.id)
                ).length;

                return (
                  <div
                    key={profile.id}
                    className="rounded-lg border border-[#EAE4D3]/15 bg-[#161B2C] p-3.5 space-y-1.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-sm text-[#F5A623]">{profile.name}</span>
                        <span className="text-xs text-[#EAE4D3]/65 ml-2">· {profile.role}</span>
                      </div>
                      <span className="text-xs font-mono text-[#4EF0D0]">
                        Affinity {affinity}/10
                      </span>
                    </div>
                    {profile.traitLabel && (
                      <div className="text-xs text-[#EAE4D3]/85">
                        <span className="font-mono text-[#F5A623]">Sifat {profile.traitLabel}:</span>{' '}
                        {profile.traitNote}
                      </div>
                    )}
                    <div className="text-[11px] font-mono text-[#EAE4D3]/65">
                      Hadiah Affinity 5: {cState?.flags?.loyalty_gift_5 ? 'Sudah Diterima' : 'Terkunci'} ·
                      Mikro-Cerita: {seenCount}/{customerStories.length}
                    </div>
                  </div>
                );
              })}
        </div>
      </div>
    </div>
  );
}
