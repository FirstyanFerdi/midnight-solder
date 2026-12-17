import { Flag } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ParticlePool } from '../../art/Particles';
import {
  ProbeHuntInstance,
  computeProbeHuntAccuracy,
  generateProbeHuntInstance,
  keyOf,
} from '../../engine/games/ProbeHuntEngine';
import { SoundEngine } from '../../engine/SoundEngine';
import { MusicEngine } from '../../engine/MusicEngine';
import { MiniGameResult } from '../../types/game';
import { clamp } from '../../utils/math';
import { getCanvasCoords } from './core/InputAdapter';
import type { MiniGameDefinition, MiniGameRenderProps } from './core/types';

function getNumberColor(count: number, colorMode: string): string {
  if (colorMode === 'HIGH_CONTRAST') {
    return ['#94A3B8', '#38BDF8', '#FACC15', '#FB7185'][count] ?? '#FFFDF5';
  }
  return ['#5CA89B', '#4EF0D0', '#F5A623', '#E05A47'][count] ?? '#FFFDF5';
}

function ProbeHuntCanvas({
  instance,
  assistMode,
  reduceMotion,
  colorMode,
  isPaused,
  inputAdapter,
  onProgress,
  onCaption,
  onComplete,
}: MiniGameRenderProps<ProbeHuntInstance>) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [flagMode, setFlagMode] = useState(false);

  const stateRef = useRef({
    revealed: new Set<string>(instance.initialSafeKeys),
    flagged: new Set<string>(),
    shocked: new Set<string>(),
    shocks: 0,
    manualSafeProbes: 0,
    excessProbes: 0,
    attempts: 0,
    cursor: { r: 0, c: 0 },
    flagMode: false,
    done: false,
    startedAtMs: Date.now(),
    pool: new ParticlePool(48),
    wasKeyAction: false,
    assistMode,
    reduceMotion,
    colorMode,
    isPaused,
    inputAdapter,
    onProgress,
    onCaption,
    onComplete,
  });

  stateRef.current.flagMode = flagMode;
  stateRef.current.assistMode = assistMode;
  stateRef.current.reduceMotion = reduceMotion;
  stateRef.current.colorMode = colorMode;
  stateRef.current.isPaused = isPaused;
  stateRef.current.inputAdapter = inputAdapter;
  stateRef.current.onProgress = onProgress;
  stateRef.current.onCaption = onCaption;
  stateRef.current.onComplete = onComplete;

  useEffect(() => {
    MusicEngine.setModuleAudioDuck(true);
    return () => {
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
    const padX = 28;
    const padY = 20;
    const gridW = width - padX * 2;
    const gridH = height - padY * 2;
    const cellW = gridW / instance.cols;
    const cellH = gridH / instance.rows;
    const brokenSet = new Set(instance.brokenKeys);
    const totalSafe = instance.rows * instance.cols - brokenSet.size;

    const floodRevealZeros = (startR: number, startC: number) => {
      const queue: Array<[number, number]> = [[startR, startC]];
      while (queue.length > 0) {
        const [r, c] = queue.shift()!;
        const k = keyOf(r, c);
        if (!stateRef.current.revealed.has(k)) {
          stateRef.current.revealed.add(k);
        }
        if (instance.adjacentCounts[r][c] !== 0) continue;
        for (let dr = -1; dr <= 1; dr++) {
          for (let dc = -1; dc <= 1; dc++) {
            const nr = r + dr;
            const nc = c + dc;
            if (nr < 0 || nr >= instance.rows || nc < 0 || nc >= instance.cols) continue;
            const nk = keyOf(nr, nc);
            if (!stateRef.current.revealed.has(nk) && !brokenSet.has(nk)) {
              stateRef.current.revealed.add(nk);
              stateRef.current.flagged.delete(nk);
              if (instance.adjacentCounts[nr][nc] === 0) {
                queue.push([nr, nc]);
              }
            }
          }
        }
      }
    };

    // Buka flood zero awal agar pemain punya pijakan deduksi jelas
    for (const k of instance.initialSafeKeys) {
      const [rs, cs] = k.split(',');
      floodRevealZeros(Number(rs), Number(cs));
    }

    const getCellCenter = (r: number, c: number) => ({
      x: padX + (c + 0.5) * cellW,
      y: padY + (r + 0.5) * cellH,
    });

    const checkCompleted = () => {
      const st = stateRef.current;
      if (st.done) return;

      // Selesai jika seluruh titik rusak tertandai (flagged atau shocked) dan tidak ada tanda palsu
      let foundBroken = 0;
      for (const bk of brokenSet) {
        if (st.flagged.has(bk) || st.shocked.has(bk)) {
          foundBroken += 1;
        }
      }

      const falseFlags = Array.from(st.flagged).filter((k) => !brokenSet.has(k)).length;
      const ratio = clamp((foundBroken - falseFlags * 0.5) / Math.max(1, brokenSet.size), 0, 0.99);
      st.onProgress(ratio);

      if (foundBroken === brokenSet.size && falseFlags === 0) {
        st.done = true;
        const acc = computeProbeHuntAccuracy({
          shocks: st.shocks,
          excessProbes: st.excessProbes,
        });
        st.onCaption(`Semua ${brokenSet.size} titik rusak teridentifikasi (${acc}%)`);
        st.onProgress(1, `Semua titik mati ketemu (${acc}%)!`, 'good');

        for (const bk of brokenSet) {
          const [rs, cs] = bk.split(',');
          const pt = getCellCenter(Number(rs), Number(cs));
          st.pool.spawn('LED_FLASH', pt.x, pt.y, 10, st.reduceMotion);
        }

        const result: MiniGameResult = {
          accuracy: acc,
          durationMs: Date.now() - st.startedAtMs,
          attempts: st.attempts,
          mistakes: st.shocks,
          usedAssist: st.assistMode,
          skipped: false,
          flawless: st.shocks === 0 && st.excessProbes === 0,
        };
        st.onComplete(result);
      }
    };

    const probeCell = (r: number, c: number) => {
      const st = stateRef.current;
      if (st.done || st.isPaused) return;
      const k = keyOf(r, c);
      st.attempts += 1;

      if (st.revealed.has(k) || st.shocked.has(k)) {
        st.excessProbes += 1;
        checkCompleted();
        return;
      }

      if (st.flagged.has(k)) {
        st.flagged.delete(k);
        SoundEngine.playSwitchClick();
        checkCompleted();
        return;
      }

      const pt = getCellCenter(r, c);
      if (brokenSet.has(k)) {
        st.shocks += 1;
        st.shocked.add(k);
        st.pool.spawn('ELECTRIC_SPARK', pt.x, pt.y, 14, st.reduceMotion);
        SoundEngine.playProbeBeep(0, true);
        st.onCaption('Zzzip! Kejut kecil — titik rusak ditemukan');
        st.onProgress(
          st.flagged.size / brokenSet.size,
          `Kejut kecil! Titik ${instance.cellLabels[r][c]} rusak (${st.shocks}x kejut).`,
          'warn'
        );
        checkCompleted();
        return;
      }

      st.manualSafeProbes += 1;
      if (st.manualSafeProbes > totalSafe) {
        st.excessProbes += 1;
      }
      floodRevealZeros(r, c);
      const count = instance.adjacentCounts[r][c];
      SoundEngine.playProbeBeep(count, false);
      st.pool.spawn('TIN_SPARKLE', pt.x, pt.y, 6, st.reduceMotion);
      st.onProgress(
        st.flagged.size / brokenSet.size,
        `Titik ${instance.cellLabels[r][c]} aman (${count} titik rusak bersebelahan).`,
        'normal'
      );
      checkCompleted();
    };

    const toggleFlagCell = (r: number, c: number) => {
      const st = stateRef.current;
      if (st.done || st.isPaused) return;
      const k = keyOf(r, c);
      if (st.revealed.has(k) || st.shocked.has(k)) return;
      st.attempts += 1;
      SoundEngine.playSnapPart(st.flagged.size);
      if (st.flagged.has(k)) {
        st.flagged.delete(k);
      } else {
        st.flagged.add(k);
      }
      checkCompleted();
    };

    const findCellAt = (clientX: number, clientY: number) => {
      const coords = getCanvasCoords(canvas, clientX, clientY);
      const c = Math.floor((coords.x - padX) / cellW);
      const r = Math.floor((coords.y - padY) / cellH);
      if (r < 0 || r >= instance.rows || c < 0 || c >= instance.cols) return null;
      return { r, c };
    };

    const onPointerDown = (e: PointerEvent) => {
      SoundEngine.unlock();
      const cell = findCellAt(e.clientX, e.clientY);
      if (!cell) return;
      stateRef.current.cursor = cell;
      if (e.button === 2 || stateRef.current.flagMode) {
        toggleFlagCell(cell.r, cell.c);
      } else {
        probeCell(cell.r, cell.c);
      }
    };

    const onContextMenu = (e: MouseEvent) => e.preventDefault();

    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('contextmenu', onContextMenu);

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
        const step = st.inputAdapter.consumeStep();
        if (step.dx !== 0 || step.dy !== 0) {
          st.cursor = {
            r: clamp(st.cursor.r + step.dy, 0, instance.rows - 1),
            c: clamp(st.cursor.c + step.dx, 0, instance.cols - 1),
          };
        }
        const rot = st.inputAdapter.consumeRotate();
        if (rot !== 0) {
          toggleFlagCell(st.cursor.r, st.cursor.c);
        }
        const keyDown = st.inputAdapter.isActionActive();
        if (keyDown && !st.wasKeyAction) {
          if (st.flagMode) {
            toggleFlagCell(st.cursor.r, st.cursor.c);
          } else {
            probeCell(st.cursor.r, st.cursor.c);
          }
        }
        st.wasKeyAction = keyDown;
      }

      st.pool.update(dt);

      // Latar PCB / Keypad / Lampu
      ctx.fillStyle =
        instance.variant === 'KeypadMatrix'
          ? '#19223B'
          : instance.variant === 'LampRow'
            ? '#0F1423'
            : '#163A24';
      ctx.fillRect(0, 0, width, height);

      for (let r = 0; r < instance.rows; r++) {
        for (let c = 0; c < instance.cols; c++) {
          const k = keyOf(r, c);
          const x = padX + c * cellW + 3;
          const y = padY + r * cellH + 3;
          const cw = cellW - 6;
          const ch = cellH - 6;

          const isRev = st.revealed.has(k);
          const isFlag = st.flagged.has(k);
          const isShock = st.shocked.has(k);
          const isAssistBroken = st.assistMode && brokenSet.has(k) && !isFlag && !isShock;

          if (isShock) {
            ctx.fillStyle = '#521C29';
            ctx.fillRect(x, y, cw, ch);
            ctx.strokeStyle = '#E05A47';
            ctx.lineWidth = 2;
            ctx.strokeRect(x, y, cw, ch);
            ctx.fillStyle = '#FFC4A8';
            ctx.font = 'bold 16px monospace';
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText('⚡', x + cw / 2, y + ch / 2);
          } else if (isRev) {
            ctx.fillStyle = '#0F1423';
            ctx.fillRect(x, y, cw, ch);
            ctx.strokeStyle = 'rgba(78, 240, 208, 0.35)';
            ctx.lineWidth = 1.5;
            ctx.strokeRect(x, y, cw, ch);
            const cnt = instance.adjacentCounts[r][c];
            ctx.fillStyle = getNumberColor(cnt, st.colorMode);
            ctx.font = `bold ${Math.max(14, Math.floor(ch * 0.44))}px monospace`;
            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            ctx.fillText(String(cnt), x + cw / 2, y + ch / 2);
          } else {
            ctx.fillStyle = isFlag ? '#4D2D18' : '#265855';
            ctx.fillRect(x, y, cw, ch);
            ctx.strokeStyle = isFlag
              ? '#F5A623'
              : isAssistBroken
                ? 'rgba(245, 166, 35, 0.65)'
                : '#4EF0D0';
            ctx.lineWidth = isFlag ? 2.2 : 1.2;
            ctx.strokeRect(x, y, cw, ch);

            ctx.textAlign = 'center';
            ctx.textBaseline = 'middle';
            if (isFlag) {
              ctx.fillStyle = '#F5A623';
              ctx.font = `bold ${Math.max(14, Math.floor(ch * 0.4))}px monospace`;
              ctx.fillText('▲', x + cw / 2, y + ch / 2);
            } else {
              ctx.fillStyle = 'rgba(234, 228, 211, 0.68)';
              ctx.font = '10px monospace';
              ctx.fillText(instance.cellLabels[r][c], x + cw / 2, y + ch / 2);
            }
          }

          if (r === st.cursor.r && c === st.cursor.c && !st.done) {
            ctx.strokeStyle = '#FFE099';
            ctx.lineWidth = 2.5;
            ctx.strokeRect(x - 1, y - 1, cw + 2, ch + 2);
          }
        }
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
      canvas.removeEventListener('contextmenu', onContextMenu);
    };
  }, [instance]);

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
        <span className="px-2.5 py-1 rounded bg-[#1A3B3A] border border-[#4EF0D0]/40 text-[#4EF0D0]">
          Target Rusak: {instance.brokenKeys.length} titik
        </span>
        <button
          type="button"
          onClick={() => setFlagMode((f) => !f)}
          className={`px-3 py-1 rounded border inline-flex items-center gap-1.5 ${
            flagMode
              ? 'bg-[#4D2D18] border-[#F5A623] text-[#FFE099]'
              : 'bg-[#19223B] border-[#EAE4D3]/25 text-[#EAE4D3]/85 hover:border-[#F5A623]'
          }`}
          aria-pressed={flagMode}
        >
          <Flag className="w-3.5 h-3.5" />
          <span>Mode Tandai Rusak: {flagMode ? 'AKTIF' : 'OFF (Klik Kanan / Q / E)'}</span>
        </button>
      </div>

      <canvas
        ref={canvasRef}
        width={520}
        height={265}
        className="w-full rounded-lg border border-[#EAE4D3]/25 cursor-pointer select-none"
      />
      <p className="text-[11px] font-mono text-[#EAE4D3]/65">
        Sentuh titik uji (Klik Kiri / Spasi) untuk membaca jumlah titik rusak di sekitarnya (0–3). Tandai semua titik rusak dengan ▲.
      </p>
    </div>
  );
}

