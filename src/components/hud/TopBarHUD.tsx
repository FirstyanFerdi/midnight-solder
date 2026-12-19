import { useState, type ReactNode } from 'react';
import {
  Award,
  BookOpen,
  Camera,
  ChevronDown,
  ChevronUp,
  CloudRain,
  Disc3,
  FileSearch,
  Flame,
  HelpCircle,
  MapPin,
  Palette,
  Pause,
  Pin,
  Play,
  Search,
  Settings,
  Sparkles,
  Star,
  Swords,
  Trophy,
  Wrench,
} from 'lucide-react';
import {
  ICON_CLOCK_SPRITE,
  ICON_COIN_SPRITE,
  ICON_REP_SPRITE,
} from '../../art/sprites/foundationSprites';
import { ACHIEVEMENTS } from '../../data/achievements';
import { MEMORY_FRAGMENTS } from '../../data/memories';
import { MUSIC_CASSETTES_BY_ID } from '../../data/musicTracks';
import { NIGHT_CARDS_BY_ID } from '../../data/nightCards';
import { AMBIENCE_TIERS, classifyAmbienceTier } from '../../engine/AmbienceEngine';
import { getFlowTipMultiplierBonus } from '../../engine/FlowEngine';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { HUD_PIN_BY_ID, HUD_PIN_CATALOG, resolveHudPins, toggleHudPin, type HudPinId } from '../../ui/hudPins';
import { Z_LAYERS } from '../../ui/tokens';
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
  onOpenQuickJump?: () => void;
  onOpenShortcutHelp?: () => void;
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
  onOpenQuickJump,
  onOpenShortcutHelp,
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
  const queueCount = useGameStore((s) => s.queue.length);
  const readyCount = useGameStore(
    (s) => s.activeOrders.filter((o) => o.status === 'READY').length
  );

  const toggleViewMode = useGameStore((s) => s.toggleViewMode);
  const togglePause = useGameStore((s) => s.togglePause);
  const updateSettings = useGameStore((s) => s.updateSettings);

  const [trayOpen, setTrayOpen] = useState(false);

  const showAll = Boolean(settings.showAllFeatures) || endlessMode || ngPlusCount > 0;
  const bookHasCalmDot =
    unreadMailCount > 0 || activeTargets.some((t) => t.completed && !t.claimed);

  const canShowPin = (id: HudPinId): boolean => {
    switch (id) {
      case 'SPEC':
        return showAll || day >= 2 || level >= 2;
      case 'MEMORIES':
        return showAll || day >= 2;
      case 'DECOR':
        return showAll || day >= 3;
      case 'PHOTO':
        return Boolean(onOpenPhotoMode) && (showAll || day >= 3);
      case 'AMBIENCE':
        return Boolean(onOpenAmbience) && (showAll || day >= 4);
      case 'CASES':
        return Boolean(onOpenCases) && (showAll || day >= 4 || activeCasesCount > 0);
      case 'GANG_MAP':
        return Boolean(onOpenNeighborhood) && (showAll || day >= 6);
      case 'TAPE_DECK':
        return Boolean(onOpenTapeDeck) && (showAll || day >= 7);
      case 'RIVAL':
        return (
          Boolean(onOpenRival) &&
          settings.rivalryEnabled !== false &&
          (showAll || day >= 7 || rivalPlayedCount > 0)
        );
      case 'EXHIBITION':
        return Boolean(onOpenExhibition) && (showAll || day >= 7);
      default:
        return true;
    }
  };

  const triggerPinAction = (id: HudPinId) => {
    setTrayOpen(false);
    switch (id) {
      case 'BOOK':
        onOpenJournal();
        break;
      case 'PRACTICE':
        onOpenPractice();
        break;
      case 'SPEC':
        onOpenSpecialization();
        break;
      case 'MEMORIES':
        onOpenAlbum();
        break;
      case 'DECOR':
        onOpenDecor();
        break;
      case 'AMBIENCE':
        onOpenAmbience?.();
        break;
      case 'CASES':
        onOpenCases?.();
        break;
      case 'PHOTO':
        onOpenPhotoMode?.();
        break;
      case 'GANG_MAP':
        onOpenNeighborhood?.();
        break;
      case 'TAPE_DECK':
        onOpenTapeDeck?.();
        break;
      case 'RIVAL':
        onOpenRival?.();
        break;
      case 'EXHIBITION':
        onOpenExhibition?.();
        break;
      case 'ACHIEVEMENTS':
        onOpenAchievements();
        break;
      case 'SETTINGS':
        onOpenSettings();
        break;
    }
  };

  const getPinIconAndBadge = (id: HudPinId): { icon: ReactNode; badge?: string } => {
    switch (id) {
      case 'BOOK':
        return {
          icon: <BookOpen className="w-4 h-4 ms-text-cyan shrink-0" aria-hidden="true" />,
          badge: bookHasCalmDot ? '•' : undefined,
        };
      case 'PRACTICE':
        return { icon: <Wrench className="w-4 h-4 ms-text-cyan shrink-0" aria-hidden="true" /> };
      case 'SPEC':
        return {
          icon: <Sparkles className="w-4 h-4 ms-text-amber shrink-0" aria-hidden="true" />,
          badge: skillPoints > 0 ? `+${skillPoints}` : `Lv.${level}`,
        };
      case 'MEMORIES':
        return {
          icon: <Camera className="w-4 h-4 ms-text-amber shrink-0" aria-hidden="true" />,
          badge: `${memoriesCount}`,
        };
      case 'DECOR':
        return {
          icon: <Palette className="w-4 h-4 ms-text-cyan shrink-0" aria-hidden="true" />,
          badge: starsWorkshop > 0 ? `★${starsWorkshop}` : undefined,
        };
      case 'AMBIENCE':
        return {
          icon: <Star className="w-4 h-4 ms-text-amber shrink-0" aria-hidden="true" />,
          badge: `${ambienceScore}`,
        };
      case 'CASES':
        return {
          icon: <FileSearch className="w-4 h-4 ms-text-amber shrink-0" aria-hidden="true" />,
          badge: activeCasesCount > 0 ? `${activeCasesCount}` : undefined,
        };
      case 'PHOTO':
        return { icon: <Camera className="w-4 h-4 ms-text-amber shrink-0" aria-hidden="true" /> };
      case 'GANG_MAP':
        return { icon: <MapPin className="w-4 h-4 ms-text-amber shrink-0" aria-hidden="true" /> };
      case 'TAPE_DECK':
        return { icon: <Disc3 className="w-4 h-4 ms-text-cyan shrink-0" aria-hidden="true" /> };
      case 'RIVAL':
        return { icon: <Swords className="w-4 h-4 ms-text-cyan shrink-0" aria-hidden="true" /> };
      case 'EXHIBITION':
        return { icon: <Award className="w-4 h-4 ms-text-cyan shrink-0" aria-hidden="true" /> };
      case 'ACHIEVEMENTS':
        return {
          icon: <Trophy className="w-4 h-4 ms-text-amber shrink-0" aria-hidden="true" />,
          badge: `${achievementsCount}`,
        };
      case 'SETTINGS':
        return { icon: <Settings className="w-4 h-4 ms-text-amber shrink-0" aria-hidden="true" /> };
    }
  };

  const activePins = resolveHudPins(settings.hudPins);
  const flowBonusPercent = Math.round(getFlowTipMultiplierBonus(flow, settings.zenMode) * 100);

  return (
    <header
      className="relative px-3 lg:px-5 py-2 border-b-2 border-[#080B14] bg-[#0F1423]/95 shadow-md"
      style={{ zIndex: Z_LAYERS.hud }}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        {/* ZONA 1: Info Utama (min 14px HUD) */}
        <div
          data-testid="hud-zone-info"
          className="flex flex-wrap items-center gap-3 min-w-0 ms-text-hud"
        >
          <div className="shrink-0">
            <div className="ms-text-caption font-mono uppercase tracking-wider ms-text-cyan flex items-center gap-1.5">
              <span className="font-bold">
                {dailyShiftState?.active
                  ? `Shift ${dailyShiftState.nightIndex}/3`
                  : `${ID_STRINGS.hud.dayLabel} ${day}`}
              </span>
              {ngPlusCount > 0 && !dailyShiftState?.active && (
                <span className="ms-badge ms-tone-warning">NG+{ngPlusCount}</span>
              )}
            </div>
            <div className="ms-text-hud font-bold ms-text-amber flex items-center gap-1.5">
              <CloudRain className="w-4 h-4 ms-text-cyan shrink-0" aria-hidden="true" />
              <span>{ID_STRINGS.weather[weather]}</span>
            </div>
          </div>

          <div className="h-6 w-px bg-[#EAE4D3]/20 hidden sm:block" aria-hidden="true" />

          <div
            className="flex items-center gap-1.5 shrink-0 ms-text-hud"
            title={ID_STRINGS.hud.moneyLabel}
          >
            <SpriteIcon sprite={ICON_COIN_SPRITE} scale={1} />
            <span className="font-mono font-bold ms-text-amber">{formatRupiah(money)}</span>
          </div>

          <div
            className="flex items-center gap-1.5 shrink-0 ms-text-hud"
            title={ID_STRINGS.hud.reputationLabel}
          >
            <SpriteIcon sprite={ICON_REP_SPRITE} scale={1} />
            <span className="font-mono font-bold ms-text-cyan">{reputation}</span>
          </div>

          {phase === 'NIGHT_SHIFT' && (
            <>
              <div className="ms-text-caption font-mono flex items-center gap-1.5 shrink-0">
                <span
                  title={ID_STRINGS.hud.queueLabel}
                  className="px-2 py-1 rounded bg-[#1A3B3A] border border-[#4EF0D0]/35 inline-flex items-center gap-1"
                >
                  <SpriteIcon sprite={ICON_CLOCK_SPRITE} scale={1} />
                  <span>
                    {ID_STRINGS.hud.queueLabel} {queueCount}/3
                  </span>
                </span>
                {readyCount > 0 && (
                  <span className="ms-badge ms-tone-success">
                    {ID_STRINGS.hud.ordersReadyLabel}: {readyCount}
                  </span>
                )}
              </div>

              <ClockWidget
                clockMinutes={clockMinutes}
                viewMode={viewMode}
                zenMode={settings.zenMode}
                isPaused={isPaused}
                size="pill"
              />

              <FocusCoffeeWidget />
            </>
          )}
        </div>

        {/* ZONA 2: HUD Pin (maks 6 tombol cepat selalu terlihat jelas) */}
        <nav
          data-testid="hud-zone-pins"
          aria-label={ID_STRINGS.uiShell.hudPinTitle}
          className="flex flex-wrap items-center gap-1.5"
        >
          {activePins.map((pinId) => {
            if (!canShowPin(pinId)) return null;
            const meta = HUD_PIN_BY_ID[pinId];
            if (!meta) return null;
            const { icon, badge } = getPinIconAndBadge(pinId);
            return (
              <button
                key={pinId}
                type="button"
                onClick={() => triggerPinAction(pinId)}
                title={meta.label}
                aria-label={meta.label}
                className="ms-btn ms-btn-ghost ms-text-caption font-mono"
              >
                {icon}
                <span>{meta.shortLabel}</span>
                {badge && (
                  <span className="px-1.5 py-0.5 rounded bg-[#080B14] ms-text-amber font-bold">
                    {badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* ZONA 3: Aksi Cepat & Tray Status */}
        <div
          data-testid="hud-zone-actions"
          className="flex flex-wrap items-center gap-1.5 justify-end shrink-0"
        >
          {phase === 'NIGHT_SHIFT' && (
            <>
              <button
                type="button"
                onClick={togglePause}
                className={`ms-btn ms-text-caption font-mono ${
                  isPaused ? 'ms-btn-danger' : 'ms-btn-ghost'
                }`}
                title={ID_STRINGS.hud.pauseHint}
                aria-label={isPaused ? 'Lanjutkan Waktu' : 'Jeda Waktu'}
              >
                {isPaused ? (
                  <Play className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Pause className="w-4 h-4" aria-hidden="true" />
                )}
                <span>{isPaused ? 'Lanjut' : 'Jeda'}</span>
              </button>

              <button
                type="button"
                onClick={toggleViewMode}
                className="ms-btn ms-btn-primary ms-text-body"
              >
                <Wrench className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{viewMode === 'COUNTER' ? 'Meja Kerja (TAB)' : 'Konter (TAB)'}</span>
              </button>
            </>
          )}

          {onOpenQuickJump && (
            <button
              type="button"
              onClick={onOpenQuickJump}
              title={ID_STRINGS.uiShell.quickJumpTrigger}
              aria-label={ID_STRINGS.uiShell.quickJumpTrigger}
              className="ms-btn ms-btn-ghost ms-text-caption font-mono"
            >
              <Search className="w-4 h-4 ms-text-cyan" aria-hidden="true" />
              <span className="hidden xl:inline">Ctrl+K</span>
            </button>
          )}

          {onOpenShortcutHelp && (
            <button
              type="button"
              onClick={onOpenShortcutHelp}
              title={ID_STRINGS.uiShell.shortcutHelpTitle}
              aria-label={ID_STRINGS.uiShell.shortcutHelpTitle}
              className="ms-btn ms-btn-ghost ms-text-caption font-mono"
            >
              <HelpCircle className="w-4 h-4 ms-text-amber" aria-hidden="true" />
              <span>?</span>
            </button>
          )}

          <button
            type="button"
            aria-expanded={trayOpen}
            aria-label={ID_STRINGS.uiShell.trayStatusButton}
            onClick={() => setTrayOpen((v) => !v)}
            className="ms-btn ms-btn-secondary ms-text-caption font-mono"
          >
            <span>Status</span>
            <span className="ms-text-amber font-bold">
              {flow}/5 · {ambienceScore}
            </span>
            {trayOpen ? (
              <ChevronUp className="w-4 h-4" aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* TRAY STATUS: Indikator sekunder + Kaset + Zen + Atur 6 HUD Pin */}
      {trayOpen && (
        <div
          data-testid="hud-status-tray"
          className="mt-2 ms-panel ms-9slice-elevated space-y-3"
          style={{ zIndex: Z_LAYERS.overlay }}
        >
          <div className="grid grid-cols-1 md:grid-cols-4 gap-3 ms-text-body">
            <div className="ms-panel ms-9slice-inset space-y-1">
              <div className="ms-text-caption font-mono ms-text-secondary flex items-center gap-1.5">
                <Flame className="w-4 h-4 ms-text-amber" aria-hidden="true" />
                <span>Aliran Kombo</span>
              </div>
              <div className="font-mono font-bold ms-text-amber">
                Tingkat {flow % 1 === 0 ? flow : flow.toFixed(1)}/5{' '}
                {flowBonusPercent > 0 ? `(+${flowBonusPercent}% tip)` : '(Zen)'}
              </div>
            </div>

            <div className="ms-panel ms-9slice-inset space-y-1">
              <div className="ms-text-caption font-mono ms-text-secondary">Suasana Toko</div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono font-bold ms-text-cyan">
                  {ambienceTier.label} ({ambienceScore}/100)
                </span>
                {onOpenAmbience && canShowPin('AMBIENCE') && (
                  <button
                    type="button"
                    onClick={() => triggerPinAction('AMBIENCE')}
                    className="ms-btn ms-btn-ghost ms-text-caption"
                  >
                    Detail
                  </button>
                )}
              </div>
            </div>

            <div className="ms-panel ms-9slice-inset space-y-1">
              <div className="ms-text-caption font-mono ms-text-secondary">Musik &amp; Kaset</div>
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono ms-text-cream truncate">
                  {activeCustomTape
                    ? activeCustomTape.title
                    : MUSIC_CASSETTES_BY_ID[selectedTrack]?.title ?? selectedTrack}
                </span>
                {ownedUpgrades.includes('pemutar_lofi') && unlockedTracks.length > 1 && (
                  <button
                    type="button"
                    onClick={() => {
                      const idx = unlockedTracks.indexOf(selectedTrack);
                      selectMusicTrack(unlockedTracks[(idx + 1) % unlockedTracks.length]);
                    }}
                    className="ms-btn ms-btn-ghost ms-text-caption"
                  >
                    Ganti
                  </button>
                )}
              </div>
            </div>

            <div className="ms-panel ms-9slice-inset flex flex-col justify-between gap-2">
              <div className="ms-text-caption font-mono ms-text-secondary">
                {activeNightCard ? `Kartu: ${activeNightCard.name}` : 'Mode Operasi'}
              </div>
              <button
                type="button"
                onClick={() => updateSettings({ zenMode: !settings.zenMode })}
                className={`ms-btn ms-text-caption ${
                  settings.zenMode ? 'ms-tone-success' : 'ms-btn-ghost'
                }`}
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>Zen Mode: {settings.zenMode ? 'AKTIF' : 'MATI'}</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-current/15">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="ms-text-caption font-mono ms-text-secondary mr-1 inline-flex items-center gap-1">
                <Pin className="w-3.5 h-3.5 ms-text-amber" aria-hidden="true" />
                {ID_STRINGS.uiShell.hudPinTitle} ({activePins.length}/6):
              </span>
              {HUD_PIN_CATALOG.filter((p) => canShowPin(p.id)).map((meta) => {
                const pinned = activePins.includes(meta.id);
                return (
                  <button
                    key={meta.id}
                    type="button"
                    aria-pressed={pinned}
                    onClick={() =>
                      updateSettings({
                        hudPins: toggleHudPin(activePins, meta.id),
                      })
                    }
                    className={`ms-btn ms-text-caption font-mono ${
                      pinned ? 'ms-tone-success' : 'ms-btn-ghost'
                    }`}
                  >
                    <span>{pinned ? '✓' : '+'} {meta.shortLabel}</span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => triggerPinAction('ACHIEVEMENTS')}
                className="ms-btn ms-btn-ghost ms-text-caption"
              >
                <Trophy className="w-4 h-4 ms-text-amber" aria-hidden="true" />
                <span>
                  Lencana ({achievementsCount}/{ACHIEVEMENTS.length})
                </span>
              </button>
              <button
                type="button"
                onClick={() => triggerPinAction('MEMORIES')}
                className="ms-btn ms-btn-ghost ms-text-caption"
              >
                <Camera className="w-4 h-4 ms-text-cyan" aria-hidden="true" />
                <span>
                  Kenangan ({memoriesCount}/{MEMORY_FRAGMENTS.length})
                </span>
              </button>
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
