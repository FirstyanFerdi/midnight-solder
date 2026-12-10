import { afterEach, describe, expect, it, vi } from 'vitest';
import { GHOST_BALANCE } from '../src/data/balance';
import {
  buildGhostRecordKey,
  decodeGhost,
  deltaAtTime,
  encodeGhost,
  GhostRecorder,
  pickBetterGhostRun,
  sampleGhostAtTime,
} from '../src/engine/GhostEngine';
import {
  exportGhostArtifactJson,
  GhostVaultState,
  importGhostArtifactJson,
  loadGhostForPlayback,
  loadGhostVault,
  pruneGhostVault,
  saveGhostRunToStorage,
} from '../src/engine/GhostStorage';
import { GhostReplayData } from '../src/types/game';
import { createSeededRng } from '../src/utils/rng';

describe('GhostEngine, Compact Codec (<=4KB) & Storage Resilience', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem(GHOST_BALANCE.storageKey);
    }
  });

  it('records 20Hz quantized samples, round-trips encode/decode cleanly, and enforces <= 4KB limit', () => {
    const rec = new GhostRecorder({
      seed: 1011,
      moduleType: 'SOLDERING',
      variant: 'CLASSIC',
      recordedAtDay: 3,
    });

    // Throttling MOVE pada interval < 50ms
    rec.record(100.4, 200.6, 0, 'MOVE');
    rec.record(105, 202, 20, 'MOVE'); // Diabaikan karena < 50ms
    rec.record(112, 205, 50, 'MOVE');
    rec.record(112, 205, 70, 'DOWN'); // Event diskret tetap disimpan
    rec.record(112, 205, 450, 'UP');

    const data = rec.finish({ accuracy: 96, durationMs: 450, flawless: true });
    expect(data.samples.length).toBe(4);

    const encoded = encodeGhost(data);
    expect(encoded.startsWith('MSG1:')).toBe(true);
    expect(encoded.length).toBeLessThanOrEqual(GHOST_BALANCE.maxGhostBytesPerRun);

    const decoded = decodeGhost(encoded);
    expect(decoded.ok).toBe(true);
    if (decoded.ok) {
      expect(decoded.data).toEqual(data);
    }

    // Kompatibilitas penuh kode hantu KKG1: versi lama
    const legacyDecoded = decodeGhost(`KKG1:${encoded.slice('MSG1:'.length)}`);
    expect(legacyDecoded.ok).toBe(true);
    if (legacyDecoded.ok) {
      expect(legacyDecoded.data).toEqual(data);
    }

    // Rekaman panjang ekstrem (~1000 titik gerak) dipangkas deterministik <= 4096 bytes
    const hugeRec = new GhostRecorder({
      seed: 2027,
      moduleType: 'RUST_SCRUB',
      variant: 'CLASSIC',
      recordedAtDay: 5,
    });
    for (let i = 0; i < 800; i += 1) {
      hugeRec.record(
        100 + ((i * 13) % 300),
        80 + ((i * 7) % 150),
        i * 50,
        i % 40 === 0 ? 'SNAP' : 'MOVE'
      );
    }
    const hugeData = hugeRec.finish({ accuracy: 91, durationMs: 40000, flawless: false });
    const hugeEncoded = encodeGhost(hugeData);
    expect(hugeEncoded.length).toBeLessThanOrEqual(GHOST_BALANCE.maxGhostBytesPerRun);
    const hugeDecoded = decodeGhost(hugeEncoded);
    expect(hugeDecoded.ok).toBe(true);
  });

  it('computes monotonic deltaAtTime, playback sampling, and BEST tie-breaker correctly', () => {
    const a: GhostReplayData = {
      version: 1,
      seed: 1011,
      moduleType: 'OSCILLOSCOPE',
      variant: 'CLASSIC',
      accuracy: 92,
      durationMs: 12000,
      flawless: false,
      recordedAtDay: 2,
      samples: [
        { dtMs: 0, x: 10, y: 10, event: 'MOVE' },
        { dtMs: 5000, x: 50, y: 60, event: 'DOWN' },
        { dtMs: 7000, x: 80, y: 90, event: 'SNAP' },
      ],
    };
    const bSameAccFaster: GhostReplayData = {
      ...a,
      durationMs: 9500,
    };
    const cHigherAcc: GhostReplayData = {
      ...a,
      accuracy: 96,
      durationMs: 14000,
    };

    expect(pickBetterGhostRun(bSameAccFaster, a).durationMs).toBe(9500);
    expect(pickBetterGhostRun(cHigherAcc, bSameAccFaster).accuracy).toBe(96);

    const d1 = deltaAtTime(2000, 0.5, 10000);
    const d2 = deltaAtTime(4000, 0.5, 10000);
    expect(d2.deltaMs).toBeGreaterThan(d1.deltaMs);
    expect(d1.isAhead).toBe(true);

    const s0 = sampleGhostAtTime(a, 100);
    const sMid = sampleGhostAtTime(a, 6000);
    expect(sMid.x).toBeGreaterThanOrEqual(s0.x);
    expect(sMid.finished).toBe(false);
    expect(sampleGhostAtTime(a, 15000).finished).toBe(true);
  });

  it('prunes LRU ghosts under 200/600KB without evicting BEST records and handles corrupt/quota storage cleanly', () => {
    const sampleData: GhostReplayData = {
      version: 1,
      seed: 1011,
      moduleType: 'SOLDERING',
      variant: 'CLASSIC',
      accuracy: 90,
      durationMs: 8000,
      flawless: false,
      recordedAtDay: 1,
      samples: [{ dtMs: 0, x: 20, y: 30, event: 'SNAP' }],
    };
    const encoded = encodeGhost(sampleData);

    // Isi 220 entri: 10 BEST + 210 LAST -> LRU memangkas LAST dan menyisakan semua BEST
    const entries: GhostVaultState['entries'] = {};
    for (let i = 0; i < 10; i += 1) {
      entries[`best_${i}::BEST`] = {
        key: `best_${i}::BEST`,
        mode: 'BEST',
        encoded,
        updatedAt: 100 + i,
      };
    }
    for (let i = 0; i < 210; i += 1) {
      entries[`last_${i}::LAST`] = {
        key: `last_${i}::LAST`,
        mode: 'LAST',
        encoded,
        updatedAt: 200 + i,
      };
    }

    const pruned = pruneGhostVault({ version: 1, entries });
    expect(Object.keys(pruned.entries).length).toBeLessThanOrEqual(GHOST_BALANCE.maxStoredGhosts);
    for (let i = 0; i < 10; i += 1) {
      expect(pruned.entries[`best_${i}::BEST`]).toBeDefined();
    }

    // Simulasikan localStorage rusak & quota penuh pada penyimpanan terpisah
    const fakeStore: Record<string, string> = {
      [GHOST_BALANCE.storageKey]: '{CORRUPT_JSON!!!',
    };
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => fakeStore[k] ?? null,
      setItem: () => {
        throw new Error('QuotaExceededError');
      },
      removeItem: (k: string) => {
        delete fakeStore[k];
      },
    });

    const loadedCorrupt = loadGhostVault();
    expect(loadedCorrupt.corrupted).toBe(true);
    expect(loadedCorrupt.vault.entries).toEqual({});

    const quotaRes = saveGhostRunToStorage({
      baseKey: buildGhostRecordKey('SOLDERING', 'CLASSIC', 1011),
      runData: sampleData,
    });
    expect(quotaRes.ok).toBe(false);
    expect(quotaRes.quotaExceeded).toBe(true);
  });

  it('rejects 1000+ fuzzed or corrupted ghost payloads and export/import artifacts without crashing', () => {
    const validKey = buildGhostRecordKey('FLOW_TILES', 'CLASSIC', 3049);
    const validRun: GhostReplayData = {
      version: 1,
      seed: 3049,
      moduleType: 'FLOW_TILES',
      variant: 'CLASSIC',
      accuracy: 98,
      durationMs: 7400,
      flawless: true,
      recordedAtDay: 4,
      samples: [
        { dtMs: 0, x: 50, y: 50, event: 'DOWN' },
        { dtMs: 250, x: 60, y: 70, event: 'SNAP' },
      ],
    };

    const mem: Record<string, string> = {};
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => mem[k] ?? null,
      setItem: (k: string, v: string) => {
        mem[k] = v;
      },
      removeItem: (k: string) => {
        delete mem[k];
      },
    });

    const saveOk = saveGhostRunToStorage({ baseKey: validKey, runData: validRun });
    expect(saveOk.ok).toBe(true);
    expect(loadGhostForPlayback(validKey, 'BEST')?.accuracy).toBe(98);

    const exported = exportGhostArtifactJson(validKey)!;
    const imported = importGhostArtifactJson(exported);
    expect(imported.ok).toBe(true);
    expect(imported.data).toEqual(validRun);

    const legacyExported = exported.replace('MIDNIGHT_SOLDER_GHOST_FILE', 'KORSLET_GHOST_FILE');
    const legacyImported = importGhostArtifactJson(legacyExported);
    expect(legacyImported.ok).toBe(true);
    expect(legacyImported.data).toEqual(validRun);

    // 1050 fuzz inputs
    const rng = createSeededRng(998877);
    const alphabet = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789:{}[],.-_!@#';
    for (let i = 0; i < 1050; i += 1) {
      const len = 1 + Math.floor(rng() * 120);
      let s = i % 3 === 0 ? 'KKG1:deadbeef:' : '';
      for (let j = 0; j < len; j += 1) {
        s += alphabet[Math.floor(rng() * alphabet.length)];
      }
      const resA = decodeGhost(s);
      expect(resA.ok).toBe(false);
      const resB = importGhostArtifactJson(s);
      expect(resB.ok).toBe(false);
    }
  });
});
