import { Suspense, lazy, useState } from 'react';
import { Award, ClipboardList, CloudLightning, Coffee, Compass, Layers, Newspaper, Power, Recycle } from 'lucide-react';
import { DAY_PHASE_BALANCE } from '../../data/balance';
import { BrewMiniGameDef } from '../minigames/BrewGame';
import { MiniGameShell } from '../minigames/core/MiniGameShell';
import { BREW_RECIPES } from '../../engine/games/BrewEngine';
import { BrewVariantId } from '../../types/game';
import { COMPONENT_CATALOG } from '../../data/components';
import { NIGHT_CARDS_BY_ID } from '../../data/nightCards';
import { getWorkshopStyleById } from '../../data/workshopStyles';
import { drawNightCardOffers } from '../../engine/CardEngine';
import { getUnseenUnlockedFeatures, isFeatureUnlocked } from '../../engine/FeatureUnlockEngine';
import {
  buildMarketSparklinePoints,
  evaluateMarketPriceTrend,
  MARKET_TREND_KEYS,
} from '../../engine/MarketTrendEngine';
import { pickEligibleMomenOrCrossScene } from '../../engine/MomenEngine';
import { getWeatherForecastText } from '../../engine/WeatherEngine';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { Tab } from '../../ui/kit';
import { JunkBinModal } from './JunkBinModal';
import { SupplierCatalog } from './SupplierCatalog';

const SpecializationModal = lazy(() =>
  import('./SpecializationModal').then((m) => ({ default: m.SpecializationModal }))
);
const PracticeRoomModal = lazy(() =>
  import('./PracticeRoomModal').then((m) => ({ default: m.PracticeRoomModal }))
);
const FleaMarketModal = lazy(() =>
  import('./FleaMarketModal').then((m) => ({ default: m.FleaMarketModal }))
);
const CraftBenchModal = lazy(() =>
  import('../workbench/CraftBenchModal').then((m) => ({ default: m.CraftBenchModal }))
);
const InternModal = lazy(() =>
  import('./InternModal').then((m) => ({ default: m.InternModal }))
);
const SeasonModal = lazy(() =>
  import('./SeasonModal').then((m) => ({ default: m.SeasonModal }))
);
const TechnicianStyleModal = lazy(() =>
  import('./TechnicianStyleModal').then((m) => ({ default: m.TechnicianStyleModal }))
);
const MailboxModal = lazy(() =>
  import('./MailboxModal').then((m) => ({ default: m.MailboxModal }))
);
const HeirloomStationModal = lazy(() =>
  import('../workbench/HeirloomStationModal').then((m) => ({
    default: m.HeirloomStationModal,
  }))
);
const OtherNightsModal = lazy(() =>
  import('./OtherNightsModal').then((m) => ({
    default: m.OtherNightsModal,
  }))
);
const RivalMatchModal = lazy(() =>
  import('./RivalMatchModal').then((m) => ({
    default: m.RivalMatchModal,
  }))
);
const PhotoModeModal = lazy(() =>
  import('../common/PhotoModeModal').then((m) => ({
    default: m.PhotoModeModal,
  }))
);
const ExhibitionModal = lazy(() =>
  import('./ExhibitionModal').then((m) => ({
    default: m.ExhibitionModal,
  }))
);
const LayoutEditorModal = lazy(() =>
  import('./LayoutEditorModal').then((m) => ({
    default: m.LayoutEditorModal,
  }))
);
const ExamModal = lazy(() =>
  import('./ExamModal').then((m) => ({
    default: m.ExamModal,
  }))
);
const ResearchBoardModal = lazy(() =>
  import('../workbench/ResearchBoardModal').then((m) => ({
    default: m.ResearchBoardModal,
  }))
);
const FestivalModal = lazy(() =>
  import('./FestivalModal').then((m) => ({
    default: m.FestivalModal,
  }))
);
const NightClassModal = lazy(() =>
  import('./NightClassModal').then((m) => ({
    default: m.NightClassModal,
  }))
);

