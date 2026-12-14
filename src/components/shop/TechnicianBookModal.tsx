import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  Camera,
  CheckCircle2,
  Compass,
  Disc3,
  Heart,
  Lock,
  Mail,
  MapPin,
  Play,
  Search,
  Sparkles,
  Store,
  Target,
  Trophy,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import {
  ALL_HEIRLOOM_SPRITES,
  getHeirloomSpriteVisualState,
  HEIRLOOM_SPRITE_BY_ID,
} from '../../art/sprites/heirloomSprites';
import { POSTCARD_TEMPLATES } from '../../art/sprites/postcardSprites';
import { GENERIC_CUSTOMERS, MAIN_CHARACTER_PROFILES } from '../../data/customers';
import { MICRO_STORIES } from '../../data/dialogue/microStories';
import { FeatureId } from '../../data/featureUnlocks';
import { EASTER_EGGS_CATALOG } from '../../data/easterEggs';
import { HEIRLOOMS_CATALOG } from '../../data/heirlooms';
import { LETTERS_BY_ID, LETTERS_CATALOG } from '../../data/letters';
import { NIGHT_EVENTS } from '../../data/nightEvents';
import { SCENARIOS_CATALOG } from '../../data/scenarios';
import { LADDER_RANKS } from '../../data/targets';
import { FLEA_STALL_META, FLEA_VENDORS } from '../../data/vendors';
import { getFeatureLockHint, isFeatureUnlocked } from '../../engine/FeatureUnlockEngine';
import { computeHeirloomPassiveFocusBonus } from '../../engine/HeirloomEngine';
import { TECHNICIAN_TIPS, TOOL_SKIN_CATALOG } from '../../engine/MasteryEngine';
import {
  evaluateTargetProgress,
  extractTargetMetricSnapshot,
  generateNeutralRecommendation,
  getCurrentLadderRank,
  getTargetTemplateById,
} from '../../engine/TargetEngine';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { MiniGameType } from '../../types/game';
import { formatRupiah } from '../../utils/format';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';
import { SpriteIcon } from '../common/SpriteIcon';
import { AchievementsStatsModal } from './AchievementsStatsModal';
import { AlbumModal } from './AlbumModal';
import { NeighborhoodMapModal } from './NeighborhoodMapModal';
import { OtherNightsModal } from './OtherNightsModal';

export type TechnicianBookTab =
  | 'TARGETS'
  | 'MAIN'
  | 'LOYAL'
  | 'MEMORIES'
  | 'HEIRLOOMS'
  | 'COMMISSIONS'
  | 'TAPES'
  | 'LETTERS'
  | 'EVENTS'
  | 'GANG_MAP'
  | 'VENDORS'
  | 'TIPS'
  | 'RECORDS'
  | 'ACHIEVEMENTS'
  | 'OTHER_NIGHTS';

export type TechnicianBookCategory = 'ALL' | 'TARGET' | 'PEOPLE' | 'COLLECTION' | 'MODES';

interface TabMeta {
  id: TechnicianBookTab;
  label: string;
  category: Exclude<TechnicianBookCategory, 'ALL'>;
  requiresFeature?: FeatureId;
  icon: typeof BookOpen;
}

const BOOK_TABS: readonly TabMeta[] = [
  { id: 'TARGETS', label: 'Target & Tangga', category: 'TARGET', requiresFeature: 'TARGET_BOARD', icon: Target },
  { id: 'MAIN', label: 'Tokoh Utama', category: 'PEOPLE', icon: BookOpen },
  { id: 'LOYAL', label: 'Langganan', category: 'PEOPLE', requiresFeature: 'LOYAL_CUSTOMERS', icon: Users },
  { id: 'MEMORIES', label: 'Kenangan & Karya', category: 'COLLECTION', requiresFeature: 'MEMORIES_ALBUM', icon: Camera },
  { id: 'HEIRLOOMS', label: 'Pusaka', category: 'COLLECTION', requiresFeature: 'HEIRLOOMS', icon: Award },
  { id: 'COMMISSIONS', label: 'Pesanan', category: 'COLLECTION', requiresFeature: 'COMMISSIONS', icon: Compass },
  { id: 'TAPES', label: 'Kaset', category: 'COLLECTION', requiresFeature: 'TAPE_DECK', icon: Disc3 },
  { id: 'LETTERS', label: 'Surat', category: 'PEOPLE', requiresFeature: 'MAILBOX', icon: Mail },
  { id: 'EVENTS', label: 'Buku Gang', category: 'PEOPLE', requiresFeature: 'NIGHT_EVENTS', icon: Bell },
  { id: 'GANG_MAP', label: 'Peta Gang', category: 'PEOPLE', requiresFeature: 'NEIGHBORHOOD_MAP', icon: MapPin },
  { id: 'VENDORS', label: 'Pedagang', category: 'PEOPLE', requiresFeature: 'FLEA_MARKET', icon: Store },
  { id: 'TIPS', label: 'Catatan Modul', category: 'MODES', icon: Wrench },
  { id: 'RECORDS', label: 'Rekor & Hantu', category: 'MODES', icon: Trophy },
  { id: 'ACHIEVEMENTS', label: 'Lencana & Stats', category: 'MODES', icon: Award },
  { id: 'OTHER_NIGHTS', label: 'Malam Lain', category: 'MODES', requiresFeature: 'OTHER_NIGHTS', icon: Compass },
];

