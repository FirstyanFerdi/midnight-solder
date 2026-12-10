import { GHOST_BALANCE } from '../data/balance';
import {
  GhostReplayData,
  GhostSample,
  GhostSampleEvent,
  MiniGameType,
} from '../types/game';
import { clamp } from '../utils/math';

const VALID_EVENTS: ReadonlySet<GhostSampleEvent> = new Set([
  'MOVE',
  'DOWN',
  'UP',
  'ROTATE',
  'DROP',
  'SNAP',
]);

const EVENT_TO_CODE: Record<GhostSampleEvent, number> = {
  MOVE: 0,
  DOWN: 1,
  UP: 2,
  ROTATE: 3,
  DROP: 4,
  SNAP: 5,
};

const CODE_TO_EVENT: Record<number, GhostSampleEvent> = {
  0: 'MOVE',
  1: 'DOWN',
  2: 'UP',
  3: 'ROTATE',
  4: 'DROP',
  5: 'SNAP',
};

function fnv1aHex(text: string): string {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h >>> 0).toString(16).padStart(8, '0');
}

export function buildGhostRecordKey(
  moduleType: MiniGameType,
  variant: string,
  seed: number
): string {
  return `${moduleType}:${variant || 'CLASSIC'}:${seed}`;
}

export class GhostRecorder {
  private readonly seed: number;
  private readonly moduleType: MiniGameType;
  private readonly variant: string;
  private readonly recordedAtDay: number;
  private samples: GhostSample[] = [];
  private lastSampleAtMs = 0;
  private lastMoveRecordedAtMs = -100;

  constructor(params: {
    seed: number;
    moduleType: MiniGameType;
    variant: string;
    recordedAtDay: number;
  }) {
    this.seed = params.seed;
    this.moduleType = params.moduleType;
    this.variant = params.variant || 'CLASSIC';
    this.recordedAtDay = params.recordedAtDay;
  }

  public record(
    x: number,
    y: number,
    elapsedMs: number,
    event: GhostSampleEvent = 'MOVE'
  ): void {
    const cleanMs = Math.max(0, Math.round(elapsedMs / 50) * 50);
    if (
      event === 'MOVE' &&
      this.samples.length > 0 &&
      cleanMs - this.lastMoveRecordedAtMs < GHOST_BALANCE.sampleIntervalMs
    ) {
      return;
    }
    const qx = clamp(Math.round(x), -2000, 4000);
    const qy = clamp(Math.round(y), -2000, 4000);
    const dtMs =
      this.samples.length === 0 ? 0 : Math.max(0, cleanMs - this.lastSampleAtMs);

    this.samples.push({ dtMs, x: qx, y: qy, event });
    this.lastSampleAtMs = Math.max(this.lastSampleAtMs, cleanMs);
    if (event === 'MOVE') {
      this.lastMoveRecordedAtMs = cleanMs;
    }
  }

  public finish(outcome: {
    accuracy: number;
    durationMs: number;
    flawless: boolean;
  }): GhostReplayData {
    return {
      version: 1,
      seed: this.seed,
      moduleType: this.moduleType,
      variant: this.variant,
      accuracy: Math.round(clamp(outcome.accuracy, 0, 100)),
      durationMs: Math.max(0, Math.round(outcome.durationMs)),
      flawless: Boolean(outcome.flawless),
      recordedAtDay: this.recordedAtDay,
      samples: [...this.samples],
    };
  }
}

/**
 * Pangkas sampel MOVE secara deterministik (tetap menjaga seluruh event diskret DOWN/UP/SNAP/dll)
 * agar ukuran encoded payload selalu <= GHOST_BALANCE.maxGhostBytesPerRun (4096 byte).
 */
function thinSamplesDeterministically(samples: readonly GhostSample[]): GhostSample[] {
  if (samples.length <= 2) return [...samples];
  const out: GhostSample[] = [];
  let pendingDt = 0;

  for (let i = 0; i < samples.length; i += 1) {
    const s = samples[i];
    const isDiscrete = s.event !== 'MOVE';
    const keepMove = i === 0 || i === samples.length - 1 || i % 2 === 0;
    if (isDiscrete || keepMove) {
      out.push({
        dtMs: out.length === 0 ? 0 : s.dtMs + pendingDt,
        x: s.x,
        y: s.y,
        event: s.event,
      });
      pendingDt = 0;
    } else {
      pendingDt += s.dtMs;
    }
  }
  return out;
}

