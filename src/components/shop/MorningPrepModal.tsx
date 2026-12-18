import { Suspense, lazy, useState } from 'react';
import { Award, ClipboardList, CloudLightning, Coffee, Compass, Layers, Newspaper, Power, Recycle, Sparkles } from 'lucide-react';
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
    <div className="flex-1 min-h-0 overflow-y-auto bg-[#0F1423] px-4 sm:px-6 lg:px-8 py-5 flex items-start lg:items-center justify-center">
      <div className="my-auto w-full max-w-6xl grid grid-cols-1 lg:grid-cols-[360px_1fr] gap-5 items-start">
        {/* Kiri: Koran/Catatan Tempel + Pasar Loak + Order Titipan + Sakelar Buka */}
        <div className="space-y-3.5">
          <div className="rounded-xl border border-[#F5A623]/40 bg-[#161B2C] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-xs font-mono uppercase tracking-wider text-[#4EF0D0]">
                {ID_STRINGS.prep.heading}
              </div>
              {day >= DAY_PHASE_BALANCE.unlockDay &&
                settings.showDaytime !== false &&
                !dailyShiftState?.active &&
                dayPhase.slotsUsed < dayPhase.slotsMax && (
                  <button
                    type="button"
                    onClick={reenterDayPhaseFromMorningPrep}
                    className="px-2 py-1 rounded bg-[#1A3B3A] border border-[#4EF0D0]/50 text-[#4EF0D0] text-[10px] font-mono inline-flex items-center gap-1 hover:border-[#F5A623]"
                  >
                    <Compass className="w-3 h-3" aria-hidden="true" />
                    <span>Keliling Siang ({dayPhase.slotsMax - dayPhase.slotsUsed} slot)</span>
                  </button>
                )}
            </div>

            <div className="rounded-lg bg-[#F5D67B] text-[#1D1B16] p-3.5 shadow border-l-4 border-[#B88218] space-y-2">
              <div className="font-bold text-xs flex items-center justify-between gap-1.5 uppercase tracking-wide">
                <span className="inline-flex items-center gap-1.5">
                  <Newspaper className="w-4 h-4" />
                  {ID_STRINGS.prep.bulletinTitle}
                </span>
                {isWeekendRush && (
                  <span className="px-1.5 py-0.5 rounded bg-[#1D1B16] text-[#F5A623] text-[10px] inline-flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    MALAM MINGGU
                  </span>
                )}
              </div>
              <p className="text-xs leading-snug">{bulletinText}</p>
              <div className="border-t border-[#1D1B16]/20 pt-1.5 text-xs font-semibold flex items-start gap-1.5">
                <CloudLightning className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                <span>{weatherForecast}</span>
              </div>
              <div className="border-t border-[#1D1B16]/20 pt-1.5 text-xs font-semibold">
                {marketRumor}
              </div>
              <div className="border-t border-[#1D1B16]/20 pt-2 space-y-1.5">
                <div className="text-[10px] font-mono uppercase tracking-wider font-bold text-[#1D1B16]/80">
                  Tren Pasar 7 Hari &amp; Tips Pedagang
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
                          <div className="text-[10px] font-bold truncate">
                            {comp?.name ?? key}
                          </div>
                          <div className="text-[9px] font-mono" style={{ color: strokeColor }}>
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
              <div className="rounded-lg border border-[#F5A623]/60 bg-[#251E14] p-3 flex items-center justify-between gap-2 text-xs">
                <div>
                  <div className="font-mono font-bold text-[#F5A623]">
                    ☕ {eligibleMomenOffer.kind === 'CROSS_SCENE' ? 'Adegan Silang' : 'Momen Bersama'}
                  </div>
                  <div className="text-[#EAE4D3]/85 text-[11px]">{eligibleMomenOffer.title}</div>
                </div>
                <button
                  type="button"
                  onClick={triggerEligibleMomenOrCrossScene}
                  className="px-3 py-1.5 rounded bg-[#F5A623] text-[#0F1423] font-bold text-xs shrink-0 hover:brightness-110"
                >
                  Temui
                </button>
              </div>
            )}

            {unseenFeatures.length > 0 && (
              <div className="rounded-lg border border-[#4EF0D0]/45 bg-[#12262E] p-3 space-y-1.5 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-bold text-[#4EF0D0]">
                    ✨ Fitur Baru Terbuka ({unseenFeatures.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => markFeaturesSeen(unseenFeatures.map((f) => f.id))}
                    className="text-[10px] font-mono text-[#EAE4D3]/70 hover:text-[#4EF0D0]"
                  >
                    Mengerti
                  </button>
                </div>
                <ul className="space-y-1 text-[11px] text-[#EAE4D3]/85">
                  {unseenFeatures.slice(0, 3).map((uf) => (
                    <li key={uf.id}>
                      <strong className="text-[#F5A623]">{uf.title}:</strong> {uf.introHint}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <div className="grid grid-cols-2 gap-2">
              {showFlea && (
                <button
                  type="button"
                  onClick={() => setFleaMarketOpen(true)}
                  className="w-full min-h-[40px] py-2 px-2.5 rounded-lg bg-[#1A3B3A] border border-[#F5A623]/60 text-[#EAE4D3] font-semibold text-xs hover:bg-[#1E5631] flex flex-col items-start justify-center gap-0.5 transition-colors"
                >
                  <span className="inline-flex items-center gap-1 text-[#4EF0D0]">
                    <Recycle className="w-3.5 h-3.5 shrink-0" />
                    <span>Pasar Loak</span>
                  </span>
                  <span className="font-mono text-[10px] text-[#F5A623]">
                    4 Lapak · {junkBinCount} rongsok · {ownedJunkCount} tas
                  </span>
                </button>
              )}

              {showSpec && (
                <button
                  type="button"
                  onClick={() => setSpecOpen(true)}
                  className="w-full min-h-[40px] py-2 px-2.5 rounded-lg bg-[#1A3B3A] border border-[#4EF0D0]/55 text-[#EAE4D3] font-semibold text-xs hover:bg-[#1E5631] flex flex-col items-start justify-center gap-0.5 transition-colors"
                >
                  <span className="inline-flex items-center gap-1 text-[#F5A623]">
                    <Award className="w-3.5 h-3.5 shrink-0" />
                    <span>Spesialisasi</span>
                  </span>
                  <span className="font-mono text-[10px] text-[#4EF0D0]">
                    Lv.{level}
                    {skillPoints > 0 ? ` · +${skillPoints} Poin` : ''}
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={() => setPracticeOpen(true)}
                className="w-full min-h-[36px] py-1.5 px-2.5 rounded-lg bg-[#19223B] border border-[#4EF0D0]/40 text-[#EAE4D3] font-mono text-xs hover:bg-[#1E5631]/60 flex items-center justify-between gap-1.5 transition-colors"
              >
                <span className="text-[#4EF0D0] font-bold">🔧 Latihan</span>
                <span className="text-[10px] text-[#EAE4D3]/70">Gratis</span>
              </button>

              {showCraft && (
                <button
                  type="button"
                  onClick={() => setCraftOpen(true)}
                  className="w-full min-h-[36px] py-1.5 px-2.5 rounded-lg bg-[#19223B] border border-[#F5A623]/45 text-[#EAE4D3] font-mono text-xs hover:bg-[#1E5631]/60 flex items-center justify-between gap-1.5 transition-colors"
                >
                  <span className="text-[#F5A623] font-bold">🛠️ Bangku Proyek</span>
                  <span className="text-[10px] text-[#EAE4D3]/70">Rakitan</span>
                </button>
              )}

              {showHeirloom && (
                <button
                  type="button"
                  onClick={() => setHeirloomOpen(true)}
                  className="w-full min-h-[36px] py-1.5 px-2.5 rounded-lg bg-[#19223B] border border-[#4EF0D0]/45 text-[#EAE4D3] font-mono text-xs hover:bg-[#1E5631]/60 flex items-center justify-between gap-1.5 transition-colors"
                >
                  <span className="text-[#4EF0D0] font-bold">🏺 Pusaka</span>
                  <span className="text-[10px] text-[#F5A623]">
                    {activeHeirloomCount > 0
                      ? `${activeHeirloomCount} Aktif`
                      : vaultHeirloomCount > 0
                        ? `${vaultHeirloomCount} Gudang`
                        : 'Etalase'}
                  </span>
                </button>
              )}

              {showIntern && (
                <button
                  type="button"
                  onClick={() => setInternOpen(true)}
                  className="w-full min-h-[36px] py-1.5 px-2.5 rounded-lg bg-[#19223B] border border-[#4EF0D0]/35 text-[#EAE4D3] font-mono text-xs hover:bg-[#1E5631]/60 flex flex-col items-start justify-center gap-0.5 transition-colors"
                >
                  <span className="text-[#4EF0D0] font-bold">🧰 Magang Sore</span>
                  <span className="text-[10px] text-[#F5A623]">
                    {internState.recruited
                      ? internState.dismissed
                        ? 'Istirahat'
                        : `Aktif · Rank ${internState.rank}`
                      : 'Syarat Lv.4'}
                  </span>
                </button>
              )}

              {showSeasons && (
                <button
                  type="button"
                  onClick={() => setSeasonOpen(true)}
                  className="w-full min-h-[36px] py-1.5 px-2.5 rounded-lg bg-[#19223B] border border-[#F5A623]/35 text-[#EAE4D3] font-mono text-xs hover:bg-[#1E5631]/60 flex flex-col items-start justify-center gap-0.5 transition-colors"
                >
                  <span className="text-[#F5A623] font-bold">🏮 Musim Gang</span>
                  <span className="text-[10px] text-[#4EF0D0]">
                    {seasonsProgress.activeSeasonId
                      ? `Malam ${seasonsProgress.seasonDay}/7`
                      : `${seasonsProgress.completedSeasons.length}/3 Selesai`}
                  </span>
                </button>
              )}

              {showStyle && (
                <button
                  type="button"
                  onClick={() => setStyleOpen(true)}
                  className="w-full min-h-[34px] py-1.5 px-2.5 rounded-lg bg-[#19223B] border border-[#EAE4D3]/25 text-[#EAE4D3] font-mono text-xs hover:border-[#F5A623] flex items-center justify-between gap-2 transition-colors"
                >
                  <span className="text-[#EAE4D3] font-bold truncate">🧥 Gaya &amp; Alat</span>
                  <span className="text-[10px] text-[#4EF0D0] shrink-0">
                    {getWorkshopStyleById(workshopStyle)?.name ?? 'Standar'}
                  </span>
                </button>
              )}

              {showMail && (
                <button
                  type="button"
                  onClick={() => setMailboxOpen(true)}
                  className="w-full min-h-[34px] py-1.5 px-2.5 rounded-lg bg-[#19223B] border border-[#4EF0D0]/35 text-[#EAE4D3] font-mono text-xs hover:border-[#4EF0D0] flex items-center justify-between gap-2 transition-colors"
                >
                  <span className="text-[#4EF0D0] font-bold inline-flex items-center gap-1.5">
                    {unreadMailCount > 0 && (
                      <span className="w-2 h-2 rounded-full bg-[#F5A623]" />
                    )}
                    <span>✉️ Kotak Surat</span>
                  </span>
                  <span className="text-[10px] text-[#EAE4D3]/70">{totalMailCount}</span>
                </button>
              )}

              {showOtherNights && (
                <button
                  type="button"
                  onClick={() => setOtherNightsOpen(true)}
                  className="w-full min-h-[34px] py-1.5 px-2.5 rounded-lg bg-[#192238] border border-[#F5A623]/35 text-[#EAE4D3] font-mono text-xs hover:border-[#F5A623] flex items-center justify-between gap-2 transition-colors col-span-2"
                >
                  <span className="text-[#F5A623] font-bold">🌙 Malam Lain (Mode Skenario)</span>
                  <span className="text-[10px] text-[#4EF0D0]">Terpisah</span>
                </button>
              )}

              {showRival && (
                <button
                  type="button"
                  onClick={() => setRivalOpen(true)}
                  className="w-full min-h-[34px] py-1.5 px-2.5 rounded-lg bg-[#192238] border border-[#4EF0D0]/35 text-[#EAE4D3] font-mono text-xs hover:border-[#F5A623] flex items-center justify-between gap-2 transition-colors col-span-2"
                >
                  <span className="text-[#4EF0D0] font-bold">⚔️ Lomba Servis · Bang Jarot</span>
                  <span className="text-[10px] text-[#F5A623]">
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
                  className="w-full min-h-[34px] py-1.5 px-2.5 rounded-lg bg-[#192238] border border-[#F5A623]/35 text-[#EAE4D3] font-mono text-xs hover:border-[#4EF0D0] flex items-center justify-between gap-2 transition-colors"
                >
                  <span className="text-[#F5A623] font-bold truncate">📷 Mode Foto</span>
                  <span className="text-[10px] text-[#4EF0D0]">{photoCount}</span>
                </button>
              )}

              {showExhibition && (
                <button
                  type="button"
                  onClick={() => setExhibitionOpen(true)}
                  className="w-full min-h-[34px] py-1.5 px-2.5 rounded-lg bg-[#192238] border border-[#4EF0D0]/35 text-[#EAE4D3] font-mono text-xs hover:border-[#F5A623] flex items-center justify-between gap-2 transition-colors"
                >
                  <span className="text-[#4EF0D0] font-bold truncate">🏅 Pameran Gang</span>
                  <span className="text-[10px] text-[#F5A623]">{exhibitionHeld}×</span>
                </button>
              )}

              {showLayout && (
                <button
                  type="button"
                  onClick={() => setLayoutOpen(true)}
                  className="w-full min-h-[34px] py-1.5 px-2.5 rounded-lg bg-[#192238] border border-[#4EF0D0]/45 text-[#EAE4D3] font-mono text-xs hover:border-[#4EF0D0] flex items-center justify-between gap-2 transition-colors col-span-2"
                >
                  <span className="text-[#4EF0D0] font-bold truncate">📐 Mode Tata Bengkel (Denah)</span>
                  <span className="text-[10px] text-[#F5A623]">
                    {layout.placements.length} item · {layout.unlockedRooms.length} ruang
                  </span>
                </button>
              )}

              {showExam && (
                <button
                  type="button"
                  onClick={() => setExamOpen(true)}
                  className="w-full min-h-[34px] py-1.5 px-2.5 rounded-lg bg-[#192238] border border-[#F5A623]/45 text-[#EAE4D3] font-mono text-xs hover:border-[#F5A623] flex items-center justify-between gap-2 transition-colors col-span-2"
                >
                  <span className="text-[#F5A623] font-bold truncate">📜 Ujian Sertifikasi · Pak Teguh</span>
                  <span className="text-[10px] text-[#4EF0D0]">
                    {examState.highestTitle ?? `${examState.unlockedCertificates.length}/5 Lulus`}
                  </span>
                </button>
              )}

              {/* Ritual Seduh (BREW) sore hari */}
              <div className="col-span-2 rounded-lg border border-[#F5A623]/35 bg-[#151D31] p-2.5 space-y-1.5">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[#F5A623] font-bold inline-flex items-center gap-1.5">
                    <Coffee className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Ritual Seduh Bengkel</span>
                  </span>
                  <span className="text-[10px] text-[#4EF0D0]">
                    {brewState.activeBuff
                      ? `Buff ${brewState.activeBuff.grade} Aktif (+${brewState.activeBuff.ambienceBonus} Suasana)`
                      : 'Opsional 1×/Malam'}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-1.5">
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
                        className={`px-2 py-1 rounded border text-[10px] font-mono truncate ${
                          unlocked
                            ? 'border-[#4EF0D0]/50 bg-[#182738] text-[#EAE4D3] hover:border-[#F5A623]'
                            : 'border-[#EAE4D3]/15 bg-[#0F1423] text-[#EAE4D3]/40 cursor-not-allowed'
                        }`}
                      >
                        {unlocked ? rec.name.split(' ')[0] + ' ' + rec.name.split(' ')[1] : 'Terkunci'}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {showNightCards && offeredCards.length > 0 && (
              <div className="pt-2 border-t border-[#EAE4D3]/15 space-y-2">
                <div className="text-xs font-mono text-[#F5A623] flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Kartu Malam (Opsional)</span>
                  </span>
                  {activeNightCardId && (
                    <span className="text-[10px] text-[#4EF0D0]">1 Aktif</span>
                  )}
                </div>
                <div className="space-y-1.5">
                  {offeredCards.map((card) => {
                    const isPicked = activeNightCardId === card.id;
                    return (
                      <button
                        key={card.id}
                        type="button"
                        onClick={() => selectNightCard(card.id)}
                        className={`w-full text-left p-2.5 rounded-lg border text-xs transition-colors ${
                          isPicked
                            ? 'bg-[#1E5631]/70 border-[#4EF0D0] text-[#EAE4D3]'
                            : 'bg-[#0F1423] border-[#EAE4D3]/15 hover:border-[#F5A623]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2 font-bold">
                          <span className="text-[#EAE4D3]">{card.name}</span>
                          {isPicked && (
                            <span className="text-[10px] font-mono text-[#4EF0D0]">DIPILIH</span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#4EF0D0] mt-0.5 leading-snug">
                          + {card.upsideText}
                        </div>
                        <div className="text-[11px] text-[#F5A623]/90 leading-snug">
                          - {card.downsideText}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <div className="pt-2 border-t border-[#EAE4D3]/15">
              <div className="text-xs font-mono text-[#EAE4D3]/80 flex items-center gap-1.5 mb-2">
                <ClipboardList className="w-3.5 h-3.5 text-[#F5A623]" />
                {ID_STRINGS.prep.carryOverTitle}
              </div>
              {carryOverOrders.length === 0 ? (
                <p className="text-xs text-[#EAE4D3]/55">{ID_STRINGS.prep.carryOverEmpty}</p>
              ) : (
                <ul className="space-y-1.5 text-xs font-mono">
                  {carryOverOrders.map((o) => (
                    <li
                      key={o.orderId}
                      className="px-2.5 py-1.5 rounded bg-[#1A3B3A]/70 border border-[#EAE4D3]/15 flex justify-between"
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

          <button
            type="button"
            onClick={openShopNightShift}
            className="w-full py-4 px-5 rounded-xl border-2 border-[#4EF0D0] bg-[#1E5631] hover:bg-[#256B3D] text-[#EAE4D3] font-bold text-base shadow-[0_0_24px_rgba(78,240,208,0.25)] transition-all active:scale-95 flex flex-col items-center gap-1"
          >
            <div className="flex items-center gap-2 text-[#4EF0D0]">
              <Power className="w-5 h-5" />
              <span>{ID_STRINGS.prep.openShopButton}</span>
            </div>
            <span className="text-[11px] font-mono font-normal text-[#EAE4D3]/80">
              {ID_STRINGS.prep.openShopHint}
            </span>
          </button>
        </div>

        {/* Kanan: Katalog Supplier */}
        <SupplierCatalog />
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
