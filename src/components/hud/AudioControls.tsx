import { ChangeEvent, useRef, useState } from 'react';
import { Accessibility, Disc3, Download, HardDrive, Info, Lock, Play, RotateCcw, Search, Sliders, Sparkles, Upload, Volume2, X } from 'lucide-react';
import { MidnightSolderIcon } from '../common/MidnightSolderLogo';
import { DEFAULT_SETTINGS, DIFFICULTY_PRESETS, UI_LAYOUT_BALANCE } from '../../data/balance';
import { UI_DENSITY_PROFILES } from '../../ui/tokens';
import { Badge, Button, Slider } from '../../ui/kit';
import { ALL_MUSIC_CASSETTES } from '../../data/musicTracks';
import { evaluateAdaptiveDifficulty } from '../../engine/AdaptiveEngine';
import { getGhostStorageStats } from '../../engine/GhostStorage';
import { listBackupSlots } from '../../engine/SaveManager';
import { SoundEngine } from '../../engine/SoundEngine';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { ColorBlindMode, DifficultyPreset, GraphicsQuality, UiDensityMode } from '../../types/game';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';

interface AudioControlsProps {
  isOpen: boolean;
  onClose: () => void;
}

const TOOL_NAMES = ['Obeng', 'Kuas/Blower', 'Multimeter', 'Solder', 'Sedot Timah', 'Kabel'];

function formatKeyDisplay(key: string): string {
  if (key === ' ') return 'Space';
  return key;
}

