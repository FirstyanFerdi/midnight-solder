import { useEffect, useState } from 'react';
import { CloudRain, Play, RotateCcw } from 'lucide-react';
import { CounterView } from './components/counter/CounterView';
import { StorySceneOverlay } from './components/counter/StorySceneOverlay';
import { AssetGallery } from './components/dev/AssetGallery';
import { AudioControls } from './components/hud/AudioControls';
import { BlackoutOverlay } from './components/hud/BlackoutOverlay';
import { TopBarHUD } from './components/hud/TopBarHUD';
import { EndingScene } from './components/shop/EndingScene';
import { JournalModal } from './components/shop/JournalModal';
import { LedgerModal } from './components/shop/LedgerModal';
import { MorningPrepModal } from './components/shop/MorningPrepModal';
import { InspectionOverlay } from './components/workbench/InspectionOverlay';
import { WorkbenchView } from './components/workbench/WorkbenchView';
import { STORAGE_KEY } from './data/balance';
import { createFpsMonitorState, recordFrameAndCheckDowngrade } from './engine/QualityEngine';
import { SoundEngine } from './engine/SoundEngine';
import { ID_STRINGS } from './i18n/id';
import { useGameStore } from './store/useGameStore';
import { WorkbenchTool } from './types/game';

const TOOL_HOTKEYS: Record<string, WorkbenchTool> = {
  '1': 'SCREWDRIVER',
  '2': 'BRUSH',
  '3': 'MULTIMETER',
  '4': 'SOLDER',
  '5': 'DESOLDER_PUMP',
  '6': 'CABLE',
};

