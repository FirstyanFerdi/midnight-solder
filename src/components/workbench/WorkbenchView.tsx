import { useEffect, useRef, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  ArrowLeft,
  Cable,
  CheckCircle2,
  Flame,
  Power,
  Sparkles,
  Syringe,
  Wrench,
} from 'lucide-react';
import { WORKBENCH_BALANCE } from '../../data/balance';
import { getEffectiveStats } from '../../engine/UpgradeEngine';
import { ID_STRINGS } from '../../i18n/id';
import { useGameStore } from '../../store/useGameStore';
import { RepairModule, RepairOrder } from '../../types/game';
import { CircuitGridGame } from '../minigames/CircuitGridGame';
import { ComponentSwapGame } from '../minigames/ComponentSwapGame';
import { OscilloscopeGame } from '../minigames/OscilloscopeGame';
import { SolderingGame } from '../minigames/SolderingGame';
import { ComponentDrawer } from './ComponentDrawer';
import { ToolRack } from './ToolRack';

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
  const selectedOrderId = useGameStore((s) => s.selectedOrderId);
  const selectedTool = useGameStore((s) => s.selectedTool);
  const inventory = useGameStore((s) => s.inventory);
  const ownedUpgrades = useGameStore((s) => s.ownedUpgrades);
  const settings = useGameStore((s) => s.settings);
  const effectiveStats = getEffectiveStats(ownedUpgrades);

  const setViewMode = useGameStore((s) => s.setViewMode);
  const removeScrewOnSelected = useGameStore((s) => s.removeScrewOnSelected);
  const cleanDustOnSelected = useGameStore((s) => s.cleanDustOnSelected);
  const diagnoseModuleOnSelected = useGameStore((s) => s.diagnoseModuleOnSelected);
  const runPowerTestOnSelected = useGameStore((s) => s.runPowerTestOnSelected);
  const pushFeedback = useGameStore((s) => s.pushFeedback);

  const order = activeOrders.find((o) => o.orderId === selectedOrderId) ?? null;

  // Klik-tahan baut state
  const [holdingScrewIdx, setHoldingScrewIdx] = useState<number | null>(null);
  const [holdProgress, setHoldProgress] = useState(0);
  const holdRafRef = useRef<number>(0);

  // Partikel debu & jejak kuas
  const [particles, setParticles] = useState<DustParticle[]>([]);
  const lastBrushRef = useRef<{ x: number; y: number; time: number } | null>(null);

  // Hook modal mini-game (diisi penuh di Milestone 4)
  const [activeMiniGameModule, setActiveMiniGameModule] = useState<RepairModule | null>(null);

  // Bersihkan rAF hold jika unmount atau ganti order
  useEffect(() => {
    return () => {
      if (holdRafRef.current) window.cancelAnimationFrame(holdRafRef.current);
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
      window.setTimeout(() => {
        setParticles((prev) => prev.filter((p) => p.id !== id));
      }, 280);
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

    if (selectedTool === 'MULTIMETER') {
      if (mod.isDiagnosed) {
        if (mod.type === 'OSCILLOSCOPE') {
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

    if (mod.type === 'SOLDERING') {
      if (selectedTool !== 'SOLDER') {
        pushFeedback(ID_STRINGS.workbench.wrongToolForModule, 'warn', true);
        return;
      }
      if (inventory.solderTin <= 0) {
        pushFeedback(ID_STRINGS.workbench.noSolderTin, 'error', true);
        return;
      }
      setActiveMiniGameModule(mod);
      return;
    }

    if (mod.type === 'COMPONENT_SWAP') {
      if (selectedTool !== 'DESOLDER_PUMP') {
        pushFeedback(ID_STRINGS.workbench.wrongToolForModule, 'warn', true);
        return;
      }
      setActiveMiniGameModule(mod);
      return;
    }

    if (mod.type === 'CIRCUIT_ROUTE') {
      if (selectedTool !== 'CABLE') {
        pushFeedback(ID_STRINGS.workbench.wrongToolForModule, 'warn', true);
        return;
      }
      setActiveMiniGameModule(mod);
      return;
    }

    if (mod.type === 'OSCILLOSCOPE') {
      pushFeedback(ID_STRINGS.workbench.wrongToolForModule, 'warn', true);
    }
  };

  const screws = order
    ? SCREW_COORDS[order.screwsTotal] ?? SCREW_COORDS[4]
    : [];

  const cleanliness = order ? Math.max(0, 100 - order.dustLevel) : 100;
  const casingOpened = order ? order.screwsRemoved >= order.screwsTotal : false;
  const allModulesDone = order ? order.modules.every((m) => m.isCompleted) : false;

  return (
    <div className="flex-1 flex overflow-hidden bg-[#1A3B3A]">
      <ToolRack />

      {/* Area matras kerja */}
      <section className="relative flex-1 flex flex-col p-5 overflow-hidden">
        {/* Pola grid milimeter cutting mat */}
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{
            backgroundImage:
              'linear-gradient(to right, #4EF0D0 1px, transparent 1px), linear-gradient(to bottom, #4EF0D0 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        {!order ? (
          <div className="relative z-10 flex-1 flex flex-col items-center justify-center text-center gap-3">
            <div className="p-5 rounded-xl border border-[#F5A623]/40 bg-[#0F1423]/85 max-w-md">
              <h2 className="text-lg font-bold text-[#F5A623]">
                {ID_STRINGS.workbench.noOrderTitle}
              </h2>
              <p className="mt-1 text-sm text-[#EAE4D3]/75">
                {ID_STRINGS.workbench.noOrderDesc}
              </p>
              <button
                type="button"
                onClick={() => setViewMode('COUNTER')}
                className="mt-4 px-4 py-2 rounded-lg bg-[#F5A623] text-[#0F1423] font-bold text-sm inline-flex items-center gap-2"
              >
                <ArrowLeft className="w-4 h-4" />
                {ID_STRINGS.hud.toCounter}
              </button>
            </div>
          </div>
        ) : (
          <div className="relative z-10 flex-1 flex flex-col gap-4">
            {/* Sticky Note atas + Mangkuk Magnet */}
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1 max-w-2xl rounded-lg bg-[#F5D67B] text-[#1D1B16] px-4 py-3 shadow-md border-l-4 border-[#B88218]">
                <div className="flex items-center justify-between gap-3">
                  <div className="font-bold text-sm">
                    {ID_STRINGS.workbench.stickyTitle}: {order.deviceName} ({order.customerName})
                  </div>
                  <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#1D1B16]/10 font-bold">
                    {computeStageLabel(order)}
                  </span>
                </div>
                <p className="text-xs mt-1 italic">"{order.symptomText}"</p>
                <div className="mt-2 flex flex-wrap gap-3 text-[11px] font-mono">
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
                </div>
              </div>

              {/* Mangkuk Magnet Sekrup */}
              <div className="w-40 rounded-xl border-2 border-[#EAE4D3]/30 bg-[#0F1423]/90 p-2.5 text-center shadow">
                <div className="text-[11px] font-mono text-[#4EF0D0]">
                  {ID_STRINGS.workbench.screwBowl}
                </div>
                <div className="mt-2 flex items-center justify-center gap-1.5 min-h-[24px]">
                  {Array.from({ length: order.screwsRemoved }).map((_, i) => (
                    <span
                      key={i}
                      className="w-3.5 h-3.5 rounded-full bg-[#C5D0D8] border border-[#0F1423] shadow animate-pop-in"
                      title="Sekrup tersimpan"
                    />
                  ))}
                  {order.screwsRemoved === 0 && (
                    <span className="text-[10px] text-[#EAE4D3]/45 font-mono">Kosong</span>
                  )}
                </div>
              </div>
            </div>

            {casingOpened && order.dustLevel > WORKBENCH_BALANCE.dustThresholdFalseReading && (
              <div className="self-start px-3 py-1.5 rounded bg-[#E05A47]/20 border border-[#E05A47] text-xs font-mono text-[#EAE4D3] flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-[#E05A47]" />
                <span>{ID_STRINGS.workbench.dustWarning}</span>
              </div>
            )}

            {/* Badan Perangkat & PCB di tengah matras */}
            <div className="flex-1 flex items-center justify-center">
              <div
                onPointerMove={handleDustPointerMove}
                onPointerDown={handleDustPointerMove}
                className={`relative w-[560px] h-[320px] rounded-2xl border-4 shadow-2xl transition-colors ${
                  casingOpened
                    ? 'bg-[#1E5631] border-[#2C353D]'
                    : 'bg-[#2C353D] border-[#4A5562]'
                }`}
              >
                {/* Jalur tembaga dekoratif PCB saat casing terbuka */}
                {casingOpened && (
                  <svg
                    viewBox="0 0 560 320"
                    className="absolute inset-0 w-full h-full pointer-events-none opacity-45"
                  >
                    <path
                      d="M40 60 H180 L210 95 H390 L420 60 H515"
                      fill="none"
                      stroke="#4EF0D0"
                      strokeWidth="3"
                    />
                    <path
                      d="M55 240 H195 L235 205 H380 L435 245 H505"
                      fill="none"
                      stroke="#F5A623"
                      strokeWidth="2.5"
                    />
                    <rect x="245" y="130" width="70" height="55" rx="6" fill="#0F1423" stroke="#C5D0D8" strokeWidth="2" />
                    <text x="280" y="162" textAnchor="middle" fill="#EAE4D3" fontSize="11" fontFamily="monospace">
                      MCU-01
                    </text>
                    {/* LED Indikator Uji Nyala */}
                    <circle
                      cx="490"
                      cy="40"
                      r="8"
                      fill={order.powerTested ? '#4EF0D0' : '#2C353D'}
                      stroke="#EAE4D3"
                      strokeWidth="1.5"
                    />
                  </svg>
                )}

                {casingOpened && order.powerTested && (
                  <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-[#4EF0D0]/20 border border-[#4EF0D0] text-[10px] font-mono font-bold text-[#4EF0D0] shadow-[0_0_16px_rgba(78,240,208,0.6)] animate-pop-in">
                    POWER ON · OK
                  </div>
                )}

                {/* Casing tertutup sebelum semua baut dibuka */}
                {!casingOpened && (
                  <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                    <Wrench className="w-8 h-8 text-[#F5A623] mb-2 opacity-80" />
                    <div className="font-mono text-sm text-[#EAE4D3] font-bold">
                      {order.deviceName}
                    </div>
                    <div className="text-xs text-[#EAE4D3]/70 mt-1">
                      Pilih Obeng (1), lalu klik & tahan tiap sekrup di sudut casing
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
                        onPointerUp={cancelHoldScrew}
                        onPointerLeave={cancelHoldScrew}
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
                    const statusStyle = mod.isCompleted
                      ? 'bg-[#4EF0D0] text-[#0F1423] border-[#EAE4D3]'
                      : mod.isDiagnosed
                        ? 'bg-[#E05A47] text-[#EAE4D3] border-[#F5A623] animate-pulse'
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
                        ) : mod.type === 'SOLDERING' ? (
                          <Flame className="w-4 h-4" />
                        ) : mod.type === 'COMPONENT_SWAP' ? (
                          <Syringe className="w-4 h-4" />
                        ) : mod.type === 'CIRCUIT_ROUTE' ? (
                          <Cable className="w-4 h-4" />
                        ) : (
                          <Activity className="w-4 h-4" />
                        )}
                        <div className="text-left leading-tight">
                          <div>{mod.label}</div>
                          <div className="text-[10px] opacity-85">
                            {mod.isCompleted
                              ? `Akurasi ${mod.accuracyScore}%`
                              : mod.isDiagnosed
                                ? mod.type === 'SOLDERING'
                                  ? 'Rusak · Solder (4)'
                                  : mod.type === 'COMPONENT_SWAP'
                                    ? 'Rusak · Sedot Timah (5)'
                                    : mod.type === 'CIRCUIT_ROUTE'
                                      ? 'Rusak · Kabel (6)'
                                      : 'Rusak · Multimeter (3)'
                                : 'Cek Multimeter (3)'}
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

            {/* Footer Uji Nyala */}
            <div className="flex items-center justify-between bg-[#0F1423]/90 border border-[#EAE4D3]/15 rounded-xl px-4 py-3">
              <div className="text-xs font-mono text-[#EAE4D3]/80">
                {order.powerTested
                  ? ID_STRINGS.workbench.powerTestDone
                  : allModulesDone
                    ? 'Semua modul beres! Lakukan Uji Nyala sekarang.'
                    : ID_STRINGS.workbench.powerTestLocked}
              </div>

              <div className="flex items-center gap-3">
                {order.powerTested && !order.isCarryOver && (
                  <button
                    type="button"
                    onClick={() => setViewMode('COUNTER')}
                    className="px-4 py-2 rounded-lg bg-[#4EF0D0] text-[#0F1423] font-bold text-sm hover:brightness-110"
                  >
                    Ke Konter & Serahkan
                  </button>
                )}

                <button
                  type="button"
                  disabled={!allModulesDone || order.powerTested}
                  onClick={runPowerTestOnSelected}
                  className={`px-4 py-2 rounded-lg font-bold text-sm inline-flex items-center gap-2 transition-all ${
                    order.powerTested
                      ? 'bg-[#1E5631] text-[#4EF0D0] border border-[#4EF0D0]'
                      : allModulesDone
                        ? 'bg-[#F5A623] text-[#0F1423] hover:brightness-110 shadow-lg'
                        : 'bg-[#2C353D] text-[#EAE4D3]/40 cursor-not-allowed'
                  }`}
                >
                  <Power className="w-4 h-4" />
                  <span>{ID_STRINGS.workbench.powerTestButton}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      <ComponentDrawer />

      {/* Modal Mini-Game Taktil */}
      {activeMiniGameModule?.type === 'SOLDERING' && (
        <SolderingGame
          module={activeMiniGameModule}
          onClose={() => setActiveMiniGameModule(null)}
        />
      )}
      {activeMiniGameModule?.type === 'COMPONENT_SWAP' && (
        <ComponentSwapGame
          module={activeMiniGameModule}
          onClose={() => setActiveMiniGameModule(null)}
        />
      )}
      {activeMiniGameModule?.type === 'CIRCUIT_ROUTE' && order && (
        <CircuitGridGame
          module={activeMiniGameModule}
          orderSeedOffset={order.orderId.length * 17 + order.tier * 101}
          onClose={() => setActiveMiniGameModule(null)}
        />
      )}
      {activeMiniGameModule?.type === 'OSCILLOSCOPE' && order && (
        <OscilloscopeGame
          module={activeMiniGameModule}
          orderSeedOffset={order.orderId.length * 31 + order.tier * 211}
          onClose={() => setActiveMiniGameModule(null)}
        />
      )}
    </div>
  );
}
