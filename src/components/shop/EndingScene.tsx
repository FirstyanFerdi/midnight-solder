import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Award, Download, FastForward, RotateCcw, Sparkles } from 'lucide-react';
import { ENDINGS_DATA, EndingSceneVisual } from '../../data/endings';
import {
  buildEndingSummary,
  composeEpilogue,
  composeOneSeasonLaterEpilogue,
} from '../../engine/EndingEngine';
import { SoundEngine } from '../../engine/SoundEngine';
import { useGameStore } from '../../store/useGameStore';
import { formatRupiah } from '../../utils/format';

function drawEndingSceneCanvas(
  ctx: CanvasRenderingContext2D,
  width: number,
  height: number,
  visual: EndingSceneVisual,
  elapsedSec: number,
  reduceMotion: boolean
) {
  ctx.clearRect(0, 0, width, height);
  const t = reduceMotion ? 0 : elapsedSec;

  // Background sky / interior backdrop
  if (visual === 'CLEAN_CITY_SHOP') {
    const grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, '#D7E0E8');
    grad.addColorStop(0.55, '#BCC8D4');
    grad.addColorStop(1, '#8A98A8');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, width, height);

    // Fluorescent ceiling strips
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    ctx.fillRect(width * 0.14, 24, width * 0.28, 12);
    ctx.fillRect(width * 0.58, 24, width * 0.28, 12);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.fillRect(0, 36, width, height * 0.45);

    // Sterile glass counter & chrome monitor
    ctx.fillStyle = '#4B5868';
    ctx.fillRect(0, height * 0.68, width, height * 0.32);
    ctx.fillStyle = '#E6EDF3';
    ctx.fillRect(width * 0.12, height * 0.66, width * 0.76, 12);

    // Clean workstation monitor
    ctx.fillStyle = '#1E2833';
    ctx.fillRect(width * 0.42, height * 0.42, 110, 68);
    ctx.fillStyle = '#9FC5E8';
    ctx.fillRect(width * 0.42 + 6, height * 0.42 + 6, 98, 52);
    ctx.fillStyle = '#313B47';
    ctx.fillRect(width * 0.42 + 44, height * 0.42 + 68, 22, 16);

    // Tiny forgotten cassette on edge
    ctx.fillStyle = '#1F2433';
    ctx.fillRect(width * 0.74, height * 0.62, 26, 16);
    ctx.fillStyle = '#F5A623';
    ctx.fillRect(width * 0.74 + 4, height * 0.62 + 3, 18, 4);
    return;
  }

  // Night cozy backdrop
  const bg = ctx.createLinearGradient(0, 0, 0, height);
  bg.addColorStop(0, '#080C17');
  bg.addColorStop(0.6, '#121829');
  bg.addColorStop(1, '#1A1E2E');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Warm ambient glow
  const glow = ctx.createRadialGradient(
    width * 0.5,
    height * 0.48,
    18,
    width * 0.5,
    height * 0.48,
    width * 0.52
  );
  if (visual === 'FAREWELL_BOXES') {
    glow.addColorStop(0, 'rgba(245, 166, 35, 0.16)');
  } else {
    glow.addColorStop(0, 'rgba(245, 166, 35, 0.30)');
  }
  glow.addColorStop(1, 'rgba(15, 20, 35, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Wooden window frame & counter
  ctx.strokeStyle = 'rgba(234, 228, 211, 0.16)';
  ctx.lineWidth = 2;
  ctx.strokeRect(24, 20, width - 48, height * 0.54);

  // Subtle rain outside
  const dropCount = visual === 'NEW_ALLEY_RAIN' ? 48 : 30;
  ctx.strokeStyle = 'rgba(154, 198, 232, 0.32)';
  ctx.lineWidth = 1.2;
  for (let i = 0; i < dropCount; i += 1) {
    const seedX = ((i * 97) % 100) / 100;
    const seedY = ((i * 53) % 100) / 100;
    const x = 32 + seedX * (width - 64);
    const y = 24 + ((seedY * height * 0.5 + t * (90 + (i % 4) * 20)) % (height * 0.5));
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 3, y + 12);
    ctx.stroke();
  }

  // Neon sign
  if (visual === 'KIOS_WARM' || visual === 'ALL_CUSTOMERS' || visual === 'CAT_COUNTER') {
    const flicker = reduceMotion ? 1 : 0.92 + Math.sin(t * 2.4) * 0.08;
    ctx.save();
    ctx.globalAlpha = flicker;
    ctx.strokeStyle = '#4EF0D0';
    ctx.lineWidth = 2;
    ctx.strokeRect(width * 0.34, 34, width * 0.32, 34);
    ctx.fillStyle = 'rgba(78, 240, 208, 0.12)';
    ctx.fillRect(width * 0.34, 34, width * 0.32, 34);
    ctx.fillStyle = '#4EF0D0';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('MIDNIGHT SOLDER', width * 0.5, 56);
    ctx.restore();
  }

  // Wooden counter slab
  ctx.fillStyle = '#2B2018';
  ctx.fillRect(0, height * 0.68, width, height * 0.32);
  ctx.fillStyle = '#453224';
  ctx.fillRect(0, height * 0.68, width, 6);

  if (visual === 'KIOS_WARM') {
    // Hanging warm pendant lamp
    ctx.strokeStyle = '#6B5A45';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(width * 0.5, 0);
    ctx.lineTo(width * 0.5, 86);
    ctx.stroke();
    ctx.fillStyle = '#F5A623';
    ctx.beginPath();
    ctx.arc(width * 0.5, 92, 12, Math.PI, 0);
    ctx.fill();

    // Soldering station & warm cup on counter
    ctx.fillStyle = '#182235';
    ctx.fillRect(width * 0.25, height * 0.58, 56, 26);
    ctx.fillStyle = '#EAE4D3';
    ctx.fillRect(width * 0.67, height * 0.59, 22, 24);
    // Steam curl
    ctx.strokeStyle = 'rgba(234, 228, 211, 0.4)';
    ctx.beginPath();
    const sway = Math.sin(t * 2) * 3;
    ctx.moveTo(width * 0.685, height * 0.57);
    ctx.quadraticCurveTo(width * 0.685 + sway, height * 0.52, width * 0.685 - sway, height * 0.47);
    ctx.stroke();
  } else if (visual === 'NIGHT_SIGNAL') {
    // Oscilloscope glowing wave in center
    ctx.fillStyle = '#121D24';
    ctx.strokeStyle = '#4EF0D0';
    ctx.lineWidth = 2;
    ctx.fillRect(width * 0.24, height * 0.28, width * 0.52, height * 0.34);
    ctx.strokeRect(width * 0.24, height * 0.28, width * 0.52, height * 0.34);

    ctx.beginPath();
    ctx.strokeStyle = '#4EF0D0';
    ctx.lineWidth = 2.5;
    const startX = width * 0.27;
    const waveW = width * 0.46;
    const midY = height * 0.45;
    for (let px = 0; px <= waveW; px += 4) {
      const y = midY + Math.sin(px * 0.055 - t * 3.5) * 18;
      if (px === 0) ctx.moveTo(startX + px, y);
      else ctx.lineTo(startX + px, y);
    }
    ctx.stroke();
  } else if (visual === 'ALL_CUSTOMERS') {
    // Five friendly silhouettes gathered along counter window
    const xs = [0.22, 0.36, 0.5, 0.64, 0.8];
    const heights = [62, 68, 58, 60, 72];
    xs.forEach((xr, idx) => {
      const cx = width * xr;
      const base = height * 0.68;
      const h = heights[idx];
      ctx.fillStyle = idx === 4 ? 'rgba(78, 240, 208, 0.42)' : 'rgba(245, 166, 35, 0.45)';
      ctx.beginPath();
      ctx.arc(cx, base - h, 14, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.roundRect(cx - 20, base - h + 16, 40, h - 16, 8);
      ctx.fill();
    });
  } else if (visual === 'CAT_COUNTER') {
    // Cozy sleeping cat Baut curled next to coffee mug
    const cx = width * 0.46;
    const cy = height * 0.64;
    const breath = reduceMotion ? 0 : Math.sin(t * 1.8) * 1.4;
    ctx.fillStyle = '#D9822B';
    ctx.beginPath();
    ctx.ellipse(cx, cy, 34, 18 + breath, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx + 24, cy - 8, 13, 0, Math.PI * 2);
    ctx.fill();
    // Ears
    ctx.beginPath();
    ctx.moveTo(cx + 16, cy - 18);
    ctx.lineTo(cx + 20, cy - 28);
    ctx.lineTo(cx + 25, cy - 18);
    ctx.moveTo(cx + 26, cy - 18);
    ctx.lineTo(cx + 32, cy - 28);
    ctx.lineTo(cx + 34, cy - 16);
    ctx.fill();
    // Mug beside Baut
    ctx.fillStyle = '#EAE4D3';
    ctx.fillRect(width * 0.62, height * 0.56, 24, 28);
  } else if (visual === 'FAREWELL_BOXES') {
    // Stacked packing boxes on the counter
    ctx.fillStyle = '#9C7248';
    ctx.fillRect(width * 0.28, height * 0.48, 92, 52);
    ctx.fillRect(width * 0.46, height * 0.42, 108, 68);
    ctx.strokeStyle = '#5E4125';
    ctx.lineWidth = 2;
    ctx.strokeRect(width * 0.28, height * 0.48, 92, 52);
    ctx.strokeRect(width * 0.46, height * 0.42, 108, 68);
    // Tape stripe
    ctx.fillStyle = '#D8BA8E';
    ctx.fillRect(width * 0.28, height * 0.48 + 18, 92, 8);
    ctx.fillRect(width * 0.46, height * 0.42 + 22, 108, 8);
  } else if (visual === 'NEW_ALLEY_RAIN') {
    // Street lamp + silhouetted figure carrying wooden workshop board
    ctx.fillStyle = '#F5A623';
    ctx.beginPath();
    ctx.arc(width * 0.22, height * 0.26, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(245, 166, 35, 0.14)';
    ctx.beginPath();
    ctx.moveTo(width * 0.22, height * 0.26);
    ctx.lineTo(width * 0.08, height * 0.72);
    ctx.lineTo(width * 0.36, height * 0.72);
    ctx.closePath();
    ctx.fill();

    // Carrying board
    const bob = reduceMotion ? 0 : Math.sin(t * 2.5) * 2;
    ctx.fillStyle = '#384664';
    ctx.fillRect(width * 0.48, height * 0.42 + bob, 26, 62);
    ctx.beginPath();
    ctx.arc(width * 0.51, height * 0.36 + bob, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#755033';
    ctx.fillRect(width * 0.44, height * 0.39 + bob, 68, 22);
    ctx.save();
    ctx.fillStyle = '#4EF0D0';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('M. SOLDER', width * 0.44 + 34, height * 0.415 + bob);
    ctx.restore();
  }
}

export function EndingScene() {
  const fullState = useGameStore((s) => s);
  const ending = useGameStore((s) => s.ending) ?? 'B_PROFESSIONAL';
  const reduceMotion = useGameStore((s) => s.settings.reduceMotion);
  const enterEndlessMode = useGameStore((s) => s.enterEndlessMode);
  const startNewGame = useGameStore((s) => s.startNewGame);
  const startNewGamePlus = useGameStore((s) => s.startNewGamePlus);
  const exportSaveJson = useGameStore((s) => s.exportSaveJson);
  const pushFeedback = useGameStore((s) => s.pushFeedback);

  const script = ENDINGS_DATA[ending];
  const [frameIndex, setFrameIndex] = useState(0);
  const [showSummary, setShowSummary] = useState(false);
  const [confirmNewGame, setConfirmNewGame] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const currentFrame = script.frames[frameIndex] ?? script.frames[script.frames.length - 1];

  const summary = useMemo(() => buildEndingSummary(fullState), [fullState]);
  const epilogueLines = useMemo(() => composeEpilogue(fullState), [fullState]);
  const oneSeasonLater = useMemo(
    () => composeOneSeasonLaterEpilogue(fullState),
    [fullState]
  );

  const advanceFrame = useCallback(() => {
    if (showSummary) return;
    if (frameIndex + 1 < script.frames.length) {
      setFrameIndex((i) => i + 1);
    } else {
      setShowSummary(true);
    }
  }, [frameIndex, script.frames.length, showSummary]);

  const skipToSummary = useCallback(() => {
    setShowSummary(true);
  }, []);

  // Audio cue per frame + cleanup silence on unmount
  useEffect(() => {
    if (showSummary) {
      SoundEngine.setEndingSilence(ending === 'B_PROFESSIONAL');
      return;
    }
    if (currentFrame.audioCue === 'SILENCE') {
      SoundEngine.setEndingSilence(true);
    } else {
      SoundEngine.setEndingSilence(false);
      if (currentFrame.audioCue === 'BELL') {
        SoundEngine.playDoorBell();
      }
    }
  }, [currentFrame, ending, showSummary]);

  useEffect(() => {
    return () => {
      SoundEngine.setEndingSilence(false);
    };
  }, []);

  // Auto-advance timer per cinematic frame
  useEffect(() => {
    if (showSummary) return;
    const timer = window.setTimeout(() => {
      advanceFrame();
    }, currentFrame.durationMs);
    return () => window.clearTimeout(timer);
  }, [advanceFrame, currentFrame.durationMs, showSummary]);

  // Keyboard Space/Enter to advance during cinematic
  useEffect(() => {
    if (showSummary) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === ' ' || e.key === 'Enter') {
        e.preventDefault();
        advanceFrame();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [advanceFrame, showSummary]);

  // Canvas animation loop with requestAnimationFrame + delta time
  useEffect(() => {
    if (showSummary) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let lastTime = performance.now();
    let elapsed = 0;

    const render = (now: number) => {
      const dt = Math.min(0.1, (now - lastTime) / 1000);
      lastTime = now;
      elapsed += dt;
      drawEndingSceneCanvas(ctx, canvas.width, canvas.height, currentFrame.visual, elapsed, reduceMotion);
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [currentFrame.visual, reduceMotion, showSummary]);

  const handleDownloadSave = () => {
    const json = exportSaveJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `midnight-solder-ending-h${fullState.day}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushFeedback('Save ending berhasil diekspor sebagai JSON.', 'success');
  };

  if (!showSummary) {
    return (
      <div
        onClick={advanceFrame}
        className="flex-1 min-h-0 overflow-y-auto bg-[#090D18] px-4 sm:px-6 py-6 flex flex-col items-center justify-center cursor-pointer select-none"
      >
        <div
          key={currentFrame.id}
          className={`my-auto w-full max-w-3xl rounded-2xl border border-[#F5A623]/40 bg-[#121829] overflow-hidden shadow-2xl ${
            reduceMotion ? 'transition-opacity duration-300' : 'animate-pop-in'
          }`}
        >
          <div className="flex items-center justify-between px-5 py-3 border-b border-[#EAE4D3]/10 bg-[#0F1423]">
            <div>
              <span className="text-[11px] font-mono uppercase tracking-widest text-[#4EF0D0]">
                {script.badge}
              </span>
              <h2 className="text-sm font-bold text-[#F5A623]">{script.title}</h2>
            </div>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                skipToSummary();
              }}
              className="px-3 py-1.5 rounded-lg border border-[#EAE4D3]/20 text-xs font-mono text-[#EAE4D3]/80 hover:text-[#4EF0D0] hover:border-[#4EF0D0] inline-flex items-center gap-1.5"
            >
              <FastForward className="w-3.5 h-3.5" />
              <span>Lewati Adegan</span>
            </button>
          </div>

          <div className="relative bg-[#080C17]">
            <canvas
              ref={canvasRef}
              width={720}
              height={320}
              className="w-full h-auto block"
            />
            <div className="absolute bottom-3 right-4 flex items-center gap-1.5">
              {script.frames.map((frame, idx) => (
                <span
                  key={frame.id}
                  className={`h-1.5 rounded-full transition-all ${
                    idx === frameIndex
                      ? 'w-5 bg-[#F5A623]'
                      : idx < frameIndex
                        ? 'w-2 bg-[#4EF0D0]/70'
                        : 'w-2 bg-[#EAE4D3]/25'
                  }`}
                />
              ))}
            </div>
          </div>

          <div className="px-6 py-5 space-y-2 bg-[#161B2C]">
            <div className="text-xs font-mono uppercase tracking-wider text-[#F5A623]">
              {currentFrame.title}
            </div>
            <p className="text-base font-medium text-[#EAE4D3] leading-relaxed">
              {currentFrame.caption}
            </p>
            {currentFrame.subCaption && (
              <p className="text-sm text-[#EAE4D3]/70 italic">{currentFrame.subCaption}</p>
            )}
            <div className="pt-2 text-[11px] font-mono text-[#EAE4D3]/50 flex justify-between">
              <span>Klik layar atau tekan Spasi untuk melanjutkan</span>
              <span>
                Adegan {frameIndex + 1} / {script.frames.length}
              </span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 min-h-0 overflow-y-auto bg-[#0F1423] px-4 sm:px-6 py-6 flex items-start md:items-center justify-center">
      <div className="my-auto w-full max-w-3xl rounded-2xl border-2 border-[#F5A623] bg-[#161B2C] p-6 sm:p-8 shadow-2xl space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-xs font-mono uppercase tracking-wider text-[#4EF0D0]">
              {script.badge} · RINGKASAN PERJALANAN
            </div>
            <h2 className="text-2xl font-black text-[#F5A623] mt-1">{script.title}</h2>
            <p className="text-xs text-[#EAE4D3]/75 mt-1">{script.subtitle}</p>
          </div>
          <div className="px-3 py-1.5 rounded-full border border-[#4EF0D0]/40 bg-[#4EF0D0]/10 text-xs font-mono text-[#4EF0D0] inline-flex items-center gap-1.5">
            <Award className="w-3.5 h-3.5" />
            <span>Ending Terbuka: {summary.seenEndingsCount} / 3</span>
          </div>
        </div>

        <div className="space-y-2.5 text-sm leading-relaxed text-[#EAE4D3] border-y border-[#EAE4D3]/15 py-4">
          {epilogueLines.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>

        {/* Epilog "Satu Musim Kemudian" */}
        <div className="space-y-2.5">
          <div className="text-xs font-mono uppercase tracking-wider text-[#4EF0D0] font-bold">
            ✨ {oneSeasonLater.title}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {oneSeasonLater.cards.map((card) => (
              <div
                key={card.characterId}
                className="rounded-xl bg-[#0F1423] border border-[#EAE4D3]/15 p-3 space-y-1 text-left"
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold text-[#F5A623]">{card.name}</span>
                  <span className="text-[10px] font-mono text-[#4EF0D0]">{card.role}</span>
                </div>
                <p className="text-xs text-[#EAE4D3]/85 leading-relaxed">{card.text}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center font-mono text-xs">
          <div className="rounded-lg bg-[#0F1423] border border-[#EAE4D3]/15 p-3">
            <div className="text-[#EAE4D3]/65">Total Omzet Servis</div>
            <div className="text-sm font-bold text-[#F5A623] mt-0.5">
              {formatRupiah(summary.totalRevenue)}
            </div>
          </div>
          <div className="rounded-lg bg-[#0F1423] border border-[#EAE4D3]/15 p-3">
            <div className="text-[#EAE4D3]/65">Total Tip Pelanggan</div>
            <div className="text-sm font-bold text-[#4EF0D0] mt-0.5">
              {formatRupiah(summary.totalTips)}
            </div>
          </div>
          <div className="rounded-lg bg-[#0F1423] border border-[#EAE4D3]/15 p-3">
            <div className="text-[#EAE4D3]/65">Perangkat / Masterwork</div>
            <div className="text-sm font-bold text-[#4EF0D0] mt-0.5">
              {summary.totalRepairs} ({summary.masterworkCount} MW)
            </div>
          </div>
          <div className="rounded-lg bg-[#0F1423] border border-[#EAE4D3]/15 p-3">
            <div className="text-[#EAE4D3]/65">Kas Akhir</div>
            <div className="text-sm font-bold text-[#F5A623] mt-0.5">
              {formatRupiah(summary.money)}
            </div>
          </div>
          <div className="rounded-lg bg-[#0F1423] border border-[#EAE4D3]/15 p-3">
            <div className="text-[#EAE4D3]/65">Reputasi Akhir</div>
            <div className="text-sm font-bold text-[#4EF0D0] mt-0.5">{summary.reputation}</div>
          </div>
          <div className="rounded-lg bg-[#0F1423] border border-[#EAE4D3]/15 p-3">
            <div className="text-[#EAE4D3]/65">Arc Selesai · Utang</div>
            <div className="text-sm font-bold text-[#EAE4D3] mt-0.5">
              {summary.completedArcs} / 5 ·{' '}
              <span className={summary.debt > 0 ? 'text-[#E05A47]' : 'text-[#4EF0D0]'}>
                {formatRupiah(summary.debt)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
          <button
            type="button"
            onClick={() => {
              SoundEngine.setEndingSilence(false);
              enterEndlessMode();
            }}
            className="flex-1 py-3 px-4 rounded-xl bg-[#4EF0D0] text-[#0F1423] font-bold text-sm hover:brightness-110 inline-flex items-center justify-center gap-2 transition-transform active:scale-95"
          >
            <Sparkles className="w-4 h-4" />
            <span>Lanjut ke Mode Santai</span>
          </button>

          <button
            type="button"
            onClick={() => {
              SoundEngine.setEndingSilence(false);
              startNewGamePlus();
            }}
            title="Ulangi 14 hari dengan tantangan ekstra, simpan album & dekorasi"
            className="py-3 px-4 rounded-xl border-2 border-[#F5A623] bg-[#3D2E15]/60 text-[#F5A623] font-bold text-sm hover:bg-[#3D2E15] inline-flex items-center justify-center gap-2 transition-transform active:scale-95"
          >
            <RotateCcw className="w-4 h-4" />
            <span>New Game+</span>
          </button>

          <button
            type="button"
            onClick={handleDownloadSave}
            className="py-3 px-4 rounded-xl border border-[#EAE4D3]/25 bg-[#0F1423] text-[#EAE4D3] font-bold text-xs hover:border-[#4EF0D0] hover:text-[#4EF0D0] inline-flex items-center justify-center gap-2"
          >
            <Download className="w-4 h-4" />
            <span>Ekspor Save</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!confirmNewGame) {
                setConfirmNewGame(true);
                return;
              }
              SoundEngine.setEndingSilence(false);
              startNewGame();
            }}
            className={`py-3 px-4 rounded-xl border font-bold text-xs inline-flex items-center justify-center gap-2 ${
              confirmNewGame
                ? 'border-[#E05A47] bg-[#E05A47] text-[#0F1423]'
                : 'border-[#EAE4D3]/25 bg-[#0F1423] text-[#EAE4D3] hover:border-[#F5A623] hover:text-[#F5A623]'
            }`}
          >
            <RotateCcw className="w-4 h-4" />
            <span>{confirmNewGame ? 'Konfirmasi Reset?' : 'Main dari Awal'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
