import { Award, BookOpen, Camera, CloudRain, Disc3, FileSearch, Flame, Layers, MapPin, Palette, Pause, Play, Settings, Sparkles, Star, Swords, Trophy, Wrench } from 'lucide-react';
import {
  ICON_CLOCK_SPRITE,
  ICON_COIN_SPRITE,
  ICON_REP_SPRITE,
} from '../../art/sprites/foundationSprites';
import { ACHIEVEMENTS } from '../../data/achievements';
import { MEMORY_FRAGMENTS } from '../../data/memories';
import { MUSIC_CASSETTES_BY_ID } from '../../data/musicTracks';
import { NIGHT_CARDS_BY_ID } from '../../data/nightCards';
import { classifyAmbienceTier, AMBIENCE_TIERS } from '../../engine/AmbienceEngine';
import { getFlowTipMultiplierBonus } from '../../engine/FlowEngine';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { formatRupiah } from '../../utils/format';
import { SpriteIcon } from '../common/SpriteIcon';
import { ClockWidget } from './ClockWidget';
import { FocusCoffeeWidget } from './FocusCoffeeWidget';

interface TopBarHUDProps {
  onOpenSettings: () => void;
  onOpenJournal: () => void;
  onOpenSpecialization: () => void;
  onOpenAlbum: () => void;
  onOpenDecor: () => void;
  onOpenAchievements: () => void;
  onOpenPractice: () => void;
  onOpenNeighborhood?: () => void;
  onOpenTapeDeck?: () => void;
  onOpenAmbience?: () => void;
  onOpenCases?: () => void;
  onOpenRival?: () => void;
  onOpenPhotoMode?: () => void;
  onOpenExhibition?: () => void;
}

