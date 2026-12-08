import { useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Compass,
  HelpCircle,
  Play,
  RotateCcw,
  Sparkles,
  Star,
  Wrench,
  X,
} from 'lucide-react';
import { COMMISSION_BALANCE, COMPONENT_PACK_SIZE, COMPONENT_PRICES } from '../../data/balance';
import { COMMISSIONS_BY_ID } from '../../data/commissions';
import {
  COMMISSION_ADDONS,
  COMMISSION_ATTR_LABELS,
  COMMISSION_CASINGS,
  COMMISSION_CORE_COMPONENTS,
  COMMISSION_MODULES,
  COMMISSION_MODULES_BY_TYPE,
} from '../../data/commissionParts';
import { COMPONENT_CATALOG } from '../../data/components';
import {
  calculateDesignCost,
  calculateCommissionPayout,
  previewCommissionAttributes,
} from '../../engine/CommissionEngine';
import { useGameStore } from '../../store/useGameStore';
import {
  CommissionDesignDraft,
  CommissionPartGrade,
  ComponentKey,
  MiniGameResult,
  MiniGameType,
  ProductAttributeKey,
  RepairModule,
} from '../../types/game';
import { formatRupiah } from '../../utils/format';
import { useModalFocusTrap } from '../../utils/useModalFocusTrap';
import { getMiniGameDefinition } from '../minigames/core/MiniGameRegistry';
import { MiniGameShell } from '../minigames/core/MiniGameShell';

interface CommissionDesignModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const ATTR_ORDER: ProductAttributeKey[] = ['DAYA', 'TAHAN', 'JELAS', 'MUDAH', 'GAYA'];

const ATTR_BAR_COLORS: Record<ProductAttributeKey, string> = {
  DAYA: 'bg-[#F5A623]',
  TAHAN: 'bg-[#4EF0D0]',
  JELAS: 'bg-[#7AD6F0]',
  MUDAH: 'bg-[#8FD694]',
  GAYA: 'bg-[#E996C8]',
};

