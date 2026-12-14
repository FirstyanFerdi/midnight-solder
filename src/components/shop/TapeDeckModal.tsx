import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Copy,
  Disc3,
  Download,
  Lock,
  Play,
  Plus,
  Save,
  Square,
  Trash2,
  X,
} from 'lucide-react';
import { MIXTAPE_BALANCE } from '../../data/balance';
import {
  DEFAULT_MIXTAPE_PARAMS,
  isDrumPatternUnlocked,
  isProgressionUnlocked,
  MIXTAPE_BASS_PATTERNS,
  MIXTAPE_DRUM_PATTERNS,
  MIXTAPE_INSTRUMENTS,
  MIXTAPE_LABEL_COLORS,
  MIXTAPE_MOOD_ORDER,
  MIXTAPE_PROGRESSIONS,
  MIXTAPE_STICKERS,
  MOOD_SCALES,
  NOTE_NAMES,
} from '../../data/mixtapePresets';
import {
  computeProceduralCoverPattern,
  encodeMixtapeCode,
} from '../../engine/MixtapeEngine';
import { MusicEngine } from '../../engine/MusicEngine';
import { useGameStore } from '../../store/useGameStore';
import { MixtapeParams, MixtapeStickerId } from '../../types/game';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';

interface TapeDeckModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const STICKER_BADGE: Record<MixtapeStickerId, string> = {
  NONE: '·',
  BAUT_PAW: '🐾',
  RAIN_DROP: '💧',
  SOLDER_STAR: '✦',
  KEDAI_CUP: '☕',
  TOWER_SIGNAL: '📡',
  CASSETTE_HEART: '♥',
};

