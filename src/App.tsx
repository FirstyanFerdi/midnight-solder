import { Suspense, lazy, useEffect, useState } from 'react';
import { BookOpen, CalendarCheck, Camera, CloudRain, Download, Palette, Play, RotateCcw, Settings, Trophy, Wrench } from 'lucide-react';
import { CounterView } from './components/counter/CounterView';
import { RainCanvas } from './components/counter/RainCanvas';
import { StorySceneOverlay } from './components/counter/StorySceneOverlay';
import { BlackoutOverlay } from './components/hud/BlackoutOverlay';
import { AchievementToast } from './components/hud/AchievementToast';
import { ContextualHintBanner } from './components/hud/ContextualHintBanner';
import { MemoryUnlockToast } from './components/hud/MemoryUnlockToast';
import { TopBarHUD } from './components/hud/TopBarHUD';
import { AppShell } from './ui/AppShell';
import { QuickJumpPalette } from './ui/QuickJumpPalette';
import { ShortcutHelpModal } from './ui/ShortcutHelpModal';
import { ToastQueueView } from './ui/ToastQueueView';
import type { ToastQueueEntry } from './ui/kit';
import { TutorialOverlay } from './components/hud/TutorialOverlay';
import { DIFFICULTY_PRESETS } from './data/balance';
import { classifyAmbienceTier } from './engine/AmbienceEngine';
import {
  hasAnySavedGameInStorage,
  inspectStoredSaveStatus,
} from './engine/SaveManager';
import { MidnightSolderLogo } from './components/common/MidnightSolderLogo';
import { ViewErrorBoundary } from './components/common/ViewErrorBoundary';
import { SafeModeModal } from './components/hud/SafeModeModal';
import { createFpsMonitorState, recordFrameAndCheckDowngrade } from './engine/QualityEngine';
import { MusicEngine } from './engine/MusicEngine';
import { SoundEngine } from './engine/SoundEngine';
import { ID_STRINGS } from './i18n/id';
import { useGameStore } from './store/useGameStore';
import { DifficultyPreset, MiniGameType, WorkbenchTool } from './types/game';

const UiGalleryPage = lazy(() =>
  import('./ui/UiGalleryPage').then((m) => ({ default: m.UiGalleryPage }))
);
const AssetGallery = lazy(() =>
  import('./components/dev/AssetGallery').then((m) => ({ default: m.AssetGallery }))
);
const FeelLabPage = lazy(() =>
  import('./components/dev/FeelLabPage').then((m) => ({ default: m.FeelLabPage }))
);
const EndingScene = lazy(() =>
  import('./components/shop/EndingScene').then((m) => ({ default: m.EndingScene }))
);
const AudioControls = lazy(() =>
  import('./components/hud/AudioControls').then((m) => ({ default: m.AudioControls }))
);
const TechnicianBookModal = lazy(() =>
  import('./components/shop/TechnicianBookModal').then((m) => ({
    default: m.TechnicianBookModal,
  }))
);
const SpecializationModal = lazy(() =>
  import('./components/shop/SpecializationModal').then((m) => ({
    default: m.SpecializationModal,
  }))
);
const DecorModal = lazy(() =>
  import('./components/shop/DecorModal').then((m) => ({
    default: m.DecorModal,
  }))
);
const LayoutEditorModal = lazy(() =>
  import('./components/shop/LayoutEditorModal').then((m) => ({
    default: m.LayoutEditorModal,
  }))
);
const DailyShiftModal = lazy(() =>
  import('./components/shop/DailyShiftModal').then((m) => ({
    default: m.DailyShiftModal,
  }))
);
const NightEventModal = lazy(() =>
  import('./components/counter/NightEventModal').then((m) => ({
    default: m.NightEventModal,
  }))
);
const TapeDeckModal = lazy(() =>
  import('./components/shop/TapeDeckModal').then((m) => ({
    default: m.TapeDeckModal,
  }))
);
const AmbiencePanelModal = lazy(() =>
  import('./components/hud/AmbiencePanelModal').then((m) => ({
    default: m.AmbiencePanelModal,
  }))
);
const MorningPrepModal = lazy(() =>
  import('./components/shop/MorningPrepModal').then((m) => ({
    default: m.MorningPrepModal,
  }))
);
const DayPhaseView = lazy(() =>
  import('./components/day/DayPhaseView').then((m) => ({
    default: m.DayPhaseView,
  }))
);
const PracticeRoomModal = lazy(() =>
  import('./components/shop/PracticeRoomModal').then((m) => ({
    default: m.PracticeRoomModal,
  }))
);
const LedgerModal = lazy(() =>
  import('./components/shop/LedgerModal').then((m) => ({
    default: m.LedgerModal,
  }))
);
const ClosingRitualOverlay = lazy(() =>
  import('./components/counter/ClosingRitualOverlay').then((m) => ({
    default: m.ClosingRitualOverlay,
  }))
);
const WorkbenchView = lazy(() =>
  import('./components/workbench/WorkbenchView').then((m) => ({
    default: m.WorkbenchView,
  }))
);
const InspectionOverlay = lazy(() =>
  import('./components/workbench/InspectionOverlay').then((m) => ({
    default: m.InspectionOverlay,
  }))
);
const EvidenceBoardModal = lazy(() =>
  import('./components/workbench/EvidenceBoardModal').then((m) => ({
    default: m.EvidenceBoardModal,
  }))
);
const RivalMatchModal = lazy(() =>
  import('./components/shop/RivalMatchModal').then((m) => ({
    default: m.RivalMatchModal,
  }))
);
const PhotoModeModal = lazy(() =>
  import('./components/common/PhotoModeModal').then((m) => ({
    default: m.PhotoModeModal,
  }))
);
const ExhibitionModal = lazy(() =>
  import('./components/shop/ExhibitionModal').then((m) => ({
    default: m.ExhibitionModal,
  }))
);
const ResearchBoardModal = lazy(() =>
  import('./components/workbench/ResearchBoardModal').then((m) => ({
    default: m.ResearchBoardModal,
  }))
);
const FestivalModal = lazy(() =>
  import('./components/shop/FestivalModal').then((m) => ({
    default: m.FestivalModal,
  }))
);
const NightClassModal = lazy(() =>
  import('./components/shop/NightClassModal').then((m) => ({
    default: m.NightClassModal,
  }))
);

