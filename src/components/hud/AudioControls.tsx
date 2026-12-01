import { ChangeEvent, useRef, useState } from 'react';
import { Download, Upload, Volume2, X } from 'lucide-react';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { GraphicsQuality } from '../../types/game';

interface AudioControlsProps {
  isOpen: boolean;
  onClose: () => void;
}

export function AudioControls({ isOpen, onClose }: AudioControlsProps) {
  const settings = useGameStore((s) => s.settings);
  const updateSettings = useGameStore((s) => s.updateSettings);
  const exportSaveJson = useGameStore((s) => s.exportSaveJson);
  const importSaveJson = useGameStore((s) => s.importSaveJson);

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [importMessage, setImportMessage] = useState<{
    text: string;
    ok: boolean;
  } | null>(null);

  if (!isOpen) return null;

  const handleExport = () => {
    const json = exportSaveJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `korslet-kenangan-save.json`;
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

  return (
    <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-lg rounded-xl border-2 border-[#F5A623]/60 bg-[#0F1423] p-6 shadow-2xl animate-pop-in">
        <div className="flex items-center justify-between border-b border-[#EAE4D3]/15 pb-3">
          <h2 className="text-lg font-bold text-[#F5A623] flex items-center gap-2">
            <Volume2 className="w-5 h-5" />
            {ID_STRINGS.settings.title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded hover:bg-[#EAE4D3]/10 text-[#EAE4D3]"
            aria-label={ID_STRINGS.settings.close}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-4 space-y-4">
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
                {ID_STRINGS.settings.highContrastLabel}
              </div>
              <div className="text-xs text-[#EAE4D3]/70">
                {ID_STRINGS.settings.highContrastDesc}
              </div>
            </div>
            <input
              type="checkbox"
              checked={settings.highContrast}
              onChange={(e) => updateSettings({ highContrast: e.target.checked })}
              className="mt-1 h-4 w-4 accent-[#F5A623]"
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
                    className={`px-2.5 py-1 rounded text-xs font-mono border ${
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

          <div className="border-t border-[#EAE4D3]/15 pt-3 space-y-2.5">
            <div className="text-xs font-mono uppercase tracking-wider text-[#4EF0D0]">
              {ID_STRINGS.settings.audioTitle}
            </div>

            <div className="grid grid-cols-[140px_1fr_44px] items-center gap-3 text-sm">
              <span>{ID_STRINGS.settings.volumeMusic}</span>
              <input
                type="range"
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
          </div>

          <div className="border-t border-[#EAE4D3]/15 pt-3 space-y-2">
            <div className="text-xs font-mono uppercase tracking-wider text-[#F5A623]">
              {ID_STRINGS.settings.saveTitle}
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={handleExport}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#1A3B3A] border border-[#4EF0D0]/50 text-sm hover:bg-[#1E5631] transition-colors"
              >
                <Download className="w-4 h-4 text-[#4EF0D0]" />
                {ID_STRINGS.settings.exportButton}
              </button>

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-[#1A3B3A] border border-[#F5A623]/50 text-sm hover:bg-[#1E5631] transition-colors"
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
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded bg-[#F5A623] text-[#0F1423] font-semibold text-sm hover:brightness-110"
          >
            {ID_STRINGS.settings.close}
          </button>
        </div>
      </div>
    </div>
  );
}