function serializeCompactPayload(data: GhostReplayData): string {
  // Delta encoding + RLE sederhana pada posisi statis berurutan
  const deltas: Array<[number, number, number, number, number]> = [];
  let prevX = 0;
  let prevY = 0;

  for (const s of data.samples) {
    const dx = s.x - prevX;
    const dy = s.y - prevY;
    const evCode = EVENT_TO_CODE[s.event] ?? 0;
    prevX = s.x;
    prevY = s.y;

    const last = deltas[deltas.length - 1];
    if (
      last &&
      evCode === 0 &&
      last[3] === 0 &&
      dx === 0 &&
      dy === 0 &&
      last[4] < 60
    ) {
      last[0] += s.dtMs;
      last[4] += 1;
    } else {
      deltas.push([s.dtMs, dx, dy, evCode, 1]);
    }
  }

  const header = [
    data.version,
    data.seed,
    data.moduleType,
    data.variant,
    data.accuracy,
    data.durationMs,
    data.flawless ? 1 : 0,
    data.recordedAtDay,
  ];
  const body = JSON.stringify({ h: header, s: deltas });
  const sig = fnv1aHex(body);
  return `MSG1:${sig}:${body}`;
}

export function encodeGhost(data: GhostReplayData): string {
  let current: GhostReplayData = {
    ...data,
    samples: data.samples.map((s) => ({
      dtMs: Math.max(0, Math.round(s.dtMs)),
      x: clamp(Math.round(s.x), -2000, 4000),
      y: clamp(Math.round(s.y), -2000, 4000),
      event: VALID_EVENTS.has(s.event) ? s.event : 'MOVE',
    })),
  };

  let encoded = serializeCompactPayload(current);
  let guard = 0;
  while (
    encoded.length > GHOST_BALANCE.maxGhostBytesPerRun &&
    current.samples.length > 4 &&
    guard < 12
  ) {
    guard += 1;
    const thinned = thinSamplesDeterministically(current.samples);
    if (thinned.length >= current.samples.length) {
      current = {
        ...current,
        samples: current.samples.filter((_, idx) => idx % 2 === 0),
      };
    } else {
      current = { ...current, samples: thinned };
    }
    encoded = serializeCompactPayload(current);
  }

  if (encoded.length > GHOST_BALANCE.maxGhostBytesPerRun) {
    // Hard slice terakhir jika masih melampaui batas 4 KB
    while (encoded.length > GHOST_BALANCE.maxGhostBytesPerRun && current.samples.length > 0) {
      current = {
        ...current,
        samples: current.samples.slice(0, Math.max(0, current.samples.length - 4)),
      };
      encoded = serializeCompactPayload(current);
    }
  }

  return encoded;
}

