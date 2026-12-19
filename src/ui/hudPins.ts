import { UI_LAYOUT_BALANCE } from '../data/balance';

export type HudPinId =
  | 'BOOK'
  | 'PRACTICE'
  | 'SPEC'
  | 'MEMORIES'
  | 'DECOR'
  | 'AMBIENCE'
  | 'GANG_MAP'
  | 'TAPE_DECK'
  | 'CASES'
  | 'RIVAL'
  | 'PHOTO'
  | 'EXHIBITION'
  | 'ACHIEVEMENTS'
  | 'SETTINGS';

export interface HudPinMeta {
  id: HudPinId;
  label: string;
  shortLabel: string;
  minDay: number;
  altMinLevel?: number;
}

export const HUD_PIN_CATALOG: readonly HudPinMeta[] = [
  { id: 'BOOK', label: 'Buku Teknisi', shortLabel: 'Buku', minDay: 1 },
  { id: 'PRACTICE', label: 'Ruang Latihan', shortLabel: 'Latihan', minDay: 1 },
  { id: 'SPEC', label: 'Spesialisasi', shortLabel: 'Keahlian', minDay: 2, altMinLevel: 2 },
  { id: 'MEMORIES', label: 'Album Kenangan', shortLabel: 'Kenangan', minDay: 2 },
  { id: 'DECOR', label: 'Dekorasi & Tema', shortLabel: 'Dekor', minDay: 3 },
  { id: 'AMBIENCE', label: 'Suasana Toko', shortLabel: 'Suasana', minDay: 4 },
  { id: 'CASES', label: 'Berkas Gang', shortLabel: 'Berkas', minDay: 4 },
  { id: 'PHOTO', label: 'Mode Foto', shortLabel: 'Foto', minDay: 3 },
  { id: 'GANG_MAP', label: 'Peta Gang', shortLabel: 'Gang', minDay: 6 },
  { id: 'TAPE_DECK', label: 'Tape Deck', shortLabel: 'Kaset', minDay: 7 },
  { id: 'RIVAL', label: 'Lomba Jarot', shortLabel: 'Rival', minDay: 7 },
  { id: 'EXHIBITION', label: 'Pameran Gang', shortLabel: 'Pameran', minDay: 7 },
  { id: 'ACHIEVEMENTS', label: 'Lencana', shortLabel: 'Lencana', minDay: 1 },
  { id: 'SETTINGS', label: 'Pengaturan', shortLabel: 'Atur', minDay: 1 },
] as const;

export const HUD_PIN_BY_ID: Record<HudPinId, HudPinMeta> = Object.fromEntries(
  HUD_PIN_CATALOG.map((p) => [p.id, p])
) as Record<HudPinId, HudPinMeta>;

export const DEFAULT_HUD_PINS: readonly HudPinId[] = [
  'BOOK',
  'PRACTICE',
  'SPEC',
  'AMBIENCE',
  'GANG_MAP',
  'SETTINGS',
];

const VALID_PIN_IDS = new Set<string>(HUD_PIN_CATALOG.map((p) => p.id));

/** Menormalkan daftar pin HUD tersimpan (maks 6 unik valid, fallback aman) */
export function resolveHudPins(rawPins?: readonly string[]): HudPinId[] {
  if (!Array.isArray(rawPins) || rawPins.length === 0) {
    return [...DEFAULT_HUD_PINS].slice(0, UI_LAYOUT_BALANCE.maxHudPins);
  }
  const unique: HudPinId[] = [];
  for (const raw of rawPins) {
    if (VALID_PIN_IDS.has(raw) && !unique.includes(raw as HudPinId)) {
      unique.push(raw as HudPinId);
      if (unique.length >= UI_LAYOUT_BALANCE.maxHudPins) break;
    }
  }
  return unique.length > 0 ? unique : [...DEFAULT_HUD_PINS].slice(0, UI_LAYOUT_BALANCE.maxHudPins);
}

/** Menambah atau melepas 1 pin HUD dengan batas keras maks 6 pin aktif */
export function toggleHudPin(currentPins: readonly string[], targetId: HudPinId): HudPinId[] {
  const resolved = resolveHudPins(currentPins);
  if (resolved.includes(targetId)) {
    // Sisakan minimal 1 pin agar zona tengah tidak kosong permanen
    if (resolved.length <= 1) return resolved;
    return resolved.filter((id) => id !== targetId);
  }
  if (resolved.length >= UI_LAYOUT_BALANCE.maxHudPins) {
    return [...resolved.slice(1), targetId];
  }
  return [...resolved, targetId];
}