export const ProbeHuntMiniGameDef: MiniGameDefinition<
  ProbeHuntInstance,
  { shocks: number; excessProbes: number }
> = {
  id: 'PROBE_HUNT',
  displayName: 'Cari Titik Mati',
  shortHint: 'Uji titik PCB dengan probe, lalu tandai seluruh titik rusak memakai angka petunjuk.',
  requiredTool: 'MULTIMETER',
  needsDiagnosisFirst: true,
  difficultyRange: [1, 3],
  variants: [
    { id: 'CLASSIC', label: 'Klasik PCB', minDifficulty: 1, description: 'Grid titik uji sirkuit standar.' },
    { id: 'KeypadMatrix', label: 'Matriks Keypad', minDifficulty: 2, description: 'Pindai jalur tombol arah pada papan genggam.' },
    { id: 'LampRow', label: 'Baris Lampu', minDifficulty: 1, description: 'Deretan lampu segmen jam dan indikator.' },
    { id: 'Skema', label: 'Skema Lusuh', minDifficulty: 1, description: 'Telusur peta jalur skema untuk penyelidikan Berkas Gang.' },
  ],
  assistOptions: ['Sorot petunjuk titik rusak samar pada papan'],
  tutorialSteps: [
    'Titik yang sudah terbuka menampilkan angka (0–3): jumlah titik rusak yang menempel padanya.',
    'Klik kanan (atau tekan Q/E) pada kotak yang pasti rusak untuk menandainya ▲.',
    'Menyentuh titik rusak memberi kejut kecil tanpa gagal total, lalu menyingkap posisinya.',
  ],
  captionAriaText: 'Mini-game Cari Titik Mati: deduksi posisi titik rusak seperti penelusuran sirkuit.',
  requiredTools: ['MULTIMETER'],
  estimatedSeconds: 28,
  minDayUnlock: 4,
  canUseInPractice: true,
  canSkip: true,
  generate: generateProbeHuntInstance,
  computeAccuracy: computeProbeHuntAccuracy,
  Component: ProbeHuntCanvas,
};
