import { PHOTO_MODE_BALANCE, PHOTO_STORAGE_KEY } from '../data/balance';
import { PhotoMetadata } from '../types/game';

export interface PhotoStorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface SavePhotoBlobResult {
  ok: boolean;
  quotaFull: boolean;
  evictedIds: string[];
  usedBytes: number;
  error?: string;
}

interface StoredPhotoBlobMap {
  version: 1;
  order: string[]; // terlama -> terbaru untuk LRU
  blobs: Record<string, string>;
}

const MEMORY_FALLBACK_BLOBS = new Map<string, string>();

function getDefaultStorage(): PhotoStorageLike | null {
  try {
    if (typeof localStorage !== 'undefined') return localStorage;
  } catch {
    // ignore
  }
  return null;
}

function readBlobIndex(storage: PhotoStorageLike | null): StoredPhotoBlobMap {
  if (!storage) {
    return {
      version: 1,
      order: Array.from(MEMORY_FALLBACK_BLOBS.keys()),
      blobs: Object.fromEntries(MEMORY_FALLBACK_BLOBS.entries()),
    };
  }
  try {
    const raw = storage.getItem(PHOTO_STORAGE_KEY);
    if (!raw) return { version: 1, order: [], blobs: {} };
    const parsed = JSON.parse(raw) as Partial<StoredPhotoBlobMap>;
    if (!parsed || typeof parsed !== 'object' || typeof parsed.blobs !== 'object') {
      return { version: 1, order: [], blobs: {} };
    }
    const order = Array.isArray(parsed.order)
      ? parsed.order.filter((id): id is string => typeof id === 'string')
      : Object.keys(parsed.blobs);
    return {
      version: 1,
      order,
      blobs: { ...(parsed.blobs as Record<string, string>) },
    };
  } catch {
    return { version: 1, order: [], blobs: {} };
  }
}

function mirrorToIndexedDbBestEffort(photoId: string, dataUrl: string): void {
  try {
    if (typeof indexedDB === 'undefined') return;
    const req = indexedDB.open('MidnightSolderPhotos', 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('photos')) {
        db.createObjectStore('photos');
      }
    };
    req.onsuccess = () => {
      try {
        const db = req.result;
        const tx = db.transaction('photos', 'readwrite');
        tx.objectStore('photos').put(dataUrl, photoId);
        tx.oncomplete = () => db.close();
      } catch {
        // non-fatal mirror failure
      }
    };
  } catch {
    // non-fatal
  }
}

function deleteFromIndexedDbBestEffort(photoId: string): void {
  try {
    if (typeof indexedDB === 'undefined') return;
    const req = indexedDB.open('MidnightSolderPhotos', 1);
    req.onsuccess = () => {
      try {
        const db = req.result;
        if (!db.objectStoreNames.contains('photos')) {
          db.close();
          return;
        }
        const tx = db.transaction('photos', 'readwrite');
        tx.objectStore('photos').delete(photoId);
        tx.oncomplete = () => db.close();
      } catch {
        // ignore
      }
    };
  } catch {
    // ignore
  }
}

export function estimatePhotoStorageUsage(
  storage: PhotoStorageLike | null = getDefaultStorage()
): { count: number; bytes: number; maxBytes: number; ratio: number } {
  const index = readBlobIndex(storage);
  const serialized = JSON.stringify(index);
  const maxBytes = PHOTO_MODE_BALANCE.maxFallbackStorageBytes;
  return {
    count: Object.keys(index.blobs).length,
    bytes: serialized.length,
    maxBytes,
    ratio: Math.min(1, serialized.length / Math.max(1, maxBytes)),
  };
}

/**
 * Menyimpan citra foto (dataURL PNG) terpisah dari save utama.
 * Melindungi foto berpenanda `featuredInExhibition` saat melakukan LRU pruning
 * dan tidak pernah melempar error tak tertangkap bila kuota penyimpanan penuh.
 */
