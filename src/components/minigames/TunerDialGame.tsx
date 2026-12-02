import { Radio } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ParticlePool } from '../../art/Particles';
import {
  DECOY_STATIC_BLURBS,
  RADIO_BROADCAST_SNIPPETS,
} from '../../data/radioBroadcasts';
import { MusicEngine } from '../../engine/MusicEngine';
import { SoundEngine } from '../../engine/SoundEngine';
import {
  TunerDialInstance,
  computeTunerDialAccuracy,
  evaluateTunerSignal,
  generateTunerDialInstance,
} from '../../engine/games/TunerDialEngine';
import { MiniGameResult } from '../../types/game';
import { clamp } from '../../utils/math';
import { getCanvasCoords } from './core/InputAdapter';
import type { MiniGameDefinition, MiniGameRenderProps } from './core/types';

function TunerDialCanvas({
  instance,
  assistMode,
  reduceMotion,
  isPaused,
  inputAdapter,
  onProgress,
  onCaption,
  onComplete,
}: MiniGameRenderProps<TunerDialInstance>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [freq, setFreq] = useState(instance.initialFreq);
  const [fineTune, setFineTune] = useState(0);
  const [clarity, setClarity] = useState(0);
  const [lockRatio, setLockRatio] = useState(0);
  const [broadcastLine, setBroadcastLine] = useState<string>(
    '...desis statis malam tengah hujan...'
  );
  const [done, setDone] = useState(false);

  const snippet =
    RADIO_BROADCAST_SNIPPETS[
      instance.snippetIndex % RADIO_BROADCAST_SNIPPETS.length
    ];

  const stateRef = useRef({
    freq: instance.initialFreq,
    fineTune: 0,
    elapsed: 0,
    lockTimer: 0,
    overshootCount: 0,
    wasInLockZone: false,
    jinglePlayed: false,
    lastUiAt: 0,
    done: false,
    startedAtMs: Date.now(),
    pool: new ParticlePool(28),
    assistMode,
    reduceMotion,
    isPaused,
    inputAdapter,
    onProgress,
    onCaption,
    onComplete,
  });

  stateRef.current.freq = freq;
  stateRef.current.fineTune = fineTune;
  stateRef.current.done = done;
  stateRef.current.assistMode = assistMode;
  stateRef.current.reduceMotion = reduceMotion;
  stateRef.current.isPaused = isPaused;
  stateRef.current.inputAdapter = inputAdapter;
  stateRef.current.onProgress = onProgress;
  stateRef.current.onCaption = onCaption;
  stateRef.current.onComplete = onComplete;

  useEffect(() => {
    SoundEngine.startOscilloscopeStatic();
    MusicEngine.setModuleAudioDuck(true);
    return () => {
      SoundEngine.stopOscilloscopeStatic();
      MusicEngine.setModuleAudioDuck(false);
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const scaleX0 = 36;
    const scaleX1 = width - 36;

    const setFreqFromPointer = (clientX: number) => {
      const coords = getCanvasCoords(canvas, clientX, 0);
      const t = clamp((coords.x - scaleX0) / (scaleX1 - scaleX0), 0, 1);
      const nextF =
        Math.round((instance.minFreq + t * (instance.maxFreq - instance.minFreq)) * 10) / 10;
      setFreq(nextF);
    };

    let dragging = false;
    const onPointerDown = (e: PointerEvent) => {
      if (stateRef.current.done || stateRef.current.isPaused) return;
      SoundEngine.unlock();
      dragging = true;
      setFreqFromPointer(e.clientX);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dragging || stateRef.current.done || stateRef.current.isPaused) return;
      setFreqFromPointer(e.clientX);
    };
    const onPointerUp = () => {
      dragging = false;
    };

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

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
        st.elapsed += dt;
        const step = st.inputAdapter.consumeStep();
        if (step.dx !== 0) {
          const nextF = clamp(
            Math.round((st.freq + step.dx * 0.2) * 10) / 10,
            instance.minFreq,
            instance.maxFreq
          );
          st.freq = nextF;
          setFreq(nextF);
        }
        if (step.dy !== 0 && instance.variant === 'DualBand') {
          const nextFt = clamp(st.fineTune - step.dy * 5, -50, 50);
          st.fineTune = nextFt;
          setFineTune(nextFt);
        }
        const rot = st.inputAdapter.consumeRotate();
        if (rot !== 0) {
          const nextF = clamp(
            Math.round((st.freq + rot * 0.6) * 10) / 10,
            instance.minFreq,
            instance.maxFreq
          );
          st.freq = nextF;
          setFreq(nextF);
        }
      }

      const sig = evaluateTunerSignal(
        st.freq,
        st.fineTune,
        st.elapsed,
        instance,
        st.assistMode
      );

      if (!paused && !st.done) {
        SoundEngine.updateOscilloscopeStatic(sig.clarityPercent);

        if (sig.isLockedZone) {
          st.wasInLockZone = true;
          if (!st.jinglePlayed) {
            st.jinglePlayed = true;
            SoundEngine.playBroadcastJingle(instance.snippetIndex);
            st.onCaption(`[${snippet.stationName}] ${snippet.text}`);
          }
          st.lockTimer = Math.min(instance.holdSecondsRequired, st.lockTimer + dt);
          if (st.lockTimer >= instance.holdSecondsRequired) {
            st.done = true;
            setDone(true);
            setLockRatio(1);
            SoundEngine.stopOscilloscopeStatic();
            const accuracy = computeTunerDialAccuracy({
              elapsedSeconds: st.elapsed,
              overshootCount: st.overshootCount,
            });
            SoundEngine.playSuccessTing();
            st.pool.spawn('LED_FLASH', width / 2, 100, 12, st.reduceMotion);
            st.onProgress(1, `${snippet.stationName} terkunci jernih (${accuracy}%)!`, 'good');

            const result: MiniGameResult = {
              accuracy,
              durationMs: Date.now() - st.startedAtMs,
              attempts: 1 + st.overshootCount,
              mistakes: st.overshootCount,
              usedAssist: st.assistMode,
              skipped: false,
              flawless: st.overshootCount === 0 && accuracy >= 92,
            };
            st.onComplete(result);
          }
        } else {
          if (st.wasInLockZone && st.lockTimer > 0.2) {
            st.overshootCount += 1;
          }
          st.wasInLockZone = false;
          st.jinglePlayed = false;
          st.lockTimer = Math.max(0, st.lockTimer - dt * 1.4);
        }

        if (now - st.lastUiAt > 95 && !st.done) {
          st.lastUiAt = now;
          setClarity(sig.clarityPercent);
          setLockRatio(st.lockTimer / instance.holdSecondsRequired);
          if (sig.stationKind === 'TARGET' || sig.clarityPercent >= 80) {
            setBroadcastLine(`[${snippet.tag}] ${snippet.stationName}: "${snippet.text}"`);
            st.onProgress(
              clamp(st.lockTimer / instance.holdSecondsRequired, 0.3, 0.98),
              'Siaran jelas ditemukan! Tahan dial sejenak untuk mengunci.',
              'good'
            );
          } else if (sig.stationKind === 'DECOY') {
            setBroadcastLine(DECOY_STATIC_BLURBS[0]);
            st.onProgress(0.25, 'Itu sinyal stasiun pengecoh lemah — geser lagi!', 'warn');
          } else {
            setBroadcastLine('...desis statis malam... geser dial hingga mata tuning menyala...');
            st.onProgress(clamp(sig.clarityPercent / 200, 0.05, 0.5));
          }
        }
      }

      st.pool.update(dt);

      ctx.fillStyle = '#0F1423';
      ctx.fillRect(0, 0, width, height);

      // Jendela Dial Kaca Backlit Amber Hangat
      ctx.fillStyle = '#19223B';
      ctx.fillRect(20, 26, width - 40, 92);
      ctx.strokeStyle = '#C87D1C';
      ctx.lineWidth = 2.5;
      ctx.strokeRect(20, 26, width - 40, 92);

      // Tanda skala frekuensi 88..108 MHz
      for (let f = instance.minFreq; f <= instance.maxFreq; f += 1) {
        const tx =
          scaleX0 + ((f - instance.minFreq) / (instance.maxFreq - instance.minFreq)) * (scaleX1 - scaleX0);
        const major = f % 2 === 0;
        ctx.strokeStyle = major ? '#FFE099' : 'rgba(234, 228, 211, 0.35)';
        ctx.lineWidth = major ? 1.5 : 1;
        ctx.beginPath();
        ctx.moveTo(tx, 58);
        ctx.lineTo(tx, major ? 82 : 70);
        ctx.stroke();
        if (major) {
          ctx.fillStyle = '#EAE4D3';
          ctx.font = '10px monospace';
          ctx.textAlign = 'center';
          ctx.fillText(String(f), tx, 45);
        }
      }

      // Assist marker samar
      if (st.assistMode) {
        const targetX =
          scaleX0 +
          ((sig.effectiveTarget - instance.minFreq) / (instance.maxFreq - instance.minFreq)) *
            (scaleX1 - scaleX0);
        ctx.fillStyle = '#4EF0D0';
        ctx.beginPath();
        ctx.moveTo(targetX, 114);
        ctx.lineTo(targetX - 6, 102);
        ctx.lineTo(targetX + 6, 102);
        ctx.closePath();
        ctx.fill();
      }

      // Jarum Dial Merah/Cyan aktif
      const needleX =
        scaleX0 +
        ((st.freq - instance.minFreq) / (instance.maxFreq - instance.minFreq)) *
          (scaleX1 - scaleX0);
      ctx.strokeStyle = sig.isLockedZone ? '#4EF0D0' : '#E05A47';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(needleX, 28);
      ctx.lineTo(needleX, 116);
      ctx.stroke();

      // Tabung Indikator Magic Eye (6E5) di bawah kanan + S-Meter visual kiri
      const eyeX = width - 78;
      const eyeY = 166;
      ctx.fillStyle = '#080B14';
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, 26, 0, Math.PI * 2);
      ctx.fill();
      const eyeGap = ((100 - sig.clarityPercent) / 100) * 0.9;
      ctx.fillStyle = sig.isLockedZone ? '#4EF0D0' : '#2B7A45';
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, 20, eyeGap, Math.PI * 2 - eyeGap);
      ctx.lineTo(eyeX, eyeY);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = '#ADB8CC';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(eyeX, eyeY, 26, 0, Math.PI * 2);
      ctx.stroke();

      // S-Meter visual kiri
      ctx.fillStyle = '#19223B';
      ctx.fillRect(28, 144, 340, 44);
      ctx.strokeStyle = '#4B566E';
      ctx.strokeRect(28, 144, 340, 44);
      ctx.fillStyle = sig.clarityPercent >= 88 ? '#4EF0D0' : '#F5A623';
      ctx.fillRect(36, 166, (324 * sig.clarityPercent) / 100, 12);
      ctx.fillStyle = '#EAE4D3';
      ctx.font = 'bold 11px monospace';
      ctx.textAlign = 'left';
      ctx.fillText(
        `${st.freq.toFixed(1)} MHz · Kejernihan ${sig.clarityPercent}%`,
        36,
        158
      );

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
      canvas.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
    };
  }, [instance, snippet]);

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <span className="px-2.5 py-1 rounded bg-[#1A3B3A] border border-[#4EF0D0]/40 text-[#4EF0D0]">
          {freq.toFixed(1)} MHz · Kejernihan {clarity}%
        </span>
        <div className="flex items-center gap-2 min-w-[160px]">
          <span>Terkunci:</span>
          <div className="flex-1 h-2 rounded-full bg-[#19223B] overflow-hidden border border-[#EAE4D3]/20">
            <div
              className="h-full bg-[#4EF0D0]"
              style={{ width: `${Math.round(lockRatio * 100)}%` }}
            />
          </div>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={520}
        height={208}
        className="w-full rounded-lg border border-[#EAE4D3]/25 cursor-ew-resize select-none"
      />

      <div className="rounded-lg bg-[#19223B] border border-[#F5A623]/35 px-3 py-2 text-xs font-mono text-[#FFE099] flex items-start gap-2">
        <Radio className="w-4 h-4 shrink-0 mt-0.5 text-[#4EF0D0]" />
        <span>{broadcastLine}</span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs font-mono">
        <label className="flex flex-col gap-1 bg-[#19223B] border border-[#EAE4D3]/15 rounded-lg p-2">
          <div className="flex justify-between">
            <span className="text-[#F5A623]">Dial Utama (◀ / ▶)</span>
            <span>{freq.toFixed(1)} MHz</span>
          </div>
          <input
            type="range"
            min={instance.minFreq}
            max={instance.maxFreq}
            step={0.1}
            value={freq}
            disabled={done}
            onChange={(e) => setFreq(Number(e.target.value))}
            className="accent-[#F5A623]"
          />
        </label>

        {instance.variant === 'DualBand' && (
          <label className="flex flex-col gap-1 bg-[#19223B] border border-[#EAE4D3]/15 rounded-lg p-2">
            <div className="flex justify-between">
              <span className="text-[#4EF0D0]">
                Fine Tune (Target {instance.targetFineTune > 0 ? `+${instance.targetFineTune}` : instance.targetFineTune})
              </span>
              <span>{fineTune}</span>
            </div>
            <input
              type="range"
              min={-50}
              max={50}
              step={5}
              value={fineTune}
              disabled={done}
              onChange={(e) => setFineTune(Number(e.target.value))}
              className="accent-[#4EF0D0]"
            />
          </label>
        )}
      </div>
    </div>
  );
}

