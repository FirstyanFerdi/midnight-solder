import { LAYOUT_BALANCE } from '../data/balance';
import {
  FURNITURE_BY_ID,
  FURNITURE_CATALOG,
  LEGACY_DECOR_TO_FURNITURE_ID,
  LEGACY_UPGRADE_TO_FURNITURE_ID,
} from '../data/furniture';
import { SYNERGY_RULES } from '../data/synergies';
import {
  DecorSlot,
  DecorSlotsState,
  ExamTierId,
  FurnitureCategory,
  FurnitureSpec,
  PlacedFurnitureItem,
  ShopThemeId,
  WorkshopLayoutState,
  WorkshopRoomId,
} from '../types/game';
import { clamp } from '../utils/math';

export interface GridPoint {
  x: number;
  y: number;
}

export interface RoomGeometrySpec {
  id: WorkshopRoomId;
  name: string;
  description: string;
  width: number;
  height: number;
  doorAccess: GridPoint;
  requiredReachable: GridPoint[];
  blockedCells: GridPoint[];
  featureAnchors: Partial<Record<'COUNTER' | 'WORKBENCH' | 'WINDOW' | 'DOOR', GridPoint[]>>;
  unlockHint: string;
}

export const WORKSHOP_ROOMS: Record<WorkshopRoomId, RoomGeometrySpec> = {
  RUANG_DEPAN: {
    id: 'RUANG_DEPAN',
    name: 'Ruang Depan (Konter & Meja Utama)',
    description: 'Area transaksi pelanggan dan meja solder utama bengkel (10×6 petak).',
    width: LAYOUT_BALANCE.roomDimensions.RUANG_DEPAN.width,
    height: LAYOUT_BALANCE.roomDimensions.RUANG_DEPAN.height,
    doorAccess: { x: 0, y: 5 },
    requiredReachable: [
      { x: 0, y: 5 },
      { x: 4, y: 2 },
      { x: 8, y: 1 },
    ],
    blockedCells: [
      { x: 4, y: 1 }, // Konter tetap kiri
      { x: 5, y: 1 }, // Konter tetap kanan
      { x: 8, y: 0 }, // Meja kerja tetap kiri
      { x: 9, y: 0 }, // Meja kerja tetap kanan
      { x: 3, y: 3 }, // Tiang kayu penyangga tengah
    ],
    featureAnchors: {
      DOOR: [{ x: 0, y: 5 }],
      COUNTER: [
        { x: 4, y: 1 },
        { x: 5, y: 1 },
      ],
      WORKBENCH: [
        { x: 8, y: 0 },
        { x: 9, y: 0 },
      ],
      WINDOW: [
        { x: 1, y: 0 },
        { x: 2, y: 0 },
        { x: 3, y: 0 },
      ],
    },
    unlockHint: 'Terbuka sejak hari pertama.',
  },
  RUANG_BELAKANG: {
    id: 'RUANG_BELAKANG',
    name: 'Ruang Kerja Belakang',
    description: 'Ruang tenang untuk kalibrasi lanjutan dan rak komponen cadangan (8×5 petak).',
    width: LAYOUT_BALANCE.roomDimensions.RUANG_BELAKANG.width,
    height: LAYOUT_BALANCE.roomDimensions.RUANG_BELAKANG.height,
    doorAccess: { x: 0, y: 2 },
    requiredReachable: [{ x: 0, y: 2 }],
    blockedCells: [{ x: 4, y: 2 }],
    featureAnchors: {
      DOOR: [{ x: 0, y: 2 }],
      WORKBENCH: [{ x: 7, y: 2 }],
    },
    unlockHint: `Terbuka di Level Bengkel ${LAYOUT_BALANCE.unlockConditions.backRoomMinLevel} atau 1 Bintang Bengkel.`,
  },
  GUDANG: {
    id: 'GUDANG',
    name: 'Gudang Rongsokan & Suku Cadang',
    description: 'Zona penyimpanan barang donor, kabel panjang, dan stok berat (6×4 petak).',
    width: LAYOUT_BALANCE.roomDimensions.GUDANG.width,
    height: LAYOUT_BALANCE.roomDimensions.GUDANG.height,
    doorAccess: { x: 0, y: 1 },
    requiredReachable: [{ x: 0, y: 1 }],
    blockedCells: [],
    featureAnchors: {
      DOOR: [{ x: 0, y: 1 }],
    },
    unlockHint: `Terbuka lewat ${LAYOUT_BALANCE.unlockConditions.gudangMinStars} Bintang Bengkel atau Level ${LAYOUT_BALANCE.unlockConditions.gudangAltLevel}.`,
  },
  LOTENG: {
    id: 'LOTENG',
    name: 'Loteng Istirahat & Arsip',
    description: 'Sudut loteng hangat menghadap atap hujan untuk koleksi santai dan arsip tua (6×4 petak).',
    width: LAYOUT_BALANCE.roomDimensions.LOTENG.width,
    height: LAYOUT_BALANCE.roomDimensions.LOTENG.height,
    doorAccess: { x: 0, y: 3 },
    requiredReachable: [{ x: 0, y: 3 }],
    blockedCells: [],
    featureAnchors: {
      DOOR: [{ x: 0, y: 3 }],
      WINDOW: [
        { x: 2, y: 0 },
        { x: 3, y: 0 },
      ],
    },
    unlockHint: `Terbuka setelah menyelesaikan ${LAYOUT_BALANCE.unlockConditions.lotengMinHeirlooms} Pusaka atau Kehangatan Gang >= ${LAYOUT_BALANCE.unlockConditions.lotengAltGangWarmth}.`,
  },
};

export const WORKSHOP_ROOM_ORDER: readonly WorkshopRoomId[] = [
  'RUANG_DEPAN',
  'RUANG_BELAKANG',
  'GUDANG',
  'LOTENG',
];

function pointKey(x: number, y: number): string {
  return `${x},${y}`;
}