export function decodeGhost(
  raw: string
): { ok: true; data: GhostReplayData } | { ok: false; error: string } {
  if (typeof raw !== 'string' || (!raw.startsWith('MSG1:') && !raw.startsWith('KKG1:'))) {
    return { ok: false, error: 'Prefiks rekaman hantu tidak valid.' };
  }
  if (raw.length > GHOST_BALANCE.maxGhostBytesPerRun * 2) {
    return { ok: false, error: 'Ukuran data hantu melebihi batas aman.' };
  }

  const firstColon = raw.indexOf(':');
  const secondColon = raw.indexOf(':', firstColon + 1);
  if (secondColon <= firstColon) {
    return { ok: false, error: 'Struktur header hantu rusak.' };
  }
  const sig = raw.slice(firstColon + 1, secondColon);
  const body = raw.slice(secondColon + 1);
  if (fnv1aHex(body) !== sig) {
    return { ok: false, error: 'Checksum hantu tidak cocok.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(body);
  } catch {
    return { ok: false, error: 'Payload JSON hantu rusak.' };
  }

  if (
    !parsed ||
    typeof parsed !== 'object' ||
    !Array.isArray((parsed as { h?: unknown }).h) ||
    !Array.isArray((parsed as { s?: unknown }).s)
  ) {
    return { ok: false, error: 'Struktur payload hantu tidak lengkap.' };
  }

  const h = (parsed as { h: unknown[] }).h;
  const rows = (parsed as { s: unknown[] }).s;
  if (h.length < 8 || rows.length > 4096) {
    return { ok: false, error: 'Header atau jumlah sampel tidak valid.' };
  }

  const version = Number(h[0]);
  const seed = Number(h[1]);
  const moduleType = String(h[2]) as MiniGameType;
  const variant = String(h[3] ?? 'CLASSIC');
  const accuracy = Number(h[4]);
  const durationMs = Number(h[5]);
  const flawless = Boolean(h[6]);
  const recordedAtDay = Number(h[7]);

  if (
    version !== 1 ||
    !Number.isFinite(seed) ||
    !Number.isFinite(accuracy) ||
    accuracy < 0 ||
    accuracy > 100 ||
    !Number.isFinite(durationMs) ||
    durationMs < 0 ||
    !Number.isFinite(recordedAtDay) ||
    !moduleType.trim()
  ) {
    return { ok: false, error: 'Nilai metadata hantu di luar batas sah.' };
  }

  const samples: GhostSample[] = [];
  let prevX = 0;
  let prevY = 0;

  for (const row of rows) {
    if (!Array.isArray(row) || row.length < 4) {
      return { ok: false, error: 'Baris delta sampel rusak.' };
    }
    const dt = Number(row[0]);
    const dx = Number(row[1]);
    const dy = Number(row[2]);
    const evCode = Number(row[3]);
    const repeat = row.length >= 5 ? Math.max(1, Math.round(Number(row[4]))) : 1;

    if (
      !Number.isFinite(dt) ||
      dt < 0 ||
      !Number.isFinite(dx) ||
      !Number.isFinite(dy) ||
      repeat > 120
    ) {
      return { ok: false, error: 'Nilai koordinat atau delta waktu tidak valid.' };
    }
    const event = CODE_TO_EVENT[evCode] ?? 'MOVE';
    const x = prevX + dx;
    const y = prevY + dy;
    if (x < -2000 || x > 4000 || y < -2000 || y > 4000) {
      return { ok: false, error: 'Koordinat hantu di luar batas kanvas.' };
    }
    prevX = x;
    prevY = y;

    if (repeat > 1 && event === 'MOVE') {
      const stepDt = Math.round(dt / repeat);
      for (let r = 0; r < repeat; r += 1) {
        samples.push({
          dtMs: r === 0 ? dt - stepDt * (repeat - 1) : stepDt,
          x,
          y,
          event,
        });
      }
    } else {
      samples.push({ dtMs: dt, x, y, event });
    }
  }

  return {
    ok: true,
    data: {
      version,
      seed,
      moduleType,
      variant,
      accuracy,
      durationMs,
      flawless,
      recordedAtDay,
      samples,
    },
  };
}

export function pickBetterGhostRun(
  candidate: GhostReplayData,
  existing?: GhostReplayData | null
): GhostReplayData {
  if (!existing) return candidate;
  if (candidate.accuracy > existing.accuracy) return candidate;
  if (
    candidate.accuracy === existing.accuracy &&
    candidate.durationMs < existing.durationMs
  ) {
    return candidate;
  }
  return existing;
}

export function sampleGhostAtTime(
  data: GhostReplayData,
  elapsedMs: number
): {
  x: number;
  y: number;
  event: GhostSampleEvent;
  trail: Array<{ x: number; y: number }>;
  finished: boolean;
} {
  if (data.samples.length === 0) {
    return { x: 0, y: 0, event: 'MOVE', trail: [], finished: true };
  }

  const clampedMs = Math.max(0, elapsedMs);
  let tAccum = 0;
  let activeIdx = 0;

  for (let i = 0; i < data.samples.length; i += 1) {
    tAccum += data.samples[i].dtMs;
    if (tAccum <= clampedMs) {
      activeIdx = i;
    } else {
      break;
    }
  }

  const active = data.samples[activeIdx];
  const trailStart = Math.max(0, activeIdx - 8);
  const trail = data.samples
    .slice(trailStart, activeIdx + 1)
    .map((s) => ({ x: s.x, y: s.y }));

  return {
    x: active.x,
    y: active.y,
    event: active.event,
    trail,
    finished: clampedMs >= data.durationMs,
  };
}

/**
 * Menghitung selisih waktu langsung terhadap rekor hantu pada rasio progres saat ini.
 * Negatif (-1,8d) = pemain saat ini lebih cepat; positif (+1,2d) = hantu lebih cepat.
 */
export function deltaAtTime(
  currentElapsedMs: number,
  currentProgressRatio: number,
  ghostDurationMs: number
): {
  deltaMs: number;
  label: string;
  caption: string;
  isAhead: boolean;
} {
  const ratio = clamp(currentProgressRatio, 0, 1);
  const expectedGhostAtProgressMs = Math.round(ghostDurationMs * ratio);
  const deltaMs = Math.round(currentElapsedMs - expectedGhostAtProgressMs);
  const absSec = (Math.abs(deltaMs) / 1000).toFixed(1).replace('.', ',');
  const isAhead = deltaMs <= 0;

  return {
    deltaMs,
    isAhead,
    label: isAhead ? `-${absSec}d` : `+${absSec}d`,
    caption: isAhead
      ? `[Hantu: kamu lebih cepat ${absSec} detik]`
      : `[Hantu: lebih cepat ${absSec} detik]`,
  };
}
