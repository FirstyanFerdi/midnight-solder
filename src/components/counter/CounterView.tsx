import { Suspense, lazy, useState } from 'react';
import { Bell, BookOpenCheck, Check, Compass, Eye, FileSearch, Mail, Wrench } from 'lucide-react';
import { COMMISSIONS_BY_ID } from '../../data/commissions';
import { MYSTERY_CASES_CATALOG } from '../../data/cases';
import { rollCaseOfferForNight } from '../../engine/CaseEngine';

const CommissionDesignModal = lazy(() =>
  import('../workbench/CommissionDesignModal').then((m) => ({
    default: m.CommissionDesignModal,
  }))
);
const EvidenceBoardModal = lazy(() =>
  import('../workbench/EvidenceBoardModal').then((m) => ({
    default: m.EvidenceBoardModal,
  }))
);
const MailboxModal = lazy(() =>
  import('../shop/MailboxModal').then((m) => ({
    default: m.MailboxModal,
  }))
);
const FestivalModal = lazy(() =>
  import('../shop/FestivalModal').then((m) => ({
    default: m.FestivalModal,
  }))
);
const NightClassModal = lazy(() =>
  import('../shop/NightClassModal').then((m) => ({
    default: m.NightClassModal,
  }))
);
import { BLUEPRINTS_BY_ID } from '../../data/blueprints';
import { DECOR_SPRITE_BY_ID } from '../../art/sprites/decorSprites';
import { TIME_BALANCE } from '../../data/balance';
import { getCustomerProfile } from '../../data/customers';
import { DECOR_BY_ID } from '../../data/decorations';
import { DEVICES } from '../../data/devices';
import { buildTechnicianPortraitSprite } from '../../engine/CosmeticEngine';
import { mapLayoutToVisualAnchorSlots } from '../../engine/LayoutEngine';
import { computeNeighborhoodBonuses } from '../../engine/NeighborhoodEngine';
import { FESTIVALS_BY_ID } from '../../data/festivals';
import {
  getNightGuestById,
  getNightGuestDisplayCopy,
  NIGHT_GUEST_MUTATOR_CATALOG,
} from '../../engine/NightGuestEngine';
import { getSkyEventMeta } from '../../engine/SkyEventEngine';
import { SoundEngine } from '../../engine/SoundEngine';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { DecorSlot } from '../../types/game';
import { CatBautWidget } from '../common/CatBautWidget';
import { SpriteIcon } from '../common/SpriteIcon';
import { KeyHint } from '../../ui/kit';
import { CounterSceneCanvas } from './CounterSceneCanvas';
import { CustomerSprite } from './CustomerSprite';
import { DialogueBox } from './DialogueBox';
import { RadioWidget } from './RadioWidget';