export function CommissionDesignModal({ isOpen, onClose }: CommissionDesignModalProps) {
  const day = useGameStore((s) => s.day);
  const money = useGameStore((s) => s.money);
  const seed = useGameStore((s) => s.seed);
  const inventory = useGameStore((s) => s.inventory);
  const rareParts = useGameStore((s) => s.rareParts);
  const perks = useGameStore((s) => s.perks);
  const activeCommissions = useGameStore((s) => s.activeCommissions);
  const askCommissionClarification = useGameStore((s) => s.askCommissionClarification);
  const startCommissionDesign = useGameStore((s) => s.startCommissionDesign);
  const recordCommissionModuleResult = useGameStore((s) => s.recordCommissionModuleResult);
  const deliverCommissionOrder = useGameStore((s) => s.deliverCommissionOrder);
  const startFreeCommissionRevision = useGameStore((s) => s.startFreeCommissionRevision);

  const [selectedId, setSelectedId] = useState<string>(activeCommissions[0]?.id ?? '');
  const [casingId, setCasingId] = useState<string>('casing_kaleng_biskuit');
  const [coreComponent, setCoreComponent] = useState<ComponentKey>('capacitor');
  const [qualityTierUsed, setQualityTierUsed] = useState<CommissionPartGrade>('ORIGINAL');
  const [selectedModules, setSelectedModules] = useState<MiniGameType[]>([
    'SOLDERING',
    'CIRCUIT_ROUTE',
  ]);
  const [selectedAddons, setSelectedAddons] = useState<string[]>(['addon_led_hangat']);
  const [activeModuleStep, setActiveModuleStep] = useState<number | null>(null);
  const [handoverSummary, setHandoverSummary] = useState<string | null>(null);

  const modalRef = useRef<HTMLDivElement | null>(null);
  useModalFocusTrap(isOpen && activeModuleStep === null, modalRef, onClose);

  const activeOrder = useMemo(
    () =>
      activeCommissions.find((c) => c.id === selectedId) ?? activeCommissions[0] ?? null,
    [activeCommissions, selectedId]
  );

  const brief = activeOrder ? COMMISSIONS_BY_ID[activeOrder.briefId] : undefined;

  const jelasBonus = (perks.gelombang_jinak ?? 0) * 3;
  const maxClarifications =
    COMMISSION_BALANCE.maxClarifications + ((perks.obrolan_hangat ?? 0) > 0 ? 1 : 0);

  const currentDraft: CommissionDesignDraft = useMemo(() => {
    if (activeOrder?.design && activeOrder.status !== 'BRIEFED' && !activeOrder.revisionUsed) {
      return activeOrder.design;
    }
    return {
      casingId,
      coreComponent,
      selectedModules,
      selectedAddons,
      qualityTierUsed,
    };
  }, [
    activeOrder,
    casingId,
    coreComponent,
    selectedModules,
    selectedAddons,
    qualityTierUsed,
  ]);

  const previewAttrs = useMemo(
    () => previewCommissionAttributes(currentDraft, { jelasBonus }),
    [currentDraft, jelasBonus]
  );
  const costBreakdown = useMemo(() => calculateDesignCost(currentDraft), [currentDraft]);

  if (!isOpen) return null;

  const hasCoreStock =
    qualityTierUsed === 'SCRAP'
      ? inventory.scrapPart >= 1
      : qualityTierUsed === 'RARE'
        ? rareParts >= 1
        : inventory[coreComponent] >= 1;

  const canAffordDesign =
    money >= costBreakdown.cashCost &&
    hasCoreStock &&
    selectedModules.length >= COMMISSION_BALANCE.minModulesPerDesign &&
    selectedModules.length <= COMMISSION_BALANCE.maxModulesPerDesign;

  const toggleModule = (modType: MiniGameType) => {
    setSelectedModules((prev) => {
      if (prev.includes(modType)) {
        if (prev.length <= COMMISSION_BALANCE.minModulesPerDesign) return prev;
        return prev.filter((m) => m !== modType);
      }
      if (prev.length >= COMMISSION_BALANCE.maxModulesPerDesign) return prev;
      return [...prev, modType];
    });
  };

  const toggleAddon = (addonId: string) => {
    setSelectedAddons((prev) => {
      if (prev.includes(addonId)) return prev.filter((id) => id !== addonId);
      if (prev.length >= COMMISSION_BALANCE.maxAddonsPerDesign) return prev;
      return [...prev, addonId];
    });
  };

  const activeAssemblyDesign = activeOrder?.design ?? currentDraft;
  const currentAssemblyModuleType =
    activeOrder && activeModuleStep !== null
      ? activeAssemblyDesign.selectedModules[activeModuleStep]
      : undefined;
  const currentAssemblyDef = currentAssemblyModuleType
    ? getMiniGameDefinition(currentAssemblyModuleType)
    : undefined;

  const currentAssemblyModule: RepairModule | null =
    activeOrder && activeModuleStep !== null && currentAssemblyDef
      ? {
          id: `comm_mod_${activeOrder.id}_${activeModuleStep}`,
          label:
            COMMISSION_MODULES_BY_TYPE[currentAssemblyDef.id]?.label ??
            currentAssemblyDef.id,
          type: currentAssemblyDef.id,
          variant: currentAssemblyDef.variants[0]?.id ?? 'CLASSIC',
          moduleSeed: seed + day * 313 + activeModuleStep * 47,
          position: { x: 50, y: 50 },
          requiredPart:
            currentAssemblyDef.id === 'COMPONENT_SWAP'
              ? activeAssemblyDesign.coreComponent
              : undefined,
          difficulty: brief?.tier ?? 2,
          isDiagnosed: true,
          isCompleted: false,
          accuracyScore: 0,
        }
      : null;

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
        <div
          ref={modalRef}
          role="dialog"
          aria-modal="true"
          aria-labelledby="commission-modal-title"
          className="w-full max-w-5xl max-h-[92vh] flex flex-col rounded-xl border-2 border-[#F5A623]/75 bg-[#0F1423] shadow-2xl overflow-hidden animate-pop-in"
        >
          {/* Header */}
          <div className="px-5 py-3.5 bg-[#161B2C] border-b border-[#EAE4D3]/15 flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <Compass className="w-5 h-5 text-[#F5A623] shrink-0" />
              <div>
                <h2
                  id="commission-modal-title"
                  className="text-base sm:text-lg font-bold text-[#F5A623] truncate"
                >
                  Meja Rancang · Pesanan Khusus
                </h2>
                <p className="text-[11px] font-mono text-[#EAE4D3]/70">
                  Pilih bodi, komponen inti, modul perakitan, dan pelengkap sesuai kebutuhan pelanggan
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Tutup Meja Rancang"
              className="p-2 rounded-lg border border-[#EAE4D3]/20 text-[#EAE4D3]/80 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 min-h-0 overflow-y-auto p-4 sm:p-5 space-y-4">
            {handoverSummary && (
              <div className="rounded-xl border border-[#4EF0D0] bg-[#1E5631]/40 px-4 py-3 text-xs font-mono text-[#EAE4D3] flex items-center justify-between gap-3">
                <span>{handoverSummary}</span>
                <button
                  type="button"
                  onClick={() => setHandoverSummary(null)}
                  className="px-2 py-1 rounded bg-[#0F1423] text-[#4EF0D0] text-[11px]"
                >
                  Tutup
                </button>
              </div>
            )}

            {activeCommissions.length === 0 || !activeOrder || !brief ? (
              <div className="rounded-xl border border-[#EAE4D3]/15 bg-[#161B2C] p-6 text-center space-y-2">
                <ClipboardList className="w-8 h-8 text-[#F5A623]/70 mx-auto" />
                <div className="text-sm font-bold text-[#EAE4D3]">
                  Belum Ada Pesanan Khusus Aktif
                </div>
                <p className="text-xs text-[#EAE4D3]/70 max-w-md mx-auto">
                  Pelanggan dengan permintaan alat khusus mulai datang dari Hari ke-5 ke atas.
                  Kamu bebas menerima atau menolak tanpa penalti.
                </p>
              </div>
            ) : (
              <>
                {/* Selector pesanan aktif */}
                <div className="flex flex-wrap gap-2">
                  {activeCommissions.map((comm) => {
                    const b = COMMISSIONS_BY_ID[comm.briefId];
                    const active = comm.id === activeOrder.id;
                    return (
                      <button
                        key={comm.id}
                        type="button"
                        onClick={() => {
                          setSelectedId(comm.id);
                          if (comm.design) {
                            setCasingId(comm.design.casingId);
                            setCoreComponent(comm.design.coreComponent);
                            setQualityTierUsed(comm.design.qualityTierUsed);
                            setSelectedModules(comm.design.selectedModules);
                            setSelectedAddons(comm.design.selectedAddons);
                          }
                        }}
                        className={`px-3 py-2 rounded-lg border text-left text-xs font-mono transition-colors ${
                          active
                            ? 'bg-[#1A3B3A] border-[#F5A623] text-[#F5A623]'
                            : 'bg-[#161B2C] border-[#EAE4D3]/20 text-[#EAE4D3]/80 hover:border-[#4EF0D0]/50'
                        }`}
                      >
                        <div className="font-bold">{b?.title ?? comm.briefId}</div>
                        <div className="text-[10px] opacity-80">
                          {comm.customerName} · Tenggat Hari {comm.dueDay} · {comm.status}
                        </div>
                      </button>
                    );
                  })}
                </div>

                {/* Brief & Klarifikasi */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                  {/* Kiri: Pilihan atau Perakitan */}
                  <div className="lg:col-span-7 space-y-4">
                    <div className="rounded-xl border border-[#4EF0D0]/35 bg-[#161B2C] p-3.5 space-y-2.5">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="text-xs font-mono text-[#4EF0D0]">
                            {brief.customerName} · {brief.deviceFlavor}
                          </div>
                          <h3 className="text-base font-bold text-[#F5A623]">{brief.title}</h3>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-[#0F1423] border border-[#F5A623]/40 text-[11px] font-mono text-[#F5A623]">
                          Bayaran: {formatRupiah(activeOrder.agreedPay)}
                        </span>
                      </div>
                      <p className="text-xs text-[#EAE4D3]/90 leading-relaxed">
                        "{brief.briefText}"
                      </p>
                      <div className="text-[11px] font-mono text-[#EAE4D3]/65">
                        Catatan: {brief.flavorNote} · Target lembut: Hari {activeOrder.dueDay}{' '}
                        {day > activeOrder.dueDay ? '(lewat: bonus tepat waktu mengecil)' : ''}
                      </div>

                      {/* Tanya Klarifikasi */}
                      {activeOrder.status === 'BRIEFED' && (
                        <div className="pt-2 border-t border-[#EAE4D3]/10 space-y-2">
                          <div className="text-[11px] font-mono text-[#4EF0D0] flex items-center gap-1.5">
                            <HelpCircle className="w-3.5 h-3.5" />
                            <span>
                              Tanya Detail Target ({activeOrder.clarificationCount}/
                              {maxClarifications})
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {brief.clarifications.map((cl, idx) => {
                              const alreadyRevealed = activeOrder.revealedAttrs.includes(
                                cl.revealedAttr
                              );
                              return (
                                <button
                                  key={idx}
                                  type="button"
                                  disabled={
                                    alreadyRevealed ||
                                    activeOrder.clarificationCount >= maxClarifications
                                  }
                                  onClick={() => askCommissionClarification(activeOrder.id, idx)}
                                  className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-mono text-left ${
                                    alreadyRevealed
                                      ? 'bg-[#1E5631]/40 border-[#4EF0D0]/50 text-[#4EF0D0]'
                                      : 'bg-[#0F1423] border-[#EAE4D3]/20 text-[#EAE4D3] hover:border-[#F5A623]'
                                  }`}
                                >
                                  {alreadyRevealed
                                    ? `✓ ${cl.revealedAttr} ≥ ${cl.minThreshold}: "${cl.answer}"`
                                    : cl.question}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Mode DESIGN (BRIEFED atau Revisi) */}
                    {(activeOrder.status === 'BRIEFED' ||
                      (activeOrder.status === 'DESIGNING' && activeOrder.revisionUsed && activeOrder.stepIndex === 0)) && (
                      <div className="space-y-3">
                        {/* 1. Casing */}
                        <div className="rounded-xl border border-[#EAE4D3]/15 bg-[#161B2C] p-3 space-y-2">
                          <div className="text-xs font-mono font-bold text-[#F5A623]">
                            1. Pilih Bodi / Casing
                          </div>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                            {COMMISSION_CASINGS.map((c) => {
                              const locked = day < c.unlockDay;
                              const selected = casingId === c.id;
                              return (
                                <button
                                  key={c.id}
                                  type="button"
                                  disabled={locked}
                                  onClick={() => setCasingId(c.id)}
                                  className={`p-2 rounded-lg border text-left text-[11px] transition-colors ${
                                    locked
                                      ? 'opacity-45 bg-[#0F1423] border-[#EAE4D3]/10 cursor-not-allowed'
                                      : selected
                                        ? 'bg-[#1A3B3A] border-[#F5A623] text-[#EAE4D3]'
                                        : 'bg-[#0F1423] border-[#EAE4D3]/15 text-[#EAE4D3]/85 hover:border-[#4EF0D0]/50'
                                  }`}
                                >
                                  <div className="flex justify-between font-bold">
                                    <span>{c.name}</span>
                                    <span className="font-mono text-[#F5A623]">
                                      {locked ? `H-${c.unlockDay}` : formatRupiah(c.cost)}
                                    </span>
                                  </div>
                                  <div className="mt-0.5 text-[10px] font-mono text-[#4EF0D0]/85">
                                    D:{c.attrs.DAYA} T:{c.attrs.TAHAN} J:{c.attrs.JELAS} M:
                                    {c.attrs.MUDAH} G:{c.attrs.GAYA}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* 2. Komponen Inti */}
                        <div className="rounded-xl border border-[#EAE4D3]/15 bg-[#161B2C] p-3 space-y-2">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="text-xs font-mono font-bold text-[#F5A623]">
                              2. Komponen Inti & Kelas
                            </span>
                            <div className="flex gap-1 text-[10px] font-mono">
                              {(['ORIGINAL', 'SCRAP', 'RARE'] as CommissionPartGrade[]).map((g) => (
                                <button
                                  key={g}
                                  type="button"
                                  onClick={() => setQualityTierUsed(g)}
                                  className={`px-2 py-0.5 rounded border ${
                                    qualityTierUsed === g
                                      ? 'bg-[#4EF0D0] text-[#0F1423] border-[#4EF0D0] font-bold'
                                      : 'bg-[#0F1423] border-[#EAE4D3]/20 text-[#EAE4D3]/80'
                                  }`}
                                >
                                  {g === 'ORIGINAL'
                                    ? 'Asli'
                                    : g === 'SCRAP'
                                      ? `Loak (${inventory.scrapPart})`
                                      : `Langka (${rareParts})`}
                                </button>
                              ))}
                            </div>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5">
                            {COMMISSION_CORE_COMPONENTS.map((core) => {
                              const stockCount = inventory[core.key];
                              const selected = coreComponent === core.key;
                              const info = COMPONENT_CATALOG[core.key];
                              const unitVal = Math.round(
                                (COMPONENT_PRICES[core.key] ?? 0) /
                                  Math.max(1, COMPONENT_PACK_SIZE[core.key] ?? 1)
                              );
                              return (
                                <button
                                  key={core.key}
                                  type="button"
                                  onClick={() => setCoreComponent(core.key)}
                                  className={`p-2 rounded-lg border text-left text-[11px] ${
                                    selected
                                      ? 'bg-[#1A3B3A] border-[#F5A623] text-[#EAE4D3]'
                                      : 'bg-[#0F1423] border-[#EAE4D3]/15 text-[#EAE4D3]/85 hover:border-[#4EF0D0]/50'
                                  }`}
                                >
                                  <div className="font-bold truncate">
                                    {info?.name ?? core.label}
                                  </div>
                                  <div className="text-[10px] font-mono text-[#EAE4D3]/70">
                                    Stok: {stockCount} · {formatRupiah(unitVal)}
                                  </div>
                                  <div className="text-[10px] font-mono text-[#4EF0D0]/80">
                                    D:{core.attrs.DAYA} T:{core.attrs.TAHAN} J:{core.attrs.JELAS} M:
                                    {core.attrs.MUDAH} G:{core.attrs.GAYA}
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* 3. Modul & 4. Pelengkap */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          <div className="rounded-xl border border-[#EAE4D3]/15 bg-[#161B2C] p-3 space-y-2">
                            <div className="text-xs font-mono font-bold text-[#F5A623]">
                              3. Modul Perakitan ({selectedModules.length}/2–3)
                            </div>
                            <div className="space-y-1.5">
                              {COMMISSION_MODULES.map((mod) => {
                                const on = selectedModules.includes(mod.type);
                                return (
                                  <button
                                    key={mod.type}
                                    type="button"
                                    onClick={() => toggleModule(mod.type)}
                                    className={`w-full p-2 rounded-lg border text-left text-[11px] ${
                                      on
                                        ? 'bg-[#1E5631]/60 border-[#4EF0D0] text-[#EAE4D3]'
                                        : 'bg-[#0F1423] border-[#EAE4D3]/15 text-[#EAE4D3]/75'
                                    }`}
                                  >
                                    <div className="flex justify-between font-bold">
                                      <span>{on ? '✓ ' : '+ '} {mod.label}</span>
                                    </div>
                                    <div className="text-[10px] font-mono text-[#4EF0D0]/80">
                                      D:{mod.attrs.DAYA} T:{mod.attrs.TAHAN} J:{mod.attrs.JELAS}{' '}
                                      M:{mod.attrs.MUDAH} G:{mod.attrs.GAYA}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          <div className="rounded-xl border border-[#EAE4D3]/15 bg-[#161B2C] p-3 space-y-2">
                            <div className="text-xs font-mono font-bold text-[#F5A623]">
                              4. Pelengkap Opsional ({selectedAddons.length}/0–2)
                            </div>
                            <div className="space-y-1.5 max-h-60 overflow-y-auto pr-0.5">
                              {COMMISSION_ADDONS.map((ad) => {
                                const on = selectedAddons.includes(ad.id);
                                return (
                                  <button
                                    key={ad.id}
                                    type="button"
                                    onClick={() => toggleAddon(ad.id)}
                                    className={`w-full p-2 rounded-lg border text-left text-[11px] ${
                                      on
                                        ? 'bg-[#1A3B3A] border-[#F5A623] text-[#EAE4D3]'
                                        : 'bg-[#0F1423] border-[#EAE4D3]/15 text-[#EAE4D3]/75'
                                    }`}
                                  >
                                    <div className="flex justify-between font-bold">
                                      <span>{on ? '✓ ' : '+ '} {ad.name}</span>
                                      <span className="font-mono text-[#F5A623]">
                                        {formatRupiah(ad.cost)}
                                      </span>
                                    </div>
                                    <div className="text-[10px] font-mono text-[#4EF0D0]/80">
                                      D:{ad.attrs.DAYA} T:{ad.attrs.TAHAN} J:{ad.attrs.JELAS}{' '}
                                      M:{ad.attrs.MUDAH} G:{ad.attrs.GAYA}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Mode DESIGNING: Step Perakitan Mini-game */}
                    {activeOrder.status === 'DESIGNING' && activeOrder.design && (
                      <div className="rounded-xl border border-[#4EF0D0]/50 bg-[#161B2C] p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="text-sm font-bold text-[#4EF0D0] flex items-center gap-2">
                            <Wrench className="w-4 h-4" />
                            <span>Perakitan Langkah Demi Langkah</span>
                          </div>
                          <span className="text-xs font-mono text-[#EAE4D3]/75">
                            Langkah {Math.min(activeOrder.stepIndex + 1, activeOrder.design.selectedModules.length)}/
                            {activeOrder.design.selectedModules.length}
                          </span>
                        </div>
                        <div className="space-y-2">
                          {activeOrder.design.selectedModules.map((modType, idx) => {
                            const doneAcc = activeOrder.moduleAccuracies[`${modType}_${idx}`];
                            const isCurrent = idx === activeOrder.stepIndex;
                            return (
                              <div
                                key={`${modType}_${idx}`}
                                className={`px-3 py-2 rounded-lg border flex items-center justify-between text-xs font-mono ${
                                  typeof doneAcc === 'number'
                                    ? 'bg-[#1E5631]/40 border-[#4EF0D0]/50 text-[#4EF0D0]'
                                    : isCurrent
                                      ? 'bg-[#1A3B3A] border-[#F5A623] text-[#EAE4D3]'
                                      : 'bg-[#0F1423] border-[#EAE4D3]/15 text-[#EAE4D3]/60'
                                }`}
                              >
                                <span>
                                  {idx + 1}.{' '}
                                  {COMMISSION_MODULES_BY_TYPE[modType]?.label ?? modType}
                                </span>
                                {typeof doneAcc === 'number' ? (
                                  <span>✓ {doneAcc}%</span>
                                ) : isCurrent ? (
                                  <button
                                    type="button"
                                    onClick={() => setActiveModuleStep(idx)}
                                    className="px-3 py-1 rounded bg-[#F5A623] text-[#0F1423] font-bold inline-flex items-center gap-1 hover:brightness-110"
                                  >
                                    <Play className="w-3 h-3" />
                                    <span>Rakit Sekarang</span>
                                  </button>
                                ) : (
                                  <span>Menunggu</span>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* Mode READY atau FAILED_SOFT: Penilaian & Serah Terima / Revisi Gratis */}
                    {(activeOrder.status === 'READY' || activeOrder.status === 'FAILED_SOFT') && (
                      <div className="rounded-xl border-2 border-[#F5A623]/65 bg-[#161B2C] p-4 space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-1.5 text-[#F5A623]">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star
                                key={i}
                                className={`w-5 h-5 ${
                                  i < activeOrder.stars
                                    ? 'fill-[#F5A623] text-[#F5A623]'
                                    : 'text-[#EAE4D3]/25'
                                }`}
                              />
                            ))}
                            <span className="ml-2 font-mono text-sm font-bold">
                              Hasil Perakitan: {activeOrder.stars}★
                            </span>
                          </div>
                        </div>
                        <p className="text-xs text-[#EAE4D3]/90">
                          {activeOrder.lastFeedbackText}
                        </p>

                        {(() => {
                          const payout = calculateCommissionPayout(
                            activeOrder,
                            (activeOrder.stars || 3) as 1 | 2 | 3 | 4 | 5,
                            day
                          );
                          return (
                            <div className="rounded-lg bg-[#0F1423] p-3 text-xs font-mono space-y-1">
                              <div className="flex justify-between">
                                <span className="text-[#EAE4D3]/70">Bayaran Pokok:</span>
                                <span>{formatRupiah(payout.baseGross)}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-[#EAE4D3]/70">
                                  Bonus Waktu ({payout.onTime ? 'Tepat Waktu' : 'Telat Lunak'}):
                                </span>
                                <span className="text-[#4EF0D0]">
                                  +{formatRupiah(payout.onTimeBonus)}
                                </span>
                              </div>
                              {payout.starTip > 0 && (
                                <div className="flex justify-between">
                                  <span className="text-[#EAE4D3]/70">Tip Kepuasan:</span>
                                  <span className="text-[#F5A623]">
                                    +{formatRupiah(payout.starTip)}
                                  </span>
                                </div>
                              )}
                              <div className="border-t border-[#EAE4D3]/15 pt-1 flex justify-between font-bold text-[#F5A623]">
                                <span>Total Diterima Saat Serah:</span>
                                <span>{formatRupiah(payout.grossTotal)}</span>
                              </div>
                            </div>
                          );
                        })()}

                        <div className="flex flex-wrap gap-2">
                          {activeOrder.stars <= 2 && !activeOrder.revisionUsed && (
                            <button
                              type="button"
                              onClick={() => startFreeCommissionRevision(activeOrder.id)}
                              className="flex-1 min-w-[180px] py-2.5 px-3 rounded-lg bg-[#1A3B3A] border border-[#4EF0D0] text-[#4EF0D0] font-bold text-xs inline-flex items-center justify-center gap-1.5 hover:bg-[#1E5631]"
                            >
                              <RotateCcw className="w-4 h-4" />
                              <span>1× Revisi Gratis (Ubah Rancangan / Rakit Ulang)</span>
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              const res = deliverCommissionOrder(activeOrder.id);
                              if (res) {
                                setHandoverSummary(
                                  `Pesanan "${brief.title}" diserahkan (${activeOrder.stars}★): +${formatRupiah(res.payout.grossTotal)} diterima!`
                                );
                              }
                            }}
                            className="flex-1 min-w-[180px] py-2.5 px-3 rounded-lg bg-[#F5A623] text-[#0F1423] font-bold text-xs inline-flex items-center justify-center gap-1.5 hover:brightness-110"
                          >
                            <CheckCircle2 className="w-4 h-4" />
                            <span>Serahkan Pesanan</span>
                          </button>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Kanan: Bilah Atribut Live & Ringkasan Biaya */}
                  <div className="lg:col-span-5 space-y-3">
                    <div className="rounded-xl border border-[#F5A623]/40 bg-[#161B2C] p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-mono font-bold text-[#F5A623] flex items-center gap-1.5">
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Pratinjau 5 Atribut Rancangan</span>
                        </span>
                        {jelasBonus > 0 && (
                          <span className="text-[10px] font-mono text-[#4EF0D0]">
                            +{jelasBonus} Jelas (Spesialisasi)
                          </span>
                        )}
                      </div>

                      <div className="space-y-2.5">
                        {ATTR_ORDER.map((attr) => {
                          const val = previewAttrs[attr];
                          const reqSpec = brief.requiredAttrs.find((r) => r.attr === attr);
                          const bonusSpec = brief.bonusDesires.find((b) => b.attr === attr);
                          const isRevealed = activeOrder.revealedAttrs.includes(attr);
                          const targetVal = reqSpec?.min;
                          return (
                            <div key={attr} className="space-y-1">
                              <div className="flex items-center justify-between text-xs font-mono">
                                <span className="font-bold text-[#EAE4D3]">
                                  {COMMISSION_ATTR_LABELS[attr]}
                                </span>
                                <span className="text-[#EAE4D3]/85">
                                  {val}
                                  {reqSpec && (
                                    <span className="ml-1.5 text-[10px] text-[#F5A623]">
                                      {isRevealed
                                        ? `(Wajib ≥ ${reqSpec.min})`
                                        : '(Dibutuhkan pelanggan)'}
                                    </span>
                                  )}
                                  {!reqSpec && bonusSpec && (
                                    <span className="ml-1.5 text-[10px] text-[#4EF0D0]">
                                      (Bonus bila ≥ {bonusSpec.min})
                                    </span>
                                  )}
                                </span>
                              </div>
                              <div className="relative h-2.5 rounded-full bg-[#0F1423] overflow-hidden border border-[#EAE4D3]/10">
                                <div
                                  className={`h-full transition-all duration-200 ${ATTR_BAR_COLORS[attr]}`}
                                  style={{ width: `${val}%` }}
                                />
                                {targetVal && isRevealed && (
                                  <div
                                    className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_6px_#fff]"
                                    style={{ left: `${targetVal}%` }}
                                    title={`Target minimal ${targetVal}`}
                                  />
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      <div className="pt-3 border-t border-[#EAE4D3]/15 space-y-1 text-xs font-mono">
                        <div className="flex justify-between">
                          <span className="text-[#EAE4D3]/70">Biaya Casing & Pelengkap:</span>
                          <span
                            className={
                              money >= costBreakdown.cashCost
                                ? 'text-[#F5A623]'
                                : 'text-[#E05A47]'
                            }
                          >
                            {formatRupiah(costBreakdown.cashCost)}
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-[#EAE4D3]/70">Komponen Inti:</span>
                          <span className={hasCoreStock ? 'text-[#4EF0D0]' : 'text-[#E05A47]'}>
                            1× {COMPONENT_CATALOG[coreComponent]?.name ?? coreComponent} (
                            {qualityTierUsed})
                          </span>
                        </div>
                      </div>

                      {activeOrder.status === 'BRIEFED' && (
                        <button
                          type="button"
                          disabled={!canAffordDesign}
                          onClick={() => {
                            const ok = startCommissionDesign(activeOrder.id, currentDraft);
                            if (ok) {
                              setActiveModuleStep(0);
                            }
                          }}
                          className={`w-full py-2.5 rounded-lg font-bold text-xs inline-flex items-center justify-center gap-2 transition-all ${
                            canAffordDesign
                              ? 'bg-[#F5A623] text-[#0F1423] hover:brightness-110 shadow-lg'
                              : 'bg-[#2C353D] text-[#EAE4D3]/40 cursor-not-allowed'
                          }`}
                        >
                          <Wrench className="w-4 h-4" />
                          <span>Kunci Rancangan & Mulai Rakit</span>
                        </button>
                      )}

                      {activeOrder.status === 'DESIGNING' && activeOrder.revisionUsed && (
                        <button
                          type="button"
                          onClick={() => {
                            startCommissionDesign(activeOrder.id, currentDraft);
                            setActiveModuleStep(0);
                          }}
                          className="w-full py-2.5 rounded-lg font-bold text-xs inline-flex items-center justify-center gap-2 bg-[#4EF0D0] text-[#0F1423] hover:brightness-110"
                        >
                          <RotateCcw className="w-4 h-4" />
                          <span>Terapkan Revisi & Rakit Ulang</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Launch MiniGameShell nyata untuk tiap modul perakitan */}
      {activeOrder && currentAssemblyModule && currentAssemblyDef && activeModuleStep !== null && (
        <MiniGameShell
          definition={currentAssemblyDef}
          module={currentAssemblyModule}
          isPractice={true}
          orderSeedOffset={seed + day * 313 + activeModuleStep * 47}
          onComplete={(res: MiniGameResult) => {
            const outcome = recordCommissionModuleResult(
              activeOrder.id,
              activeModuleStep,
              res
            );
            setActiveModuleStep(null);
            if (!outcome.done && outcome.order) {
              // Opsional: siap lanjut ke modul berikutnya
            }
          }}
          onClose={() => setActiveModuleStep(null)}
        />
      )}
    </>
  );
}