export function getUnlockedWorkshopRooms(params: {
  level: number;
  starsWorkshop: number;
  completedHeirloomsCount: number;
  gangWarmthTotal: number;
}): WorkshopRoomId[] {
  const unlocked: WorkshopRoomId[] = ['RUANG_DEPAN'];
  if (
    params.level >= LAYOUT_BALANCE.unlockConditions.backRoomMinLevel ||
    params.starsWorkshop >= 1
  ) {
    unlocked.push('RUANG_BELAKANG');
  }
  if (
    params.starsWorkshop >= LAYOUT_BALANCE.unlockConditions.gudangMinStars ||
    params.level >= LAYOUT_BALANCE.unlockConditions.gudangAltLevel
  ) {
    unlocked.push('GUDANG');
  }
  if (
    params.completedHeirloomsCount >= LAYOUT_BALANCE.unlockConditions.lotengMinHeirlooms ||
    params.gangWarmthTotal >= LAYOUT_BALANCE.unlockConditions.lotengAltGangWarmth
  ) {
    unlocked.push('LOTENG');
  }
  return unlocked;
}

export function getFurnitureFootprint(
  spec: FurnitureSpec,
  rotation: 0 | 90
): { w: number; h: number } {
  return rotation === 90
    ? { w: spec.height, h: spec.width }
    : { w: spec.width, h: spec.height };
}

export function getOccupiedCells(item: PlacedFurnitureItem): GridPoint[] {
  const spec = FURNITURE_BY_ID[item.furnitureId];
  if (!spec) return [];
  const { w, h } = getFurnitureFootprint(spec, item.rotation);
  const cells: GridPoint[] = [];
  for (let dy = 0; dy < h; dy += 1) {
    for (let dx = 0; dx < w; dx += 1) {
      cells.push({ x: item.x + dx, y: item.y + dy });
    }
  }
  return cells;
}

export function isRoomConnectivityValid(
  roomId: WorkshopRoomId,
  placementsInRoom: readonly PlacedFurnitureItem[]
): boolean {
  const room = WORKSHOP_ROOMS[roomId];
  if (!room) return false;

  const blocked = new Set<string>(room.blockedCells.map((p) => pointKey(p.x, p.y)));
  for (const item of placementsInRoom) {
    for (const c of getOccupiedCells(item)) {
      blocked.add(pointKey(c.x, c.y));
    }
  }

  for (const req of room.requiredReachable) {
    if (blocked.has(pointKey(req.x, req.y))) return false;
  }

  const start = room.doorAccess;
  if (blocked.has(pointKey(start.x, start.y))) return false;

  const visited = new Set<string>([pointKey(start.x, start.y)]);
  const queue: GridPoint[] = [start];

  while (queue.length > 0) {
    const cur = queue.shift()!;
    const dirs = [
      { x: cur.x + 1, y: cur.y },
      { x: cur.x - 1, y: cur.y },
      { x: cur.x, y: cur.y + 1 },
      { x: cur.x, y: cur.y - 1 },
    ];
    for (const nxt of dirs) {
      if (nxt.x < 0 || nxt.y < 0 || nxt.x >= room.width || nxt.y >= room.height) continue;
      const key = pointKey(nxt.x, nxt.y);
      if (visited.has(key) || blocked.has(key)) continue;
      visited.add(key);
      queue.push(nxt);
    }
  }

  for (const target of room.requiredReachable) {
    if (!visited.has(pointKey(target.x, target.y))) {
      return false;
    }
  }

  return visited.size >= Math.max(4, room.requiredReachable.length);
}

export interface PlacementValidationResult {
  ok: boolean;
  reason?: string;
}

export function canPlaceFurniture(params: {
  candidate: PlacedFurnitureItem;
  existingPlacements: readonly PlacedFurnitureItem[];
  unlockedRooms: readonly WorkshopRoomId[];
  ignoreUid?: string;
}): PlacementValidationResult {
  const { candidate, existingPlacements, unlockedRooms, ignoreUid } = params;
  const spec = FURNITURE_BY_ID[candidate.furnitureId];
  if (!spec) {
    return { ok: false, reason: 'Furnitur tidak terdaftar di katalog.' };
  }
  if (!unlockedRooms.includes(candidate.roomId)) {
    return { ok: false, reason: `Ruang "${WORKSHOP_ROOMS[candidate.roomId]?.name ?? candidate.roomId}" belum terbuka.` };
  }
  if (spec.allowedRooms && spec.allowedRooms.length > 0 && !spec.allowedRooms.includes(candidate.roomId)) {
    return {
      ok: false,
      reason: `"${spec.name}" hanya cocok ditempatkan di ${spec.allowedRooms.map((r) => WORKSHOP_ROOMS[r].name).join(' atau ')}.`,
    };
  }

  const others = existingPlacements.filter((p) => p.uid !== ignoreUid);
  const sameCategoryCount = others.filter(
    (p) => FURNITURE_BY_ID[p.furnitureId]?.category === spec.category
  ).length;
  const categoryCap = LAYOUT_BALANCE.categoryCaps[spec.category];
  if (sameCategoryCount >= categoryCap) {
    return {
      ok: false,
      reason: `Batas kategori ${spec.category} terpasang (${categoryCap}) sudah penuh — simpan salah satu dulu.`,
    };
  }

  const room = WORKSHOP_ROOMS[candidate.roomId];
  const cells = getOccupiedCells(candidate);
  if (cells.length === 0) {
    return { ok: false, reason: 'Ukuran furnitur tidak valid.' };
  }

  const roomBlocked = new Set<string>(room.blockedCells.map((p) => pointKey(p.x, p.y)));
  const protectedAccess = new Set<string>(room.requiredReachable.map((p) => pointKey(p.x, p.y)));
  const otherInRoom = others.filter((p) => p.roomId === candidate.roomId);
  const occupiedByOthers = new Set<string>();
  for (const p of otherInRoom) {
    for (const c of getOccupiedCells(p)) {
      occupiedByOthers.add(pointKey(c.x, c.y));
    }
  }

  for (const c of cells) {
    if (c.x < 0 || c.y < 0 || c.x >= room.width || c.y >= room.height) {
      return { ok: false, reason: 'Posisi keluar dari batas ruangan.' };
    }
    const key = pointKey(c.x, c.y);
    if (roomBlocked.has(key)) {
      return { ok: false, reason: 'Bertabrakan dengan konter, meja kerja utama, atau tiang ruangan.' };
    }
    if (protectedAccess.has(key)) {
      return { ok: false, reason: 'Menghalangi area akses pintu, konter, atau meja kerja.' };
    }
    if (occupiedByOthers.has(key)) {
      return { ok: false, reason: 'Bertumpuk dengan furnitur lain.' };
    }
  }

  const nextRoomPlacements = [...otherInRoom, candidate];
  if (!isRoomConnectivityValid(candidate.roomId, nextRoomPlacements)) {
    return {
      ok: false,
      reason: 'Jalur jalan dari pintu menuju konter atau meja kerja terputus! Sisakan lorong minimal 1 petak.',
    };
  }

  return { ok: true };
}

