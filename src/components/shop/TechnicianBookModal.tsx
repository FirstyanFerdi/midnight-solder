import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Bell,
  BookOpen,
  Camera,
  CheckCircle2,
  Compass,
  Disc3,
  Download,
  FileSearch,
  Heart,
  Image as ImageIcon,
  Lock,
  Mail,
  MapPin,
  Moon,
  Play,
  Search,
  Sparkles,
  Store,
  Swords,
  Target,
  Trash2,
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
import { DAY_EVENTS } from '../../data/dayEvents';
import { DAY_LOCATIONS } from '../../data/dayLocations';
import { EASTER_EGGS_CATALOG } from '../../data/easterEggs';
import { EXAM_CATALOG } from '../../data/exams';
import { FURNITURE_CATALOG } from '../../data/furniture';
import { HEIRLOOMS_CATALOG } from '../../data/heirlooms';
import { LETTERS_BY_ID, LETTERS_CATALOG } from '../../data/letters';
import { MEMORIES_BY_ID } from '../../data/memories';
import { NIGHT_EVENTS } from '../../data/nightEvents';
import { NIGHT_GUESTS_CATALOG } from '../../data/nightGuests';
import { MYSTERY_CASES_BY_ID, MYSTERY_CASES_CATALOG } from '../../data/cases';
import { EXHIBITION_RIBBON_META } from '../../data/exhibitionTaste';
import { FESTIVALS_BY_ID, FESTIVALS_CATALOG } from '../../data/festivals';
import {
  EUREKA_CATALOG,
  RESEARCH_BRANCH_META,
  RESEARCH_EXPERIMENTS,
  RESEARCH_NODES,
  RESEARCH_SCHEMAS,
} from '../../data/research';
import { SKY_EVENTS_CATALOG } from '../../data/skyEvents';
import { CLASS_STUDENTS } from '../../data/students';
import { SYNERGY_RULES } from '../../data/synergies';
import { SCENARIOS_CATALOG } from '../../data/scenarios';
import { TEGUH_EXAM_COMMENTS } from '../../data/teguhComments';
import { LADDER_RANKS } from '../../data/targets';
import { FLEA_STALL_META, FLEA_VENDORS } from '../../data/vendors';
import { getDetectiveRankTitle } from '../../engine/CaseEngine';
import { getFeatureLockHint, isFeatureUnlocked } from '../../engine/FeatureUnlockEngine';
import { computeHeirloomPassiveFocusBonus } from '../../engine/HeirloomEngine';
import { computeResearchLevel } from '../../engine/ResearchEngine';
import { evaluateLayoutSynergies, WORKSHOP_ROOMS } from '../../engine/LayoutEngine';
import { TECHNICIAN_TIPS, TOOL_SKIN_CATALOG } from '../../engine/MasteryEngine';
import { getNightGuestDisplayCopy } from '../../engine/NightGuestEngine';
import { loadPhotoBlob } from '../../engine/PhotoStorage';
import {
  PHOTO_ANGLE_LABELS,
  PHOTO_FILTERS,
  PHOTO_REQUESTS,
} from '../../engine/PhotoTagger';
import { RIVAL_PROFILE_META, RIVAL_SEASON_TITLE_LABELS } from '../../engine/RivalEngine';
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
  | 'OTHER_NIGHTS'
  | 'CASES'
  | 'RIVAL'
  | 'EXHIBITION'
  | 'PHOTOS'
  | 'SKY'
  | 'DAY_PHASE'
  | 'LAYOUT'
  | 'EXAMS'
  | 'NIGHT_GUESTS'
  | 'RESEARCH'
  | 'FESTIVALS'
  | 'NIGHT_CLASS';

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
  { id: 'EXHIBITION', label: 'Pameran', category: 'COLLECTION', requiresFeature: 'EXHIBITION', icon: Sparkles },
  { id: 'PHOTOS', label: 'Album Foto', category: 'COLLECTION', requiresFeature: 'PHOTO_MODE', icon: ImageIcon },
  { id: 'SKY', label: 'Pengamat Langit', category: 'COLLECTION', icon: Moon },
  { id: 'CASES', label: 'Berkas Gang', category: 'PEOPLE', requiresFeature: 'MYSTERY_CASES', icon: FileSearch },
  { id: 'DAY_PHASE', label: 'Siang', category: 'PEOPLE', requiresFeature: 'DAY_PHASE', icon: Compass },
  { id: 'NIGHT_GUESTS', label: 'Seberang', category: 'PEOPLE', requiresFeature: 'NIGHT_GUESTS', icon: Moon },
  { id: 'LETTERS', label: 'Surat', category: 'PEOPLE', requiresFeature: 'MAILBOX', icon: Mail },
  { id: 'EVENTS', label: 'Buku Gang', category: 'PEOPLE', requiresFeature: 'NIGHT_EVENTS', icon: Bell },
  { id: 'GANG_MAP', label: 'Peta Gang', category: 'PEOPLE', requiresFeature: 'NEIGHBORHOOD_MAP', icon: MapPin },
  { id: 'VENDORS', label: 'Pedagang', category: 'PEOPLE', requiresFeature: 'FLEA_MARKET', icon: Store },
  { id: 'LAYOUT', label: 'Denah', category: 'COLLECTION', requiresFeature: 'WORKSHOP_LAYOUT', icon: Store },
  { id: 'TIPS', label: 'Catatan Modul', category: 'MODES', icon: Wrench },
  { id: 'EXAMS', label: 'Sertifikasi', category: 'MODES', requiresFeature: 'CERTIFICATION_EXAM', icon: Award },
  { id: 'RESEARCH', label: 'Riset & Skema', category: 'COLLECTION', requiresFeature: 'RESEARCH_LAB', icon: Sparkles },
  { id: 'FESTIVALS', label: 'Festival & Tugu', category: 'PEOPLE', requiresFeature: 'GANG_FESTIVALS', icon: Award },
  { id: 'NIGHT_CLASS', label: 'Kelas Malam', category: 'PEOPLE', requiresFeature: 'NIGHT_CLASS', icon: Users },
  { id: 'RIVAL', label: 'Rivalitas', category: 'MODES', requiresFeature: 'RIVAL_MATCH', icon: Swords },
  { id: 'RECORDS', label: 'Rekor & Hantu', category: 'MODES', icon: Trophy },
  { id: 'ACHIEVEMENTS', label: 'Lencana & Stats', category: 'MODES', icon: Award },
  { id: 'OTHER_NIGHTS', label: 'Malam Lain', category: 'MODES', requiresFeature: 'OTHER_NIGHTS', icon: Compass },
];

