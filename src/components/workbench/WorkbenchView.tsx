import { Suspense, lazy, useCallback, useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Cable,
  CheckCircle2,
  Compass,
  FileSearch,
  Flame,
  Hammer,
  Power,
  Sparkles,
  Syringe,
} from 'lucide-react';
import { SpriteDefinition } from '../../art/SpriteFactory';
import { TOOL_SOLDER_SPRITE } from '../../art/sprites/foundationSprites';
import {
  PROP_SCREW_SPRITE,
  TOOL_BRUSH_SPRITE,
  TOOL_CABLE_SPOOL_SPRITE,
  TOOL_DESOLDER_PUMP_SPRITE,
  TOOL_MULTIMETER_SPRITE,
  TOOL_SCREWDRIVER_SPRITE,
} from '../../art/sprites/workbenchSprites';
import { WORKBENCH_BALANCE } from '../../data/balance';
import {
  estimateOrderQualityRange,
  findNextPendingOrderId,
  isOrderAutoCompleteEligible,
} from '../../engine/AutoCompleteEngine';
import { getFlowDeskWarmthIntensity } from '../../engine/FlowEngine';
import { evaluateLayoutSynergies } from '../../engine/LayoutEngine';
import { MUTATOR_CATALOG } from '../../engine/MutatorEngine';
import { getEffectiveStats } from '../../engine/UpgradeEngine';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { RepairModule, RepairOrder, WorkbenchTool } from '../../types/game';
import { CatBautWidget } from '../common/CatBautWidget';
import { SpriteIcon } from '../common/SpriteIcon';
import {
  getMiniGameDefinition,
  getWorkbenchToolPrompt,
} from '../minigames/core/MiniGameRegistry';

const CraftBenchModal = lazy(() =>
  import('./CraftBenchModal').then((m) => ({ default: m.CraftBenchModal }))
);
const CommissionDesignModal = lazy(() =>
  import('./CommissionDesignModal').then((m) => ({ default: m.CommissionDesignModal }))
);
const HeirloomStationModal = lazy(() =>
  import('./HeirloomStationModal').then((m) => ({ default: m.HeirloomStationModal }))
);
const EvidenceBoardModal = lazy(() =>
  import('./EvidenceBoardModal').then((m) => ({ default: m.EvidenceBoardModal }))
);
const ResearchBoardModal = lazy(() =>
  import('./ResearchBoardModal').then((m) => ({ default: m.ResearchBoardModal }))
);
import { KeyHint } from '../../ui/kit';
import { MiniGameShell } from '../minigames/core/MiniGameShell';
import { ComponentDrawer } from './ComponentDrawer';
import { DeviceBoardCanvas } from './DeviceBoardCanvas';
import { ToolRack } from './ToolRack';

const CURSOR_SPRITES: Record<WorkbenchTool, SpriteDefinition> = {
  SCREWDRIVER: TOOL_SCREWDRIVER_SPRITE,
  BRUSH: TOOL_BRUSH_SPRITE,
  MULTIMETER: TOOL_MULTIMETER_SPRITE,
  SOLDER: TOOL_SOLDER_SPRITE,
  DESOLDER_PUMP: TOOL_DESOLDER_PUMP_SPRITE,
  CABLE: TOOL_CABLE_SPOOL_SPRITE,
};

interface DustParticle {
  id: number;
  x: number;
  y: number;
}

const SCREW_COORDS: Record<number, { x: number; y: number }[]> = {
  2: [
    { x: 12, y: 18 },
    { x: 88, y: 82 },
  ],
  3: [
    { x: 12, y: 18 },
    { x: 88, y: 18 },
    { x: 50, y: 85 },
  ],
  4: [
    { x: 12, y: 18 },
    { x: 88, y: 18 },
    { x: 12, y: 82 },
    { x: 88, y: 82 },
  ],
  5: [
    { x: 12, y: 18 },
    { x: 88, y: 18 },
    { x: 12, y: 82 },
    { x: 88, y: 82 },
    { x: 50, y: 14 },
  ],
  6: [
    { x: 12, y: 18 },
    { x: 50, y: 14 },
    { x: 88, y: 18 },
    { x: 12, y: 82 },
    { x: 50, y: 86 },
    { x: 88, y: 82 },
  ],
};

function computeStageLabel(order: RepairOrder): string {
  if (order.screwsRemoved < order.screwsTotal) return ID_STRINGS.workbench.stages.SCREWS;
  if (100 - order.dustLevel < WORKBENCH_BALANCE.cleanlinessTargetPercent) {
    return ID_STRINGS.workbench.stages.DUST;
  }
  if (!order.modules.every((m) => m.isDiagnosed)) {
    return ID_STRINGS.workbench.stages.DIAGNOSIS;
  }
  if (!order.modules.every((m) => m.isCompleted)) {
    return ID_STRINGS.workbench.stages.REPAIR;
  }
  if (!order.powerTested) return ID_STRINGS.workbench.stages.POWER_TEST;
  return ID_STRINGS.workbench.stages.DONE;
}