export function placeFurnitureInLayout(params: {
  layout: WorkshopLayoutState;
  item: PlacedFurnitureItem;
  unlockedRooms: readonly WorkshopRoomId[];
}): { ok: boolean; reason?: string; nextLayout: WorkshopLayoutState } {
  const check = canPlaceFurniture({
    candidate: params.item,
    existingPlacements: params.layout.placements,
    unlockedRooms: params.unlockedRooms,
    ignoreUid: params.item.uid,
  });
  if (!check.ok) {
    return { ok: false, reason: check.reason, nextLayout: params.layout };
  }

  const prevSnapshot = params.layout.placements.map((p) => ({ ...p }));
  const nextPlacements = [
    ...params.layout.placements.filter((p) => p.uid !== params.item.uid),
    { ...params.item },
  ];
  const nextPast = [...params.layout.historyPast, prevSnapshot].slice(-LAYOUT_BALANCE.maxHistorySteps);
  const syn = evaluateLayoutSynergies(nextPlacements);
  const seenSynergies = Array.from(
    new Set([...params.layout.activeSynergyIdsSeen, ...syn.activeSynergies.map((s) => s.ruleId)])
  );

  return {
    ok: true,
    nextLayout: {
      ...params.layout,
      placements: nextPlacements,
      historyPast: nextPast,
      historyFuture: [],
      activeSynergyIdsSeen: seenSynergies,
    },
  };
}

export function removeFurnitureFromLayout(
  layout: WorkshopLayoutState,
  uid: string
): WorkshopLayoutState {
  const target = layout.placements.find((p) => p.uid === uid);
  if (!target) return layout;
  const prevSnapshot = layout.placements.map((p) => ({ ...p }));
  return {
    ...layout,
    placements: layout.placements.filter((p) => p.uid !== uid),
    historyPast: [...layout.historyPast, prevSnapshot].slice(-LAYOUT_BALANCE.maxHistorySteps),
    historyFuture: [],
  };
}

export function rotateFurnitureInLayout(params: {
  layout: WorkshopLayoutState;
  uid: string;
  unlockedRooms: readonly WorkshopRoomId[];
}): { ok: boolean; reason?: string; nextLayout: WorkshopLayoutState } {
  const current = params.layout.placements.find((p) => p.uid === params.uid);
  if (!current) return { ok: false, reason: 'Furnitur tidak ditemukan di denah.', nextLayout: params.layout };
  const rotated: PlacedFurnitureItem = {
    ...current,
    rotation: current.rotation === 0 ? 90 : 0,
  };
  return placeFurnitureInLayout({
    layout: params.layout,
    item: rotated,
    unlockedRooms: params.unlockedRooms,
  });
}

export function undoLayoutEdit(layout: WorkshopLayoutState): WorkshopLayoutState {
  if (layout.historyPast.length === 0) return layout;
  const previous = layout.historyPast[layout.historyPast.length - 1];
  const currentSnap = layout.placements.map((p) => ({ ...p }));
  return {
    ...layout,
    placements: previous.map((p) => ({ ...p })),
    historyPast: layout.historyPast.slice(0, -1),
    historyFuture: [currentSnap, ...layout.historyFuture].slice(0, LAYOUT_BALANCE.maxHistorySteps),
  };
}

export function redoLayoutEdit(layout: WorkshopLayoutState): WorkshopLayoutState {
  if (layout.historyFuture.length === 0) return layout;
  const next = layout.historyFuture[0];
  const currentSnap = layout.placements.map((p) => ({ ...p }));
  return {
    ...layout,
    placements: next.map((p) => ({ ...p })),
    historyPast: [...layout.historyPast, currentSnap].slice(-LAYOUT_BALANCE.maxHistorySteps),
    historyFuture: layout.historyFuture.slice(1),
  };
}

function minManhattanCells(a: readonly GridPoint[], b: readonly GridPoint[]): number {
  let best = Number.POSITIVE_INFINITY;
  for (const ca of a) {
    for (const cb of b) {
      const dist = Math.abs(ca.x - cb.x) + Math.abs(ca.y - cb.y);
      if (dist < best) best = dist;
    }
  }
  return best;
}

export interface EvaluatedLayoutResult {
  activeSynergies: Array<{
    ruleId: string;
    name: string;
    description: string;
    effectLabel: string;
    itemIds: string[];
  }>;
  ambienceBonus: number;
  focusBonus: number;
  patienceBonus: number;
  focusRecoveryBonus: number;
  partSpeedBonus: number;
  rainPatienceBonus: number;
  bautCheerBonus: number;
  storyChanceBonus: number;
  compositeLayoutScore: number;
  explanationLines: string[];
  suggestionLine: string;
}