export function AudioControls({ isOpen, onClose }: AudioControlsProps) {
  const settings = useGameStore((s) => s.settings);
  const keyBindings = useGameStore((s) => s.keyBindings);
  const unlockedTracks = useGameStore((s) => s.unlockedTracks);
  const selectedTrack = useGameStore((s) => s.selectedTrack);
  const ownedUpgrades = useGameStore((s) => s.ownedUpgrades);
  const day = useGameStore((s) => s.day);
  const debt = useGameStore((s) => s.debt);
  const endlessMode = useGameStore((s) => s.endlessMode);
  const ngPlusCount = useGameStore((s) => s.ngPlusCount);
  const difficultyPreset = useGameStore((s) => s.difficultyPreset);
  const adaptiveDifficulty = useGameStore((s) => s.adaptiveDifficulty);
  const mutatorsEnabled = useGameStore((s) => s.mutatorsEnabled);
  const adaptiveModuleDifficulty = useGameStore((s) => s.adaptiveModuleDifficulty);
  const consecutiveBotched = useGameStore((s) => s.consecutiveBotched);
  const money = useGameStore((s) => s.money);
  const telemetryOptIn = useGameStore((s) => s.telemetryOptIn);
  const telemetryLogsCount = useGameStore((s) => s.telemetryLogs.length);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const selectMusicTrack = useGameStore((s) => s.selectMusicTrack);
  const setDifficultyPreset = useGameStore((s) => s.setDifficultyPreset);
  const setAdaptiveDifficulty = useGameStore((s) => s.setAdaptiveDifficulty);
  const setMutatorsEnabled = useGameStore((s) => s.setMutatorsEnabled);
  const setAdaptiveModuleDifficulty = useGameStore((s) => s.setAdaptiveModuleDifficulty);
  const setTelemetryOptIn = useGameStore((s) => s.setTelemetryOptIn);
  const clearTelemetryLogs = useGameStore((s) => s.clearTelemetryLogs);
  const exportTelemetryLogsJson = useGameStore((s) => s.exportTelemetryLogsJson);
  const ghostSettings = useGameStore((s) => s.ghostSettings);
  const updateGhostSettings = useGameStore((s) => s.updateGhostSettings);
  const clearAllGhostData = useGameStore((s) => s.clearAllGhostData);
  const closingRitualEnabled = useGameStore((s) => s.closingRitualEnabled);
  const setClosingRitualEnabled = useGameStore((s) => s.setClosingRitualEnabled);
  const ghostVaultStats = getGhostStorageStats();
  const adaptiveAssessment = evaluateAdaptiveDifficulty({
    adaptiveDifficulty,
    consecutiveBotched,
    day,
    money,
    debt,
    endlessMode,
    difficultyPreset,
    ngPlusCount,
  });
  const updateKeyBinding = useGameStore((s) => s.updateKeyBinding);
  const resetKeyBindings = useGameStore((s) => s.resetKeyBindings);
  const exportSaveJson = useGameStore((s) => s.exportSaveJson);
  const importSaveJson = useGameStore((s) => s.importSaveJson);
  const restoreFromBackupSlot = useGameStore((s) => s.restoreFromBackupSlot);
  const replayTutorial = useGameStore((s) => s.replayTutorial);
  const backupSlots = listBackupSlots();

  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen, modalRef, onClose);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [tab, setTab] = useState<'GAMEPLAY' | 'AUDIO' | 'ACCESSIBILITY' | 'SAVE' | 'ABOUT'>('GAMEPLAY');
  const [searchQuery, setSearchQuery] = useState('');
  const [capturingTarget, setCapturingTarget] = useState<string | null>(null);
  const [importMessage, setImportMessage] = useState<{
    text: string;
    ok: boolean;
  } | null>(null);

  if (!isOpen) return null;

  const qLower = searchQuery.trim().toLowerCase();
  const isSearching = qLower.length > 0;
  const sectionVisible = (sectionTab: typeof tab, keywords: string) => {
    if (isSearching) return keywords.toLowerCase().includes(qLower);
    return tab === sectionTab;
  };

  const handleExport = () => {
    const json = exportSaveJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `midnight-solder-save.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = importSaveJson(text);
      if (result.ok) {
        setImportMessage({ text: ID_STRINGS.settings.importSuccess, ok: true });
      } else {
        setImportMessage({
          text: `${ID_STRINGS.settings.importErrorPrefix} ${result.error ?? 'Unknown'}`,
          ok: false,
        });
      }
    } catch {
      setImportMessage({
        text: `${ID_STRINGS.settings.importErrorPrefix} File tidak terbaca.`,
        ok: false,
      });
    } finally {
      e.target.value = '';
    }
  };

  const captureKey = (
    e: React.KeyboardEvent<HTMLButtonElement>,
    target: 'toggleView' | 'pause' | 'menu' | { toolIndex: number }
  ) => {
    e.preventDefault();
    e.stopPropagation();
    updateKeyBinding(target, e.key);
    setCapturingTarget(null);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label={ID_STRINGS.settings.title}
        className="w-full max-w-xl retro-panel rounded-xl border-2 border-[#F5A623]/75 bg-[#0F1423] p-5 sm:p-6 shadow-2xl animate-pop-in max-h-[90vh] flex flex-col overflow-hidden"
      >
        <div className="flex items-center justify-between border-b border-[#EAE4D3]/15 pb-3 shrink-0">
          <h2 className="text-lg font-bold text-[#F5A623] flex items-center gap-2 font-pixel-heading">
            <Volume2 className="w-5 h-5" />
            {ID_STRINGS.settings.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[36px] min-h-[36px] flex items-center justify-center rounded border border-[#EAE4D3]/25 hover:border-[#4EF0D0] text-[#EAE4D3]"
            aria-label={ID_STRINGS.settings.close}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Kolom Pencarian + Tab Kategori */}
        <div className="mt-3 space-y-2 shrink-0">
          <div className="relative">
            <Search
              className="w-3.5 h-3.5 text-[#4EF0D0]/75 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari pengaturan (mis. zen, audio, hantu, backup, kontras, fitur)..."
              aria-label="Cari pengaturan"
              className="w-full pl-8 pr-3 py-1.5 min-h-[34px] rounded-lg bg-[#161B2C] border border-[#EAE4D3]/20 focus:border-[#4EF0D0] focus:outline-none text-xs text-[#EAE4D3]"
            />
          </div>

          {!isSearching && (
            <div className="flex flex-wrap gap-1.5" role="tablist">
              {(
                [
                  ['GAMEPLAY', 'Gameplay & Fitur', Sliders],
                  ['AUDIO', 'Audio & Kaset', Volume2],
                  ['ACCESSIBILITY', 'Aksesibilitas', Accessibility],
                  ['SAVE', 'Save & Log', HardDrive],
                  ['ABOUT', 'Tentang', Info],
                ] as const
              ).map(([tKey, tLbl, IconC]) => (
                <button
                  key={tKey}
                  type="button"
                  role="tab"
                  aria-selected={tab === tKey}
                  onClick={() => setTab(tKey)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-mono border min-h-[32px] inline-flex items-center gap-1.5 ${
                    tab === tKey
                      ? 'border-[#4EF0D0] bg-[#4EF0D0]/20 text-[#4EF0D0] font-bold'
                      : 'border-[#EAE4D3]/20 text-[#EAE4D3]/75 hover:border-[#F5A623]/60'
                  }`}
                >
                  <IconC className="w-3.5 h-3.5" />
                  <span>{tLbl}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="mt-4 space-y-4 overflow-y-auto pr-1 flex-1">
          {sectionVisible('GAMEPLAY', 'zen mode kualitas grafis film grain fitur bertahap tampilkan semua rekomendasi buku teknisi tanpa unsur supranatural jam hantu siang keliling gang ujian ramah assist kepadatan skala ui') && (
            <>
              <div className="flex items-center justify-between gap-2 pb-1">
                <span className="ms-text-caption font-mono ms-text-secondary">
                  Preferensi Alur &amp; Tata Letak
                </span>
                <Button
                  variant="ghost"
                  onClick={() => {
                    updateSettings({
                      zenMode: DEFAULT_SETTINGS.zenMode,
                      qualityLevel: DEFAULT_SETTINGS.qualityLevel,
                      filmGrain: DEFAULT_SETTINGS.filmGrain,
                      gameSpeed: DEFAULT_SETTINGS.gameSpeed,
                      skipAnimations: DEFAULT_SETTINGS.skipAnimations,
                      autoCompleteEnabled: DEFAULT_SETTINGS.autoCompleteEnabled,
                      showAllFeatures: DEFAULT_SETTINGS.showAllFeatures,
                      compactInspection: DEFAULT_SETTINGS.compactInspection,
                      showNeutralRecommendation: DEFAULT_SETTINGS.showNeutralRecommendation,
                      rivalryEnabled: DEFAULT_SETTINGS.rivalryEnabled,
                      showDaytime: DEFAULT_SETTINGS.showDaytime,
                      noSupernatural: DEFAULT_SETTINGS.noSupernatural,
                      examFriendlyMode: DEFAULT_SETTINGS.examFriendlyMode,
                      uiDensity: DEFAULT_SETTINGS.uiDensity,
                      uiScale: DEFAULT_SETTINGS.uiScale,
                    });
                    setImportMessage({ text: 'Kategori Gameplay dikembalikan ke default.', ok: true });
                  }}
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Kembalikan Default</span>
                </Button>
              </div>

              {/* Kepadatan Tata Letak, Skala UI & Pratinjau Langsung */}
              <div className="rounded-lg border border-[#F5A623]/35 bg-[#12192B] p-3.5 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="ms-text-caption font-mono uppercase tracking-wider text-[#F5A623]">
                    Tata Letak, Kepadatan &amp; Skala UI
                  </div>
                  <Badge tone="info">
                    Target {UI_DENSITY_PROFILES[settings.uiDensity ?? 'STANDAR'].minTargetPx}px
                  </Badge>
                </div>

                <div className="flex flex-wrap gap-2">
                  {(['NYAMAN', 'STANDAR', 'RINGKAS'] as UiDensityMode[]).map((dMode) => {
                    const active = (settings.uiDensity ?? 'STANDAR') === dMode;
                    return (
                      <button
                        key={dMode}
                        type="button"
                        onClick={() => updateSettings({ uiDensity: dMode })}
                        className={`ms-btn ms-text-caption font-mono ${
                          active ? 'ms-btn-primary' : 'ms-btn-ghost'
                        }`}
                      >
                        {ID_STRINGS.uiShell.densityOptions[dMode]} ({UI_DENSITY_PROFILES[dMode].minTargetPx}px)
                      </button>
                    );
                  })}
                </div>

                <Slider
                  label={ID_STRINGS.uiShell.uiScaleLabel}
                  value={settings.uiScale ?? 1}
                  min={UI_LAYOUT_BALANCE.minUiScale}
                  max={UI_LAYOUT_BALANCE.maxUiScale}
                  step={0.05}
                  valueDisplay={`${Math.round((settings.uiScale ?? 1) * 100)}%`}
                  onChange={(val) => updateSettings({ uiScale: val })}
                />

                <div
                  data-testid="settings-live-preview"
                  className="ms-panel ms-9slice-inset flex flex-wrap items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <div className="ms-text-body font-bold ms-text-cream">
                      Pratinjau Langsung Panel &amp; Tombol
                    </div>
                    <div className="ms-text-caption ms-text-secondary">
                      Kepadatan {ID_STRINGS.uiShell.densityOptions[settings.uiDensity ?? 'STANDAR']} · Skala{' '}
                      {Math.round((settings.uiScale ?? 1) * 100)}%
                    </div>
                  </div>
                  <span className="ms-btn ms-btn-secondary pointer-events-none ms-text-caption">
                    Contoh Tombol
                  </span>
                </div>
              </div>

              <div className="rounded-lg border border-[#4EF0D0]/30 bg-[#12192B] p-3 space-y-2.5">
                <div className="text-xs font-mono uppercase tracking-wider text-[#4EF0D0]">
                  Kualitas Hidup &amp; Kontrol Veteran
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="font-semibold text-xs text-[#EAE4D3]">
                      Kecepatan Jam Konter (di luar mini-game)
                    </div>
                    <div className="text-[11px] text-[#EAE4D3]/70">
                      Mempercepat jam &amp; antrean konter tanpa mengubah kecepatan mini-game.
                    </div>
                  </div>
                  <div className="flex gap-1">
                    {([1, 1.5, 2] as const).map((spd) => (
                      <button
                        key={spd}
                        type="button"
                        onClick={() => updateSettings({ gameSpeed: spd })}
                        className={`px-2.5 py-1 min-h-[30px] rounded text-xs font-mono border ${
                          (settings.gameSpeed ?? 1) === spd
                            ? 'border-[#4EF0D0] bg-[#4EF0D0]/20 text-[#4EF0D0] font-bold'
                            : 'border-[#EAE4D3]/20 text-[#EAE4D3]/75 hover:border-[#EAE4D3]/45'
                        }`}
                      >
                        {spd}x
                      </button>
                    ))}
                  </div>
                </div>

                <label className="flex items-start justify-between gap-4 cursor-pointer text-xs">
                  <div>
                    <div className="font-semibold text-[#EAE4D3]">Inspeksi Padat (Langsung Cek Inti)</div>
                    <div className="text-[11px] text-[#EAE4D3]/70">
                      Membuka panel Inspeksi Cepat sebagai bawaan agar penerima order lebih ringkas.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(settings.compactInspection)}
                    onChange={(e) => updateSettings({ compactInspection: e.target.checked })}
                    className="mt-1 h-4 w-4 accent-[#4EF0D0]"
                  />
                </label>

                <label className="flex items-start justify-between gap-4 cursor-pointer text-xs">
                  <div>
                    <div className="font-semibold text-[#EAE4D3]">Selesaikan Otomatis Order Tier 1 (★5)</div>
                    <div className="text-[11px] text-[#EAE4D3]/70">
                      Bolehkan penyelesaian cepat untuk order non-cerita Tier 1 bila seluruh modul Peringkat 5 (95% rata-rata akurasi, ½ XP, 0 Penguasaan/Momentum).
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(settings.autoCompleteEnabled)}
                    onChange={(e) => updateSettings({ autoCompleteEnabled: e.target.checked })}
                    className="mt-1 h-4 w-4 accent-[#F5A623]"
                  />
                </label>

                <label className="flex items-start justify-between gap-4 cursor-pointer text-xs">
                  <div>
                    <div className="font-semibold text-[#EAE4D3]">Lewati Animasi Transisi Ringkas</div>
                    <div className="text-[11px] text-[#EAE4D3]/70">
                      Mempercepat perpindahan antar kartu tanpa mengorbankan kejelasan.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={Boolean(settings.skipAnimations)}
                    onChange={(e) => updateSettings({ skipAnimations: e.target.checked })}
                    className="mt-1 h-4 w-4 accent-[#4EF0D0]"
                  />
                </label>

                <div className="text-[10px] font-mono text-[#EAE4D3]/70 border-t border-[#EAE4D3]/10 pt-1.5">
                  Hotkey Cepat: [B] Buku Teknisi · [M] Mute Musik · [F] Seduh Kopi · [A]/[S] Terima/Titip · [R] Uji Nyala · [D] Order Berikutnya
                </div>
              </div>

              <label className="flex items-start justify-between gap-4 cursor-pointer">
                <div>
                  <div className="font-semibold text-sm text-[#EAE4D3]">
                    {ID_STRINGS.settings.zenModeLabel}
                  </div>
                  <div className="text-xs text-[#EAE4D3]/70">
                    {ID_STRINGS.settings.zenModeDesc}
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.zenMode}
                  onChange={(e) => updateSettings({ zenMode: e.target.checked })}
                  className="mt-1 h-4 w-4 accent-[#4EF0D0]"
                />
              </label>

              <label className="flex items-start justify-between gap-4 cursor-pointer border-t border-[#EAE4D3]/15 pt-3">
                <div>
                  <div className="font-semibold text-xs text-[#EAE4D3]">
                    Tampilkan Semua Fitur &amp; Menu Sejak Hari 1
                  </div>
                  <div className="text-[11px] text-[#EAE4D3]/70">
                    Lewati pengungkapan bertahap dan langsung buka semua menu di Buku Teknisi &amp; Konter.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(settings.showAllFeatures)}
                  onChange={(e) => updateSettings({ showAllFeatures: e.target.checked })}
                  className="mt-1 h-4 w-4 accent-[#4EF0D0]"
                />
              </label>

              <label className="flex items-start justify-between gap-4 cursor-pointer">
                <div>
                  <div className="font-semibold text-xs text-[#EAE4D3]">
                    Tampilkan "Rekomendasi Berikutnya" di Buku Teknisi
                  </div>
                  <div className="text-[11px] text-[#EAE4D3]/70">
                    Satu baris petunjuk netral saat membuka Buku Teknisi (tanpa tekanan).
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.showNeutralRecommendation !== false}
                  onChange={(e) => updateSettings({ showNeutralRecommendation: e.target.checked })}
                  className="mt-1 h-4 w-4 accent-[#F5A623]"
                />
              </label>

              <label className="flex items-start justify-between gap-4 cursor-pointer border-t border-[#EAE4D3]/15 pt-3">
                <div>
                  <div className="font-semibold text-xs text-[#EAE4D3]">
                    Tanpa Unsur Supranatural (Tamu 02:00 Realistis)
                  </div>
                  <div className="text-[11px] text-[#EAE4D3]/70">
                    Mengubah seluruh sapaan, nama peran, dan catatan tamu pukul 02:00 menjadi pendatang malam realistis tanpa nuansa mistis.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(settings.noSupernatural)}
                  onChange={(e) => updateSettings({ noSupernatural: e.target.checked })}
                  className="mt-1 h-4 w-4 accent-[#4EF0D0]"
                />
              </label>

              <label className="flex items-start justify-between gap-4 cursor-pointer">
                <div>
                  <div className="font-semibold text-xs text-[#EAE4D3]">
                    Tampilkan Fase Siang ("Keliling Gang")
                  </div>
                  <div className="text-[11px] text-[#EAE4D3]/70">
                    Buka peta gang siang hari sebelum Persiapan Sore (boleh dilewati kapan saja dengan 1 klik).
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.showDaytime !== false}
                  onChange={(e) => updateSettings({ showDaytime: e.target.checked })}
                  className="mt-1 h-4 w-4 accent-[#F5A623]"
                />
              </label>

              <label className="flex items-start justify-between gap-4 cursor-pointer">
                <div>
                  <div className="font-semibold text-xs text-[#EAE4D3]">
                    Mode Ujian Ramah (Boleh Assist)
                  </div>
                  <div className="text-[11px] text-[#EAE4D3]/70">
                    Mengizinkan bantuan Assist saat mengikuti Ujian Sertifikasi Pak Teguh dengan bobot nilai disesuaikan.
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={Boolean(settings.examFriendlyMode)}
                  onChange={(e) => updateSettings({ examFriendlyMode: e.target.checked })}
                  className="mt-1 h-4 w-4 accent-[#4EF0D0]"
                />
              </label>

              <div className="border-t border-[#EAE4D3]/15 pt-3 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <div className="font-semibold text-sm text-[#EAE4D3]">
                      {ID_STRINGS.settings.qualityLabel}
                    </div>
                    <div className="text-xs text-[#EAE4D3]/70">
                      {ID_STRINGS.settings.qualityDesc}
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    {(['LOW', 'MEDIUM', 'HIGH'] as GraphicsQuality[]).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => updateSettings({ qualityLevel: lvl })}
                        className={`px-2.5 py-1 min-h-[32px] rounded text-xs font-mono border ${
                          settings.qualityLevel === lvl
                            ? 'border-[#4EF0D0] bg-[#4EF0D0]/20 text-[#4EF0D0] font-bold'
                            : 'border-[#EAE4D3]/20 text-[#EAE4D3]/75 hover:border-[#EAE4D3]/45'
                        }`}
                      >
                        {lvl}
                      </button>
                    ))}
                  </div>
                </div>

                {settings.qualityLevel === 'HIGH' && (
                  <label className="flex items-center justify-between gap-4 cursor-pointer text-xs text-[#EAE4D3]/85 pt-1">
                    <span>{ID_STRINGS.settings.filmGrainLabel}</span>
                    <input
                      type="checkbox"
                      checked={settings.filmGrain}
                      onChange={(e) => updateSettings({ filmGrain: e.target.checked })}
                      className="h-4 w-4 accent-[#4EF0D0]"
                    />
                  </label>
                )}
              </div>
            </>
          )}

          {sectionVisible('GAMEPLAY', 'kesulitan adaptif preset santai normal teknisi mutator hantu rekor ritual penutup malam') && (
            <>
              {/* Mode Kesulitan & Adaptif */}
              <div className="border-t border-[#EAE4D3]/15 pt-3 space-y-2.5">
                <div className="text-xs font-mono uppercase tracking-wider text-[#F5A623] inline-flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Mode Kesulitan &amp; Adaptif</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {(['SANTAI', 'NORMAL', 'TEKNISI_SEJATI'] as DifficultyPreset[]).map((pKey) => {
                    const cfg = DIFFICULTY_PRESETS[pKey];
                    const active = difficultyPreset === pKey;
                    return (
                      <button
                        key={pKey}
                        type="button"
                        onClick={() => setDifficultyPreset(pKey)}
                        className={`p-2 rounded-lg border text-left text-xs transition-colors ${
                          active
                            ? 'bg-[#1E5631]/75 border-[#4EF0D0] text-[#EAE4D3]'
                            : 'bg-[#161B2C] border-[#EAE4D3]/20 hover:border-[#F5A623]'
                        }`}
                      >
                        <div className="font-bold">{cfg.label}</div>
                        <div className="text-[10px] font-mono text-[#EAE4D3]/70 mt-0.5">
                          Tip {Math.round(cfg.tipMultiplier * 100)}% · Sewa{' '}
                          {Math.round(cfg.rentMultiplier * 100)}%
                        </div>
                      </button>
                    );
                  })}
                </div>

                <label className="flex items-start justify-between gap-4 cursor-pointer pt-1">
                  <div>
                    <div className="font-semibold text-xs text-[#EAE4D3]">
                      Kesulitan Adaptif Lembut
                    </div>
                    <div className="text-[11px] text-[#EAE4D3]/70">
                      Menyesuaikan tantangan secara halus dan transparan tanpa menghukum pemain.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={adaptiveDifficulty}
                    onChange={(e) => setAdaptiveDifficulty(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-[#4EF0D0]"
                  />
                </label>

                <div className="rounded bg-[#161B2C] border border-[#EAE4D3]/15 px-2.5 py-1.5 text-[11px] font-mono text-[#4EF0D0]">
                  Status Adaptif ({adaptiveAssessment.mode}): {adaptiveAssessment.reason}
                </div>

                <label className="flex items-start justify-between gap-4 cursor-pointer pt-1">
                  <div>
                    <div className="font-semibold text-xs text-[#EAE4D3]">
                      Kondisi Meja Dinamis (Mutator)
                    </div>
                    <div className="text-[11px] text-[#EAE4D3]/70">
                      Menambahkan tantangan atmosfer ringan di Tier 2-3 (+tip & XP). Mati otomatis di Zen/Santai.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={mutatorsEnabled}
                    onChange={(e) => setMutatorsEnabled(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-[#4EF0D0]"
                  />
                </label>

                <label className="flex items-start justify-between gap-4 cursor-pointer pt-1">
                  <div>
                    <div className="font-semibold text-xs text-[#EAE4D3]">
                      Kesulitan Adaptif per Modul
                    </div>
                    <div className="text-[11px] text-[#EAE4D3]/70">
                      Menurunkan level modul secara halus jika sering keliru, atau menaikkannya saat beruntun sempurna.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={adaptiveModuleDifficulty}
                    onChange={(e) => setAdaptiveModuleDifficulty(e.target.checked)}
                    className="mt-1 h-4 w-4 accent-[#4EF0D0]"
                  />
                </label>

                <div className="border-t border-[#EAE4D3]/15 pt-2.5 space-y-2">
                  <div className="text-xs font-mono uppercase tracking-wider text-[#F5A623]">
                    Hantu Rekor &amp; Ritual Penutup Malam
                  </div>

                  <label className="flex items-center justify-between gap-4 cursor-pointer text-xs">
                    <span>Tampilkan Penutup Malam (Sakelar Lampu &amp; Baut Tidur)</span>
                    <input
                      type="checkbox"
                      checked={closingRitualEnabled}
                      onChange={(e) => setClosingRitualEnabled(e.target.checked)}
                      className="h-4 w-4 accent-[#4EF0D0]"
                    />
                  </label>

                  <label className="flex items-center justify-between gap-4 cursor-pointer text-xs">
                    <span>Tampilkan Hantu Rekor Pribadi (Seed Tetap / Skenario / Shift)</span>
                    <input
                      type="checkbox"
                      checked={ghostSettings.enabled}
                      onChange={(e) => updateGhostSettings({ enabled: e.target.checked })}
                      className="h-4 w-4 accent-[#4EF0D0]"
                    />
                  </label>

                  <label className="flex items-center justify-between gap-4 cursor-pointer text-xs">
                    <span>Jejak Lintasan Hantu (Mati otomatis saat Reduce Motion)</span>
                    <input
                      type="checkbox"
                      checked={ghostSettings.showTrail}
                      onChange={(e) => updateGhostSettings({ showTrail: e.target.checked })}
                      className="h-4 w-4 accent-[#4EF0D0]"
                    />
                  </label>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono text-[11px] text-[#EAE4D3]/75">
                      Hantu ({ghostVaultStats.count}/200 · {Math.round(ghostVaultStats.bytesUsed / 1024)} KB)
                      {ghostVaultStats.corrupted ? ' · Data terdeteksi rusak!' : ''}
                    </span>
                    <div className="flex items-center gap-1.5">
                      {(['BEST', 'LAST'] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => updateGhostSettings({ mode: m })}
                          className={`px-2 py-0.5 rounded border text-[10px] font-mono ${
                            ghostSettings.mode === m
                              ? 'bg-[#4EF0D0] text-[#0F1423] border-[#4EF0D0] font-bold'
                              : 'bg-[#161B2C] text-[#EAE4D3]/75 border-[#EAE4D3]/20'
                          }`}
                        >
                          {m === 'BEST' ? 'Terbaik' : 'Terakhir'}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={clearAllGhostData}
                        className="px-2 py-0.5 rounded border border-[#E05A47]/60 bg-[#251A24] text-[#FFC4A8] text-[10px] font-mono hover:brightness-110"
                      >
                        Bersihkan Hantu
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {sectionVisible('AUDIO', 'audio suara volume musik ambience sfx mono jingle logo kaset lo-fi') && (
            <>
              <div className="flex items-center justify-between gap-2 pb-1">
                <span className="ms-text-caption font-mono ms-text-secondary">
                  Pengaturan Suara &amp; Musik
                </span>
                <Button
                  variant="ghost"
                  onClick={() => {
                    updateSettings({
                      volumeMusic: DEFAULT_SETTINGS.volumeMusic,
                      volumeAmbience: DEFAULT_SETTINGS.volumeAmbience,
                      volumeSfx: DEFAULT_SETTINGS.volumeSfx,
                      monoAudio: DEFAULT_SETTINGS.monoAudio,
                      logoJingleEnabled: DEFAULT_SETTINGS.logoJingleEnabled,
                    });
                    setImportMessage({ text: 'Kategori Audio dikembalikan ke default.', ok: true });
                  }}
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Kembalikan Default</span>
                </Button>
              </div>
              <div className="border-t border-[#EAE4D3]/15 pt-3 space-y-2.5">
                <div className="text-xs font-mono uppercase tracking-wider text-[#4EF0D0]">
                  {ID_STRINGS.settings.audioTitle}
                </div>

                <div className="grid grid-cols-[140px_1fr_44px] items-center gap-3 text-sm">
                  <span>{ID_STRINGS.settings.volumeMusic}</span>
                  <input
                    type="range"
                    aria-label={ID_STRINGS.settings.volumeMusic}
                    min={0}
                    max={1}
                    step={0.05}
                    value={settings.volumeMusic}
                    onChange={(e) => updateSettings({ volumeMusic: Number(e.target.value) })}
                    className="accent-[#F5A623]"
                  />
                  <span className="font-mono text-xs text-right">
                    {Math.round(settings.volumeMusic * 100)}%
                  </span>
                </div>

                <div className="grid grid-cols-[140px_1fr_44px] items-center gap-3 text-sm">
                  <span>{ID_STRINGS.settings.volumeAmbience}</span>
                  <input
                    type="range"
                    aria-label={ID_STRINGS.settings.volumeAmbience}
                    min={0}
                    max={1}
                    step={0.05}
                    value={settings.volumeAmbience}
                    onChange={(e) => updateSettings({ volumeAmbience: Number(e.target.value) })}
                    className="accent-[#4EF0D0]"
                  />
                  <span className="font-mono text-xs text-right">
                    {Math.round(settings.volumeAmbience * 100)}%
                  </span>
                </div>

                <div className="grid grid-cols-[140px_1fr_44px] items-center gap-3 text-sm">
                  <span>{ID_STRINGS.settings.volumeSfx}</span>
                  <input
                    type="range"
                    aria-label={ID_STRINGS.settings.volumeSfx}
                    min={0}
                    max={1}
                    step={0.05}
                    value={settings.volumeSfx}
                    onChange={(e) => updateSettings({ volumeSfx: Number(e.target.value) })}
                    className="accent-[#F5A623]"
                  />
                  <span className="font-mono text-xs text-right">
                    {Math.round(settings.volumeSfx * 100)}%
                  </span>
                </div>

                <label className="flex items-center justify-between gap-4 cursor-pointer text-xs pt-1">
                  <span>Audio Mono (gabungkan kanal kiri/kanan)</span>
                  <input
                    type="checkbox"
                    checked={settings.monoAudio}
                    onChange={(e) => updateSettings({ monoAudio: e.target.checked })}
                    className="h-4 w-4 accent-[#4EF0D0]"
                  />
                </label>

                <div className="flex items-center justify-between gap-2 pt-1 text-xs">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.logoJingleEnabled !== false}
                      onChange={(e) => updateSettings({ logoJingleEnabled: e.target.checked })}
                      className="h-4 w-4 accent-[#F5A623]"
                    />
                    <span>Jingle Logo saat Mulai (2 dtk)</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      SoundEngine.unlock();
                      SoundEngine.playLogoJingle();
                    }}
                    className="px-2 py-1 rounded border border-[#4EF0D0]/45 bg-[#161B2C] text-[11px] font-mono text-[#4EF0D0] inline-flex items-center gap-1 hover:border-[#4EF0D0]"
                  >
                    <Play className="w-3 h-3" aria-hidden="true" />
                    <span>Tes Jingle</span>
                  </button>
                </div>
              </div>

              {/* Pemutar Kaset Lo-Fi */}
              <div className="border-t border-[#EAE4D3]/15 pt-3 space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="uppercase tracking-wider text-[#4EF0D0] inline-flex items-center gap-1.5">
                    <Disc3 className="w-3.5 h-3.5" aria-hidden="true" />
                    Pemutar Kaset Lo-Fi
                  </span>
                  {!ownedUpgrades.includes('pemutar_lofi') && (
                    <span className="text-[11px] text-[#F5A623]">
                      Upgrade dibutuhkan untuk ganti kaset
                    </span>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {ALL_MUSIC_CASSETTES.map((cassette) => {
                    const isUnlocked = unlockedTracks.includes(cassette.id);
                    const isSelected = selectedTrack === cassette.id;
                    const canSwitch = isUnlocked && ownedUpgrades.includes('pemutar_lofi');
                    return (
                      <button
                        key={cassette.id}
                        type="button"
                        disabled={!canSwitch && !isSelected}
                        onClick={() => selectMusicTrack(cassette.id)}
                        className={`text-left p-2.5 rounded-lg border text-xs transition-colors ${
                          isSelected
                            ? 'bg-[#1E5631]/75 border-[#4EF0D0] text-[#EAE4D3]'
                            : isUnlocked
                              ? 'bg-[#161B2C] border-[#EAE4D3]/20 hover:border-[#F5A623] disabled:opacity-65'
                              : 'bg-[#080B14]/70 border-[#EAE4D3]/10 text-[#EAE4D3]/50'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1 font-bold">
                          <span className="truncate">{cassette.title}</span>
                          {!isUnlocked && <Lock className="w-3 h-3 shrink-0" aria-hidden="true" />}
                        </div>
                        <div className="text-[11px] opacity-75 mt-0.5 leading-snug">
                          {isUnlocked ? cassette.subtitle : cassette.unlockHint}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}

          {sectionVisible('SAVE', 'save ekspor impor backup 3 slot pulihkan log playtest telemetry') && (
              <div className="border-t border-[#EAE4D3]/15 pt-3 space-y-2">
                <div className="text-xs font-mono uppercase tracking-wider text-[#F5A623]">
                  {ID_STRINGS.settings.saveTitle}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleExport}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[32px] rounded bg-[#1A3B3A] border border-[#4EF0D0]/50 text-sm hover:bg-[#1E5631] transition-colors"
                  >
                    <Download className="w-4 h-4 text-[#4EF0D0]" />
                    {ID_STRINGS.settings.exportButton}
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[32px] rounded bg-[#1A3B3A] border border-[#F5A623]/50 text-sm hover:bg-[#1E5631] transition-colors"
                  >
                    <Upload className="w-4 h-4 text-[#F5A623]" />
                    {ID_STRINGS.settings.importButton}
                  </button>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".json,application/json"
                    onChange={handleImportFile}
                    className="hidden"
                  />
                </div>

                {/* Backup Bergulir 3 Slot Otomatis & Pemulihan 1-Klik */}
                {backupSlots.length > 0 && (
                  <div className="mt-2.5 pt-2.5 border-t border-[#EAE4D3]/10 space-y-1.5">
                    <div className="text-[11px] font-mono text-[#4EF0D0]">
                      Backup Bergulir Otomatis ({backupSlots.length}/3 Slot):
                    </div>
                    <div className="space-y-1">
                      {backupSlots.map((slot) => (
                        <div
                          key={`${slot.slotIndex}_${slot.checksum}`}
                          className="flex flex-wrap items-center justify-between gap-2 rounded bg-[#161B2C] border border-[#EAE4D3]/15 px-2.5 py-1.5 text-[11px] font-mono"
                        >
                          <span className="text-[#EAE4D3]/85 truncate">
                            #{slot.slotIndex} · H{slot.day} ({slot.phase}) · {slot.reason}
                          </span>
                          <button
                            type="button"
                            onClick={() => {
                              const ok = restoreFromBackupSlot(slot.slotIndex);
                              if (ok) {
                                setImportMessage({
                                  text: `Dipulihkan ke Slot #${slot.slotIndex} (Hari ${slot.day}).`,
                                  ok: true,
                                });
                              }
                            }}
                            className="px-2 py-0.5 rounded bg-[#1E5631]/75 border border-[#4EF0D0]/50 text-[#4EF0D0] hover:brightness-110"
                          >
                            Pulihkan
                          </button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Log Playtest Lokal (Opt-In Anonim, 100% Offline) */}
                <div className="mt-3 pt-3 border-t border-[#EAE4D3]/10 space-y-2">
                  <label className="flex items-start justify-between gap-4 cursor-pointer">
                    <div>
                      <div className="font-semibold text-xs text-[#EAE4D3]">
                        Log Playtest Lokal (Opt-In, Anonim)
                      </div>
                      <div className="text-[11px] text-[#EAE4D3]/70">
                        Catat metrik keseimbangan malam secara lokal ({telemetryLogsCount} malam
                        tersimpan). Tanpa data pribadi atau koneksi jaringan.
                      </div>
                    </div>
                    <input
                      type="checkbox"
                      checked={telemetryOptIn}
                      onChange={(e) => setTelemetryOptIn(e.target.checked)}
                      className="mt-1 h-4 w-4 accent-[#4EF0D0]"
                    />
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      disabled={telemetryLogsCount === 0}
                      onClick={() => {
                        const json = exportTelemetryLogsJson();
                        const blob = new Blob([json], { type: 'application/json' });
                        const url = URL.createObjectURL(blob);
                        const link = document.createElement('a');
                        link.href = url;
                        link.download = 'midnight-solder-playtest-log.json';
                        link.click();
                        URL.revokeObjectURL(url);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[32px] rounded bg-[#161B2C] border border-[#4EF0D0]/45 text-xs font-mono hover:border-[#4EF0D0] disabled:opacity-40"
                    >
                      <Download className="w-3.5 h-3.5 text-[#4EF0D0]" aria-hidden="true" />
                      <span>Ekspor Log Playtest (.json)</span>
                    </button>
                    {telemetryLogsCount > 0 && (
                      <button
                        type="button"
                        onClick={clearTelemetryLogs}
                        className="px-3 py-1.5 min-h-[32px] rounded bg-[#161B2C] border border-[#EAE4D3]/25 text-xs font-mono text-[#EAE4D3]/75 hover:border-[#E05A47] hover:text-[#E05A47]"
                      >
                        Hapus Log
                      </button>
                    )}
                  </div>
                </div>

                {importMessage && (
                  <div
                    className={`text-xs font-mono px-2.5 py-1.5 rounded ${
                      importMessage.ok
                        ? 'bg-[#1E5631]/60 text-[#4EF0D0]'
                        : 'bg-[#E05A47]/20 text-[#E05A47]'
                    }`}
                  >
                    {importMessage.text}
                  </div>
                )}
              </div>
          )}

          {sectionVisible('ACCESSIBILITY', 'aksesibilitas preset rendah gerak kontras tinggi keyboard saja fokus santai reduce motion toggle assist snap caption font dialog skala warna protan tritan tutorial tombol') && (
            <>
              <div className="flex items-center justify-between gap-2 pb-1">
                <span className="ms-text-caption font-mono ms-text-secondary">
                  Preset &amp; Preferensi Aksesibilitas
                </span>
                <Button
                  variant="ghost"
                  onClick={() => {
                    updateSettings({
                      reduceMotion: DEFAULT_SETTINGS.reduceMotion,
                      highContrast: DEFAULT_SETTINGS.highContrast,
                      toggleHoldMode: DEFAULT_SETTINGS.toggleHoldMode,
                      assistMode: DEFAULT_SETTINGS.assistMode,
                      snapRouting: DEFAULT_SETTINGS.snapRouting,
                      colorMode: DEFAULT_SETTINGS.colorMode,
                      fontMode: DEFAULT_SETTINGS.fontMode,
                      dialogScale: DEFAULT_SETTINGS.dialogScale,
                      captionsEnabled: DEFAULT_SETTINGS.captionsEnabled,
                      hintsEnabled: DEFAULT_SETTINGS.hintsEnabled,
                    });
                    setImportMessage({ text: 'Kategori Aksesibilitas dikembalikan ke default.', ok: true });
                  }}
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  <span>Kembalikan Default</span>
                </Button>
              </div>
              {/* 4 Preset Aksesibilitas 1-Klik */}
              <div className="rounded-xl border border-[#4EF0D0]/35 bg-[#161B2C] p-3 space-y-2">
                <div className="text-xs font-mono uppercase tracking-wider text-[#4EF0D0] inline-flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Preset Aksesibilitas 1-Klik</span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      updateSettings({ reduceMotion: true, filmGrain: false });
                      updateGhostSettings({ showTrail: false });
                    }}
                    className="px-2.5 py-2 rounded-lg border border-[#EAE4D3]/20 bg-[#0F1423] hover:border-[#4EF0D0] text-left"
                  >
                    <div className="font-bold text-[#EAE4D3]">Rendah Gerak</div>
                    <div className="text-[10px] text-[#EAE4D3]/65">Kurangi animasi &amp; getar</div>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateSettings({
                        colorMode: 'HIGH_CONTRAST',
                        highContrast: true,
                        fontMode: 'SIMPLE',
                        dialogScale: 1.2,
                      })
                    }
                    className="px-2.5 py-2 rounded-lg border border-[#EAE4D3]/20 bg-[#0F1423] hover:border-[#4EF0D0] text-left"
                  >
                    <div className="font-bold text-[#EAE4D3]">Kontras Tinggi</div>
                    <div className="text-[10px] text-[#EAE4D3]/65">Huruf jelas &amp; teks besar</div>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      updateSettings({
                        toggleHoldMode: true,
                        snapRouting: true,
                        assistMode: true,
                      })
                    }
                    className="px-2.5 py-2 rounded-lg border border-[#EAE4D3]/20 bg-[#0F1423] hover:border-[#4EF0D0] text-left"
                  >
                    <div className="font-bold text-[#EAE4D3]">Keyboard Saja</div>
                    <div className="text-[10px] text-[#EAE4D3]/65">Toggle, snap &amp; assist aktif</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      updateSettings({ zenMode: true });
                      setAdaptiveDifficulty(false);
                      setMutatorsEnabled(false);
                    }}
                    className="px-2.5 py-2 rounded-lg border border-[#EAE4D3]/20 bg-[#0F1423] hover:border-[#F5A623] text-left"
                  >
                    <div className="font-bold text-[#F5A623]">Fokus Santai</div>
                    <div className="text-[10px] text-[#EAE4D3]/65">Zen Mode &amp; tanpa mutator</div>
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <label className="flex items-start justify-between gap-4 cursor-pointer">
                  <div>
                    <div className="font-semibold text-sm text-[#EAE4D3]">
                      {ID_STRINGS.settings.reduceMotionLabel}
                    </div>
                    <div className="text-xs text-[#EAE4D3]/70">
                      {ID_STRINGS.settings.reduceMotionDesc}
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.reduceMotion}
                    onChange={(e) => updateSettings({ reduceMotion: e.target.checked })}
                    className="mt-1 h-4 w-4 accent-[#F5A623]"
                  />
                </label>

                <label className="flex items-start justify-between gap-4 cursor-pointer">
                  <div>
                    <div className="font-semibold text-sm text-[#EAE4D3]">
                      Mode Toggle (Pengganti Tahan-Klik)
                    </div>
                    <div className="text-xs text-[#EAE4D3]/70">
                      Klik sekali mulai / klik lagi berhenti untuk Solder & Buka Baut.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.toggleHoldMode}
                    onChange={(e) => updateSettings({ toggleHoldMode: e.target.checked })}
                    className="mt-1 h-4 w-4 accent-[#4EF0D0]"
                  />
                </label>

                <label className="flex items-start justify-between gap-4 cursor-pointer">
                  <div>
                    <div className="font-semibold text-sm text-[#EAE4D3]">
                      Mode Assist Mini-Game
                    </div>
                    <div className="text-xs text-[#EAE4D3]/70">
                      Zona emas solder lebih lebar & waktu kunci osiloskop lebih santai.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.assistMode}
                    onChange={(e) => updateSettings({ assistMode: e.target.checked })}
                    className="mt-1 h-4 w-4 accent-[#4EF0D0]"
                  />
                </label>

                <label className="flex items-start justify-between gap-4 cursor-pointer">
                  <div>
                    <div className="font-semibold text-sm text-[#EAE4D3]">
                      Snap Jalur PCB (Trace Routing)
                    </div>
                    <div className="text-xs text-[#EAE4D3]/70">
                      Klik sel lurus sejajar untuk menyambung otomatis tanpa harus menyeret.
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.snapRouting}
                    onChange={(e) => updateSettings({ snapRouting: e.target.checked })}
                    className="mt-1 h-4 w-4 accent-[#4EF0D0]"
                  />
                </label>

                <label className="flex items-start justify-between gap-4 cursor-pointer">
                  <div>
                    <div className="font-semibold text-sm text-[#EAE4D3]">
                      Keterangan Audio Visual
                    </div>
                    <div className="text-xs text-[#EAE4D3]/70">
                      Tampilkan teks efek suara seperti [petir], [lonceng pintu], [statis mereda].
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.captionsEnabled}
                    onChange={(e) => updateSettings({ captionsEnabled: e.target.checked })}
                    className="mt-1 h-4 w-4 accent-[#F5A623]"
                  />
                </label>

                <label className="flex items-start justify-between gap-4 cursor-pointer">
                  <div>
                    <div className="font-semibold text-sm text-[#EAE4D3]">
                      {ID_STRINGS.settings.simpleFontLabel}
                    </div>
                    <div className="text-xs text-[#EAE4D3]/70">
                      {ID_STRINGS.settings.simpleFontDesc}
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={settings.fontMode === 'SIMPLE'}
                    onChange={(e) =>
                      updateSettings({ fontMode: e.target.checked ? 'SIMPLE' : 'PIXEL' })
                    }
                    className="mt-1 h-4 w-4 accent-[#4EF0D0]"
                  />
                </label>

                <div className="grid grid-cols-[150px_1fr_44px] items-center gap-3 text-xs pt-1">
                  <span>{ID_STRINGS.settings.dialogScaleLabel}</span>
                  <input
                    type="range"
                    aria-label={ID_STRINGS.settings.dialogScaleLabel}
                    min={1}
                    max={1.5}
                    step={0.1}
                    value={settings.dialogScale}
                    onChange={(e) => updateSettings({ dialogScale: Number(e.target.value) })}
                    className="accent-[#F5A623]"
                  />
                  <span className="font-mono text-right">
                    {Math.round(settings.dialogScale * 100)}%
                  </span>
                </div>

                {/* Mode Warna & Kontras */}
                <div className="border-t border-[#EAE4D3]/15 pt-3 space-y-2">
                  <div className="text-xs font-mono text-[#4EF0D0] uppercase">Mode Warna</div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs font-mono">
                    {(
                      [
                        ['NORMAL', 'Normal'],
                        ['PROTAN_DEUTAN', 'Protanopia / Deutan'],
                        ['TRITAN', 'Tritanopia'],
                        ['HIGH_CONTRAST', 'Kontras Tinggi'],
                      ] as [ColorBlindMode, string][]
                    ).map(([modeId, label]) => (
                      <button
                        key={modeId}
                        type="button"
                        onClick={() =>
                          updateSettings({
                            colorMode: modeId,
                            highContrast: modeId === 'HIGH_CONTRAST',
                          })
                        }
                        className={`px-2.5 py-1.5 min-h-[32px] rounded border text-left ${
                          settings.colorMode === modeId
                            ? 'border-[#4EF0D0] bg-[#4EF0D0]/20 text-[#4EF0D0] font-bold'
                            : 'border-[#EAE4D3]/20 text-[#EAE4D3]/80'
                        }`}
                      >
                        {label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Petunjuk & Tutorial */}
                <div className="border-t border-[#EAE4D3]/15 pt-3 flex items-center justify-between gap-3">
                  <label className="flex items-center gap-2 text-xs text-[#EAE4D3]/85 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.hintsEnabled}
                      onChange={(e) => updateSettings({ hintsEnabled: e.target.checked })}
                      className="h-4 w-4 accent-[#4EF0D0]"
                    />
                    <span>Petunjuk Fitur Pertama Kali</span>
                  </label>

                  <button
                    type="button"
                    onClick={() => {
                      replayTutorial();
                      onClose();
                    }}
                    className="px-2.5 py-1 min-h-[32px] rounded border border-[#4EF0D0]/50 bg-[#1A3B3A] text-xs font-mono text-[#4EF0D0] hover:bg-[#1E5631]"
                  >
                    Putar Ulang Tutorial
                  </button>
                </div>

                {/* Remap Tombol Keyboard */}
                <div className="border-t border-[#EAE4D3]/15 pt-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono text-[#F5A623] uppercase">
                      Pemetaan Tombol
                    </span>
                    <button
                      type="button"
                      onClick={resetKeyBindings}
                      className="px-2 py-1 min-h-[32px] rounded border border-[#EAE4D3]/25 text-[11px] font-mono text-[#EAE4D3]/80 hover:border-[#F5A623] inline-flex items-center gap-1"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>Reset Default</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs font-mono">
                    {(
                      [
                        ['toggleView', 'Pindah Konter/Meja', keyBindings.toggleView],
                        ['pause', 'Jeda Waktu', keyBindings.pause],
                        ['menu', 'Menu Pengaturan', keyBindings.menu],
                      ] as const
                    ).map(([field, label, currentKey]) => (
                      <div
                        key={field}
                        className="flex items-center justify-between bg-[#1A3B3A]/45 px-2.5 py-1.5 rounded border border-[#EAE4D3]/15"
                      >
                        <span className="truncate">{label}</span>
                        <button
                          type="button"
                          data-keybind-capture="1"
                          onClick={() => setCapturingTarget(field)}
                          onKeyDown={(e) => {
                            if (capturingTarget === field) captureKey(e, field);
                          }}
                          className="px-2 py-0.5 min-h-[28px] rounded bg-[#0F1423] border border-[#4EF0D0]/50 text-[#4EF0D0]"
                        >
                          {capturingTarget === field ? 'Tekan...' : formatKeyDisplay(currentKey)}
                        </button>
                      </div>
                    ))}

                    {TOOL_NAMES.map((toolName, idx) => {
                      const tag = `tool_${idx}`;
                      return (
                        <div
                          key={tag}
                          className="flex items-center justify-between bg-[#1A3B3A]/45 px-2.5 py-1.5 rounded border border-[#EAE4D3]/15"
                        >
                          <span className="truncate">Alat {idx + 1}: {toolName}</span>
                          <button
                            type="button"
                            data-keybind-capture="1"
                            onClick={() => setCapturingTarget(tag)}
                            onKeyDown={(e) => {
                              if (capturingTarget === tag) captureKey(e, { toolIndex: idx });
                            }}
                            className="px-2 py-0.5 min-h-[28px] rounded bg-[#0F1423] border border-[#F5A623]/50 text-[#F5A623]"
                          >
                            {capturingTarget === tag
                              ? 'Tekan...'
                              : formatKeyDisplay(keyBindings.tools[idx] ?? String(idx + 1))}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                  <div className="rounded bg-[#080B14]/70 border border-[#EAE4D3]/10 px-2.5 py-2 text-[11px] font-mono text-[#EAE4D3]/75 leading-relaxed">
                    <span className="text-[#4EF0D0] font-bold">Pintasan Veteran: </span>
                    <code>B</code> Buku Teknisi · <code>M</code> Bisu Musik ·{' '}
                    <code>F</code> Seduh Kopi/Teh · <code>R</code> Uji Nyala ·{' '}
                    <code>D</code> Order Berikutnya
                  </div>
                </div>
              </div>
            </>
          )}

          {sectionVisible('ABOUT', 'tentang midnight solder versi privasi offline') && (
            <div className="space-y-4">
              <div className="flex items-center gap-3 rounded-xl border border-[#4EF0D0]/30 bg-[#161B2C] p-4">
                <MidnightSolderIcon className="w-12 h-12 shrink-0" />
                <div>
                  <h3 className="font-pixel-heading text-lg font-bold text-[#F5A623]">
                    {ID_STRINGS.app.title}
                  </h3>
                  <p className="text-xs font-mono text-[#4EF0D0]">
                    {ID_STRINGS.app.subtitle} · "{ID_STRINGS.app.tagline}"
                  </p>
                </div>
              </div>
              <p className="text-xs text-[#EAE4D3]/85 leading-relaxed">
                {ID_STRINGS.settings.aboutSummary}
              </p>
              <p className="text-[11px] font-mono text-[#EAE4D3]/70 leading-relaxed rounded-lg bg-[#080B14]/70 border border-[#EAE4D3]/15 p-3">
                {ID_STRINGS.settings.aboutPrivacy}
              </p>
              <div className="text-[11px] font-mono text-[#EAE4D3]/60 flex items-center justify-between">
                <span>100% Web Audio · Canvas Prosedural · React + Vite</span>
                <span>Offline Ready</span>
              </div>
            </div>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-[#EAE4D3]/15 flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 min-h-[36px] rounded bg-[#F5A623] text-[#0F1423] font-semibold text-sm hover:brightness-110"
          >
            {ID_STRINGS.settings.close}
          </button>
        </div>
      </div>
    </div>
  );
}
