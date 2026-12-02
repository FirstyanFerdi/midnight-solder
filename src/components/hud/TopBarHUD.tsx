import { BookOpen, Camera, CloudRain, Disc3, Flame, Layers, Palette, Pause, Play, Settings, Sparkles, Star, Trophy, Wrench } from 'lucide-react';
import {
  ICON_CLOCK_SPRITE,
  ICON_COIN_SPRITE,
  ICON_REP_SPRITE,
} from '../../art/sprites/foundationSprites';
import { ACHIEVEMENTS } from '../../data/achievements';
import { MEMORY_FRAGMENTS } from '../../data/memories';
import { MUSIC_CASSETTES_BY_ID } from '../../data/musicTracks';
import { NIGHT_CARDS_BY_ID } from '../../data/nightCards';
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
}

export function TopBarHUD({
  onOpenSettings,
  onOpenJournal,
  onOpenSpecialization,
  onOpenAlbum,
  onOpenDecor,
  onOpenAchievements,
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
  const flow = useGameStore((s) => s.flow);
  const starsWorkshop = useGameStore((s) => s.starsWorkshop);
  const ngPlusCount = useGameStore((s) => s.ngPlusCount);
  const dailyShiftState = useGameStore((s) => s.dailyShiftState);
  const activeNightCardId = useGameStore((s) => s.activeNightCardId);
  const activeNightCard = activeNightCardId ? NIGHT_CARDS_BY_ID[activeNightCardId] : null;
  const settings = useGameStore((s) => s.settings);
  const flowBonusPercent = Math.round(getFlowTipMultiplierBonus(flow, settings.zenMode) * 100);
  const queueCount = useGameStore((s) => s.queue.length);
  const readyCount = useGameStore(
    (s) => s.activeOrders.filter((o) => o.status === 'READY').length
  );

  const toggleViewMode = useGameStore((s) => s.toggleViewMode);
  const togglePause = useGameStore((s) => s.togglePause);
  const updateSettings = useGameStore((s) => s.updateSettings);

  return (
    <header className="h-16 px-5 border-b-2 border-[#080B14] bg-[#0F1423]/95 flex items-center justify-between gap-4 shrink-0 shadow-md">
      <div className="flex items-center gap-5">
        <div>
          <div className="text-sm font-mono uppercase tracking-wider text-[#4EF0D0] leading-none flex items-center gap-1.5">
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
          <div className="text-sm font-bold text-[#F5A623] flex items-center gap-1.5 mt-0.5">
            <CloudRain className="w-4 h-4 text-[#4EF0D0]" aria-hidden="true" />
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

        <div className="h-8 w-px bg-[#EAE4D3]/15" />

        <div className="flex items-center gap-2 text-sm">
          <SpriteIcon sprite={ICON_COIN_SPRITE} scale={1} />
          <span className="text-[#EAE4D3]/75">{ID_STRINGS.hud.moneyLabel}:</span>
          <span className="font-mono font-bold text-[#F5A623]">{formatRupiah(money)}</span>
        </div>

        <div className="flex items-center gap-2 text-sm">
          <SpriteIcon sprite={ICON_REP_SPRITE} scale={1} />
          <span className="text-[#EAE4D3]/75">{ID_STRINGS.hud.reputationLabel}:</span>
          <span className="font-mono font-bold text-[#4EF0D0]">{reputation}</span>
        </div>

        <div
          className="hidden lg:flex items-center gap-1.5 px-2 py-1 rounded border border-[#F5A623]/35 bg-[#1A3B3A]/60 text-xs font-mono"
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
            {[1, 2, 3, 4, 5].map((lv) => (
              <span
                key={lv}
                className={`w-1.5 h-3 rounded-sm transition-colors ${
                  lv <= flow ? 'bg-[#F5A623]' : 'bg-[#EAE4D3]/15'
                }`}
              />
            ))}
          </div>
          <span className="text-[#EAE4D3]/80">
            {flow}/5{flowBonusPercent > 0 ? ` +${flowBonusPercent}%` : ''}
          </span>
        </div>

        {phase === 'NIGHT_SHIFT' && (
          <>
            <div className="h-8 w-px bg-[#EAE4D3]/15" />
            <div className="text-sm font-mono flex items-center gap-2.5">
              <span className="px-2 py-0.5 rounded bg-[#1A3B3A] border border-[#4EF0D0]/35 inline-flex items-center gap-1.5">
                <SpriteIcon sprite={ICON_CLOCK_SPRITE} scale={1} />
                {ID_STRINGS.hud.queueLabel}: {queueCount}/3
              </span>
              {readyCount > 0 && (
                <span className="px-2 py-0.5 rounded bg-[#1E5631] border border-[#4EF0D0]/60 text-[#4EF0D0]">
                  {ID_STRINGS.hud.ordersReadyLabel}: {readyCount}
                </span>
              )}
            </div>
          </>
        )}
      </div>

      <div className="flex items-center gap-3">
        {phase === 'NIGHT_SHIFT' && (
          <>
            <FocusCoffeeWidget />

            <ClockWidget
              clockMinutes={clockMinutes}
              viewMode={viewMode}
              zenMode={settings.zenMode}
              isPaused={isPaused}
            />

            <button
              type="button"
              onClick={togglePause}
              className={`px-2.5 py-1.5 rounded border text-xs font-mono inline-flex items-center gap-1.5 transition-colors ${
                isPaused
                  ? 'bg-[#E05A47]/25 border-[#E05A47] text-[#E05A47]'
                  : 'bg-[#1A3B3A]/70 border-[#EAE4D3]/20 hover:border-[#F5A623]'
              }`}
              title={ID_STRINGS.hud.pauseHint}
            >
              {isPaused ? <Play className="w-3.5 h-3.5" /> : <Pause className="w-3.5 h-3.5" />}
              <span>Space</span>
            </button>

            <button
              type="button"
              onClick={toggleViewMode}
              className="px-3.5 py-1.5 rounded bg-[#F5A623] text-[#0F1423] font-bold text-sm inline-flex items-center gap-1.5 hover:brightness-110 transition-transform active:scale-95"
            >
              <Wrench className="w-4 h-4" />
              <span>
                {viewMode === 'COUNTER' ? ID_STRINGS.hud.toWorkbench : ID_STRINGS.hud.toCounter}
              </span>
            </button>
          </>
        )}

        <button
          type="button"
          onClick={() => updateSettings({ zenMode: !settings.zenMode })}
          title={ID_STRINGS.hud.zenTooltip}
          className={`px-2.5 py-1.5 rounded border text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
            settings.zenMode
              ? 'bg-[#4EF0D0]/20 border-[#4EF0D0] text-[#4EF0D0]'
              : 'bg-transparent border-[#EAE4D3]/25 text-[#EAE4D3]/75 hover:border-[#4EF0D0]/60'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>{ID_STRINGS.hud.zenActive}</span>
        </button>

        <button
          type="button"
          onClick={onOpenSpecialization}
          title="Buka Level Bengkel & Spesialisasi"
          className="px-2 py-1 rounded border border-[#4EF0D0]/40 bg-[#1A3B3A]/70 text-xs font-mono hover:border-[#F5A623] inline-flex items-center gap-1.5"
        >
          <span className="text-[#4EF0D0] font-bold">Lv.{level}</span>
          {skillPoints > 0 && (
            <span className="px-1 rounded bg-[#F5A623] text-[#0F1423] text-[10px] font-bold">
              +{skillPoints}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenAlbum}
          title="Buka Buku Album Kenangan"
          className="px-2 py-1.5 rounded border border-[#EAE4D3]/25 text-xs inline-flex items-center gap-1 hover:border-[#F5A623] transition-colors"
        >
          <Camera className="w-3.5 h-3.5 text-[#F5A623]" aria-hidden="true" />
          <span>{memoriesCount}/{MEMORY_FRAGMENTS.length}</span>
        </button>

        <button
          type="button"
          onClick={onOpenDecor}
          title="Mode Dekorasi & Toko Bintang Bengkel"
          className="px-2 py-1.5 rounded border border-[#EAE4D3]/25 text-xs inline-flex items-center gap-1 hover:border-[#4EF0D0] transition-colors"
        >
          <Palette className="w-3.5 h-3.5 text-[#4EF0D0]" aria-hidden="true" />
          <span className="hidden 2xl:inline">Dekor</span>
          {starsWorkshop > 0 && (
            <span className="px-1 rounded bg-[#F5A623]/20 text-[#F5A623] font-mono text-[10px] inline-flex items-center gap-0.5">
              <Star className="w-2.5 h-2.5 fill-[#F5A623]" aria-hidden="true" />
              {starsWorkshop}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={onOpenAchievements}
          title={`Lencana (${achievementsCount}/${ACHIEVEMENTS.length}) & Statistik`}
          className="px-2 py-1.5 rounded border border-[#EAE4D3]/25 text-xs inline-flex items-center gap-1 hover:border-[#F5A623] transition-colors"
        >
          <Trophy className="w-3.5 h-3.5 text-[#F5A623]" aria-hidden="true" />
          <span>{achievementsCount}/{ACHIEVEMENTS.length}</span>
        </button>

        {ownedUpgrades.includes('pemutar_lofi') && unlockedTracks.length > 1 && (
          <button
            type="button"
            onClick={() => {
              const idx = unlockedTracks.indexOf(selectedTrack);
              const next = unlockedTracks[(idx + 1) % unlockedTracks.length];
              selectMusicTrack(next);
            }}
            title={`Kaset Aktif: ${MUSIC_CASSETTES_BY_ID[selectedTrack]?.title ?? selectedTrack} (Klik untuk ganti)`}
            className="hidden xl:inline-flex px-2 py-1.5 rounded border border-[#4EF0D0]/35 bg-[#1A3B3A]/70 text-xs font-mono items-center gap-1.5 hover:border-[#F5A623]"
          >
            <Disc3 className="w-3.5 h-3.5 text-[#4EF0D0]" aria-hidden="true" />
            <span>{MUSIC_CASSETTES_BY_ID[selectedTrack]?.title.split('—')[1]?.trim() ?? 'Lo-Fi'}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onOpenJournal}
          className="px-2.5 py-1.5 rounded border border-[#EAE4D3]/25 text-xs inline-flex items-center gap-1.5 hover:border-[#4EF0D0] transition-colors"
        >
          <BookOpen className="w-4 h-4 text-[#4EF0D0]" />
          <span>{ID_STRINGS.hud.journalButton}</span>
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          className="px-2.5 py-1.5 rounded border border-[#EAE4D3]/25 text-xs inline-flex items-center gap-1.5 hover:border-[#F5A623] transition-colors"
        >
          <Settings className="w-4 h-4 text-[#F5A623]" />
          <span>{ID_STRINGS.hud.settingsButton}</span>
        </button>
      </div>
    </header>
  );
}