export function evaluateLayoutSynergies(
  placements: readonly PlacedFurnitureItem[],
  activeShopTheme?: ShopThemeId
): EvaluatedLayoutResult {
  const activeSynergies: EvaluatedLayoutResult['activeSynergies'] = [];
  let rawAmbienceFromItems = 0;
  let rawFocusFromItems = 0;
  let rawPatienceFromItems = 0;
  let themeMatches = 0;

  const placedWithSpec = placements
    .map((p) => ({
      item: p,
      spec: FURNITURE_BY_ID[p.furnitureId],
      cells: getOccupiedCells(p),
    }))
    .filter((x): x is { item: PlacedFurnitureItem; spec: FurnitureSpec; cells: GridPoint[] } =>
      Boolean(x.spec)
    );

  for (const entry of placedWithSpec) {
    rawAmbienceFromItems += entry.spec.ambienceBonus;
    rawFocusFromItems += entry.spec.focusBonus ?? 0;
    rawPatienceFromItems += entry.spec.patienceBonus ?? 0;
    if (activeShopTheme && entry.spec.themeTag === activeShopTheme) {
      themeMatches += 1;
    }
  }

  let rawSynAmbience = 0;
  let rawFocusRecovery = 0;
  let rawPartSpeed = 0;
  let rawRainPatience = 0;
  let rawBautCheer = 0;
  let rawStoryChance = 0;

  for (const rule of SYNERGY_RULES) {
    let matchedItemIds: string[] | null = null;

    if (rule.nearFixedFeature) {
      for (const p of placedWithSpec) {
        if (p.spec.category !== rule.categoryA) continue;
        const room = WORKSHOP_ROOMS[p.item.roomId];
        const anchors = room.featureAnchors[rule.nearFixedFeature];
        if (!anchors || anchors.length === 0) continue;
        const dist = minManhattanCells(p.cells, anchors);
        if (dist <= rule.maxDistance) {
          matchedItemIds = [p.item.furnitureId];
          break;
        }
      }
    } else {
      outer: for (let i = 0; i < placedWithSpec.length; i += 1) {
        const a = placedWithSpec[i];
        if (a.spec.category !== rule.categoryA) continue;
        for (let j = 0; j < placedWithSpec.length; j += 1) {
          if (i === j) continue;
          const b = placedWithSpec[j];
          if (b.item.roomId !== a.item.roomId || b.spec.category !== rule.categoryB) continue;
          if (minManhattanCells(a.cells, b.cells) <= rule.maxDistance) {
            matchedItemIds = [a.item.furnitureId, b.item.furnitureId];
            break outer;
          }
        }
      }
    }

    if (matchedItemIds) {
      activeSynergies.push({
        ruleId: rule.id,
        name: rule.name,
        description: rule.description,
        effectLabel: rule.effectLabel,
        itemIds: matchedItemIds,
      });
      switch (rule.effectType) {
        case 'AMBIENCE':
          rawSynAmbience += rule.bonusValue;
          break;
        case 'FOCUS_RECOVERY':
          rawFocusRecovery += rule.bonusValue;
          break;
        case 'PART_SPEED':
          rawPartSpeed += rule.bonusValue;
          break;
        case 'RAIN_PATIENCE':
          rawRainPatience += rule.bonusValue;
          break;
        case 'BAUT_CHEER':
          rawBautCheer += rule.bonusValue;
          break;
        case 'STORY_CHANCE':
          rawStoryChance += rule.bonusValue;
          break;
      }
    }
  }

  const ambienceBonus = clamp(
    Math.min(10, Math.round(rawAmbienceFromItems * 0.45)) +
      Math.min(LAYOUT_BALANCE.synergyCaps.ambience, rawSynAmbience) +
      Math.min(4, themeMatches),
    0,
    LAYOUT_BALANCE.synergyCaps.ambience + 6
  );
  const focusRecoveryBonus = Math.min(LAYOUT_BALANCE.synergyCaps.focusRecovery, Math.round(rawFocusRecovery * 100) / 100);
  const partSpeedBonus = Math.min(LAYOUT_BALANCE.synergyCaps.partSpeed, Math.round(rawPartSpeed * 100) / 100);
  const rainPatienceBonus = Math.min(LAYOUT_BALANCE.synergyCaps.rainPatience, Math.round(rawRainPatience * 100) / 100);
  const bautCheerBonus = Math.min(LAYOUT_BALANCE.synergyCaps.bautCheer, rawBautCheer);
  const storyChanceBonus = Math.min(LAYOUT_BALANCE.synergyCaps.storyChance, Math.round(rawStoryChance * 100) / 100);

  const focusBonus = clamp(rawFocusFromItems, 0, 10);
  const patienceBonus = Math.round(clamp(rawPatienceFromItems, 0, 0.12) * 1000) / 1000;

  const compositeLayoutScore = Math.round(
    clamp(
      ambienceBonus * 2.2 +
        activeSynergies.length * 6.5 +
        focusRecoveryBonus * 45 +
        partSpeedBonus * 45 +
        rainPatienceBonus * 50,
      0,
      100
    )
  );

  const explanationLines: string[] = [];
  if (placements.length === 0) {
    explanationLines.push('Denah bengkel masih kosong — taruh furnitur dari gudang untuk memicu bonus ruangan.');
  } else {
    explanationLines.push(
      `${placements.length} furnitur terpasang menyumbang +${ambienceBonus} Suasana Toko & ${activeSynergies.length} sinergi aktif.`
    );
    for (const syn of activeSynergies.slice(0, 4)) {
      explanationLines.push(`• ${syn.name}: ${syn.effectLabel}`);
    }
  }

  const missingRule = SYNERGY_RULES.find(
    (r) => !activeSynergies.some((a) => a.ruleId === r.id)
  );
  const suggestionLine = missingRule
    ? `Saran: ${missingRule.description}`
    : 'Tata ruangmu sudah memicu ragam sinergi seimbang di seluruh kategori!';

  return {
    activeSynergies,
    ambienceBonus,
    focusBonus,
    patienceBonus,
    focusRecoveryBonus,
    partSpeedBonus,
    rainPatienceBonus,
    bautCheerBonus,
    storyChanceBonus,
    compositeLayoutScore,
    explanationLines,
    suggestionLine,
  };
}

/**
 * Algoritme Susun Otomatis deterministik & selalu sah (menjaga konektivitas BFS dan batas kategori).
 */
