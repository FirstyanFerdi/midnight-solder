import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRightLeft,
  Check,
  Copy,
  Grid,
  Layers,
  Lock,
  Redo2,
  RotateCw,
  Save,
  Search,
  Sparkles,
  Trash2,
  Undo2,
  Wand2,
  X,
} from 'lucide-react';
import { LAYOUT_BALANCE } from '../../data/balance';
import { FURNITURE_BY_ID, FURNITURE_CATALOG } from '../../data/furniture';
import { SHOP_THEMES_BY_ID } from '../../data/themes';
import {
  canPlaceFurniture,
  encodeLayoutCode,
  evaluateLayoutSynergies,
  getFurnitureFootprint,
  getOccupiedCells,
  LAYOUT_PRESETS,
  WORKSHOP_ROOM_ORDER,
  WORKSHOP_ROOMS,
} from '../../engine/LayoutEngine';
import { useGameStore } from '../../store/useGameStore';
import { FurnitureCategory, PlacedFurnitureItem, WorkshopRoomId } from '../../types/game';
import { formatRupiah } from '../../utils/format';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';

interface LayoutEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const CATEGORY_TABS: ReadonlyArray<{ id: 'SEMUA' | FurnitureCategory; label: string }> = [
  { id: 'SEMUA', label: 'Semua' },
  { id: 'KERJA', label: 'Kerja' },
  { id: 'PENYIMPANAN', label: 'Simpan' },
  { id: 'SANTAI', label: 'Santai' },
  { id: 'PAJANGAN', label: 'Pajang' },
  { id: 'DAPUR', label: 'Dapur' },
  { id: 'HIASAN', label: 'Hiasan' },
];

const ROOM_SHORT_LABEL: Record<WorkshopRoomId, string> = {
  RUANG_DEPAN: 'Ruang Depan',
  RUANG_BELAKANG: 'Ruang Belakang',
  GUDANG: 'Gudang',
  LOTENG: 'Loteng',
};

const CATEGORY_ICON: Record<FurnitureCategory, string> = {
  KERJA: '🔧',
  PENYIMPANAN: '🗄️',
  SANTAI: '🛋️',
  PAJANGAN: '🖼️',
  DAPUR: '☕',
  HIASAN: '🪴',
};