export function TopBarHUD({
  onOpenSettings,
  onOpenJournal,
  onOpenSpecialization,
  onOpenAlbum,
  onOpenDecor,
  onOpenAchievements,
  onOpenPractice,
  onOpenNeighborhood,
  onOpenTapeDeck,
  onOpenAmbience,
  onOpenCases,
  onOpenRival,
  onOpenPhotoMode,
  onOpenExhibition,
}: TopBarHUDProps) {
  const day = useGameStore((s) => s.day);
  const phase = useGameStore((s) => s.phase);
  const viewMode = useGameStore((s) => s.viewMode);
  const clockMinutes = useGameStore((s) => s.clockMinutes);
  const isPaused = useGameStore((s) => s.isPaused);
  const weather = useGameStore((s) => s.weather);
  const money = useGameStore((s) => s.money);
  const reputation = useGameStore((s) => s.reputation);
  const level = useGameStore((s) => s.level);
  const skillPoints = useGameStore((s) => s.skillPoints);
  const memoriesCount = useGameStore((s) => s.memoriesUnlocked.length);
  const achievementsCount = useGameStore((s) => s.achievements.length);
  const ownedUpgrades = useGameStore((s) => s.ownedUpgrades);
  const unlockedTracks = useGameStore((s) => s.unlockedTracks);
  const selectedTrack = useGameStore((s) => s.selectedTrack);
  const selectMusicTrack = useGameStore((s) => s.selectMusicTrack);
  const tapesOwned = useGameStore((s) => s.tapesOwned);
  const activeTapeId = useGameStore((s) => s.activeTapeId);
  const activeCustomTape = activeTapeId
    ? tapesOwned.find((t) => t.id === activeTapeId) ?? null
    : null;
  const flow = useGameStore((s) => s.flow);
  const ambienceScore = useGameStore((s) => s.ambienceScore);
  const ambienceTierId = classifyAmbienceTier(ambienceScore);
  const ambienceTier = AMBIENCE_TIERS[ambienceTierId];
  const starsWorkshop = useGameStore((s) => s.starsWorkshop);
  const ngPlusCount = useGameStore((s) => s.ngPlusCount);
  const dailyShiftState = useGameStore((s) => s.dailyShiftState);
  const activeNightCardId = useGameStore((s) => s.activeNightCardId);
  const activeNightCard = activeNightCardId ? NIGHT_CARDS_BY_ID[activeNightCardId] : null;
  const settings = useGameStore((s) => s.settings);
  const endlessMode = useGameStore((s) => s.endlessMode);
  const activeTargets = useGameStore((s) => s.activeTargets);
  const unreadMailCount = useGameStore((s) => s.mailbox.unreadIds.length);
  const activeCasesCount = useGameStore((s) => s.activeCases.length);
  const rivalPlayedCount = useGameStore((s) => s.rivalState.matchesPlayed);
  const showAll = Boolean(settings.showAllFeatures) || endlessMode || ngPlusCount > 0;
  const bookHasCalmDot =
    unreadMailCount > 0 || activeTargets.some((t) => t.completed && !t.claimed);
  const canShowSpec = showAll || day >= 2 || level >= 2;
  const canShowMemories = showAll || day >= 2;
  const canShowDecor = showAll || day >= 3;
  const canShowAmbience = showAll || day >= 4;
  const canShowCases = showAll || day >= 4 || activeCasesCount > 0;
  const canShowGangMap = showAll || day >= 6;
  const canShowTapeDeck = showAll || day >= 7;
  const canShowRival =
    settings.rivalryEnabled !== false && (showAll || day >= 7 || rivalPlayedCount > 0);
  const canShowPhoto = showAll || day >= 3;
  const canShowExhibition = showAll || day >= 7;
  const flowBonusPercent = Math.round(getFlowTipMultiplierBonus(flow, settings.zenMode) * 100);
  const queueCount = useGameStore((s) => s.queue.length);
  const readyCount = useGameStore(
    (s) => s.activeOrders.filter((o) => o.status === 'READY').length
  );

  const toggleViewMode = useGameStore((s) => s.toggleViewMode);
  const togglePause = useGameStore((s) => s.togglePause);
  const updateSettings = useGameStore((s) => s.updateSettings);

  return (
    <header className="min-h-[56px] px-3 lg:px-5 py-1.5 border-b-2 border-[#080B14] bg-[#0F1423]/95 flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 shrink-0 shadow-md z-20">
      <div className="flex flex-wrap items-center gap-2.5 lg:gap-3.5 min-w-0">
        <div className="shrink-0">
          <div className="text-xs font-mono uppercase tracking-wider text-[#4EF0D0] leading-none flex items-center gap-1.5">
            <span>
              {dailyShiftState?.active
                ? `Shift ${dailyShiftState.nightIndex}/3`
                : `${ID_STRINGS.hud.dayLabel} ${day}`}
            </span>
            {ngPlusCount > 0 && !dailyShiftState?.active && (
              <span className="px-1 py-0.5 rounded bg-[#F5A623]/20 text-[#F5A623] text-[10px]">
                NG+{ngPlusCount}
              </span>
            )}
          </div>
          <div className="text-xs font-bold text-[#F5A623] flex items-center gap-1.5 mt-0.5">
            <CloudRain className="w-3.5 h-3.5 text-[#4EF0D0] shrink-0" aria-hidden="true" />
            <span>{ID_STRINGS.weather[weather]}</span>
            {activeNightCard && (
              <span
                title={`${activeNightCard.name}: ${activeNightCard.upsideText} | ${activeNightCard.downsideText}`}
                className="hidden xl:inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#1A3B3A] border border-[#4EF0D0]/40 text-[10px] font-mono text-[#4EF0D0]"
              >
                <Layers className="w-3 h-3" aria-hidden="true" />
                {activeNightCard.name}
              </span>
            )}
          </div>
        </div>

        <div className="h-6 w-px bg-[#EAE4D3]/15 hidden sm:block" />

        <div className="flex items-center gap-1.5 text-xs sm:text-sm shrink-0" title={ID_STRINGS.hud.moneyLabel}>
          <SpriteIcon sprite={ICON_COIN_SPRITE} scale={1} />
          <span className="text-[#EAE4D3]/75 hidden 2xl:inline">{ID_STRINGS.hud.moneyLabel}:</span>
          <span className="font-mono font-bold text-[#F5A623]">{formatRupiah(money)}</span>
        </div>

        <div className="flex items-center gap-1.5 text-xs sm:text-sm shrink-0" title={ID_STRINGS.hud.reputationLabel}>
          <SpriteIcon sprite={ICON_REP_SPRITE} scale={1} />
          <span className="text-[#EAE4D3]/75 hidden 2xl:inline">{ID_STRINGS.hud.reputationLabel}:</span>
          <span className="font-mono font-bold text-[#4EF0D0]">{reputation}</span>
        </div>

        <div
          className="hidden md:flex items-center gap-1.5 px-2 py-1 rounded border border-[#F5A623]/35 bg-[#1A3B3A]/60 text-[11px] font-mono shrink-0"
          title={
            settings.zenMode
              ? `Aliran ${flow}/5 (Visual hangat saja di Zen Mode)`
              : `Aliran ${flow}/5 (+${flowBonusPercent}% bonus tip). Naik tiap Q >= 65.`
          }
          aria-label={`Meter Aliran ${flow} dari 5`}
        >
          <Flame
            className={`w-3.5 h-3.5 ${flow > 0 ? 'text-[#F5A623]' : 'text-[#EAE4D3]/40'}`}
            aria-hidden="true"
          />
          <div className="flex items-center gap-0.5">
            {[1, 2, 3, 4, 5].map((lv) => {
              const full = lv <= flow;
              const half = !full && flow >= lv - 0.5;
              return (
                <span
                  key={lv}
                  className={`w-1.5 h-2.5 rounded-sm transition-colors ${
                    full ? 'bg-[#F5A623]' : half ? 'bg-[#F5A623]/50' : 'bg-[#EAE4D3]/15'
                  }`}
                />
              );
            })}
          </div>
          <span className="text-[#EAE4D3]/85">
            {flow % 1 === 0 ? flow : flow.toFixed(1)}/5
            {flowBonusPercent > 0 ? ` +${flowBonusPercent}%` : ''}
          </span>
        </div>

        {onOpenAmbience && canShowAmbience && (
          <button
            type="button"
            onClick={onOpenAmbience}
            title={`Suasana Toko: ${ambienceTier.label} (${ambienceScore}/100) — Klik untuk lihat penyebab & tema`}
            aria-label={`Suasana Toko ${ambienceTier.label} skor ${ambienceScore}`}
            className="hidden sm:inline-flex items-center gap-1.5 px-2 py-1 rounded border border-[#EAE4D3]/20 bg-[#161B2C]/85 hover:border-[#F5A623] text-[11px] font-mono shrink-0 transition-colors"
          >
            <span
              className="w-2 h-2 rounded-full shrink-0"
              style={{ backgroundColor: ambienceTier.accentHex }}
              aria-hidden="true"
            />
            <span className="text-[#EAE4D3]/85">{ambienceTier.label}</span>
            <span className="font-bold text-[#F5A623]">{ambienceScore}</span>
          </button>
        )}

        {phase === 'NIGHT_SHIFT' && (
          <div className="text-xs font-mono flex items-center gap-1.5 shrink-0">
            <span
              title={ID_STRINGS.hud.queueLabel}
              className="px-2 py-1 rounded bg-[#1A3B3A] border border-[#4EF0D0]/35 inline-flex items-center gap-1"
            >
              <SpriteIcon sprite={ICON_CLOCK_SPRITE} scale={1} />
              <span className="hidden 2xl:inline">{ID_STRINGS.hud.queueLabel}:</span>
              <span>{queueCount}/3</span>
            </span>
            {readyCount > 0 && (
              <span className="px-2 py-1 rounded bg-[#1E5631] border border-[#4EF0D0]/60 text-[#4EF0D0] font-bold">
                {ID_STRINGS.hud.ordersReadyLabel}: {readyCount}
              </span>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center gap-1.5 lg:gap-2 justify-end">
        {phase === 'NIGHT_SHIFT' && (
          <div className="flex items-center gap-1.5">
            <FocusCoffeeWidget />

            <ClockWidget
              clockMinutes={clockMinutes}
              viewMode={viewMode}
              zenMode={settings.zenMode}
              isPaused={isPaused}
              size="pill"
            />

            <button
              type="button"
              onClick={togglePause}
              className={`min-h-[32px] px-2 py-1 rounded border text-xs font-mono inline-flex items-center gap-1 transition-colors ${
                isPaused
                  ? 'bg-[#E05A47]/25 border-[#E05A47] text-[#E05A47]'
                  : 'bg-[#1A3B3A]/70 border-[#EAE4D3]/20 hover:border-[#F5A623]'
              }`}
              title={ID_STRINGS.hud.pauseHint}
              aria-label="Jeda Waktu"
            >
              {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span className="hidden xl:inline">Space</span>
            </button>

            <button
              type="button"
              onClick={toggleViewMode}
              className="min-h-[32px] px-3 py-1 rounded bg-[#F5A623] text-[#0F1423] font-bold text-xs inline-flex items-center gap-1.5 hover:brightness-110 transition-transform active:scale-95 shrink-0"
            >
              <Wrench className="w-3.5 h-3.5 shrink-0" />
              <span>
                {viewMode === 'COUNTER' ? 'Meja Kerja' : 'Konter'}
              </span>
            </button>
          </div>
        )}

        <div className="flex items-center gap-1 rounded-lg bg-[#161B2C]/85 border border-[#EAE4D3]/15 p-0.5">
          <button
            type="button"
            onClick={() => updateSettings({ zenMode: !settings.zenMode })}
            title={ID_STRINGS.hud.zenTooltip}
            aria-label={ID_STRINGS.hud.zenActive}
            className={`min-h-[30px] px-2 py-1 rounded text-xs font-semibold inline-flex items-center gap-1 transition-colors ${
              settings.zenMode
                ? 'bg-[#4EF0D0]/20 text-[#4EF0D0]'
                : 'text-[#EAE4D3]/75 hover:text-[#4EF0D0]'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden 2xl:inline">{ID_STRINGS.hud.zenActive}</span>
          </button>

          {canShowSpec && (
            <button
              type="button"
              onClick={onOpenSpecialization}
              title="Buka Level Bengkel & Spesialisasi"
              className="min-h-[30px] px-2 py-1 rounded text-xs font-mono hover:bg-[#1A3B3A] inline-flex items-center gap-1"
            >
              <span className="text-[#4EF0D0] font-bold">Lv.{level}</span>
              {skillPoints > 0 && (
                <span className="px-1 rounded bg-[#F5A623] text-[#0F1423] text-[10px] font-bold">
                  +{skillPoints}
                </span>
              )}
            </button>
          )}

          {canShowMemories && (
            <button
              type="button"
              onClick={onOpenAlbum}
              title="Buka Buku Album Kenangan (Buku Teknisi)"
              className="min-h-[30px] px-2 py-1 rounded text-xs inline-flex items-center gap-1 hover:bg-[#1A3B3A] transition-colors"
            >
              <Camera className="w-3.5 h-3.5 text-[#F5A623]" aria-hidden="true" />
              <span className="font-mono">{memoriesCount}/{MEMORY_FRAGMENTS.length}</span>
            </button>
          )}

          {canShowDecor && (
            <button
              type="button"
              onClick={onOpenDecor}
              title="Mode Dekorasi, 6 Tema & Bintang Bengkel"
              aria-label="Dekorasi Toko"
              className="min-h-[30px] px-2 py-1 rounded text-xs inline-flex items-center gap-1 hover:bg-[#1A3B3A] transition-colors"
            >
              <Palette className="w-3.5 h-3.5 text-[#4EF0D0]" aria-hidden="true" />
              {starsWorkshop > 0 && (
                <span className="px-1 rounded bg-[#F5A623]/20 text-[#F5A623] font-mono text-[10px] inline-flex items-center gap-0.5">
                  <Star className="w-2.5 h-2.5 fill-[#F5A623]" aria-hidden="true" />
                  {starsWorkshop}
                </span>
              )}
            </button>
          )}

          <button
            type="button"
            onClick={onOpenAchievements}
            title={`Lencana (${achievementsCount}/${ACHIEVEMENTS.length}) & Statistik`}
            className="min-h-[30px] px-2 py-1 rounded text-xs inline-flex items-center gap-1 hover:bg-[#1A3B3A] transition-colors"
          >
            <Trophy className="w-3.5 h-3.5 text-[#F5A623]" aria-hidden="true" />
            <span className="font-mono">{achievementsCount}/{ACHIEVEMENTS.length}</span>
          </button>

          {onOpenTapeDeck && canShowTapeDeck && (
            <button
              type="button"
              onClick={onOpenTapeDeck}
              title={
                activeCustomTape
                  ? `Tape Deck · Sedang memutar: ${activeCustomTape.title}`
                  : 'Tape Deck · Studio Kaset Pita Kustom'
              }
              aria-label="Buka Tape Deck Studio Kaset"
              className={`min-h-[30px] px-2 py-1 rounded text-xs inline-flex items-center gap-1 hover:bg-[#1A3B3A] transition-colors ${
                activeCustomTape ? 'text-[#F5A623] bg-[#F5A623]/10' : 'text-[#4EF0D0]'
              }`}
            >
              <Disc3 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden 2xl:inline max-w-[90px] truncate">
                {activeCustomTape ? activeCustomTape.title : 'Tape Deck'}
              </span>
            </button>
          )}

          {onOpenCases && canShowCases && (
            <button
              type="button"
              onClick={onOpenCases}
              title="Papan Bukti Berkas Gang (Kasus Misteri)"
              aria-label="Buka Berkas Gang Kasus Misteri"
              className="min-h-[30px] px-2 py-1 rounded text-xs inline-flex items-center gap-1 hover:bg-[#1A3B3A] text-[#F5A623] transition-colors"
            >
              <FileSearch className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden 2xl:inline">Berkas</span>
              {activeCasesCount > 0 && (
                <span className="px-1 rounded bg-[#F5A623] text-[#0F1423] text-[10px] font-bold">
                  {activeCasesCount}
                </span>
              )}
            </button>
          )}

          {onOpenRival && canShowRival && (
            <button
              type="button"
              onClick={onOpenRival}
              title="Lomba Servis · Bengkel Bang Jarot"
              aria-label="Buka Lomba Servis Bang Jarot"
              className="min-h-[30px] px-2 py-1 rounded text-xs inline-flex items-center gap-1 hover:bg-[#1A3B3A] text-[#4EF0D0] transition-colors"
            >
              <Swords className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden 2xl:inline">Lomba</span>
            </button>
          )}

          {onOpenPhotoMode && canShowPhoto && (
            <button
              type="button"
              onClick={onOpenPhotoMode}
              title="Mode Foto Polaroid Bengkel"
              aria-label="Buka Mode Foto"
              className="min-h-[30px] px-2 py-1 rounded text-xs inline-flex items-center gap-1 hover:bg-[#1A3B3A] text-[#F5A623] transition-colors"
            >
              <Camera className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden 2xl:inline">Foto</span>
            </button>
          )}

          {onOpenExhibition && canShowExhibition && (
            <button
              type="button"
              onClick={onOpenExhibition}
              title="Pameran Gang (Kurasi 6 Karya)"
              aria-label="Buka Pameran Gang"
              className="min-h-[30px] px-2 py-1 rounded text-xs inline-flex items-center gap-1 hover:bg-[#1A3B3A] text-[#4EF0D0] transition-colors"
            >
              <Award className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span className="hidden 2xl:inline">Pameran</span>
            </button>
          )}

          {ownedUpgrades.includes('pemutar_lofi') && unlockedTracks.length > 1 && (
            <button
              type="button"
              onClick={() => {
                const idx = unlockedTracks.indexOf(selectedTrack);
                const next = unlockedTracks[(idx + 1) % unlockedTracks.length];
                selectMusicTrack(next);
              }}
              title={`Kaset Aktif: ${MUSIC_CASSETTES_BY_ID[selectedTrack]?.title ?? selectedTrack} (Klik untuk ganti)`}
              aria-label="Ganti Kaset Lo-Fi"
              className="hidden lg:inline-flex min-h-[30px] px-2 py-1 rounded text-xs font-mono items-center gap-1 hover:bg-[#1A3B3A] text-[#4EF0D0]"
            >
              <Disc3 className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}

          {onOpenNeighborhood && canShowGangMap && (
            <button
              type="button"
              onClick={onOpenNeighborhood}
              title="Peta Gang & Kehangatan Tetangga"
              aria-label="Peta Gang"
              className="min-h-[30px] px-2 py-1 rounded text-xs inline-flex items-center gap-1 hover:bg-[#1A3B3A] transition-colors"
            >
              <MapPin className="w-3.5 h-3.5 text-[#F5A623]" aria-hidden="true" />
              <span className="hidden 2xl:inline">Peta Gang</span>
            </button>
          )}

          <button
            type="button"
            onClick={onOpenPractice}
            title="Ruang Latihan & Penguasaan Modul"
            aria-label="Ruang Latihan"
            className="min-h-[30px] px-2 py-1 rounded text-xs inline-flex items-center gap-1 hover:bg-[#1A3B3A] transition-colors"
          >
            <Wrench className="w-3.5 h-3.5 text-[#4EF0D0]" aria-hidden="true" />
            <span className="hidden 2xl:inline">Latihan</span>
          </button>

          <button
            type="button"
            onClick={onOpenJournal}
            title="Buku Teknisi (Pintasan B): Papan Target, Tokoh, Kenangan, & Rekor"
            aria-label="Buku Teknisi"
            className="min-h-[30px] px-2 py-1 rounded text-xs inline-flex items-center gap-1 hover:bg-[#1A3B3A] transition-colors relative"
          >
            <BookOpen className="w-3.5 h-3.5 text-[#4EF0D0]" />
            <span className="hidden 2xl:inline">Buku Teknisi</span>
            {bookHasCalmDot && (
              <span
                className="w-1.5 h-1.5 rounded-full bg-[#F5A623]"
                aria-label="Catatan baru"
              />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            title={ID_STRINGS.hud.settingsButton}
            aria-label={ID_STRINGS.hud.settingsButton}
            className="min-h-[30px] px-2 py-1 rounded text-xs inline-flex items-center gap-1 hover:bg-[#1A3B3A] transition-colors"
          >
            <Settings className="w-3.5 h-3.5 text-[#F5A623]" />
            <span className="hidden 2xl:inline">{ID_STRINGS.hud.settingsButton}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