export function autoArrangeLayout(
  ownedFurnitureIds: readonly string[],
  unlockedRooms: readonly WorkshopRoomId[]
): PlacedFurnitureItem[] {
  const uniqueOwned = Array.from(new Set(ownedFurnitureIds)).filter((id) =>
    Boolean(FURNITURE_BY_ID[id])
  );
  // Utamakan item berukuran lebih besar / fungsional terlebih dahulu agar tidak terblokir
  uniqueOwned.sort((aId, bId) => {
    const a = FURNITURE_BY_ID[aId];
    const b = FURNITURE_BY_ID[bId];
    const areaDiff = b.width * b.height - a.width * a.height;
    if (areaDiff !== 0) return areaDiff;
    return b.ambienceBonus - a.ambienceBonus || aId.localeCompare(bId);
  });

  const placements: PlacedFurnitureItem[] = [];
  let seq = 1;

  for (const furnId of uniqueOwned) {
    const spec = FURNITURE_BY_ID[furnId];
    const candidateRooms = unlockedRooms.filter(
      (r) => !spec.allowedRooms || spec.allowedRooms.includes(r)
    );
    if (candidateRooms.length === 0) continue;

    let bestCandidate: PlacedFurnitureItem | null = null;
    let bestScore = -1;

    for (const roomId of candidateRooms) {
      const room = WORKSHOP_ROOMS[roomId];
      const rotations: (0 | 90)[] = spec.width === spec.height ? [0] : [0, 90];
      for (const rotation of rotations) {
        for (let y = 0; y < room.height; y += 1) {
          for (let x = 0; x < room.width; x += 1) {
            const candidate: PlacedFurnitureItem = {
              uid: `auto_${seq}_${furnId}`,
              furnitureId: furnId,
              roomId,
              x,
              y,
              rotation,
            };
            const check = canPlaceFurniture({
              candidate,
              existingPlacements: placements,
              unlockedRooms,
            });
            if (!check.ok) continue;
            const score = evaluateLayoutSynergies([...placements, candidate]).compositeLayoutScore;
            if (score > bestScore) {
              bestScore = score;
              bestCandidate = candidate;
            }
          }
        }
      }
    }

    if (bestCandidate) {
      placements.push(bestCandidate);
      seq += 1;
    }
  }

  return placements;
}

export interface LayoutPresetSpec {
  id: string;
  name: string;
  description: string;
  preferredTheme: ShopThemeId;
  template: Array<{
    furnitureId: string;
    roomId: WorkshopRoomId;
    x: number;
    y: number;
    rotation: 0 | 90;
  }>;
}

export const LAYOUT_PRESETS: readonly LayoutPresetSpec[] = [
  {
    id: 'preset_standar_hangat',
    name: '1. Bengkel Rapi Standar',
    description: 'Jalur lebar menuju meja solder dengan hiasan di konter dan sudut jendela.',
    preferredTheme: 'AMBER_KLASIK',
    template: [
      { furnitureId: 'furn_poster_hujan', roomId: 'RUANG_DEPAN', x: 6, y: 0, rotation: 0 },
      { furnitureId: 'furn_monstera_jendela', roomId: 'RUANG_DEPAN', x: 1, y: 1, rotation: 0 },
      { furnitureId: 'furn_keset_ramah', roomId: 'RUANG_DEPAN', x: 1, y: 5, rotation: 0 },
      { furnitureId: 'furn_meja_aux_solder', roomId: 'RUANG_DEPAN', x: 6, y: 2, rotation: 0 },
      { furnitureId: 'furn_rak_komponen_cepat', roomId: 'RUANG_DEPAN', x: 6, y: 1, rotation: 0 },
      { furnitureId: 'furn_bantal_baut', roomId: 'RUANG_DEPAN', x: 3, y: 1, rotation: 0 },
    ],
  },
  {
    id: 'preset_kafe_solder',
    name: '2. Kafe Solder Tengah Malam',
    description: 'Menyandingkan sudut seduh kopi di dekat meja kerja serta bangku tamu hangat.',
    preferredTheme: 'KAYU_HANGAT',
    template: [
      { furnitureId: 'furn_mesin_kopi', roomId: 'RUANG_DEPAN', x: 7, y: 1, rotation: 0 },
      { furnitureId: 'furn_meja_racik_kopi', roomId: 'RUANG_DEPAN', x: 5, y: 3, rotation: 0 },
      { furnitureId: 'furn_sofa_tamu_kulit', roomId: 'RUANG_DEPAN', x: 1, y: 1, rotation: 0 },
      { furnitureId: 'furn_teko_tanah', roomId: 'RUANG_DEPAN', x: 6, y: 2, rotation: 0 },
      { furnitureId: 'furn_kasur_baut', roomId: 'RUANG_DEPAN', x: 4, y: 3, rotation: 0 },
    ],
  },
  {
    id: 'preset_galeri_pajang',
    name: '3. Galeri Pusaka & Pameran',
    description: 'Menempatkan Etalase dan Pajangan bercahaya di jalur sambut pintu depan.',
    preferredTheme: 'PANGGUNG_LOFI',
    template: [
      { furnitureId: 'furn_etalase_pusaka', roomId: 'RUANG_DEPAN', x: 0, y: 3, rotation: 0 },
      { furnitureId: 'furn_papan_pameran_modular', roomId: 'RUANG_DEPAN', x: 1, y: 4, rotation: 0 },
      { furnitureId: 'furn_lampion_gang', roomId: 'RUANG_DEPAN', x: 2, y: 2, rotation: 0 },
      { furnitureId: 'furn_tape_deck_meja', roomId: 'RUANG_DEPAN', x: 6, y: 1, rotation: 0 },
      { furnitureId: 'furn_ragum_presisi', roomId: 'RUANG_DEPAN', x: 7, y: 2, rotation: 0 },
    ],
  },
  {
    id: 'preset_sudut_hijau',
    name: '4. Kebun Kecil Si Baut',
    description: 'Deretan tanaman hijau di jendela dan bantalan empuk Baut di dekat konter.',
    preferredTheme: 'KEBUN_KECIL',
    template: [
      { furnitureId: 'furn_monstera_jendela', roomId: 'RUANG_DEPAN', x: 1, y: 1, rotation: 0 },
      { furnitureId: 'furn_kaktus_kaleng', roomId: 'RUANG_DEPAN', x: 2, y: 1, rotation: 0 },
      { furnitureId: 'furn_palem_sudut', roomId: 'RUANG_DEPAN', x: 1, y: 4, rotation: 0 },
      { furnitureId: 'furn_bantal_baut', roomId: 'RUANG_DEPAN', x: 3, y: 2, rotation: 0 },
      { furnitureId: 'furn_dispenser_air', roomId: 'RUANG_DEPAN', x: 4, y: 3, rotation: 0 },
    ],
  },
  {
    id: 'preset_lab_kilat',
    name: '5. Laboratorium Presisi Cepat',
    description: 'Memadatkan rak komponen dan meja bantu solder di sisi kanan ruang kerja.',
    preferredTheme: 'LAB_RETRO',
    template: [
      { furnitureId: 'furn_rak_komponen_cepat', roomId: 'RUANG_DEPAN', x: 6, y: 1, rotation: 0 },
      { furnitureId: 'furn_meja_aux_solder', roomId: 'RUANG_DEPAN', x: 6, y: 2, rotation: 0 },
      { furnitureId: 'furn_ragum_presisi', roomId: 'RUANG_DEPAN', x: 7, y: 3, rotation: 0 },
      { furnitureId: 'furn_kap_enamel', roomId: 'RUANG_DEPAN', x: 5, y: 2, rotation: 0 },
      { furnitureId: 'furn_buku_skema', roomId: 'RUANG_DEPAN', x: 3, y: 1, rotation: 0 },
    ],
  },
  {
    id: 'preset_loteng_nostalgia',
    name: '6. Bengkel & Loteng Santai',
    description: 'Membagi pajangan kenangan di Ruang Depan dengan sudut santai hangat.',
    preferredTheme: 'NEON_BASAH',
    template: [
      { furnitureId: 'furn_akuarium_mini', roomId: 'RUANG_DEPAN', x: 3, y: 1, rotation: 0 },
      { furnitureId: 'furn_lonceng_angin', roomId: 'RUANG_DEPAN', x: 1, y: 1, rotation: 0 },
      { furnitureId: 'furn_gantungan_kenangan', roomId: 'RUANG_DEPAN', x: 6, y: 2, rotation: 0 },
      { furnitureId: 'furn_lemari_arsip', roomId: 'LOTENG', x: 2, y: 1, rotation: 0 },
      { furnitureId: 'furn_sofa_sudut_l', roomId: 'LOTENG', x: 3, y: 1, rotation: 0 },
    ],
  },
];

