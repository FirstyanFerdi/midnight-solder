import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Compass,
  Lock,
  Palette,
  RotateCcw,
  Shirt,
  Sparkles,
  Wrench,
  X,
} from 'lucide-react';
import {
  COSMETICS_CATALOG,
  COSMETIC_COLOR_SWATCHES,
} from '../../data/cosmetics';
import {
  getToolModsForTool,
  getToolPatinaMeta,
  TOOL_MOD_SLOTS_PER_TOOL,
  WORKSHOP_STYLES,
} from '../../data/workshopStyles';
import { buildTechnicianPortraitSprite } from '../../engine/CosmeticEngine';
import { computeUnlockedToolMods } from '../../engine/WorkshopStyleEngine';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { CosmeticCategory, WorkbenchTool } from '../../types/game';
import { formatRupiah } from '../../utils/format';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';
import { SpriteIcon } from '../common/SpriteIcon';

interface TechnicianStyleModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type MainSectionTab = 'KOSMETIK' | 'GAYA' | 'ALAT';

const CATEGORIES: readonly { id: CosmeticCategory; label: string }[] = [
  { id: 'HAIR', label: 'Rambut' },
  { id: 'JACKET', label: 'Jaket' },
  { id: 'HAT', label: 'Topi' },
  { id: 'ACCESSORY', label: 'Aksesori' },
];

const ALL_TOOLS: readonly WorkbenchTool[] = [
  'SCREWDRIVER',
  'BRUSH',
  'MULTIMETER',
  'SOLDER',
  'DESOLDER_PUMP',
  'CABLE',
];