export function WorkbenchView() {
  const activeOrders = useGameStore((s) => s.activeOrders);
  const activeCommissions = useGameStore((s) => s.activeCommissions);
  const activeHeirloomIds = useGameStore((s) => s.activeHeirloomIds);
  const activeCasesCount = useGameStore((s) => s.activeCases.length);
  const dailyShiftActive = useGameStore((s) => Boolean(s.dailyShiftState?.active));
  const activeScenarioRunId = useGameStore((s) => s.activeScenarioRunId);
  const selectedOrderId = useGameStore((s) => s.selectedOrderId);
  const selectedTool = useGameStore((s) => s.selectedTool);
  const inventory = useGameStore((s) => s.inventory);
  const ownedUpgrades = useGameStore((s) => s.ownedUpgrades);
  const coffeeBuffDaysRemaining = useGameStore((s) => s.coffeeBuffDaysRemaining);
  const perks = useGameStore((s) => s.perks);
  const difficultyPreset = useGameStore((s) => s.difficultyPreset);
  const equippedTechniques = useGameStore((s) => s.equippedTechniques);
  const workshopStyle = useGameStore((s) => s.workshopStyle);
  const level = useGameStore((s) => s.level);
  const toolLoadouts = useGameStore((s) => s.toolLoadouts);
  const flow = useGameStore((s) => s.flow);
  const deskWarmth = getFlowDeskWarmthIntensity(flow);
  const settings = useGameStore((s) => s.settings);
  const effectiveStats = getEffectiveStats(ownedUpgrades, coffeeBuffDaysRemaining, {
    perks,
    difficultyPreset,
    equippedTechniques,
    workshopStyle,
    level,
    toolLoadouts,
  });

  const setViewMode = useGameStore((s) => s.setViewMode);
  const removeScrewOnSelected = useGameStore((s) => s.removeScrewOnSelected);
  const cleanDustOnSelected = useGameStore((s) => s.cleanDustOnSelected);
  const diagnoseModuleOnSelected = useGameStore((s) => s.diagnoseModuleOnSelected);
  const runPowerTestOnSelected = useGameStore((s) => s.runPowerTestOnSelected);
  const autoCompleteSelectedOrder = useGameStore((s) => s.autoCompleteSelectedOrder);
  const selectNextActiveOrder = useGameStore((s) => s.selectNextActiveOrder);
  const masteryXp = useGameStore((s) => s.masteryXp);
  const pushFeedback = useGameStore((s) => s.pushFeedback);

  const order = activeOrders.find((o) => o.orderId === selectedOrderId) ?? null;
  const qEstimate = estimateOrderQualityRange(order);
  const nextPendingOrderId = findNextPendingOrderId(activeOrders, selectedOrderId);
  const canAutoComplete = isOrderAutoCompleteEligible({
    order,
    masteryXp,
    autoCompleteEnabled: settings.autoCompleteEnabled,
    isScenarioRun: Boolean(activeScenarioRunId),
  });

  // Klik-tahan baut state
  const [holdingScrewIdx, setHoldingScrewIdx] = useState<number | null>(null);
  const [holdProgress, setHoldProgress] = useState(0);
  const holdRafRef = useRef<number>(0);
  const sparkTimeoutRef = useRef<number | null>(null);
  const particleTimersRef = useRef<Set<number>>(new Set());

  // Partikel debu, percikan baut & kursor alat kustom (update transform DOM langsung tanpa re-render)
  const [particles, setParticles] = useState<DustParticle[]>([]);
  const [screwSpark, setScrewSpark] = useState(false);
  const lastBrushRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const cursorSpriteRef = useRef<HTMLDivElement | null>(null);
  const matRef = useRef<HTMLElement | null>(null);

  // Hook modal mini-game, Bangku Proyek & Meja Rancang Pesanan Khusus
  const [activeMiniGameModule, setActiveMiniGameModule] = useState<RepairModule | null>(null);
  const [craftBenchOpen, setCraftBenchOpen] = useState(false);
  const [commissionBenchOpen, setCommissionBenchOpen] = useState(false);
  const [heirloomBenchOpen, setHeirloomBenchOpen] = useState(false);
  const [evidenceBoardOpen, setEvidenceBoardOpen] = useState(false);
  const [researchBoardOpen, setResearchBoardOpen] = useState(false);
  const closeMiniGame = useCallback(() => setActiveMiniGameModule(null), []);

  // Bersihkan rAF hold dan timer percikan jika unmount atau ganti order
  useEffect(() => {
    const particleTimers = particleTimersRef.current;
    return () => {
      if (holdRafRef.current) window.cancelAnimationFrame(holdRafRef.current);
      if (sparkTimeoutRef.current !== null) window.clearTimeout(sparkTimeoutRef.current);
      for (const timerId of particleTimers) {
        window.clearTimeout(timerId);
      }
      particleTimers.clear();
    };
  }, []);

  useEffect(() => {
    setHoldingScrewIdx(null);
    setHoldProgress(0);
    setActiveMiniGameModule(null);
  }, [selectedOrderId]);

  const startHoldScrew = (idx: number) => {
    if (!order || selectedTool !== 'SCREWDRIVER') return;
    if (idx < order.screwsRemoved) return;

    // Mode toggle: klik sekali mulai memutar otomatis; klik lagi untuk membatalkan
    if (settings.toggleHoldMode && holdingScrewIdx === idx) {
      cancelHoldScrew();
      return;
    }
    if (holdRafRef.current) window.cancelAnimationFrame(holdRafRef.current);

    setHoldingScrewIdx(idx);
    setHoldProgress(0);
    const start = performance.now();
    const durationMs =
      (WORKBENCH_BALANCE.screwHoldSeconds / effectiveStats.screwSpeedMultiplier) * 1000;

    const step = (now: number) => {
      const ratio = Math.min(1, (now - start) / durationMs);
      setHoldProgress(ratio);
      if (ratio >= 1) {
        setHoldingScrewIdx(null);
        setHoldProgress(0);
        setScrewSpark(true);
        if (sparkTimeoutRef.current !== null) window.clearTimeout(sparkTimeoutRef.current);
        sparkTimeoutRef.current = window.setTimeout(() => {
          sparkTimeoutRef.current = null;
          setScrewSpark(false);
        }, 360);
        removeScrewOnSelected();
        return;
      }
      holdRafRef.current = window.requestAnimationFrame(step);
    };
    holdRafRef.current = window.requestAnimationFrame(step);
  };

  const cancelHoldScrew = () => {
    if (holdRafRef.current) window.cancelAnimationFrame(holdRafRef.current);
    setHoldingScrewIdx(null);
    setHoldProgress(0);
  };

  const handleDustPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!order) return;
    if (order.screwsRemoved < order.screwsTotal) return;
    if (selectedTool !== 'BRUSH') return;
    if (e.buttons !== 1 && e.pointerType === 'mouse') return;
    if (order.dustLevel <= 0) return;

    const now = performance.now();
    const last = lastBrushRef.current;
    if (last) {
      const dist = Math.hypot(e.clientX - last.x, e.clientY - last.y);
      if (dist < 22 || now - last.time < 120) return;
    }
    lastBrushRef.current = { x: e.clientX, y: e.clientY, time: now };

    const rect = e.currentTarget.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;

    cleanDustOnSelected();
    if (!settings.reduceMotion) {
      const id = Date.now() + Math.random();
      setParticles((prev) => [...prev.slice(-8), { id, x: px, y: py }]);
      const particleTimerId = window.setTimeout(() => {
        particleTimersRef.current.delete(particleTimerId);
        setParticles((prev) => prev.filter((p) => p.id !== id));
      }, 280);
      particleTimersRef.current.add(particleTimerId);
    }
  };

  const handleModuleClick = (mod: RepairModule) => {
    if (!order) return;
    if (order.screwsRemoved < order.screwsTotal) {
      pushFeedback(ID_STRINGS.workbench.needScrewsAndCleanFirst, 'warn', true);
      return;
    }
    if (100 - order.dustLevel < WORKBENCH_BALANCE.cleanlinessTargetPercent && selectedTool !== 'MULTIMETER') {
      pushFeedback(ID_STRINGS.workbench.needScrewsAndCleanFirst, 'warn', true);
      return;
    }

    if (mod.isCompleted) {
      pushFeedback(ID_STRINGS.workbench.moduleAlreadyDone, 'info');
      return;
    }

    const def = getMiniGameDefinition(mod.type);
    const requiredTool = def?.requiredTool ?? 'MULTIMETER';

    if (selectedTool === 'MULTIMETER') {
      if (mod.isDiagnosed) {
        if (requiredTool === 'MULTIMETER') {
          setActiveMiniGameModule(mod);
          return;
        }
        pushFeedback('Modul ini sudah terdiagnosis rusak.', 'info');
        return;
      }
      diagnoseModuleOnSelected(mod.id);
      return;
    }

    if (!mod.isDiagnosed) {
      pushFeedback(ID_STRINGS.workbench.needMultimeterFirst, 'warn', true);
      return;
    }

    if (selectedTool !== requiredTool) {
      pushFeedback(ID_STRINGS.workbench.wrongToolForModule, 'warn', true);
      return;
    }

    if (mod.type === 'SOLDERING' && inventory.solderTin <= 0) {
      pushFeedback(ID_STRINGS.workbench.noSolderTin, 'error', true);
      return;
    }

    setActiveMiniGameModule(mod);
  };

  const screws = order
    ? SCREW_COORDS[order.screwsTotal] ?? SCREW_COORDS[4]
    : [];

  const cleanliness = order ? Math.max(0, 100 - order.dustLevel) : 100;
  const casingOpened = order ? order.screwsRemoved >= order.screwsTotal : false;
  const allModulesDone = order ? order.modules.every((m) => m.isCompleted) : false;
  const hasBlower = effectiveStats.brushCleanMultiplier > 1;

  const handleMatPointerMove = (e: React.PointerEvent<HTMLElement>) => {
    const el = cursorSpriteRef.current;
    const mat = matRef.current;
    if (!el || !mat || activeMiniGameModule) return;
    const rect = mat.getBoundingClientRect();
    const x = e.clientX - rect.left + 8;
    const y = e.clientY - rect.top + 8;
    el.style.opacity = '1';
    el.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  };

  const handleMatPointerLeave = () => {
    if (cursorSpriteRef.current) {
      cursorSpriteRef.current.style.opacity = '0';
    }
  };

  return (
    <div className="flex-1 min-h-0 flex overflow-hidden bg-[#1A3B3A]">
      <ToolRack />

      {/* Area matras kerja */}
      <section
        ref={matRef}
        onPointerMove={handleMatPointerMove}
        onPointerLeave={handleMatPointerLeave}
        className="relative flex-1 min-w-0 min-h-0 flex flex-col p-3.5 xl:p-5 overflow-y-auto"
      >
        {/* Pola grid milimeter cutting mat + goresan pisau & noda solder halus */}
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, #4EF0D0 1px, transparent 1px), linear-gradient(to bottom, #4EF0D0 1px, transparent 1px)',
            backgroundSize: '24px 24px',
          }}
        />
        {deskWarmth > 0 && (
          <div
            className="absolute inset-0 pointer-events-none transition-opacity duration-500"
            style={{
              opacity: 0.08 + deskWarmth * 0.14,
              background:
                'radial-gradient(circle at 50% 42%, rgba(245, 166, 35, 0.55), transparent 68%)',
            }}
            aria-hidden="true"
          />
        )}
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none opacity-25"
          viewBox="0 0 800 500"
          preserveAspectRatio="none"
          aria-hidden="true"
        >
          {/* Goresan pisau cutting mat & noda rosin solder */}
          <line x1="90" y1="390" x2="210" y2="355" stroke="#5CA89B" strokeWidth="1.5" />
          <line x1="560" y1="120" x2="680" y2="175" stroke="#5CA89B" strokeWidth="1.2" />
          <line x1="340" y1="435" x2="465" y2="438" stroke="#0E2226" strokeWidth="2" />
          <circle cx="620" cy="360" r="14" fill="#8F5319" fillOpacity="0.25" />
          <circle cx="170" cy="145" r="9" fill="#8F5319" fillOpacity="0.2" />
        </svg>

        {/* Kursor piksel alat aktif */}
        {!activeMiniGameModule && (
          <div
            ref={cursorSpriteRef}
            style={{ opacity: 0 }}
            className="pointer-events-none absolute top-0 left-0 z-40 transition-opacity duration-75 drop-shadow-[2px_2px_0_#080B14]"
          >
            <SpriteIcon
              sprite={CURSOR_SPRITES[selectedTool]}
              scale={1}
              frame={selectedTool === 'BRUSH' && hasBlower ? 1 : 0}
              variant={
                selectedTool === 'BRUSH' && hasBlower
                  ? 'blower'
                  : selectedTool === 'SOLDER'
                    ? 'hot'
                    : 'default'
              }
            />
          </div>
        )}

        {!order ? (
          <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center gap-3">
            <div className="p-5 rounded-xl border border-[#F5A623]/40 bg-[#0F1423]/85 max-w-md">
              <h2 className="text-lg font-bold text-[#F5A623]">
                {ID_STRINGS.workbench.noOrderTitle}
              </h2>
              <p className="mt-1 text-sm text-[#EAE4D3]/75">
                {ID_STRINGS.workbench.noOrderDesc}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setViewMode('COUNTER')}
                  className="px-4 py-2 rounded-lg bg-[#F5A623] text-[#0F1423] font-bold text-sm inline-flex items-center gap-2"
                >
                  <ArrowLeft className="w-4 h-4" />
                  {ID_STRINGS.hud.toCounter}
                </button>
                <button
                  type="button"
                  onClick={() => setCraftBenchOpen(true)}
                  className="px-4 py-2 rounded-lg bg-[#1A3B3A] border border-[#4EF0D0] text-[#4EF0D0] font-bold text-sm inline-flex items-center gap-2 hover:bg-[#1E5631]"
                >
                  <Hammer className="w-4 h-4" />
                  <span>Bangku Proyek</span>
                </button>
                <button
                  type="button"
                  onClick={() => setCommissionBenchOpen(true)}
                  className="px-4 py-2 rounded-lg bg-[#1A3B3A] border border-[#F5A623] text-[#F5A623] font-bold text-sm inline-flex items-center gap-2 hover:bg-[#1E5631]"
                >
                  <Compass className="w-4 h-4" />
                  <span>Pesanan Khusus ({activeCommissions.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setHeirloomBenchOpen(true)}
                  className="px-4 py-2 rounded-lg bg-[#1A3B3A] border border-[#4EF0D0] text-[#4EF0D0] font-bold text-sm inline-flex items-center gap-2 hover:bg-[#1E5631]"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Restorasi Pusaka ({activeHeirloomIds.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setEvidenceBoardOpen(true)}
                  className="px-4 py-2 rounded-lg bg-[#1A3B3A] border border-[#F5A623] text-[#F5A623] font-bold text-sm inline-flex items-center gap-2 hover:bg-[#1E5631]"
                >
                  <FileSearch className="w-4 h-4" />
                  <span>Berkas Gang ({activeCasesCount})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setResearchBoardOpen(true)}
                  className="ms-btn ms-btn-ghost ms-text-body"
                >
                  <Sparkles className="w-4 h-4 ms-text-cyan" aria-hidden="true" />
                  <span>Papan Riset</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="relative z-10 flex-1 min-h-0 flex flex-col justify-between gap-3">
            {/* Sticky Note atas + Mangkuk Magnet & Kucing Baut */}
            <div className="flex flex-wrap lg:flex-nowrap items-start justify-between gap-3 shrink-0">
              <div className="flex-1 min-w-0 max-w-2xl rounded-lg bg-[#F5D67B] text-[#1D1B16] px-4 py-2.5 shadow-md border-l-4 border-[#B88218]">
                <div className="flex items-center justify-between gap-3">
                  <div className="font-bold ms-text-body truncate">
                    {ID_STRINGS.workbench.stickyTitle}: {order.deviceName} ({order.customerName})
                  </div>
                  <span className="font-mono ms-text-caption px-2 py-0.5 rounded bg-[#1D1B16]/10 font-bold shrink-0">
                    {computeStageLabel(order)}
                  </span>
                </div>
                <p className="ms-text-caption mt-0.5 italic">"{order.symptomText}"</p>
                {order.challenge && (
                  <div className="mt-1 px-2 py-0.5 rounded bg-[#1D1B16]/12 ms-text-caption font-mono">
                    Tantangan ({order.challenge.label}): {order.challenge.description}
                  </div>
                )}
                {order.mutator && (
                  <div className="mt-1 px-2 py-0.5 rounded bg-[#521C29]/15 border border-[#942F36]/40 ms-text-caption font-mono text-[#521C29]">
                    Kondisi Meja ({MUTATOR_CATALOG[order.mutator].name}):{' '}
                    {MUTATOR_CATALOG[order.mutator].description}
                  </div>
                )}
                <div className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 ms-text-caption font-mono">
                  <span>
                    Baut: {order.screwsRemoved}/{order.screwsTotal}
                  </span>
                  <span>
                    {ID_STRINGS.workbench.dustCleanliness}: {cleanliness}% (target ≥
                    {WORKBENCH_BALANCE.cleanlinessTargetPercent}%)
                  </span>
                  <span>
                    Diagnosis: {order.modules.filter((m) => m.isDiagnosed).length}/
                    {order.modules.length}
                  </span>
                  <span>
                    Modul: {order.modules.filter((m) => m.isCompleted).length}/
                    {order.modules.length}
                  </span>
                  {(() => {
                    const layoutSyn = evaluateLayoutSynergies(
                      useGameStore.getState().layout.placements,
                      useGameStore.getState().shopTheme
                    );
                    if (layoutSyn.activeSynergies.length === 0) return null;
                    return (
                      <span
                        className="px-1.5 py-0.5 rounded bg-[#1E5631]/25 border border-[#1E5631]/40 text-[#1E5631] font-bold"
                        title={layoutSyn.explanationLines.join('\n')}
                      >
                        Denah: {layoutSyn.activeSynergies.length} Sinergi
                      </span>
                    );
                  })()}
                </div>
              </div>

              {/* Mangkuk Magnet Sekrup + Kucing Baut terpasang rapi di kanan atas */}
              <div className="flex items-start gap-2 shrink-0">
                <div
                  className={`w-40 rounded-xl border-2 px-3 py-2 text-center shadow-[3px_3px_0_#080B14] transition-colors ${
                    screwSpark
                      ? 'border-[#F5A623] bg-[#291918]'
                      : 'border-[#7A879C] bg-[#0F1423]/95'
                  }`}
                >
                  <div className="text-[11px] font-mono text-[#4EF0D0] flex items-center justify-center gap-1.5">
                    <span>{ID_STRINGS.workbench.screwBowl}</span>
                    {screwSpark && <span className="text-[#F5A623] font-bold">*TING!*</span>}
                  </div>
                  <div className="mt-1 min-h-[24px] rounded-full bg-[#19223B] border border-[#4B566E] px-2 py-0.5 flex items-center justify-center gap-1 flex-wrap">
                    {Array.from({ length: order.screwsRemoved }).map((_, i) => (
                      <span key={i} className="animate-pop-in" title="Sekrup tersimpan">
                        <SpriteIcon sprite={PROP_SCREW_SPRITE} scale={1} />
                      </span>
                    ))}
                    {order.screwsRemoved === 0 && (
                      <span className="text-[10px] text-[#EAE4D3]/50 font-mono">Kosong</span>
                    )}
                  </div>
                </div>
                <CatBautWidget area="WORKBENCH" />
              </div>
            </div>

            {casingOpened && order.dustLevel > WORKBENCH_BALANCE.dustThresholdFalseReading && (
              <div className="self-start shrink-0 px-3 py-1 rounded bg-[#E05A47]/20 border border-[#E05A47] text-xs font-mono text-[#EAE4D3] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#E05A47]" />
                <span>{ID_STRINGS.workbench.dustWarning}</span>
              </div>
            )}

            {/* Badan Perangkat & PCB di tengah matras (proporsi 12:7 responsif hingga 576x336) */}
            <div className="flex-1 min-h-[220px] flex items-center justify-center">
              <div
                onPointerMove={handleDustPointerMove}
                onPointerDown={handleDustPointerMove}
                className="relative w-full max-w-[576px] aspect-[12/7] max-h-full flex items-center justify-center"
              >
                <DeviceBoardCanvas order={order} casingOpened={casingOpened} />

                {casingOpened && order.powerTested && (
                  <div className="absolute top-5 right-7 px-2.5 py-0.5 rounded bg-[#1E5631] border-2 border-[#4EF0D0] text-[10px] font-mono font-bold text-[#4EF0D0] shadow-[2px_2px_0_#080B14] animate-pop-in">
                    ✓ POWER ON · OK
                  </div>
                )}

                {/* Casing tertutup sebelum semua baut dibuka */}
                {!casingOpened && (
                  <div className="absolute bottom-4 left-1/2 -translate-x-1/2 px-3 py-1.5 rounded-lg bg-[#0F1423]/90 border border-[#F5A623]/50 text-center pointer-events-none shadow-lg">
                    <div className="font-mono text-xs text-[#F5A623] font-bold">
                      {order.deviceName}
                    </div>
                    <div className="text-[10px] text-[#EAE4D3]/80">
                      Pilih Obeng ({useGameStore.getState().keyBindings.tools[0]}), lalu klik & tahan tiap sekrup
                    </div>
                  </div>
                )}

                {/* Sekrup di sudut casing */}
                {!casingOpened &&
                  screws.map((pos, idx) => {
                    const removed = idx < order.screwsRemoved;
                    if (removed) return null;
                    const isHolding = holdingScrewIdx === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onPointerDown={() => startHoldScrew(idx)}
                        onPointerUp={() => {
                          if (!settings.toggleHoldMode) cancelHoldScrew();
                        }}
                        onPointerLeave={() => {
                          if (!settings.toggleHoldMode) cancelHoldScrew();
                        }}
                        aria-label={`Buka sekrup ${idx + 1}`}
                        style={{ left: `${pos.x}%`, top: `${pos.y}%` }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 w-10 h-10 rounded-full border-2 flex items-center justify-center transition-transform ${
                          selectedTool === 'SCREWDRIVER'
                            ? 'border-[#F5A623] bg-[#8E9AAF] hover:scale-110 cursor-pointer'
                            : 'border-[#EAE4D3]/40 bg-[#647080] cursor-not-allowed'
                        }`}
                        title="Klik & tahan untuk membuka baut"
                      >
                        <span className="w-5 h-0.5 bg-[#0F1423] rotate-45 block" />
                        {isHolding && (
                          <span
                            className="absolute inset-0 rounded-full border-4 border-[#4EF0D0]"
                            style={{ opacity: 0.4 + holdProgress * 0.6, transform: `scale(${1 + holdProgress * 0.2})` }}
                          />
                        )}
                      </button>
                    );
                  })}

                {/* Lapisan debu di atas PCB */}
                {casingOpened && order.dustLevel > 0 && (
                  <div
                    className={`absolute inset-0 rounded-xl pointer-events-none transition-opacity duration-150 ${
                      selectedTool === 'BRUSH' ? 'cursor-crosshair' : ''
                    }`}
                    style={{
                      opacity: Math.min(0.85, (order.dustLevel / 100) * 0.85),
                      backgroundImage:
                        'radial-gradient(circle at 25% 30%, rgba(190,180,155,0.65), transparent 45%), radial-gradient(circle at 75% 65%, rgba(180,170,145,0.7), transparent 50%), radial-gradient(circle at 50% 45%, rgba(175,165,140,0.5), transparent 60%)',
                    }}
                  />
                )}

                {/* Partikel debu */}
                {particles.map((pt) => (
                  <span
                    key={pt.id}
                    style={{ left: `${pt.x}%`, top: `${pt.y}%` }}
                    className="absolute w-2.5 h-2.5 rounded-full bg-[#EAE4D3]/60 pointer-events-none animate-ping"
                  />
                ))}

                {/* Titik modul perbaikan pada PCB */}
                {casingOpened &&
                  order.modules.map((mod) => {
                    const hintedByInterview = Boolean(
                      order.interviewRevealedHints?.moduleTypes.includes(mod.type)
                    );
                    const statusStyle = mod.isCompleted
                      ? 'bg-[#4EF0D0] text-[#0F1423] border-[#EAE4D3]'
                      : mod.isDiagnosed
                        ? 'bg-[#E05A47] text-[#EAE4D3] border-[#F5A623] animate-pulse'
                        : hintedByInterview
                          ? 'bg-[#162738]/95 text-[#4EF0D0] border-[#4EF0D0]'
                          : 'bg-[#0F1423]/90 text-[#F5A623] border-[#EAE4D3]/60';

                    return (
                      <button
                        key={mod.id}
                        type="button"
                        onClick={() => handleModuleClick(mod)}
                        style={{ left: `${mod.position.x}%`, top: `${mod.position.y}%` }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 px-3 py-2 rounded-lg border-2 shadow-lg font-mono text-xs font-bold flex items-center gap-1.5 transition-transform hover:scale-105 ${statusStyle}`}
                      >
                        {mod.isCompleted ? (
                          <CheckCircle2 className="w-4 h-4" />
                        ) : (() => {
                            const reqTool =
                              getMiniGameDefinition(mod.type)?.requiredTool ?? 'MULTIMETER';
                            if (reqTool === 'SOLDER') return <Flame className="w-4 h-4" />;
                            if (reqTool === 'DESOLDER_PUMP') return <Syringe className="w-4 h-4" />;
                            if (reqTool === 'CABLE') return <Cable className="w-4 h-4" />;
                            return <Activity className="w-4 h-4" />;
                          })()}
                        <div className="text-left leading-tight">
                          <div className="flex items-center gap-1">
                            <span>{mod.isCompleted ? '✓' : mod.isDiagnosed ? '▲' : '?'}</span>
                            <span>{mod.label}</span>
                          </div>
                          <div className="ms-text-caption opacity-90">
                            {mod.isCompleted
                              ? `SELESAI · ${mod.accuracyScore}%`
                              : mod.isDiagnosed
                                ? `RUSAK · ${getWorkbenchToolPrompt(
                                    getMiniGameDefinition(mod.type)?.requiredTool ?? 'MULTIMETER'
                                  )}`
                                : hintedByInterview
                                  ? 'PETUNJUK WAWANCARA · Cek Multi (3)'
                                  : 'PERIKSA · Multi (3)'}
                          </div>
                        </div>
                      </button>
                    );
                  })}

                {/* Tombol cepat kuas jika pemain klik untuk menyapu */}
                {casingOpened && selectedTool === 'BRUSH' && order.dustLevel > 0 && (
                  <div className="absolute bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-[#0F1423]/80 text-[11px] font-mono text-[#4EF0D0] pointer-events-none flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Tahan klik & geser di atas PCB untuk menyapu debu</span>
                  </div>
                )}
              </div>
            </div>

            {/* Footer Uji Nyala, Pratinjau Q & Kontrol Veteran */}
            <div className="shrink-0 flex flex-wrap items-center justify-between gap-3 ms-panel px-4 py-2.5">
              <div className="space-y-0.5">
                <div className="ms-text-caption font-mono text-[#EAE4D3]">
                  {order.powerTested
                    ? ID_STRINGS.workbench.powerTestDone
                    : allModulesDone
                      ? 'Semua modul beres! Lakukan Uji Nyala sekarang.'
                      : ID_STRINGS.workbench.powerTestLocked}
                </div>
                <div className="ms-text-caption font-mono text-[#4EF0D0]">
                  Pratinjau Q: {qEstimate.minQ === qEstimate.maxQ ? qEstimate.minQ : `${qEstimate.minQ}–${qEstimate.maxQ}`}{' '}
                  ({ID_STRINGS.qualityTiers[qEstimate.tierAtMax]})
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {canAutoComplete && (
                  <button
                    type="button"
                    onClick={autoCompleteSelectedOrder}
                    title="Selesaikan modul Peringkat 5 ini otomatis (95% akurasi historis, ½ XP, 0 Penguasaan/Momentum)"
                    className="ms-btn ms-btn-ghost ms-text-caption font-bold"
                  >
                    Selesai Otomatis (★5)
                  </button>
                )}

                {nextPendingOrderId && (
                  <button
                    type="button"
                    onClick={selectNextActiveOrder}
                    className="ms-btn ms-btn-ghost ms-text-caption font-mono"
                  >
                    <span>Order Berikutnya</span>
                    <kbd className="ms-kbd">D</kbd>
                  </button>
                )}

                {order.powerTested && !order.isCarryOver && (
                  <button
                    type="button"
                    onClick={() => setViewMode('COUNTER')}
                    className="ms-btn ms-btn-secondary ms-text-body"
                  >
                    Ke Konter &amp; Serahkan
                  </button>
                )}

                <button
                  type="button"
                  disabled={!allModulesDone || order.powerTested}
                  onClick={runPowerTestOnSelected}
                  className={`ms-btn ms-text-body ${
                    order.powerTested
                      ? 'ms-tone-success'
                      : allModulesDone
                        ? 'ms-btn-primary shadow-lg'
                        : 'ms-btn-ghost'
                  }`}
                >
                  <Power className="w-4 h-4" />
                  <span>{ID_STRINGS.workbench.powerTestButton}</span>
                  {allModulesDone && !order.powerTested && <kbd className="ms-kbd">R</kbd>}
                </button>
              </div>
            </div>

            {/* Bilah Petunjuk 1 Baris Meja Kerja */}
            <div className="flex flex-wrap items-center justify-between gap-2 ms-shell-bottom-bar rounded-lg">
              <div className="flex flex-wrap items-center gap-3">
                <KeyHint keys={['1–6']} label="Pilih Alat" />
                <KeyHint keys={['TAB']} label="Konter" />
                <KeyHint keys={['D']} label="Order Lain" />
                <KeyHint keys={['R']} label="Uji Nyala" />
              </div>
              <span className="ms-text-caption font-mono ms-text-secondary">
                Meja Kerja · Klik/tahan modul PCB
              </span>
            </div>
          </div>
        )}
      </section>

      <ComponentDrawer />

      {/* Modal Mini-Game Pluggable */}
      {activeMiniGameModule && order && (() => {
        const def = getMiniGameDefinition(activeMiniGameModule.type);
        if (!def) return null;
        return (
          <MiniGameShell
            definition={def}
            module={activeMiniGameModule}
            orderSeedOffset={order.orderId.length * 17 + order.tier * 101}
            ghostEligible={dailyShiftActive || Boolean(activeScenarioRunId)}
            onClose={closeMiniGame}
          />
        );
      })()}

      {craftBenchOpen && (
        <Suspense fallback={null}>
          <CraftBenchModal isOpen={craftBenchOpen} onClose={() => setCraftBenchOpen(false)} />
        </Suspense>
      )}
      {commissionBenchOpen && (
        <Suspense fallback={null}>
          <CommissionDesignModal
            isOpen={commissionBenchOpen}
            onClose={() => setCommissionBenchOpen(false)}
          />
        </Suspense>
      )}
      {heirloomBenchOpen && (
        <Suspense fallback={null}>
          <HeirloomStationModal
            isOpen={heirloomBenchOpen}
            onClose={() => setHeirloomBenchOpen(false)}
          />
        </Suspense>
      )}
      {evidenceBoardOpen && (
        <Suspense fallback={null}>
          <EvidenceBoardModal
            isOpen={evidenceBoardOpen}
            onClose={() => setEvidenceBoardOpen(false)}
          />
        </Suspense>
      )}
      {researchBoardOpen && (
        <Suspense fallback={null}>
          <ResearchBoardModal
            isOpen={researchBoardOpen}
            onClose={() => setResearchBoardOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
}