const TOOL_ORDER: readonly WorkbenchTool[] = [
  'SCREWDRIVER',
  'BRUSH',
  'MULTIMETER',
  'SOLDER',
  'DESOLDER_PUMP',
  'CABLE',
];

function NightShiftMusicSync({ galleryMode }: { galleryMode: boolean }) {
  const phase = useGameStore((s) => s.phase);
  const nightSubState = useGameStore((s) => s.nightSubState);
  const weather = useGameStore((s) => s.weather);
  const flow = useGameStore((s) => s.flow);
  const clockMinuteStep = useGameStore((s) => Math.floor(s.clockMinutes / 10));
  const selectedTrack = useGameStore((s) => s.selectedTrack);
  const volumeMusic = useGameStore((s) => s.settings.volumeMusic);
  const ownedUpgrades = useGameStore((s) => s.ownedUpgrades);
  const blackoutActive = useGameStore((s) => s.blackoutState.active);
  const isPaused = useGameStore((s) => s.isPaused);
  const seed = useGameStore((s) => s.seed);
  const ending = useGameStore((s) => s.ending);
  const radioActive = useGameStore((s) => s.radioState.active);
  const closingRitualActive = useGameStore((s) => s.closingRitualActive);
  const tapesOwned = useGameStore((s) => s.tapesOwned);
  const activeTapeId = useGameStore((s) => s.activeTapeId);
  const ambienceScore = useGameStore((s) => s.ambienceScore);
  const activeCustomTape = activeTapeId
    ? tapesOwned.find((t) => t.id === activeTapeId) ?? null
    : null;

  useEffect(() => {
    const isSilentEndingB = phase === 'ENDING' && ending === 'B_PROFESSIONAL';
    const isPlayablePhase =
      !galleryMode &&
      !blackoutActive &&
      (phase === 'MORNING_PREP' || phase === 'NIGHT_SHIFT' || phase === 'DAILY_LEDGER');
    MusicEngine.syncState({
      isActive: isPlayablePhase && !isPaused && !closingRitualActive,
      trackId: selectedTrack,
      seed,
      flowLevel: flow,
      weather,
      clockMinutes: clockMinuteStep * 10,
      isStoryScene: nightSubState === 'STORY_SCENE' || closingRitualActive,
      isEndingSilent: isSilentEndingB,
      volumeMusic,
      hasLofiUpgrade: ownedUpgrades.includes('pemutar_lofi'),
      radioActive,
      ambienceTier: classifyAmbienceTier(ambienceScore),
      customMixtape: activeCustomTape,
    });
  }, [
    phase,
    nightSubState,
    weather,
    flow,
    ambienceScore,
    clockMinuteStep,
    selectedTrack,
    volumeMusic,
    ownedUpgrades,
    blackoutActive,
    isPaused,
    seed,
    ending,
    radioActive,
    closingRitualActive,
    activeCustomTape,
    galleryMode,
  ]);

  return null;
}

function LowFocusHintObserver() {
  const phase = useGameStore((s) => s.phase);
  const blackoutActive = useGameStore((s) => s.blackoutState.active);
  const zenMode = useGameStore((s) => s.settings.zenMode);
  const isLowFocus = useGameStore((s) => s.focus < 75);

  if (phase !== 'NIGHT_SHIFT' || blackoutActive || zenMode || !isLowFocus) {
    return null;
  }
  return <ContextualHintBanner hintId="focus" className="pointer-events-auto w-full" />;
}

