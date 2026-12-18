import { useState } from 'react';
import {
  ArrowRight,
  CloudRain,
  Compass,
  Lock,
  MapPin,
  Sparkles,
  Sun,
  Users,
} from 'lucide-react';
import { DAY_PHASE_BALANCE } from '../../data/balance';
import { DAY_LOCATIONS_BY_ID } from '../../data/dayLocations';
import {
  DAY_ACTIVITY_META,
  DAY_WEATHER_META,
  getAvailableDayLocations,
} from '../../engine/DayPhaseEngine';
import { useGameStore } from '../../store/useGameStore';
import { DayActivityType, DayLocationId } from '../../types/game';
import { formatRupiah } from '../../utils/format';
import { LocationSceneCanvas } from './LocationSceneCanvas';

export function DayPhaseView() {
  const day = useGameStore((s) => s.day);
  const seed = useGameStore((s) => s.seed);
  const settings = useGameStore((s) => s.settings);
  const endlessMode = useGameStore((s) => s.endlessMode);
  const seasonsProgress = useGameStore((s) => s.seasonsProgress);
  const dayPhase = useGameStore((s) => s.dayPhase);
  const visitDayNode = useGameStore((s) => s.visitDayNode);
  const skipDayPhaseToMorningPrep = useGameStore((s) => s.skipDayPhaseToMorningPrep);

  const [sceneNote, setSceneNote] = useState<string>(
    'Klik titik lokasi di peta gang atau tekan Tab + Enter. Mengunjungi lokasi gratis; hanya aktivitas memakai 1 slot.'
  );

  const locations = getAvailableDayLocations({
    weather: dayPhase.weather,
    seasonActive: Boolean(seasonsProgress.activeSeasonId),
    endlessMode,
  });

  const activeLocId: DayLocationId =
    dayPhase.currentLocationId && DAY_LOCATIONS_BY_ID[dayPhase.currentLocationId]
      ? dayPhase.currentLocationId
      : 'kedai_sari';
  const activeEntry =
    locations.find((l) => l.spec.id === activeLocId) ?? locations[0];
  const activeLoc = activeEntry.spec;
  const slotsLeft = Math.max(0, dayPhase.slotsMax - dayPhase.slotsUsed);
  const weatherMeta = DAY_WEATHER_META[dayPhase.weather];

  const handleSelectLocation = (locId: DayLocationId) => {
    const ok = visitDayNode(locId);
    if (ok) {
      const meta = DAY_LOCATIONS_BY_ID[locId];
      setSceneNote(`Kamu berjalan santai ke ${meta.name}. Pilih aktivitas atau sapa warga setempat.`);
    }
  };

  const handleActivityPreviewClick = (act: DayActivityType) => {
    const meta = DAY_ACTIVITY_META[act];
    setSceneNote(
      `${meta.title} siap dijalankan di ${activeLoc.name} (${slotsLeft} slot tersisa hari ini).`
    );
  };

  return (
    <main className="flex-1 min-h-0 overflow-y-auto bg-[#0F1423] px-4 sm:px-6 lg:px-8 py-4 flex flex-col gap-4">
      {/* Header Siang Hari + Tombol Langsung ke Sore (Selalu Tersedia) */}
      <header className="w-full max-w-6xl mx-auto rounded-xl border border-[#4EF0D0]/35 bg-[#161B2C] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-0.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-sm font-bold text-[#F5A623]">
              {dayPhase.weather === 'CERAH' || dayPhase.weather === 'MENDUNG' ? (
                <Sun className="w-4 h-4 text-[#F5A623]" aria-hidden="true" />
              ) : (
                <CloudRain className="w-4 h-4 text-[#4EF0D0]" aria-hidden="true" />
              )}
              <span>Keliling Gang (Siang · Hari ke-{day})</span>
            </span>
            <span className="px-2 py-0.5 rounded bg-[#0F1423] border border-[#4EF0D0]/40 text-[11px] font-mono text-[#4EF0D0]">
              {weatherMeta.label}
            </span>
          </div>
          <p className="text-xs font-mono text-[#EAE4D3]/75">
            {weatherMeta.shortNote} · Fase ini 100% opsional tanpa penalti bila dilewati.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="px-3 py-1.5 rounded-lg bg-[#0F1423] border border-[#F5A623]/40 text-xs font-mono">
            <span className="text-[#EAE4D3]/70">Jatah Siang: </span>
            <strong className="text-[#F5A623]">
              {slotsLeft}/{dayPhase.slotsMax} Slot
            </strong>
          </div>
          <button
            type="button"
            onClick={skipDayPhaseToMorningPrep}
            className="min-h-[38px] px-4 py-2 rounded-lg bg-[#F5A623] text-[#0F1423] font-bold text-xs sm:text-sm inline-flex items-center gap-1.5 hover:brightness-110 shadow"
          >
            <span>Langsung ke Sore</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </header>

      {/* Grid Utama: Peta Simpul Gang (Kiri) + Adegan Lokasi & Aktivitas (Kanan) */}
      <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-[330px_1fr] gap-4 items-start">
        <aside
          aria-label="Simpul lokasi gang siang hari"
          className="rounded-xl border border-[#EAE4D3]/15 bg-[#161B2C] p-3.5 space-y-2"
        >
          <div className="flex items-center justify-between text-xs font-mono text-[#4EF0D0] pb-1 border-b border-[#EAE4D3]/10">
            <span className="inline-flex items-center gap-1.5 font-bold">
              <Compass className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Sudut Gang ({locations.length} Lokasi)</span>
            </span>
            <span className="text-[10px] text-[#EAE4D3]/65">Kunjungan Gratis</span>
          </div>

          <div className="space-y-1.5 max-h-[460px] overflow-y-auto pr-1">
            {locations.map(({ spec, accessible, closedReason }) => {
              const isSelected = spec.id === activeLoc.id;
              const visited = dayPhase.visitedLocationIds.includes(spec.id);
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
                    {visited && (
                      <span className="text-[10px] font-mono text-[#4EF0D0] shrink-0">
                        Dikunjungi
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] font-mono text-[#EAE4D3]/65 mt-0.5 truncate">
                    {!accessible ? 'Berteduh saat hujan deras' : spec.subtitle}
                  </div>
                </button>
              );
            })}
          </div>
        </aside>

        {/* Panggung Kanvas Lokasi Siang + Aktivitas */}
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
                  <span>Batas kas siang: {formatRupiah(DAY_PHASE_BALANCE.dailyEarningsCap)}</span>
                </div>
              </div>

              <div
                aria-live="polite"
                className="rounded-lg bg-[#0F1423] border border-[#EAE4D3]/15 px-3 py-2 text-xs font-mono text-[#F5D67B]"
              >
                {sceneNote}
              </div>

              {/* Aktivitas di Lokasi Terpilih */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                {activeLoc.activities.map((act) => {
                  const meta = DAY_ACTIVITY_META[act];
                  return (
                    <button
                      key={act}
                      type="button"
                      disabled={slotsLeft <= 0}
                      onClick={() => handleActivityPreviewClick(act)}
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
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
