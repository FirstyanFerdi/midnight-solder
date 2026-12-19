import { Suspense, lazy, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  CloudRain,
  Compass,
  Lock,
  MapPin,
  Package,
  ShoppingBag,
  Sparkles,
  Sun,
  Users,
} from 'lucide-react';
import { COMPONENT_CATALOG } from '../../data/components';
import { DAY_LOCATIONS_BY_ID } from '../../data/dayLocations';
import { FESTIVALS_BY_ID } from '../../data/festivals';
import {
  computeLocalShopPrice,
  DAY_ACTIVITY_META,
  DAY_LOCATION_SCAVENGE_VARIANT,
  DAY_NEIGHBOR_QUICK_TASK,
  DAY_WEATHER_META,
  getAvailableDayLocations,
  getDeliveryLocationForCustomer,
  getUnresolvedDayEventForLocation,
} from '../../engine/DayPhaseEngine';
import { useGameStore } from '../../store/useGameStore';
import {
  ComponentKey,
  DayActivityType,
  DayLocationId,
  MiniGameType,
} from '../../types/game';
import { formatRupiah } from '../../utils/format';
import { getMiniGameDefinition } from '../minigames/core/MiniGameRegistry';
import { MiniGameShell } from '../minigames/core/MiniGameShell';
import { LocationSceneCanvas } from './LocationSceneCanvas';

const RivalMatchModal = lazy(() =>
  import('../shop/RivalMatchModal').then((m) => ({
    default: m.RivalMatchModal,
  }))
);