export function MorningPrepModal() {
  const day = useGameStore((s) => s.day);
  const weather = useGameStore((s) => s.weather);
  const isWeekendRush = useGameStore((s) => s.isWeekendRush);
  const marketRumor = useGameStore((s) => s.marketRumor);
  const priceHistory = useGameStore((s) => s.priceHistory);
  const workshopStyle = useGameStore((s) => s.workshopStyle);
  const junkBinCount = useGameStore((s) => s.junkBinItems.length);
  const ownedJunkCount = useGameStore((s) => s.ownedJunkItems.length);
  const activeOrders = useGameStore((s) => s.activeOrders);
  const level = useGameStore((s) => s.level);
  const skillPoints = useGameStore((s) => s.skillPoints);
  const ngPlusCount = useGameStore((s) => s.ngPlusCount);
  const settings = useGameStore((s) => s.settings);
  const featureUnlocksSeen = useGameStore((s) => s.featureUnlocksSeen);
  const markFeaturesSeen = useGameStore((s) => s.markFeaturesSeen);
  const customers = useGameStore((s) => s.customers);
  const storyFlags = useGameStore((s) => s.storyFlags);
  const momenBersama = useGameStore((s) => s.momenBersama);
  const crossScenesSeen = useGameStore((s) => s.crossScenesSeen);
  const triggerEligibleMomenOrCrossScene = useGameStore(
    (s) => s.triggerEligibleMomenOrCrossScene
  );
  const internState = useGameStore((s) => s.internState);
  const seasonsProgress = useGameStore((s) => s.seasonsProgress);
  const endlessMode = useGameStore((s) => s.endlessMode);
  const dailyShiftState = useGameStore((s) => s.dailyShiftState);
  const seed = useGameStore((s) => s.seed);
  const activeNightCardId = useGameStore((s) => s.activeNightCardId);
  const lastMorningCardOfferIds = useGameStore((s) => s.lastMorningCardOfferIds);
  const unreadMailCount = useGameStore((s) => s.mailbox.unreadIds.length);
  const totalMailCount = useGameStore((s) => s.mailbox.items.length);
  const activeHeirloomCount = useGameStore((s) => s.activeHeirloomIds.length);
  const vaultHeirloomCount = useGameStore((s) => s.heirloomVaultIds.length);
  const selectNightCard = useGameStore((s) => s.selectNightCard);
  const openShopNightShift = useGameStore((s) => s.openShopNightShift);

  const [junkOpen, setJunkOpen] = useState(false);
  const [prepTab, setPrepTab] = useState<'KORAN' | 'PASAR' | 'BENGKEL'>('KORAN');
  const updateSettings = useGameStore((s) => s.updateSettings);
  const pushRecentDest = (id: string, label: string, opener: () => void) => {
    const cur = settings.recentDestinations ?? [];
    const next = [
      `${id}|${label}`,
      ...cur.filter((item) => !item.startsWith(`${id}|`)),
    ].slice(0, 3);
    updateSettings({ recentDestinations: next });
    opener();
  };
  const [fleaMarketOpen, setFleaMarketOpen] = useState(false);
  const [specOpen, setSpecOpen] = useState(false);
  const [practiceOpen, setPracticeOpen] = useState(false);
  const [craftOpen, setCraftOpen] = useState(false);
  const [internOpen, setInternOpen] = useState(false);
  const [seasonOpen, setSeasonOpen] = useState(false);
  const [styleOpen, setStyleOpen] = useState(false);
  const [mailboxOpen, setMailboxOpen] = useState(false);
  const [heirloomOpen, setHeirloomOpen] = useState(false);
  const [otherNightsOpen, setOtherNightsOpen] = useState(false);
  const [rivalOpen, setRivalOpen] = useState(false);
  const [photoOpen, setPhotoOpen] = useState(false);
  const [exhibitionOpen, setExhibitionOpen] = useState(false);
  const [layoutOpen, setLayoutOpen] = useState(false);
  const [examOpen, setExamOpen] = useState(false);
  const [researchOpen, setResearchOpen] = useState(false);
  const [festivalOpen, setFestivalOpen] = useState(false);
  const [classOpen, setClassOpen] = useState(false);
  const classSkilledCount = useGameStore((s) => s.classState.skilledCitizensCount);
  const festivalState = useGameStore((s) => s.festivalState);
  const researchNotes = useGameStore((s) => s.researchState.notes);
  const researchUnlockedCount = useGameStore((s) => s.researchState.unlockedNodeIds.length);
  const [brewOpenVariant, setBrewOpenVariant] = useState<BrewVariantId | null>(null);
  const layout = useGameStore((s) => s.layout);
  const examState = useGameStore((s) => s.examState);
  const rivalState = useGameStore((s) => s.rivalState);
  const exhibitionHeld = useGameStore((s) => s.exhibitionState.exhibitionsHeld);
  const photoCount = useGameStore((s) => s.photoAlbum.length);
  const brewState = useGameStore((s) => s.brewState);
  const completeBrewSession = useGameStore((s) => s.completeBrewSession);
  const dayPhase = useGameStore((s) => s.dayPhase);
  const reenterDayPhaseFromMorningPrep = useGameStore(
    (s) => s.reenterDayPhaseFromMorningPrep
  );

  const noteIndex = Math.min(day - 1, ID_STRINGS.prep.bulletinNotes.length - 1);
  const bulletinText = ID_STRINGS.prep.bulletinNotes[noteIndex] ?? ID_STRINGS.prep.bulletinNotes[0];
  const weatherForecast = getWeatherForecastText(weather, isWeekendRush, day);

  const showNightCards = endlessMode || Boolean(dailyShiftState?.active);
  const unlockCheckState = {
    day,
    level,
    endlessMode,
    ngPlusCount,
    settings,
    featureUnlocksSeen,
  };
  const showFlea = isFeatureUnlocked('FLEA_MARKET', unlockCheckState);
  const showSpec = isFeatureUnlocked('SPECIALIZATION', unlockCheckState);
  const showCraft = isFeatureUnlocked('CRAFT_BENCH', unlockCheckState);
  const showHeirloom = isFeatureUnlocked('HEIRLOOMS', unlockCheckState);
  const showIntern = isFeatureUnlocked('INTERN', unlockCheckState);
  const showSeasons = isFeatureUnlocked('SEASONS', unlockCheckState);
  const showStyle = isFeatureUnlocked('TECHNICIAN_STYLE', unlockCheckState);
  const showMail = isFeatureUnlocked('MAILBOX', unlockCheckState);
  const showOtherNights = isFeatureUnlocked('OTHER_NIGHTS', unlockCheckState);
  const showRival =
    settings.rivalryEnabled !== false && isFeatureUnlocked('RIVAL_MATCH', unlockCheckState);
  const showPhotoMode = isFeatureUnlocked('PHOTO_MODE', unlockCheckState);
  const showExhibition = isFeatureUnlocked('EXHIBITION', unlockCheckState);
  const showLayout = isFeatureUnlocked('WORKSHOP_LAYOUT', unlockCheckState);
  const showExam = isFeatureUnlocked('CERTIFICATION_EXAM', unlockCheckState);
  const showResearchLab = isFeatureUnlocked('RESEARCH_LAB', unlockCheckState);
  const showFestivals = isFeatureUnlocked('GANG_FESTIVALS', unlockCheckState);
  const showNightClass = isFeatureUnlocked('NIGHT_CLASS', unlockCheckState);
  const unseenFeatures = getUnseenUnlockedFeatures(unlockCheckState);
  const eligibleMomenOffer = pickEligibleMomenOrCrossScene({
    day,
    customers,
    storyFlags,
    momenBersama,
    crossScenesSeen,
  });
  const offeredCards =
    lastMorningCardOfferIds.length > 0
      ? lastMorningCardOfferIds
          .map((id) => NIGHT_CARDS_BY_ID[id])
          .filter((c): c is NonNullable<typeof c> => Boolean(c))
      : drawNightCardOffers(seed, day, 3);

  const carryOverOrders = activeOrders.filter(
    (o) => o.isCarryOver && (o.status === 'IN_PROGRESS' || o.status === 'READY')
  );

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-[#0F1423] px-4 sm:px-6 lg:px-8 py-4 flex flex-col gap-4">
      {/* Header Meja Pagi + Tujuan Terakhir + 1 Tombol Primer Tunggal */}
      <div className="w-full max-w-6xl mx-auto ms-panel flex flex-wrap items-center justify-between gap-3 shrink-0">
        <div className="space-y-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="ms-text-subtitle font-pixel-heading font-bold ms-text-cyan">
              Meja Pagi · {ID_STRINGS.prep.heading}
            </h1>
            {isWeekendRush && (
              <span className="ms-badge ms-tone-warning">MALAM MINGGU</span>
            )}
          </div>
          {(settings.recentDestinations ?? []).length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5 ms-text-caption font-mono">
              <span className="ms-text-secondary">Terakhir dibuka:</span>
              {(settings.recentDestinations ?? [])
                .filter((raw) => raw.includes('|'))
                .slice(0, 3)
                .map((raw) => {
                  const [id, lbl] = raw.split('|');
                  const openById = () => {
                    if (id === 'FLEA') setFleaMarketOpen(true);
                    else if (id === 'SPEC') setSpecOpen(true);
                    else if (id === 'CRAFT') setCraftOpen(true);
                    else if (id === 'HEIRLOOM') setHeirloomOpen(true);
                    else if (id === 'LAYOUT') setLayoutOpen(true);
                    else if (id === 'MAIL') setMailboxOpen(true);
                    else if (id === 'RESEARCH') setResearchOpen(true);
                    else if (id === 'FESTIVAL') setFestivalOpen(true);
                    else if (id === 'NIGHT_CLASS') setClassOpen(true);
                  };
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={openById}
                      className="ms-btn ms-btn-ghost ms-text-caption font-mono"
                    >
                      {lbl}
                    </button>
                  );
                })}
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {day >= DAY_PHASE_BALANCE.unlockDay &&
            settings.showDaytime !== false &&
            !dailyShiftState?.active &&
            dayPhase.slotsUsed < dayPhase.slotsMax && (
              <button
                type="button"
                onClick={reenterDayPhaseFromMorningPrep}
                className="ms-btn ms-btn-secondary ms-text-caption font-mono"
              >
                <Compass className="w-4 h-4" aria-hidden="true" />
                <span>Keliling Siang ({dayPhase.slotsMax - dayPhase.slotsUsed} slot)</span>
              </button>
            )}

          <button
            type="button"
            onClick={openShopNightShift}
            className="ms-btn ms-btn-primary ms-text-body shadow-lg"
            title={ID_STRINGS.prep.openShopHint}
          >
            <Power className="w-4 h-4" aria-hidden="true" />
            <span>{ID_STRINGS.prep.openShopButton}</span>
          </button>
        </div>
      </div>

      {/* Navigasi Tab Meja Pagi (maks 3 area jelas) */}
      <div className="w-full max-w-6xl mx-auto shrink-0">
        <Tab
          ariaLabel="Bagian Meja Pagi"
          activeId={prepTab}
          onSelect={setPrepTab}
          items={[
            { id: 'KORAN', label: '1. Koran, Cuaca & Kartu Malam' },
            { id: 'PASAR', label: '2. Stok Supplier & Pasar Loak' },
            { id: 'BENGKEL', label: '3. Proyek, Spesialisasi & Bengkel', hasDot: unreadMailCount > 0 },
          ]}
        />
      </div>

      <div className="w-full max-w-6xl mx-auto space-y-4 pb-4">
        {prepTab === 'KORAN' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
            <div className="rounded-xl border border-[#F5A623]/40 bg-[#161B2C] p-4 space-y-3">
              <div className="rounded-lg bg-[#F5D67B] text-[#1D1B16] p-3.5 shadow border-l-4 border-[#B88218] space-y-2">
                <div className="font-bold ms-text-caption flex items-center justify-between gap-1.5 uppercase tracking-wide">
                  <span className="inline-flex items-center gap-1.5">
                    <Newspaper className="w-4 h-4" />
                    {ID_STRINGS.prep.bulletinTitle}
                  </span>
                </div>
                <p className="ms-text-caption leading-snug">{bulletinText}</p>
                <div className="border-t border-[#1D1B16]/20 pt-1.5 ms-text-caption font-semibold flex items-start gap-1.5">
                  <CloudLightning className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{weatherForecast}</span>
                </div>
                <div className="border-t border-[#1D1B16]/20 pt-1.5 ms-text-caption font-semibold">
                  {marketRumor}
                </div>
                <div className="border-t border-[#1D1B16]/20 pt-2 space-y-1.5">
                  <div className="ms-text-caption font-mono uppercase tracking-wider font-bold text-[#1D1B16]/80">
                    Tren Pasar 7 Hari
                  </div>
                  <div className="grid grid-cols-2 gap-1.5">
                    {MARKET_TREND_KEYS.map((key) => {
                      const comp = COMPONENT_CATALOG[key];
                      const analysis = evaluateMarketPriceTrend(
                        priceHistory?.[key],
                        comp?.name ?? key
                      );
                      const pts = buildMarketSparklinePoints(analysis.series, 58, 16);
                      const strokeColor =
                        analysis.direction === 'DOWN'
                          ? '#15803D'
                          : analysis.direction === 'UP'
                            ? '#B91C1C'
                            : '#475569';
                      return (
                        <div
                          key={key}
                          title={analysis.tipText}
                          className="rounded bg-[#1D1B16]/10 px-2 py-1 flex items-center justify-between gap-1.5"
                        >
                          <div className="min-w-0">
                            <div className="ms-text-caption font-bold truncate">
                              {comp?.name ?? key}
                            </div>
                            <div className="ms-text-caption font-mono" style={{ color: strokeColor }}>
                              {analysis.direction === 'DOWN'
                                ? '↓'
                                : analysis.direction === 'UP'
                                  ? '↑'
                                  : '•'}{' '}
                              {analysis.latestPct}%
                            </div>
                          </div>
                          <svg
                            width="58"
                            height="16"
                            viewBox="0 0 58 16"
                            aria-hidden="true"
                            className="shrink-0"
                          >
                            <polyline
                              fill="none"
                              stroke={strokeColor}
                              strokeWidth="1.6"
                              points={pts}
                            />
                          </svg>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {eligibleMomenOffer && (
                <div className="rounded-lg border border-[#F5A623]/60 bg-[#251E14] p-3 flex items-center justify-between gap-2">
                  <div>
                    <div className="font-mono font-bold text-[#F5A623] ms-text-caption">
                      ☕ {eligibleMomenOffer.kind === 'CROSS_SCENE' ? 'Adegan Silang' : 'Momen Bersama'}
                    </div>
                    <div className="text-[#EAE4D3]/90 ms-text-caption">{eligibleMomenOffer.title}</div>
                  </div>
                  <button
                    type="button"
                    onClick={triggerEligibleMomenOrCrossScene}
                    className="ms-btn ms-btn-primary ms-text-caption shrink-0"
                  >
                    Temui
                  </button>
                </div>
              )}

              {unseenFeatures.length > 0 && (
                <div className="rounded-lg border border-[#4EF0D0]/45 bg-[#12262E] p-3 space-y-1.5 ms-text-caption">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono font-bold text-[#4EF0D0]">
                      ✨ Fitur Baru Terbuka ({unseenFeatures.length})
                    </span>
                    <button
                      type="button"
                      onClick={() => markFeaturesSeen(unseenFeatures.map((f) => f.id))}
                      className="ms-btn ms-btn-ghost ms-text-caption font-mono"
                    >
                      Mengerti
                    </button>
                  </div>
                  <ul className="space-y-1 ms-text-caption text-[#EAE4D3]/90">
                    {unseenFeatures.slice(0, 3).map((uf) => (
                      <li key={uf.id}>
                        <strong className="text-[#F5A623]">{uf.title}:</strong> {uf.introHint}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            <div className="space-y-4">
              {showNightCards && offeredCards.length > 0 && (
                <div className="ms-panel space-y-2">
                  <div className="ms-text-body font-mono text-[#F5A623] flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5">
                      <Layers className="w-4 h-4" aria-hidden="true" />
                      <span>Kartu Malam (Opsional)</span>
                    </span>
                    {activeNightCardId && (
                      <span className="ms-badge ms-tone-info">1 Aktif</span>
                    )}
                  </div>
                  <div className="space-y-2">
                    {offeredCards.map((card) => {
                      const isPicked = activeNightCardId === card.id;
                      return (
                        <button
                          key={card.id}
                          type="button"
                          onClick={() => selectNightCard(card.id)}
                          className={`w-full text-left p-3 rounded-lg border ms-text-caption transition-colors ${
                            isPicked
                              ? 'bg-[#1E5631]/70 border-[#4EF0D0] text-[#EAE4D3]'
                              : 'bg-[#0F1423] border-[#EAE4D3]/15 hover:border-[#F5A623]'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2 font-bold ms-text-body">
                            <span className="text-[#EAE4D3]">{card.name}</span>
                            {isPicked && <span className="ms-badge ms-tone-success">DIPILIH</span>}
                          </div>
                          <div className="ms-text-caption text-[#4EF0D0] mt-0.5 leading-snug">
                            + {card.upsideText}
                          </div>
                          <div className="ms-text-caption text-[#F5A623] leading-snug">
                            - {card.downsideText}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              <div className="ms-panel space-y-2">
                <div className="ms-text-body font-mono text-[#EAE4D3] flex items-center gap-1.5">
                  <ClipboardList className="w-4 h-4 text-[#F5A623]" />
                  <span>{ID_STRINGS.prep.carryOverTitle}</span>
                </div>
                {carryOverOrders.length === 0 ? (
                  <p className="ms-text-caption text-[#EAE4D3]/70">{ID_STRINGS.prep.carryOverEmpty}</p>
                ) : (
                  <ul className="space-y-1.5 ms-text-caption font-mono">
                    {carryOverOrders.map((o) => (
                      <li
                        key={o.orderId}
                        className="px-3 py-2 rounded bg-[#1A3B3A]/70 border border-[#EAE4D3]/15 flex justify-between"
                      >
                        <span className="truncate">{o.deviceName}</span>
                        <span className={o.status === 'READY' ? 'text-[#4EF0D0]' : 'text-[#F5A623]'}>
                          {o.status === 'READY' ? 'SIAP' : 'BELUM'}
                        </span>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          </div>
        )}

        {prepTab === 'PASAR' && (
          <div className="space-y-4">
            <div className="ms-panel flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="ms-text-subtitle font-bold ms-text-amber">Pasar Loak &amp; Keranjang Rongsokan</h3>
                <p className="ms-text-caption ms-text-secondary">
                  {junkBinCount} rongsokan di pasar · {ownedJunkCount} di keranjang bengkel
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {showFlea && (
                  <button
                    type="button"
                    onClick={() => pushRecentDest('FLEA', 'Pasar Loak', () => setFleaMarketOpen(true))}
                    className="ms-btn ms-btn-secondary ms-text-body"
                  >
                    <Recycle className="w-4 h-4" aria-hidden="true" />
                    <span>Masuk 4 Lapak Pasar Loak</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setJunkOpen(true)}
                  className="ms-btn ms-btn-ghost ms-text-body"
                >
                  <span>Beli Cepat Junk Bin</span>
                </button>
              </div>
            </div>

            <SupplierCatalog />
          </div>
        )}

        {prepTab === 'BENGKEL' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {showSpec && (
                <button
                  type="button"
                  onClick={() => pushRecentDest('SPEC', 'Spesialisasi', () => setSpecOpen(true))}
                  className="ms-btn ms-btn-secondary justify-between w-full ms-text-body"
                >
                  <span className="inline-flex items-center gap-2 text-[#F5A623]">
                    <Award className="w-4 h-4 shrink-0" />
                    <span>Spesialisasi</span>
                  </span>
                  <span className="font-mono ms-text-caption text-[#4EF0D0]">
                    Lv.{level}
                    {skillPoints > 0 ? ` · +${skillPoints}` : ''}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setPracticeOpen(true)}
                className="ms-btn ms-btn-ghost justify-between w-full ms-text-body"
              >
                <span className="text-[#4EF0D0] font-bold">🔧 Latihan</span>
                <span className="ms-text-caption text-[#EAE4D3]/80">Gratis</span>
              </button>

              {showCraft && (
                <button
                  type="button"
                  onClick={() => pushRecentDest('CRAFT', 'Bangku Proyek', () => setCraftOpen(true))}
                  className="ms-btn ms-btn-ghost justify-between w-full ms-text-body"
                >
                  <span className="text-[#F5A623] font-bold">🛠️ Bangku Proyek</span>
                  <span className="ms-text-caption text-[#EAE4D3]/80">Rakitan</span>
                </button>
              )}

              {showHeirloom && (
                <button
                  type="button"
                  onClick={() => pushRecentDest('HEIRLOOM', 'Pusaka', () => setHeirloomOpen(true))}
                  className="ms-btn ms-btn-ghost justify-between w-full ms-text-body"
                >
                  <span className="text-[#4EF0D0] font-bold">🏺 Pusaka</span>
                  <span className="ms-text-caption text-[#F5A623]">
                    {activeHeirloomCount > 0
                      ? `${activeHeirloomCount} Aktif`
                      : vaultHeirloomCount > 0
                        ? `${vaultHeirloomCount} Gudang`
                        : 'Etalase'}
                  </span>
                </button>
              )}

              {showResearchLab && (
                <button
                  type="button"
                  onClick={() =>
                    pushRecentDest('RESEARCH', 'Lab Riset', () => setResearchOpen(true))
                  }
                  className="ms-btn ms-btn-ghost justify-between w-full ms-text-body"
                >
                  <span className="ms-text-cyan font-bold">🔬 Lab &amp; Papan Riset</span>
                  <span className="ms-text-caption ms-text-amber">
                    {researchUnlockedCount}/45 · {researchNotes}C
                  </span>
                </button>
              )}

              {showLayout && (
                <button
                  type="button"
                  onClick={() => pushRecentDest('LAYOUT', 'Mode Tata', () => setLayoutOpen(true))}
                  className="ms-btn ms-btn-ghost justify-between w-full ms-text-body"
                >
                  <span className="text-[#4EF0D0] font-bold truncate">📐 Mode Tata Bengkel</span>
                  <span className="ms-text-caption text-[#F5A623]">
                    {layout.placements.length} item · {layout.unlockedRooms.length} ruang
                  </span>
                </button>
              )}

              {showExam && (
                <button
                  type="button"
                  onClick={() => setExamOpen(true)}
                  className="ms-btn ms-btn-ghost justify-between w-full ms-text-body"
                >
                  <span className="text-[#F5A623] font-bold truncate">📜 Ujian Sertifikasi</span>
                  <span className="ms-text-caption text-[#4EF0D0]">
                    {examState.highestTitle ?? `${examState.unlockedCertificates.length}/5`}
                  </span>
                </button>
              )}

              {showStyle && (
                <button
                  type="button"
                  onClick={() => setStyleOpen(true)}
                  className="ms-btn ms-btn-ghost justify-between w-full ms-text-body"
                >
                  <span className="text-[#EAE4D3] font-bold truncate">🧥 Gaya &amp; Alat</span>
                  <span className="ms-text-caption text-[#4EF0D0] shrink-0">
                    {getWorkshopStyleById(workshopStyle)?.name ?? 'Standar'}
                  </span>
                </button>
              )}

              {showIntern && (
                <button
                  type="button"
                  onClick={() => setInternOpen(true)}
                  className="ms-btn ms-btn-ghost justify-between w-full ms-text-body"
                >
                  <span className="text-[#4EF0D0] font-bold">🧰 Magang Sore</span>
                  <span className="ms-text-caption text-[#F5A623]">
                    {internState.recruited
                      ? internState.dismissed
                        ? 'Istirahat'
                        : `Rank ${internState.rank}`
                      : 'Lv.4'}
                  </span>
                </button>
              )}

              {showNightClass && (
                <button
                  type="button"
                  onClick={() =>
                    pushRecentDest('NIGHT_CLASS', 'Kelas Malam', () => setClassOpen(true))
                  }
                  className="ms-btn ms-btn-ghost justify-between w-full ms-text-body"
                >
                  <span className="ms-text-cyan font-bold">🎓 Kelas Malam</span>
                  <span className="ms-text-caption ms-text-amber">
                    {classSkilledCount}/4 Lulus
                  </span>
                </button>
              )}

              {showSeasons && (
                <button
                  type="button"
                  onClick={() => setSeasonOpen(true)}
                  className="ms-btn ms-btn-ghost justify-between w-full ms-text-body"
                >
                  <span className="text-[#F5A623] font-bold">🏮 Musim Gang</span>
                  <span className="ms-text-caption text-[#4EF0D0]">
                    {seasonsProgress.activeSeasonId
                      ? `Malam ${seasonsProgress.seasonDay}/7`
                      : `${seasonsProgress.completedSeasons.length}/3`}
                  </span>
                </button>
              )}

              {showFestivals && (
                <button
                  type="button"
                  onClick={() =>
                    pushRecentDest('FESTIVAL', 'Festival Gang', () => setFestivalOpen(true))
                  }
                  className="ms-btn ms-btn-ghost justify-between w-full ms-text-body"
                >
                  <span className="ms-text-amber font-bold">🎊 Festival Gang</span>
                  <span className="ms-text-caption ms-text-cyan">
                    {festivalState.activeFestivalId
                      ? `${festivalState.communityBoardProgress}%`
                      : `Tugu ${festivalState.landmarkStage}/6`}
                  </span>
                </button>
              )}

              {showMail && (
                <button
                  type="button"
                  onClick={() => pushRecentDest('MAIL', 'Kotak Surat', () => setMailboxOpen(true))}
                  className="ms-btn ms-btn-ghost justify-between w-full ms-text-body"
                >
                  <span className="text-[#4EF0D0] font-bold">✉️ Kotak Surat</span>
                  <span className="ms-text-caption text-[#F5A623]">
                    {unreadMailCount > 0 ? `${unreadMailCount} baru` : totalMailCount}
                  </span>
                </button>
              )}

              {showRival && (
                <button
                  type="button"
                  onClick={() => setRivalOpen(true)}
                  className="ms-btn ms-btn-ghost justify-between w-full ms-text-body"
                >
                  <span className="text-[#4EF0D0] font-bold">⚔️ Bang Jarot</span>
                  <span className="ms-text-caption text-[#F5A623]">
                    {rivalState.seasonActive
                      ? `Musim ${rivalState.seasonMatchesPlayed}/5`
                      : `${rivalState.matchesWon}M-${rivalState.matchesLost}K`}
                  </span>
                </button>
              )}

              {showPhotoMode && (
                <button
                  type="button"
                  onClick={() => setPhotoOpen(true)}
                  className="ms-btn ms-btn-ghost justify-between w-full ms-text-body"
                >
                  <span className="text-[#F5A623] font-bold">📷 Mode Foto</span>
                  <span className="ms-text-caption text-[#4EF0D0]">{photoCount}</span>
                </button>
              )}

              {showExhibition && (
                <button
                  type="button"
                  onClick={() => setExhibitionOpen(true)}
                  className="ms-btn ms-btn-ghost justify-between w-full ms-text-body"
                >
                  <span className="text-[#4EF0D0] font-bold">🏅 Pameran Gang</span>
                  <span className="ms-text-caption text-[#F5A623]">{exhibitionHeld}×</span>
                </button>
              )}

              {showOtherNights && (
                <button
                  type="button"
                  onClick={() => setOtherNightsOpen(true)}
                  className="ms-btn ms-btn-ghost justify-between w-full ms-text-body"
                >
                  <span className="text-[#F5A623] font-bold">🌙 Malam Lain</span>
                  <span className="ms-text-caption text-[#4EF0D0]">Skenario</span>
                </button>
              )}
            </div>

            {/* Ritual Seduh (BREW) sore hari */}
            <div className="ms-panel space-y-2">
              <div className="flex items-center justify-between ms-text-body font-mono">
                <span className="text-[#F5A623] font-bold inline-flex items-center gap-1.5">
                  <Coffee className="w-4 h-4" aria-hidden="true" />
                  <span>Ritual Seduh Bengkel</span>
                </span>
                <span className="ms-text-caption text-[#4EF0D0]">
                  {brewState.activeBuff
                    ? `Buff ${brewState.activeBuff.grade} Aktif (+${brewState.activeBuff.ambienceBonus} Suasana)`
                    : 'Opsional 1×/Malam'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {(['KOPI_TUBRUK', 'TEH_TUBRUK', 'WEDANG_JAHE'] as BrewVariantId[]).map((vid) => {
                  const unlocked = brewState.recipesUnlocked.includes(vid);
                  const rec = BREW_RECIPES[vid];
                  return (
                    <button
                      key={vid}
                      type="button"
                      disabled={!unlocked}
                      title={unlocked ? rec.subtitle : rec.unlockHint}
                      onClick={() => setBrewOpenVariant(vid)}
                      className={`ms-btn ms-text-caption font-mono ${
                        unlocked ? 'ms-btn-secondary' : 'ms-btn-ghost'
                      }`}
                    >
                      {unlocked ? rec.name : 'Terkunci'}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      <JunkBinModal isOpen={junkOpen} mode="SHOP" onClose={() => setJunkOpen(false)} />
      {fleaMarketOpen && (
        <Suspense fallback={null}>
          <FleaMarketModal
            isOpen={fleaMarketOpen}
            onClose={() => setFleaMarketOpen(false)}
            onSwitchQuickBuy={() => {
              setFleaMarketOpen(false);
              setJunkOpen(true);
            }}
          />
        </Suspense>
      )}
      {specOpen && (
        <Suspense fallback={null}>
          <SpecializationModal isOpen={specOpen} onClose={() => setSpecOpen(false)} />
        </Suspense>
      )}
      {practiceOpen && (
        <Suspense fallback={null}>
          <PracticeRoomModal isOpen={practiceOpen} onClose={() => setPracticeOpen(false)} />
        </Suspense>
      )}
      {craftOpen && (
        <Suspense fallback={null}>
          <CraftBenchModal isOpen={craftOpen} onClose={() => setCraftOpen(false)} />
        </Suspense>
      )}
      {internOpen && (
        <Suspense fallback={null}>
          <InternModal isOpen={internOpen} onClose={() => setInternOpen(false)} />
        </Suspense>
      )}
      {seasonOpen && (
        <Suspense fallback={null}>
          <SeasonModal isOpen={seasonOpen} onClose={() => setSeasonOpen(false)} />
        </Suspense>
      )}
      {styleOpen && (
        <Suspense fallback={null}>
          <TechnicianStyleModal isOpen={styleOpen} onClose={() => setStyleOpen(false)} />
        </Suspense>
      )}
      {mailboxOpen && (
        <Suspense fallback={null}>
          <MailboxModal isOpen={mailboxOpen} onClose={() => setMailboxOpen(false)} />
        </Suspense>
      )}
      {heirloomOpen && (
        <Suspense fallback={null}>
          <HeirloomStationModal
            isOpen={heirloomOpen}
            onClose={() => setHeirloomOpen(false)}
          />
        </Suspense>
      )}
      {otherNightsOpen && (
        <Suspense fallback={null}>
          <OtherNightsModal
            isOpen={otherNightsOpen}
            onClose={() => setOtherNightsOpen(false)}
          />
        </Suspense>
      )}
      {rivalOpen && (
        <Suspense fallback={null}>
          <RivalMatchModal
            isOpen={rivalOpen}
            onClose={() => setRivalOpen(false)}
          />
        </Suspense>
      )}
      {photoOpen && (
        <Suspense fallback={null}>
          <PhotoModeModal
            isOpen={photoOpen}
            onClose={() => setPhotoOpen(false)}
          />
        </Suspense>
      )}
      {exhibitionOpen && (
        <Suspense fallback={null}>
          <ExhibitionModal
            isOpen={exhibitionOpen}
            onClose={() => setExhibitionOpen(false)}
          />
        </Suspense>
      )}
      {layoutOpen && (
        <Suspense fallback={null}>
          <LayoutEditorModal
            isOpen={layoutOpen}
            onClose={() => setLayoutOpen(false)}
          />
        </Suspense>
      )}
      {examOpen && (
        <Suspense fallback={null}>
          <ExamModal
            isOpen={examOpen}
            onClose={() => setExamOpen(false)}
          />
        </Suspense>
      )}
      {researchOpen && (
        <Suspense fallback={null}>
          <ResearchBoardModal
            isOpen={researchOpen}
            onClose={() => setResearchOpen(false)}
          />
        </Suspense>
      )}
      {festivalOpen && (
        <Suspense fallback={null}>
          <FestivalModal
            isOpen={festivalOpen}
            onClose={() => setFestivalOpen(false)}
          />
        </Suspense>
      )}
      {classOpen && (
        <Suspense fallback={null}>
          <NightClassModal
            isOpen={classOpen}
            onClose={() => setClassOpen(false)}
          />
        </Suspense>
      )}
      {brewOpenVariant && (
        <MiniGameShell
          key={`brew_shell_${brewOpenVariant}_${day}`}
          definition={BrewMiniGameDef}
          module={{
            id: `prep_brew_${brewOpenVariant}`,
            label: BREW_RECIPES[brewOpenVariant].name,
            type: 'BREW',
            variant: brewOpenVariant,
            moduleSeed: seed + day * 83 + brewOpenVariant.length * 19,
            position: { x: 50, y: 50 },
            difficulty: level >= 5 ? 2 : 1,
            isDiagnosed: true,
            isCompleted: false,
            accuracyScore: 0,
          }}
          isPractice={true}
          ghostEligible={false}
          onComplete={(res) => {
            completeBrewSession(brewOpenVariant, res.accuracy);
          }}
          onClose={() => setBrewOpenVariant(null)}
        />
      )}
    </div>
  );
}