export function LayoutEditorModal({ isOpen, onClose }: LayoutEditorModalProps) {
  const money = useGameStore((s) => s.money);
  const starsWorkshop = useGameStore((s) => s.starsWorkshop);
  const shopTheme = useGameStore((s) => s.shopTheme);
  const phase = useGameStore((s) => s.phase);
  const nightSubState = useGameStore((s) => s.nightSubState);
  const layout = useGameStore((s) => s.layout);
  const syncLayoutUnlockedRooms = useGameStore((s) => s.syncLayoutUnlockedRooms);
  const buyFurniture = useGameStore((s) => s.buyFurniture);
  const placeLayoutItem = useGameStore((s) => s.placeLayoutItem);
  const removeLayoutItem = useGameStore((s) => s.removeLayoutItem);
  const rotateLayoutItem = useGameStore((s) => s.rotateLayoutItem);
  const undoLayout = useGameStore((s) => s.undoLayout);
  const redoLayout = useGameStore((s) => s.redoLayout);
  const applyLayoutPreset = useGameStore((s) => s.applyLayoutPreset);
  const autoArrangeShopLayout = useGameStore((s) => s.autoArrangeShopLayout);
  const saveLayoutToSlot = useGameStore((s) => s.saveLayoutToSlot);
  const loadLayoutFromSlot = useGameStore((s) => s.loadLayoutFromSlot);
  const importLayoutShareCode = useGameStore((s) => s.importLayoutShareCode);

  const [activeRoom, setActiveRoom] = useState<WorkshopRoomId>('RUANG_DEPAN');
  const [cursorX, setCursorX] = useState(1);
  const [cursorY, setCursorY] = useState(1);
  const [selectedCatalogId, setSelectedCatalogId] = useState<string | null>(null);
  const [pendingRotation, setPendingRotation] = useState<0 | 90>(0);
  const [selectedPlacedUid, setSelectedPlacedUid] = useState<string | null>(null);
  const [draggedFurnitureId, setDraggedFurnitureId] = useState<string | null>(null);
  const [draggedPlacedUid, setDraggedPlacedUid] = useState<string | null>(null);

  const [rightTab, setRightTab] = useState<'CATALOG' | 'SYNERGY'>('CATALOG');
  const [ownershipFilter, setOwnershipFilter] = useState<'ALL' | 'OWNED'>('ALL');
  const [categoryFilter, setCategoryFilter] = useState<'SEMUA' | FurnitureCategory>('SEMUA');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedPresetId, setSelectedPresetId] = useState<string>(LAYOUT_PRESETS[0].id);
  const [shareCodeInput, setShareCodeInput] = useState('');
  const [statusMessage, setStatusMessage] = useState(
    'Pilih furnitur lalu klik petak atau gunakan Panah + Enter di grid untuk menata.'
  );
  const [slotNameInput, setSlotNameInput] = useState('Denah Favorit');

  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen, modalRef, onClose);

  useEffect(() => {
    if (isOpen) {
      syncLayoutUnlockedRooms();
    }
  }, [isOpen, syncLayoutUnlockedRooms]);

  const unlockedSet = useMemo(() => new Set(layout.unlockedRooms), [layout.unlockedRooms]);
  const ownedSet = useMemo(() => new Set(layout.ownedFurnitureIds), [layout.ownedFurnitureIds]);
  const roomSpec = WORKSHOP_ROOMS[activeRoom];
  const isBusyServing = phase === 'NIGHT_SHIFT' && nightSubState !== 'COUNTER_IDLE';

  const roomPlacements = useMemo(
    () => layout.placements.filter((p) => p.roomId === activeRoom),
    [layout.placements, activeRoom]
  );

  const placedByFurnitureId = useMemo(() => {
    const map = new Map<string, PlacedFurnitureItem>();
    for (const p of layout.placements) {
      map.set(p.furnitureId, p);
    }
    return map;
  }, [layout.placements]);

  const occupancyMap = useMemo(() => {
    const map = new Map<string, PlacedFurnitureItem>();
    for (const p of roomPlacements) {
      for (const cell of getOccupiedCells(p)) {
        map.set(`${cell.x},${cell.y}`, p);
      }
    }
    return map;
  }, [roomPlacements]);

  const fixedCellMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const b of roomSpec.blockedCells) {
      map.set(`${b.x},${b.y}`, 'TETAP');
    }
    for (const d of roomSpec.featureAnchors.DOOR ?? []) {
      map.set(`${d.x},${d.y}`, 'PINTU');
    }
    for (const c of roomSpec.featureAnchors.COUNTER ?? []) {
      map.set(`${c.x},${c.y}`, 'KONTER');
    }
    for (const w of roomSpec.featureAnchors.WORKBENCH ?? []) {
      map.set(`${w.x},${w.y}`, 'MEJA KERJA');
    }
    for (const wn of roomSpec.featureAnchors.WINDOW ?? []) {
      map.set(`${wn.x},${wn.y}`, 'JENDELA');
    }
    return map;
  }, [roomSpec]);

  const evalResult = useMemo(
    () => evaluateLayoutSynergies(layout.placements, shopTheme),
    [layout.placements, shopTheme]
  );
  const currentShareCode = useMemo(
    () => encodeLayoutCode(layout.placements),
    [layout.placements]
  );

  const selectedPlacedItem = useMemo(
    () => layout.placements.find((p) => p.uid === selectedPlacedUid) ?? null,
    [layout.placements, selectedPlacedUid]
  );

  const previewCandidate: PlacedFurnitureItem | null = useMemo(() => {
    if (selectedCatalogId && ownedSet.has(selectedCatalogId)) {
      const existing = placedByFurnitureId.get(selectedCatalogId);
      return {
        uid: existing?.uid ?? `new_${selectedCatalogId}`,
        furnitureId: selectedCatalogId,
        roomId: activeRoom,
        x: cursorX,
        y: cursorY,
        rotation: pendingRotation,
      };
    }
    if (selectedPlacedItem) {
      return {
        ...selectedPlacedItem,
        roomId: activeRoom,
        x: cursorX,
        y: cursorY,
      };
    }
    return null;
  }, [
    selectedCatalogId,
    ownedSet,
    placedByFurnitureId,
    activeRoom,
    cursorX,
    cursorY,
    pendingRotation,
    selectedPlacedItem,
  ]);

  const previewValid = useMemo(() => {
    if (!previewCandidate) return { ok: false, reason: '' };
    return canPlaceFurniture({
      candidate: previewCandidate,
      existingPlacements: layout.placements,
      unlockedRooms: layout.unlockedRooms,
      ignoreUid: previewCandidate.uid,
    });
  }, [previewCandidate, layout.placements, layout.unlockedRooms]);

  const previewFootprintKeys = useMemo(() => {
    if (!previewCandidate) return new Set<string>();
    return new Set(getOccupiedCells(previewCandidate).map((c) => `${c.x},${c.y}`));
  }, [previewCandidate]);

  const filteredCatalog = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return FURNITURE_CATALOG.filter((item) => {
      if (ownershipFilter === 'OWNED' && !ownedSet.has(item.id)) return false;
      if (categoryFilter !== 'SEMUA' && item.category !== categoryFilter) return false;
      if (
        q &&
        !item.name.toLowerCase().includes(q) &&
        !item.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
  }, [ownershipFilter, categoryFilter, searchQuery, ownedSet]);

  if (!isOpen) return null;

  const attemptPlaceAt = (targetX: number, targetY: number, explicitFurnId?: string, explicitUid?: string) => {
    if (!unlockedSet.has(activeRoom)) {
      setStatusMessage(roomSpec.unlockHint);
      return;
    }
    if (isBusyServing) {
      setStatusMessage('Selesaikan dulu interaksi pelanggan di konter sebelum menata denah.');
      return;
    }

    const furnId = explicitFurnId ?? selectedCatalogId ?? selectedPlacedItem?.furnitureId;
    if (!furnId || !ownedSet.has(furnId)) return;

    const existingForItem = explicitUid
      ? layout.placements.find((p) => p.uid === explicitUid)
      : placedByFurnitureId.get(furnId);
    const uid = existingForItem?.uid ?? `lay_${Date.now().toString(36)}_${furnId}`;
    const rot = explicitFurnId
      ? 0
      : existingForItem && !selectedCatalogId
        ? existingForItem.rotation
        : pendingRotation;

    const res = placeLayoutItem({
      uid,
      furnitureId: furnId,
      roomId: activeRoom,
      x: targetX,
      y: targetY,
      rotation: rot,
    });
    if (!res.ok) {
      setStatusMessage(res.reason ?? 'Posisi petak ini tidak tersedia.');
      return;
    }
    const specName = FURNITURE_BY_ID[furnId]?.name ?? furnId;
    setSelectedPlacedUid(uid);
    setSelectedCatalogId(null);
    setStatusMessage(`${specName} diletakkan di ${ROOM_SHORT_LABEL[activeRoom]} (${targetX + 1}, ${targetY + 1}).`);
  };

  const handleCellClick = (cx: number, cy: number) => {
    setCursorX(cx);
    setCursorY(cy);
    const occupant = occupancyMap.get(`${cx},${cy}`);
    if (selectedCatalogId && ownedSet.has(selectedCatalogId)) {
      attemptPlaceAt(cx, cy);
      return;
    }
    if (occupant) {
      setSelectedPlacedUid(occupant.uid);
      setSelectedCatalogId(null);
      const spec = FURNITURE_BY_ID[occupant.furnitureId];
      setStatusMessage(
        `Dipilih: ${spec?.name ?? occupant.furnitureId} (${occupant.rotation}°). Klik petak lain untuk memindah, tekan R putar, atau Del simpan.`
      );
      return;
    }
    if (selectedPlacedItem) {
      attemptPlaceAt(cx, cy, selectedPlacedItem.furnitureId, selectedPlacedItem.uid);
      return;
    }
    const fixed = fixedCellMap.get(`${cx},${cy}`);
    setStatusMessage(
      fixed
        ? `Petak (${cx + 1}, ${cy + 1}) berisi area tetap: ${fixed}.`
        : `Petak kosong (${cx + 1}, ${cy + 1}). Pilih furnitur di kanan untuk diletakkan.`
    );
  };

  const handleRotateAction = () => {
    if (selectedPlacedItem) {
      const res = rotateLayoutItem(selectedPlacedItem.uid);
      if (!res.ok) {
        setStatusMessage(res.reason ?? 'Gagal memutar furnitur di posisi ini.');
      } else {
        const spec = FURNITURE_BY_ID[selectedPlacedItem.furnitureId];
        setStatusMessage(`${spec?.name ?? 'Furnitur'} diputar.`);
      }
      return;
    }
    if (selectedCatalogId) {
      setPendingRotation((prev) => (prev === 0 ? 90 : 0));
      setStatusMessage(`Orientasi pratinjau diubah menjadi ${pendingRotation === 0 ? 90 : 0}°.`);
    }
  };

  const handleRemoveSelected = () => {
    if (!selectedPlacedItem) return;
    const spec = FURNITURE_BY_ID[selectedPlacedItem.furnitureId];
    removeLayoutItem(selectedPlacedItem.uid);
    setSelectedPlacedUid(null);
    setStatusMessage(`${spec?.name ?? 'Furnitur'} dikembalikan ke gudang milik.`);
  };

  const handleGridKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      setCursorX((x) => Math.min(roomSpec.width - 1, x + 1));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setCursorX((x) => Math.max(0, x - 1));
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setCursorY((y) => Math.min(roomSpec.height - 1, y + 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setCursorY((y) => Math.max(0, y - 1));
    } else if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      handleCellClick(cursorX, cursorY);
    } else if (e.key.toLowerCase() === 'r') {
      e.preventDefault();
      handleRotateAction();
    } else if (e.key === 'Delete' || e.key === 'Backspace') {
      e.preventDefault();
      handleRemoveSelected();
    }
  };

  const handleCopyShareCode = async () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(currentShareCode);
        setStatusMessage(`Kode denah disalin: ${currentShareCode}`);
      } else {
        setStatusMessage(`Salin manual kode denah: ${currentShareCode}`);
      }
    } catch {
      setStatusMessage(`Salin manual kode denah: ${currentShareCode}`);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/82 backdrop-blur-sm flex items-center justify-center p-2 sm:p-4">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="layout-editor-title"
        className="w-full max-w-6xl max-h-[94vh] flex flex-col retro-panel rounded-xl border-2 border-[#4EF0D0] bg-[#0F1423] shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-[#EAE4D3]/15 bg-[#121829]">
          <div>
            <h2
              id="layout-editor-title"
              className="text-base sm:text-lg font-bold text-[#4EF0D0] font-pixel-heading inline-flex items-center gap-2"
            >
              <Grid className="w-5 h-5 text-[#F5A623]" aria-hidden="true" />
              <span>Mode Tata Bengkel (Denah &amp; Sinergi)</span>
            </h2>
            <p className="text-[11px] font-mono text-[#EAE4D3]/75 mt-0.5">
              Kas: {formatRupiah(money)} · ★ {starsWorkshop} · Terpasang: {layout.placements.length} · Bonus Suasana Denah: +{evalResult.ambienceBonus}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Mode Tata Bengkel"
            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded border border-[#EAE4D3]/25 hover:border-[#4EF0D0]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 min-h-0 overflow-y-auto grid grid-cols-1 lg:grid-cols-[1.35fr_1fr] gap-4 p-4 sm:p-5">
          {/* Kolom Kiri: Tab Ruangan, Grid Interaktif, Kontrol Undo/Preset/Slot/Kode */}
          <div className="space-y-3 min-w-0">
            {/* Tab 4 Ruangan */}
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Pilih ruangan bengkel">
              {WORKSHOP_ROOM_ORDER.map((rId) => {
                const room = WORKSHOP_ROOMS[rId];
                const isUnlocked = unlockedSet.has(rId);
                const isActive = activeRoom === rId;
                const countInRoom = layout.placements.filter((p) => p.roomId === rId).length;
                return (
                  <button
                    key={rId}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => {
                      setActiveRoom(rId);
                      setCursorX(0);
                      setCursorY(0);
                      setStatusMessage(
                        isUnlocked
                          ? `Melihat ${room.name} (${room.width}×${room.height}).`
                          : `${room.name} belum terbuka: ${room.unlockHint}`
                      );
                    }}
                    className={`px-3 py-1.5 rounded-lg border text-xs font-mono inline-flex items-center gap-1.5 transition-colors ${
                      isActive
                        ? 'bg-[#1E5631]/80 border-[#4EF0D0] text-[#4EF0D0] font-bold'
                        : isUnlocked
                          ? 'bg-[#161B2C] border-[#EAE4D3]/20 text-[#EAE4D3]/85 hover:border-[#F5A623]'
                          : 'bg-[#0C101B] border-[#EAE4D3]/10 text-[#EAE4D3]/45'
                    }`}
                  >
                    {!isUnlocked && <Lock className="w-3 h-3" aria-hidden="true" />}
                    <span>{ROOM_SHORT_LABEL[rId]}</span>
                    <span className="text-[10px] opacity-75">
                      {room.width}×{room.height}
                    </span>
                    {countInRoom > 0 && (
                      <span className="px-1 rounded bg-[#080B14] text-[#F5A623] text-[10px]">
                        {countInRoom}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>

            {/* Peringatan ruang terkunci atau sibuk */}
            {!unlockedSet.has(activeRoom) ? (
              <div className="rounded-lg border border-[#F5A623]/40 bg-[#161B2C] p-6 text-center space-y-2">
                <Lock className="w-6 h-6 text-[#F5A623] mx-auto" aria-hidden="true" />
                <div className="font-bold text-sm text-[#F5A623]">{roomSpec.name}</div>
                <p className="text-xs font-mono text-[#EAE4D3]/80">{roomSpec.unlockHint}</p>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#EAE4D3]/75">
                  <span>{roomSpec.description}</span>
                  <span className="text-[#4EF0D0]">
                    Keyboard: Panah gerak · Enter taruh/pilih · R putar · Del simpan
                  </span>
                </div>

                {/* Grid Denah */}
                <div
                  tabIndex={0}
                  role="grid"
                  aria-label={`Denah ${roomSpec.name}, ukuran ${roomSpec.width} kali ${roomSpec.height}`}
                  onKeyDown={handleGridKeyDown}
                  className="p-2.5 rounded-xl bg-[#080B14] border border-[#EAE4D3]/20 focus:outline-none focus:ring-2 focus:ring-[#4EF0D0] overflow-x-auto"
                >
                  <div
                    className="grid gap-1 mx-auto"
                    style={{
                      gridTemplateColumns: `repeat(${roomSpec.width}, minmax(40px, 1fr))`,
                      maxWidth: `${roomSpec.width * 56}px`,
                    }}
                  >
                    {Array.from({ length: roomSpec.width * roomSpec.height }, (_, idx) => {
                      const cx = idx % roomSpec.width;
                      const cy = Math.floor(idx / roomSpec.width);
                      const cellKey = `${cx},${cy}`;
                      const occupant = occupancyMap.get(cellKey);
                      const occupantSpec = occupant ? FURNITURE_BY_ID[occupant.furnitureId] : null;
                      const fixedLabel = fixedCellMap.get(cellKey);
                      const isCursor = cursorX === cx && cursorY === cy;
                      const isSelectedOccupant = occupant && occupant.uid === selectedPlacedUid;
                      const isPreviewCell = previewFootprintKeys.has(cellKey);
                      const isOrigin = occupant && occupant.x === cx && occupant.y === cy;

                      return (
                        <button
                          key={cellKey}
                          type="button"
                          role="gridcell"
                          onClick={() => handleCellClick(cx, cy)}
                          draggable={Boolean(occupant)}
                          onDragStart={() => {
                            if (occupant) {
                              setDraggedPlacedUid(occupant.uid);
                              setDraggedFurnitureId(occupant.furnitureId);
                            }
                          }}
                          onDragOver={(ev) => {
                            ev.preventDefault();
                          }}
                          onDrop={(ev) => {
                            ev.preventDefault();
                            if (draggedFurnitureId) {
                              attemptPlaceAt(cx, cy, draggedFurnitureId, draggedPlacedUid ?? undefined);
                              setDraggedFurnitureId(null);
                              setDraggedPlacedUid(null);
                            }
                          }}
                          aria-label={`Petak ${cx + 1},${cy + 1}${
                            occupantSpec
                              ? `: ${occupantSpec.name}`
                              : fixedLabel
                                ? `: Area ${fixedLabel}`
                                : ': Kosong'
                          }`}
                          style={
                            occupantSpec
                              ? {
                                  backgroundColor: `${occupantSpec.colorPrimary}CC`,
                                  borderColor: isSelectedOccupant
                                    ? '#4EF0D0'
                                    : occupantSpec.colorAccent,
                                }
                              : undefined
                          }
                          className={`relative h-10 sm:h-11 rounded border text-[9px] font-mono flex flex-col items-center justify-center px-0.5 select-none transition-colors ${
                            occupantSpec
                              ? 'text-[#EAE4D3] font-bold'
                              : fixedLabel === 'KONTER' || fixedLabel === 'MEJA KERJA'
                                ? 'bg-[#3C281E]/90 border-[#F5A623]/60 text-[#F5D67B]'
                                : fixedLabel === 'PINTU'
                                  ? 'bg-[#1E5631]/70 border-[#4EF0D0]/60 text-[#4EF0D0]'
                                  : fixedLabel === 'JENDELA'
                                    ? 'bg-[#17304A]/70 border-[#4EF0D0]/40 text-[#9BF6FF]'
                                    : fixedLabel
                                      ? 'bg-[#1D2436] border-[#EAE4D3]/25 text-[#EAE4D3]/60'
                                      : 'bg-[#121829] border-[#EAE4D3]/12 text-[#EAE4D3]/35 hover:border-[#4EF0D0]/50'
                          } ${isCursor ? 'ring-2 ring-[#4EF0D0] z-10' : ''} ${
                            isPreviewCell
                              ? previewValid.ok
                                ? 'outline outline-2 outline-[#4EF0D0] bg-[#1E5631]/55'
                                : 'outline outline-2 outline-[#E05A47] bg-[#521C29]/55'
                              : ''
                          }`}
                        >
                          {occupantSpec ? (
                            isOrigin ? (
                              <>
                                <span className="leading-none text-xs">
                                  {CATEGORY_ICON[occupantSpec.category]}
                                </span>
                                <span className="truncate w-full text-center text-[8px] mt-0.5">
                                  {occupantSpec.name.split(' ')[0]}
                                </span>
                              </>
                            ) : (
                              <span className="text-[8px] opacity-80">↳</span>
                            )
                          ) : fixedLabel ? (
                            <span className="text-[8px] leading-tight text-center font-bold">
                              {fixedLabel}
                            </span>
                          ) : (
                            <span className="opacity-35">·</span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Status aria-live + Kontrol Seleksi Aktif */}
            <div
              aria-live="polite"
              className="rounded-lg border border-[#EAE4D3]/15 bg-[#161B2C] px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs font-mono"
            >
              <span className="text-[#EAE4D3]/90">{statusMessage}</span>
              <div className="flex flex-wrap items-center gap-1.5">
                {(selectedPlacedItem || selectedCatalogId) && (
                  <button
                    type="button"
                    onClick={handleRotateAction}
                    className="px-2 py-1 rounded bg-[#0F1423] border border-[#4EF0D0]/50 text-[#4EF0D0] inline-flex items-center gap-1 hover:border-[#F5A623]"
                  >
                    <RotateCw className="w-3 h-3" aria-hidden="true" />
                    <span>Putar (R)</span>
                  </button>
                )}
                {selectedPlacedItem && (
                  <button
                    type="button"
                    onClick={handleRemoveSelected}
                    className="px-2 py-1 rounded bg-[#0F1423] border border-[#E05A47]/60 text-[#E05A47] inline-flex items-center gap-1 hover:bg-[#521C29]/40"
                  >
                    <Trash2 className="w-3 h-3" aria-hidden="true" />
                    <span>Simpan (Del)</span>
                  </button>
                )}
                {(selectedCatalogId || selectedPlacedItem) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedCatalogId(null);
                      setSelectedPlacedUid(null);
                    }}
                    className="px-2 py-1 rounded bg-[#0F1423] border border-[#EAE4D3]/25 text-[#EAE4D3]/75"
                  >
                    Batal
                  </button>
                )}
              </div>
            </div>

            {/* Bilah Aksi: Undo/Redo, Susun Otomatis, 6 Preset */}
            <div className="rounded-lg border border-[#EAE4D3]/15 bg-[#161B2C] p-3 space-y-2.5 text-xs font-mono">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={layout.historyPast.length === 0 || isBusyServing}
                  onClick={() => {
                    if (undoLayout()) setStatusMessage('Langkah tata sebelumnya dikembalikan.');
                  }}
                  className="px-2.5 py-1.5 rounded bg-[#0F1423] border border-[#EAE4D3]/25 text-[#EAE4D3] inline-flex items-center gap-1 disabled:opacity-40"
                >
                  <Undo2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Urung ({layout.historyPast.length})</span>
                </button>
                <button
                  type="button"
                  disabled={layout.historyFuture.length === 0 || isBusyServing}
                  onClick={() => {
                    if (redoLayout()) setStatusMessage('Langkah tata diulangi.');
                  }}
                  className="px-2.5 py-1.5 rounded bg-[#0F1423] border border-[#EAE4D3]/25 text-[#EAE4D3] inline-flex items-center gap-1 disabled:opacity-40"
                >
                  <Redo2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Ulangi ({layout.historyFuture.length})</span>
                </button>
                <button
                  type="button"
                  disabled={isBusyServing}
                  onClick={() => {
                    const out = autoArrangeShopLayout();
                    setStatusMessage(`Susun Otomatis menata ${out.placedCount} furnitur milikmu.`);
                  }}
                  className="px-3 py-1.5 rounded bg-[#4EF0D0] text-[#0F1423] font-bold inline-flex items-center gap-1.5 hover:brightness-110 disabled:opacity-40"
                >
                  <Wand2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Susun Otomatis</span>
                </button>
              </div>

              {/* 6 Preset Denah */}
              <div className="pt-2 border-t border-[#EAE4D3]/10 flex flex-wrap items-center gap-2">
                <label htmlFor="layout-preset-select" className="text-[#F5A623] shrink-0">
                  Preset:
                </label>
                <select
                  id="layout-preset-select"
                  value={selectedPresetId}
                  onChange={(e) => setSelectedPresetId(e.target.value)}
                  className="flex-1 min-w-[160px] bg-[#080B14] border border-[#EAE4D3]/25 rounded px-2 py-1 text-xs text-[#EAE4D3]"
                >
                  {LAYOUT_PRESETS.map((pr) => (
                    <option key={pr.id} value={pr.id}>
                      {pr.name}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  disabled={isBusyServing}
                  onClick={() => {
                    const res = applyLayoutPreset(selectedPresetId);
                    setStatusMessage(res.message);
                  }}
                  className="px-2.5 py-1 rounded bg-[#F5A623] text-[#0F1423] font-bold hover:brightness-110 disabled:opacity-40"
                >
                  Terapkan
                </button>
              </div>

              {/* 3 Slot Simpan & Kode MSROOM- */}
              <div className="pt-2 border-t border-[#EAE4D3]/10 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <Save className="w-3.5 h-3.5 text-[#4EF0D0]" aria-hidden="true" />
                    <span className="text-[#4EF0D0] font-bold">3 Slot Denah:</span>
                    <input
                      type="text"
                      value={slotNameInput}
                      maxLength={24}
                      onChange={(e) => setSlotNameInput(e.target.value)}
                      aria-label="Nama slot denah"
                      className="flex-1 min-w-0 bg-[#080B14] border border-[#EAE4D3]/20 rounded px-1.5 py-0.5 text-[11px]"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-1">
                    {[0, 1, 2].map((idx) => {
                      const sl = layout.savedSlots[idx];
                      return (
                        <div key={idx} className="flex flex-col gap-0.5 bg-[#080B14] p-1 rounded border border-[#EAE4D3]/15">
                          <span className="text-[10px] truncate text-[#EAE4D3]/80">
                            {sl ? sl.name : `Slot ${idx + 1} Kosong`}
                          </span>
                          <div className="flex gap-1">
                            <button
                              type="button"
                              onClick={() => saveLayoutToSlot(idx, slotNameInput)}
                              className="flex-1 py-0.5 rounded bg-[#1A3B3A] text-[#4EF0D0] text-[10px]"
                            >
                              Simpan
                            </button>
                            <button
                              type="button"
                              disabled={!sl || isBusyServing}
                              onClick={() => loadLayoutFromSlot(idx)}
                              className="flex-1 py-0.5 rounded bg-[#232A40] text-[#F5A623] text-[10px] disabled:opacity-40"
                            >
                              Muat
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-1">
                    <span className="text-[#F5A623] font-bold inline-flex items-center gap-1">
                      <ArrowRightLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Kode Berbagi ({LAYOUT_BALANCE.sharePrefix})</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleCopyShareCode}
                      className="px-2 py-0.5 rounded bg-[#1A3B3A] border border-[#4EF0D0]/40 text-[#4EF0D0] text-[10px] inline-flex items-center gap-1"
                    >
                      <Copy className="w-3 h-3" aria-hidden="true" />
                      <span>Salin Kode</span>
                    </button>
                  </div>
                  <div className="text-[10px] bg-[#080B14] px-2 py-1 rounded border border-[#EAE4D3]/15 truncate text-[#EAE4D3]/75">
                    {currentShareCode}
                  </div>
                  <div className="flex gap-1">
                    <input
                      type="text"
                      value={shareCodeInput}
                      onChange={(e) => setShareCodeInput(e.target.value)}
                      placeholder="Tempel MSROOM-1-..."
                      aria-label="Tempel kode denah MSROOM"
                      className="flex-1 min-w-0 bg-[#080B14] border border-[#EAE4D3]/20 rounded px-2 py-1 text-[11px]"
                    />
                    <button
                      type="button"
                      disabled={!shareCodeInput.trim() || isBusyServing}
                      onClick={() => {
                        const res = importLayoutShareCode(shareCodeInput);
                        setStatusMessage(res.message);
                        if (res.ok) setShareCodeInput('');
                      }}
                      className="px-2.5 py-1 rounded bg-[#4EF0D0] text-[#0F1423] font-bold text-[11px] disabled:opacity-40"
                    >
                      Impor
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Kolom Kanan: Katalog Furnitur (40+) & Penjelasan Sinergi ("Kenapa bonus ini?") */}
          <div className="flex flex-col min-h-0 space-y-3">
            <div className="grid grid-cols-2 rounded-lg border border-[#EAE4D3]/20 overflow-hidden text-xs font-mono">
              <button
                type="button"
                onClick={() => setRightTab('CATALOG')}
                className={`py-2 px-3 inline-flex items-center justify-center gap-1.5 ${
                  rightTab === 'CATALOG'
                    ? 'bg-[#4EF0D0] text-[#0F1423] font-bold'
                    : 'bg-[#161B2C] text-[#EAE4D3]/80'
                }`}
              >
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Furnitur ({ownedSet.size}/{FURNITURE_CATALOG.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setRightTab('SYNERGY')}
                className={`py-2 px-3 inline-flex items-center justify-center gap-1.5 ${
                  rightTab === 'SYNERGY'
                    ? 'bg-[#F5A623] text-[#0F1423] font-bold'
                    : 'bg-[#161B2C] text-[#EAE4D3]/80'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sinergi ({evalResult.activeSynergies.length})</span>
              </button>
            </div>

            {rightTab === 'SYNERGY' ? (
              <div className="rounded-xl border border-[#EAE4D3]/15 bg-[#161B2C] p-3.5 space-y-3 text-xs font-mono overflow-y-auto max-h-[540px]">
                <div>
                  <h3 className="text-sm font-bold text-[#F5A623]">
                    Kenapa bonus denah segini?
                  </h3>
                  <p className="text-[11px] text-[#EAE4D3]/75 mt-0.5">
                    Dekatkan furnitur antar kategori atau fitur tetap untuk memicu sinergi (seluruh bonus memiliki batas wajar).
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[11px]">
                  <div className="rounded bg-[#0F1423] p-2 border border-[#4EF0D0]/30">
                    <span className="text-[#EAE4D3]/70 block">Suasana Denah</span>
                    <strong className="text-[#4EF0D0]">
                      +{evalResult.ambienceBonus} / {LAYOUT_BALANCE.synergyCaps.ambience}
                    </strong>
                  </div>
                  <div className="rounded bg-[#0F1423] p-2 border border-[#F5A623]/30">
                    <span className="text-[#EAE4D3]/70 block">Fokus &amp; Pulih</span>
                    <strong className="text-[#F5A623]">
                      +{evalResult.focusBonus} Awal · +{Math.round(evalResult.focusRecoveryBonus * 100)}% Seduh
                    </strong>
                  </div>
                  <div className="rounded bg-[#0F1423] p-2 border border-[#4EF0D0]/30">
                    <span className="text-[#EAE4D3]/70 block">Ambil Komponen &amp; Baut</span>
                    <strong className="text-[#4EF0D0]">
                      +{Math.round(evalResult.partSpeedBonus * 100)}% Cepat · Baut +{evalResult.bautCheerBonus}
                    </strong>
                  </div>
                  <div className="rounded bg-[#0F1423] p-2 border border-[#F5A623]/30">
                    <span className="text-[#EAE4D3]/70 block">Sabar Saat Hujan</span>
                    <strong className="text-[#F5A623]">
                      +{Math.round((evalResult.patienceBonus + evalResult.rainPatienceBonus) * 100)}%
                    </strong>
                  </div>
                </div>

                <div className="space-y-1.5">
                  {evalResult.activeSynergies.length === 0 ? (
                    <div className="rounded bg-[#080B14] border border-[#EAE4D3]/15 p-3 text-[#EAE4D3]/70">
                      Belum ada sinergi aktif di denah saat ini.
                    </div>
                  ) : (
                    evalResult.activeSynergies.map((syn) => (
                      <div
                        key={syn.ruleId}
                        className="rounded bg-[#1E5631]/35 border border-[#4EF0D0]/45 p-2.5 space-y-0.5"
                      >
                        <div className="font-bold text-[#4EF0D0]">{syn.name}</div>
                        <div className="text-[#F5A623]">{syn.effectLabel}</div>
                        <div className="text-[10px] text-[#EAE4D3]/75">{syn.description}</div>
                      </div>
                    ))
                  )}
                </div>

                <div className="rounded bg-[#080B14] border border-[#F5A623]/35 p-2.5 text-[11px] text-[#F5D67B]">
                  💡 {evalResult.suggestionLine}
                </div>
              </div>
            ) : (
              <div className="flex-1 min-h-0 flex flex-col space-y-2.5">
                {/* Filter & Cari */}
                <div className="flex flex-wrap items-center gap-1.5 text-xs font-mono">
                  <div className="relative flex-1 min-w-[140px]">
                    <Search className="w-3.5 h-3.5 absolute left-2 top-1/2 -translate-y-1/2 text-[#EAE4D3]/50" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="Cari furnitur..."
                      aria-label="Cari katalog furnitur"
                      className="w-full pl-7 pr-2 py-1.5 rounded bg-[#080B14] border border-[#EAE4D3]/20 text-xs"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setOwnershipFilter((f) => (f === 'ALL' ? 'OWNED' : 'ALL'))}
                    className={`px-2.5 py-1.5 rounded border ${
                      ownershipFilter === 'OWNED'
                        ? 'bg-[#1E5631]/75 border-[#4EF0D0] text-[#4EF0D0]'
                        : 'bg-[#161B2C] border-[#EAE4D3]/20 text-[#EAE4D3]/80'
                    }`}
                  >
                    {ownershipFilter === 'OWNED' ? 'Milik Saja' : 'Semua Item'}
                  </button>
                </div>

                <div className="flex flex-wrap gap-1 text-[10px] font-mono">
                  {CATEGORY_TABS.map((ct) => (
                    <button
                      key={ct.id}
                      type="button"
                      onClick={() => setCategoryFilter(ct.id)}
                      className={`px-2 py-1 rounded border ${
                        categoryFilter === ct.id
                          ? 'bg-[#4EF0D0] text-[#0F1423] font-bold border-[#4EF0D0]'
                          : 'bg-[#161B2C] border-[#EAE4D3]/15 text-[#EAE4D3]/75'
                      }`}
                    >
                      {ct.label}
                    </button>
                  ))}
                </div>

                {/* Daftar Katalog */}
                <div className="flex-1 min-h-0 max-h-[450px] overflow-y-auto space-y-2 pr-1">
                  {filteredCatalog.map((item) => {
                    const owned = ownedSet.has(item.id);
                    const placedEntry = placedByFurnitureId.get(item.id);
                    const isPicked = selectedCatalogId === item.id;
                    const fp = getFurnitureFootprint(item, isPicked ? pendingRotation : 0);
                    return (
                      <div
                        key={item.id}
                        draggable={owned}
                        onDragStart={() => {
                          if (owned) {
                            setDraggedFurnitureId(item.id);
                            setDraggedPlacedUid(placedEntry?.uid ?? null);
                          }
                        }}
                        className={`rounded-lg border p-2.5 text-xs space-y-1.5 transition-colors ${
                          isPicked
                            ? 'bg-[#1E5631]/45 border-[#4EF0D0]'
                            : placedEntry
                              ? 'bg-[#161B2C] border-[#F5A623]/45'
                              : 'bg-[#131826] border-[#EAE4D3]/15'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0">
                            <div className="font-bold text-[#EAE4D3] flex items-center gap-1.5">
                              <span>{CATEGORY_ICON[item.category]}</span>
                              <span className="truncate">{item.name}</span>
                            </div>
                            <p className="text-[11px] text-[#EAE4D3]/70 leading-snug mt-0.5">
                              {item.description}
                            </p>
                          </div>
                          <span className="shrink-0 font-mono text-[10px] px-1.5 py-0.5 rounded bg-[#080B14] border border-[#EAE4D3]/15 text-[#4EF0D0]">
                            {fp.w}×{fp.h}
                          </span>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-1.5 text-[10px] font-mono">
                          <div className="flex flex-wrap gap-1">
                            <span className="px-1.5 py-0.5 rounded bg-[#0F1423] text-[#EAE4D3]/70">
                              {SHOP_THEMES_BY_ID[item.themeTag]?.name ?? item.themeTag}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-[#0F1423] text-[#F5A623]">
                              +{item.ambienceBonus} Suasana
                            </span>
                            {placedEntry && (
                              <span className="px-1.5 py-0.5 rounded bg-[#1E5631]/70 text-[#4EF0D0]">
                                Di {ROOM_SHORT_LABEL[placedEntry.roomId]}
                              </span>
                            )}
                          </div>

                          {owned ? (
                            <button
                              type="button"
                              onClick={() => {
                                setSelectedCatalogId(isPicked ? null : item.id);
                                setSelectedPlacedUid(null);
                                setStatusMessage(
                                  isPicked
                                    ? 'Seleksi furnitur dibatalkan.'
                                    : `${item.name} siap ditaruh: klik petak grid atau tekan Enter.`
                                );
                              }}
                              className={`px-2.5 py-1 rounded font-bold inline-flex items-center gap-1 ${
                                isPicked
                                  ? 'bg-[#4EF0D0] text-[#0F1423]'
                                  : 'bg-[#1A3B3A] border border-[#4EF0D0]/50 text-[#4EF0D0]'
                              }`}
                            >
                              {isPicked && <Check className="w-3 h-3" aria-hidden="true" />}
                              <span>{placedEntry ? 'Pindah ke Grid' : 'Taruh di Grid'}</span>
                            </button>
                          ) : item.starsCost && item.starsCost > 0 ? (
                            <button
                              type="button"
                              disabled={starsWorkshop < item.starsCost}
                              onClick={() => buyFurniture(item.id)}
                              className="px-2.5 py-1 rounded bg-[#F5A623] text-[#0F1423] font-bold disabled:opacity-40"
                            >
                              Tukar ★{item.starsCost}
                            </button>
                          ) : item.cost > 0 ? (
                            <button
                              type="button"
                              disabled={money < item.cost}
                              onClick={() => buyFurniture(item.id)}
                              className="px-2.5 py-1 rounded bg-[#F5A623] text-[#0F1423] font-bold disabled:opacity-40"
                            >
                              Beli {formatRupiah(item.cost)}
                            </button>
                          ) : (
                            <span className="text-[#EAE4D3]/55 inline-flex items-center gap-1">
                              <Lock className="w-3 h-3" aria-hidden="true" />
                              <span>{item.unlockHint}</span>
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