export function applyPresetToOwnedLayout(params: {
  presetId: string;
  ownedFurnitureIds: readonly string[];
  unlockedRooms: readonly WorkshopRoomId[];
}): PlacedFurnitureItem[] {
  const preset = LAYOUT_PRESETS.find((p) => p.id === params.presetId);
  if (!preset) return [];
  const ownedSet = new Set(params.ownedFurnitureIds);
  const placements: PlacedFurnitureItem[] = [];
  let idx = 1;

  for (const step of preset.template) {
    if (!ownedSet.has(step.furnitureId)) continue;
    const candidate: PlacedFurnitureItem = {
      uid: `preset_${idx}_${step.furnitureId}`,
      ...step,
    };
    const check = canPlaceFurniture({
      candidate,
      existingPlacements: placements,
      unlockedRooms: params.unlockedRooms,
    });
    if (check.ok) {
      placements.push(candidate);
      idx += 1;
    }
  }
  return placements;
}

// ============================================================
// Codec Kode Berbagi MSROOM- (Base32 bebas huruf ambigu + CRC-8)
// ============================================================

const B32_ALPHABET = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';

function crc8(bytes: readonly number[]): number {
  let crc = 0x5a;
  for (const b of bytes) {
    crc ^= b & 0xff;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc & 0x80) !== 0 ? ((crc << 1) ^ 0x07) & 0xff : (crc << 1) & 0xff;
    }
  }
  return crc;
}

function encodeBase32(bytes: readonly number[]): string {
  let bits = 0;
  let value = 0;
  let output = '';
  for (const byte of bytes) {
    value = (value << 8) | (byte & 0xff);
    bits += 8;
    while (bits >= 5) {
      output += B32_ALPHABET[(value >>> (bits - 5)) & 0x1f];
      bits -= 5;
    }
  }
  if (bits > 0) {
    output += B32_ALPHABET[(value << (5 - bits)) & 0x1f];
  }
  return output;
}

function decodeBase32(text: string): number[] | null {
  if (!text) return [];
  let bits = 0;
  let value = 0;
  const out: number[] = [];
  for (let i = 0; i < text.length; i += 1) {
    const ch = text.charAt(i);
    const idx = B32_ALPHABET.indexOf(ch);
    if (idx === -1) return null;
    value = (value << 5) | idx;
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 0xff);
      bits -= 8;
    }
  }
  return out;
}

export function encodeLayoutCode(placements: readonly PlacedFurnitureItem[]): string {
  const bytes: number[] = [];
  for (const item of placements.slice(0, 32)) {
    const furnIdx = FURNITURE_CATALOG.findIndex((f) => f.id === item.furnitureId);
    const roomIdx = WORKSHOP_ROOM_ORDER.indexOf(item.roomId);
    if (furnIdx < 0 || furnIdx > 255 || roomIdx < 0) continue;
    const x = clamp(Math.floor(item.x), 0, 15);
    const y = clamp(Math.floor(item.y), 0, 15);
    const rot = item.rotation === 90 ? 1 : 0;
    // Packing: [furnIdx (8b)] [roomIdx (2b) | x (4b) | rot (1b) | pad (1b)] [y (4b) | pad (4b)]
    const byte1 = ((roomIdx & 0x03) << 6) | ((x & 0x0f) << 2) | ((rot & 0x01) << 1);
    const byte2 = (y & 0x0f) << 4;
    bytes.push(furnIdx & 0xff, byte1 & 0xff, byte2 & 0xff);
  }
  const encodedBody = encodeBase32(bytes);
  const checksumHex = crc8(bytes).toString(16).toUpperCase().padStart(2, '0');
  return `${LAYOUT_BALANCE.sharePrefix}1-${encodedBody || 'EMPTY'}-${checksumHex}`;
}

