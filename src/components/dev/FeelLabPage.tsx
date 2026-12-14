import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, CheckCircle2, Copy, Download, Play, RotateCcw, Sliders, Sparkles, Upload } from 'lucide-react';
import { ParticlePool } from '../../art/Particles';
import {
  auditAllModulesJuiceChecklist,
  FEEL_PRESETS_BY_MODULE,
  FeelPreset,
} from '../../data/feelPresets';
import { SoundEngine } from '../../engine/SoundEngine';
import { MiniGameType, RepairModule } from '../../types/game';
import { getAllMiniGameDefinitions } from '../minigames/core/MiniGameRegistry';
import { MiniGameShell } from '../minigames/core/MiniGameShell';

interface FeelLabPageProps {
  onExit: () => void;
}

export function FeelLabPage({ onExit }: FeelLabPageProps) {
  const definitions = useMemo(() => getAllMiniGameDefinitions(), []);
  const auditRows = useMemo(() => auditAllModulesJuiceChecklist(), []);
  const [selectedType, setSelectedType] = useState<MiniGameType>('SOLDERING');
  const [presets, setPresets] = useState<Record<MiniGameType, FeelPreset>>(() => ({
    ...FEEL_PRESETS_BY_MODULE,
  }));
  const [difficulty, setDifficulty] = useState<1 | 2 | 3>(1);
  const [shellOpen, setShellOpen] = useState(false);
  const [importText, setImportText] = useState('');
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [hitstopFlash, setHitstopFlash] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const poolRef = useRef<ParticlePool>(new ParticlePool(96));
  const hitstopTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (hitstopTimerRef.current !== null) {
        window.clearTimeout(hitstopTimerRef.current);
      }
    };
  }, []);

  const currentPreset = presets[selectedType] ?? FEEL_PRESETS_BY_MODULE.SOLDERING;
  const activeDef = definitions.find((d) => d.id === selectedType) ?? definitions[0];

  useEffect(() => {
    let rafId = 0;
    let last = performance.now();
    const render = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (canvas && ctx) {
        poolRef.current.update(dt);
        ctx.fillStyle = '#090E1B';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.strokeStyle = 'rgba(78,240,208,0.12)';
        ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
        poolRef.current.render(ctx);
      }
      rafId = window.requestAnimationFrame(render);
    };
    rafId = window.requestAnimationFrame(render);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const updateCurrent = (partial: Partial<FeelPreset>) => {
    setPresets((prev) => ({
      ...prev,
      [selectedType]: {
        ...(prev[selectedType] ?? FEEL_PRESETS_BY_MODULE[selectedType]),
        ...partial,
      },
    }));
  };

  const triggerPreviewPulse = (isSuccess: boolean) => {
    SoundEngine.unlock();
    if (isSuccess) {
      SoundEngine.playSuccessTing();
      SoundEngine.playLedgerTick(0.9);
    } else {
      SoundEngine.playSparkError();
    }
    poolRef.current.spawn(
      currentPreset.particleKind,
      190,
      90,
      currentPreset.particleCount,
      false
    );
    if (currentPreset.hitstopMs > 0) {
      setHitstopFlash(true);
      if (hitstopTimerRef.current !== null) {
      window.clearTimeout(hitstopTimerRef.current);
    }
    hitstopTimerRef.current = window.setTimeout(() => {
      hitstopTimerRef.current = null;
      setHitstopFlash(false);
    }, currentPreset.hitstopMs);
    }
  };

  const handleExportJson = () => {
    const json = JSON.stringify(presets, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'midnight-solder-feel-presets.json';
    a.click();
    URL.revokeObjectURL(url);
    setStatusMsg('Preset JSON diekspor (midnight-solder-feel-presets.json).');
  };

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(currentPreset, null, 2));
      setStatusMsg(`Preset ${selectedType} disalin ke clipboard.`);
    } catch {
      setStatusMsg('Clipboard tidak tersedia di konteks ini.');
    }
  };

  const handleImportJson = () => {
    try {
      const parsed = JSON.parse(importText) as Partial<Record<MiniGameType, FeelPreset>>;
      setPresets((prev) => ({ ...prev, ...parsed }));
      setStatusMsg('Preset JSON berhasil dimuat ke Feel Lab.');
      setImportText('');
    } catch {
      setStatusMsg('Format JSON tidak valid.');
    }
  };

  const testModule: RepairModule = {
    id: `feel_test_${selectedType}`,
    label: `Uji Feel · ${activeDef?.displayName ?? selectedType}`,
    type: selectedType,
    variant: activeDef?.variants[0]?.id ?? 'CLASSIC',
    moduleSeed: 1337 + difficulty * 17,
    position: { x: 50, y: 50 },
    requiredPart: selectedType === 'COMPONENT_SWAP' ? 'resistor' : undefined,
    difficulty,
    isDiagnosed: true,
    isCompleted: false,
    accuracyScore: 0,
  };

  const passedCount = auditRows.filter((r) => r.passed).length;

  return (
    <div className="min-h-screen bg-[#080B14] text-[#EAE4D3] p-4 sm:p-6 space-y-5">
      <header className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 border-b border-[#EAE4D3]/15 pb-4">
        <div>
          <h1 className="text-xl font-bold text-[#F5A623] font-pixel-heading flex items-center gap-2">
            <Sliders className="w-5 h-5 text-[#4EF0D0]" />
            <span>Midnight Solder · Feel Lab (?feel=1)</span>
          </h1>
          <p className="text-xs font-mono text-[#EAE4D3]/70">
            Audit juice, hitstop, shake, partikel &amp; audio mix untuk seluruh 17 modul mini-game ({passedCount}/{auditRows.length} Lolos Audit).
          </p>
        </div>
        <button
          type="button"
          onClick={onExit}
          className="px-3.5 py-2 rounded-lg bg-[#1A3B3A] border border-[#4EF0D0]/60 text-xs font-mono text-[#4EF0D0] inline-flex items-center gap-1.5 hover:bg-[#1E5631]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Game</span>
        </button>
      </header>

      <main className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-[260px_1fr_320px] gap-4 items-start">
        {/* Kiri: Daftar 17 Modul */}
        <section className="rounded-xl border border-[#EAE4D3]/15 bg-[#0F1423] p-3 space-y-1.5 max-h-[75vh] overflow-y-auto">
          <div className="text-xs font-mono text-[#4EF0D0] font-bold px-1 pb-1">
            17 Modul Terdaftar
          </div>
          {definitions.map((def) => {
            const active = def.id === selectedType;
            const audit = auditRows.find((r) => r.moduleType === def.id);
            return (
              <button
                key={def.id}
                type="button"
                onClick={() => setSelectedType(def.id)}
                className={`w-full text-left px-2.5 py-2 rounded-lg border text-xs font-mono flex items-center justify-between gap-2 transition-colors ${
                  active
                    ? 'bg-[#1E5631]/65 border-[#4EF0D0] text-[#4EF0D0] font-bold'
                    : 'bg-[#161B2C] border-[#EAE4D3]/10 text-[#EAE4D3]/80 hover:border-[#F5A623]/60'
                }`}
              >
                <span className="truncate">{def.displayName}</span>
                {audit?.passed && <CheckCircle2 className="w-3.5 h-3.5 text-[#4EF0D0] shrink-0" />}
              </button>
            );
          })}
        </section>

        {/* Tengah: Slider + Pratinjau Partikel & Uji Modul */}
        <section className="rounded-xl border border-[#F5A623]/40 bg-[#0F1423] p-4 sm:p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EAE4D3]/10 pb-3">
            <div>
              <h2 className="text-base font-bold text-[#F5A623]">{activeDef?.displayName}</h2>
              <p className="text-xs font-mono text-[#4EF0D0]">{currentPreset.outroSuccessStyle}</p>
            </div>
            <div className="flex items-center gap-1.5">
              {([1, 2, 3] as const).map((lv) => (
                <button
                  key={lv}
                  type="button"
                  onClick={() => setDifficulty(lv)}
                  className={`px-2.5 py-1 rounded text-xs font-mono border ${
                    difficulty === lv
                      ? 'bg-[#F5A623] text-[#0F1423] border-[#F5A623] font-bold'
                      : 'bg-[#161B2C] text-[#EAE4D3]/75 border-[#EAE4D3]/20'
                  }`}
                >
                  L{lv}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShellOpen(true)}
                className="px-3 py-1.5 rounded-lg bg-[#4EF0D0] text-[#0F1423] font-bold text-xs inline-flex items-center gap-1.5 hover:brightness-110"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Uji Modul Nyata</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs font-mono">
            {(
              [
                ['Hitstop (ms)', 'hitstopMs', 0, 120, 5],
                ['Intensitas Shake', 'shakeIntensity', 0, 10, 1],
                ['Jumlah Partikel', 'particleCount', 2, 32, 2],
                ['Audio Mix Scale', 'audioMixScale', 0.4, 1.4, 0.05],
                ['Durasi Intro (<250ms)', 'introDurationMs', 100, 240, 10],
              ] as const
            ).map(([label, field, min, max, step]) => (
              <label
                key={field}
                className="rounded-lg border border-[#EAE4D3]/15 bg-[#161B2C] p-3 space-y-1.5"
              >
                <div className="flex justify-between">
                  <span className="text-[#EAE4D3]/85">{label}</span>
                  <span className="text-[#4EF0D0] font-bold">{currentPreset[field]}</span>
                </div>
                <input
                  type="range"
                  min={min}
                  max={max}
                  step={step}
                  value={currentPreset[field]}
                  onChange={(e) => updateCurrent({ [field]: Number(e.target.value) })}
                  className="w-full accent-[#F5A623]"
                />
              </label>
            ))}
          </div>

          <div className="rounded-xl border border-[#4EF0D0]/30 bg-[#141A2C] p-3 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
              <span className="text-[#4EF0D0] font-bold inline-flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5" />
                Kanvas Tes Partikel ({currentPreset.particleKind})
              </span>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => triggerPreviewPulse(true)}
                  className="px-2.5 py-1 rounded bg-[#1E5631] border border-[#4EF0D0] text-[#4EF0D0] hover:brightness-110"
                >
                  Uji Sukses + SFX
                </button>
                <button
                  type="button"
                  onClick={() => triggerPreviewPulse(false)}
                  className="px-2.5 py-1 rounded bg-[#3A1E24] border border-[#E05A47]/60 text-[#FFC4A8] hover:brightness-110"
                >
                  Uji Gagal Lunak
                </button>
              </div>
            </div>
            <canvas
              ref={canvasRef}
              width={380}
              height={160}
              className={`w-full max-w-md mx-auto block rounded-lg border transition-all ${
                hitstopFlash ? 'border-[#F5A623] scale-[1.01]' : 'border-[#EAE4D3]/15'
              }`}
            />
            <div className="text-[11px] font-mono text-[#EAE4D3]/80 space-y-0.5">
              <div>
                <strong className="text-[#F5A623]">Pasangan SFX:</strong>{' '}
                {currentPreset.sfxPair.join(' · ')}
              </div>
              <div>
                <strong className="text-[#F5A623]">Microcopy Hint:</strong>{' '}
                {currentPreset.microcopyHint}
              </div>
              <div>
                <strong className="text-[#F5A623]">Gagal Lunak:</strong>{' '}
                {currentPreset.softFailCue}
              </div>
            </div>
          </div>
        </section>

        {/* Kanan: Ekspor / Impor JSON */}
        <section className="rounded-xl border border-[#EAE4D3]/15 bg-[#0F1423] p-4 space-y-3">
          <div className="text-xs font-mono text-[#F5A623] font-bold">
            Ekspor &amp; Impor Preset Feel JSON
          </div>
          <div className="flex flex-wrap gap-2 text-xs font-mono">
            <button
              type="button"
              onClick={handleExportJson}
              className="px-3 py-1.5 rounded bg-[#1A3B3A] border border-[#4EF0D0]/60 text-[#4EF0D0] inline-flex items-center gap-1"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Ekspor .json</span>
            </button>
            <button
              type="button"
              onClick={handleCopyJson}
              className="px-3 py-1.5 rounded bg-[#161B2C] border border-[#EAE4D3]/25 text-[#EAE4D3] inline-flex items-center gap-1"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Salin Preset Modul</span>
            </button>
            <button
              type="button"
              onClick={() => {
                setPresets({ ...FEEL_PRESETS_BY_MODULE });
                setStatusMsg('Semua preset dikembalikan ke bawaan feelPresets.ts.');
              }}
              className="px-3 py-1.5 rounded bg-[#161B2C] border border-[#F5A623]/40 text-[#F5A623] inline-flex items-center gap-1"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Bawaan</span>
            </button>
          </div>

          <textarea
            value={importText}
            onChange={(e) => setImportText(e.target.value)}
            rows={6}
            placeholder="Tempel JSON hasil Ekspor di sini untuk memuat preset..."
            className="w-full rounded-lg bg-[#080B14] border border-[#EAE4D3]/20 p-2.5 text-[11px] font-mono text-[#EAE4D3]"
          />
          <button
            type="button"
            disabled={!importText.trim()}
            onClick={handleImportJson}
            className="w-full py-1.5 rounded bg-[#F5A623] text-[#0F1423] font-bold text-xs inline-flex items-center justify-center gap-1.5 disabled:opacity-40"
          >
            <Upload className="w-3.5 h-3.5" />
            <span>Terapkan JSON ke Feel Lab</span>
          </button>

          {statusMsg && (
            <div className="rounded bg-[#1E5631]/65 border border-[#4EF0D0]/45 px-2.5 py-1.5 text-[11px] font-mono text-[#4EF0D0]">
              {statusMsg}
            </div>
          )}
        </section>
      </main>

      {shellOpen && activeDef && (
        <MiniGameShell
          definition={activeDef}
          module={testModule}
          isPractice={true}
          feelOverride={currentPreset}
          onClose={() => setShellOpen(false)}
        />
      )}
    </div>
  );
}