export function TapeDeckModal({ isOpen, onClose }: TapeDeckModalProps) {
  const level = useGameStore((s) => s.level);
  const memoriesUnlocked = useGameStore((s) => s.memoriesUnlocked);
  const achievements = useGameStore((s) => s.achievements);
  const tapesOwned = useGameStore((s) => s.tapesOwned);
  const activeTapeId = useGameStore((s) => s.activeTapeId);
  const reduceMotion = useGameStore((s) => s.settings.reduceMotion);

  const saveCustomMixtape = useGameStore((s) => s.saveCustomMixtape);
  const selectActiveCustomTape = useGameStore((s) => s.selectActiveCustomTape);
  const deleteCustomMixtape = useGameStore((s) => s.deleteCustomMixtape);
  const importMixtapeFromCode = useGameStore((s) => s.importMixtapeFromCode);

  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [title, setTitle] = useState<string>('Rintik Malam Pertama');
  const [labelColor, setLabelColor] = useState<string>(MIXTAPE_LABEL_COLORS[0]);
  const [stickerId, setStickerId] = useState<MixtapeStickerId>('BAUT_PAW');
  const [params, setParams] = useState<MixtapeParams>({ ...DEFAULT_MIXTAPE_PARAMS });
  const [isPreviewing, setIsPreviewing] = useState(false);
  const [importText, setImportText] = useState('');
  const [importFeedback, setImportFeedback] = useState<{
    ok: boolean;
    msg: string;
  } | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  const modalRef = useRef<HTMLDivElement | null>(null);
  const coverCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const copiedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copiedTimerRef.current !== null) {
        window.clearTimeout(copiedTimerRef.current);
      }
    };
  }, []);
  useModalFocusTrap(isOpen, modalRef, () => {
    setIsPreviewing(false);
    MusicEngine.setPreviewParams(null);
    onClose();
  });

  const shareCodePreview = useMemo(() => encodeMixtapeCode(params), [params]);
  const coverPattern = useMemo(() => computeProceduralCoverPattern(params), [params]);

  // Sinkronkan pratinjau audio ke MusicEngine dan bersihkan saat tutup
  useEffect(() => {
    if (!isOpen || !isPreviewing) {
      MusicEngine.setPreviewParams(null);
      return;
    }
    MusicEngine.setPreviewParams(params);
    return () => {
      MusicEngine.setPreviewParams(null);
    };
  }, [isOpen, isPreviewing, params]);

  // Render sampul kaset prosedural di kanvas piksel
  useEffect(() => {
    if (!isOpen) return;
    const canvas = coverCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);

    // Latar belakang sampul prosedural
    const cellW = Math.ceil(w / 6);
    const cellH = Math.ceil(h / 4);
    coverPattern.grid.forEach((row, r) => {
      row.forEach((palIdx, c) => {
        ctx.fillStyle = coverPattern.palette[palIdx] ?? '#0F1423';
        ctx.fillRect(c * cellW, r * cellH, cellW, cellH);
      });
    });

    // Garis aksen label kaset
    ctx.fillStyle = labelColor;
    ctx.fillRect(10, 10, w - 20, 26);
    ctx.fillStyle = '#0F1423';
    ctx.fillRect(14, 14, w - 28, 18);

    // Lubang pita & roda gulungan
    ctx.fillStyle = '#080B14';
    ctx.fillRect(36, 50, w - 72, 24);
    const reelOffsets = [62, w - 62];
    for (const cx of reelOffsets) {
      ctx.fillStyle = '#EAE4D3';
      ctx.beginPath();
      ctx.arc(cx, 62, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#080B14';
      ctx.beginPath();
      ctx.arc(cx, 62, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [isOpen, coverPattern, labelColor]);

  if (!isOpen) return null;

  const progressCtx = { level, memoriesUnlocked, achievements };

  const handleLoadTapeIntoEditor = (id: string) => {
    const found = tapesOwned.find((t) => t.id === id);
    if (!found) return;
    setEditingId(found.id);
    setTitle(found.title);
    setLabelColor(found.labelColor);
    setStickerId(found.stickerId);
    setParams({ ...found.params });
  };

  const handleSaveTape = () => {
    const saved = saveCustomMixtape({
      id: editingId,
      title,
      labelColor,
      stickerId,
      params,
    });
    if (saved) {
      setEditingId(saved.id);
      setIsPreviewing(false);
    }
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard?.writeText(shareCodePreview);
      setCopiedCode(true);
      if (copiedTimerRef.current !== null) {
      window.clearTimeout(copiedTimerRef.current);
    }
    copiedTimerRef.current = window.setTimeout(() => {
      copiedTimerRef.current = null;
      setCopiedCode(false);
    }, 1800);
    } catch {
      setCopiedCode(true);
      if (copiedTimerRef.current !== null) {
      window.clearTimeout(copiedTimerRef.current);
    }
    copiedTimerRef.current = window.setTimeout(() => {
      copiedTimerRef.current = null;
      setCopiedCode(false);
    }, 1800);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="tapedeck-modal-title"
        className="w-full max-w-5xl max-h-[92vh] flex flex-col rounded-xl border-2 border-[#4EF0D0]/75 bg-[#0F1423] shadow-2xl overflow-hidden animate-pop-in"
      >
        {/* Header */}
        <div className="px-5 py-3.5 bg-[#161B2C] border-b border-[#EAE4D3]/15 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <Disc3
              className={`w-5 h-5 text-[#4EF0D0] shrink-0 ${
                isPreviewing && !reduceMotion ? 'animate-spin' : ''
              }`}
            />
            <div>
              <h2
                id="tapedeck-modal-title"
                className="text-base sm:text-lg font-bold text-[#4EF0D0] truncate"
              >
                Tape Deck · Studio Kaset Pita
              </h2>
              <p className="text-[11px] font-mono text-[#EAE4D3]/70">
                Rakit soundtrack lo-fi sendiri, bagikan lewat kode MSTAPE-, atau hadiahkan ke pelanggan
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setIsPreviewing(false);
              MusicEngine.setPreviewParams(null);
              onClose();
            }}
            aria-label="Tutup Tape Deck"
            className="p-2 rounded-lg border border-[#EAE4D3]/20 text-[#EAE4D3]/80 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 grid grid-cols-1 lg:grid-cols-12 gap-4">
          {/* Kolom Kiri: Rak Kaset & Impor Kode (3 cols) */}
          <div className="lg:col-span-3 space-y-3">
            <div className="rounded-xl border border-[#EAE4D3]/15 bg-[#161B2C] p-3 space-y-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="font-bold text-[#F5A623]">
                  Rak Kaset ({tapesOwned.length}/{MIXTAPE_BALANCE.maxCustomTapes})
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(undefined);
                    setTitle(`Kaset Baru #${tapesOwned.length + 1}`);
                  }}
                  className="px-2 py-0.5 rounded bg-[#1A3B3A] border border-[#4EF0D0]/50 text-[#4EF0D0] text-[10px] inline-flex items-center gap-1"
                >
                  <Plus className="w-3 h-3" />
                  <span>Baru</span>
                </button>
              </div>

              {activeTapeId && (
                <button
                  type="button"
                  onClick={() => selectActiveCustomTape(null)}
                  className="w-full py-1.5 px-2 rounded border border-[#EAE4D3]/20 bg-[#0F1423] text-[11px] font-mono text-[#EAE4D3]/80 hover:text-white"
                >
                  Pakai Kaset Bawaan Bengkel
                </button>
              )}

              <div className="space-y-1.5 max-h-60 overflow-y-auto pr-0.5">
                {tapesOwned.length === 0 ? (
                  <p className="text-[11px] text-[#EAE4D3]/60 py-2 text-center">
                    Belum ada kaset buatan sendiri. Rakit di tengah lalu klik Simpan!
                  </p>
                ) : (
                  tapesOwned.map((t) => {
                    const isPlayingNow = activeTapeId === t.id;
                    return (
                      <div
                        key={t.id}
                        className={`p-2 rounded-lg border text-[11px] space-y-1 ${
                          isPlayingNow
                            ? 'bg-[#1A3B3A] border-[#4EF0D0]'
                            : 'bg-[#0F1423] border-[#EAE4D3]/15'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className="w-2.5 h-2.5 rounded-full shrink-0"
                            style={{ backgroundColor: t.labelColor }}
                          />
                          <button
                            type="button"
                            onClick={() => handleLoadTapeIntoEditor(t.id)}
                            className="flex-1 text-left font-bold truncate text-[#EAE4D3] hover:text-[#F5A623]"
                            title="Muat ke editor"
                          >
                            {STICKER_BADGE[t.stickerId]} {t.title}
                          </button>
                        </div>
                        <div className="flex items-center justify-between gap-1 font-mono text-[10px]">
                          <button
                            type="button"
                            onClick={() =>
                              selectActiveCustomTape(isPlayingNow ? null : t.id)
                            }
                            className={`px-2 py-0.5 rounded font-bold ${
                              isPlayingNow
                                ? 'bg-[#4EF0D0] text-[#0F1423]'
                                : 'bg-[#161B2C] text-[#4EF0D0] border border-[#4EF0D0]/40'
                            }`}
                          >
                            {isPlayingNow ? 'Diputar' : 'Putar'}
                          </button>
                          <button
                            type="button"
                            onClick={() => deleteCustomMixtape(t.id)}
                            aria-label={`Hapus kaset ${t.title}`}
                            className="p-1 text-[#E05A47]/80 hover:text-[#E05A47]"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Impor Kode MSTAPE / KKTAPE */}
            <div className="rounded-xl border border-[#EAE4D3]/15 bg-[#161B2C] p-3 space-y-2">
              <div className="text-xs font-mono font-bold text-[#4EF0D0] flex items-center gap-1.5">
                <Download className="w-3.5 h-3.5" />
                <span>Impor Kode MSTAPE- / KKTAPE-</span>
              </div>
              <input
                type="text"
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder="MSTAPE-XXXXX-XXXXX-XXX"
                className="w-full px-2.5 py-1.5 rounded bg-[#0F1423] border border-[#EAE4D3]/20 text-[11px] font-mono text-[#EAE4D3]"
              />
              <button
                type="button"
                onClick={() => {
                  const res = importMixtapeFromCode(importText);
                  if (res.ok && res.tape) {
                    setImportFeedback({
                      ok: true,
                      msg: `Kaset "${res.tape.title}" tersimpan & diputar!`,
                    });
                    setImportText('');
                    handleLoadTapeIntoEditor(res.tape.id);
                  } else {
                    setImportFeedback({
                      ok: false,
                      msg: res.error ?? 'Kode tidak dikenali.',
                    });
                  }
                }}
                className="w-full py-1.5 rounded bg-[#4EF0D0] text-[#0F1423] font-bold text-xs hover:brightness-110"
              >
                Muat Kaset dari Kode
              </button>
              {importFeedback && (
                <p
                  className={`text-[11px] font-mono ${
                    importFeedback.ok ? 'text-[#4EF0D0]' : 'text-[#E05A47]'
                  }`}
                >
                  {importFeedback.msg}
                </p>
              )}
            </div>
          </div>

          {/* Kolom Tengah: Studio Parameter (6 cols) */}
          <div className="lg:col-span-6 space-y-3">
            <div className="rounded-xl border border-[#EAE4D3]/15 bg-[#161B2C] p-3.5 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block space-y-1 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-[#EAE4D3]/80">Tempo (BPM)</span>
                    <span className="text-[#F5A623] font-bold">{params.tempo}</span>
                  </div>
                  <input
                    type="range"
                    min={MIXTAPE_BALANCE.minTempo}
                    max={MIXTAPE_BALANCE.maxTempo}
                    step={MIXTAPE_BALANCE.tempoStep}
                    value={params.tempo}
                    onChange={(e) =>
                      setParams((p) => ({ ...p, tempo: Number(e.target.value) }))
                    }
                    className="w-full accent-[#F5A623]"
                  />
                </label>

                <label className="block space-y-1 text-xs font-mono">
                  <div className="flex justify-between">
                    <span className="text-[#EAE4D3]/80">Swing / Ayunan</span>
                    <span className="text-[#4EF0D0] font-bold">{params.swing}%</span>
                  </div>
                  <input
                    type="range"
                    min={MIXTAPE_BALANCE.minSwing}
                    max={MIXTAPE_BALANCE.maxSwing}
                    step={4}
                    value={params.swing}
                    onChange={(e) =>
                      setParams((p) => ({ ...p, swing: Number(e.target.value) }))
                    }
                    className="w-full accent-[#4EF0D0]"
                  />
                </label>
              </div>

              {/* Mood & Nada Dasar */}
              <div className="space-y-1.5">
                <div className="text-[11px] font-mono text-[#EAE4D3]/75">Suasana (Mood)</div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
                  {MIXTAPE_MOOD_ORDER.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setParams((p) => ({ ...p, mood: m }))}
                      className={`py-1.5 px-2 rounded border text-xs font-mono ${
                        params.mood === m
                          ? 'bg-[#F5A623] text-[#0F1423] border-[#F5A623] font-bold'
                          : 'bg-[#0F1423] border-[#EAE4D3]/20 text-[#EAE4D3]/80'
                      }`}
                    >
                      {MOOD_SCALES[m].label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="text-[11px] font-mono text-[#EAE4D3]/75">Nada Dasar (Key)</div>
                <div className="grid grid-cols-6 sm:grid-cols-12 gap-1">
                  {NOTE_NAMES.map((name, idx) => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => setParams((p) => ({ ...p, keyRoot: idx }))}
                      className={`py-1 rounded border text-[11px] font-mono ${
                        params.keyRoot === idx
                          ? 'bg-[#4EF0D0] text-[#0F1423] border-[#4EF0D0] font-bold'
                          : 'bg-[#0F1423] border-[#EAE4D3]/20 text-[#EAE4D3]/80'
                      }`}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>

              {/* Instrumen & Pola Bas */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="text-[11px] font-mono text-[#EAE4D3]/75">Instrumen Utama</div>
                  <div className="space-y-1">
                    {MIXTAPE_INSTRUMENTS.map((inst) => (
                      <button
                        key={inst.id}
                        type="button"
                        onClick={() => setParams((p) => ({ ...p, instrument: inst.id }))}
                        className={`w-full px-2.5 py-1.5 rounded border text-left text-xs font-mono ${
                          params.instrument === inst.id
                            ? 'bg-[#1A3B3A] border-[#4EF0D0] text-[#4EF0D0] font-bold'
                            : 'bg-[#0F1423] border-[#EAE4D3]/15 text-[#EAE4D3]/80'
                        }`}
                      >
                        {inst.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-[11px] font-mono text-[#EAE4D3]/75">Pola Bas & Panjang</div>
                  <div className="grid grid-cols-2 gap-1">
                    {MIXTAPE_BASS_PATTERNS.map((b) => (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => setParams((p) => ({ ...p, bassPattern: b.id }))}
                        className={`px-2 py-1.5 rounded border text-[11px] font-mono truncate ${
                          params.bassPattern === b.id
                            ? 'bg-[#1A3B3A] border-[#F5A623] text-[#F5A623] font-bold'
                            : 'bg-[#0F1423] border-[#EAE4D3]/15 text-[#EAE4D3]/80'
                        }`}
                      >
                        {b.label}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-1.5 pt-1">
                    {([4, 8] as const).map((bars) => (
                      <button
                        key={bars}
                        type="button"
                        onClick={() => setParams((p) => ({ ...p, barCount: bars }))}
                        className={`flex-1 py-1 rounded border text-[11px] font-mono ${
                          params.barCount === bars
                            ? 'bg-[#4EF0D0]/25 border-[#4EF0D0] text-[#4EF0D0] font-bold'
                            : 'bg-[#0F1423] border-[#EAE4D3]/15 text-[#EAE4D3]/75'
                        }`}
                      >
                        {bars} Bar
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Progresi & Drum dengan indikator unlock */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <div className="text-[11px] font-mono text-[#EAE4D3]/75">Progresi Akord</div>
                  <div className="max-h-36 overflow-y-auto space-y-1 pr-0.5">
                    {MIXTAPE_PROGRESSIONS.map((pr) => {
                      const unlocked = isProgressionUnlocked(pr, progressCtx);
                      return (
                        <button
                          key={pr.id}
                          type="button"
                          disabled={!unlocked}
                          onClick={() =>
                            setParams((p) => ({ ...p, progressionId: pr.id }))
                          }
                          className={`w-full px-2 py-1.5 rounded border text-left text-[11px] font-mono flex items-center justify-between gap-1 ${
                            !unlocked
                              ? 'opacity-45 bg-[#0F1423] border-[#EAE4D3]/10 cursor-not-allowed'
                              : params.progressionId === pr.id
                                ? 'bg-[#1A3B3A] border-[#F5A623] text-[#F5A623]'
                                : 'bg-[#0F1423] border-[#EAE4D3]/15 text-[#EAE4D3]/80'
                          }`}
                        >
                          <span className="truncate">{pr.label}</span>
                          {!unlocked && (
                            <span className="shrink-0 inline-flex items-center gap-0.5 text-[9px] text-[#EAE4D3]/60">
                              <Lock className="w-2.5 h-2.5" />
                              {pr.unlockRule?.label}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="text-[11px] font-mono text-[#EAE4D3]/75">Pola Drum</div>
                  <div className="max-h-36 overflow-y-auto space-y-1 pr-0.5">
                    {MIXTAPE_DRUM_PATTERNS.map((dr) => {
                      const unlocked = isDrumPatternUnlocked(dr, progressCtx);
                      return (
                        <button
                          key={dr.id}
                          type="button"
                          disabled={!unlocked}
                          onClick={() => setParams((p) => ({ ...p, drumPattern: dr.id }))}
                          className={`w-full px-2 py-1.5 rounded border text-left text-[11px] font-mono flex items-center justify-between gap-1 ${
                            !unlocked
                              ? 'opacity-45 bg-[#0F1423] border-[#EAE4D3]/10 cursor-not-allowed'
                              : params.drumPattern === dr.id
                                ? 'bg-[#1A3B3A] border-[#4EF0D0] text-[#4EF0D0]'
                                : 'bg-[#0F1423] border-[#EAE4D3]/15 text-[#EAE4D3]/80'
                          }`}
                        >
                          <span className="truncate">{dr.label}</span>
                          {!unlocked && (
                            <span className="shrink-0 inline-flex items-center gap-0.5 text-[9px] text-[#EAE4D3]/60">
                              <Lock className="w-2.5 h-2.5" />
                              {dr.unlockRule?.label}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Kepadatan & Tekstur 0-3 */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] font-mono">
                {(
                  [
                    ['melodyDensity', 'Melodi'],
                    ['chordDensity', 'Akord'],
                    ['rainLevel', 'Hujan'],
                    ['vinylCrackle', 'Desis Vinyl'],
                    ['tapeWobble', 'Goyang Pita'],
                    ['reverbLevel', 'Gema Ruang'],
                  ] as const
                ).map(([key, label]) => (
                  <div key={key} className="rounded bg-[#0F1423] p-2 border border-[#EAE4D3]/10">
                    <div className="flex justify-between mb-1">
                      <span className="text-[#EAE4D3]/75">{label}</span>
                      <span className="text-[#4EF0D0]">{params[key]}</span>
                    </div>
                    <div className="flex gap-1">
                      {([0, 1, 2, 3] as const).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setParams((p) => ({ ...p, [key]: lvl }))}
                          className={`flex-1 py-0.5 rounded text-[10px] ${
                            params[key] === lvl
                              ? 'bg-[#4EF0D0] text-[#0F1423] font-bold'
                              : 'bg-[#161B2C] text-[#EAE4D3]/70'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Sampul Kaset Prosedural, VU & Simpan (3 cols) */}
          <div className="lg:col-span-3 space-y-3">
            <div className="rounded-xl border border-[#4EF0D0]/40 bg-[#161B2C] p-3.5 space-y-3">
              <div className="text-xs font-mono font-bold text-[#F5A623]">
                Pratinjau Kaset Fisik
              </div>

              <div className="relative rounded-lg overflow-hidden border-2 border-[#080B14] shadow-lg bg-[#080B14]">
                <canvas
                  ref={coverCanvasRef}
                  width={220}
                  height={110}
                  className="w-full h-auto block [image-rendering:pixelated]"
                />
                <div className="absolute top-[15px] left-4 right-4 flex items-center justify-between text-[10px] font-mono font-bold text-[#F5D67B] pointer-events-none">
                  <span className="truncate">{title || 'Tanpa Judul'}</span>
                  <span>{STICKER_BADGE[stickerId]}</span>
                </div>
              </div>

              {/* VU Meter (nonaktif animasi bila reduceMotion) */}
              <div className="space-y-1">
                <div className="flex justify-between text-[10px] font-mono text-[#EAE4D3]/70">
                  <span>VU Tape Level</span>
                  <span>{isPreviewing ? 'MEMUTAR' : 'SIAGA'}</span>
                </div>
                <div className="grid grid-cols-8 gap-1 h-2">
                  {Array.from({ length: 8 }).map((_, idx) => (
                    <div
                      key={idx}
                      className={`rounded-sm ${
                        isPreviewing
                          ? idx < 6
                            ? reduceMotion
                              ? 'bg-[#4EF0D0]/70'
                              : 'bg-[#4EF0D0] animate-pulse'
                            : 'bg-[#F5A623]/80'
                          : 'bg-[#0F1423]'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <label className="block space-y-1 text-xs font-mono">
                <span className="text-[#EAE4D3]/80">Judul Kaset (maks 24 huruf)</span>
                <input
                  type="text"
                  maxLength={MIXTAPE_BALANCE.maxTitleLength}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded bg-[#0F1423] border border-[#EAE4D3]/20 text-xs text-[#EAE4D3]"
                />
              </label>

              <div className="space-y-1">
                <div className="text-[11px] font-mono text-[#EAE4D3]/75">Warna Label</div>
                <div className="flex flex-wrap gap-1.5">
                  {MIXTAPE_LABEL_COLORS.map((hex) => (
                    <button
                      key={hex}
                      type="button"
                      aria-label={`Warna label ${hex}`}
                      onClick={() => setLabelColor(hex)}
                      className={`w-6 h-6 rounded-full border-2 ${
                        labelColor === hex ? 'border-white scale-110' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: hex }}
                    />
                  ))}
                </div>
              </div>

              <div className="space-y-1">
                <div className="text-[11px] font-mono text-[#EAE4D3]/75">Stiker Label</div>
                <div className="flex flex-wrap gap-1">
                  {MIXTAPE_STICKERS.map((st) => (
                    <button
                      key={st.id}
                      type="button"
                      onClick={() => setStickerId(st.id)}
                      className={`px-2 py-1 rounded border text-[10px] font-mono ${
                        stickerId === st.id
                          ? 'bg-[#1A3B3A] border-[#F5A623] text-[#F5A623]'
                          : 'bg-[#0F1423] border-[#EAE4D3]/15 text-[#EAE4D3]/75'
                      }`}
                    >
                      {STICKER_BADGE[st.id]} {st.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Preview & Save Buttons */}
              <div className="flex gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setIsPreviewing((v) => !v)}
                  className={`flex-1 py-2 px-2.5 rounded-lg font-bold text-xs inline-flex items-center justify-center gap-1.5 ${
                    isPreviewing
                      ? 'bg-[#E05A47] text-white'
                      : 'bg-[#1A3B3A] border border-[#4EF0D0] text-[#4EF0D0]'
                  }`}
                >
                  {isPreviewing ? (
                    <>
                      <Square className="w-3.5 h-3.5" />
                      <span>Henti</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Pratinjau</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleSaveTape}
                  className="flex-1 py-2 px-2.5 rounded-lg bg-[#F5A623] text-[#0F1423] font-bold text-xs inline-flex items-center justify-center gap-1.5 hover:brightness-110"
                >
                  <Save className="w-3.5 h-3.5" />
                  <span>Simpan</span>
                </button>
              </div>

              {/* Kode Berbagi MSTAPE */}
              <div className="pt-2 border-t border-[#EAE4D3]/15 space-y-1">
                <div className="text-[10px] font-mono text-[#EAE4D3]/70">
                  Kode Berbagi Offline
                </div>
                <div className="flex items-center gap-1">
                  <code className="flex-1 px-2 py-1 rounded bg-[#0F1423] border border-[#EAE4D3]/15 text-[10px] font-mono text-[#4EF0D0] truncate">
                    {shareCodePreview}
                  </code>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    aria-label="Salin kode kaset"
                    className="p-1.5 rounded bg-[#1A3B3A] border border-[#4EF0D0]/40 text-[#4EF0D0]"
                  >
                    {copiedCode ? (
                      <Check className="w-3.5 h-3.5" />
                    ) : (
                      <Copy className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