export interface TechnicianBookModalProps {
  isOpen: boolean;
  initialTab?: TechnicianBookTab;
  onClose: () => void;
  onLaunchGhostChallenge?: (moduleType: MiniGameType, variant: string) => void;
}

export function TechnicianBookModal({
  isOpen,
  initialTab = 'MAIN',
  onClose,
  onLaunchGhostChallenge,
}: TechnicianBookModalProps) {
  const day = useGameStore((s) => s.day);
  const level = useGameStore((s) => s.level);
  const seed = useGameStore((s) => s.seed);
  const flow = useGameStore((s) => s.flow);
  const endlessMode = useGameStore((s) => s.endlessMode);
  const ngPlusCount = useGameStore((s) => s.ngPlusCount);
  const settings = useGameStore((s) => s.settings);
  const featureUnlocksSeen = useGameStore((s) => s.featureUnlocksSeen);
  const stats = useGameStore((s) => s.stats);
  const memoriesUnlocked = useGameStore((s) => s.memoriesUnlocked);
  const ownedDecor = useGameStore((s) => s.ownedDecor);
  const featureTelemetry = useGameStore((s) => s.featureTelemetry);
  const neighborhoodWarmth = useGameStore((s) => s.neighborhoodWarmth);
  const customers = useGameStore((s) => s.customers);
  const journalEntries = useGameStore((s) => s.journalEntries);
  const microStoriesSeen = useGameStore((s) => s.microStoriesSeen);
  const modulesSeen = useGameStore((s) => s.modulesSeen);
  const masteryStars = useGameStore((s) => s.masteryStars);
  const masteryStats = useGameStore((s) => s.masteryStats);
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
  const activeHeirloomIds = useGameStore((s) => s.activeHeirloomIds);
  const etalaseHeirloomIds = useGameStore((s) => s.etalaseHeirloomIds);
  const personalRecords = useGameStore((s) => s.personalRecords);
  const scenarioRecords = useGameStore((s) => s.scenarioRecords);
  const activeTargets = useGameStore((s) => s.activeTargets);
  const offeredTargetIds = useGameStore((s) => s.offeredTargetIds);
  const ladderPoints = useGameStore((s) => s.ladderPoints);
  const completedTargetsTotal = useGameStore((s) => s.completedTargetsTotal);
  const epilogCache = useGameStore((s) => s.epilogCache);
  const momenBersama = useGameStore((s) => s.momenBersama);
  const crossScenesSeen = useGameStore((s) => s.crossScenesSeen);
  const weeklyHistory = useGameStore((s) => s.weeklyHistory);
  const easterEggsFound = useGameStore((s) => s.easterEggsFound);

  const refreshTargetBoardOffers = useGameStore((s) => s.refreshTargetBoardOffers);
  const acceptTargetOffer = useGameStore((s) => s.acceptTargetOffer);
  const dismissTarget = useGameStore((s) => s.dismissTarget);
  const claimTargetReward = useGameStore((s) => s.claimTargetReward);
  const updateSettings = useGameStore((s) => s.updateSettings);

  const [tab, setTab] = useState<TechnicianBookTab>(initialTab);
  const [categoryFilter, setCategoryFilter] = useState<TechnicianBookCategory>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen, modalRef, onClose);

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      refreshTargetBoardOffers();
    }
  }, [isOpen, initialTab, refreshTargetBoardOffers]);

  const snap = useMemo(
    () =>
      extractTargetMetricSnapshot({
        day,
        level,
        seed,
        flow,
        endlessMode,
        ngPlusCount,
        settings,
        featureUnlocksSeen,
        stats,
        memoriesUnlocked,
        ownedDecor,
        tapesOwned,
        featureTelemetry,
        neighborhoodWarmth,
        masteryStats,
        scenarioRecords,
        activeTargets,
        offeredTargetIds,
        ladderPoints,
        mailbox,
        activeHeirloomIds,
        heirlooms,
      }),
    [
      day,
      level,
      seed,
      flow,
      endlessMode,
      ngPlusCount,
      settings,
      featureUnlocksSeen,
      stats,
      memoriesUnlocked,
      ownedDecor,
      tapesOwned,
      featureTelemetry,
      neighborhoodWarmth,
      masteryStats,
      scenarioRecords,
      activeTargets,
      offeredTargetIds,
      ladderPoints,
      mailbox,
      activeHeirloomIds,
      heirlooms,
    ]
  );

  const unlockState = useMemo(
    () => ({
      day,
      level,
      endlessMode,
      ngPlusCount,
      settings,
      featureUnlocksSeen,
    }),
    [day, level, endlessMode, ngPlusCount, settings, featureUnlocksSeen]
  );

  const metricValues = snap;
  const ladderInfo = useMemo(() => getCurrentLadderRank(ladderPoints), [ladderPoints]);

  const neutralRecommendation = useMemo(() => {
    return generateNeutralRecommendation({
      day,
      level,
      seed,
      flow,
      endlessMode,
      ngPlusCount,
      settings,
      featureUnlocksSeen,
      stats,
      memoriesUnlocked,
      ownedDecor,
      tapesOwned,
      featureTelemetry,
      neighborhoodWarmth,
      masteryStats,
      scenarioRecords,
      activeTargets,
      offeredTargetIds,
      ladderPoints,
      mailbox,
      activeHeirloomIds,
      heirlooms,
    });
  }, [
    day,
    level,
    seed,
    flow,
    endlessMode,
    ngPlusCount,
    settings,
    featureUnlocksSeen,
    stats,
    memoriesUnlocked,
    ownedDecor,
    tapesOwned,
    featureTelemetry,
    neighborhoodWarmth,
    masteryStats,
    scenarioRecords,
    activeTargets,
    offeredTargetIds,
    ladderPoints,
    mailbox,
    activeHeirloomIds,
    heirlooms,
  ]);

  if (!isOpen) return null;

  const qLower = searchQuery.trim().toLowerCase();
  const visibleTabs = BOOK_TABS.filter(
    (t) => categoryFilter === 'ALL' || t.category === categoryFilter
  );

  const activeTabMeta = BOOK_TABS.find((t) => t.id === tab);
  const isCurrentTabLocked =
    activeTabMeta?.requiresFeature !== undefined &&
    !isFeatureUnlocked(activeTabMeta.requiresFeature, unlockState);

  const hasClaimableTarget = activeTargets.some((t) => t.completed && !t.claimed);
  const hasUnreadLetters = mailbox.unreadIds.length > 0;

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label="Buku Teknisi Midnight Solder"
        className="w-full max-w-6xl max-h-[92vh] flex flex-col retro-panel rounded-xl border-2 border-[#4EF0D0] bg-[#0F1423] shadow-2xl animate-pop-in overflow-hidden"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-[#EAE4D3]/15 shrink-0">
          <div>
            <h2 className="text-lg font-bold text-[#F5A623] flex items-center gap-2 font-pixel-heading">
              <BookOpen className="w-5 h-5 text-[#4EF0D0]" aria-hidden="true" />
              <span>{ID_STRINGS.technicianBook.title}</span>
              <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-[#161B2C] border border-[#F5A623]/35 text-[#F5A623]">
                {ladderInfo.current.title} · {ladderPoints} Poin
              </span>
            </h2>
            <p className="text-xs text-[#EAE4D3]/70">
              {ID_STRINGS.technicianBook.subtitle}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search
                className="w-3.5 h-3.5 text-[#4EF0D0]/75 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={ID_STRINGS.technicianBook.searchPlaceholder}
                aria-label="Cari di Buku Teknisi"
                className="pl-8 pr-3 py-1.5 min-h-[34px] w-48 sm:w-56 rounded-lg bg-[#161B2C] border border-[#EAE4D3]/20 focus:border-[#4EF0D0] focus:outline-none text-xs text-[#EAE4D3]"
              />
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Buku Teknisi"
              className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded border border-[#EAE4D3]/25 hover:border-[#4EF0D0] text-[#EAE4D3]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Rekomendasi Netral (opsional, tidak menekan) */}
        {settings.showNeutralRecommendation !== false && (
          <div className="px-5 py-2 bg-[#141C2E] border-b border-[#EAE4D3]/10 flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
            <div className="flex items-center gap-2 text-[#EAE4D3]/85">
              <Sparkles className="w-3.5 h-3.5 text-[#4EF0D0] shrink-0" aria-hidden="true" />
              <span>
                <strong className="text-[#4EF0D0] font-mono">
                  {ID_STRINGS.technicianBook.recommendationLabel}
                </strong>{' '}
                {neutralRecommendation}
              </span>
            </div>
            <button
              type="button"
              onClick={() => updateSettings({ showNeutralRecommendation: false })}
              className="text-[10px] font-mono text-[#EAE4D3]/45 hover:text-[#EAE4D3]/80"
            >
              Sembunyikan
            </button>
          </div>
        )}

        {/* Filter Kategori + Tab Bar */}
        <div className="px-5 pt-2.5 pb-2 bg-[#161B2C] border-b border-[#EAE4D3]/10 space-y-2 shrink-0">
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
            {(
              [
                ['ALL', 'Semua Bab'],
                ['TARGET', 'Target & Tangga'],
                ['PEOPLE', 'Orang & Gang'],
                ['COLLECTION', 'Koleksi & Karya'],
                ['MODES', 'Rekor & Mode'],
              ] as [TechnicianBookCategory, string][]
            ).map(([cat, lbl]) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-2.5 py-0.5 rounded-full border transition-colors ${
                  categoryFilter === cat
                    ? 'bg-[#F5A623]/20 border-[#F5A623] text-[#F5A623] font-bold'
                    : 'bg-[#0F1423] border-[#EAE4D3]/15 text-[#EAE4D3]/65 hover:text-[#EAE4D3]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Bagian Buku Teknisi">
            {visibleTabs.map((t) => {
              const IconComp = t.icon;
              const isLocked =
                t.requiresFeature !== undefined &&
                !isFeatureUnlocked(t.requiresFeature, unlockState);
              const showDot =
                (t.id === 'TARGETS' && hasClaimableTarget) ||
                (t.id === 'LETTERS' && hasUnreadLetters);
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setTab(t.id)}
                  className={`min-h-[30px] px-2.5 py-1 rounded text-xs font-mono border inline-flex items-center gap-1.5 transition-colors ${
                    active
                      ? 'bg-[#4EF0D0] text-[#0F1423] border-[#4EF0D0] font-bold'
                      : isLocked
                        ? 'bg-[#0B0F1A] text-[#EAE4D3]/45 border-[#EAE4D3]/10 hover:border-[#EAE4D3]/25'
                        : 'bg-[#0F1423] text-[#EAE4D3]/80 border-[#EAE4D3]/20 hover:border-[#4EF0D0]/60'
                  }`}
                >
                  {isLocked ? (
                    <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                  ) : (
                    <IconComp className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                  )}
                  <span>{t.label}</span>
                  {showDot && (
                    <span
                      className="w-2 h-2 rounded-full bg-[#F5A623]"
                      title="Ada catatan baru"
                      aria-label="Baru"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Content Body */}
        {isCurrentTabLocked && activeTabMeta?.requiresFeature ? (
          <div className="flex-1 overflow-y-auto p-8 flex flex-col items-center justify-center text-center space-y-3">
            <Lock className="w-8 h-8 text-[#F5A623]/75" aria-hidden="true" />
            <h3 className="text-base font-bold text-[#F5A623]">
              Bab "{activeTabMeta.label}" Masih Menunggu Giliran
            </h3>
            <p className="text-xs text-[#EAE4D3]/80 max-w-md">
              {getFeatureLockHint(activeTabMeta.requiresFeature)}
            </p>
            <button
              type="button"
              onClick={() => updateSettings({ showAllFeatures: true })}
              className="px-3.5 py-1.5 rounded-lg bg-[#1A3B3A] border border-[#4EF0D0]/50 text-xs font-mono text-[#4EF0D0] hover:bg-[#1E5631]"
            >
              Tampilkan Semua Fitur Sekarang (Opsional)
            </button>
          </div>
        ) : tab === 'MEMORIES' ? (
          <AlbumModal isOpen={true} onClose={onClose} embedded searchQuery={searchQuery} />
        ) : tab === 'GANG_MAP' ? (
          <NeighborhoodMapModal isOpen={true} onClose={onClose} embedded />
        ) : tab === 'ACHIEVEMENTS' ? (
          <AchievementsStatsModal
            isOpen={true}
            onClose={onClose}
            embedded
            searchQuery={searchQuery}
          />
        ) : tab === 'OTHER_NIGHTS' ? (
          <OtherNightsModal
            isOpen={true}
            onClose={onClose}
            embedded
            searchQuery={searchQuery}
          />
        ) : (
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            {tab === 'TARGETS' && (
              <div className="space-y-5">
                {/* Tangga Teknisi */}
                <div className="rounded-xl border border-[#F5A623]/40 bg-[#161B2C] p-4 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-xs font-mono text-[#4EF0D0]">
                        TANGGA TEKNISI ({ladderInfo.current.rankIndex}/7)
                      </div>
                      <div className="text-base font-bold text-[#F5A623]">
                        {ladderInfo.current.title}
                      </div>
                      <p className="text-xs text-[#EAE4D3]/75">{ladderInfo.current.flavorText}</p>
                    </div>
                    <div className="text-right font-mono text-xs space-y-0.5">
                      <div className="text-[#4EF0D0] font-bold">{ladderPoints} Poin Tangga</div>
                      <div className="text-[#EAE4D3]/75">
                        Bonus Slot Teknik: +{ladderInfo.current.bonusTechniqueSlots}
                      </div>
                      <div className="text-[#EAE4D3]/60">
                        Total target selesai: {completedTargetsTotal}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-1">
                    <div className="h-2 rounded-full bg-[#080B14] border border-[#F5A623]/30 overflow-hidden">
                      <div
                        className="h-full bg-[#F5A623] transition-all"
                        style={{ width: `${Math.round(ladderInfo.progressRatio * 100)}%` }}
                      />
                    </div>
                    <div className="text-[11px] font-mono text-[#EAE4D3]/65 flex justify-between">
                      <span>{ladderInfo.current.title}</span>
                      <span>
                        {ladderInfo.next
                          ? `Menuju ${ladderInfo.next.title} (${ladderInfo.pointsToNext} poin lagi)`
                          : 'Gelar tertinggi tercapai — tetap nikmati ritmemu'}
                      </span>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-1.5 pt-1">
                    {LADDER_RANKS.map((rk) => {
                      const reached = ladderPoints >= rk.minPoints;
                      return (
                        <div
                          key={rk.id}
                          className={`rounded-lg border p-2 text-[10px] font-mono ${
                            reached
                              ? 'bg-[#1E5631]/55 border-[#4EF0D0]/60 text-[#EAE4D3]'
                              : 'bg-[#0F1423] border-[#EAE4D3]/10 text-[#EAE4D3]/45'
                          }`}
                        >
                          <div className="font-bold truncate">{rk.title}</div>
                          <div>{rk.minPoints} pts</div>
                          {rk.bonusTechniqueSlots > 0 && (
                            <div className="text-[#F5A623]">+{rk.bonusTechniqueSlots} Teknik</div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Target Aktif (maks 3, tanpa kedaluwarsa, tanpa penalti) */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-bold text-[#4EF0D0]">
                      Target Aktifmu ({activeTargets.length}/3)
                    </h3>
                    <span className="text-[11px] font-mono text-[#EAE4D3]/60">
                      Tanpa kedaluwarsa · Lepas kapan saja tanpa penalti
                    </span>
                  </div>
                  {activeTargets.length === 0 ? (
                    <p className="text-xs font-mono text-[#EAE4D3]/60 rounded-lg border border-[#EAE4D3]/15 bg-[#161B2C] p-3">
                      Belum ada target dipilih. Pilih hingga 3 target santai dari tawaran di bawah.
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      {activeTargets.map((item) => {
                        const prog = evaluateTargetProgress(item, metricValues);
                        return (
                          <div
                            key={item.id}
                            className={`rounded-xl border p-3.5 space-y-2 ${
                              prog.completed
                                ? 'bg-[#1E5631]/45 border-[#4EF0D0]'
                                : 'bg-[#161B2C] border-[#EAE4D3]/20'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div className="font-bold text-sm text-[#F5A623]">{item.label}</div>
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#0F1423] text-[#4EF0D0]">
                                ~{item.expiresAfterNights} malam
                              </span>
                            </div>
                            <p className="text-xs text-[#EAE4D3]/80">{item.description}</p>
                            <div className="space-y-1">
                              <div className="h-1.5 rounded-full bg-[#080B14] overflow-hidden">
                                <div
                                  className="h-full bg-[#4EF0D0]"
                                  style={{ width: `${Math.round(prog.ratio * 100)}%` }}
                                />
                              </div>
                              <div className="text-[11px] font-mono text-[#EAE4D3]/75 flex justify-between">
                                <span>
                                  Progres: {prog.current}/{item.targetCount}
                                </span>
                                <span>
                                  +{item.rewardXp} XP · +{item.rewardLadderPoints} Poin
                                </span>
                              </div>
                            </div>
                            <div className="flex gap-2 pt-1">
                              {prog.completed ? (
                                <button
                                  type="button"
                                  onClick={() => claimTargetReward(item.id)}
                                  className="flex-1 py-1.5 px-3 rounded bg-[#4EF0D0] text-[#0F1423] font-bold text-xs hover:brightness-110"
                                >
                                  Ambil Hadiah
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => dismissTarget(item.id)}
                                  className="px-2.5 py-1 rounded border border-[#EAE4D3]/25 text-[11px] font-mono text-[#EAE4D3]/75 hover:border-[#F5A623]"
                                >
                                  Ganti Target
                                </button>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* 6 Pilihan Tawaran */}
                <div className="space-y-2">
                  <h3 className="text-sm font-bold text-[#F5A623]">
                    Tawaran Papan Target (Pilih 3 dari 6)
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {offeredTargetIds
                      .map((id) => getTargetTemplateById(id))
                      .filter((tpl): tpl is NonNullable<typeof tpl> => Boolean(tpl))
                      .filter(
                        (tpl) =>
                          !qLower ||
                          `${tpl.label} ${tpl.description}`.toLowerCase().includes(qLower)
                      )
                      .map((tpl) => {
                        const alreadyActive = activeTargets.some((a) => a.id === tpl.id);
                        return (
                          <div
                            key={tpl.id}
                            className="rounded-xl border border-[#EAE4D3]/15 bg-[#161B2C] p-3.5 flex flex-col justify-between gap-2.5"
                          >
                            <div className="space-y-1">
                              <div className="flex items-start justify-between gap-2">
                                <span className="font-bold text-sm text-[#EAE4D3]">
                                  {tpl.label}
                                </span>
                                <span className="text-[10px] font-mono text-[#4EF0D0] shrink-0">
                                  {tpl.estimatedNights} malam
                                </span>
                              </div>
                              <p className="text-xs text-[#EAE4D3]/75">{tpl.description}</p>
                            </div>
                            <div className="flex items-center justify-between gap-2 pt-1 border-t border-[#EAE4D3]/10">
                              <span className="text-[11px] font-mono text-[#F5A623]">
                                +{tpl.rewardXp} XP · +{tpl.rewardLadderPoints} Pts
                              </span>
                              <button
                                type="button"
                                disabled={alreadyActive || activeTargets.length >= 3}
                                onClick={() => acceptTargetOffer(tpl.id)}
                                className="px-3 py-1 rounded bg-[#1A3B3A] border border-[#4EF0D0]/60 text-[#4EF0D0] text-xs font-mono hover:bg-[#1E5631] disabled:opacity-40"
                              >
                                {alreadyActive ? 'Aktif' : 'Pilih'}
                              </button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>
            )}

            {tab === 'RECORDS' && (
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
                    {SCENARIOS_CATALOG.reduce(
                      (sum, sc) => sum + (scenarioRecords[sc.id]?.stars ?? 0),
                      0
                    )}
                    /{SCENARIOS_CATALOG.length * 3}★
                  </span>
                </div>

                {/* Shift Mingguan MSW- & Rahasia Gang */}
                <div className="rounded-xl border border-[#4EF0D0]/30 bg-[#161B2C] p-3.5 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                    <span className="text-[#4EF0D0] font-bold inline-flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#F5A623]" />
                      Rahasia Gang ({easterEggsFound.length}/{EASTER_EGGS_CATALOG.length})
                    </span>
                    <span className="text-[#EAE4D3]/70">
                      Rekor Shift Mingguan: {weeklyHistory.length} pekan (terbaik{' '}
                      {weeklyHistory[0]?.score.toLocaleString('id-ID') ?? '—'})
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {EASTER_EGGS_CATALOG.filter((egg) =>
                      !qLower
                        ? true
                        : `${egg.title} ${egg.clueText} ${egg.discoveryText}`
                            .toLowerCase()
                            .includes(qLower)
                    ).map((egg) => {
                      const unlocked = easterEggsFound.includes(egg.id);
                      return (
                        <div
                          key={egg.id}
                          className={`rounded-lg border p-2.5 text-xs ${
                            unlocked
                              ? 'border-[#F5A623]/45 bg-[#0F1423]'
                              : 'border-[#EAE4D3]/15 bg-[#0F1423]/55 opacity-80'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`font-bold ${
                                unlocked ? 'text-[#F5A623]' : 'text-[#EAE4D3]/60'
                              }`}
                            >
                              {unlocked ? egg.title : '??? (Rahasia Tersembunyi)'}
                            </span>
                            <span className="text-[10px] font-mono text-[#4EF0D0]">
                              {egg.subject}
                            </span>
                          </div>
                          <p className="text-[11px] font-mono text-[#EAE4D3]/75 mt-1">
                            {unlocked ? egg.discoveryText : `Petunjuk: ${egg.clueText}`}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {Object.keys(personalRecords).length === 0 ? (
                  <p className="text-xs font-mono text-[#EAE4D3]/60 text-center py-6">
                    Belum ada rekaman rekor modul. Selesaikan perbaikan atau Latihan Seed Tetap untuk mencatat rekormu!
                  </p>
                ) : (
                  Object.entries(personalRecords)
                    .filter(([recKey]) => {
                      if (!qLower) return true;
                      const modType = recKey.split(':')[0] as MiniGameType;
                      return `${recKey} ${TECHNICIAN_TIPS[modType]?.title ?? ''}`
                        .toLowerCase()
                        .includes(qLower);
                    })
                    .map(([recKey, rec]) => {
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
                              {info?.title ?? modType} ·{' '}
                              <span className="text-[#F5A623]">{variant}</span>
                            </div>
                            <div className="text-xs font-mono text-[#EAE4D3]/80">
                              Terbaik: <strong>{rec.bestAccuracy}%</strong> · Waktu:{' '}
                              <strong>{(rec.bestDurationMs / 1000).toFixed(1)}d</strong> ·
                              Percobaan: {rec.attempts}×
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
            )}

            {tab === 'HEIRLOOMS' && (
              <div className="space-y-3">
                <div className="rounded-lg border border-[#F5A623]/35 bg-[#161B2C] p-3 text-xs font-mono flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[#F5A623] font-bold">
                    Etalase Pusaka: {etalaseHeirloomIds.length}/{HEIRLOOMS_CATALOG.length} Dipajang
                  </span>
                  <span className="text-[#4EF0D0]">
                    Bonus Fokus Pasif: +{computeHeirloomPassiveFocusBonus(heirlooms)}/10
                  </span>
                </div>
                {HEIRLOOMS_CATALOG.filter(
                  (sp) => !qLower || `${sp.name} ${sp.oldOwnerName}`.toLowerCase().includes(qLower)
                ).map((spec) => {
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
            )}

            {tab === 'COMMISSIONS' && (
              <div className="space-y-2.5">
                {commissionHistory.length === 0 ? (
                  <p className="text-xs font-mono text-[#EAE4D3]/60 text-center py-4">
                    Belum ada riwayat Pesanan Khusus selesai. Pesanan mulai datang dari Hari ke-5 ke atas.
                  </p>
                ) : (
                  commissionHistory
                    .filter(
                      (c) =>
                        !qLower || `${c.title} ${c.customerName}`.toLowerCase().includes(qLower)
                    )
                    .map((c) => (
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
            )}

            {tab === 'TAPES' && (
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
                      {tapesOwned
                        .filter((t) => !qLower || t.title.toLowerCase().includes(qLower))
                        .map((t) => (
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
            )}

            {tab === 'LETTERS' && (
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
                      Belum ada surat diterima di Kotak Surat ({LETTERS_CATALOG.length} tersedia untuk dikumpulkan).
                    </p>
                  ) : (
                    mailbox.items
                      .filter((it) => {
                        if (!qLower) return true;
                        const def = LETTERS_BY_ID[it.letterId];
                        return `${def?.subject ?? ''} ${def?.senderName ?? ''}`
                          .toLowerCase()
                          .includes(qLower);
                      })
                      .map((it) => {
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
            )}

            {tab === 'VENDORS' && (
              <div className="space-y-3">
                {FLEA_VENDORS.filter(
                  (v) => !qLower || `${v.name} ${v.role}`.toLowerCase().includes(qLower)
                ).map((vendor) => {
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
            )}

            {tab === 'EVENTS' && (
              <div className="space-y-2.5">
                {NIGHT_EVENTS.filter((ev) => {
                  if (!qLower) return true;
                  const seen = nightEventHistory.includes(ev.id);
                  return seen
                    ? `${ev.title} ${ev.description} ${ev.category}`.toLowerCase().includes(qLower)
                    : ev.category.toLowerCase().includes(qLower);
                }).map((ev) => {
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
            )}

            {tab === 'TIPS' && (
              <div className="space-y-3">
                <div className="rounded-lg border border-[#F5A623]/30 bg-[#161B2C] p-3 text-xs font-mono text-[#EAE4D3]/85">
                  <span className="text-[#F5A623] font-bold">Skin Alat Terbuka:</span>{' '}
                  {TOOL_SKIN_CATALOG.filter((sk) => toolSkins[sk.tool])
                    .map((sk) => sk.name)
                    .join(', ') || 'Belum ada (capai penguasaan bintang modul)'}
                </div>
                {Object.entries(TECHNICIAN_TIPS)
                  .filter(
                    ([modType, info]) =>
                      !qLower ||
                      `${modType} ${info.title} ${info.dryTip}`.toLowerCase().includes(qLower)
                  )
                  .map(([modType, info]) => {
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
            )}

            {tab === 'MAIN' && (
              <div className="space-y-3">
                {MAIN_CHARACTER_PROFILES.filter(
                  (p) => !qLower || `${p.name} ${p.role}`.toLowerCase().includes(qLower)
                ).map((profile) => {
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

                <div className="rounded-lg border border-[#4EF0D0]/30 bg-[#141D31] p-3.5 space-y-1.5 text-xs font-mono">
                  <div className="text-[#4EF0D0] font-bold">
                    ✨ Momen Bersama &amp; Adegan Silang
                  </div>
                  <div className="text-[#EAE4D3]/80">
                    Momen After-Hours Terbuka: {(momenBersama?.triggeredIds ?? []).length}/15 · Adegan Silang: {(crossScenesSeen ?? []).length}/6
                  </div>
                </div>

                {Object.keys(epilogCache ?? {}).length > 0 && (
                  <div className="rounded-xl border border-[#F5A623]/40 bg-[#161B2C] p-4 space-y-2">
                    <div className="text-xs font-mono font-bold text-[#F5A623]">
                      📖 Epilog Tersimpan (Satu Musim Kemudian)
                    </div>
                    {Object.entries(epilogCache).map(([endKey, lines]) => (
                      <div key={endKey} className="space-y-1 text-xs text-[#EAE4D3]/85 border-t border-[#EAE4D3]/10 pt-2">
                        <div className="font-mono text-[11px] text-[#4EF0D0]">{endKey}</div>
                        {lines.map((ln, idx) => (
                          <p key={idx} className="leading-relaxed">
                            {ln}
                          </p>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'LOYAL' &&
              GENERIC_CUSTOMERS.filter(
                (p) => !qLower || `${p.name} ${p.role}`.toLowerCase().includes(qLower)
              ).map((profile) => {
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
                    className={`rounded-lg border bg-[#161B2C] p-3.5 space-y-1.5 ${
                      profile.isWargaTetap ? 'border-[#4EF0D0]/35' : 'border-[#EAE4D3]/15'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <span className="font-bold text-sm text-[#F5A623]">{profile.name}</span>
                        <span className="text-xs text-[#EAE4D3]/65 ml-2">· {profile.role}</span>
                        {profile.isWargaTetap && (
                          <span className="ml-2 px-1.5 py-0.5 rounded bg-[#1E5631]/70 text-[#4EF0D0] text-[10px] font-mono">
                            Warga Tetap
                          </span>
                        )}
                      </div>
                      <span className="text-xs font-mono text-[#4EF0D0]">
                        Affinity {affinity}/10
                      </span>
                    </div>
                    {profile.wargaSummary && (
                      <div className="text-xs text-[#EAE4D3]/80">{profile.wargaSummary}</div>
                    )}
                    {profile.hobby && (
                      <div className="text-[11px] font-mono text-[#4EF0D0]/90">
                        Hobi: {profile.hobby}
                      </div>
                    )}
                    {profile.traitLabel && (
                      <div className="text-xs text-[#EAE4D3]/85">
                        <span className="font-mono text-[#F5A623]">Sifat {profile.traitLabel}:</span>{' '}
                        {profile.traitNote}
                      </div>
                    )}
                    <div className="text-[11px] font-mono text-[#EAE4D3]/65">
                      Hadiah Affinity 5:{' '}
                      {cState?.flags?.loyalty_gift_5 ? 'Sudah Diterima' : 'Terkunci'} · Mikro-Cerita:{' '}
                      {seenCount}/{customerStories.length}
                    </div>
                  </div>
                );
              })}
          </div>
        )}
      </div>
    </div>
  );
}
