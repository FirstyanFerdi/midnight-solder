import { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Hammer,
  Lock,
  PackageCheck,
  Play,
  Sparkles,
  Store,
  X,
} from 'lucide-react';
import { CRAFT_SPRITE_BY_ID } from '../../art/sprites/craftSprites';
import { BLUEPRINTS, BLUEPRINTS_BY_ID, CraftBlueprint } from '../../data/blueprints';
import { COMPONENT_CATALOG } from '../../data/components';
import { CRAFTING_BALANCE } from '../../data/balance';
import { CRAFT_MOD_CATALOG, hasMaterialsForBlueprint } from '../../engine/CraftingEngine';
import { useGameStore } from '../../store/useGameStore';
import { ComponentKey, CraftModId, MiniGameResult, RepairModule } from '../../types/game';
import { formatRupiah } from '../../utils/format';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';
import { SpriteIcon } from '../common/SpriteIcon';
import { getMiniGameDefinition } from '../minigames/core/MiniGameRegistry';
import { MiniGameShell } from '../minigames/core/MiniGameShell';

interface CraftBenchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function CraftBenchModal({ isOpen, onClose }: CraftBenchModalProps) {
  const day = useGameStore((s) => s.day);
  const seed = useGameStore((s) => s.seed);
  const inventory = useGameStore((s) => s.inventory);
  const rareParts = useGameStore((s) => s.rareParts);
  const blueprintsUnlocked = useGameStore((s) => s.blueprintsUnlocked);
  const craftedItems = useGameStore((s) => s.craftedItems);
  const craftedAlbumIds = useGameStore((s) => s.craftedAlbumIds);
  const displayShelf = useGameStore((s) => s.displayShelf);
  const displaySoldTonight = useGameStore((s) => s.displaySoldTonight);
  const activeCraftBuffIds = useGameStore((s) => s.activeCraftBuffIds);
  const completeCraftProject = useGameStore((s) => s.completeCraftProject);
  const placeCraftOnDisplayShelf = useGameStore((s) => s.placeCraftOnDisplayShelf);
  const removeCraftFromDisplayShelf = useGameStore((s) => s.removeCraftFromDisplayShelf);
  const applyCraftMod = useGameStore((s) => s.applyCraftMod);
  const toggleEquipCraftBuff = useGameStore((s) => s.toggleEquipCraftBuff);

  const [tab, setTab] = useState<'BLUEPRINTS' | 'SHELF'>('BLUEPRINTS');
  const [selectedBpId, setSelectedBpId] = useState<string>(BLUEPRINTS[0]?.id ?? 'bp_radio_kristal');