export function App() {
  const phase = useGameStore((s) => s.phase);
  const viewMode = useGameStore((s) => s.viewMode);
  const weather = useGameStore((s) => s.weather);
  const isWeekendRush = useGameStore((s) => s.isWeekendRush);
  const isPaused = useGameStore((s) => s.isPaused);
  const settings = useGameStore((s) => s.settings);
  const feedback = useGameStore((s) => s.feedback);
  const day = useGameStore((s) => s.day);

  const startNewGame = useGameStore((s) => s.startNewGame);
  const continueSavedGame = useGameStore((s) => s.continueSavedGame);
  const tickNightShift = useGameStore((s) => s.tickNightShift);
  const toggleViewMode = useGameStore((s) => s.toggleViewMode);
  const togglePause = useGameStore((s) => s.togglePause);
  const setSelectedTool = useGameStore((s) => s.setSelectedTool);
  const clearFeedback = useGameStore((s) => s.clearFeedback);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const pushFeedback = useGameStore((s) => s.pushFeedback);

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [journalOpen, setJournalOpen] = useState(false);
  const [galleryMode, setGalleryMode] = useState(
    () =>
      typeof window !== 'undefined' &&
      new URLSearchParams(window.location.search).get('gallery') === '1'
  );

  const hasSavedGame =
    typeof localStorage !== 'undefined' && Boolean(localStorage.getItem(STORAGE_KEY));

  // Unlock audio on first pointer or key interaction
  useEffect(() => {
    const unlockOnce = () => {
      SoundEngine.unlock();
      SoundEngine.updateVolumes(useGameStore.getState().settings);
    };
    window.addEventListener('pointerdown', unlockOnce, { once: true });
    window.addEventListener('keydown', unlockOnce, { once: true });
    return () => {
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('keydown', unlockOnce);
    };
  }, []);

  // Sinkronkan intensitas hujan & mode Malam Minggu SoundEngine
  useEffect(() => {
    SoundEngine.setWeatherIntensity(weather);
  }, [weather]);

  useEffect(() => {
    SoundEngine.setWeekendBusyMode(phase === 'NIGHT_SHIFT' && isWeekendRush);
    SoundEngine.setEndingSilence(false);
  }, [phase, isWeekendRush]);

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

  // Global keyboard shortcuts (TAB, Space, 1-6, Esc)
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }
      if (e.key === 'Escape') {
        setSettingsOpen((prev) => !prev);
        return;
      }
      if (phase !== 'NIGHT_SHIFT') return;
      if (e.key === 'Tab') {
        e.preventDefault();
        toggleViewMode();
      } else if (e.code === 'Space') {
        e.preventDefault();
        togglePause();
      } else if (viewMode === 'WORKBENCH' && TOOL_HOTKEYS[e.key]) {
        setSelectedTool(TOOL_HOTKEYS[e.key]);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, viewMode, toggleViewMode, togglePause, setSelectedTool]);

  useEffect(() => {
    if (!feedback) return;
    const t = window.setTimeout(() => clearFeedback(), 3000);
    return () => window.clearTimeout(t);
  }, [feedback, clearFeedback]);

  const toastToneClass =
    feedback?.tone === 'success'
      ? 'bg-[#1E5631] border-[#4EF0D0] text-[#4EF0D0]'
      : feedback?.tone === 'warn'
        ? 'bg-[#3D2E15] border-[#F5A623] text-[#F5A623]'
        : feedback?.tone === 'error'
          ? 'bg-[#3E1B18] border-[#E05A47] text-[#E05A47]'
          : 'bg-[#161B2C] border-[#4EF0D0]/60 text-[#EAE4D3]';

  if (galleryMode) {
    return (
      <AssetGallery
        onExit={() => {
          if (typeof window !== 'undefined') {
            const url = new URL(window.location.href);
            url.searchParams.delete('gallery');
            window.history.replaceState({}, '', url.toString());
          }
          setGalleryMode(false);
        }}
      />
    );
  }

  return (
    <div
      className={`min-h-screen min-w-[1280px] flex flex-col bg-[#0F1423] text-[#EAE4D3] ${
        settings.highContrast ? 'high-contrast' : ''
      } ${feedback?.shake && !settings.reduceMotion ? 'animate-micro-shake' : ''}`}
    >
      <TopBarHUD
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenJournal={() => setJournalOpen(true)}
      />

      {phase === 'TITLE' && (
        <main className="flex-1 flex flex-col items-center justify-center p-8">
          <div className="max-w-lg w-full rounded-2xl border-2 border-[#F5A623]/60 bg-[#161B2C]/95 p-8 text-center shadow-2xl space-y-5 animate-pop-in">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#1A3B3A] border border-[#4EF0D0]/40 text-xs font-mono text-[#4EF0D0]">
              <CloudRain className="w-3.5 h-3.5" />
              <span>{ID_STRINGS.app.subtitle}</span>
            </div>

            <div>
              <h1 className="text-4xl font-black tracking-tight text-[#F5A623]">
                {ID_STRINGS.app.title}
              </h1>
              <p className="mt-2 text-base font-mono text-[#4EF0D0]">
                "{ID_STRINGS.app.tagline}"
              </p>
            </div>

            <div className="pt-2 flex flex-col gap-2.5">
              {hasSavedGame && day >= 1 && (
                <button
                  type="button"
                  onClick={continueSavedGame}
                  className="w-full py-3 rounded-lg bg-[#4EF0D0] text-[#0F1423] font-bold text-sm hover:brightness-110 inline-flex items-center justify-center gap-2"
                >
                  <Play className="w-4 h-4" />
                  <span>
                    {ID_STRINGS.app.continueGame} ({ID_STRINGS.hud.dayLabel} {day})
                  </span>
                </button>
              )}

              <button
                type="button"
                onClick={startNewGame}
                className="w-full py-3 rounded-lg bg-[#F5A623] text-[#0F1423] font-bold text-sm hover:brightness-110 inline-flex items-center justify-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                <span>{hasSavedGame ? ID_STRINGS.app.resetSave : ID_STRINGS.app.startGame}</span>
              </button>
            </div>

            <p className="text-xs font-mono text-[#EAE4D3]/60 pt-1">
              Shortcut: TAB (pindah konter/meja) · 1–6 (pilih alat) · Space (jeda) · Esc (menu)
            </p>
          </div>
        </main>
      )}

      {phase === 'MORNING_PREP' && <MorningPrepModal />}

      {phase === 'NIGHT_SHIFT' && (
        <main className="relative flex-1 flex flex-col overflow-hidden">
          {viewMode === 'COUNTER' ? <CounterView /> : <WorkbenchView />}
          <InspectionOverlay />
          <StorySceneOverlay />
          <BlackoutOverlay />
          {isPaused && (
            <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-full border border-[#F5A623] bg-[#0F1423]/95 text-xs font-mono text-[#F5A623] shadow-lg animate-pop-in">
              {ID_STRINGS.hud.paused} · {ID_STRINGS.hud.pauseHint}
            </div>
          )}
        </main>
      )}

      {phase === 'DAILY_LEDGER' && <LedgerModal />}

      {phase === 'ENDING' && <EndingScene />}

      {feedback && (
        <div className="fixed bottom-5 right-5 z-50 pointer-events-none">
          <div
            className={`px-4 py-2.5 rounded-lg border text-xs font-mono shadow-xl animate-pop-in ${toastToneClass}`}
          >
            {feedback.message}
          </div>
        </div>
      )}

      <AudioControls isOpen={settingsOpen} onClose={() => setSettingsOpen(false)} />
      <JournalModal isOpen={journalOpen} onClose={() => setJournalOpen(false)} />
    </div>
  );
}

export default App;
