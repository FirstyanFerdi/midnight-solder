import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  BookOpen,
  Camera,
  CheckCircle2,
  HandCoins,
  Home,
  LogOut,
  Sparkles,
  Star,
} from 'lucide-react';
import { ICON_POWER_SPRITE } from '../../art/sprites/foundationSprites';
import { ECONOMY_BALANCE, TIME_BALANCE } from '../../data/balance';
import { getWorkshopStyleById } from '../../data/workshopStyles';
import { GANG_SPOTS } from '../../data/neighborhood';
import { MYSTERY_CASES_CATALOG } from '../../data/cases';
import { getDetectiveRankTitle } from '../../engine/CaseEngine';
import { AMBIENCE_TIERS, classifyAmbienceTier } from '../../engine/AmbienceEngine';
import {
  calculateDailyNetProfit,
  calculateLandlordLoanDebt,
  calculateRentDue,
  findAdvanceHelpCandidate,
} from '../../engine/EconomyEngine';
import {
  buildTomorrowTeaser,
  computeClosestTargets,
  computeNightStarRating,
} from '../../engine/LedgerSummaryEngine';
import { getCurrentLadderRank } from '../../engine/TargetEngine';
import { SoundEngine } from '../../engine/SoundEngine';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { formatRupiah } from '../../utils/format';
import { SpriteIcon } from '../common/SpriteIcon';