export function App() {
  const phase = useGameStore((s) => s.phase);
  const viewMode = useGameStore((s) => s.viewMode);
  const weather = useGameStore((s) => s.weather);
  const isWeekendRush = useGameStore((s) => s.isWeekendRush);
  const isPaused = useGameStore((s) => s.isPaused);
  const settings = useGameStore((s) => s.settings);
  const keyBindings = useGameStore((s) => s.keyBindings);
  const money = useGameStore((s) => s.money);
  const blackoutActive = useGameStore((s) => s.blackoutState.active);
  const feedback = useGameStore((s) => s.feedback);
  const activeMemoryToast = useGameStore((s) => s.activeMemoryToast);
  const activeAchievementToast = useGameStore((s) => s.activeAchievementToast);
  const day = useGameStore((s) => s.day);
  const difficultyPreset = useGameStore((s) => s.difficultyPreset);
  const activeNightEventId = useGameStore((s) => s.activeNightEventId);
  const closingRitualActive = useGameStore((s) => s.closingRitualActive);

  const [titlePreset, setTitlePreset] = useState<DifficultyPreset>(difficultyPreset);
  const [audioCaption, setAudioCaption] = useState<string | null>(null);
  const [liveAnnouncement, setLiveAnnouncement] = useState<string>('');

  const startNewGame = useGameStore((s) => s.startNewGame);
  const continueSavedGame = useGameStore((s) => s.continueSavedGame);
  const tickNightShift = useGameStore((s) => s.tickNightShift);
  const toggleViewMode = useGameStore((s) => s.toggleViewMode);
  const togglePause = useGameStore((s) => s.togglePause);
  const setSelectedTool = useGameStore((s) => s.setSelectedTool);
  const toolLayout = useGameStore((s) => s.toolLayout);
  const clearFeedback = useGameStore((s) => s.clearFeedback);
  const dismissMemoryToast = useGameStore((s) => s.dismissMemoryToast);
  const dismissAchievementToast = useGameStore((s) => s.dismissAchievementToast);
  const addPlayTimeSeconds = useGameStore((s) => s.addPlayTimeSeconds);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const pushFeedback = useGameStore((s) => s.pushFeedback);
  const exportSaveJson = useGameStore((s) => s.exportSaveJson);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [bookOpen, setBookOpen] = useState(false);
  const [bookTab, setBookTab] = useState<
    import('./components/shop/TechnicianBookModal').TechnicianBookTab
  >('TARGETS');
  const [specOpen, setSpecOpen] = useState(false);
  const [decorOpen, setDecorOpen] = useState(false);
  const [layoutOpen, setLayoutOpen] = useState(false);
  const [dailyShiftOpen, setDailyShiftOpen] = useState(false);
  const lastScenarioOutcome = useGameStore((s) => s.lastScenarioOutcome);
  const [practiceOpen, setPracticeOpen] = useState(false);
  const [practiceGhostTarget, setPracticeGhostTarget] = useState<{
    moduleType: MiniGameType;
    variant: string;
    seedIndex?: 0 | 1 | 2;
  } | null>(null);
  const [tapeDeckOpen, setTapeDeckOpen] = useState(false);
  const [ambienceOpen, setAmbienceOpen] = useState(false);
  const [evidenceBoardOpen, setEvidenceBoardOpen] = useState(false);
  const [rivalMatchOpen, setRivalMatchOpen] = useState(false);
  const [photoModeOpen, setPhotoModeOpen] = useState(false);
  const [exhibitionOpen, setExhibitionOpen] = useState(false);
  const [researchBoardOpen, setResearchBoardOpen] = useState(false);
  const [festivalBoardOpen, setFestivalBoardOpen] = useState(false);
  const [nightClassBoardOpen, setNightClassBoardOpen] = useState(false);
  const [quickJumpOpen, setQuickJumpOpen] = useState(false);
  const [shortcutHelpOpen, setShortcutHelpOpen] = useState(false);

  const openBookTab = (
    targetTab: import('./components/shop/TechnicianBookModal').TechnicianBookTab
  ) => {
    setBookTab(targetTab);
    setBookOpen(true);
  };

  const handleQuickJumpSelect = (destId: string) => {
    const curHist = settings.quickJumpHistory ?? [];
    const nextHist = [destId, ...curHist.filter((d) => d !== destId)].slice(0, 8);
    updateSettings({ quickJumpHistory: nextHist });
    if (destId.startsWith('BOOK:')) {
      const targetTab = destId.slice(5) as import('./components/shop/TechnicianBookModal').TechnicianBookTab;
      setBookTab(targetTab);
      setBookOpen(true);
      return;
    }
    if (destId === 'ACTION:SETTINGS') setSettingsOpen(true);
    else if (destId === 'ACTION:PRACTICE') setPracticeOpen(true);
    else if (destId === 'ACTION:SPEC') setSpecOpen(true);
    else if (destId === 'ACTION:DECOR') setDecorOpen(true);
    else if (destId === 'ACTION:AMBIENCE') setAmbienceOpen(true);
    else if (destId === 'ACTION:SHORTCUTS') setShortcutHelpOpen(true);
    else if (destId === 'ACTION:RESEARCH') setResearchBoardOpen(true);
    else if (destId === 'ACTION:FESTIVAL') setFestivalBoardOpen(true);
    else if (destId === 'ACTION:NIGHT_CLASS') setNightClassBoardOpen(true);
  };
  const [safeModePrompt, setSafeModePrompt] = useState<{
    errorText: string;
    rawCorruptText?: string;
    backupSlots: ReturnType<typeof inspectStoredSaveStatus>['backupSlots'];
  } | null>(() => {
    const inspected = inspectStoredSaveStatus();
    if (inspected.status === 'CORRUPT') {
      return {
        errorText: inspected.error ?? 'Save lokal rusak.',
        rawCorruptText: inspected.rawCorruptText,
        backupSlots: inspected.backupSlots,
      };
    }
    return null;
  });
  const [galleryMode, setGalleryMode] = useState(
    () =>
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('gallery') === '1'
  );
  const [feelMode, setFeelMode] = useState(
    () =>
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('feel') === '1'
  );
  const [uiGalleryMode, setUiGalleryMode] = useState(
    () =>
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('ui') === '1'
  );

  const hasSavedGame = hasAnySavedGameInStorage();

  // Unlock audio on first pointer or key interaction
  useEffect(() => {
    const unlockOnce = () => {
      SoundEngine.unlock();
      const st = useGameStore.getState();
      SoundEngine.updateVolumes(st.settings);
      SoundEngine.setMonoAudio(st.settings.monoAudio);
      if (st.phase === 'TITLE' && st.settings.logoJingleEnabled !== false) {
        SoundEngine.playLogoJingle();
      }
    };
    window.addEventListener('pointerdown', unlockOnce, { once: true });
    window.addEventListener('keydown', unlockOnce, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
  }, []);

  // Keterangan audio visual ([petir], [lonceng pintu], [statis mereda], dll.)
  useEffect(() => {
    if (!settings.captionsEnabled) {
      setAudioCaption(null);
      return;
    }
    let timer = 0;
    const unsub = SoundEngine.subscribeCaption((cap) => {
      setAudioCaption(cap);
      window.clearTimeout(timer);
      timer = window.setTimeout(() => setAudioCaption(null), 2200);
    });
    return () => {
      unsub();
      window.clearTimeout(timer);
    };
  }, [settings.captionsEnabled]);

  useEffect(() => {
    if (feedback?.message) {
      setLiveAnnouncement(feedback.message);
    }
  }, [feedback]);

  useEffect(() => {
    setLiveAnnouncement(`Kas saat ini Rp${money.toLocaleString('id-ID')}`);
  }, [money]);

  // Sinkronkan intensitas hujan & mode Malam Minggu SoundEngine
  useEffect(() => {
    SoundEngine.setWeatherIntensity(weather);
  }, [weather]);

  useEffect(() => {
    SoundEngine.setWeekendBusyMode(phase === 'NIGHT_SHIFT' && isWeekendRush);
    SoundEngine.setEndingSilence(false);
  }, [phase, isWeekendRush]);

  useEffect(() => {
    SoundEngine.setSfxDuckListener(() => MusicEngine.duckBriefly());
    return () => {
      SoundEngine.setSfxDuckListener(null);
      MusicEngine.dispose();
    };
  }, []);

  useEffect(() => {
    if (galleryMode || isPaused) return;
    if (phase !== 'MORNING_PREP' && phase !== 'NIGHT_SHIFT' && phase !== 'DAILY_LEDGER') {
      return;
    }
    const timer = window.setInterval(() => {
      if (!document.hidden) {
        addPlayTimeSeconds(10);
      }
    }, 10_000);
    return () => window.clearInterval(timer);
  }, [phase, isPaused, galleryMode, addPlayTimeSeconds]);

  // Night shift timer loop + monitor FPS otomatis (turun 1 tingkat bila < 45 FPS selama 5 detik)
  useEffect(() => {
    if (phase !== 'NIGHT_SHIFT' || galleryMode) return;
    let rafId = 0;
    let last = performance.now();
    let fpsMonitor = createFpsMonitorState();

    const loop = (now: number) => {
      rafId = window.requestAnimationFrame(loop);
      if (document.hidden) {
        last = now;
        return;
      }
      const rawDt = (now - last) / 1000;
      const dt = Math.min(rawDt, 0.1);
      last = now;
      tickNightShift(dt);

      const storeState = useGameStore.getState();
      if (!storeState.isPaused) {
        const res = recordFrameAndCheckDowngrade(
          fpsMonitor,
          rawDt,
          storeState.settings.qualityLevel
        );
        fpsMonitor = res.nextMonitor;
        if (res.downgradedTo) {
          updateSettings({ qualityLevel: res.downgradedTo });
          pushFeedback(
            `FPS rata-rata ${res.averageFps} — kualitas grafis diturunkan otomatis ke ${res.downgradedTo}.`,
            'info'
          );
        }
      }
    };

    rafId = window.requestAnimationFrame(loop);
    return () => window.cancelAnimationFrame(rafId);
  }, [phase, galleryMode, tickNightShift, updateSettings, pushFeedback]);

  // Global keyboard shortcuts berbasis keyBindings yang dapat diubah
  useEffect(() => {
    const normalizeKey = (k: string) => (k === 'Space' ? ' ' : k.toLowerCase());
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement ||
        (e.target instanceof HTMLElement && e.target.dataset.keybindCapture === '1')
      ) {
        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
          e.preventDefault();
          setQuickJumpOpen((prev) => !prev);
        }
        return;
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setQuickJumpOpen((prev) => !prev);
        return;
      }
      if (e.key === '?' || (e.shiftKey && e.key === '/')) {
        e.preventDefault();
        setShortcutHelpOpen((prev) => !prev);
        return;
      }
      const hasOpenDialog =
        typeof document !== 'undefined' && Boolean(document.querySelector('[role="dialog"]'));
      if (hasOpenDialog) {
        return;
      }
      const pressed = normalizeKey(e.key);
      if (pressed === normalizeKey(keyBindings.menu)) {
        setSettingsOpen((prev) => !prev);
        return;
      }
      if (pressed === 'b' && phase !== 'TITLE' && phase !== 'ENDING') {
        e.preventDefault();
        setBookOpen((prev) => !prev);
        return;
      }
      if (pressed === 'm' && phase !== 'TITLE') {
        e.preventDefault();
        const curVol = useGameStore.getState().settings.volumeMusic;
        updateSettings({ volumeMusic: curVol > 0 ? 0 : 0.35 });
        return;
      }
      if (phase !== 'NIGHT_SHIFT') return;
      const st = useGameStore.getState();
      if (pressed === 'f' && st.nightSubState !== 'STORY_SCENE' && !st.activeNightEventId) {
        e.preventDefault();
        const drankFree = st.drinkBeverage('FREE_TUBRUK');
        if (!drankFree) {
          st.drinkBeverage('COFFEE');
        }
        return;
      }
      if (pressed === normalizeKey(keyBindings.toggleView)) {
        e.preventDefault();
        toggleViewMode();
      } else if (pressed === normalizeKey(keyBindings.pause)) {
        e.preventDefault();
        togglePause();
      } else if (viewMode === 'WORKBENCH') {
        if (pressed === 'r') {
          const curOrder = st.activeOrders.find((o) => o.orderId === st.selectedOrderId);
          if (curOrder && !curOrder.powerTested && curOrder.modules.every((m) => m.isCompleted)) {
            e.preventDefault();
            st.runPowerTestOnSelected();
            return;
          }
        }
        if (pressed === 'd') {
          if (st.selectNextActiveOrder()) {
            e.preventDefault();
            return;
          }
        }
        const toolIdx = keyBindings.tools.findIndex((tk) => normalizeKey(tk) === pressed);
        const mappedTool = toolLayout[toolIdx] ?? TOOL_ORDER[toolIdx];
        if (toolIdx >= 0 && mappedTool) {
          setSelectedTool(mappedTool);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, viewMode, keyBindings, toolLayout, toggleViewMode, togglePause, setSelectedTool, updateSettings]);

  useEffect(() => {
    if (!feedback) return;
    const t = window.setTimeout(() => clearFeedback(), 3000);
    return () => window.clearTimeout(t);
  }, [feedback, clearFeedback]);

  if (uiGalleryMode) {
    const exitUiGallery = () => {
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.delete('ui');
        window.history.replaceState({}, '', url.toString());
      }
      setUiGalleryMode(false);
    };
    return (
      <ViewErrorBoundary viewName="UI_GALLERY" onRecoverToMenu={exitUiGallery}>
        <Suspense
          fallback={
            <div className="ms-shell-root flex items-center justify-center p-8 font-mono ms-text-body ms-text-cyan">
              {ID_STRINGS.uiKit.loadingLabel}
            </div>
          }
        >
          <UiGalleryPage onExit={exitUiGallery} />
        </Suspense>
      </ViewErrorBoundary>
    );
  }

  if (feelMode) {
    const exitFeelLab = () => {
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.delete('feel');
        window.history.replaceState({}, '', url.toString());
      }
      setFeelMode(false);
    };
    return (
      <ViewErrorBoundary viewName="FEEL_LAB" onRecoverToMenu={exitFeelLab}>
        <Suspense
          fallback={
            <div className="min-h-screen bg-[#080B14] p-8 font-mono text-sm text-[#4EF0D0]">
              Memuat Feel Lab...
            </div>
          }
        >
          <FeelLabPage onExit={exitFeelLab} />
        </Suspense>
      </ViewErrorBoundary>
    );
  }

  if (galleryMode) {
    const exitGallery = () => {
      if (typeof window !== 'undefined') {
        const url = new URL(window.location.href);
        url.searchParams.delete('gallery');
        window.history.replaceState({}, '', url.toString());
      }
      setGalleryMode(false);
    };
    return (
      <ViewErrorBoundary viewName="ASSET_GALLERY" onRecoverToMenu={exitGallery}>
        <Suspense
          fallback={
            <div className="min-h-screen bg-[#080B14] p-8 font-mono text-sm text-[#4EF0D0]">
              Memuat Galeri Aset...
            </div>
          }
        >
          <AssetGallery onExit={exitGallery} />
        </Suspense>
      </ViewErrorBoundary>
    );
  }

  const colorModeClass =
    settings.colorMode === 'PROTAN_DEUTAN'
      ? 'color-protan-deutan'
      : settings.colorMode === 'TRITAN'
        ? 'color-tritan'
        : '';

  const shellRootClasses = [
    settings.highContrast || settings.colorMode === 'HIGH_CONTRAST' ? 'high-contrast' : '',
    colorModeClass,
    settings.fontMode === 'SIMPLE' ? 'font-simple-ui' : '',
    settings.reduceMotion ? 'reduce-motion' : '',
    settings.skipAnimations ? 'skip-animations' : '',
    feedback?.shake && !settings.reduceMotion && !settings.skipAnimations
      ? 'animate-micro-shake'
      : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <AppShell
      screenId={phase}
      rootClassName={shellRootClasses}
      constrainAspect16x9={phase !== 'TITLE'}
      hud={
        phase !== 'TITLE' && phase !== 'ENDING' ? (
          <TopBarHUD
            onOpenSettings={() => setSettingsOpen(true)}
            onOpenJournal={() => openBookTab('TARGETS')}
            onOpenSpecialization={() => setSpecOpen(true)}
            onOpenAlbum={() => openBookTab('MEMORIES')}
            onOpenDecor={() => setDecorOpen(true)}
            onOpenAchievements={() => openBookTab('ACHIEVEMENTS')}
            onOpenPractice={() => setPracticeOpen(true)}
            onOpenNeighborhood={() => openBookTab('GANG_MAP')}
            onOpenTapeDeck={() => setTapeDeckOpen(true)}
            onOpenAmbience={() => setAmbienceOpen(true)}
            onOpenCases={() => setEvidenceBoardOpen(true)}
            onOpenRival={() => setRivalMatchOpen(true)}
            onOpenPhotoMode={() => setPhotoModeOpen(true)}
            onOpenExhibition={() => setExhibitionOpen(true)}
            onOpenQuickJump={() => setQuickJumpOpen(true)}
            onOpenShortcutHelp={() => setShortcutHelpOpen(true)}
          />
        ) : undefined
      }
      captionLayer={
        settings.captionsEnabled && audioCaption ? (
          <div
            aria-live="polite"
            className="px-3 py-1 rounded-full bg-[#080B14]/95 border border-[#4EF0D0]/60 text-xs font-mono text-[#4EF0D0] shadow-lg pointer-events-none"
          >
            {audioCaption}
          </div>
        ) : undefined
      }
      toastLayer={(() => {
        const queuedFeedback: ToastQueueEntry[] = feedback
          ? [
              {
                id: `fb_${feedback.id}`,
                message: feedback.message,
                tone:
                  feedback.tone === 'error'
                    ? 'danger'
                    : feedback.tone === 'warn'
                      ? 'warning'
                      : feedback.tone === 'success'
                        ? 'success'
                        : 'info',
              },
            ]
          : [];
        return (
          <>
            <ToastQueueView items={queuedFeedback} onDismiss={clearFeedback} />

            <MemoryUnlockToast
              fragment={activeMemoryToast}
              day={day}
              reduceMotion={settings.reduceMotion}
              onDismiss={dismissMemoryToast}
              onOpenAlbum={() => openBookTab('MEMORIES')}
            />

            <AchievementToast
              achievement={activeAchievementToast}
              reduceMotion={settings.reduceMotion}
              onDismiss={dismissAchievementToast}
            />

            <LowFocusHintObserver />
          </>
        );
      })()}
      modalLayer={
        <>
          {settingsOpen && (
            <ViewErrorBoundary viewName="MODAL_SETTINGS" onRecoverToMenu={() => setSettingsOpen(false)}>
              <Suspense fallback={null}>
                <AudioControls isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
              </Suspense>
            </ViewErrorBoundary>
          )}
          {(bookOpen || Boolean(lastScenarioOutcome)) && (
            <ViewErrorBoundary
              viewName="MODAL_TECHNICIAN_BOOK"
              onRecoverToMenu={() => {
                setBookOpen(false);
                if (lastScenarioOutcome) {
                  useGameStore.getState().dismissScenarioOutcome();
                }
              }}
            >
              <Suspense fallback={null}>
                <TechnicianBookModal
                  isOpen={bookOpen || Boolean(lastScenarioOutcome)}
                  initialTab={lastScenarioOutcome ? 'OTHER_NIGHTS' : bookTab}
                  onClose={() => {
                    setBookOpen(false);
                    if (lastScenarioOutcome) {
                      useGameStore.getState().dismissScenarioOutcome();
                    }
                  }}
                  onLaunchGhostChallenge={(moduleType, variant) => {
                    setPracticeGhostTarget({ moduleType, variant, seedIndex: 0 });
                    setPracticeOpen(true);
                  }}
                  onOpenQuickJump={() => setQuickJumpOpen(true)}
                />
              </Suspense>
            </ViewErrorBoundary>
          )}
          {quickJumpOpen && (
            <ViewErrorBoundary viewName="MODAL_QUICK_JUMP" onRecoverToMenu={() => setQuickJumpOpen(false)}>
              <QuickJumpPalette
                isOpen={quickJumpOpen}
                recentIds={settings.quickJumpHistory ?? []}
                onClose={() => setQuickJumpOpen(false)}
                onSelect={handleQuickJumpSelect}
              />
            </ViewErrorBoundary>
          )}
          {shortcutHelpOpen && (
            <ViewErrorBoundary viewName="MODAL_SHORTCUT_HELP" onRecoverToMenu={() => setShortcutHelpOpen(false)}>
              <ShortcutHelpModal
                isOpen={shortcutHelpOpen}
                phase={phase}
                keyBindings={keyBindings}
                onClose={() => setShortcutHelpOpen(false)}
              />
            </ViewErrorBoundary>
          )}
          {specOpen && (
            <ViewErrorBoundary viewName="MODAL_SPECIALIZATION" onRecoverToMenu={() => setSpecOpen(false)}>
              <Suspense fallback={null}>
                <SpecializationModal isOpen={specOpen} onClose={() => setSpecOpen(false)} />
              </Suspense>
            </ViewErrorBoundary>
          )}
          {decorOpen && (
            <ViewErrorBoundary viewName="MODAL_DECOR" onRecoverToMenu={() => setDecorOpen(false)}>
              <Suspense fallback={null}>
                <DecorModal
                  isOpen={decorOpen}
                  onClose={() => setDecorOpen(false)}
                  onOpenLayoutEditor={() => setLayoutOpen(true)}
                />
              </Suspense>
            </ViewErrorBoundary>
          )}
          {layoutOpen && (
            <ViewErrorBoundary viewName="MODAL_LAYOUT" onRecoverToMenu={() => setLayoutOpen(false)}>
              <Suspense fallback={null}>
                <LayoutEditorModal
                  isOpen={layoutOpen}
                  onClose={() => setLayoutOpen(false)}
                />
              </Suspense>
            </ViewErrorBoundary>
          )}
          {dailyShiftOpen && (
            <ViewErrorBoundary
              viewName="MODAL_DAILY_SHIFT"
              onRecoverToMenu={() => setDailyShiftOpen(false)}
            >
              <Suspense fallback={null}>
                <DailyShiftModal
                  isOpen={dailyShiftOpen}
                  onClose={() => setDailyShiftOpen(false)}
                />
              </Suspense>
            </ViewErrorBoundary>
          )}
          {practiceOpen && (
            <ViewErrorBoundary
              viewName="MODAL_PRACTICE_ROOM"
              onRecoverToMenu={() => {
                setPracticeOpen(false);
                setPracticeGhostTarget(null);
              }}
            >
              <Suspense fallback={null}>
                <PracticeRoomModal
                  isOpen={practiceOpen}
                  initialGhostTarget={practiceGhostTarget}
                  onClose={() => {
                    setPracticeOpen(false);
                    setPracticeGhostTarget(null);
                  }}
                />
              </Suspense>
            </ViewErrorBoundary>
          )}
          {tapeDeckOpen && (
            <ViewErrorBoundary viewName="MODAL_TAPE_DECK" onRecoverToMenu={() => setTapeDeckOpen(false)}>
              <Suspense fallback={null}>
                <TapeDeckModal
                  isOpen={tapeDeckOpen}
                  onClose={() => setTapeDeckOpen(false)}
                />
              </Suspense>
            </ViewErrorBoundary>
          )}
          {ambienceOpen && (
            <ViewErrorBoundary viewName="MODAL_AMBIENCE" onRecoverToMenu={() => setAmbienceOpen(false)}>
              <Suspense fallback={null}>
                <AmbiencePanelModal
                  isOpen={ambienceOpen}
                  onClose={() => setAmbienceOpen(false)}
                />
              </Suspense>
            </ViewErrorBoundary>
          )}
          {evidenceBoardOpen && (
            <ViewErrorBoundary
              viewName="MODAL_EVIDENCE_BOARD"
              onRecoverToMenu={() => setEvidenceBoardOpen(false)}
            >
              <Suspense fallback={null}>
                <EvidenceBoardModal
                  isOpen={evidenceBoardOpen}
                  onClose={() => setEvidenceBoardOpen(false)}
                />
              </Suspense>
            </ViewErrorBoundary>
          )}
          {rivalMatchOpen && (
            <ViewErrorBoundary
              viewName="MODAL_RIVAL_MATCH"
              onRecoverToMenu={() => setRivalMatchOpen(false)}
            >
              <Suspense fallback={null}>
                <RivalMatchModal
                  isOpen={rivalMatchOpen}
                  onClose={() => setRivalMatchOpen(false)}
                />
              </Suspense>
            </ViewErrorBoundary>
          )}
          {photoModeOpen && (
            <ViewErrorBoundary
              viewName="MODAL_PHOTO_MODE"
              onRecoverToMenu={() => setPhotoModeOpen(false)}
            >
              <Suspense fallback={null}>
                <PhotoModeModal
                  isOpen={photoModeOpen}
                  onClose={() => setPhotoModeOpen(false)}
                />
              </Suspense>
            </ViewErrorBoundary>
          )}
          {exhibitionOpen && (
            <ViewErrorBoundary
              viewName="MODAL_EXHIBITION"
              onRecoverToMenu={() => setExhibitionOpen(false)}
            >
              <Suspense fallback={null}>
                <ExhibitionModal
                  isOpen={exhibitionOpen}
                  onClose={() => setExhibitionOpen(false)}
                />
              </Suspense>
            </ViewErrorBoundary>
          )}
          {researchBoardOpen && (
            <ViewErrorBoundary
              viewName="MODAL_RESEARCH_BOARD"
              onRecoverToMenu={() => setResearchBoardOpen(false)}
            >
              <Suspense fallback={null}>
                <ResearchBoardModal
                  isOpen={researchBoardOpen}
                  onClose={() => setResearchBoardOpen(false)}
                />
              </Suspense>
            </ViewErrorBoundary>
          )}
          {festivalBoardOpen && (
            <ViewErrorBoundary
              viewName="MODAL_FESTIVAL"
              onRecoverToMenu={() => setFestivalBoardOpen(false)}
            >
              <Suspense fallback={null}>
                <FestivalModal
                  isOpen={festivalBoardOpen}
                  onClose={() => setFestivalBoardOpen(false)}
                />
              </Suspense>
            </ViewErrorBoundary>
          )}
          {nightClassBoardOpen && (
            <ViewErrorBoundary
              viewName="MODAL_NIGHT_CLASS"
              onRecoverToMenu={() => setNightClassBoardOpen(false)}
            >
              <Suspense fallback={null}>
                <NightClassModal
                  isOpen={nightClassBoardOpen}
                  onClose={() => setNightClassBoardOpen(false)}
                />
              </Suspense>
            </ViewErrorBoundary>
          )}
          {phase === 'NIGHT_SHIFT' && activeNightEventId && (
            <ViewErrorBoundary viewName="MODAL_NIGHT_EVENT">
              <Suspense fallback={null}>
                <NightEventModal />
              </Suspense>
            </ViewErrorBoundary>
          )}
          {safeModePrompt && (
            <ViewErrorBoundary viewName="MODAL_SAFE_MODE" onRecoverToMenu={() => setSafeModePrompt(null)}>
              <SafeModeModal
                isOpen={true}
                errorText={safeModePrompt.errorText}
                rawCorruptText={safeModePrompt.rawCorruptText}
                backupSlots={safeModePrompt.backupSlots}
                onRestoreBackup={(idx) => useGameStore.getState().restoreFromBackupSlot(idx)}
                onImportJson={(txt) => useGameStore.getState().importSaveJson(txt)}
                onStartFreshDefault={() => useGameStore.getState().startNewGame('NORMAL')}
                onClose={() => setSafeModePrompt(null)}
              />
            </ViewErrorBoundary>
          )}
        </>
      }
    >

      {phase === 'TITLE' && (
        <ViewErrorBoundary viewName="TITLE">
        <main className="relative flex-1 min-h-0 overflow-y-auto flex flex-col items-center justify-center p-4 sm:p-6">
          <RainCanvas
            weather="DRIZZLE"
            reduceMotion={settings.reduceMotion}
            seed={day * 101 + 7}
          />
          <div className="relative z-10 my-auto retro-panel max-w-2xl w-full rounded-2xl p-6 sm:p-7 text-center space-y-4 animate-pop-in">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A3B3A] border border-[#4EF0D0]/45 text-xs font-mono text-[#4EF0D0]">
              <CloudRain className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{ID_STRINGS.app.subtitle} · v1.9</span>
            </div>

            <div className="flex flex-col items-center">
              <MidnightSolderLogo
                reduceMotion={settings.reduceMotion}
                seed={day * 17 + 3}
                onFiveTap={() => useGameStore.getState().triggerEasterEggAction('egg_neon_ketuk')}
              />
              <p className="mt-2 text-sm sm:text-base font-mono text-[#4EF0D0]">
                "{ID_STRINGS.app.tagline}"
              </p>
            </div>

            <div className="pt-1 flex flex-col gap-2.5">
              {hasSavedGame && day >= 1 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <button
                    type="button"
                    onClick={continueSavedGame}
                    className="retro-btn w-full min-h-[44px] py-2.5 px-4 rounded-lg bg-[#4EF0D0] text-[#0F1423] font-bold text-sm inline-flex items-center justify-center gap-2"
                  >
                    <Play className="w-4 h-4 shrink-0" />
                    <span>
                      {ID_STRINGS.app.continueGame} ({ID_STRINGS.hud.dayLabel} {day})
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setDailyShiftOpen(true)}
                    className="retro-btn w-full min-h-[44px] py-2.5 px-4 rounded-lg bg-[#1A3B3A] border border-[#4EF0D0]/60 text-[#4EF0D0] font-bold text-xs font-mono inline-flex items-center justify-center gap-2 hover:bg-[#1E5631]/70"
                  >
                    <CalendarCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{ID_STRINGS.shiftMode.titleButton}</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => setDailyShiftOpen(true)}
                  className="retro-btn w-full min-h-[42px] py-2.5 px-4 rounded-lg bg-[#1A3B3A] border border-[#4EF0D0]/60 text-[#4EF0D0] font-bold text-xs font-mono inline-flex items-center justify-center gap-2 hover:bg-[#1E5631]/70"
                >
                  <CalendarCheck className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{ID_STRINGS.shiftMode.titleButton}</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => openBookTab('OTHER_NIGHTS')}
                className="retro-btn w-full min-h-[40px] py-2 px-4 rounded-lg bg-[#162238] border border-[#F5A623]/60 text-[#F5A623] font-bold text-xs font-mono inline-flex items-center justify-center gap-2 hover:bg-[#1E2E4A]"
              >
                <span>🌙 Malam Lain (24 Skenario Tematik)</span>
              </button>

              <div className="rounded-xl bg-[#0F1423]/75 border border-[#EAE4D3]/15 p-3 text-left space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] font-mono uppercase tracking-wider text-[#EAE4D3]/75">
                    Preset Kesulitan (Mulai Baru)
                  </span>
                  <span className="text-[11px] font-mono text-[#4EF0D0]">
                    {DIFFICULTY_PRESETS[titlePreset].description}
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  {(['SANTAI', 'NORMAL', 'TEKNISI_SEJATI'] as DifficultyPreset[]).map((pKey) => {
                    const cfg = DIFFICULTY_PRESETS[pKey];
                    const active = titlePreset === pKey;
                    return (
                      <button
                        key={pKey}
                        type="button"
                        onClick={() => setTitlePreset(pKey)}
                        className={`min-h-[36px] px-2.5 py-1.5 rounded-lg border text-xs font-mono transition-colors ${
                          active
                            ? 'bg-[#1E5631]/80 border-[#4EF0D0] text-[#4EF0D0] font-bold'
                            : 'bg-[#161B2C] border-[#EAE4D3]/15 text-[#EAE4D3]/80 hover:border-[#F5A623]'
                        }`}
                      >
                        {cfg.label}
                      </button>
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={() => startNewGame(titlePreset)}
                  className="retro-btn w-full min-h-[44px] py-2.5 rounded-lg bg-[#F5A623] text-[#0F1423] font-bold text-sm inline-flex items-center justify-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>{hasSavedGame ? ID_STRINGS.app.resetSave : ID_STRINGS.app.startGame}</span>
                </button>
              </div>

              <div className="grid grid-cols-3 sm:grid-cols-7 gap-2 pt-0.5">
                <button
                  type="button"
                  onClick={() => setPracticeOpen(true)}
                  className="retro-btn min-h-[36px] py-1.5 px-2.5 rounded-lg bg-[#1E5631]/75 text-[#4EF0D0] text-xs font-mono inline-flex items-center justify-center gap-1.5"
                >
                  <Wrench className="w-3.5 h-3.5 shrink-0" />
                  <span>Latihan</span>
                </button>
                <button
                  type="button"
                  onClick={() => openBookTab('MAIN')}
                  className="retro-btn min-h-[36px] py-1.5 px-2.5 rounded-lg bg-[#1A3B3A] text-[#EAE4D3] text-xs font-mono inline-flex items-center justify-center gap-1.5"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#4EF0D0] shrink-0" />
                  <span>Buku Teknisi</span>
                </button>
                <button
                  type="button"
                  onClick={() => openBookTab('MEMORIES')}
                  className="retro-btn min-h-[36px] py-1.5 px-2.5 rounded-lg bg-[#1A3B3A] text-[#EAE4D3] text-xs font-mono inline-flex items-center justify-center gap-1.5"
                >
                  <Camera className="w-3.5 h-3.5 text-[#F5A623] shrink-0" />
                  <span>Album</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDecorOpen(true)}
                  className="retro-btn min-h-[36px] py-1.5 px-2.5 rounded-lg bg-[#1A3B3A] text-[#EAE4D3] text-xs font-mono inline-flex items-center justify-center gap-1.5"
                >
                  <Palette className="w-3.5 h-3.5 text-[#4EF0D0] shrink-0" />
                  <span>Dekor</span>
                </button>
                <button
                  type="button"
                  onClick={() => openBookTab('ACHIEVEMENTS')}
                  className="retro-btn min-h-[36px] py-1.5 px-2.5 rounded-lg bg-[#1A3B3A] text-[#EAE4D3] text-xs font-mono inline-flex items-center justify-center gap-1.5"
                >
                  <Trophy className="w-3.5 h-3.5 text-[#F5A623] shrink-0" />
                  <span>Lencana</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSettingsOpen(true)}
                  className="retro-btn min-h-[36px] py-1.5 px-2.5 rounded-lg bg-[#1A3B3A] text-[#EAE4D3] text-xs font-mono inline-flex items-center justify-center gap-1.5"
                >
                  <Settings className="w-3.5 h-3.5 text-[#F5A623] shrink-0" />
                  <span>Atur</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const json = exportSaveJson();
                    const blob = new Blob([json], { type: 'application/json' });
                    const url = URL.createObjectURL(blob);
                    const link = document.createElement('a');
                    link.href = url;
                    link.download = `midnight-solder-h${day}.json`;
                    link.click();
                    URL.revokeObjectURL(url);
                    pushFeedback('Save berhasil diekspor.', 'success');
                  }}
                  className="retro-btn min-h-[36px] py-1.5 px-2.5 rounded-lg bg-[#1A3B3A] text-[#EAE4D3] text-xs font-mono inline-flex items-center justify-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5 text-[#4EF0D0] shrink-0" />
                  <span>Ekspor</span>
                </button>
              </div>
            </div>

            <p className="text-[11px] font-mono text-[#EAE4D3]/65">
              Shortcut: TAB (konter/meja) · 1–6 (alat) · B (Buku Teknisi) · Space (jeda) · Esc (menu)
            </p>
          </div>
        </main>
        </ViewErrorBoundary>
      )}

      {phase === 'DAY_PHASE' && (
        <ViewErrorBoundary
          viewName="DAY_PHASE"
          onRecoverToMenu={() => useGameStore.getState().skipDayPhaseToMorningPrep()}
        >
          <Suspense fallback={null}>
            <DayPhaseView />
          </Suspense>
          <StorySceneOverlay />
        </ViewErrorBoundary>
      )}

      {phase === 'MORNING_PREP' && (
        <ViewErrorBoundary
          viewName="MORNING_PREP"
          onRecoverToMenu={() => useGameStore.getState().saveAndExitToTitle()}
        >
          <main className="flex-1 min-h-0 flex flex-col overflow-hidden relative">
            <Suspense fallback={null}>
              <MorningPrepModal />
            </Suspense>
            <StorySceneOverlay />
          </main>
        </ViewErrorBoundary>
      )}

      {phase === 'NIGHT_SHIFT' && (
        <ViewErrorBoundary
          viewName="NIGHT_SHIFT"
          onRecoverToMenu={() => useGameStore.getState().saveAndExitToTitle()}
        >
          <main className="relative flex-1 min-h-0 flex flex-col overflow-hidden">
            <div key={viewMode} className="flex-1 min-h-0 flex flex-col overflow-hidden view-transition-enter">
              {viewMode === 'COUNTER' ? (
                <CounterView />
              ) : (
                <Suspense fallback={null}>
                  <WorkbenchView />
                </Suspense>
              )}
            </div>
            <Suspense fallback={null}>
              <InspectionOverlay />
            </Suspense>
            <StorySceneOverlay />
            <BlackoutOverlay />
            {blackoutActive && (
              <ContextualHintBanner
                hintId="blackout"
                className="fixed top-[72px] left-1/2 -translate-x-1/2 z-[65] max-w-md"
              />
            )}
            {isPaused && (
              <div className="fixed top-[72px] left-1/2 -translate-x-1/2 z-40 px-4 py-1.5 rounded-full border border-[#F5A623] bg-[#0F1423]/95 text-xs font-mono text-[#F5A623] shadow-lg animate-pop-in pointer-events-none">
                {ID_STRINGS.hud.paused} · {ID_STRINGS.hud.pauseHint}
              </div>
            )}
          </main>
        </ViewErrorBoundary>
      )}

      {phase === 'DAILY_LEDGER' && (
        <ViewErrorBoundary
          viewName="DAILY_LEDGER"
          onRecoverToMenu={() => useGameStore.getState().saveAndExitToTitle()}
        >
          <main className="flex-1 min-h-0 flex flex-col overflow-hidden relative">
            <Suspense fallback={null}>
              {closingRitualActive ? <ClosingRitualOverlay /> : <LedgerModal />}
            </Suspense>
            <StorySceneOverlay />
          </main>
        </ViewErrorBoundary>
      )}

      {phase === 'ENDING' && (
        <ViewErrorBoundary
          viewName="ENDING"
          onRecoverToMenu={() => useGameStore.getState().saveAndExitToTitle()}
        >
          <Suspense
            fallback={
              <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#080B14] font-mono text-sm text-[#4EF0D0]">
                Memuat Layar Ending...
              </div>
            }
          >
            <EndingScene />
          </Suspense>
        </ViewErrorBoundary>
      )}

      <TutorialOverlay />

      {/* Region ARIA Live untuk pembaca layar (dialog, notifikasi, hasil & perubahan uang) */}
      <div className="sr-only" role="status" aria-live="polite">
        {liveAnnouncement}
      </div>

      <NightShiftMusicSync galleryMode={galleryMode} />
    </AppShell>
  );
}

export default App;