export interface TechnicianBookModalProps {
  isOpen: boolean;
  initialTab?: TechnicianBookTab;
  onClose: () => void;
  onLaunchGhostChallenge?: (moduleType: MiniGameType, variant: string) => void;
  onOpenQuickJump?: () => void;
}

const DEFAULT_BOOK_CATEGORY_FOR_TAB = (tabId: TechnicianBookTab): Exclude<TechnicianBookCategory, 'ALL'> => {
  const found = BOOK_TABS.find((t) => t.id === tabId);
  return found?.category ?? 'TARGET';
};

export function TechnicianBookModal({
  isOpen,
  initialTab = 'MAIN',
  onClose,
  onLaunchGhostChallenge,
  onOpenQuickJump,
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
  const activeCases = useGameStore((s) => s.activeCases);
  const casesSolved = useGameStore((s) => s.casesSolved);
  const detectiveXp = useGameStore((s) => s.detectiveXp);
  const detectiveRank = useGameStore((s) => s.detectiveRank);
  const rivalState = useGameStore((s) => s.rivalState);
  const exhibitionState = useGameStore((s) => s.exhibitionState);
  const photoAlbum = useGameStore((s) => s.photoAlbum);
  const skyEventsSeen = useGameStore((s) => s.skyEventsSeen);
  const examState = useGameStore((s) => s.examState);
  const dayPhaseState = useGameStore((s) => s.dayPhase);
  const layout = useGameStore((s) => s.layout);
  const nightGuestState = useGameStore((s) => s.nightGuestState);
  const researchState = useGameStore((s) => s.researchState);
  const festivalState = useGameStore((s) => s.festivalState);
  const classState = useGameStore((s) => s.classState);

  const refreshTargetBoardOffers = useGameStore((s) => s.refreshTargetBoardOffers);
  const acceptTargetOffer = useGameStore((s) => s.acceptTargetOffer);
  const dismissTarget = useGameStore((s) => s.dismissTarget);
  const claimTargetReward = useGameStore((s) => s.claimTargetReward);
  const deleteSavedPhoto = useGameStore((s) => s.deleteSavedPhoto);
  const pushFeedback = useGameStore((s) => s.pushFeedback);
  const updateSettings = useGameStore((s) => s.updateSettings);

  const [tab, setTab] = useState<TechnicianBookTab>(initialTab);
  const [categoryFilter, setCategoryFilter] = useState<TechnicianBookCategory>(() =>
    DEFAULT_BOOK_CATEGORY_FOR_TAB(initialTab)
  );
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (isOpen) {
      setTab(initialTab);
      setCategoryFilter(DEFAULT_BOOK_CATEGORY_FOR_TAB(initialTab));
    }
  }, [initialTab, isOpen]);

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
  const qBookLower = searchQuery.trim().toLowerCase();
  const visibleTabs = BOOK_TABS.filter((t) =>
    qBookLower.length > 0
      ? t.label.toLowerCase().includes(qBookLower) || t.id.toLowerCase().includes(qBookLower)
      : categoryFilter === 'ALL' || t.category === categoryFilter
  );

  const selectBookCategory = (cat: TechnicianBookCategory) => {
    setCategoryFilter(cat);
    if (cat !== 'ALL') {
      const firstInCat = BOOK_TABS.find((t) => t.category === cat);
      if (firstInCat && !BOOK_TABS.some((t) => t.id === tab && t.category === cat)) {
        setTab(firstInCat.id);
      }
    }
  };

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
            <h2 className="ms-text-title font-bold text-[#F5A623] flex items-center gap-2 font-pixel-heading">
              <BookOpen className="w-5 h-5 text-[#4EF0D0]" aria-hidden="true" />
              <span>{ID_STRINGS.technicianBook.title}</span>
              <span className="ms-badge ms-tone-warning">
                {ladderInfo.current.title} · {ladderPoints} Poin
              </span>
            </h2>
            <p className="ms-text-caption text-[#EAE4D3]/80">
              {ID_STRINGS.technicianBook.subtitle}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {onOpenQuickJump && (
              <button
                type="button"
                onClick={onOpenQuickJump}
                className="ms-btn ms-btn-secondary ms-text-caption font-mono"
                title={ID_STRINGS.uiShell.quickJumpTrigger}
              >
                <Search className="w-4 h-4 ms-text-cyan" aria-hidden="true" />
                <span>Lompat Cepat</span>
                <kbd className="ms-kbd">Ctrl+K</kbd>
              </button>
            )}
            <div className="relative">
              <Search
                className="w-4 h-4 text-[#4EF0D0]/75 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={ID_STRINGS.technicianBook.searchPlaceholder}
                aria-label="Cari di Buku Teknisi"
                className="pl-9 pr-3 py-1.5 min-h-[36px] w-48 sm:w-56 rounded-lg bg-[#161B2C] border border-[#EAE4D3]/20 focus:border-[#4EF0D0] focus:outline-none ms-text-caption text-[#EAE4D3]"
              />
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Buku Teknisi"
              className="ms-btn ms-btn-ghost"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Rekomendasi Netral (opsional, tidak menekan) */}
        {settings.showNeutralRecommendation !== false && (
          <div className="px-5 py-2 bg-[#141C2E] border-b border-[#EAE4D3]/10 flex flex-wrap items-center justify-between gap-2 ms-text-caption shrink-0">
            <div className="flex items-center gap-2 text-[#EAE4D3]/90">
              <Sparkles className="w-4 h-4 text-[#4EF0D0] shrink-0" aria-hidden="true" />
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
              className="ms-btn ms-btn-ghost ms-text-caption font-mono"
            >
              Sembunyikan
            </button>
          </div>
        )}

        {/* Navigasi 2 Tingkat: Tingkat 1 Bab Induk -> Tingkat 2 Sub-Tab */}
        <div className="px-5 pt-2.5 pb-2 bg-[#161B2C] border-b border-[#EAE4D3]/10 space-y-2 shrink-0">
          <div className="flex flex-wrap items-center gap-1.5 ms-text-caption font-mono">
            {(
              [
                ['TARGET', 'Ringkas & Target'],
                ['PEOPLE', 'Warga & Gang'],
                ['COLLECTION', 'Koleksi & Karya'],
                ['MODES', 'Ujian, Mode & Rekor'],
                ['ALL', 'Semua Bab'],
              ] as [TechnicianBookCategory, string][]
            ).map(([cat, lbl]) => (
              <button
                key={cat}
                type="button"
                onClick={() => selectBookCategory(cat)}
                className={`ms-btn ms-text-caption font-mono ${
                  categoryFilter === cat ? 'ms-btn-primary' : 'ms-btn-ghost'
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
                (t.id === 'LETTERS' && hasUnreadLetters) ||
                (t.id === 'CASES' && activeCases.length > 0) ||
                (t.id === 'NIGHT_GUESTS' && nightGuestState.activeGuestCueActive) ||
                (t.id === 'RESEARCH' && researchState.notes >= 3 && researchState.unlockedNodeIds.length === 0) ||
                (t.id === 'FESTIVALS' && festivalState.activeFestivalId !== null) ||
                (t.id === 'NIGHT_CLASS' && classState.unlocked && classState.sessionsTodayDay < day);
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setTab(t.id);
                    const nextRec = [
                      `BOOK:${t.id}`,
                      ...(settings.recentDestinations ?? []).filter((d) => d !== `BOOK:${t.id}`),
                    ].slice(0, 3);
                    updateSettings({ recentDestinations: nextRec });
                  }}
                  className={`ms-btn ms-text-caption font-mono ${
                    active ? 'ms-tone-success' : isLocked ? 'ms-tone-disabled' : 'ms-btn-ghost'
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
                {/* Kartu Nama Teknisi Resmi Bengkel */}
                <div className="rounded-xl border-2 border-[#4EF0D0]/60 bg-gradient-to-r from-[#121C2E] to-[#1A293A] p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="text-[10px] font-mono uppercase tracking-[0.18em] text-[#4EF0D0]">
                      KARTU NAMA TEKNISI · MIDNIGHT SOLDER
                    </div>
                    <div className="text-base font-bold text-[#F5A623]">
                      Bengkel Gang Selatan · {ladderInfo.current.title}
                    </div>
                    <div className="text-xs font-mono text-[#EAE4D3]/80">
                      Gelar Ujian Pak Teguh:{' '}
                      <strong className="text-[#4EF0D0]">
                        {examState.highestTitle ?? 'Belum Bersertifikat'}
                      </strong>{' '}
                      · {examState.unlockedCertificates.length}/5 Piagam · Level {level}
                    </div>
                  </div>
                  <div className="text-right text-[11px] font-mono text-[#F5D67B]">
                    <div>Slot Teknik Bonus Ujian: +{examState.extraTechniqueSlotFromExam}</div>
                    <div>Hari Operasi: Ke-{day}</div>
                  </div>
                </div>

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

            {tab === 'CASES' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-[#F5A623]/40 bg-[#161B2C] p-4 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <div>
                    <div className="text-[#F5A623] font-bold">
                      Gelar Detektif: {getDetectiveRankTitle(detectiveRank)} (Peringkat {detectiveRank}/5)
                    </div>
                    <div className="text-[#EAE4D3]/70">
                      XP Detektif: {detectiveXp} · Aktif: {activeCases.length}/2
                    </div>
                  </div>
                  <div className="text-[#4EF0D0] font-bold">
                    Terselesaikan: {casesSolved.length}/{MYSTERY_CASES_CATALOG.length} Kasus
                  </div>
                </div>

                {activeCases.length > 0 && (
                  <div className="space-y-2">
                    <div className="text-xs font-mono uppercase tracking-wider text-[#4EF0D0]">
                      Berkas Sedang Diselidiki
                    </div>
                    {activeCases.map((ac) => {
                      const spec = MYSTERY_CASES_BY_ID[ac.caseId];
                      if (!spec) return null;
                      return (
                        <div
                          key={ac.caseId}
                          className="rounded-lg border border-[#4EF0D0]/45 bg-[#161B2C] p-3 text-xs space-y-1"
                        >
                          <div className="flex items-center justify-between font-bold text-[#F5A623]">
                            <span>{spec.title}</span>
                            <span className="font-mono text-[#4EF0D0]">
                              {ac.status === 'SOLVED_DEDUCTION' || ac.status === 'SOLVED_TRIAL'
                                ? 'Siap Diservis'
                                : `${ac.collectedEvidenceIds.length} Bukti`}
                            </span>
                          </div>
                          <p className="text-[#EAE4D3]/80">{spec.symptoms.join(' · ')}</p>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                  {MYSTERY_CASES_CATALOG.filter((c) => {
                    if (!qLower) return true;
                    const solved = casesSolved.some((s) => s.caseId === c.id);
                    return solved
                      ? `${c.title} ${c.closingStory}`.toLowerCase().includes(qLower)
                      : `tingkat ${c.tier}`.includes(qLower);
                  }).map((spec) => {
                    const solvedRec = casesSolved.find((s) => s.caseId === spec.id);
                    return (
                      <div
                        key={spec.id}
                        className={`rounded-lg border p-3 text-xs space-y-1 ${
                          solvedRec
                            ? 'border-[#F5A623]/40 bg-[#161B2C]'
                            : 'border-[#EAE4D3]/15 bg-[#0F1423]/70 opacity-80'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 font-mono">
                          <span className={solvedRec ? 'font-bold text-[#F5A623]' : 'text-[#EAE4D3]/60'}>
                            {solvedRec ? spec.title : '??? (Berkas Misteri)'}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded bg-[#0F1423] text-[#4EF0D0]">
                            {spec.isColdCase ? 'Kasus Dingin' : `Tingkat ${spec.tier}`} ·{' '}
                            {solvedRec ? `Selesai H-${solvedRec.daySolved}` : 'Belum Diungkap'}
                          </span>
                        </div>
                        <p className="text-[#EAE4D3]/80">
                          {solvedRec
                            ? spec.closingStory
                            : 'Terima tawaran kasus misteri dari warga saat malam hari untuk mengungkap deduksinya.'}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {tab === 'RIVAL' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-[#F5A623]/45 bg-[#161B2C] p-4 space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <div className="text-sm font-bold text-[#F5A623]">
                        Bengkel Seberang · Bang Jarot
                      </div>
                      <div className="text-xs font-mono text-[#4EF0D0]">
                        Gelar Musim Terbaik: {RIVAL_SEASON_TITLE_LABELS[rivalState.seasonTitle]}
                      </div>
                    </div>
                    <div className="text-right text-xs font-mono text-[#EAE4D3]/85">
                      <div>
                        Menang {rivalState.matchesWon} · Kalah {rivalState.matchesLost} ({rivalState.matchesPlayed} Lomba)
                      </div>
                      <div>
                        Musim Selesai: {rivalState.seasonCompletedCount} · Affinity {rivalState.affinity}
                      </div>
                    </div>
                  </div>
                  <p className="text-xs text-[#EAE4D3]/75">
                    Lomba Servis 3 ronde terbuka setiap Malam Minggu mulai Hari 7 (atau di titik Bengkel Jarot pada Peta Gang). Menang atau kalah tetap memberi hadiah hangat.
                  </p>
                </div>

                {rivalState.matchHistory.length === 0 ? (
                  <p className="text-xs font-mono text-[#EAE4D3]/60 text-center py-6">
                    Belum ada catatan pertandingan Lomba Servis melawan Bang Jarot.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {rivalState.matchHistory
                      .filter(
                        (m) =>
                          !qLower ||
                          `${RIVAL_PROFILE_META[m.rivalStyle].label} ${m.rewardLabel}`
                            .toLowerCase()
                            .includes(qLower)
                      )
                      .map((match) => (
                        <div
                          key={match.id}
                          className="rounded-lg border border-[#EAE4D3]/15 bg-[#161B2C] p-3.5 space-y-1 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
                            <span className="font-bold text-[#F5A623]">
                              Hari {match.day} · Gaya {RIVAL_PROFILE_META[match.rivalStyle].label}
                              {match.isSeasonMatch ? ' (Musim)' : ''}
                            </span>
                            <span
                              className={
                                match.overallWinner === 'PLAYER'
                                  ? 'text-[#4EF0D0] font-bold'
                                  : match.overallWinner === 'RIVAL'
                                    ? 'text-[#E05A47]'
                                    : 'text-[#EAE4D3]'
                              }
                            >
                              {match.overallWinner === 'PLAYER'
                                ? 'Menang'
                                : match.overallWinner === 'RIVAL'
                                  ? 'Kalah Terhormat'
                                  : 'Seri'}{' '}
                              ({match.playerWins}-{match.rivalWins})
                            </span>
                          </div>
                          <div className="text-[#EAE4D3]/80 font-mono">{match.rewardLabel}</div>
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'EXHIBITION' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-[#4EF0D0]/40 bg-[#161B2C] p-4 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-[#F5A623] font-bold">
                    Total Pameran Gang Digelar: {exhibitionState.exhibitionsHeld}×
                  </span>
                  <span className="text-[#4EF0D0]">
                    Pita Gang Terkumpul: {exhibitionState.ribbonsEarned.length}/4
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {Object.values(EXHIBITION_RIBBON_META).map((rib) => {
                    const earned = exhibitionState.ribbonsEarned.includes(rib.id);
                    return (
                      <div
                        key={rib.id}
                        className={`rounded-lg border p-3 text-xs space-y-1 ${
                          earned
                            ? 'border-[#F5A623]/45 bg-[#161B2C]'
                            : 'border-[#EAE4D3]/15 bg-[#0F1423]/65 opacity-75'
                        }`}
                      >
                        <div className="font-bold font-mono text-[#F5A623]">
                          {earned ? `🎀 ${rib.label}` : '??? (Pita Belum Diraih)'}
                        </div>
                        <p className="text-[#EAE4D3]/80">{rib.description}</p>
                      </div>
                    );
                  })}
                </div>

                {exhibitionState.history.length === 0 ? (
                  <p className="text-xs font-mono text-[#EAE4D3]/60 text-center py-6">
                    Belum ada arsip Pameran Gang. Buka Pameran Gang dari Persiapan Pagi untuk memajang karya pilihanmu.
                  </p>
                ) : (
                  <div className="space-y-2.5">
                    {exhibitionState.history
                      .filter(
                        (ex) =>
                          !qLower ||
                          `${ex.themeTitle} ${ex.ribbonLabel} ${ex.rewardLabel}`
                            .toLowerCase()
                            .includes(qLower)
                      )
                      .map((ex) => (
                        <div
                          key={ex.id}
                          className="rounded-lg border border-[#EAE4D3]/15 bg-[#161B2C] p-3.5 space-y-1.5 text-xs"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 font-mono">
                            <span className="font-bold text-[#F5A623]">
                              H-{ex.dayHeld} · {ex.themeTitle}
                            </span>
                            <span className="text-[#4EF0D0]">
                              Skor {ex.avgScore.toFixed(1)} · {ex.ribbonLabel}
                            </span>
                          </div>
                          <div className="text-[#EAE4D3]/80">
                            Tamu hadir: {ex.guestsNames.join(', ')} · {ex.itemsCount} karya
                          </div>
                          {ex.slotReviews[0] && (
                            <p className="italic text-[#EAE4D3]/75">
                              "{ex.slotReviews[0].comment}" — {ex.slotReviews[0].guestName}
                            </p>
                          )}
                        </div>
                      ))}
                  </div>
                )}
              </div>
            )}

            {tab === 'PHOTOS' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-[#4EF0D0]/40 bg-[#161B2C] p-4 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-[#F5A623] font-bold">
                    Album Polaroid Tersimpan: {photoAlbum.length} Foto
                  </span>
                  <span className="text-[#4EF0D0]">
                    Permintaan Foto Selesai: {exhibitionState.completedPhotoRequests.length}/
                    {PHOTO_REQUESTS.length}
                  </span>
                </div>

                {photoAlbum.length === 0 ? (
                  <p className="text-xs font-mono text-[#EAE4D3]/60 text-center py-6">
                    Album foto masih kosong. Gunakan tombol Mode Foto di Konter atau Meja Kerja untuk mengabadikan momen.
                  </p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                    {photoAlbum
                      .filter(
                        (p) =>
                          !qLower ||
                          `${p.caption} ${p.ariaDescription} ${p.tags.join(' ')}`
                            .toLowerCase()
                            .includes(qLower)
                      )
                      .map((photo) => {
                        const dataUrl = loadPhotoBlob(photo.id);
                        return (
                          <div
                            key={photo.id}
                            className="rounded-xl border border-[#EAE4D3]/20 bg-[#161B2C] p-3 flex flex-col gap-2 text-xs"
                          >
                            {dataUrl ? (
                              <img
                                src={dataUrl}
                                alt={photo.ariaDescription}
                                className="w-full h-36 object-cover rounded border border-[#EAE4D3]/15 bg-[#0F1423]"
                              />
                            ) : (
                              <div className="w-full h-36 rounded border border-[#EAE4D3]/15 bg-[#0F1423] flex items-center justify-center text-[11px] font-mono text-[#EAE4D3]/55 px-2 text-center">
                                {photo.ariaDescription}
                              </div>
                            )}
                            <div className="font-bold text-[#F5A623] truncate">
                              {photo.caption || PHOTO_ANGLE_LABELS[photo.angle]}
                            </div>
                            <div className="text-[11px] font-mono text-[#EAE4D3]/70">
                              H-{photo.createdDay} · {PHOTO_FILTERS.find((f) => f.id === photo.filter)?.label ?? photo.filter}
                              {photo.featuredInExhibition ? ' · ★ Pameran' : ''}
                            </div>
                            <div className="flex items-center justify-between gap-2 pt-1 mt-auto border-t border-[#EAE4D3]/10">
                              {dataUrl ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    const link = document.createElement('a');
                                    link.href = dataUrl;
                                    link.download = `midnight-solder-foto-${photo.id}.png`;
                                    link.click();
                                    pushFeedback('Foto diekspor sebagai PNG.', 'success');
                                  }}
                                  className="px-2 py-1 rounded bg-[#1A3B3A] text-[#4EF0D0] text-[11px] font-mono inline-flex items-center gap-1 hover:brightness-110"
                                >
                                  <Download className="w-3 h-3" />
                                  <span>PNG</span>
                                </button>
                              ) : (
                                <span className="text-[10px] font-mono text-[#EAE4D3]/45">
                                  Arsip metadata
                                </span>
                              )}
                              <button
                                type="button"
                                onClick={() => deleteSavedPhoto(photo.id)}
                                aria-label={`Hapus foto ${photo.caption || photo.id}`}
                                className="px-2 py-1 rounded bg-[#0F1423] border border-[#E05A47]/40 text-[#E05A47] text-[11px] font-mono inline-flex items-center gap-1 hover:bg-[#E05A47]/15"
                              >
                                <Trash2 className="w-3 h-3" />
                                <span>Hapus</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                )}

                <div className="rounded-xl border border-[#EAE4D3]/15 bg-[#161B2C] p-3.5 space-y-2">
                  <div className="text-xs font-mono font-bold text-[#4EF0D0]">
                    Daftar Permintaan Foto ({exhibitionState.completedPhotoRequests.length}/
                    {PHOTO_REQUESTS.length})
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {PHOTO_REQUESTS.filter(
                      (req) =>
                        !qLower ||
                        `${req.title} ${req.hint}`.toLowerCase().includes(qLower)
                    ).map((req) => {
                      const done = exhibitionState.completedPhotoRequests.includes(req.id);
                      return (
                        <div
                          key={req.id}
                          className={`rounded border p-2 text-[11px] ${
                            done
                              ? 'border-[#4EF0D0]/50 bg-[#1E5631]/30'
                              : 'border-[#EAE4D3]/10 bg-[#0F1423]'
                          }`}
                        >
                          <div className="flex items-center justify-between font-bold">
                            <span className={done ? 'text-[#4EF0D0]' : 'text-[#F5A623]'}>
                              {done ? '✓ ' : ''}
                              {req.title}
                            </span>
                            <span className="font-mono text-[#EAE4D3]/60">+{req.rewardXp} XP</span>
                          </div>
                          <div className="text-[#EAE4D3]/75">{req.hint}</div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {tab === 'SKY' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-[#4EF0D0]/40 bg-[#161B2C] p-4 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <span className="text-[#F5A623] font-bold">
                    Catatan Jendela Malam: {skyEventsSeen.length}/{SKY_EVENTS_CATALOG.length} Peristiwa Langit
                  </span>
                  <span className="text-[#EAE4D3]/75">
                    Muncul tenang tiap 12–20 malam tanpa memengaruhi alur cerita
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {SKY_EVENTS_CATALOG.filter((ev) => {
                    if (!qLower) return true;
                    const seen = skyEventsSeen.includes(ev.id);
                    return seen
                      ? `${ev.name} ${ev.subtitle} ${ev.observationText}`.toLowerCase().includes(qLower)
                      : ev.id.toLowerCase().includes(qLower);
                  }).map((ev) => {
                    const seen = skyEventsSeen.includes(ev.id);
                    return (
                      <div
                        key={ev.id}
                        className={`rounded-xl border p-3.5 space-y-1.5 text-xs ${
                          seen
                            ? 'border-[#4EF0D0]/45 bg-[#161B2C]'
                            : 'border-[#EAE4D3]/15 bg-[#0F1423]/70 opacity-80'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className={`font-bold ${seen ? 'text-[#F5A623]' : 'text-[#EAE4D3]/60'}`}>
                            {seen ? ev.name : '??? (Peristiwa Langit Malam)'}
                          </span>
                          <span
                            className="w-3 h-3 rounded-full shrink-0 border border-[#EAE4D3]/30"
                            style={{ backgroundColor: seen ? ev.accentHex : '#1E2538' }}
                            aria-hidden="true"
                          />
                        </div>
                        <p className="text-[#EAE4D3]/80">
                          {seen
                            ? ev.observationText
                            : 'Lihat ke kaca jendela konter pada malam-malam tenang untuk menyaksikan fenomena langit ini.'}
                        </p>
                        {seen && (
                          <div className="text-[11px] font-mono text-[#4EF0D0]/90 pt-1 border-t border-[#EAE4D3]/10">
                            Baut: {ev.bautReaction}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {tab === 'DAY_PHASE' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-[#F5A623]/40 bg-[#161B2C] p-4 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <div>
                    <div className="text-[#F5A623] font-bold">
                      Keliling Gang · Fase Siang Hari
                    </div>
                    <div className="text-[#EAE4D3]/75">
                      Slot hari ini: {dayPhaseState.slotsUsed}/{dayPhaseState.slotsMax} · Cuaca: {dayPhaseState.weather} · Antar Titip: {dayPhaseState.deliveriesTotal} · Bantu Tetangga: {dayPhaseState.neighborHelpsTotal}
                    </div>
                  </div>
                  <div className="text-[#4EF0D0] font-bold">
                    Simpul Dikunjungi: {dayPhaseState.visitedLocationIds.length}/{DAY_LOCATIONS.length} · Kejadian: {dayPhaseState.dayEventsSeenHistory.length}/{DAY_EVENTS.length}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {DAY_LOCATIONS.filter(
                    (loc) =>
                      !qLower ||
                      `${loc.name} ${loc.subtitle} ${loc.description}`.toLowerCase().includes(qLower)
                  ).map((loc) => {
                    const visited = dayPhaseState.visitedLocationIds.includes(loc.id);
                    const locEventsSeen = DAY_EVENTS.filter(
                      (ev) => ev.locationId === loc.id && dayPhaseState.dayEventsSeenHistory.includes(ev.id)
                    ).length;
                    const locEventsTotal = DAY_EVENTS.filter((ev) => ev.locationId === loc.id).length;
                    return (
                      <div
                        key={loc.id}
                        className={`rounded-lg border p-3.5 space-y-1.5 ${
                          visited
                            ? 'bg-[#161B2C] border-[#4EF0D0]/45'
                            : 'bg-[#0F1423] border-[#EAE4D3]/15 opacity-80'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-sm text-[#F5A623]">{loc.name}</span>
                          <span className="text-[11px] font-mono text-[#4EF0D0]">
                            {visited ? 'Pernah Mampir' : 'Belum Dikunjungi'}
                          </span>
                        </div>
                        <div className="text-[11px] font-mono text-[#EAE4D3]/60">{loc.subtitle}</div>
                        <p className="text-xs text-[#EAE4D3]/85 leading-relaxed">{loc.description}</p>
                        <div className="text-[11px] font-mono text-[#EAE4D3]/70 pt-1 border-t border-[#EAE4D3]/10">
                          Aktivitas: {loc.activities.join(', ')} · Kejadian {locEventsSeen}/{locEventsTotal}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {tab === 'LAYOUT' && (() => {
              const activeSynergies = evaluateLayoutSynergies(layout.placements);
              return (
                <div className="space-y-4">
                  <div className="rounded-xl border border-[#F5A623]/40 bg-[#161B2C] p-4 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                    <div>
                      <div className="text-[#F5A623] font-bold">
                        Denah &amp; Tata Ruang Bengkel
                      </div>
                      <div className="text-[#EAE4D3]/75">
                        Furnitur Dimiliki: {layout.ownedFurnitureIds.length}/{FURNITURE_CATALOG.length} · Terpasang: {layout.placements.length} · Impor MSROOM-: {layout.shareImportCount}
                      </div>
                    </div>
                    <div className="text-[#4EF0D0] font-bold">
                      Zona Terbuka: {layout.unlockedRooms.length}/4 · Sinergi Aktif: {activeSynergies.activeSynergies.length}/14
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                    {Object.values(WORKSHOP_ROOMS).map((room) => {
                      const unlocked = layout.unlockedRooms.includes(room.id);
                      const countInRoom = layout.placements.filter((p) => p.roomId === room.id).length;
                      return (
                        <div
                          key={room.id}
                          className={`rounded-lg border p-2.5 text-xs font-mono ${
                            unlocked
                              ? 'bg-[#161B2C] border-[#4EF0D0]/45'
                              : 'bg-[#0F1423] border-[#EAE4D3]/15 opacity-60'
                          }`}
                        >
                          <div className="font-bold text-[#F5A623]">{room.name}</div>
                          <div className="text-[11px] text-[#EAE4D3]/75">
                            {room.width}×{room.height} · {unlocked ? `${countInRoom} item` : 'Terkunci'}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  <div className="space-y-2">
                    <div className="text-xs font-mono uppercase tracking-wider text-[#4EF0D0]">
                      Katalog 14 Sinergi Adjacency ({layout.activeSynergyIdsSeen.length}/14 ditemukan)
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {SYNERGY_RULES.filter(
                        (syn) =>
                          !qLower ||
                          `${syn.name} ${syn.description} ${syn.effectLabel}`.toLowerCase().includes(qLower)
                      ).map((syn) => {
                        const isLive = activeSynergies.activeSynergies.some((a) => a.ruleId === syn.id);
                        const everSeen = layout.activeSynergyIdsSeen.includes(syn.id);
                        return (
                          <div
                            key={syn.id}
                            className={`rounded-lg border p-3 text-xs space-y-1 ${
                              isLive
                                ? 'bg-[#14292E] border-[#4EF0D0]/70'
                                : everSeen
                                  ? 'bg-[#161B2C] border-[#F5A623]/40'
                                  : 'bg-[#0F1423] border-[#EAE4D3]/15 opacity-75'
                            }`}
                          >
                            <div className="flex items-center justify-between gap-2 font-mono">
                              <span className="font-bold text-[#F5A623]">{syn.name}</span>
                              <span className="text-[10px] text-[#4EF0D0]">
                                {isLive ? 'AKTIF' : everSeen ? 'TERCATAT' : 'BELUM'}
                              </span>
                            </div>
                            <p className="text-[#EAE4D3]/80">{syn.description}</p>
                            <div className="text-[11px] font-mono text-[#4EF0D0]">{syn.effectLabel}</div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              );
            })()}

            {tab === 'EXAMS' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-[#F5A623]/45 bg-[#161B2C] p-4 flex flex-wrap items-center justify-between gap-3 text-xs font-mono">
                  <div>
                    <div className="text-[#F5A623] font-bold">
                      Dewan Sertifikasi · Pak Haji Teguh
                    </div>
                    <div className="text-[#EAE4D3]/75">
                      Gelar Tertinggi: {examState.highestTitle ?? 'Belum Bersertifikat'} · Kedekatan Pak Teguh: {examState.teguhAffinity} · Komentar Tercatat: {examState.teguhCommentsSeen.length}/{TEGUH_EXAM_COMMENTS.length}
                    </div>
                  </div>
                  <div className="text-[#4EF0D0] font-bold">
                    Piagam Resmi: {examState.unlockedCertificates.length}/{EXAM_CATALOG.length} · Slot Teknik Ekstra: +{examState.extraTechniqueSlotFromExam}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {EXAM_CATALOG.filter(
                    (ex) =>
                      !qLower ||
                      `${ex.name} ${ex.grantedTitle}`.toLowerCase().includes(qLower)
                  ).map((ex) => {
                    const rec = examState.records[ex.id];
                    const passed = Boolean(rec && rec.passedDay !== null);
                    return (
                      <div
                        key={ex.id}
                        className={`rounded-lg border p-3.5 space-y-1.5 ${
                          passed
                            ? 'bg-[#161B2C] border-[#4EF0D0]/55'
                            : 'bg-[#0F1423] border-[#EAE4D3]/15'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-sm text-[#F5A623]">{ex.name}</span>
                          <span className="text-xs font-mono text-[#4EF0D0]">
                            Gelar: {ex.grantedTitle}
                          </span>
                        </div>
                        <div className="text-xs font-mono text-[#EAE4D3]/80">
                          {rec
                            ? `Skor Terbaik: ${rec.bestScore}/100 (${rec.bestGrade}) · Percobaan: ${rec.attempts}×${rec.passedDay ? ` · Lulus Hari ${rec.passedDay}` : ''}`
                            : `Belum dicoba (Minimal Level ${ex.unlockLevel})`}
                        </div>
                        <div className="text-[11px] font-mono text-[#EAE4D3]/65">
                          Modul uji: {ex.modules.map((m) => m.moduleType).join(' + ')}
                          {ex.includesMiniCase ? ' + Kasus Mini' : ''}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {tab === 'NIGHT_GUESTS' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-[#89DCEB]/45 bg-[#161B2C] p-4 flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                  <div>
                    <div className="text-[#89DCEB] font-bold">
                      {settings.noSupernatural
                        ? 'Buku Tamu 02:00 (Mode Realistis Aktif)'
                        : 'Buku Tamu Seberang · Kunjungan Pukul 02:00'}
                    </div>
                    <div className="text-[#EAE4D3]/75">
                      Total Layanan 02:00: {nightGuestState.guestsServedTotal} · Mutator Tanpa Assist: {nightGuestState.twistsCompletedCount}
                    </div>
                  </div>
                  <div className="text-[#F5A623] font-bold">
                    Tokoh: {nightGuestState.guestsMetIds.length}/{NIGHT_GUESTS_CATALOG.length} · Arsip Seberang: {nightGuestState.arsipSeberangUnlocked.length}/26
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {NIGHT_GUESTS_CATALOG.map((guest) => {
                    const copy = getNightGuestDisplayCopy(guest, Boolean(settings.noSupernatural));
                    const stage = nightGuestState.guestArcStages[guest.id] ?? 0;
                    const met = nightGuestState.guestsMetIds.includes(guest.id) || stage > 0;
                    if (
                      qLower &&
                      !`${copy.name} ${copy.role} ${copy.mutatorName}`.toLowerCase().includes(qLower)
                    ) {
                      return null;
                    }
                    return (
                      <div
                        key={guest.id}
                        className={`rounded-lg border p-3.5 space-y-1.5 ${
                          met
                            ? 'bg-[#161B2C] border-[#89DCEB]/50'
                            : 'bg-[#0F1423] border-[#EAE4D3]/15 opacity-75'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-bold text-sm text-[#89DCEB]">
                            {met ? copy.name : 'Tamu Larut Belum Terkenal'}
                          </span>
                          <span className="text-[11px] font-mono text-[#F5A623]">
                            Babak {stage}/2
                          </span>
                        </div>
                        <div className="text-[11px] font-mono text-[#EAE4D3]/65">
                          {met ? copy.role : 'Tunggu lewat pukul 02:00 saat suasana toko Hangat (50+).'}
                        </div>
                        {met && (
                          <p className="text-xs text-[#EAE4D3]/85 leading-relaxed">
                            {stage >= 2 ? copy.act2Text : copy.act1Text}
                          </p>
                        )}
                        <div className="flex flex-wrap gap-1 pt-1 border-t border-[#EAE4D3]/10">
                          {guest.rewardMemoryIds.map((mId) => {
                            const unlocked =
                              nightGuestState.arsipSeberangUnlocked.includes(mId) ||
                              memoriesUnlocked.includes(mId);
                            const mem = MEMORIES_BY_ID[mId];
                            return (
                              <span
                                key={mId}
                                className={`px-1.5 py-0.5 rounded text-[10px] font-mono border ${
                                  unlocked
                                    ? 'bg-[#1A3B3A] border-[#4EF0D0]/50 text-[#4EF0D0]'
                                    : 'bg-[#080B14] border-[#EAE4D3]/15 text-[#EAE4D3]/45'
                                }`}
                              >
                                {unlocked && mem ? mem.title : 'Arsip Terkunci'}
                              </span>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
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

            {tab === 'RESEARCH' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-[#4EF0D0]/40 bg-[#161B2C] p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-[#F5A623]">
                      Laboratorium Riset &amp; Arsip Eureka · Lv.{computeResearchLevel(researchState.unlockedNodeIds)}
                    </div>
                    <p className="text-xs text-[#EAE4D3]/80">
                      Catatan Lapangan: {researchState.notes} · Jam Riset: {researchState.researchHours} ·{' '}
                      Simpul Terbuka: {researchState.unlockedNodeIds.length}/{RESEARCH_NODES.length} ·{' '}
                      Skema: {researchState.unlockedSchemaIds.length}/{RESEARCH_SCHEMAS.length} ·{' '}
                      Eureka: {researchState.eurekaUnlockedIds.length}/{EUREKA_CATALOG.length} ·{' '}
                      Eksperimen: {researchState.experimentsCompleted.length}/{RESEARCH_EXPERIMENTS.length}
                    </p>
                  </div>
                  <span className="ms-badge ms-tone-info">
                    Bu Laras Babak {researchState.larasArcStage}/3
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {RESEARCH_BRANCH_META.map((b) => {
                    const branchNodes = RESEARCH_NODES.filter((n) => n.branchId === b.id);
                    const unlockedInBranch = branchNodes.filter((n) =>
                      researchState.unlockedNodeIds.includes(n.id)
                    );
                    if (
                      qLower &&
                      !`${b.name} ${b.subtitle}`.toLowerCase().includes(qLower) &&
                      !unlockedInBranch.some((n) => n.name.toLowerCase().includes(qLower))
                    ) {
                      return null;
                    }
                    return (
                      <div
                        key={b.id}
                        className="rounded-lg border border-[#EAE4D3]/15 bg-[#161B2C] p-3.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="font-bold text-[#4EF0D0]">
                            {b.icon} {b.name}
                          </span>
                          <span className="text-[#F5A623]">
                            {unlockedInBranch.length}/{branchNodes.length} simpul
                          </span>
                        </div>
                        <p className="text-xs text-[#EAE4D3]/75">{b.subtitle}</p>
                        {unlockedInBranch.length > 0 && (
                          <div className="flex flex-wrap gap-1 pt-1">
                            {unlockedInBranch.slice(0, 4).map((n) => (
                              <span
                                key={n.id}
                                className="px-1.5 py-0.5 rounded bg-[#0F1423] ms-text-caption font-mono text-[#EAE4D3]/85"
                              >
                                {n.name}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-mono uppercase tracking-wider text-[#F5A623]">
                    Skema Rangkaian SVG Terbuka ({researchState.unlockedSchemaIds.length}/{RESEARCH_SCHEMAS.length})
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {RESEARCH_SCHEMAS.filter(
                      (sc) =>
                        !qLower || `${sc.title} ${sc.deviceFamily} ${sc.code}`.toLowerCase().includes(qLower)
                    ).map((sc) => {
                      const unlocked = researchState.unlockedSchemaIds.includes(sc.id);
                      return (
                        <div
                          key={sc.id}
                          className="rounded-lg border border-[#EAE4D3]/15 bg-[#161B2C] p-3 space-y-1"
                        >
                          <div className="flex items-center justify-between text-xs font-mono">
                            <span className={unlocked ? 'font-bold text-[#EAE4D3]' : 'text-[#EAE4D3]/50'}>
                              {unlocked ? `${sc.code} · ${sc.title}` : `${sc.code} · ??? (Terkunci)`}
                            </span>
                            <span className={unlocked ? 'text-[#4EF0D0]' : 'text-[#EAE4D3]/45'}>
                              {unlocked ? 'Terbuka' : 'Belum Dibuka'}
                            </span>
                          </div>
                          <p className="text-xs text-[#EAE4D3]/75">
                            {unlocked ? sc.summary : `Dibuka lewat simpul riset cabang ${sc.branchId}.`}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {tab === 'FESTIVALS' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-[#F5A623]/40 bg-[#161B2C] p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-[#F5A623]">
                      Festival Gang &amp; Tugu Lampu Gang (Tahap {festivalState.landmarkStage}/6)
                    </div>
                    <p className="text-xs text-[#EAE4D3]/80">
                      Festival diselenggarakan: {festivalState.festivalsHeldCount}× · Selesai unik:{' '}
                      {festivalState.completedFestivalIds.length}/{FESTIVALS_CATALOG.length} ·{' '}
                      {festivalState.activeFestivalId
                        ? `Aktif sekarang: ${FESTIVALS_BY_ID[festivalState.activeFestivalId]?.name ?? festivalState.activeFestivalId}`
                        : `Berikutnya dijadwalkan Hari ${festivalState.scheduledNextDay}`}
                    </p>
                  </div>
                  <span className="ms-badge ms-tone-warning">
                    Gotong Royong {festivalState.communityBoardProgress}/{festivalState.communityBoardTarget}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {FESTIVALS_CATALOG.filter(
                    (f) => !qLower || `${f.name} ${f.tagline} ${f.description}`.toLowerCase().includes(qLower)
                  ).map((f) => {
                    const done = festivalState.completedFestivalIds.includes(f.id);
                    const isActive = festivalState.activeFestivalId === f.id;
                    return (
                      <div
                        key={f.id}
                        className="rounded-lg border border-[#EAE4D3]/15 bg-[#161B2C] p-3.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="font-bold text-[#F5A623]">{f.name}</span>
                          <span className={isActive ? 'text-[#4EF0D0] font-bold' : done ? 'text-[#4EF0D0]' : 'text-[#EAE4D3]/55'}>
                            {isActive ? 'Aktif' : done ? 'Pernah Digelar' : 'Menunggu Giliran'}
                          </span>
                        </div>
                        <p className="text-xs text-[#EAE4D3]/80 italic">{f.tagline}</p>
                        <p className="ms-text-caption text-[#EAE4D3]/70">
                          {f.landmarkStageLabel} · Tema selaras: {f.suggestedThemeId}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {tab === 'NIGHT_CLASS' && (
              <div className="space-y-4">
                <div className="rounded-xl border border-[#4EF0D0]/40 bg-[#161B2C] p-4 flex flex-wrap items-center justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-sm font-bold text-[#4EF0D0]">
                      Kelas Malam Warga &amp; Asisten Dimas
                    </div>
                    <p className="text-xs text-[#EAE4D3]/80">
                      Total Sesi Mengajar: {classState.sessionsHeldTotal} · Warga Terampil:{' '}
                      {classState.skilledCitizensCount}/4 · Proyek Karya:{' '}
                      {classState.studentProjectsCompleted.length}/4 · Simulasi Ujian Lolos:{' '}
                      {classState.examSimulationsPassed}/4
                    </p>
                  </div>
                  <span className="ms-badge ms-tone-success">
                    Dimas Asisten Peringkat {classState.dimasAssistantRank}/3
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {CLASS_STUDENTS.filter(
                    (st) =>
                      !qLower ||
                      `${st.name} ${st.role} ${st.project.title}`.toLowerCase().includes(qLower)
                  ).map((st) => {
                    const entry = classState.students[st.id];
                    return (
                      <div
                        key={st.id}
                        className="rounded-lg border border-[#EAE4D3]/15 bg-[#161B2C] p-3.5 space-y-1.5"
                      >
                        <div className="flex items-center justify-between text-xs font-mono">
                          <span className="font-bold text-[#EAE4D3]">{st.name}</span>
                          <span className={entry.graduatedSkilledCitizen ? 'text-[#4EF0D0] font-bold' : 'text-[#F5A623]'}>
                            {entry.graduatedSkilledCitizen ? st.skilledTitle : `Babak ${entry.arcStage}/3`}
                          </span>
                        </div>
                        <p className="text-xs text-[#EAE4D3]/75">{st.role}</p>
                        <p className="ms-text-caption font-mono text-[#EAE4D3]/80">
                          Poin Belajar: {entry.skillPoints} · Sesi: {entry.sessionsCount} · Proyek:{' '}
                          {entry.projectCompletedId ? `${st.project.title} ✓` : 'Dalam bimbingan'}
                        </p>
                      </div>
                    );
                  })}
                </div>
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