export function LedgerModal() {
  const day = useGameStore((s) => s.day);
  const seed = useGameStore((s) => s.seed);
  const money = useGameStore((s) => s.money);
  const debt = useGameStore((s) => s.debt);
  const xp = useGameStore((s) => s.xp);
  const level = useGameStore((s) => s.level);
  const endlessMode = useGameStore((s) => s.endlessMode);
  const difficultyPreset = useGameStore((s) => s.difficultyPreset);
  const ngPlusCount = useGameStore((s) => s.ngPlusCount);
  const dailyShiftState = useGameStore((s) => s.dailyShiftState);
  const dailyHistory = useGameStore((s) => s.dailyHistory);
  const weeklyHistory = useGameStore((s) => s.weeklyHistory);
  const guessStats = useGameStore((s) => s.guessStats);
  const featureTelemetry = useGameStore((s) => s.featureTelemetry);
  const nightEventsShownTonight = useGameStore((s) => s.nightEventsShownTonight);
  const neighborhoodWarmth = useGameStore((s) => s.neighborhoodWarmth);
  const internState = useGameStore((s) => s.internState);
  const seasonsProgress = useGameStore((s) => s.seasonsProgress);
  const tapesOwned = useGameStore((s) => s.tapesOwned);
  const activeTapeId = useGameStore((s) => s.activeTapeId);
  const unreadMailCount = useGameStore((s) => s.mailbox.unreadIds.length);
  const rentPaidDay7 = useGameStore((s) => s.rentPaidDay7);
  const rentSettledForDay = useGameStore((s) => s.rentSettledForDay);
  const advanceHelpUsed = useGameStore((s) => s.advanceHelpUsed);
  const customers = useGameStore((s) => s.customers);
  const dailyStats = useGameStore((s) => s.dailyStats);
  const ownedUpgrades = useGameStore((s) => s.ownedUpgrades);
  const memoriesUnlockedCount = useGameStore((s) => s.memoriesUnlocked.length);
  const newMemoriesTonight = useGameStore((s) => s.newMemoriesTonight);
  const weatherByDay = useGameStore((s) => s.weatherByDay);
  const pendingKStoryId = useGameStore((s) => s.pendingKStoryId);
  const heirlooms = useGameStore((s) => s.heirlooms);
  const activeHeirloomIds = useGameStore((s) => s.activeHeirloomIds);
  const etalaseHeirloomIds = useGameStore((s) => s.etalaseHeirloomIds);
  const scenarioRecords = useGameStore((s) => s.scenarioRecords);
  const unlockedScenarioChapters = useGameStore((s) => s.unlockedScenarioChapters);
  const personalRecords = useGameStore((s) => s.personalRecords);
  const ambienceScore = useGameStore((s) => s.ambienceScore);
  const completedTargetsTotal = useGameStore((s) => s.completedTargetsTotal);
  const ladderPoints = useGameStore((s) => s.ladderPoints);
  const workshopStyle = useGameStore((s) => s.workshopStyle);
  const momentumStreak = useGameStore((s) => s.momentumStreak);
  const casesSolved = useGameStore((s) => s.casesSolved);
  const activeCases = useGameStore((s) => s.activeCases);
  const lastCaseOfferDay = useGameStore((s) => s.lastCaseOfferDay);
  const detectiveRank = useGameStore((s) => s.detectiveRank);
  const rivalState = useGameStore((s) => s.rivalState);
  const exhibitionState = useGameStore((s) => s.exhibitionState);
  const photoAlbum = useGameStore((s) => s.photoAlbum);
  const activeSkyEventId = useGameStore((s) => s.activeSkyEventId);
  const skyEventsSeen = useGameStore((s) => s.skyEventsSeen);
  const brewState = useGameStore((s) => s.brewState);
  const bautEvolution = useGameStore((s) => s.bautEvolution);
  const dayPhaseState = useGameStore((s) => s.dayPhase);
  const layout = useGameStore((s) => s.layout);
  const examState = useGameStore((s) => s.examState);
  const nightGuestState = useGameStore((s) => s.nightGuestState);
  const researchState = useGameStore((s) => s.researchState);
  const festivalState = useGameStore((s) => s.festivalState);
  const classState = useGameStore((s) => s.classState);
  const showDaytime = useGameStore((s) => s.settings.showDaytime !== false);
  const reduceMotion = useGameStore((s) => s.settings.reduceMotion);
  const skipAnimations = useGameStore((s) => Boolean(s.settings.skipAnimations));

  const payRentNormal = useGameStore((s) => s.payRentNormal);
  const takeLandlordLoan = useGameStore((s) => s.takeLandlordLoan);
  const acceptCustomerAdvanceHelp = useGameStore((s) => s.acceptCustomerAdvanceHelp);
  const failDay14Rent = useGameStore((s) => s.failDay14Rent);
  const finishDay14ToEnding = useGameStore((s) => s.finishDay14ToEnding);
  const proceedToNextDay = useGameStore((s) => s.proceedToNextDay);
  const saveAndExitToTitle = useGameStore((s) => s.saveAndExitToTitle);
  const exitDailyShiftToTitle = useGameStore((s) => s.exitDailyShiftToTitle);
  const pushFeedback = useGameStore((s) => s.pushFeedback);

  const isDailyShiftFinal = Boolean(dailyShiftState?.active && dailyShiftState.nightIndex >= 3);
  const isWeeklyShift = dailyShiftState?.mode === 'WEEKLY';
  const shiftHistoryPool = isWeeklyShift ? weeklyHistory : dailyHistory;
  const latestDailyRecord = isDailyShiftFinal
    ? shiftHistoryPool.find(
        (h) => h.dateKey === dailyShiftState?.dateKey && h.score === dailyShiftState?.score
      ) ?? shiftHistoryPool[0]
    : null;

  const netProfit = calculateDailyNetProfit(dailyStats);
  const [animProgress, setAnimProgress] = useState(reduceMotion || skipAnimations ? 1 : 0);
  const lastTickBucketRef = useRef(-1);

  useEffect(() => {
    if (reduceMotion || skipAnimations) {
      setAnimProgress(1);
      return;
    }
    setAnimProgress(0);
    lastTickBucketRef.current = -1;
    let rafId = 0;
    const start = performance.now();
    const durationMs = 700;

    const step = (now: number) => {
      const p = Math.min(1, (now - start) / durationMs);
      setAnimProgress(p);
      const bucket = Math.floor(p * 7);
      if (bucket > lastTickBucketRef.current && p < 1) {
        lastTickBucketRef.current = bucket;
        SoundEngine.playLedgerTick(p);
      }
      if (p < 1) {
        rafId = window.requestAnimationFrame(step);
      }
    };
    rafId = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(rafId);
  }, [day, reduceMotion, skipAnimations]);

  const animVal = (n: number) => Math.round(n * animProgress);

  const rentDue = calculateRentDue(
    day,
    debt,
    endlessMode,
    difficultyPreset,
    ngPlusCount
  );
  const isRentDay = rentDue > 0;
  const isRentSettled =
    !isRentDay ||
    (day === 7 && rentPaidDay7) ||
    rentSettledForDay === day;

  const targetRentDisplay = calculateRentDue(
    day < 7 ? 7 : 14,
    debt,
    false,
    difficultyPreset,
    ngPlusCount
  ) || (day < 7 ? ECONOMY_BALANCE.rentDay7 : ECONOMY_BALANCE.rentDay14 + debt);
  const rentProgress = Math.min(100, Math.round((money / Math.max(1, targetRentDisplay)) * 100));
  const mvpReached = day >= TIME_BALANCE.mvpTargetDays && day < 7;
  const advanceCandidate = findAdvanceHelpCandidate(customers, advanceHelpUsed);
  const shortfall = Math.max(0, rentDue - money);
  const loanDebtAdded = calculateLandlordLoanDebt(shortfall);

  const stars = computeNightStarRating({
    day,
    netProfit,
    repairsCompleted: dailyStats.repairsCompleted,
    challengesCompleted: dailyStats.challengesCompleted ?? 0,
    bestQualityScore: dailyStats.bestRepair?.qualityScore,
  });
  const closestTargets = computeClosestTargets({
    money,
    ownedUpgrades,
    memoriesUnlockedCount,
    xp,
    level,
  });
  const tomorrowTeaser = buildTomorrowTeaser({
    day,
    seed,
    endlessMode,
    weatherByDay,
    pendingKStoryId,
    activeCasesCount: activeCases.length,
    lastCaseOfferDay,
    pendingExhibitionShow: exhibitionState.pendingFreeShow,
    rivalIntroduced: rivalState.introduced,
    ambienceScore,
    dayPhaseEnabled: showDaytime,
    eligibleExamName: !examState.records.DASAR && level >= 3 ? 'Ujian Dasar' : null,
    researchReadyHint: researchState.notes >= 3 && researchState.unlockedNodeIds.length === 0,
    activeFestivalName: festivalState.activeFestivalId,
    nightClassReady: classState.unlocked && classState.sessionsTodayDay <= day,
  });
  const activeHeirloomCountText =
    activeHeirloomIds.length > 0
      ? (() => {
          const p = heirlooms[activeHeirloomIds[0]];
          return p
            ? `Pusaka aktif di tahap ${p.currentStageIndex} (Kemilau ${p.lusterScore}%)`
            : 'Ada Pusaka aktif';
        })()
      : `${etalaseHeirloomIds.length}/6 dipajang`;
  const totalScenarioStars = Object.values(scenarioRecords).reduce(
    (sum, r) => sum + r.stars,
    0
  );
  const ambienceTierId = classifyAmbienceTier(ambienceScore);
  const ambienceLabel = AMBIENCE_TIERS[ambienceTierId]?.label ?? ambienceTierId;
  const ladderInfo = getCurrentLadderRank(ladderPoints);
  const activeStyleName = getWorkshopStyleById(workshopStyle)?.name ?? 'Standar';
  const heirloomTeaserSuffix =
    activeHeirloomIds.length > 0
      ? ' Selain itu, satu tahap Pusaka menunggu di meja restorasi besok sore.'
      : '';

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-[#0F1423] px-4 sm:px-6 py-5 flex items-start md:items-center justify-center">
      <div className="my-auto w-full max-w-4xl rounded-xl border-2 border-[#F5A623] bg-[#161B2C] p-5 sm:p-6 shadow-2xl animate-pop-in space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE4D3]/15 pb-3">
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-[#4EF0D0]">
              {dailyShiftState?.active
                ? `${isWeeklyShift ? 'Shift Mingguan' : 'Shift Harian'} ${dailyShiftState.dateKey} · Malam ${dailyShiftState.nightIndex}/3`
                : `${ID_STRINGS.hud.dayLabel} ${day} · ${ID_STRINGS.ledger.dayFinished}`}
              {endlessMode ? ` · ${ID_STRINGS.ledger.endlessBadge}` : ''}
              {ngPlusCount > 0 && !dailyShiftState?.active ? ` · NG+${ngPlusCount}` : ''}
            </div>
            <h2 className="text-xl font-bold text-[#F5A623] flex items-center gap-2 mt-0.5 font-pixel-heading">
              <BookOpen className="w-5 h-5" />
              {ID_STRINGS.ledger.title}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1" aria-label={`Rating malam ${stars} dari 5 bintang`}>
              {[1, 2, 3, 4, 5].map((idx) => (
                <Star
                  key={idx}
                  className={`w-4 h-4 ${
                    idx <= stars ? 'text-[#F5A623] fill-[#F5A623]' : 'text-[#EAE4D3]/20'
                  }`}
                />
              ))}
            </div>
            <div className="text-right font-mono text-xs text-[#EAE4D3]/75">
              <div>{ID_STRINGS.ledger.repairsCount}</div>
              <div className="text-lg font-bold text-[#4EF0D0]">{dailyStats.repairsCompleted}</div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Kiri: Hitung Keuangan & Kas */}
          <div className="space-y-3">
            <div className="rounded-lg bg-[#0F1423] border border-[#EAE4D3]/15 p-4 space-y-2 text-sm font-mono">
              <div className="flex justify-between">
                <span className="text-[#EAE4D3]/75">{ID_STRINGS.ledger.revenue}</span>
                <span className="text-[#4EF0D0]">+{formatRupiah(animVal(dailyStats.revenue))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#EAE4D3]/75">{ID_STRINGS.ledger.tips}</span>
                <span className="text-[#4EF0D0]">+{formatRupiah(animVal(dailyStats.tips))}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#EAE4D3]/75">{ID_STRINGS.ledger.expenses}</span>
                <span className="text-[#E05A47]">-{formatRupiah(animVal(dailyStats.expenses))}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-[#EAE4D3]/75 inline-flex items-center gap-1.5">
                  <SpriteIcon sprite={ICON_POWER_SPRITE} scale={1} />
                  <span>{ID_STRINGS.ledger.electricity}</span>
                </span>
                <span className="text-[#E05A47]">-{formatRupiah(animVal(dailyStats.electricityCost))}</span>
              </div>

              <div className="border-t border-[#EAE4D3]/15 pt-2 flex justify-between text-base font-bold">
                <span>{ID_STRINGS.ledger.netProfit}</span>
                <span className={netProfit >= 0 ? 'text-[#4EF0D0]' : 'text-[#E05A47]'}>
                  {netProfit >= 0 ? '+' : ''}
                  {formatRupiah(animVal(netProfit))}
                </span>
              </div>
            </div>

            <div className="rounded-lg bg-[#1A3B3A]/60 border border-[#4EF0D0]/30 p-3.5 space-y-2">
              <div className="flex justify-between items-center text-sm font-mono">
                <span className="text-[#EAE4D3]/80">{ID_STRINGS.ledger.currentMoney}</span>
                <span className="text-lg font-bold text-[#F5A623]">{formatRupiah(money)}</span>
              </div>

              {debt > 0 && (
                <div className="flex justify-between items-center text-xs font-mono text-[#E05A47]">
                  <span>{ID_STRINGS.ledger.debtCarriedLabel}</span>
                  <span>{formatRupiah(debt)}</span>
                </div>
              )}

              {!isRentDay && (
                <div>
                  <div className="flex justify-between text-xs font-mono text-[#EAE4D3]/70 mb-1">
                    <span>{day < 7 ? ID_STRINGS.ledger.rentProgress : 'Progres Sewa Berikutnya'}</span>
                    <span>
                      {formatRupiah(money)} / {formatRupiah(targetRentDisplay)} ({rentProgress}%)
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-[#0F1423] overflow-hidden">
                    <div
                      className="h-full bg-[#F5A623] transition-all duration-300"
                      style={{ width: `${rentProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Kanan: Highlight Malam, Kenangan Baru, Progres Target & Teaser Besok */}
          <div className="space-y-3">
            {dailyStats.bestRepair ? (
              <div className="rounded-lg bg-[#0F1423] border border-[#F5A623]/40 p-3.5 space-y-1">
                <div className="ms-text-caption font-mono uppercase tracking-wider text-[#F5A623] inline-flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <span>Highlight Malam · Q {dailyStats.bestRepair.qualityScore}</span>
                </div>
                <div className="text-sm font-bold text-[#EAE4D3]">
                  {dailyStats.bestRepair.deviceName} ({dailyStats.bestRepair.customerName})
                </div>
                <p className="text-xs italic text-[#EAE4D3]/80">
                  "{dailyStats.bestRepair.quote}"
                </p>
              </div>
            ) : (
              <div className="rounded-lg bg-[#0F1423] border border-[#EAE4D3]/15 p-3.5 text-xs font-mono text-[#EAE4D3]/65">
                Malam yang tenang — belum ada servis tercatat malam ini.
              </div>
            )}

            {newMemoriesTonight.length > 0 && (
              <div className="rounded-lg bg-[#1E5631]/40 border border-[#4EF0D0]/50 p-3 space-y-1">
                <div className="ms-text-caption font-mono text-[#4EF0D0] inline-flex items-center gap-1.5 font-bold">
                  <Camera className="w-4 h-4" aria-hidden="true" />
                  <span>Kenangan Baru ({newMemoriesTonight.length})</span>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {newMemoriesTonight.map((m) => (
                    <span
                      key={m.id}
                      className="px-2 py-0.5 rounded bg-[#0F1423] border border-[#4EF0D0]/30 ms-text-caption font-mono text-[#EAE4D3]"
                    >
                      {m.title}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="rounded-lg bg-[#0F1423] border border-[#EAE4D3]/15 p-3.5 space-y-2">
              <div className="ms-text-caption font-mono uppercase tracking-wider text-[#4EF0D0]">
                Progres Terdekat
              </div>
              {closestTargets.map((t) => (
                <div key={t.id} className="space-y-1">
                  <div className="text-xs text-[#EAE4D3]/85 font-mono truncate">{t.label}</div>
                  <div className="h-1.5 w-full rounded-full bg-[#161B2C] overflow-hidden">
                    <div
                      className="h-full bg-[#4EF0D0]"
                      style={{ width: `${Math.round(t.progressRatio * 100)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="rounded-lg bg-[#0F1423] border border-[#EAE4D3]/15 p-3 ms-text-caption font-mono space-y-1.5">
              <div className="ms-text-caption uppercase tracking-wider text-[#F5A623] font-bold">
                Aktivitas Bengkel &amp; Kehidupan Gang
              </div>
              <div className="grid grid-cols-2 gap-x-3 gap-y-1 ms-text-caption text-[#EAE4D3]/90">
                <span>Wawancara tepat: {guessStats.correctGuesses}</span>
                <span>Rakitan total: {featureTelemetry.craftedCount} (Terjual: {featureTelemetry.craftSoldCount})</span>
                <span>Kejadian malam: {nightEventsShownTonight}</span>
                <span>Kehangatan gang: {Object.values(neighborhoodWarmth).reduce((a, b) => a + b, 0)}/{GANG_SPOTS.length * 5}</span>
                <span>Magang Dimas: {internState.recruited ? `Rank ${internState.rank}` : 'Belum'}</span>
                <span>
                  Musim Gang: {seasonsProgress.activeSeasonId ? `Malam ${seasonsProgress.seasonDay}/7` : `${seasonsProgress.completedSeasons.length}/3 selesai`}
                </span>
                <span>
                  Pesanan Khusus: {featureTelemetry.commissionsCompleted} selesai
                </span>
                <span>
                  Kaset: {activeTapeId ? tapesOwned.find((t) => t.id === activeTapeId)?.title ?? 'Kustom' : 'Bawaan'} · Surat baru: {unreadMailCount}
                </span>
                <span>
                  Pusaka: {activeHeirloomCountText}
                </span>
                <span>
                  Malam Lain: {totalScenarioStars}★ (Bab {unlockedScenarioChapters.length}/4) · Rekor: {Object.keys(personalRecords).length}
                </span>
                <span>
                  Suasana: {ambienceLabel} ({ambienceScore}/100) · Gaya: {activeStyleName}
                </span>
                <span>
                  Target Selesai: {completedTargetsTotal} · Tangga: {ladderInfo.current.title} ({ladderPoints} pt)
                </span>
                <span>
                  Gas Terus Sukses: {featureTelemetry.gasTerusSuccess ?? 0} · Momentum Akhir: {momentumStreak}
                </span>
                <span>
                  Berkas Gang: {casesSolved.filter((c) => c.daySolved === day).length} malam ini · {casesSolved.length}/{MYSTERY_CASES_CATALOG.length} ({getDetectiveRankTitle(detectiveRank)})
                </span>
                <span>
                  Bang Jarot: {rivalState.matchesWon}M / {rivalState.matchesLost}K ({rivalState.matchesPlayed} lomba)
                </span>
                <span>
                  Pameran &amp; Foto: {exhibitionState.exhibitionsHeld}× Pita ({exhibitionState.ribbonsEarned.length}/4) · {photoAlbum.length} foto
                </span>
                <span>
                  Langit &amp; Seduh: {activeSkyEventId ? `${activeSkyEventId} · ` : ''}{skyEventsSeen.length}/8 langit · {brewState.activeBuff ? `${brewState.activeBuff.variant} (${brewState.activeBuff.grade})` : `${brewState.brewsCompletedTotal}× seduh`}
                </span>
                <span>
                  Baut: {bautEvolution.personality} · Kostum {bautEvolution.unlockedCostumes.length}/16 · Trik {bautEvolution.unlockedTricks.length}/10{bautEvolution.kittenPresentTonight ? ' · +Kecil' : ''}
                </span>
                <span>
                  Siang Gang: {dayPhaseState.slotsUsed}/{dayPhaseState.slotsMax} slot · {dayPhaseState.visitedLocationIds.length}/9 lokasi · {dayPhaseState.deliveriesTotal} antar
                </span>
                <span>
                  Denah Bengkel: {layout.placements.length} furnitur · {layout.unlockedRooms.length}/4 ruang · {layout.activeSynergyIdsSeen.length} sinergi
                </span>
                <span>
                  Sertifikasi: {examState.highestTitle ?? 'Belum Ada'} ({examState.unlockedCertificates.length}/5 piagam)
                </span>
                <span>
                  Tamu 02:00: {nightGuestState.guestsServedTotal} layanan · {nightGuestState.arsipSeberangUnlocked.length}/26 Arsip
                </span>
                <span>
                  Papan Riset: {researchState.unlockedNodeIds.length}/45 simpul · {researchState.unlockedSchemaIds.length}/15 skema · {researchState.eurekaUnlockedIds.length} Eureka
                </span>
                <span>
                  Festival &amp; Tugu: {festivalState.festivalsHeldCount} festival · Tugu Tahap {festivalState.landmarkStage}/6
                </span>
                <span>
                  Kelas Malam: {classState.sessionsHeldTotal} sesi · {classState.skilledCitizensCount}/4 Warga Terampil · Dimas Asisten {classState.dimasAssistantRank}/3
                </span>
              </div>
            </div>

            <div className="rounded-lg bg-[#F5D67B] text-[#1D1B16] p-3 border-l-4 border-[#B88218] ms-text-caption leading-snug">
              <span className="font-bold font-mono uppercase ms-text-caption block text-[#8F5319]">
                Teaser Besok
              </span>
              {tomorrowTeaser}
              {heirloomTeaserSuffix}
            </div>
          </div>
        </div>

        {/* Tagihan Sewa Hari 7, Hari 14, & Mingguan Endless */}
        {isRentDay && (
          <div className="rounded-lg border-2 border-[#F5A623] bg-[#0F1423]/95 p-4 space-y-3">
            <div className="flex items-center justify-between">
              <span className="font-bold text-sm text-[#F5A623] flex items-center gap-2">
                <Home className="w-4 h-4" />
                {ID_STRINGS.ledger.rentTitle} ({ID_STRINGS.hud.dayLabel} {day})
              </span>
              <span className="font-mono font-bold text-base text-[#EAE4D3]">
                {formatRupiah(rentDue)}
              </span>
            </div>

            {isRentSettled ? (
              <div className="text-xs font-mono text-[#4EF0D0] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4" />
                <span>{ID_STRINGS.ledger.rentPaidBadge}</span>
              </div>
            ) : money >= rentDue ? (
              <button
                type="button"
                onClick={payRentNormal}
                className="w-full py-2.5 rounded-lg bg-[#4EF0D0] text-[#0F1423] font-bold text-sm hover:brightness-110"
              >
                {ID_STRINGS.ledger.rentPayButton} ({formatRupiah(rentDue)})
              </button>
            ) : day === 14 && !endlessMode ? (
              <div className="space-y-2">
                <p className="text-xs font-mono text-[#E05A47] flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Kas tidak mencukupi sewa Hari 14 (kurang {formatRupiah(shortfall)}).</span>
                </p>
                <button
                  type="button"
                  onClick={failDay14Rent}
                  className="w-full py-2.5 rounded-lg bg-[#E05A47] text-[#0F1423] font-bold text-sm hover:brightness-110"
                >
                  {ID_STRINGS.ledger.rentFailedDay14Button}
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                <p className="text-xs font-mono text-[#E05A47] flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>Kas kurang {formatRupiah(shortfall)}. Pilih opsi gagal lunak:</span>
                </p>

                <button
                  type="button"
                  onClick={takeLandlordLoan}
                  className="w-full py-2 px-3 rounded-lg bg-[#3D2E15] border border-[#F5A623] text-[#F5A623] font-bold text-xs hover:brightness-110 flex items-center justify-between"
                >
                  <span>{ID_STRINGS.ledger.rentLoanButton}</span>
                  <span className="font-mono">+{formatRupiah(loanDebtAdded)}</span>
                </button>

                {advanceCandidate && (
                  <button
                    type="button"
                    onClick={acceptCustomerAdvanceHelp}
                    className="w-full py-2 px-3 rounded-lg bg-[#1E5631] border border-[#4EF0D0] text-[#4EF0D0] font-bold text-xs hover:brightness-110 flex items-center justify-center gap-1.5"
                  >
                    <HandCoins className="w-4 h-4" />
                    <span>
                      {ID_STRINGS.ledger.rentAdvanceButton} {advanceCandidate.name} (Affinity{' '}
                      {advanceCandidate.affinity})
                    </span>
                  </button>
                )}
              </div>
            )}
          </div>
        )}

        {mvpReached && (
          <div className="rounded-lg bg-[#1E5631]/65 border border-[#4EF0D0] p-3.5 flex items-start gap-2.5 text-xs">
            <Award className="w-5 h-5 text-[#4EF0D0] shrink-0 mt-0.5" />
            <div>
              <div className="font-bold text-[#4EF0D0]">{ID_STRINGS.ledger.mvpSummaryTitle}</div>
              <p className="text-[#EAE4D3]/85 mt-0.5">{ID_STRINGS.ledger.mvpSummaryDesc}</p>
            </div>
          </div>
        )}

        {isDailyShiftFinal && dailyShiftState && (
          <div className="rounded-lg bg-[#1A3B3A]/75 border-2 border-[#4EF0D0] p-4 flex flex-wrap items-center justify-between gap-3">
            <div>
              <div className="text-xs font-mono uppercase text-[#4EF0D0] font-bold">
                {isWeeklyShift ? 'Shift Mingguan 3 Malam Selesai!' : 'Shift Harian 3 Malam Selesai!'}
              </div>
              <div className="text-lg font-bold text-[#F5A623] font-pixel-heading">
                Skor Akhir: {dailyShiftState.score.toLocaleString('id-ID')}
              </div>
              {latestDailyRecord && (
                <div className="text-xs font-mono text-[#EAE4D3]/80">
                  Kode Skor: {latestDailyRecord.code} · Avg Q {latestDailyRecord.avgQuality} ·
                  Tantangan {latestDailyRecord.challengesCompleted}
                </div>
              )}
            </div>
            {latestDailyRecord && (
              <button
                type="button"
                onClick={async () => {
                  try {
                    await navigator.clipboard.writeText(latestDailyRecord.code);
                    pushFeedback(`Kode skor disalin: ${latestDailyRecord.code}`, 'success');
                  } catch {
                    pushFeedback(`Kode skor: ${latestDailyRecord.code}`, 'info');
                  }
                }}
                className="px-3 py-2 rounded bg-[#0F1423] border border-[#4EF0D0] text-[#4EF0D0] text-xs font-mono font-bold hover:bg-[#1E5631]"
              >
                Salin Kode ({latestDailyRecord.code})
              </button>
            )}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <span className="text-xs font-mono text-[#4EF0D0]/85 flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5" />
            {ID_STRINGS.ledger.autoSaveNote}
          </span>

          <div className="flex items-center gap-2.5">
            {dailyShiftState?.active ? (
              <button
                type="button"
                onClick={exitDailyShiftToTitle}
                className="min-h-[38px] px-3.5 py-2 rounded-lg bg-[#0F1423] border border-[#EAE4D3]/30 text-[#EAE4D3] font-mono text-xs hover:border-[#4EF0D0] inline-flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isDailyShiftFinal ? 'Selesai & Kembali' : 'Akhiri Shift'}</span>
              </button>
            ) : (
              <button
                type="button"
                disabled={!isRentSettled}
                onClick={saveAndExitToTitle}
                className="min-h-[38px] px-3.5 py-2 rounded-lg bg-[#0F1423] border border-[#EAE4D3]/30 text-[#EAE4D3] font-mono text-xs hover:border-[#4EF0D0] disabled:opacity-40 inline-flex items-center gap-1.5"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Simpan & Keluar</span>
              </button>
            )}

            {isDailyShiftFinal ? null : day === 14 && !endlessMode ? (
              <button
                type="button"
                disabled={!isRentSettled}
                onClick={finishDay14ToEnding}
                className="min-h-[38px] px-5 py-2.5 rounded-lg bg-[#4EF0D0] text-[#0F1423] font-bold text-sm hover:brightness-110 disabled:opacity-40 inline-flex items-center gap-2"
              >
                <span>{ID_STRINGS.ledger.finishDay14Button}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={!isRentSettled}
                onClick={proceedToNextDay}
                className="min-h-[38px] px-5 py-2.5 rounded-lg bg-[#F5A623] text-[#0F1423] font-bold text-sm hover:brightness-110 disabled:opacity-40 inline-flex items-center gap-2 transition-transform active:scale-95"
              >
                <span>Malam Berikutnya</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