export function savePhotoBlob(params: {
  photoId: string;
  dataUrl: string;
  featuredIds?: ReadonlySet<string>;
  maxBytes?: number;
  storage?: PhotoStorageLike | null;
}): SavePhotoBlobResult {
  const storage = params.storage === undefined ? getDefaultStorage() : params.storage;
  const maxBytes = params.maxBytes ?? PHOTO_MODE_BALANCE.maxFallbackStorageBytes;
  const featured = params.featuredIds ?? new Set<string>();

  if (!params.dataUrl) {
    return {
      ok: false,
      quotaFull: false,
      evictedIds: [],
      usedBytes: 0,
      error: 'Data citra foto kosong.',
    };
  }

  const trimmedData =
    params.dataUrl.length > PHOTO_MODE_BALANCE.maxImageDataUrlChars * 2
      ? params.dataUrl.slice(0, PHOTO_MODE_BALANCE.maxImageDataUrlChars * 2)
      : params.dataUrl;

  if (!storage) {
    MEMORY_FALLBACK_BLOBS.set(params.photoId, trimmedData);
    return {
      ok: true,
      quotaFull: false,
      evictedIds: [],
      usedBytes: trimmedData.length,
    };
  }

  const index = readBlobIndex(storage);
  index.blobs[params.photoId] = trimmedData;
  index.order = index.order.filter((id) => id !== params.photoId);
  index.order.push(params.photoId);

  const evictedIds: string[] = [];

  const evictOldestUnfeatured = (): boolean => {
    const candidateIdx = index.order.findIndex(
      (id) => id !== params.photoId && !featured.has(id)
    );
    if (candidateIdx === -1) return false;
    const [victimId] = index.order.splice(candidateIdx, 1);
    delete index.blobs[victimId];
    evictedIds.push(victimId);
    deleteFromIndexedDbBestEffort(victimId);
    return true;
  };

  while (index.order.length > PHOTO_MODE_BALANCE.maxSavedPhotos) {
    if (!evictOldestUnfeatured()) break;
  }

  let serialized = JSON.stringify(index);
  while (serialized.length > maxBytes) {
    if (!evictOldestUnfeatured()) break;
    serialized = JSON.stringify(index);
  }

  if (serialized.length > maxBytes) {
    return {
      ok: false,
      quotaFull: true,
      evictedIds,
      usedBytes: serialized.length,
      error:
        'Album foto mencapai batas kuota penyimpanan. Hapus beberapa foto lama terlebih dahulu sebelum menyimpan baru.',
    };
  }

  // Coba tulis ke storage; bila browser melempar QuotaExceededError, pangkas foto non-pameran bertahap
  let attempts = 0;
  while (attempts < 25) {
    attempts += 1;
    try {
      storage.setItem(PHOTO_STORAGE_KEY, serialized);
      mirrorToIndexedDbBestEffort(params.photoId, trimmedData);
      return {
        ok: true,
        quotaFull: false,
        evictedIds,
        usedBytes: serialized.length,
      };
    } catch {
      const removed = evictOldestUnfeatured();
      if (!removed) {
        return {
          ok: false,
          quotaFull: true,
          evictedIds,
          usedBytes: serialized.length,
          error:
            'Kuota penyimpanan peramban penuh. Foto pameran tetap aman; silakan hapus beberapa foto lama atau ekspor sebagai PNG.',
        };
      }
      serialized = JSON.stringify(index);
    }
  }

  return {
    ok: false,
    quotaFull: true,
    evictedIds,
    usedBytes: serialized.length,
    error: 'Kuota penyimpanan foto penuh.',
  };
}

export function loadPhotoBlob(
  photoId: string,
  storage: PhotoStorageLike | null = getDefaultStorage()
): string | null {
  if (!storage) {
    return MEMORY_FALLBACK_BLOBS.get(photoId) ?? null;
  }
  const index = readBlobIndex(storage);
  return index.blobs[photoId] ?? null;
}

export function deletePhotoBlob(
  photoId: string,
  storage: PhotoStorageLike | null = getDefaultStorage()
): void {
  MEMORY_FALLBACK_BLOBS.delete(photoId);
  deleteFromIndexedDbBestEffort(photoId);
  if (!storage) return;
  const index = readBlobIndex(storage);
  if (!(photoId in index.blobs)) return;
  delete index.blobs[photoId];
  index.order = index.order.filter((id) => id !== photoId);
  try {
    storage.setItem(PHOTO_STORAGE_KEY, JSON.stringify(index));
  } catch {
    // ignore
  }
}

export function getFeaturedPhotoIdSet(album: readonly PhotoMetadata[]): Set<string> {
  return new Set(album.filter((p) => p.featuredInExhibition).map((p) => p.id));
}
