import { BookOpen, Check } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ParticlePool } from '../../art/Particles';
import {
  COLOR_CODE_TABLE,
  ColorCodeInstance,
  ColorCodeTarget,
  computeColorCodeAccuracy,
  formatCodeValue,
  generateColorCodeInstance,
  isColorCodeMatch,
} from '../../engine/games/ColorCodeEngine';
import { SoundEngine } from '../../engine/SoundEngine';
import { MiniGameResult } from '../../types/game';
import { getCanvasCoords } from './core/InputAdapter';
import type { MiniGameDefinition, MiniGameRenderProps } from './core/types';

function ColorCodeCanvas({
  instance,
  assistMode,
  reduceMotion,
  isPaused,
  inputAdapter,
  onProgress,
  onCaption,
  onComplete,
}: MiniGameRenderProps<ColorCodeInstance>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [guess, setGuess] = useState<ColorCodeTarget>(instance.initialGuess);
  const [activeSlot, setActiveSlot] = useState<0 | 1 | 2>(0);
  const [wrongSubmissions, setWrongSubmissions] = useState(0);
  const [showChart, setShowChart] = useState(assistMode);
  const [done, setDone] = useState(false);

  const stateRef = useRef({
    guess: instance.initialGuess,
    activeSlot: 0 as 0 | 1 | 2,
    wrongSubmissions: 0,
    attempts: 0,
    done: false,
    startedAtMs: Date.now(),
    wasKeyAction: false,
    pool: new ParticlePool(36),
    assistMode,
    reduceMotion,
    isPaused,
    inputAdapter,
    onProgress,
    onCaption,
    onComplete,
  });

  stateRef.current.guess = guess;
  stateRef.current.activeSlot = activeSlot;
  stateRef.current.wrongSubmissions = wrongSubmissions;
  stateRef.current.done = done;
  stateRef.current.assistMode = assistMode;
  stateRef.current.reduceMotion = reduceMotion;
  stateRef.current.isPaused = isPaused;
  stateRef.current.inputAdapter = inputAdapter;
  stateRef.current.onProgress = onProgress;
  stateRef.current.onCaption = onCaption;
  stateRef.current.onComplete = onComplete;

  const setBandValue = (slot: 0 | 1 | 2, value: number) => {
    if (stateRef.current.done || stateRef.current.isPaused) return;
    SoundEngine.playSnapPart(value);
    setGuess((prev) => ({
      ...prev,
      band1: slot === 0 ? value : prev.band1,
      band2: slot === 1 ? value : prev.band2,
      band3: slot === 2 ? value : prev.band3,
    }));
  };

  const handleSubmit = () => {
    const st = stateRef.current;
    if (st.done || st.isPaused) return;
    st.attempts += 1;

    if (isColorCodeMatch(st.guess, instance.target)) {
      const acc = computeColorCodeAccuracy({
        wrongSubmissions: st.wrongSubmissions,
        usedAssist: st.assistMode,
      });
      st.done = true;
      setDone(true);
      st.pool.spawn('TIN_SPARKLE', 260, 86, 14, st.reduceMotion);
      st.pool.spawn('LED_FLASH', 260, 86, 10, st.reduceMotion);
      SoundEngine.playSuccessTing();
      st.onCaption(`Nilai komponen cocok tepat (${instance.targetDisplay})`);
      st.onProgress(1, `Nilai tepat: ${instance.targetDisplay} (${acc}%)`, 'good');

      const result: MiniGameResult = {
        accuracy: acc,
        durationMs: Date.now() - st.startedAtMs,
        attempts: st.attempts,
        mistakes: st.wrongSubmissions,
        usedAssist: st.assistMode,
        skipped: false,
        flawless: st.wrongSubmissions === 0,
      };
      st.onComplete(result);
      return;
    }

    const nextWrong = st.wrongSubmissions + 1;
    setWrongSubmissions(nextWrong);
    st.pool.spawn('SCORCH_EMBER', 260, 86, 8, st.reduceMotion);
    SoundEngine.playErrorBuzz();

    const curText = formatCodeValue(st.guess, instance.variant);
    st.onCaption(`Belum pas (${curText}), cek pita atau tabel kode`);
    st.onProgress(
      0.35,
      `Terbaca ${curText}, target masih ${instance.targetDisplay}.`,
      'warn'
    );
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;

    const onPointerDown = (e: PointerEvent) => {
      if (stateRef.current.done || stateRef.current.isPaused) return;
      const coords = getCanvasCoords(canvas, e.clientX, e.clientY);
      // Klik pada posisi pita pada bodi komponen untuk memilih slot 0, 1, 2
      if (coords.y >= 42 && coords.y <= 130) {
        if (coords.x >= 165 && coords.x <= 225) {
          SoundEngine.playSwitchClick();
          setActiveSlot(0);
        } else if (coords.x >= 226 && coords.x <= 285) {
          SoundEngine.playSwitchClick();
          setActiveSlot(1);
        } else if (coords.x >= 286 && coords.x <= 345) {
          SoundEngine.playSwitchClick();
          setActiveSlot(2);
        }
      }
    };

    canvas.addEventListener('pointerdown', onPointerDown);

    let rafId = 0;
    let lastTime = performance.now();
    let cancelled = false;

    const draw = (now: number) => {
      if (cancelled) return;
      const st = stateRef.current;
      const paused = document.hidden || st.isPaused;
      const dt = paused ? 0 : Math.min(Math.max(0, (now - lastTime) / 1000), 0.05);
      lastTime = now;

      if (!paused && !st.done) {
        const rot = st.inputAdapter.consumeRotate();
        if (rot !== 0) {
          const nextSlot = ((st.activeSlot + rot + 3) % 3) as 0 | 1 | 2;
          setActiveSlot(nextSlot);
        }
        const step = st.inputAdapter.consumeStep();
        if (step.dx !== 0 || step.dy !== 0) {
          const delta = step.dx !== 0 ? step.dx : -step.dy;
          const choices =
            st.activeSlot === 2
              ? instance.availableMultipliers
              : instance.availableDigits.filter((d) => (st.activeSlot === 0 ? d > 0 : true));
          const currentVal =
            st.activeSlot === 0
              ? st.guess.band1
              : st.activeSlot === 1
                ? st.guess.band2
                : st.guess.band3;
          const idx = Math.max(0, choices.indexOf(currentVal));
          const nextVal = choices[(idx + delta + choices.length) % choices.length];
          setBandValue(st.activeSlot, nextVal);
        }
        const keyDown = st.inputAdapter.isActionActive();
        if (keyDown && !st.wasKeyAction) {
          handleSubmit();
        }
        st.wasKeyAction = keyDown;
      }

      st.pool.update(dt);

      ctx.fillStyle = '#0F1423';
      ctx.fillRect(0, 0, width, height);

      // Grid halus kartu skema
      ctx.strokeStyle = 'rgba(78, 240, 208, 0.1)';
      ctx.lineWidth = 1;
      for (let gx = 0; gx <= width; gx += 24) {
        ctx.beginPath();
        ctx.moveTo(gx, 0);
        ctx.lineTo(gx, height);
        ctx.stroke();
      }

      // Target Nilai di Skema
      ctx.fillStyle = '#19223B';
      ctx.fillRect(16, 12, width - 32, 26);
      ctx.strokeStyle = '#F5A623';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(16, 12, width - 32, 26);
      ctx.font = 'bold 13px monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = '#FFE099';
      ctx.fillText(`TARGET SKEMA (${instance.unitLabel}): ${instance.targetDisplay}`, width / 2, 25);

      const cy = 92;
      // Kaki kawat kiri & kanan
      ctx.strokeStyle = '#ADB8CC';
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.moveTo(60, cy);
      ctx.lineTo(148, cy);
      ctx.moveTo(372, cy);
      ctx.lineTo(460, cy);
      ctx.stroke();

      // Badan komponen sesuai varian
      if (instance.variant === 'CapacitorCode') {
        ctx.fillStyle = '#C87D1C';
        ctx.fillRect(148, cy - 34, 224, 68);
        ctx.strokeStyle = '#080B14';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(148, cy - 34, 224, 68);
      } else if (instance.variant === 'FuseLabel') {
        ctx.fillStyle = '#E2E8F5';
        ctx.fillRect(138, cy - 28, 32, 56);
        ctx.fillRect(350, cy - 28, 32, 56);
        ctx.fillStyle = 'rgba(78, 240, 208, 0.22)';
        ctx.fillRect(170, cy - 24, 180, 48);
        ctx.strokeStyle = '#EAE4D3';
        ctx.lineWidth = 2;
        ctx.strokeRect(170, cy - 24, 180, 48);
      } else {
        ctx.fillStyle = '#D19A72';
        ctx.fillRect(148, cy - 30, 224, 60);
        ctx.strokeStyle = '#080B14';
        ctx.lineWidth = 2.5;
        ctx.strokeRect(148, cy - 30, 224, 60);
      }

      const b1Meta = COLOR_CODE_TABLE[st.guess.band1];
      const b2Meta = COLOR_CODE_TABLE[st.guess.band2];
      const b3Meta = COLOR_CODE_TABLE[st.guess.band3];

      const bands = [
        { x: 175, meta: b1Meta, label: String(st.guess.band1), title: 'Pita 1', active: st.activeSlot === 0 },
        { x: 235, meta: b2Meta, label: String(st.guess.band2), title: 'Pita 2', active: st.activeSlot === 1 },
        { x: 295, meta: b3Meta, label: b3Meta.multiplierLabel, title: 'Pengali', active: st.activeSlot === 2 },
      ];

      for (const b of bands) {
        ctx.fillStyle = b.meta.hex;
        ctx.fillRect(b.x, cy - 30, 36, 60);
        ctx.strokeStyle = b.active ? '#4EF0D0' : '#080B14';
        ctx.lineWidth = b.active ? 3 : 1.5;
        ctx.strokeRect(b.x, cy - 30, 36, 60);

        // Label non-warna untuk aksesibilitas penuh
        ctx.fillStyle = b.meta.textHex;
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(b.label, b.x + 18, cy);

        ctx.fillStyle = b.active ? '#4EF0D0' : '#EAE4D3';
        ctx.font = '10px monospace';
        ctx.fillText(b.title, b.x + 18, cy + 44);
      }

      // Pita toleransi emas
      ctx.fillStyle = '#F5A623';
      ctx.fillRect(348, cy - 28, 12, 56);

      if (st.assistMode) {
        ctx.fillStyle = '#4EF0D0';
        ctx.font = 'bold 12px monospace';
        ctx.fillText(
          `Terbaca sekarang: ${formatCodeValue(st.guess, instance.variant)}`,
          width / 2,
          height - 12
        );
      }

      st.pool.render(ctx);

      if (!cancelled) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    draw(lastTime);

    return () => {
      cancelled = true;
      window.cancelAnimationFrame(rafId);
      canvas.removeEventListener('pointerdown', onPointerDown);
    };
  }, [instance]);

  const choices =
    activeSlot === 2
      ? instance.availableMultipliers
      : instance.availableDigits.filter((d) => (activeSlot === 0 ? d > 0 : true));

  const currentVal =
    activeSlot === 0 ? guess.band1 : activeSlot === 1 ? guess.band2 : guess.band3;

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <div className="flex items-center gap-1.5">
          {([
            { id: 0, label: `1: Digit (${guess.band1})` },
            { id: 1, label: `2: Digit (${guess.band2})` },
            { id: 2, label: `3: ${COLOR_CODE_TABLE[guess.band3].multiplierLabel}` },
          ] as const).map((tab) => (
            <button
              key={tab.id}
              type="button"
              disabled={done}
              onClick={() => setActiveSlot(tab.id)}
              className={`px-2.5 py-1 rounded border ${
                activeSlot === tab.id
                  ? 'bg-[#1E5631] border-[#4EF0D0] text-[#4EF0D0]'
                  : 'bg-[#19223B] border-[#EAE4D3]/20 text-[#EAE4D3]/80'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setShowChart((v) => !v)}
          className="px-2.5 py-1 rounded border border-[#EAE4D3]/25 bg-[#19223B] hover:border-[#F5A623] text-[#FFE099] inline-flex items-center gap-1"
        >
          <BookOpen className="w-3.5 h-3.5" />
          <span>{showChart ? 'Tutup Tabel' : 'Tabel Kode'}</span>
        </button>
      </div>

      <canvas
        ref={canvasRef}
        width={520}
        height={162}
        className="w-full rounded-lg border border-[#EAE4D3]/25 cursor-pointer select-none"
      />

      {/* Pilihan warna/angka ramah buta warna */}
      <div className="grid grid-cols-5 gap-1.5 text-xs font-mono">
        {choices.map((val) => {
          const item = COLOR_CODE_TABLE[val];
          const selected = val === currentVal;
          return (
            <button
              key={val}
              type="button"
              disabled={done}
              onClick={() => setBandValue(activeSlot, val)}
              style={{
                backgroundColor: item.hex,
                color: item.textHex,
              }}
              className={`px-2 py-1.5 rounded border-2 font-bold text-[11px] transition-transform ${
                selected
                  ? 'border-[#4EF0D0] ring-2 ring-[#4EF0D0]/60 scale-[1.03]'
                  : 'border-[#080B14] opacity-90 hover:opacity-100'
              }`}
            >
              {activeSlot === 2 ? `${item.multiplierLabel} (${item.name})` : item.shortCode}
            </button>
          );
        })}
      </div>

      {showChart && (
        <div className="rounded bg-[#19223B]/90 border border-[#EAE4D3]/20 px-2.5 py-1.5 text-[10px] font-mono text-[#EAE4D3]/85">
          Cara baca: (Digit 1 &amp; Digit 2) × Pengali Pita 3. Contoh: Cokelat(1)-Hitam(0)-Merah(×100) = 1.000 Ω (1 kΩ).
        </div>
      )}

      <div className="flex items-center justify-between gap-2 pt-0.5">
        <span className="text-[11px] font-mono text-[#EAE4D3]/65">
          Q/E pindah pita · Panah ubah warna · Spasi/Tombol Verifikasi
        </span>
        <button
          type="button"
          disabled={done}
          onClick={handleSubmit}
          className="px-4 py-1.5 rounded-lg bg-[#F5A623] text-[#0F1423] font-bold text-xs inline-flex items-center gap-1.5 hover:brightness-110 disabled:opacity-45"
        >
          <Check className="w-4 h-4" />
          <span>Pasang &amp; Uji Nilai</span>
        </button>
      </div>
    </div>
  );
}

export const ColorCodeMiniGameDef: MiniGameDefinition<
  ColorCodeInstance,
  { wrongSubmissions: number; usedAssist?: boolean }
> = {
  id: 'COLOR_CODE',
  displayName: 'Baca Pita Warna',
  shortHint: 'Susun 3 pita komponen sesuai target skema (angka + warna tersedia di tombol).',
  requiredTool: 'MULTIMETER',
  needsDiagnosisFirst: true,
  difficultyRange: [1, 3],
  variants: [
    { id: 'CLASSIC', label: 'Resistor 4-Pita', minDifficulty: 1, description: 'Cocokkan nilai Ohm dari pita angka + pengali.' },
    { id: 'CapacitorCode', label: 'Kode Kapasitor', minDifficulty: 2, description: 'Terjemahkan 3 digit kapasitas pF/nF/µF.' },
    { id: 'FuseLabel', label: 'Rating Sekring', minDifficulty: 1, description: 'Pasangkan rating arus sekring pengganti.' },
    { id: 'Skema', label: 'Skema Lusuh', minDifficulty: 1, description: 'Cocokkan komponen penunjuk skema untuk penyelidikan Berkas Gang.' },
  ],
  assistOptions: ['Tampilkan tabel kode bawaan', 'Tampilkan pembacaan nilai langsung'],
  tutorialSteps: [
    'Lihat nilai target pada garis header skema (misalnya 4.7 kΩ).',
    'Pilih slot Pita 1, Pita 2, dan Pita 3 (Pengali), lalu klik kode warna/angka yang tepat.',
    'Buka "Tabel Kode" kapan saja bila lupa angka pita tanpa penalti akurasi.',
  ],
  captionAriaText: 'Mini-game Baca Pita Warna: susun nilai resistor/kapasitor sesuai skema.',
  requiredTools: ['MULTIMETER'],
  estimatedSeconds: 20,
  minDayUnlock: 4,
  canUseInPractice: true,
  canSkip: true,
  generate: generateColorCodeInstance,
  computeAccuracy: computeColorCodeAccuracy,
  Component: ColorCodeCanvas,
};