export function CounterView() {
  const weather = useGameStore((s) => s.weather);
  const seed = useGameStore((s) => s.seed);
  const day = useGameStore((s) => s.day);
  const isWeekendRush = useGameStore((s) => s.isWeekendRush);
  const settings = useGameStore((s) => s.settings);
  const clockMinutes = useGameStore((s) => s.clockMinutes);
  const isPaused = useGameStore((s) => s.isPaused);
  const blackoutState = useGameStore((s) => s.blackoutState);
  const queue = useGameStore((s) => s.queue);
  const scheduledArrivals = useGameStore((s) => s.scheduledArrivals);
  const activeOrders = useGameStore((s) => s.activeOrders);
  const activeCommissions = useGameStore((s) => s.activeCommissions);
  const unreadMailCount = useGameStore((s) => s.mailbox.unreadIds.length);
  const activeCases = useGameStore((s) => s.activeCases);
  const casesSolved = useGameStore((s) => s.casesSolved);
  const lastCaseOfferDay = useGameStore((s) => s.lastCaseOfferDay);
  const endlessMode = useGameStore((s) => s.endlessMode);
  const level = useGameStore((s) => s.level);
  const acceptMysteryCaseOffer = useGameStore((s) => s.acceptMysteryCaseOffer);
  const dismissNightCaseOffer = useGameStore((s) => s.dismissNightCaseOffer);
  const [commissionModalOpen, setCommissionModalOpen] = useState(false);
  const [mailboxModalOpen, setMailboxModalOpen] = useState(false);
  const [evidenceModalOpen, setEvidenceModalOpen] = useState(false);
  const [festivalModalOpen, setFestivalModalOpen] = useState(false);
  const [nightClassModalOpen, setNightClassModalOpen] = useState(false);
  const classUnlocked = day >= 6 || level >= 4 || Boolean(settings.showAllFeatures);
  const decorSlots = useGameStore((s) => s.decorSlots);
  const layout = useGameStore((s) => s.layout);
  const neighborhoodWarmth = useGameStore((s) => s.neighborhoodWarmth);
  const displayShelf = useGameStore((s) => s.displayShelf);
  const craftedItems = useGameStore((s) => s.craftedItems);
  const heirlooms = useGameStore((s) => s.heirlooms);
  const activeHeirloomIds = useGameStore((s) => s.activeHeirloomIds);
  const etalaseHeirloomIds = useGameStore((s) => s.etalaseHeirloomIds);
  const shopTheme = useGameStore((s) => s.shopTheme);
  const ambienceScore = useGameStore((s) => s.ambienceScore);
  const activeSkyEventId = useGameStore((s) => s.activeSkyEventId);
  const nightGuestState = useGameStore((s) => s.nightGuestState);
  const festivalState = useGameStore((s) => s.festivalState);
  const skyEventMeta = getSkyEventMeta(activeSkyEventId);
  const equippedCosmetics = useGameStore((s) => s.equippedCosmetics);
  const lastHandoverMessage = useGameStore((s) => s.lastHandoverMessage);

  const openCustomerInspection = useGameStore((s) => s.openCustomerInspection);
  const setViewMode = useGameStore((s) => s.setViewMode);
  const closeShopToLedger = useGameStore((s) => s.closeShopToLedger);
  const advanceCatBehavior = useGameStore((s) => s.advanceCatBehavior);

  const isClosingTime = clockMinutes >= TIME_BALANCE.nightDurationMinutes;
  const allArrivalsSpawned = scheduledArrivals.every((a) => a.spawned);
  const hasSameNightPending = activeOrders.some(
    (o) => !o.isCarryOver && (o.status === 'IN_PROGRESS' || o.status === 'READY')
  );
  const carryOverCount = activeOrders.filter(
    (o) => o.isCarryOver && (o.status === 'IN_PROGRESS' || o.status === 'READY')
  ).length;
  const canCloseEarly = allArrivalsSpawned && queue.length === 0 && !hasSameNightPending;

  const frontCustomer = queue[0] ?? null;
  const frontProfile = frontCustomer ? getCustomerProfile(frontCustomer.customerId) : null;
  const frontNightGuestSpec = frontCustomer ? getNightGuestById(frontCustomer.customerId) : null;
  const frontNightGuestCopy = frontNightGuestSpec
    ? getNightGuestDisplayCopy(frontNightGuestSpec, Boolean(settings.noSupernatural))
    : null;
  const activeNightGuestSpec = nightGuestState.activeGuestIdTonight
    ? getNightGuestById(nightGuestState.activeGuestIdTonight)
    : null;
  const activeNightGuestCopy = activeNightGuestSpec
    ? getNightGuestDisplayCopy(activeNightGuestSpec, Boolean(settings.noSupernatural))
    : null;
  const techPortrait = buildTechnicianPortraitSprite(equippedCosmetics);
  const gangBonuses = computeNeighborhoodBonuses(neighborhoodWarmth);
  const hasStoryArcTonight =
    scheduledArrivals.some((a) => a.isStoryCustomer && !a.spawned) ||
    queue.some((q) => q.isStoryCustomer);
  const offeredNightCase =
    lastCaseOfferDay < day
      ? rollCaseOfferForNight({
          state: {
            day,
            level,
            seed,
            activeCases,
            casesSolved,
            lastCaseOfferDay,
            neighborhoodWarmth,
            endlessMode,
          },
          catalog: MYSTERY_CASES_CATALOG,
          hasMainStoryArcTonight: hasStoryArcTonight,
        })
      : null;
  const displayCraftSpriteIds = displayShelf
    .map((entry) => {
      const it = craftedItems.find((c) => c.uid === entry.craftedUid);
      return it ? BLUEPRINTS_BY_ID[it.blueprintId]?.spriteId : undefined;
    })
    .filter((id): id is string => Boolean(id));
  const etalaseHeirloomList = Array.from(
    new Set([...etalaseHeirloomIds, ...activeHeirloomIds])
  )
    .map((id) => heirlooms[id])
    .filter((h): h is NonNullable<typeof h> => Boolean(h));
  const layoutMapped = mapLayoutToVisualAnchorSlots(layout.placements, decorSlots);
  const activeDecorSlots = layoutMapped.resolvedDecorSlots;

  return (
    <div className="relative flex-1 min-h-0 flex flex-col justify-between overflow-hidden bg-[#080B14]">
      {/* Adegan Konter Piksel 480x270 (parallax, jendela berembun, kota, neon Warung Sari, interior) */}
      <div className="relative flex-1 min-h-0 border-b-4 border-[#2A241E]">
        <CounterSceneCanvas
          weather={weather}
          day={day}
          clockMinutes={clockMinutes}
          carryOverCount={carryOverCount}
          hasWetCustomer={queue.length > 0}
          isWeekendRush={isWeekendRush}
          blackoutActive={blackoutState.active}
          qualityLevel={settings.qualityLevel}
          filmGrain={settings.filmGrain}
          reduceMotion={settings.reduceMotion}
          seed={seed}
          isPaused={isPaused}
          litNeighborWindows={gangBonuses.litWindowsCount}
          displayCraftSpriteIds={displayCraftSpriteIds}
          etalaseHeirlooms={etalaseHeirloomList}
          ambienceScore={ambienceScore}
          shopTheme={shopTheme}
          activeSkyEventId={activeSkyEventId}
          hasCoffeeCornerPlaced={layoutMapped.hasCoffeeCornerPlaced}
          hasTapeDeckPlaced={layoutMapped.hasTapeDeckPlaced}
          layoutPlacedCount={layoutMapped.placedIds.length}
          activeNightGuestCue={Boolean(nightGuestState.activeGuestCueActive)}
          tuguLandmarkStage={festivalState?.landmarkStage ?? 0}
          activeFestivalId={festivalState?.activeFestivalId ?? null}
          onLightning={() => {
            SoundEngine.playThunder();
            advanceCatBehavior(true);
          }}
        />

        {/* Lapisan DOM transparan agar kursor dapat mengusap embun jendela & menggerakkan parallax */}
        <div className="relative z-10 h-full px-4 sm:px-6 py-3 flex flex-col justify-between pointer-events-none">
          <div className="flex items-start justify-between gap-3">
            {/* Status ringkas toko & widget Radio Gang di sudut kiri */}
            <div className="flex flex-col items-start gap-2 max-w-[70%]">
              <div
                className={`pointer-events-auto px-3 py-1.5 rounded-lg border bg-[#0F1423]/80 backdrop-blur-sm flex items-center gap-2.5 ${
                  isWeekendRush
                    ? 'border-[#F5A623] shadow-[0_0_24px_rgba(245,166,35,0.45)]'
                    : 'border-[#4EF0D0]/60 shadow-[0_0_16px_rgba(78,240,208,0.25)]'
                }`}
              >
                <div className="w-8 h-8 rounded bg-[#080B14] border border-[#F5A623]/40 flex items-center justify-center shrink-0">
                  <SpriteIcon sprite={techPortrait} scale={1} />
                </div>
                <div>
                  <div className="font-mono text-[10px] tracking-[0.18em] text-[#4EF0D0] font-bold">
                    {isWeekendRush ? 'MALAM MINGGU · RAME' : 'KONTER PIKSEL · BUKA'}
                  </div>
                  <div className="font-mono text-xs sm:text-sm font-black tracking-wider text-[#F5A623]">
                    21:00–03:00{carryOverCount > 0 ? ` · ${carryOverCount} Titipan` : ''}
                  </div>
                </div>
              </div>
              <RadioWidget />
              {festivalState.activeFestivalId && FESTIVALS_BY_ID[festivalState.activeFestivalId] && (
                <button
                  type="button"
                  onClick={() => setFestivalModalOpen(true)}
                  className="pointer-events-auto ms-btn ms-btn-ghost ms-text-caption font-mono"
                >
                  <span>
                    🎊 {FESTIVALS_BY_ID[festivalState.activeFestivalId].name} (
                    {festivalState.communityBoardProgress}%) · Tugu {festivalState.landmarkStage}/6
                  </span>
                </button>
              )}
              {classUnlocked && (
                <button
                  type="button"
                  onClick={() => setNightClassModalOpen(true)}
                  className="pointer-events-auto ms-btn ms-btn-ghost ms-text-caption font-mono"
                >
                  <span>🎓 Kelas Malam</span>
                </button>
              )}
              {skyEventMeta && (
                <div className="pointer-events-auto max-w-xs rounded-lg border border-[#4EF0D0]/45 bg-[#0F1423]/85 px-2.5 py-1.5 text-[11px] font-mono text-[#EAE4D3]">
                  <div className="font-bold text-[#4EF0D0]">
                    Langit Malam: {skyEventMeta.name}
                  </div>
                  <div className="text-[10px] text-[#F5A623]">{skyEventMeta.bautReaction}</div>
                </div>
              )}
              {activeNightGuestSpec && activeNightGuestCopy && (
                <div
                  role="status"
                  aria-live="polite"
                  className="pointer-events-auto max-w-xs rounded-lg border border-[#89DCEB]/55 bg-[#0F1423]/88 px-2.5 py-1.5 text-[11px] font-mono text-[#EAE4D3]"
                >
                  <div className="font-bold text-[#89DCEB]">
                    {settings.noSupernatural
                      ? `Tamu 02:00 · ${activeNightGuestCopy.name}`
                      : `Jam Hantu 02:00 · ${activeNightGuestCopy.name}`}
                  </div>
                  <div className="text-[10px] text-[#EAE4D3]/80">
                    {nightGuestState.activeGuestCueActive
                      ? '[Isyarat 02:00: radio berdesis pelan & Si Baut menoleh ke pintu]'
                      : `Mutator modul: ${activeNightGuestCopy.mutatorName}`}
                  </div>
                </div>
              )}
            </div>

            {/* Rak dekorasi ringkas & Kucing Baut di sudut kanan */}
            <div className="flex items-start gap-2 pointer-events-auto">
              {Object.values(activeDecorSlots).some(Boolean) && (
                <div
                  className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-lg bg-[#0F1423]/80 border border-[#F5A623]/35 backdrop-blur-sm"
                  aria-label="Dekorasi terpasang"
                >
                  {(
                    ['CEILING', 'WALL_SHELF', 'WINDOW', 'SIDE_TABLE', 'FLOOR', 'COUNTER'] as DecorSlot[]
                  ).map((slot) => {
                    const itemId = activeDecorSlots[slot];
                    if (!itemId) return null;
                    const sprite = DECOR_SPRITE_BY_ID[itemId];
                    const meta = DECOR_BY_ID[itemId];
                    if (!sprite) return null;
                    return (
                      <div key={slot} title={meta?.name} className="inline-flex items-center">
                        <SpriteIcon sprite={sprite} scale={1} />
                      </div>
                    );
                  })}
                </div>
              )}

              <button
                type="button"
                onClick={() => setMailboxModalOpen(true)}
                title="Kotak Surat Pintu Bengkel"
                aria-label="Buka Kotak Surat Bengkel"
                className="ms-btn ms-btn-ghost ms-text-caption font-mono"
              >
                <Mail className="w-4 h-4 ms-text-cyan" aria-hidden="true" />
                <span>Surat</span>
                {unreadMailCount > 0 && (
                  <span className="ms-badge ms-tone-warning">Baru</span>
                )}
              </button>

              <CatBautWidget area="COUNTER" />
            </div>
          </div>

          {/* Area siluet pelanggan di depan konter */}
          <div className="flex items-end justify-center gap-3 sm:gap-5 pt-2 pb-1 overflow-x-auto">
            {queue.length === 0 ? (
              <div className="pointer-events-auto mb-2 px-5 py-2.5 rounded-xl border border-[#EAE4D3]/20 bg-[#0F1423]/80 text-center max-w-md backdrop-blur-sm shadow-lg">
                <div className="flex items-center justify-center gap-2 text-[#F5A623] font-semibold text-sm">
                  <Bell className="w-4 h-4" />
                  <span>{ID_STRINGS.counter.idleTitle}</span>
                </div>
                <p className="mt-0.5 text-xs text-[#EAE4D3]/75">{ID_STRINGS.counter.idleSub}</p>
                {offeredNightCase && (
                  <div className="mt-2.5 p-3 rounded-lg bg-[#161B2C] border border-[#4EF0D0]/45 text-left space-y-2">
                    <div className="ms-text-caption font-mono font-bold text-[#4EF0D0] flex items-center gap-1.5">
                      <FileSearch className="w-4 h-4" />
                      <span>
                        Berkas Gang (Opsional): {offeredNightCase.title}
                      </span>
                    </div>
                    <p className="ms-text-caption text-[#EAE4D3]/85">
                      {offeredNightCase.customerName} menitipkan kasus unik jika kamu sempat menyelidiki gejalanya.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (acceptMysteryCaseOffer(offeredNightCase.id)) {
                            setEvidenceModalOpen(true);
                          }
                        }}
                        className="ms-btn ms-btn-secondary ms-text-caption"
                      >
                        Terima &amp; Buka Papan Bukti
                      </button>
                      <button
                        type="button"
                        onClick={dismissNightCaseOffer}
                        className="ms-btn ms-btn-ghost ms-text-caption font-mono"
                      >
                        Lewati Halus
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              queue.map((qc, idx) => {
                const readyOrder = activeOrders.find(
                  (o) =>
                    (qc.carryOverOrderId && o.orderId === qc.carryOverOrderId && o.status === 'READY') ||
                    (o.customerId === qc.customerId &&
                      o.deviceId === qc.deviceId &&
                      o.status === 'READY')
                );
                const waitingOrder = activeOrders.find(
                  (o) =>
                    o.customerId === qc.customerId &&
                    o.deviceId === qc.deviceId &&
                    o.status === 'IN_PROGRESS'
                );
                const deviceName = qc.commissionBriefId
                  ? `Pesanan: ${COMMISSIONS_BY_ID[qc.commissionBriefId]?.title ?? 'Khusus'}`
                  : DEVICES[qc.deviceId]?.name ?? qc.deviceId;
                const patienceRatio = Math.max(0, Math.min(1, qc.patience / qc.maxPatience));
                const barColor =
                  patienceRatio > 0.5
                    ? 'bg-[#4EF0D0]'
                    : patienceRatio > 0.25
                      ? 'bg-[#F5A623]'
                      : 'bg-[#E05A47]';

                return (
                  <div
                    key={qc.queueId}
                    className={`pointer-events-auto w-[176px] sm:w-[192px] shrink-0 flex flex-col items-center gap-1.5 animate-pop-in bg-[#0F1423]/88 px-3 py-2.5 rounded-xl border backdrop-blur-sm shadow-lg ${
                      idx === 0
                        ? 'border-[#F5A623]/75 shadow-[0_0_20px_rgba(245,166,35,0.18)]'
                        : 'border-[#EAE4D3]/20 opacity-95'
                    }`}
                  >
                    <CustomerSprite
                      customerId={qc.customerId}
                      isActive={idx === 0}
                      expression={
                        patienceRatio < 0.35
                          ? 'anxious'
                          : readyOrder || qc.isPickup
                            ? 'happy'
                            : 'neutral'
                      }
                      isTalking={idx === 0}
                    />

                    {(() => {
                      const qNightSpec = getNightGuestById(qc.customerId);
                      const qNightCopy = qNightSpec
                        ? getNightGuestDisplayCopy(qNightSpec, Boolean(settings.noSupernatural))
                        : null;
                      return (
                        <div className="text-center w-full min-w-0">
                          <div className="text-sm font-bold text-[#EAE4D3] truncate">
                            {qNightCopy ? qNightCopy.name : qc.customerName}
                          </div>
                          <div className="text-xs font-mono text-[#F5A623] truncate">{deviceName}</div>
                          {qNightSpec && (
                            <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-[#1E2346] border border-[#89DCEB]/45 text-[#89DCEB] text-[10px] font-mono">
                              02:00 · {NIGHT_GUEST_MUTATOR_CATALOG[qNightSpec.mutatorId].label}
                            </span>
                          )}
                          {qc.requiresSameNight && (
                            <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded bg-[#F5A623]/20 text-[#F5A623] text-[10px] font-mono">
                              Same-Night
                            </span>
                          )}
                        </div>
                      );
                    })()}

                    {/* Bar kesabaran */}
                    <div className="w-full">
                      <div className="flex justify-between ms-text-caption font-mono text-[#EAE4D3]/85 mb-1">
                        <span>{ID_STRINGS.counter.patienceLabel}</span>
                        <span>
                          {settings.zenMode ? ID_STRINGS.counter.zenPatience : `${Math.ceil(qc.patience)}s`}
                        </span>
                      </div>
                      <div className="h-2 w-full rounded-full bg-[#EAE4D3]/15 overflow-hidden">
                        <div
                          className={`h-full transition-all duration-150 ${
                            settings.zenMode ? 'bg-[#4EF0D0] w-full' : barColor
                          }`}
                          style={settings.zenMode ? undefined : { width: `${patienceRatio * 100}%` }}
                        />
                      </div>
                    </div>

                    {readyOrder ? (
                      <button
                        type="button"
                        onClick={() => openCustomerInspection(qc.queueId)}
                        className="ms-btn ms-btn-secondary w-full ms-text-caption font-bold"
                      >
                        <Check className="w-4 h-4 shrink-0" />
                        <span>{ID_STRINGS.counter.handoverButton}</span>
                      </button>
                    ) : waitingOrder ? (
                      <button
                        type="button"
                        onClick={() => setViewMode('WORKBENCH')}
                        className="ms-btn ms-btn-ghost w-full ms-text-caption font-semibold"
                      >
                        <Wrench className="w-4 h-4 shrink-0 ms-text-amber" />
                        <span>Lanjut Servis</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openCustomerInspection(qc.queueId)}
                        className="ms-btn ms-btn-primary w-full ms-text-caption font-bold"
                      >
                        <Eye className="w-4 h-4 shrink-0" />
                        <span>{ID_STRINGS.counter.inspectButton}</span>
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* Meja konter bawah: kotak dialog retro + tombol aksi */}
      <div className="bg-[#161B2C] px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap sm:flex-nowrap items-center justify-between gap-4 border-t border-[#F5A623]/25 shrink-0">
        <div className="flex-1 min-w-0 max-w-3xl">
          {frontCustomer && frontProfile ? (
            <DialogueBox
              speaker={frontNightGuestCopy ? frontNightGuestCopy.name : frontProfile.name}
              role={frontNightGuestCopy ? frontNightGuestCopy.role : frontProfile.role}
              portraitCustomerId={frontProfile.id}
              expression={
                frontCustomer.patience / frontCustomer.maxPatience < 0.35
                  ? 'anxious'
                  : frontCustomer.isPickup
                    ? 'happy'
                    : 'neutral'
              }
              text={frontNightGuestCopy ? frontNightGuestCopy.greeting : frontCustomer.greetingLine}
              reduceMotion={settings.reduceMotion}
            />
          ) : lastHandoverMessage ? (
            <DialogueBox
              speaker="Catatan Konter"
              text={lastHandoverMessage}
              reduceMotion={settings.reduceMotion}
            />
          ) : (
            <DialogueBox
              speaker="Kios Midnight Solder"
              text={
                isClosingTime
                  ? ID_STRINGS.counter.closingTimeNote
                  : ID_STRINGS.counter.queueEmpty
              }
              reduceMotion={settings.reduceMotion}
            />
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {activeCommissions.length > 0 && (
            <button
              type="button"
              onClick={() => setCommissionModalOpen(true)}
              className="ms-btn ms-btn-ghost ms-text-body"
            >
              <Compass className="w-4 h-4 ms-text-amber" />
              <span>Pesanan ({activeCommissions.length})</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setViewMode('WORKBENCH')}
            className="ms-btn ms-btn-secondary ms-text-body"
          >
            <Wrench className="w-4 h-4 ms-text-cyan" />
            <span>{ID_STRINGS.hud.toWorkbench}</span>
          </button>

          {(isClosingTime || canCloseEarly) && (
            <button
              type="button"
              onClick={closeShopToLedger}
              className="ms-btn ms-btn-primary ms-text-body animate-pop-in"
            >
              <BookOpenCheck className="w-4 h-4" />
              <span>{ID_STRINGS.counter.closeShopNow}</span>
            </button>
          )}
        </div>
      </div>

      {/* Bilah Petunjuk Tombol 1 Baris */}
      <div className="ms-shell-bottom-bar flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-3">
          <KeyHint keys={['TAB']} label="Meja Kerja" />
          <KeyHint keys={['Spasi']} label="Jeda / Lanjut" />
          <KeyHint keys={['F']} label="Minum Kopi" />
          <KeyHint keys={['B']} label="Buku Teknisi" />
        </div>
        <span className="ms-text-caption font-mono ms-text-secondary">
          Konter Utama · Sentuh pelanggan untuk melayani
        </span>
      </div>
      {commissionModalOpen && (
        <Suspense fallback={null}>
          <CommissionDesignModal
            isOpen={commissionModalOpen}
            onClose={() => setCommissionModalOpen(false)}
          />
        </Suspense>
      )}
      {mailboxModalOpen && (
        <Suspense fallback={null}>
          <MailboxModal
            isOpen={mailboxModalOpen}
            onClose={() => setMailboxModalOpen(false)}
          />
        </Suspense>
      )}
      {evidenceModalOpen && (
        <Suspense fallback={null}>
          <EvidenceBoardModal
            isOpen={evidenceModalOpen}
            onClose={() => setEvidenceModalOpen(false)}
          />
        </Suspense>
      )}
      {festivalModalOpen && (
        <Suspense fallback={null}>
          <FestivalModal
            isOpen={festivalModalOpen}
            onClose={() => setFestivalModalOpen(false)}
          />
        </Suspense>
      )}
      {nightClassModalOpen && (
        <Suspense fallback={null}>
          <NightClassModal
            isOpen={nightClassModalOpen}
            onClose={() => setNightClassModalOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}