export function decodeLayoutCode(code: string): {
  ok: boolean;
  placements?: PlacedFurnitureItem[];
  error?: string;
} {
  if (typeof code !== 'string') {
    return { ok: false, error: 'Kode denah harus berupa teks.' };
  }
  const trimmed = code.trim().toUpperCase();
  if (!trimmed.startsWith(`${LAYOUT_BALANCE.sharePrefix}1-`)) {
    return { ok: false, error: 'Format kode denah harus diawali MSROOM-1-.' };
  }
  const parts = trimmed.split('-');
  if (parts.length !== 4 || parts[0] !== 'MSROOM' || parts[1] !== '1') {
    return { ok: false, error: 'Struktur kode MSROOM tidak dikenali.' };
  }
  const bodyPart = parts[2];
  const crcPart = parts[3];
  if (!/^[0-9A-F]{2}$/.test(crcPart)) {
    return { ok: false, error: 'Checksum kode denah rusak atau tidak lengkap.' };
  }

  const bytes = bodyPart === 'EMPTY' ? [] : decodeBase32(bodyPart);
  if (bytes === null || bytes.length % 3 !== 0) {
    return { ok: false, error: 'Isi kode denah mengandung karakter ilegal atau terpotong.' };
  }

  const expectedCrc = crc8(bytes).toString(16).toUpperCase().padStart(2, '0');
  if (expectedCrc !== crcPart) {
    return { ok: false, error: 'Checksum kode denah tidak cocok (berkas berubah atau rusak).' };
  }

  const placements: PlacedFurnitureItem[] = [];
  for (let i = 0; i < bytes.length; i += 3) {
    const furnIdx = bytes[i];
    const b1 = bytes[i + 1];
    const b2 = bytes[i + 2];
    const spec = FURNITURE_CATALOG[furnIdx];
    const roomIdx = (b1 >>> 6) & 0x03;
    const roomId = WORKSHOP_ROOM_ORDER[roomIdx];
    const x = (b1 >>> 2) & 0x0f;
    const rotation: 0 | 90 = ((b1 >>> 1) & 0x01) === 1 ? 90 : 0;
    const y = (b2 >>> 4) & 0x0f;

    if (!spec || !roomId) {
      return { ok: false, error: 'Referensi furnitur atau ruangan di dalam kode tidak valid.' };
    }
    const candidate: PlacedFurnitureItem = {
      uid: `imp_${i / 3}_${spec.id}`,
      furnitureId: spec.id,
      roomId,
      x,
      y,
      rotation,
    };
    const check = canPlaceFurniture({
      candidate,
      existingPlacements: placements,
      unlockedRooms: WORKSHOP_ROOM_ORDER,
    });
    if (!check.ok) {
      return { ok: false, error: check.reason ?? 'Tata letak dalam kode melanggar aturan ruang.' };
    }
    placements.push(candidate);
  }

  return { ok: true, placements };
}

/**
 * Membersihkan penempatan denah yang tumpang tindih, keluar batas, atau memutus jalur BFS
 * tanpa menghapus kepemilikan barang pemain di ownedFurnitureIds.
 */
export function sanitizeLayoutPlacements(
  placements: readonly PlacedFurnitureItem[],
  unlockedRooms: readonly WorkshopRoomId[]
): PlacedFurnitureItem[] {
  const clean: PlacedFurnitureItem[] = [];
  const seenUid = new Set<string>();
  for (let i = 0; i < placements.length; i += 1) {
    const raw = placements[i];
    if (!raw || typeof raw.furnitureId !== 'string') continue;
    const uid = raw.uid && !seenUid.has(raw.uid) ? raw.uid : `san_${i}_${raw.furnitureId}`;
    const candidate: PlacedFurnitureItem = {
      uid,
      furnitureId: raw.furnitureId,
      roomId: WORKSHOP_ROOMS[raw.roomId] ? raw.roomId : 'RUANG_DEPAN',
      x: Math.floor(Number(raw.x) || 0),
      y: Math.floor(Number(raw.y) || 0),
      rotation: raw.rotation === 90 ? 90 : 0,
    };
    const check = canPlaceFurniture({
      candidate,
      existingPlacements: clean,
      unlockedRooms,
    });
    if (check.ok) {
      clean.push(candidate);
      seenUid.add(uid);
    }
  }
  return clean;
}

/**
 * Mengonversi kepemilikan & slot dekorasi lama (decorSlots, ownedDecor, upgrade fisik, Etalase, sertifikat)
 * menjadi WorkshopLayoutState yang 100% sah saat migrasi atau sinkronisasi save.
 */