  // Sesi perakitan langkah demi langkah
  const [activeProject, setActiveProject] = useState<{
    bp: CraftBlueprint;
    stepIdx: number;
    scores: number[];
    moduleSeedBase: number;
    awaitingAdvance: boolean;
  } | null>(null);
  const [stepModalOpen, setStepModalOpen] = useState(false);

  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen && !stepModalOpen, modalRef, onClose);

  const selectedBp = useMemo(
    () => BLUEPRINTS_BY_ID[selectedBpId] ?? BLUEPRINTS[0],
    [selectedBpId]
  );

  if (!isOpen) return null;

  const canCraftSelected = selectedBp
    ? blueprintsUnlocked.includes(selectedBp.id) &&
      hasMaterialsForBlueprint(selectedBp, inventory, rareParts)
    : false;

  const handleStartProject = (bp: CraftBlueprint) => {
    if (!blueprintsUnlocked.includes(bp.id)) return;
    if (!hasMaterialsForBlueprint(bp, inventory, rareParts)) return;
    setActiveProject({
      bp,
      stepIdx: 0,
      scores: [],
      moduleSeedBase: seed + day * 409 + craftedItems.length * 37,
      awaitingAdvance: false,
    });
    setStepModalOpen(true);
  };

  const activeModuleDef = activeProject
    ? getMiniGameDefinition(activeProject.bp.modules[activeProject.stepIdx])
    : undefined;

  const activeStepModule: RepairModule | null =
    activeProject && activeModuleDef
      ? {
          id: `craft_step_${activeProject.bp.id}_${activeProject.stepIdx}`,
          label: `Rakitan · ${activeProject.bp.shortName} (${activeProject.stepIdx + 1}/${activeProject.bp.modules.length})`,
          type: activeModuleDef.id,
          variant: activeModuleDef.variants[0]?.id ?? 'CLASSIC',
          moduleSeed: activeProject.moduleSeedBase + activeProject.stepIdx * 101,
          position: { x: 50, y: 50 },
          requiredPart:
            activeModuleDef.id === 'COMPONENT_SWAP'
              ? (Object.keys(activeProject.bp.materials)[0] as ComponentKey | undefined) ??
                'capacitor'
              : undefined,
          difficulty: activeProject.bp.modules.length >= 3 ? 2 : 1,
          isDiagnosed: true,
          isCompleted: false,
          accuracyScore: 0,
        }
      : null;

  const handleStepComplete = (result: MiniGameResult) => {
    setActiveProject((prev) => {
      if (!prev) return null;
      const nextScores = [...prev.scores, result.accuracy];
      const nextIdx = prev.stepIdx + 1;
      if (nextIdx >= prev.bp.modules.length) {
        completeCraftProject(prev.bp.id, nextScores);
        setTab('SHELF');
        return null;
      }
      return {
        ...prev,
        stepIdx: nextIdx,
        scores: nextScores,
        awaitingAdvance: true,
      };
    });
  };

  const shelfUids = new Set(displayShelf.map((s) => s.craftedUid));

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label="Bangku Proyek — Proyek Rakitan Bengkel"
        className="w-full max-w-5xl max-h-[92vh] flex flex-col retro-panel rounded-xl border-2 border-[#4EF0D0] bg-[#0F1423] shadow-2xl animate-pop-in overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#EAE4D3]/15 shrink-0">
          <div>
            <h2 className="text-lg font-bold text-[#F5A623] flex items-center gap-2 font-pixel-heading">
              <Hammer className="w-5 h-5 text-[#4EF0D0]" />
              Bangku Proyek &amp; Rak Pajangan
            </h2>
            <p className="text-xs text-[#EAE4D3]/75 mt-0.5">
              Rakit barang unik dari cetak biru ({craftedAlbumIds.length}/{BLUEPRINTS.length} karya),
              pajang di konter (maks 2 terjual/malam), atau jadikan hadiah &amp; alat bantu.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Bangku Proyek"
            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded border border-[#EAE4D3]/25 hover:border-[#4EF0D0] text-[#EAE4D3]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div
          className="px-6 py-2.5 bg-[#161B2C] border-b border-[#EAE4D3]/10 flex flex-wrap items-center justify-between gap-2 shrink-0"
          role="tablist"
        >
          <div className="flex items-center gap-2">
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'BLUEPRINTS'}
              onClick={() => setTab('BLUEPRINTS')}
              className={`min-h-[32px] px-3 py-1 rounded text-xs font-mono border inline-flex items-center gap-1.5 ${
                tab === 'BLUEPRINTS'
                  ? 'bg-[#4EF0D0] text-[#0F1423] border-[#4EF0D0] font-bold'
                  : 'bg-[#0F1423] text-[#EAE4D3]/80 border-[#EAE4D3]/20'
              }`}
            >
              <Hammer className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Cetak Biru ({blueprintsUnlocked.length}/{BLUEPRINTS.length})</span>
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={tab === 'SHELF'}
              onClick={() => setTab('SHELF')}
              className={`min-h-[32px] px-3 py-1 rounded text-xs font-mono border inline-flex items-center gap-1.5 ${
                tab === 'SHELF'
                  ? 'bg-[#F5A623] text-[#0F1423] border-[#F5A623] font-bold'
                  : 'bg-[#0F1423] text-[#EAE4D3]/80 border-[#EAE4D3]/20'
              }`}
            >
              <Store className="w-3.5 h-3.5" aria-hidden="true" />
              <span>
                Rak Pajangan ({displayShelf.length}/{CRAFTING_BALANCE.maxDisplayShelfSlots}) · Tas (
                {craftedItems.length})
              </span>
            </button>
          </div>
          <span className="text-[11px] font-mono text-[#EAE4D3]/65">
            Terjual malam ini: {displaySoldTonight}/{CRAFTING_BALANCE.maxDisplaySalesPerNight}
          </span>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5">
          {tab === 'BLUEPRINTS' ? (
            <div className="grid grid-cols-1 lg:grid-cols-[1.2fr_1fr] gap-4">
              {/* Daftar Cetak Biru */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-[60vh] overflow-y-auto pr-1">
                {BLUEPRINTS.map((bp) => {
                  const unlocked = blueprintsUnlocked.includes(bp.id);
                  const hasMat = hasMaterialsForBlueprint(bp, inventory, rareParts);
                  const everCrafted = craftedAlbumIds.includes(bp.id);
                  const isSel = selectedBp.id === bp.id;
                  const sprite = CRAFT_SPRITE_BY_ID[bp.spriteId];

                  return (
                    <button
                      key={bp.id}
                      type="button"
                      onClick={() => setSelectedBpId(bp.id)}
                      className={`text-left p-2.5 rounded-lg border transition-colors flex items-start gap-2.5 ${
                        isSel
                          ? 'bg-[#1A3B3A] border-[#4EF0D0]'
                          : unlocked
                            ? 'bg-[#161B2C] border-[#EAE4D3]/20 hover:border-[#F5A623]'
                            : 'bg-[#121622] border-[#EAE4D3]/10 opacity-75'
                      }`}
                    >
                      <div className="w-10 h-10 rounded bg-[#0F1423] border border-[#EAE4D3]/15 shrink-0 flex items-center justify-center">
                        {sprite ? <SpriteIcon sprite={sprite} scale={2} /> : null}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-[#EAE4D3] truncate">
                            {bp.shortName}
                          </span>
                          {!unlocked ? (
                            <Lock className="w-3 h-3 text-[#EAE4D3]/50 shrink-0" />
                          ) : everCrafted ? (
                            <CheckCircle2 className="w-3.5 h-3.5 text-[#4EF0D0] shrink-0" />
                          ) : null}
                        </div>
                        <div className="text-[10px] font-mono text-[#F5A623] mt-0.5">
                          Jual ~{formatRupiah(bp.baseSellPrice)} · {bp.modules.length} langkah
                        </div>
                        <div className="text-[10px] font-mono mt-0.5 text-[#EAE4D3]/65">
                          {unlocked
                            ? hasMat
                              ? 'Bahan siap dirakit'
                              : 'Komponen kurang'
                            : bp.unlockRule.label}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>

              {/* Detail Blueprint & Panel Rakit */}
              {selectedBp && (
                <div className="rounded-xl border border-[#F5A623]/40 bg-[#161B2C] p-4 flex flex-col justify-between gap-3">
                  <div className="space-y-3">
                    <div className="flex items-start gap-3">
                      <div className="w-14 h-14 rounded-lg bg-[#0F1423] border border-[#4EF0D0]/35 flex items-center justify-center shrink-0">
                        {CRAFT_SPRITE_BY_ID[selectedBp.spriteId] && (
                          <SpriteIcon sprite={CRAFT_SPRITE_BY_ID[selectedBp.spriteId]} scale={3} />
                        )}
                      </div>
                      <div className="min-w-0">
                        <h3 className="text-sm font-bold text-[#F5A623]">{selectedBp.name}</h3>
                        <p className="text-xs text-[#EAE4D3]/85 mt-0.5">{selectedBp.tagline}</p>
                      </div>
                    </div>

                    <p className="text-[11px] italic text-[#EAE4D3]/70 border-l-2 border-[#4EF0D0]/40 pl-2.5">
                      "{selectedBp.loreNote}"
                    </p>

                    <div className="rounded-lg bg-[#0F1423] border border-[#EAE4D3]/15 p-3 space-y-2">
                      <div className="text-[11px] font-mono text-[#4EF0D0] font-bold">
                        Bahan yang Dibutuhkan:
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {Object.entries(selectedBp.materials).map(([k, qty]) => {
                          const key = k as ComponentKey;
                          const owned = inventory[key] ?? 0;
                          const need = qty ?? 0;
                          const ok = owned >= need;
                          return (
                            <span
                              key={key}
                              className={`px-2 py-0.5 rounded text-[11px] font-mono border ${
                                ok
                                  ? 'border-[#4EF0D0]/40 bg-[#1E5631]/40 text-[#EAE4D3]'
                                  : 'border-[#E05A47]/50 bg-[#521C29]/40 text-[#FFB3A7]'
                              }`}
                            >
                              {COMPONENT_CATALOG[key].shortName}: {owned}/{need}
                            </span>
                          );
                        })}
                        {(selectedBp.rarePartsRequired ?? 0) > 0 && (
                          <span
                            className={`px-2 py-0.5 rounded text-[11px] font-mono border ${
                              rareParts >= (selectedBp.rarePartsRequired ?? 0)
                                ? 'border-[#F5A623]/50 bg-[#1E5631]/40 text-[#FFE099]'
                                : 'border-[#E05A47]/50 bg-[#521C29]/40 text-[#FFB3A7]'
                            }`}
                          >
                            Langka (K=100): {rareParts}/{selectedBp.rarePartsRequired}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="rounded-lg bg-[#0F1423] border border-[#EAE4D3]/15 p-3 space-y-1.5">
                      <div className="text-[11px] font-mono text-[#F5A623] font-bold">
                        Tahap Perakitan ({selectedBp.modules.length} Modul):
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedBp.modules.map((mType, i) => {
                          const def = getMiniGameDefinition(mType);
                          return (
                            <span
                              key={`${mType}_${i}`}
                              className="px-2 py-0.5 rounded bg-[#1A3B3A] text-[#4EF0D0] text-[10px] font-mono"
                            >
                              {i + 1}. {def?.displayName ?? mType}
                            </span>
                          );
                        })}
                      </div>
                    </div>

                    {selectedBp.benchBuff && (
                      <div className="rounded-lg border border-[#4EF0D0]/35 bg-[#1A3B3A]/45 p-2.5 text-[11px]">
                        <div className="font-mono font-bold text-[#4EF0D0] flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5" />
                          Efek Alat Bantu: {selectedBp.benchBuff.label}
                        </div>
                        <div className="text-[#EAE4D3]/80 mt-0.5">
                          {selectedBp.benchBuff.description}
                        </div>
                      </div>
                    )}
                  </div>

                  {!blueprintsUnlocked.includes(selectedBp.id) ? (
                    <div className="rounded-lg border border-[#EAE4D3]/15 bg-[#0F1423] px-3 py-2.5 text-xs font-mono text-[#EAE4D3]/65 text-center">
                      Terkunci · Buka via: {selectedBp.unlockRule.label}
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!canCraftSelected}
                      onClick={() => handleStartProject(selectedBp)}
                      className={`w-full py-2.5 px-4 rounded-lg font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors ${
                        canCraftSelected
                          ? 'bg-[#4EF0D0] text-[#0F1423] hover:brightness-110'
                          : 'bg-[#2C353D] text-[#EAE4D3]/45 cursor-not-allowed'
                      }`}
                    >
                      <Play className="w-4 h-4" />
                      <span>
                        {canCraftSelected
                          ? `Rakit ${selectedBp.shortName} (${selectedBp.modules.length} Modul)`
                          : 'Stok Komponen Belum Cukup'}
                      </span>
                    </button>
                  )}
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {/* 3 Slot Rak Pajangan */}
              <div>
                <h3 className="text-xs font-mono uppercase tracking-wider text-[#F5A623] mb-2">
                  Slot Rak Pajangan Konter (Maks 3 Barang · Terjual maks 2/malam)
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {[0, 1, 2].map((slotIdx) => {
                    const entry = displayShelf.find((s) => s.slotIdx === slotIdx);
                    const item = entry
                      ? craftedItems.find((it) => it.uid === entry.craftedUid)
                      : undefined;
                    const bp = item ? BLUEPRINTS_BY_ID[item.blueprintId] : undefined;
                    const sprite = bp ? CRAFT_SPRITE_BY_ID[bp.spriteId] : undefined;

                    return (
                      <div
                        key={slotIdx}
                        className="rounded-xl border border-[#F5A623]/35 bg-[#161B2C] p-3 flex flex-col justify-between gap-2 min-h-[112px]"
                      >
                        <div className="text-[10px] font-mono text-[#EAE4D3]/55">
                          Slot Pajangan #{slotIdx + 1}
                        </div>
                        {item ? (
                          <>
                            <div className="flex items-center gap-2.5">
                              {sprite && (
                                <div className="w-10 h-10 rounded bg-[#0F1423] border border-[#4EF0D0]/30 flex items-center justify-center shrink-0">
                                  <SpriteIcon sprite={sprite} scale={2} />
                                </div>
                              )}
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-[#EAE4D3] truncate">
                                  {item.name}
                                </div>
                                <div className="text-[11px] font-mono text-[#4EF0D0]">
                                  {item.qualityTier} · {formatRupiah(item.sellPrice)}
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeCraftFromDisplayShelf(item.uid)}
                              className="w-full py-1 rounded bg-[#0F1423] border border-[#EAE4D3]/20 text-[11px] font-mono text-[#EAE4D3]/80 hover:border-[#F5A623]"
                            >
                              Turunkan dari Rak
                            </button>
                          </>
                        ) : (
                          <div className="text-xs text-[#EAE4D3]/45 italic text-center my-auto">
                            Slot kosong — pajang hasil rakitan di bawah
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Tas Rakitan Siap Dipajang */}
              <div>
                <h3 className="text-xs font-mono uppercase tracking-wider text-[#4EF0D0] mb-2">
                  Hasil Rakitan di Tas ({craftedItems.length})
                </h3>
                {craftedItems.length === 0 ? (
                  <div className="rounded-lg border border-[#EAE4D3]/15 bg-[#161B2C] p-4 text-xs text-[#EAE4D3]/65 text-center">
                    Belum ada rakitan jadi. Rakit satu dari tab Cetak Biru!
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {craftedItems.map((it) => {
                      const bp = BLUEPRINTS_BY_ID[it.blueprintId];
                      const sprite = bp ? CRAFT_SPRITE_BY_ID[bp.spriteId] : undefined;
                      const onShelf = shelfUids.has(it.uid);
                      const buffActive = Boolean(
                        bp?.benchBuff && activeCraftBuffIds.includes(bp.id)
                      );
                      return (
                        <div
                          key={it.uid}
                          className="rounded-lg border border-[#EAE4D3]/15 bg-[#161B2C] p-3 flex flex-col justify-between gap-2"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              {sprite && (
                                <div className="w-9 h-9 rounded bg-[#0F1423] flex items-center justify-center shrink-0">
                                  <SpriteIcon sprite={sprite} scale={2} />
                                </div>
                              )}
                              <div className="min-w-0">
                                <div className="text-xs font-bold text-[#EAE4D3] truncate flex items-center gap-1">
                                  <span>{it.name}</span>
                                  {it.mod && (
                                    <span className="px-1 py-0.2 rounded bg-[#4EF0D0]/20 text-[#4EF0D0] text-[9px] font-mono">
                                      {CRAFT_MOD_CATALOG[it.mod].badge}
                                    </span>
                                  )}
                                </div>
                                <div className="text-[10px] font-mono text-[#F5A623]">
                                  {it.qualityTier} ({it.qualityScore}%) ·{' '}
                                  {formatRupiah(it.sellPrice)}
                                </div>
                              </div>
                            </div>
                            <button
                              type="button"
                              disabled={onShelf}
                              onClick={() => placeCraftOnDisplayShelf(it.uid)}
                              className={`px-2.5 py-1.5 rounded text-[11px] font-bold shrink-0 inline-flex items-center gap-1 ${
                                onShelf
                                  ? 'bg-[#1E5631]/60 text-[#4EF0D0] border border-[#4EF0D0]/40'
                                  : 'bg-[#F5A623] text-[#0F1423] hover:brightness-110'
                              }`}
                            >
                              <PackageCheck className="w-3.5 h-3.5" />
                              <span>{onShelf ? 'Dipajang' : 'Pajang'}</span>
                            </button>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-1.5 pt-1.5 border-t border-[#EAE4D3]/10">
                            <div className="flex flex-wrap items-center gap-1">
                              {(['LED_WARNA', 'STIKER_KUSTOM', 'BIP_KUSTOM'] as CraftModId[]).map(
                                (modId) => {
                                  const applied = it.mod === modId;
                                  return (
                                    <button
                                      key={modId}
                                      type="button"
                                      disabled={applied}
                                      onClick={() => applyCraftMod(it.uid, modId)}
                                      className={`px-1.5 py-0.5 rounded text-[10px] font-mono border ${
                                        applied
                                          ? 'bg-[#4EF0D0]/20 border-[#4EF0D0] text-[#4EF0D0]'
                                          : 'bg-[#0F1423] border-[#EAE4D3]/20 text-[#EAE4D3]/75 hover:border-[#F5A623]'
                                      }`}
                                      title={`${CRAFT_MOD_CATALOG[modId].name} (${formatRupiah(CRAFTING_BALANCE.modCost)})`}
                                    >
                                      {CRAFT_MOD_CATALOG[modId].badge}
                                      {applied ? '✓' : ' +8rb'}
                                    </button>
                                  );
                                }
                              )}
                            </div>

                            {bp?.benchBuff && (
                              <button
                                type="button"
                                onClick={() => toggleEquipCraftBuff(bp.id)}
                                className={`px-2 py-0.5 rounded text-[10px] font-mono border ${
                                  buffActive
                                    ? 'bg-[#1E5631] border-[#4EF0D0] text-[#4EF0D0] font-bold'
                                    : 'bg-[#0F1423] border-[#EAE4D3]/20 text-[#EAE4D3]/75 hover:border-[#4EF0D0]'
                                }`}
                                title={bp.benchBuff.description}
                              >
                                {buffActive ? 'Alat Bantu Aktif' : 'Pasang Alat'}
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Peluncur Mini-Game Beruntun untuk Perakitan */}
      {stepModalOpen && activeProject && activeModuleDef && activeStepModule && (
        <MiniGameShell
          key={`${activeProject.bp.id}_step_${activeProject.stepIdx}`}
          definition={activeModuleDef}
          module={activeStepModule}
          isPractice={true}
          onComplete={handleStepComplete}
          onClose={() => {
            setActiveProject((cur) => {
              if (!cur) {
                setStepModalOpen(false);
                return null;
              }
              if (cur.awaitingAdvance) {
                return { ...cur, awaitingAdvance: false };
              }
              // Ditutup paksa oleh pemain sebelum selesai -> batalkan bersih
              setStepModalOpen(false);
              return null;
            });
          }}
        />
      )}
    </div>
  );
}
