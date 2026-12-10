import { GHOST_BALANCE } from '../data/balance';
import { GhostReplayData } from '../types/game';
import { decodeGhost, encodeGhost, pickBetterGhostRun } from './GhostEngine';

export interface StoredGhostEntry {
  key: string;
  mode: 'BEST' | 'LAST';
  encoded: string;
  updatedAt: number;
}

export interface GhostVaultState {
  version: 1;
  entries: Record<string, StoredGhostEntry>;
}

function estimateVaultBytes(vault: GhostVaultState): number {
  return JSON.stringify(vault).length;
}

export function loadGhostVault(): {
  vault: GhostVaultState;
  corrupted: boolean;
} {
  if (typeof localStorage === 'undefined') {
    return { vault: { version: 1, entries: {} }, corrupted: false };
  }
  try {
    let raw = localStorage.getItem(GHOST_BALANCE.storageKey);
    let migratedFromLegacy = false;
    if (!raw) {
      const legacyRaw = localStorage.getItem(GHOST_BALANCE.legacyStorageKey);
      if (legacyRaw) {
        raw = legacyRaw;
        migratedFromLegacy = true;
      }
    }
    if (!raw) {
      return { vault: { version: 1, entries: {} }, corrupted: false };
    }
    const parsed = JSON.parse(raw) as Partial<GhostVaultState>;
    if (!parsed || typeof parsed !== 'object' || !parsed.entries || typeof parsed.entries !== 'object') {
      return { vault: { version: 1, entries: {} }, corrupted: true };
    }
    const cleanEntries: Record<string, StoredGhostEntry> = {};
    for (const [k, v] of Object.entries(parsed.entries)) {
      if (
        v &&
        typeof v.encoded === 'string' &&
        (v.mode === 'BEST' || v.mode === 'LAST') &&
        decodeGhost(v.encoded).ok
      ) {
        cleanEntries[k] = {
          key: k,
          mode: v.mode,
          encoded: v.encoded,
          updatedAt: Number.isFinite(v.updatedAt) ? v.updatedAt : Date.now(),
        };
      }
    }
    const cleanVault: GhostVaultState = { version: 1, entries: cleanEntries };
    if (migratedFromLegacy) {
      // Simpan salinan migrasi di kunci baru, pertahankan kunci lama 1 versi
      try {
        localStorage.setItem(GHOST_BALANCE.storageKey, JSON.stringify(cleanVault));
      } catch {
        // Abaikan bila kuota penuh saat menyalin
      }
    }
    return {
      vault: cleanVault,
      corrupted: false,
    };
  } catch {
    return { vault: { version: 1, entries: {} }, corrupted: true };
  }
}

export function pruneGhostVault(vault: GhostVaultState): GhostVaultState {
  const entries = { ...vault.entries };
  const getKeys = () => Object.keys(entries);

  const shouldPrune = () =>
    getKeys().length > GHOST_BALANCE.maxStoredGhosts ||
    estimateVaultBytes({ version: 1, entries }) > GHOST_BALANCE.maxTotalStorageBytes;

  if (!shouldPrune()) {
    return { version: 1, entries };
  }

  // Tahap 1: Pangkas LAST (LRU) terlebih dahulu tanpa pernah menghapus BEST
  const lastEntries = Object.entries(entries)
    .filter(([, v]) => v.mode === 'LAST')
    .sort((a, b) => a[1].updatedAt - b[1].updatedAt);

  for (const [k] of lastEntries) {
    if (!shouldPrune()) break;
    delete entries[k];
  }

  // Tahap 2: Bila masih penuh ekstrem (>200 atau >600KB), pangkas BEST tertua selain yang tercepat
  if (shouldPrune()) {
    const bestEntries = Object.entries(entries)
      .filter(([, v]) => v.mode === 'BEST')
      .sort((a, b) => a[1].updatedAt - b[1].updatedAt);
    for (const [k] of bestEntries) {
      if (!shouldPrune()) break;
      delete entries[k];
    }
  }

  return { version: 1, entries };
}