export function DayPhaseView() {
  const day = useGameStore((s) => s.day);
  const seed = useGameStore((s) => s.seed);
  const money = useGameStore((s) => s.money);
  const settings = useGameStore((s) => s.settings);
  const endlessMode = useGameStore((s) => s.endlessMode);
  const seasonsProgress = useGameStore((s) => s.seasonsProgress);
  const marketPriceMultiplier = useGameStore((s) => s.marketPriceMultiplier);
  const activeOrders = useGameStore((s) => s.activeOrders);
  const activeCases = useGameStore((s) => s.activeCases);
  const festivalState = useGameStore((s) => s.festivalState);
  const dayPhase = useGameStore((s) => s.dayPhase);
  const visitDayNode = useGameStore((s) => s.visitDayNode);
  const skipDayPhaseToMorningPrep = useGameStore((s) => s.skipDayPhaseToMorningPrep);
  const completeDayScavengeActivity = useGameStore((s) => s.completeDayScavengeActivity);
  const deliverOrderDuringDay = useGameStore((s) => s.deliverOrderDuringDay);
  const completeDayNeighborHelp = useGameStore((s) => s.completeDayNeighborHelp);
  const performDayHangout = useGameStore((s) => s.performDayHangout);
  const buyLocalDayComponent = useGameStore((s) => s.buyLocalDayComponent);
  const captureDayPhotoSpot = useGameStore((s) => s.captureDayPhotoSpot);
  const searchCaseClueDuringDay = useGameStore((s) => s.searchCaseClueDuringDay);
  const markJarotDayChallengeUsed = useGameStore((s) => s.markJarotDayChallengeUsed);
  const resolveDayEventChoice = useGameStore((s) => s.resolveDayEventChoice);

  const [sceneNote, setSceneNote] = useState<string>(
    'Klik titik lokasi di peta gang atau tekan Tab + Enter. Mengunjungi lokasi gratis; hanya aktivitas memakai 1 slot.'
  );
  const [subPanel, setSubPanel] = useState<'NONE' | 'LOCAL_SHOP' | 'DELIVER'>('NONE');
  const [activeDayMiniGame, setActiveDayMiniGame] = useState<{
    purpose: 'SCAVENGE' | 'HELP_NEIGHBOR';
    moduleType: MiniGameType;
    variant?: string;
    label: string;
  } | null>(null);
  const [rivalDayOpen, setRivalDayOpen] = useState(false);

  const locations = getAvailableDayLocations({
    weather: dayPhase.weather,
    seasonActive: Boolean(seasonsProgress.activeSeasonId),
    endlessMode,
  });

  const activeLocId: DayLocationId =
    dayPhase.currentLocationId && DAY_LOCATIONS_BY_ID[dayPhase.currentLocationId]
      ? dayPhase.currentLocationId
      : 'kedai_sari';
  const activeEntry = locations.find((l) => l.spec.id === activeLocId) ?? locations[0];
  const activeLoc = activeEntry.spec;
  const slotsLeft = Math.max(0, dayPhase.slotsMax - dayPhase.slotsUsed);
  const weatherMeta = DAY_WEATHER_META[dayPhase.weather];

  const readyOrders = activeOrders.filter((o) => o.status === 'READY');
  const activeLocationEvent = getUnresolvedDayEventForLocation(dayPhase, activeLoc.id);
  const unsolvedCase = activeCases.find((c) => c.status === 'OPEN') ?? null;
  const localOfferEntries = (Object.entries(dayPhase.localStockOffers) as Array<
    [ComponentKey, number]
  >).filter(([, qty]) => qty > 0);

  const handleSelectLocation = (locId: DayLocationId) => {
    setSubPanel('NONE');
    const ok = visitDayNode(locId);
    if (ok) {
      const meta = DAY_LOCATIONS_BY_ID[locId];
      setSceneNote(`Kamu berjalan santai ke ${meta.name}. Pilih aktivitas atau sapa warga setempat.`);
    }
  };

  const handleRunActivity = (act: DayActivityType) => {
    if (slotsLeft <= 0) {
      setSceneNote('Jatah slot siang hari ini sudah terpakai semua. Tekan "Langsung ke Sore" untuk persiapan toko.');
      return;
    }

    if (act === 'SCAVENGE') {
      const variant = DAY_LOCATION_SCAVENGE_VARIANT[activeLoc.id];
      setActiveDayMiniGame({
        purpose: 'SCAVENGE',
        moduleType: 'SCAVENGE',
        variant,
        label: `Cari di Tumpukan (${activeLoc.name})`,
      });
      return;
    }

    if (act === 'HELP_NEIGHBOR') {
      const task = DAY_NEIGHBOR_QUICK_TASK[activeLoc.id] ?? {
        label: 'Perbaikan Cepat Warga',
        moduleType: 'PROBE_HUNT' as MiniGameType,
      };
      setActiveDayMiniGame({
        purpose: 'HELP_NEIGHBOR',
        moduleType: task.moduleType,
        label: task.label,
      });
      return;
    }

    if (act === 'HANGOUT') {
      const res = performDayHangout(activeLoc.id);
      if (res) {
        setSceneNote(`${res.quote} (${res.rumor})`);
      }
      return;
    }

    if (act === 'DELIVER_ORDER') {
      if (readyOrders.length === 0) {
        setSceneNote('Belum ada perangkat berstatus READY untuk diantar (tidak memakan slot).');
        return;
      }
      setSubPanel((p) => (p === 'DELIVER' ? 'NONE' : 'DELIVER'));
      return;
    }

    if (act === 'LOCAL_SHOP') {
      if (localOfferEntries.length === 0) {
        setSceneNote('Stok lokal harian gang sudah terjual habis hari ini (tidak memakan slot).');
        return;
      }
      setSubPanel((p) => (p === 'LOCAL_SHOP' ? 'NONE' : 'LOCAL_SHOP'));
      return;
    }

    if (act === 'PHOTO_SPOT') {
      const out = captureDayPhotoSpot(activeLoc.id);
      setSceneNote(out.summary);
      return;
    }

    if (act === 'CASE_CLUE') {
      if (!unsolvedCase) {
        setSceneNote('Belum ada Berkas Gang aktif untuk diselidiki (tidak memakan slot).');
        return;
      }
      const res = searchCaseClueDuringDay(activeLoc.id, unsolvedCase.caseId);
      setSceneNote(res.summary);
      return;
    }

    if (act === 'CHALLENGE_JAROT') {
      if (settings.rivalryEnabled === false) {
        setSceneNote('Fitur Lomba Rivalitas sedang dinonaktifkan di Pengaturan.');
        return;
      }
      if (day < 7 && !endlessMode) {
        setSceneNote('Bang Jarot baru membuka arena Lomba Servis mulai Hari ke-7 (atau Endless Mode).');
        return;
      }
      if (markJarotDayChallengeUsed(activeLoc.id)) {
        setRivalDayOpen(true);
      }
    }
  };

  const activeMiniDef = activeDayMiniGame
    ? getMiniGameDefinition(activeDayMiniGame.moduleType)
    : undefined;

  return (
    <main className="flex-1 min-h-0 overflow-y-auto bg-[#0F1423] px-4 sm:px-6 lg:px-8 py-4 flex flex-col gap-4">
      <header className="w-full max-w-6xl mx-auto ms-panel flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 ms-text-body font-bold text-[#F5A623]">
              {dayPhase.weather === 'CERAH' || dayPhase.weather === 'MENDUNG' ? (
                <Sun className="w-4 h-4 text-[#F5A623]" aria-hidden="true" />
              ) : (
                <CloudRain className="w-4 h-4 text-[#4EF0D0]" aria-hidden="true" />
              )}
              <span>Keliling Gang (Siang · Hari ke-{day})</span>
            </span>
            <span className="ms-badge ms-tone-info">{weatherMeta.label}</span>
          </div>
          <p className="ms-text-caption font-mono text-[#EAE4D3]/80">
            {weatherMeta.shortNote} · Fase ini 100% opsional tanpa penalti bila dilewati.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="px-3 py-1.5 rounded-lg bg-[#0F1423] border border-[#F5A623]/40 ms-text-caption font-mono">
            <span className="text-[#EAE4D3]/80">Jatah Siang: </span>
            <strong className="text-[#F5A623]">
              {slotsLeft}/{dayPhase.slotsMax} Slot
            </strong>
          </div>
          <button
            type="button"
            onClick={skipDayPhaseToMorningPrep}
            className="ms-btn ms-btn-primary ms-text-body shadow"
          >
            <span>Langsung ke Sore</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {festivalState?.activeFestivalId && FESTIVALS_BY_ID[festivalState.activeFestivalId] && (
        <div className="w-full max-w-6xl mx-auto ms-panel ms-9slice-inset p-3 flex flex-wrap items-center justify-between gap-2">
          <span className="ms-text-body font-bold ms-text-amber">
            🎊 {FESTIVALS_BY_ID[festivalState.activeFestivalId].name} Berlangsung
          </span>
          <span className="ms-text-caption ms-text-cream">
            {FESTIVALS_BY_ID[festivalState.activeFestivalId].crossSystemLinks.dayPhaseHint}
          </span>
        </div>
      )}

      <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[330px_1fr] gap-4 items-start">
        <aside
          aria-label="Simpul lokasi gang siang hari"
          className="ms-panel p-3.5 space-y-2"
        >
          <div className="flex items-center justify-between ms-text-caption font-mono text-[#4EF0D0] pb-1 border-b border-[#EAE4D3]/10">
            <span className="inline-flex items-center gap-1.5 font-bold">
              <Compass className="w-4 h-4" aria-hidden="true" />
              <span>Sudut Gang ({locations.length} Lokasi)</span>
            </span>
            <span className="ms-text-caption text-[#EAE4D3]/75">Kunjungan Gratis</span>
          </div>

          <div className="space-y-1.5 max-h-[460px] overflow-y-auto pr-1">
            {locations.map(({ spec, accessible, closedReason }) => {
              const isSelected = spec.id === activeLoc.id;
              const visited = dayPhase.visitedLocationIds.includes(spec.id);
              const hasDeliveryTarget = readyOrders.some(
                (o) => getDeliveryLocationForCustomer(o.customerId) === spec.id
              );
              return (
                <button
                  key={spec.id}
                  type="button"
                  disabled={!accessible}
                  title={closedReason ?? spec.subtitle}
                  onClick={() => handleSelectLocation(spec.id)}
                  className={`w-full text-left p-2.5 rounded-lg border text-xs transition-colors ${
                    !accessible
                      ? 'bg-[#0C101B] border-[#EAE4D3]/10 text-[#EAE4D3]/40 cursor-not-allowed'
                      : isSelected
                        ? 'bg-[#1E5631]/75 border-[#4EF0D0] text-[#EAE4D3]'
                        : 'bg-[#0F1423] border-[#EAE4D3]/15 text-[#EAE4D3]/85 hover:border-[#F5A623]'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold inline-flex items-center gap-1.5 truncate">
                      {!accessible ? (
                        <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />
                      ) : (
                        <MapPin className="w-3 h-3 shrink-0 text-[#F5A623]" aria-hidden="true" />
                      )}
                      <span className="truncate">{spec.name}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 shrink-0">
                      {hasDeliveryTarget && (
                        <span className="text-[9px] font-mono px-1 rounded bg-[#F5A623] text-[#0F1423] font-bold">
                          Antar
                        </span>
                      )}
                      {visited && (
                        <span className="text-[10px] font-mono text-[#4EF0D0]">
                          ✓
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="text-[10px] font-mono text-[#EAE4D3]/65 mt-0.5 truncate">
                    {!accessible ? 'Berteduh saat hujan deras' : spec.subtitle}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        <section className="space-y-3 min-w-0">
          <div className="rounded-xl border border-[#F5A623]/35 bg-[#161B2C] overflow-hidden">
            <div
              key={activeLoc.id}
              className={`relative h-[220px] sm:h-[260px] w-full bg-[#080B14] border-b border-[#EAE4D3]/15 ${
                settings.reduceMotion ? '' : 'animate-pop-in'
              }`}
            >
              <LocationSceneCanvas
                locationId={activeLoc.id}
                weather={dayPhase.weather}
                day={day}
                seed={seed}
                reduceMotion={settings.reduceMotion}
                onHotspotClick={(note) => setSceneNote(note)}
              />
              <div className="absolute top-3 left-3 px-2.5 py-1 rounded bg-[#0F1423]/85 border border-[#F5A623]/45 text-xs font-mono text-[#F5A623]">
                {activeLoc.name}
              </div>
            </div>

            <div className="p-4 space-y-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <h2 className="text-base font-bold text-[#EAE4D3]">{activeLoc.name}</h2>
                  <p className="text-xs text-[#EAE4D3]/80 mt-0.5">{activeLoc.description}</p>
                </div>
                <div className="text-[11px] font-mono text-[#4EF0D0] inline-flex items-center gap-1 shrink-0">
                  <Users className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    Sisa batas kas siang: {formatRupiah(dayPhase.dayEarningsCapRemaining)}
                  </span>
                </div>
              </div>

              <div
                aria-live="polite"
                className="rounded-lg bg-[#0F1423] border border-[#EAE4D3]/15 px-3 py-2 text-xs font-mono text-[#F5D67B]"
              >
                {sceneNote}
              </div>

              {/* Kejadian Siang Terbuka (maks 1/lokasi/hari, tanpa memakan slot) */}
              {activeLocationEvent && (
                <div className="rounded-lg border-2 border-[#F5A623]/65 bg-[#19223B] p-3.5 space-y-2.5 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-bold text-[#F5A623] inline-flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Momen Siang: {activeLocationEvent.title}</span>
                    </span>
                    <span className="text-[10px] font-mono text-[#4EF0D0]">Tanpa Pakai Slot</span>
                  </div>
                  <p className="text-[#EAE4D3]/90 leading-relaxed">
                    {activeLocationEvent.description}
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {activeLocationEvent.choices.map((ch) => (
                      <button
                        key={ch.id}
                        type="button"
                        onClick={() => {
                          const out = resolveDayEventChoice(
                            activeLoc.id,
                            activeLocationEvent.id,
                            ch.id
                          );
                          if (out) setSceneNote(out.outcomeText);
                        }}
                        className="text-left px-3 py-2 rounded bg-[#0F1423] border border-[#4EF0D0]/45 hover:border-[#F5A623] text-[#4EF0D0] font-semibold transition-colors"
                      >
                        {ch.label}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {activeLoc.activities.map((act) => {
                  const meta = DAY_ACTIVITY_META[act];
                  return (
                    <button
                      key={act}
                      type="button"
                      disabled={slotsLeft <= 0}
                      onClick={() => handleRunActivity(act)}
                      className="text-left p-3 rounded-lg bg-[#19223B] border border-[#4EF0D0]/35 hover:border-[#F5A623] flex flex-col justify-between gap-2 transition-colors disabled:opacity-45"
                    >
                      <div>
                        <div className="text-xs font-bold text-[#4EF0D0] flex items-center gap-1">
                          <Sparkles className="w-3 h-3 shrink-0" aria-hidden="true" />
                          <span>{meta.title}</span>
                        </div>
                        <p className="text-[11px] text-[#EAE4D3]/75 mt-1 leading-snug">
                          {meta.subtitle}
                        </p>
                      </div>
                      <span className="text-[10px] font-mono text-[#F5A623]">
                        {meta.costLabel}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Subpanel Belanja Lokal (-18%) */}
              {subPanel === 'LOCAL_SHOP' && (
                <div className="rounded-lg border border-[#4EF0D0]/45 bg-[#0F1423] p-3 space-y-2 text-xs font-mono">
                  <div className="flex items-center justify-between">
                    <span className="text-[#4EF0D0] font-bold inline-flex items-center gap-1.5">
                      <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Stok Lokal Gang Diskon 18% (1 Slot per Pembelian)</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setSubPanel('NONE')}
                      className="text-[#EAE4D3]/70 hover:text-[#F5A623]"
                    >
                      Tutup
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {localOfferEntries.map(([key, qty]) => {
                      const comp = COMPONENT_CATALOG[key];
                      const price = computeLocalShopPrice(key, marketPriceMultiplier);
                      return (
                        <button
                          key={key}
                          type="button"
                          disabled={slotsLeft <= 0 || money < price}
                          onClick={() => {
                            if (buyLocalDayComponent(activeLoc.id, key)) {
                              setSceneNote(
                                `Membeli ${comp.shortName} (+${comp.packSize} unit) seharga ${formatRupiah(price)}.`
                              );
                            }
                          }}
                          className="text-left p-2.5 rounded bg-[#161B2C] border border-[#EAE4D3]/20 hover:border-[#4EF0D0] disabled:opacity-45"
                        >
                          <div className="font-bold text-[#EAE4D3]">{comp.shortName}</div>
                          <div className="text-[10px] text-[#4EF0D0]">
                            +{comp.packSize} unit · Sisa {qty}×
                          </div>
                          <div className="text-[#F5A623] font-bold mt-1">
                            {formatRupiah(price)}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Subpanel Rute Antar Barang Titip */}
              {subPanel === 'DELIVER' && (
                <div className="rounded-lg border border-[#F5A623]/45 bg-[#0F1423] p-3 space-y-2 text-xs font-mono">
                  <div className="flex items-center justify-between">
                    <span className="text-[#F5A623] font-bold inline-flex items-center gap-1.5">
                      <Package className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Pilih Urutan Rute Barang READY untuk Diantar</span>
                    </span>
                    <button
                      type="button"
                      onClick={() => setSubPanel('NONE')}
                      className="text-[#EAE4D3]/70 hover:text-[#4EF0D0]"
                    >
                      Tutup
                    </button>
                  </div>
                  <div className="space-y-1.5">
                    {readyOrders.map((ord) => {
                      const destId = getDeliveryLocationForCustomer(ord.customerId);
                      const destName = DAY_LOCATIONS_BY_ID[destId]?.name ?? destId;
                      return (
                        <div
                          key={ord.orderId}
                          className="flex flex-wrap items-center justify-between gap-2 p-2 rounded bg-[#161B2C] border border-[#EAE4D3]/15"
                        >
                          <div>
                            <strong className="text-[#EAE4D3]">
                              {ord.deviceName} ({ord.customerName})
                            </strong>
                            <div className="text-[10px] text-[#4EF0D0]">
                              Tujuan alami: {destName} · Bayar dasar {formatRupiah(ord.basePay)}
                            </div>
                          </div>
                          <button
                            type="button"
                            disabled={slotsLeft <= 0}
                            onClick={() => {
                              const out = deliverOrderDuringDay(activeLoc.id, ord.orderId);
                              if (out) {
                                setSceneNote(out.summary);
                                setSubPanel('NONE');
                              }
                            }}
                            className="px-3 py-1.5 rounded bg-[#4EF0D0] text-[#0F1423] font-bold hover:brightness-110 disabled:opacity-45"
                          >
                            Antar Sekarang
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Log Aktivitas Hari Ini */}
              {dayPhase.activitiesCompletedToday.length > 0 && (
                <div className="pt-2 border-t border-[#EAE4D3]/10 space-y-1">
                  <div className="text-[11px] font-mono text-[#4EF0D0] font-bold">
                    Catatan Siang Hari Ini ({dayPhase.activitiesCompletedToday.length}):
                  </div>
                  <ul className="space-y-1 text-[11px] font-mono text-[#EAE4D3]/80">
                    {dayPhase.activitiesCompletedToday.map((actLog, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#4EF0D0] shrink-0 mt-0.5" />
                        <span>{actLog.summary}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </section>
      </div>

      {/* Mini-game Siang (SCAVENGE / HELP_NEIGHBOR) */}
      {activeDayMiniGame && activeMiniDef && (
        <MiniGameShell
          key={`day_mg_${activeDayMiniGame.purpose}_${dayPhase.slotsUsed}`}
          definition={activeMiniDef}
          module={{
            id: `day_${activeDayMiniGame.purpose}_${day}_${dayPhase.slotsUsed}`,
            label: activeDayMiniGame.label,
            type: activeDayMiniGame.moduleType,
            variant: activeDayMiniGame.variant,
            moduleSeed: seed + day * 107 + dayPhase.slotsUsed * 29,
            position: { x: 50, y: 50 },
            difficulty: 1,
            isDiagnosed: true,
            isCompleted: false,
            accuracyScore: 0,
          }}
          isPractice={true}
          ghostEligible={false}
          onComplete={(res) => {
            if (activeDayMiniGame.purpose === 'SCAVENGE') {
              const scvOut = completeDayScavengeActivity(
                activeLoc.id,
                res.accuracy,
                (activeDayMiniGame.variant as 'TUMPUKAN_KARDUS' | 'GOT_KERING' | 'LACI_KIOS') ??
                  'TUMPUKAN_KARDUS'
              );
              if (scvOut) setSceneNote(scvOut.summary);
            } else {
              const helpOut = completeDayNeighborHelp(activeLoc.id, res.accuracy);
              if (helpOut) setSceneNote(helpOut.summary);
            }
          }}
          onClose={() => setActiveDayMiniGame(null)}
        />
      )}

      {rivalDayOpen && (
        <Suspense fallback={null}>
          <RivalMatchModal
            isOpen={rivalDayOpen}
            onClose={() => setRivalDayOpen(false)}
          />
        </Suspense>
      )}
    </main>
  );
}