export function TechnicianStyleModal({ isOpen, onClose }: TechnicianStyleModalProps) {
  const money = useGameStore((s) => s.money);
  const level = useGameStore((s) => s.level);
  const cosmeticsUnlocked = useGameStore((s) => s.cosmeticsUnlocked);
  const equippedCosmetics = useGameStore((s) => s.equippedCosmetics);
  const buyOrEquipCosmetic = useGameStore((s) => s.buyOrEquipCosmetic);
  const updateCosmeticColor = useGameStore((s) => s.updateCosmeticColor);
  const resetToolLayout = useGameStore((s) => s.resetToolLayout);

  const workshopStyle = useGameStore((s) => s.workshopStyle);
  const setWorkshopStyle = useGameStore((s) => s.setWorkshopStyle);
  const toolLoadouts = useGameStore((s) => s.toolLoadouts);
  const unlockedToolMods = useGameStore((s) => s.unlockedToolMods);
  const toggleToolMod = useGameStore((s) => s.toggleToolMod);
  const renameToolLoadout = useGameStore((s) => s.renameToolLoadout);

  const [section, setSection] = useState<MainSectionTab>('KOSMETIK');
  const [tab, setTab] = useState<CosmeticCategory>('HAIR');
  const [selectedLoadoutTool, setSelectedLoadoutTool] = useState<WorkbenchTool>('SOLDER');
  const [toolNameDraft, setToolNameDraft] = useState('');
  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen, modalRef, onClose);

  useEffect(() => {
    setToolNameDraft(toolLoadouts?.[selectedLoadoutTool]?.customName ?? '');
  }, [selectedLoadoutTool, toolLoadouts, isOpen]);

  const portraitSprite = useMemo(
    () => buildTechnicianPortraitSprite(equippedCosmetics),
    [equippedCosmetics]
  );

  if (!isOpen) return null;

  const effectiveUnlockedMods = computeUnlockedToolMods(unlockedToolMods ?? [], level);
  const items = COSMETICS_CATALOG.filter((c) => c.category === tab);
  const currentEquippedId =
    tab === 'HAIR'
      ? equippedCosmetics.hair
      : tab === 'JACKET'
        ? equippedCosmetics.jacket
        : tab === 'HAT'
          ? equippedCosmetics.hat
          : equippedCosmetics.accessory;

  const colorKey: 'hairColor' | 'jacketColor' | 'hatColor' | null =
    tab === 'HAIR'
      ? 'hairColor'
      : tab === 'JACKET'
        ? 'jacketColor'
        : tab === 'HAT'
          ? 'hatColor'
          : null;

  const activeToolLoadout = toolLoadouts?.[selectedLoadoutTool] ?? {
    mods: [],
    usesCount: 0,
  };
  const activeToolPatina = getToolPatinaMeta(activeToolLoadout.usesCount ?? 0);
  const modsForTool = getToolModsForTool(selectedLoadoutTool);

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-label="Kustomisasi Gaya Teknisi, Jalur & Alat"
        className="w-full max-w-4xl max-h-[90vh] flex flex-col retro-panel rounded-xl border-2 border-[#F5A623] bg-[#0F1423] shadow-2xl animate-pop-in overflow-hidden"
      >
        <div className="flex items-start justify-between gap-3 px-6 py-4 border-b border-[#EAE4D3]/15 shrink-0">
          <div>
            <h2 className="text-lg font-bold text-[#F5A623] font-pixel-heading flex items-center gap-2">
              <Shirt className="w-5 h-5 text-[#4EF0D0]" />
              Gaya Teknisi, Jalur &amp; Loadout Alat
            </h2>
            <p className="text-xs text-[#EAE4D3]/75 mt-0.5">
              Kostum kosmetik murni, pilih 1 Gaya Bengkel aktif gratis, dan modifikasi hingga 2 slot per alat.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Panel Gaya Teknisi"
            className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded border border-[#EAE4D3]/25 hover:border-[#4EF0D0] text-[#EAE4D3]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Sub-navigasi 3 Tab Utama */}
        <div className="px-6 py-2.5 border-b border-[#EAE4D3]/10 bg-[#12182B] flex flex-wrap gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSection('KOSMETIK')}
            className={`min-h-[34px] px-3 py-1 rounded text-xs font-mono font-bold inline-flex items-center gap-1.5 border ${
              section === 'KOSMETIK'
                ? 'bg-[#4EF0D0] text-[#0F1423] border-[#4EF0D0]'
                : 'bg-[#161B2C] text-[#EAE4D3]/80 border-[#EAE4D3]/20 hover:border-[#4EF0D0]/50'
            }`}
          >
            <Shirt className="w-3.5 h-3.5" />
            <span>Kostum &amp; Meja</span>
          </button>
          <button
            type="button"
            onClick={() => setSection('GAYA')}
            className={`min-h-[34px] px-3 py-1 rounded text-xs font-mono font-bold inline-flex items-center gap-1.5 border ${
              section === 'GAYA'
                ? 'bg-[#F5A623] text-[#0F1423] border-[#F5A623]'
                : 'bg-[#161B2C] text-[#EAE4D3]/80 border-[#EAE4D3]/20 hover:border-[#F5A623]/50'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Gaya Bengkel (4 Jalur)</span>
          </button>
          <button
            type="button"
            onClick={() => setSection('ALAT')}
            className={`min-h-[34px] px-3 py-1 rounded text-xs font-mono font-bold inline-flex items-center gap-1.5 border ${
              section === 'ALAT'
                ? 'bg-[#C084FC] text-[#0F1423] border-[#C084FC]'
                : 'bg-[#161B2C] text-[#EAE4D3]/80 border-[#EAE4D3]/20 hover:border-[#C084FC]/50'
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            <span>Loadout Alat &amp; Patina</span>
          </button>
        </div>

        {section === 'KOSMETIK' && (
          <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 md:grid-cols-[220px_1fr] gap-4">
            {/* Cermin Potret Teknisi */}
            <div className="rounded-xl border border-[#4EF0D0]/35 bg-[#161B2C] p-4 flex flex-col items-center gap-3 text-center">
              <div className="w-28 h-28 rounded-xl bg-[#080B14] border-2 border-[#F5A623]/60 flex items-center justify-center shadow-inner">
                <SpriteIcon sprite={portraitSprite} scale={4} />
              </div>
              <div className="space-y-0.5">
                <div className="text-xs font-mono font-bold text-[#4EF0D0] inline-flex items-center gap-1">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Potret Teknisi</span>
                </div>
                <p className="text-[11px] text-[#EAE4D3]/70">
                  Kas: {formatRupiah(money)} · Terbuka: {cosmeticsUnlocked.length}/{COSMETICS_CATALOG.length}
                </p>
              </div>

              {colorKey && (
                <div className="w-full pt-2 border-t border-[#EAE4D3]/10 space-y-1.5 text-left">
                  <div className="text-[11px] font-mono text-[#F5A623] inline-flex items-center gap-1">
                    <Palette className="w-3 h-3" />
                    <span>Warna Pilihan:</span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {COSMETIC_COLOR_SWATCHES.map((sw) => {
                      const active = equippedCosmetics[colorKey] === sw.hex;
                      return (
                        <button
                          key={sw.hex}
                          type="button"
                          title={sw.label}
                          aria-label={`Warna ${sw.label}`}
                          onClick={() => updateCosmeticColor(colorKey, sw.hex)}
                          className={`w-6 h-6 rounded border-2 ${
                            active ? 'border-white scale-110' : 'border-black/50'
                          }`}
                          style={{ backgroundColor: sw.hex }}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={resetToolLayout}
                className="mt-auto w-full py-1.5 px-2.5 rounded bg-[#0F1423] border border-[#EAE4D3]/20 text-[11px] font-mono text-[#EAE4D3]/80 hover:border-[#4EF0D0] inline-flex items-center justify-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Urutan Rak Alat</span>
              </button>
            </div>

            {/* Katalog Kosmetik */}
            <div className="space-y-3">
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setTab(c.id)}
                    className={`min-h-[32px] px-3 py-1 rounded text-xs font-mono border ${
                      tab === c.id
                        ? 'bg-[#F5A623] text-[#0F1423] border-[#F5A623] font-bold'
                        : 'bg-[#161B2C] text-[#EAE4D3]/80 border-[#EAE4D3]/20 hover:border-[#4EF0D0]/50'
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {items.map((item) => {
                  const unlocked = cosmeticsUnlocked.includes(item.id);
                  const equipped = currentEquippedId === item.id;
                  return (
                    <div
                      key={item.id}
                      className={`rounded-lg border p-3 flex flex-col justify-between gap-2 ${
                        equipped
                          ? 'bg-[#1A3B3A] border-[#4EF0D0]'
                          : 'bg-[#161B2C] border-[#EAE4D3]/15'
                      }`}
                    >
                      <div>
                        <div className="flex items-start justify-between gap-2">
                          <span className="text-xs font-bold text-[#EAE4D3]">{item.name}</span>
                          {equipped && <Check className="w-4 h-4 text-[#4EF0D0] shrink-0" />}
                        </div>
                        <p className="text-[11px] text-[#EAE4D3]/70 mt-1">{item.description}</p>
                      </div>
                      <button
                        type="button"
                        disabled={equipped}
                        onClick={() => buyOrEquipCosmetic(item.id)}
                        className={`w-full py-1.5 rounded text-xs font-bold ${
                          equipped
                            ? 'bg-[#1E5631]/60 text-[#4EF0D0] border border-[#4EF0D0]/40'
                            : unlocked
                              ? 'bg-[#4EF0D0] text-[#0F1423] hover:brightness-110'
                              : 'bg-[#F5A623] text-[#0F1423] hover:brightness-110'
                        }`}
                      >
                        {equipped
                          ? 'Sedang Dipakai'
                          : unlocked
                            ? 'Pakai'
                            : `Buka (${formatRupiah(item.price)})`}
                      </button>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {section === 'GAYA' && (
          <div className="flex-1 overflow-y-auto p-5 space-y-4">
            <div className="flex items-center justify-between gap-3 rounded-lg border border-[#EAE4D3]/15 bg-[#161B2C] px-4 py-2.5 text-xs">
              <div>
                <span className="font-mono font-bold text-[#F5A623]">
                  Level Bengkel Saat Ini: Lv.{level}
                </span>
                <p className="text-[11px] text-[#EAE4D3]/75">
                  Pilih 1 Gaya Bengkel aktif secara gratis kapan saja di Persiapan Sore. Perk terbuka otomatis mengikuti Level Bengkel.
                </p>
              </div>
              {workshopStyle && (
                <button
                  type="button"
                  onClick={() => setWorkshopStyle(null)}
                  className="px-3 py-1.5 rounded border border-[#EAE4D3]/25 text-[11px] font-mono hover:border-[#F5A623] shrink-0"
                >
                  Pakai Standar
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {WORKSHOP_STYLES.map((st) => {
                const isActive = workshopStyle === st.id;
                const unlockedPerkCount = st.perks.filter((p) => level >= p.minLevel).length;
                return (
                  <div
                    key={st.id}
                    style={isActive ? { borderColor: st.accentHex } : undefined}
                    className={`rounded-xl border-2 p-4 flex flex-col gap-3 ${
                      isActive ? 'bg-[#18213A]' : 'bg-[#161B2C] border-[#EAE4D3]/15'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="text-sm font-bold flex items-center gap-1.5" style={{ color: st.accentHex }}>
                          <span>{st.name}</span>
                          <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#080B14] text-[#EAE4D3]/80">
                            {unlockedPerkCount}/{st.perks.length} Perk Aktif
                          </span>
                        </div>
                        <p className="text-[11px] font-mono text-[#EAE4D3]/80 mt-0.5">
                          "{st.tagline}"
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setWorkshopStyle(isActive ? null : st.id)}
                        className={`px-3 py-1 rounded text-xs font-bold shrink-0 ${
                          isActive
                            ? 'bg-[#1E5631] text-[#4EF0D0] border border-[#4EF0D0]/50'
                            : 'bg-[#F5A623] text-[#0F1423] hover:brightness-110'
                        }`}
                      >
                        {isActive ? 'Aktif' : 'Pilih'}
                      </button>
                    </div>
                    <p className="text-xs text-[#EAE4D3]/75">{st.description}</p>
                    <div className="space-y-1.5 border-t border-[#EAE4D3]/10 pt-2">
                      {st.perks.map((perk) => {
                        const unlocked = level >= perk.minLevel;
                        return (
                          <div
                            key={perk.id}
                            className={`rounded px-2.5 py-1.5 text-[11px] flex items-start justify-between gap-2 ${
                              unlocked
                                ? 'bg-[#0F1423] text-[#EAE4D3]'
                                : 'bg-[#080B14]/60 text-[#EAE4D3]/45'
                            }`}
                          >
                            <div>
                              <span className="font-bold">
                                #{perk.rank} {perk.name}:
                              </span>{' '}
                              <span>{perk.description}</span>
                            </div>
                            <span className="font-mono text-[10px] shrink-0">
                              {unlocked ? '✓' : `Lv.${perk.minLevel}`}
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {section === 'ALAT' && (
          <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 md:grid-cols-[230px_1fr] gap-4">
            {/* Daftar 6 Alat + Patina */}
            <div className="space-y-2">
              <div className="text-[11px] font-mono uppercase text-[#4EF0D0]">
                Pilih Alat Meja Kerja
              </div>
              {ALL_TOOLS.map((tool) => {
                const cfg = toolLoadouts?.[tool];
                const meta = ID_STRINGS.workbench.tools[tool];
                const pat = getToolPatinaMeta(cfg?.usesCount ?? 0);
                const selected = selectedLoadoutTool === tool;
                return (
                  <button
                    key={tool}
                    type="button"
                    onClick={() => setSelectedLoadoutTool(tool)}
                    className={`w-full text-left rounded-lg border px-3 py-2 transition-colors ${
                      selected
                        ? 'bg-[#1D2842] border-[#C084FC]'
                        : 'bg-[#161B2C] border-[#EAE4D3]/15 hover:border-[#4EF0D0]/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-[#EAE4D3] truncate">
                        {cfg?.customName || meta.name}
                      </span>
                      <span className="text-[10px] font-mono text-[#4EF0D0]">
                        {cfg?.mods?.length ?? 0}/{TOOL_MOD_SLOTS_PER_TOOL}
                      </span>
                    </div>
                    <div className="text-[10px] font-mono mt-0.5" style={{ color: pat.badgeHex }}>
                      {pat.label} ({cfg?.usesCount ?? 0}x)
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Detail Alat Terpilih: Nama + Patina + 2 Slot Mod */}
            <div className="space-y-4">
              <div className="rounded-xl border border-[#EAE4D3]/15 bg-[#161B2C] p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <div className="text-sm font-bold text-[#F5A623]">
                      {activeToolLoadout.customName ||
                        ID_STRINGS.workbench.tools[selectedLoadoutTool].name}
                    </div>
                    <div
                      className="text-xs font-mono mt-0.5"
                      style={{ color: activeToolPatina.badgeHex }}
                    >
                      Patina: {activeToolPatina.label} — {activeToolPatina.description}
                    </div>
                  </div>
                </div>

                {/* Penamaan Kustom */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#EAE4D3]/10">
                  <label
                    htmlFor="tool-custom-name"
                    className="text-xs font-mono text-[#EAE4D3]/80"
                  >
                    Julukan Alat:
                  </label>
                  <input
                    id="tool-custom-name"
                    type="text"
                    maxLength={24}
                    value={toolNameDraft}
                    onChange={(e) => setToolNameDraft(e.target.value)}
                    placeholder={ID_STRINGS.workbench.tools[selectedLoadoutTool].name}
                    className="flex-1 min-w-[160px] rounded bg-[#080B14] border border-[#EAE4D3]/25 px-2.5 py-1 text-xs text-[#EAE4D3]"
                  />
                  <button
                    type="button"
                    onClick={() => renameToolLoadout(selectedLoadoutTool, toolNameDraft)}
                    className="px-3 py-1 rounded bg-[#4EF0D0] text-[#0F1423] text-xs font-bold hover:brightness-110"
                  >
                    Simpan Nama
                  </button>
                </div>
              </div>

              {/* Slot Modifikasi Alat */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="text-[#4EF0D0]">
                    Modifikasi Alat ({activeToolLoadout.mods.length}/{TOOL_MOD_SLOTS_PER_TOOL} slot terpasang)
                  </span>
                  <span className="text-[#EAE4D3]/60 text-[11px]">
                    Setiap mod memberi karakter &amp; trade-off
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {modsForTool.map((mod) => {
                    const isUnlocked = effectiveUnlockedMods.includes(mod.id);
                    const isEquipped = activeToolLoadout.mods.includes(mod.id);
                    return (
                      <div
                        key={mod.id}
                        className={`rounded-lg border p-3 flex flex-col justify-between gap-2 ${
                          isEquipped
                            ? 'bg-[#1A3B3A] border-[#4EF0D0]'
                            : 'bg-[#161B2C] border-[#EAE4D3]/15'
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-[#EAE4D3]">{mod.name}</span>
                            {!isUnlocked && <Lock className="w-3.5 h-3.5 text-[#EAE4D3]/45" />}
                            {isEquipped && <Check className="w-4 h-4 text-[#4EF0D0]" />}
                          </div>
                          <p className="text-[11px] text-[#EAE4D3]/75">{mod.description}</p>
                          <div className="text-[10px] font-mono text-[#7CD689]">+ {mod.upsideText}</div>
                          <div className="text-[10px] font-mono text-[#F5A623]">- {mod.tradeOffText}</div>
                        </div>
                        <button
                          type="button"
                          disabled={!isUnlocked}
                          onClick={() => toggleToolMod(selectedLoadoutTool, mod.id)}
                          className={`w-full py-1.5 rounded text-xs font-bold ${
                            !isUnlocked
                              ? 'bg-[#080B14] text-[#EAE4D3]/45 border border-[#EAE4D3]/10 cursor-not-allowed'
                              : isEquipped
                                ? 'bg-[#1E5631]/80 text-[#4EF0D0] border border-[#4EF0D0]/50'
                                : 'bg-[#C084FC] text-[#0F1423] hover:brightness-110'
                          }`}
                        >
                          {!isUnlocked
                            ? mod.unlockHint
                            : isEquipped
                              ? 'Lepas Mod'
                              : 'Pasang Mod'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