export function saveGhostRunToStorage(params: {
  baseKey: string;
  runData: GhostReplayData;
  nowMs?: number;
}): {
  ok: boolean;
  isNewBest: boolean;
  quotaExceeded?: boolean;
  error?: string;
} {
  const now = params.nowMs ?? Date.now();
  const loaded = loadGhostVault();
  const nextEntries = { ...loaded.vault.entries };

  const lastSlotKey = `${params.baseKey}::LAST`;
  const bestSlotKey = `${params.baseKey}::BEST`;

  nextEntries[lastSlotKey] = {
    key: lastSlotKey,
    mode: 'LAST',
    encoded: encodeGhost(params.runData),
    updatedAt: now,
  };

  const prevBestEntry = nextEntries[bestSlotKey];
  const prevBestDecoded = prevBestEntry ? decodeGhost(prevBestEntry.encoded) : null;
  const prevBest = prevBestDecoded?.ok ? prevBestDecoded.data : null;
  const chosenBest = pickBetterGhostRun(params.runData, prevBest);
  const isNewBest = !prevBest || chosenBest === params.runData;

  if (isNewBest) {
    nextEntries[bestSlotKey] = {
      key: bestSlotKey,
      mode: 'BEST',
      encoded: encodeGhost(chosenBest),
      updatedAt: now,
    };
  }

  const pruned = pruneGhostVault({ version: 1, entries: nextEntries });

  if (typeof localStorage === 'undefined') {
    return { ok: true, isNewBest };
  }

  try {
    localStorage.setItem(GHOST_BALANCE.storageKey, JSON.stringify(pruned));
    return { ok: true, isNewBest };
  } catch {
    return {
      ok: false,
      isNewBest,
      quotaExceeded: true,
      error: 'Penyimpanan hantu penuh di browser. Bersihkan rekaman lama atau ekspor sebagian.',
    };
  }
}

export function loadGhostForPlayback(
  baseKey: string,
  mode: 'BEST' | 'LAST'
): GhostReplayData | null {
  const loaded = loadGhostVault();
  const primary = loaded.vault.entries[`${baseKey}::${mode}`];
  const fallback = loaded.vault.entries[`${baseKey}::BEST`];
  const chosen = primary ?? fallback;
  if (!chosen) return null;
  const decoded = decodeGhost(chosen.encoded);
  return decoded.ok ? decoded.data : null;
}

export function clearGhostVault(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(GHOST_BALANCE.storageKey);
  } catch {
    // Abaikan error storage
  }
}

export function getGhostStorageStats(): {
  count: number;
  bytesUsed: number;
  corrupted: boolean;
} {
  const loaded = loadGhostVault();
  return {
    count: Object.keys(loaded.vault.entries).length,
    bytesUsed: estimateVaultBytes(loaded.vault),
    corrupted: loaded.corrupted,
  };
}

export function exportGhostArtifactJson(baseKey: string): string | null {
  const data = loadGhostForPlayback(baseKey, 'BEST');
  if (!data) return null;
  const encoded = encodeGhost(data);
  return JSON.stringify(
    {
      format: 'MIDNIGHT_SOLDER_GHOST_FILE',
      version: 1,
      payload: encoded,
    },
    null,
    2
  );
}

export function importGhostArtifactJson(rawJson: string): {
  ok: boolean;
  data?: GhostReplayData;
  error?: string;
} {
  if (!rawJson || typeof rawJson !== 'string' || rawJson.length > 16384) {
    return { ok: false, error: 'Berkas impor hantu tidak valid atau terlalu besar.' };
  }
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawJson);
  } catch {
    return { ok: false, error: 'Format JSON hantu rusak.' };
  }
  if (!parsed || typeof parsed !== 'object') {
    return { ok: false, error: 'Isi berkas hantu bukan objek JSON.' };
  }
  const obj = parsed as { format?: unknown; version?: unknown; payload?: unknown };
  const validFormat =
    obj.format === 'MIDNIGHT_SOLDER_GHOST_FILE' || obj.format === 'KORSLET_GHOST_FILE';
  if (!validFormat || obj.version !== 1 || typeof obj.payload !== 'string') {
    return { ok: false, error: 'Header atau versi berkas hantu tidak dikenali.' };
  }
  const decoded = decodeGhost(obj.payload);
  if (!decoded.ok) {
    return { ok: false, error: decoded.error };
  }
  return { ok: true, data: decoded.data };
}