export function convertLegacyDecorToLayout(params: {
  existingLayout?: Partial<WorkshopLayoutState> | null;
  decorSlots: DecorSlotsState;
  ownedDecor: readonly string[];
  ownedUpgrades: readonly string[];
  etalaseHeirloomIds: readonly string[];
  unlockedCertificates?: readonly ExamTierId[];
  level: number;
  starsWorkshop: number;
  completedHeirloomsCount: number;
  gangWarmthTotal: number;
}): WorkshopLayoutState {
  const unlockedRooms = getUnlockedWorkshopRooms({
    level: params.level,
    starsWorkshop: params.starsWorkshop,
    completedHeirloomsCount: params.completedHeirloomsCount,
    gangWarmthTotal: params.gangWarmthTotal,
  });

  const ownedSet = new Set<string>(params.existingLayout?.ownedFurnitureIds ?? []);
  for (const decId of params.ownedDecor) {
    const fId = LEGACY_DECOR_TO_FURNITURE_ID[decId];
    if (fId) ownedSet.add(fId);
  }
  for (const upgId of params.ownedUpgrades) {
    const fId = LEGACY_UPGRADE_TO_FURNITURE_ID[upgId];
    if (fId) ownedSet.add(fId);
  }
  if (params.etalaseHeirloomIds.length > 0 || params.completedHeirloomsCount > 0) {
    ownedSet.add('furn_etalase_pusaka');
  }
  for (const cert of params.unlockedCertificates ?? []) {
    ownedSet.add(`furn_sertifikat_${cert.toLowerCase()}`);
  }

  let placements = sanitizeLayoutPlacements(
    params.existingLayout?.placements ?? [],
    unlockedRooms
  );

  // Jika belum ada tata letak tersimpan atau ada slot dekorasi lama yang terpasang namun belum ada di denah,
  // tempatkan secara otomatis di petak aman RUANG_DEPAN tanpa menimpa item yang sudah ditata pemain.
  const placedFurnitureIds = new Set(placements.map((p) => p.furnitureId));
  const mustPlaceIds: string[] = [];

  for (const val of Object.values(params.decorSlots)) {
    if (!val) continue;
    const fId = LEGACY_DECOR_TO_FURNITURE_ID[val];
    if (fId && !placedFurnitureIds.has(fId)) mustPlaceIds.push(fId);
  }
  for (const upgId of params.ownedUpgrades) {
    const fId = LEGACY_UPGRADE_TO_FURNITURE_ID[upgId];
    if (fId && !placedFurnitureIds.has(fId)) mustPlaceIds.push(fId);
  }
  if (
    (params.etalaseHeirloomIds.length > 0 || params.completedHeirloomsCount > 0) &&
    !placedFurnitureIds.has('furn_etalase_pusaka')
  ) {
    mustPlaceIds.push('furn_etalase_pusaka');
  }

  if (mustPlaceIds.length > 0) {
    const autoAdditions = autoArrangeLayout(mustPlaceIds, unlockedRooms);
    for (const add of autoAdditions) {
      const check = canPlaceFurniture({
        candidate: add,
        existingPlacements: placements,
        unlockedRooms,
      });
      if (check.ok) {
        placements = [...placements, { ...add, uid: `mig_${placements.length}_${add.furnitureId}` }];
      }
    }
  }

  const savedSlots =
    Array.isArray(params.existingLayout?.savedSlots) &&
    params.existingLayout.savedSlots.length === LAYOUT_BALANCE.maxSavedSlots
      ? params.existingLayout.savedSlots.map((sl) =>
          sl
            ? {
                name: sl.name,
                placements: sanitizeLayoutPlacements(sl.placements, unlockedRooms),
              }
            : null
        )
      : [null, null, null];

  const syn = evaluateLayoutSynergies(placements);
  return {
    unlockedRooms,
    ownedFurnitureIds: Array.from(ownedSet),
    placements,
    savedSlots,
    historyPast: Array.isArray(params.existingLayout?.historyPast)
      ? params.existingLayout.historyPast
      : [],
    historyFuture: Array.isArray(params.existingLayout?.historyFuture)
      ? params.existingLayout.historyFuture
      : [],
    activeSynergyIdsSeen: Array.from(
      new Set([
        ...(params.existingLayout?.activeSynergyIdsSeen ?? []),
        ...syn.activeSynergies.map((s) => s.ruleId),
      ])
    ),
    shareImportCount: params.existingLayout?.shareImportCount ?? 0,
  };
}

/**
 * Memetakan denah furnitur kembali ke slot visual Counter / Workbench yang digambar SpriteFactory
 * agar tidak ada mesin render ganda.
 */
export function mapLayoutToVisualAnchorSlots(
  placements: readonly PlacedFurnitureItem[],
  fallbackDecorSlots: DecorSlotsState
): {
  resolvedDecorSlots: DecorSlotsState;
  hasHeirloomShowcasePlaced: boolean;
  hasCoffeeCornerPlaced: boolean;
  hasTapeDeckPlaced: boolean;
  placedIds: string[];
} {
  const out: DecorSlotsState = { ...fallbackDecorSlots };
  const placedIds: string[] = [];
  let hasHeirloomShowcasePlaced = false;
  let hasCoffeeCornerPlaced = false;
  let hasTapeDeckPlaced = false;

  const slotCategoryPriority: Record<DecorSlot, FurnitureCategory> = {
    WALL_SHELF: 'PAJANGAN',
    SIDE_TABLE: 'DAPUR',
    WINDOW: 'HIASAN',
    FLOOR: 'SANTAI',
    CEILING: 'HIASAN',
    COUNTER: 'PAJANGAN',
  };

  for (const p of placements) {
    placedIds.push(p.furnitureId);
    const spec = FURNITURE_BY_ID[p.furnitureId];
    if (!spec) continue;
    if (spec.isHeirloomShowcase) hasHeirloomShowcasePlaced = true;
    if (spec.category === 'DAPUR') hasCoffeeCornerPlaced = true;
    if (spec.legacyUpgradeId === 'pemutar_lofi' || spec.id === 'furn_gramofon_mini') {
      hasTapeDeckPlaced = true;
    }
    if (spec.legacyDecorId) {
      // Pilih slot legacy alami apabila item dipasang di ruang depan
      if (p.roomId === 'RUANG_DEPAN') {
        const slotHint: DecorSlot =
          p.y === 0 || spec.id.includes('poster') || spec.id.includes('buku') || spec.id.includes('papan')
            ? 'WALL_SHELF'
            : spec.id.includes('lampion') || spec.id.includes('lampu_bintang') || spec.id.includes('enamel')
              ? 'CEILING'
              : spec.id.includes('monstera') || spec.id.includes('kaktus') || spec.id.includes('lonceng') || spec.id.includes('lilin')
                ? 'WINDOW'
                : spec.id.includes('keset') || spec.id.includes('palem') || spec.id.includes('kardus') || spec.id.includes('bantal')
                  ? 'FLOOR'
                  : spec.category === 'DAPUR'
                    ? 'SIDE_TABLE'
                    : 'COUNTER';
        out[slotHint] = spec.legacyDecorId;
      }
    }
  }
  void slotCategoryPriority;
  return {
    resolvedDecorSlots: out,
    hasHeirloomShowcasePlaced,
    hasCoffeeCornerPlaced,
    hasTapeDeckPlaced,
    placedIds,
  };
}