export const TunerDialMiniGameDef: MiniGameDefinition<
  TunerDialInstance,
  { elapsedSeconds: number; overshootCount: number }
> = {
  id: 'TUNER_DIAL',
  displayName: 'Cari Stasiun',
  shortHint: 'Geser jarum tuner FM sampai mata hijau menyatu jernih dan siaran terkunci.',
  requiredTool: 'MULTIMETER',
  needsDiagnosisFirst: true,
  difficultyRange: [1, 3],
  variants: [
    { id: 'CLASSIC', label: 'Tuner Malam', minDifficulty: 1, description: 'Cari siaran jelas di antara statis malam.' },
    { id: 'DriftingStation', label: 'Siaran Bergeser', minDifficulty: 2, description: 'Frekuensi siaran bergerak halus—ikuti sampai terkunci.' },
    { id: 'DualBand', label: 'Pita Ganda + Fine Tune', minDifficulty: 3, description: 'Sejajarkan dial utama dan kenop fine-tune.' },
  ],
  assistOptions: ['Tandai posisi perkiraan stasiun dengan panah cyan', 'Hentikan pergeseran frekuensi otomatis'],
  tutorialSteps: [
    'Seret garis dial radio atau gunakan tombol Panah Kiri/Kanan.',
    'Perhatikan indikator S-Meter dan Mata Hijau (Magic Eye) di kanan bawah.',
    'Hindari stasiun pengecoh yang sinyalnya lemah, dan tahan sejenak pada siaran jernih.',
  ],
  captionAriaText: 'Mini-game Cari Stasiun: tala frekuensi radio sampai sinyal jernih dan terkunci.',
  requiredTools: ['MULTIMETER'],
  estimatedSeconds: 20,
  minDayUnlock: 7,
  canUseInPractice: true,
  canSkip: true,
  generate: generateTunerDialInstance,
  computeAccuracy: computeTunerDialAccuracy,
  Component: TunerDialCanvas,
};
