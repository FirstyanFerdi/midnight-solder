import {
  Beaker,
  Compass,
  FileText,
  FlaskConical,
  Maximize2,
  Play,
  RotateCcw,
  Sparkles,
  UserCheck,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { RESEARCH_BALANCE } from '../../data/balance';
import { pickNextLarasArcNode } from '../../data/dialogue/laras';
import {
  EUREKA_BY_ID,
  EUREKA_CATALOG,
  EurekaDiscoverySpec,
  RESEARCH_BRANCH_META,
  RESEARCH_EXPERIMENTS,
  RESEARCH_NODES,
  RESEARCH_NODES_BY_ID,
  RESEARCH_SCHEMAS,
  ResearchExperimentSpec,
  ResearchNodeSpec,
} from '../../data/research';
import {
  aggregateResearchEffects,
  canRespecResearch,
  canUnlockResearchNode,
  computeResearchLevel,
} from '../../engine/ResearchEngine';
import { useGameStore } from '../../store/useGameStore';
import { MiniGameResult, RepairModule, ResearchBranchId } from '../../types/game';
import {
  Badge,
  Button,
  EmptyState,
  KeyHint,
  Modal,
  Panel,
  ProgressBar,
  Tab,
  type TabItem,
} from '../../ui/kit';
import { getAllMiniGameDefinitions } from '../minigames/core/MiniGameRegistry';
import { MiniGameShell } from '../minigames/core/MiniGameShell';

export interface ResearchBoardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

type ResearchTabId = 'PAPAN' | 'EKSPERIMEN' | 'SKEMA' | 'EUREKA';

const BRANCH_ROW_GAP = 148;
const TIER_COL_GAP = 196;
const BOARD_PADDING_X = 28;
const BOARD_PADDING_Y = 24;
const NODE_W = 164;
const NODE_H = 82;

function getNodePosition(node: ResearchNodeSpec): { x: number; y: number } {
  const branchIndex = Math.max(
    0,
    RESEARCH_BRANCH_META.findIndex((b) => b.id === node.branchId)
  );
  const laneOffset = node.lane === 'ATAS' ? -30 : node.lane === 'BAWAH' ? 30 : 0;
  return {
    x: BOARD_PADDING_X + (node.tier - 1) * TIER_COL_GAP,
    y: BOARD_PADDING_Y + branchIndex * BRANCH_ROW_GAP + 44 + laneOffset,
  };
}

export function ResearchBoardModal({ isOpen, onClose }: ResearchBoardModalProps) {
  const day = useGameStore((s) => s.day);
  const seed = useGameStore((s) => s.seed);
  const reduceMotion = useGameStore((s) => s.settings.reduceMotion);
  const researchState = useGameStore((s) => s.researchState);
  const storyFlags = useGameStore((s) => s.storyFlags);
  const unlockResearchNodeById = useGameStore((s) => s.unlockResearchNodeById);
  const respecResearch = useGameStore((s) => s.respecResearch);
  const startResearchExperimentAction = useGameStore((s) => s.startResearchExperimentAction);
  const completeResearchExperimentAction = useGameStore((s) => s.completeResearchExperimentAction);
  const triggerLarasArcIfPending = useGameStore((s) => s.triggerLarasArcIfPending);

  const [activeTab, setActiveTab] = useState<ResearchTabId>('PAPAN');
  const [selectedBranchFilter, setSelectedBranchFilter] = useState<ResearchBranchId | 'ALL'>('ALL');
  const [selectedNodeId, setSelectedNodeId] = useState<string>('res_pres_1');
  const [eurekaSpotlight, setEurekaSpotlight] = useState<EurekaDiscoverySpec | null>(null);
  const [activeExperiment, setActiveExperiment] = useState<ResearchExperimentSpec | null>(null);

  // Pan & Zoom Papan Riset
  const [zoom, setZoom] = useState<number>(0.92);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const dragOriginRef = useRef<{ x: number; y: number; startPanX: number; startPanY: number } | null>(
    null
  );

  const researchLevel = computeResearchLevel(researchState.unlockedNodeIds);
  const effects = useMemo(
    () => aggregateResearchEffects(researchState.unlockedNodeIds),
    [researchState.unlockedNodeIds]
  );
  const respecCheck = useMemo(
    () => canRespecResearch(researchState, day),
    [day, researchState]
  );
  const pendingLarasNode = useMemo(
    () => pickNextLarasArcNode(researchState, storyFlags),
    [researchState, storyFlags]
  );

  const selectedNode = RESEARCH_NODES_BY_ID[selectedNodeId] ?? RESEARCH_NODES[0];
  const selectedCheck = canUnlockResearchNode(researchState, selectedNode.id, day);

  const visibleNodes = useMemo(
    () =>
      selectedBranchFilter === 'ALL'
        ? RESEARCH_NODES
        : RESEARCH_NODES.filter((n) => n.branchId === selectedBranchFilter),
    [selectedBranchFilter]
  );

  const boardWidth = BOARD_PADDING_X * 2 + 5 * TIER_COL_GAP + NODE_W;
  const boardHeight =
    BOARD_PADDING_Y * 2 +
    (selectedBranchFilter === 'ALL' ? RESEARCH_BRANCH_META.length : 1) * BRANCH_ROW_GAP +
    36;

  const getRelativeY = (node: ResearchNodeSpec) => {
    if (selectedBranchFilter === 'ALL') return getNodePosition(node).y;
    const laneOffset = node.lane === 'ATAS' ? -30 : node.lane === 'BAWAH' ? 30 : 0;
    return BOARD_PADDING_Y + 48 + laneOffset;
  };

  const clampZoom = (next: number) => Math.max(0.7, Math.min(1.35, Math.round(next * 100) / 100));

  const handleBoardKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = 36;
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPan((p) => ({ ...p, x: Math.min(180, p.x + step) }));
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPan((p) => ({ ...p, x: Math.max(-720, p.x - step) }));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setPan((p) => ({ ...p, y: Math.min(160, p.y + step) }));
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setPan((p) => ({ ...p, y: Math.max(-540, p.y - step) }));
    } else if (e.key === '+' || e.key === '=') {
      e.preventDefault();
      setZoom((z) => clampZoom(z + 0.1));
    } else if (e.key === '-' || e.key === '_') {
      e.preventDefault();
      setZoom((z) => clampZoom(z - 0.1));
    } else if (e.key === '0') {
      e.preventDefault();
      setZoom(0.92);
      setPan({ x: 0, y: 0 });
    }
  };

  const handlePointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    dragOriginRef.current = {
      x: e.clientX,
      y: e.clientY,
      startPanX: pan.x,
      startPanY: pan.y,
    };
  };

  const handlePointerMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!dragOriginRef.current) return;
    const dx = e.clientX - dragOriginRef.current.x;
    const dy = e.clientY - dragOriginRef.current.y;
    setPan({
      x: Math.max(-720, Math.min(180, dragOriginRef.current.startPanX + dx)),
      y: Math.max(-540, Math.min(160, dragOriginRef.current.startPanY + dy)),
    });
  };

  const handlePointerUp = () => {
    dragOriginRef.current = null;
  };

  const handleUnlockSelected = () => {
    const ok = unlockResearchNodeById(selectedNode.id);
    if (ok) {
      const euk = EUREKA_BY_ID[selectedNode.eurekaId];
      if (euk) setEurekaSpotlight(euk);
    }
  };

  const handleStartExperiment = (exp: ResearchExperimentSpec) => {
    const started = startResearchExperimentAction(exp.id);
    if (started) {
      setActiveExperiment(started);
    }
  };

  const experimentDef = useMemo(() => {
    if (!activeExperiment) return null;
    return getAllMiniGameDefinitions().find((d) => d.id === activeExperiment.moduleType) ?? null;
  }, [activeExperiment]);

  const experimentModule: RepairModule | null = useMemo(() => {
    if (!activeExperiment) return null;
    return {
      id: `res_exp_${activeExperiment.id}`,
      label: `Eksperimen · ${activeExperiment.title}`,
      type: activeExperiment.moduleType,
      variant: activeExperiment.variant,
      moduleSeed: seed + day * 67 + activeExperiment.id.length * 41,
      position: { x: 50, y: 50 },
      requiredPart: activeExperiment.moduleType === 'COMPONENT_SWAP' ? 'resistor' : undefined,
      difficulty: activeExperiment.difficulty,
      isDiagnosed: true,
      isCompleted: false,
      accuracyScore: 0,
    };
  }, [activeExperiment, day, seed]);

  if (!isOpen) return null;

  if (activeExperiment && experimentDef && experimentModule) {
    return (
      <MiniGameShell
        definition={experimentDef}
        module={experimentModule}
        isPractice={true}
        ghostEligible={false}
        onComplete={(res: MiniGameResult) => {
          completeResearchExperimentAction(activeExperiment.id, res.accuracy);
          const expEureka = EUREKA_BY_ID[activeExperiment.eurekaId];
          if (expEureka) setEurekaSpotlight(expEureka);
        }}
        onClose={() => setActiveExperiment(null)}
      />
    );
  }

  const tabs: TabItem<ResearchTabId>[] = [
    {
      id: 'PAPAN',
      label: 'Papan Riset',
      icon: <Compass className="w-4 h-4" aria-hidden="true" />,
      badgeText: `${researchState.unlockedNodeIds.length}/${RESEARCH_NODES.length}`,
    },
    {
      id: 'EKSPERIMEN',
      label: 'Eksperimen Kecil',
      icon: <FlaskConical className="w-4 h-4" aria-hidden="true" />,
      badgeText: `${researchState.experimentsCompleted.length}/${RESEARCH_EXPERIMENTS.length}`,
    },
    {
      id: 'SKEMA',
      label: 'Skema Tercetak',
      icon: <FileText className="w-4 h-4" aria-hidden="true" />,
      badgeText: `${researchState.unlockedSchemaIds.length}/${RESEARCH_SCHEMAS.length}`,
    },
    {
      id: 'EUREKA',
      label: 'Arsip Eureka!',
      icon: <Sparkles className="w-4 h-4" aria-hidden="true" />,
      badgeText: `${researchState.eurekaUnlockedIds.length}/${EUREKA_CATALOG.length}`,
      hasDot: eurekaSpotlight !== null,
    },
  ];

  const activeEffectsList: Array<{ label: string; value: string }> = [];
  if (effects.solderGoldZoneDelta > 0)
    activeEffectsList.push({ label: 'Zona Emas Solder', value: `+${Math.round(effects.solderGoldZoneDelta * 100)}%` });
  if (effects.solderSpeedDelta > 0)
    activeEffectsList.push({ label: 'Kecepatan Solder', value: `+${Math.round(effects.solderSpeedDelta * 100)}%` });
  if (effects.oscToleranceDelta > 0)
    activeEffectsList.push({ label: 'Toleransi Osiloskop', value: `+${Math.round(effects.oscToleranceDelta * 100)}%` });
  if (effects.coilWindingToleranceDelta > 0)
    activeEffectsList.push({ label: 'Toleransi Kumparan', value: `+${Math.round(effects.coilWindingToleranceDelta * 100)}%` });
  if (effects.falseReadingReduction > 0)
    activeEffectsList.push({ label: 'Kurangi Salah Probe', value: `-${Math.round(effects.falseReadingReduction * 100)}%` });
  if (effects.tinSaveDelta > 0)
    activeEffectsList.push({ label: 'Hemat Timah', value: `+${Math.round(effects.tinSaveDelta * 100)}%` });
  if (effects.craftSellBonusDelta > 0)
    activeEffectsList.push({ label: 'Harga Jual Rakitan', value: `+${Math.round(effects.craftSellBonusDelta * 100)}%` });
  if (effects.commissionBonusDelta > 0)
    activeEffectsList.push({ label: 'Bonus Pesanan Khusus', value: `+${Math.round(effects.commissionBonusDelta * 100)}%` });
  if (effects.screwSpeedDelta > 0)
    activeEffectsList.push({ label: 'Kecepatan Obeng', value: `+${Math.round(effects.screwSpeedDelta * 100)}%` });
  if (effects.brushCleanDelta > 0)
    activeEffectsList.push({ label: 'Radius Sapuan Kuas', value: `+${Math.round(effects.brushCleanDelta * 100)}%` });
  if (effects.rustScrubRadiusDelta > 0)
    activeEffectsList.push({ label: 'Radius Gosok Karat', value: `+${Math.round(effects.rustScrubRadiusDelta * 100)}%` });
  if (effects.focusDecayReduction > 0)
    activeEffectsList.push({ label: 'Ketahanan Fokus', value: `-${Math.round(effects.focusDecayReduction * 100)}% lelah` });
  if (effects.patienceDelta > 0)
    activeEffectsList.push({ label: 'Kesabaran Pelanggan', value: `+${Math.round(effects.patienceDelta * 100)}%` });
  if (effects.secretMemoryChanceDelta > 0)
    activeEffectsList.push({ label: 'Peluang Kenangan', value: `+${Math.round(effects.secretMemoryChanceDelta * 100)}%` });
  if (effects.scavengePrecisionDelta > 0)
    activeEffectsList.push({ label: 'Presisi Scavenge', value: `+${Math.round(effects.scavengePrecisionDelta * 100)}%` });

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="xl"
      stackLevel={1}
      title="Laboratorium Riset & Papan Skema"
      subtitle="Riset bercabang bebas grinding · Setiap peningkatan dibatasi keras maks +20% · Riset Ulang gratis 1x/hari"
      headerBadge={
        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="warning" showSymbol={true}>
            Lv.Riset {researchLevel}
          </Badge>
          <Badge tone="info" showSymbol={false}>
            Catatan: {researchState.notes} · Jam: {researchState.researchHours}
          </Badge>
        </div>
      }
      footer={
        <div className="flex flex-wrap items-center justify-between gap-2 w-full">
          <div className="flex flex-wrap items-center gap-3">
            <KeyHint keys={['Panah']} label="Geser Papan" />
            <KeyHint keys={['+', '-']} label="Zoom" />
            <KeyHint keys={['ESC']} label="Tutup" />
          </div>
          <Button variant="secondary" onClick={onClose}>
            Tutup Lab
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Bilah Status Bu Dokter Laras + Eureka Terakhir */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
          <Panel variant="inset" className="p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="space-y-0.5">
                <p className="ms-text-body font-bold ms-text-cream flex items-center gap-2">
                  <UserCheck className="w-4 h-4 ms-text-cyan shrink-0" aria-hidden="true" />
                  <span>Bu Dokter Laras · Penasihat Lab</span>
                </p>
                <p className="ms-text-caption ms-text-secondary">
                  {researchState.larasMet
                    ? `Babak cerita ${researchState.larasArcStage}/3 selesai · Pengetahuan dibagi tanpa kejar target.`
                    : 'Buka simpul riset pertama untuk menyapa Bu Laras di bengkel.'}
                </p>
              </div>
              {pendingLarasNode && (
                <Button
                  variant="primary"
                  onClick={() => {
                    onClose();
                    triggerLarasArcIfPending();
                  }}
                >
                  Sapa Bu Laras
                </Button>
              )}
            </div>
          </Panel>

          <div
            aria-live="polite"
            className="ms-9slice-panel ms-9slice-inset p-3 flex items-start gap-2.5"
          >
            <Beaker className="w-4 h-4 ms-text-amber shrink-0 mt-0.5" aria-hidden="true" />
            {eurekaSpotlight ? (
              <div className="space-y-0.5 min-w-0">
                <p className="ms-text-caption font-mono font-bold ms-text-amber">
                  EUREKA! {eurekaSpotlight.title}
                </p>
                <p className="ms-text-caption ms-text-cream">"{eurekaSpotlight.quote}"</p>
              </div>
            ) : (
              <div className="space-y-0.5">
                <p className="ms-text-caption font-mono font-bold ms-text-cyan">
                  Sumber Catatan &amp; Jam Riset
                </p>
                <p className="ms-text-caption ms-text-secondary">
                  Didapat otomatis dari servis rapi, Wawancara jeli, Kasus Misteri, Ujian, atau Eksperimen Kecil.
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Tab Utama Lab Riset */}
        <Tab
          items={tabs}
          activeId={activeTab}
          ariaLabel="Bagian Laboratorium Riset"
          onSelect={setActiveTab}
        />

        {/* TAB 1: PAPAN RISET (PAN & ZOOM DAG) */}
        {activeTab === 'PAPAN' && (
          <div className="space-y-3">
            {/* Filter cabang & kontrol zoom */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter cabang riset">
                <Button
                  variant={selectedBranchFilter === 'ALL' ? 'primary' : 'ghost'}
                  onClick={() => setSelectedBranchFilter('ALL')}
                >
                  Semua ({RESEARCH_BRANCH_META.length})
                </Button>
                {RESEARCH_BRANCH_META.map((b) => (
                  <Button
                    key={b.id}
                    variant={selectedBranchFilter === b.id ? 'primary' : 'ghost'}
                    onClick={() => {
                      setSelectedBranchFilter(b.id);
                      const first = RESEARCH_NODES.find((n) => n.branchId === b.id);
                      if (first) setSelectedNodeId(first.id);
                      setPan({ x: 0, y: 0 });
                    }}
                  >
                    <span aria-hidden="true">{b.icon}</span>
                    <span>{b.name}</span>
                  </Button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <Button
                  variant="icon"
                  aria-label="Perkecil Papan"
                  onClick={() => setZoom((z) => clampZoom(z - 0.1))}
                >
                  <ZoomOut className="w-4 h-4" aria-hidden="true" />
                </Button>
                <span className="ms-text-caption font-mono ms-text-cream min-w-12 text-center">
                  {Math.round(zoom * 100)}%
                </span>
                <Button
                  variant="icon"
                  aria-label="Perbesar Papan"
                  onClick={() => setZoom((z) => clampZoom(z + 0.1))}
                >
                  <ZoomIn className="w-4 h-4" aria-hidden="true" />
                </Button>
                <Button
                  variant="ghost"
                  aria-label="Atur ulang posisi papan"
                  onClick={() => {
                    setZoom(0.92);
                    setPan({ x: 0, y: 0 });
                  }}
                >
                  <Maximize2 className="w-4 h-4" aria-hidden="true" />
                  <span>Reset</span>
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
              {/* Viewport Papan Riset Interaktif (Pan + Zoom Mouse & Keyboard) */}
              <div
                tabIndex={0}
                role="region"
                aria-label="Kanvas Papan Riset Bercabang. Gunakan tombol panah untuk menggeser dan + atau - untuk zoom."
                onKeyDown={handleBoardKeyDown}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="lg:col-span-2 relative overflow-hidden rounded-lg ms-9slice-panel ms-9slice-inset cursor-grab active:cursor-grabbing focus:outline-none"
                style={{ minHeight: '340px', maxHeight: '420px' }}
              >
                <div
                  style={{
                    width: `${boardWidth}px`,
                    height: `${boardHeight}px`,
                    transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
                    transformOrigin: 'top left',
                    transition: reduceMotion ? 'none' : 'transform 140ms ease-out',
                  }}
                  className="relative select-none"
                >
                  {/* Garis penghubung DAG & pasangan eksklusif */}
                  <svg
                    width={boardWidth}
                    height={boardHeight}
                    className="absolute inset-0 pointer-events-none"
                    aria-hidden="true"
                  >
                    {visibleNodes.map((node) => {
                      const pos = { x: getNodePosition(node).x, y: getRelativeY(node) };
                      return node.prereqIds.map((pid) => {
                        const parent = RESEARCH_NODES_BY_ID[pid];
                        if (!parent) return null;
                        if (selectedBranchFilter !== 'ALL' && parent.branchId !== selectedBranchFilter) {
                          return null;
                        }
                        const pPos = { x: getNodePosition(parent).x, y: getRelativeY(parent) };
                        const bothUnlocked =
                          researchState.unlockedNodeIds.includes(node.id) &&
                          researchState.unlockedNodeIds.includes(parent.id);
                        return (
                          <line
                            key={`${pid}->${node.id}`}
                            x1={pPos.x + NODE_W}
                            y1={pPos.y + NODE_H / 2}
                            x2={pos.x}
                            y2={pos.y + NODE_H / 2}
                            stroke={bothUnlocked ? 'var(--ms-accent-amber)' : 'var(--ms-accent-cyan)'}
                            strokeOpacity={bothUnlocked ? 0.95 : 0.35}
                            strokeWidth={bothUnlocked ? 3 : 2}
                          />
                        );
                      });
                    })}
                    {visibleNodes.map((node) => {
                      if (!node.exclusivePartnerId || node.id > node.exclusivePartnerId) return null;
                      const partner = RESEARCH_NODES_BY_ID[node.exclusivePartnerId];
                      if (!partner) return null;
                      const aPos = { x: getNodePosition(node).x, y: getRelativeY(node) };
                      const bPos = { x: getNodePosition(partner).x, y: getRelativeY(partner) };
                      return (
                        <line
                          key={`excl-${node.id}-${partner.id}`}
                          x1={aPos.x + NODE_W / 2}
                          y1={aPos.y + NODE_H}
                          x2={bPos.x + NODE_W / 2}
                          y2={bPos.y}
                          stroke="var(--ms-accent-coral)"
                          strokeOpacity={0.6}
                          strokeWidth={2}
                          strokeDasharray="4 4"
                        />
                      );
                    })}
                  </svg>

                  {/* Simpul-simpul Papan Riset */}
                  {visibleNodes.map((node) => {
                    const pos = { x: getNodePosition(node).x, y: getRelativeY(node) };
                    const isUnlocked = researchState.unlockedNodeIds.includes(node.id);
                    const isLockedExcl = researchState.lockedExclusiveIds.includes(node.id);
                    const unlockCheck = canUnlockResearchNode(researchState, node.id, day);
                    const isSelected = selectedNode.id === node.id;
                    const branchMeta = RESEARCH_BRANCH_META.find((b) => b.id === node.branchId);

                    const borderTone = isUnlocked
                      ? 'ms-tone-success'
                      : unlockCheck.ok
                        ? 'ms-tone-warning'
                        : isLockedExcl
                          ? 'ms-tone-danger'
                          : 'ms-tone-disabled';

                    return (
                      <button
                        key={node.id}
                        type="button"
                        onClick={() => setSelectedNodeId(node.id)}
                        style={{
                          left: `${pos.x}px`,
                          top: `${pos.y}px`,
                          width: `${NODE_W}px`,
                          height: `${NODE_H}px`,
                        }}
                        className={`absolute rounded-lg p-2 text-left flex flex-col justify-between ms-9slice-panel cursor-pointer ${borderTone} ${
                          isSelected ? 'ring-2 ring-current' : ''
                        }`.trim()}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="ms-text-caption font-mono font-bold truncate">
                            {branchMeta?.icon} T{node.tier}
                            {node.exclusivePartnerId ? ' ⇄' : ''}
                          </span>
                          <span className="ms-text-caption font-mono shrink-0">
                            {isUnlocked
                              ? '✓ Buka'
                              : isLockedExcl
                                ? '⊘ Kunci'
                                : `${node.costNotes}C·${node.costHours}J`}
                          </span>
                        </div>
                        <p className="ms-text-caption font-bold leading-tight line-clamp-2 ms-text-cream">
                          {node.name}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Panel Inspeksi Simpul Terpilih + Ringkasan Efek <= +20% */}
              <div className="space-y-3">
                <Panel variant="card" className="p-3.5 space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="ms-text-caption font-mono ms-text-cyan font-bold">
                        Tingkat {selectedNode.tier} ·{' '}
                        {RESEARCH_BRANCH_META.find((b) => b.id === selectedNode.branchId)?.name}
                      </p>
                      <h3 className="ms-text-heading ms-text-amber leading-snug">
                        {selectedNode.name}
                      </h3>
                    </div>
                    {researchState.unlockedNodeIds.includes(selectedNode.id) ? (
                      <Badge tone="success">Terbuka</Badge>
                    ) : researchState.lockedExclusiveIds.includes(selectedNode.id) ? (
                      <Badge tone="danger">Eksklusif</Badge>
                    ) : selectedCheck.ok ? (
                      <Badge tone="warning">Siap</Badge>
                    ) : (
                      <Badge tone="disabled">Terkunci</Badge>
                    )}
                  </div>

                  <p className="ms-text-body ms-text-cream leading-relaxed">
                    {selectedNode.description}
                  </p>

                  <div className="ms-9slice-panel ms-9slice-inset p-2.5 space-y-1">
                    <p className="ms-text-caption font-mono font-bold ms-text-amber">
                      Manfaat Terukur:
                    </p>
                    <p className="ms-text-caption ms-text-cream">{selectedNode.effectSummary}</p>
                    {selectedNode.exclusivePartnerId && (
                      <p className="ms-text-caption ms-text-secondary">
                        ⇄ Berpasangan dengan:{' '}
                        <strong className="ms-text-cream">
                          {RESEARCH_NODES_BY_ID[selectedNode.exclusivePartnerId]?.name}
                        </strong>
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between ms-text-caption font-mono">
                    <span className="ms-text-secondary">
                      Biaya: <strong className="ms-text-cream">{selectedNode.costNotes} Catatan</strong> ·{' '}
                      <strong className="ms-text-cream">{selectedNode.costHours} Jam</strong>
                    </span>
                    <span className="ms-text-secondary">Min. Hari {selectedNode.minDay}</span>
                  </div>

                  {!selectedCheck.ok && !researchState.unlockedNodeIds.includes(selectedNode.id) && (
                    <p className="ms-text-caption ms-text-secondary">{selectedCheck.reason}</p>
                  )}

                  <div className="flex flex-col gap-2 pt-1">
                    <Button
                      variant="primary"
                      disabled={!selectedCheck.ok}
                      onClick={handleUnlockSelected}
                    >
                      {researchState.unlockedNodeIds.includes(selectedNode.id)
                        ? 'Simpul Sudah Aktif'
                        : `Buka Simpul (${selectedNode.costNotes}C · ${selectedNode.costHours}J)`}
                    </Button>
                    <Button
                      variant="secondary"
                      disabled={!respecCheck.ok}
                      leftIcon={<RotateCcw className="w-4 h-4" aria-hidden="true" />}
                      onClick={respecResearch}
                    >
                      Riset Ulang Gratis (1×/hari)
                    </Button>
                    {!respecCheck.ok && researchState.unlockedNodeIds.length > 0 && (
                      <p className="ms-text-caption ms-text-secondary">{respecCheck.reason}</p>
                    )}
                  </div>
                </Panel>

                <Panel variant="inset" className="p-3 space-y-1.5">
                  <p className="ms-text-caption font-mono font-bold ms-text-cyan">
                    Efek Aktif (Cap Keras +{Math.round(RESEARCH_BALANCE.maxStatContributionCap * 100)}%)
                  </p>
                  {activeEffectsList.length === 0 ? (
                    <p className="ms-text-caption ms-text-secondary">
                      Belum ada simpul riset aktif. Mulai dari simpul Tingkat 1 cabang mana saja!
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 gap-1">
                      {activeEffectsList.slice(0, 6).map((ef) => (
                        <div
                          key={ef.label}
                          className="flex items-center justify-between ms-text-caption"
                        >
                          <span className="ms-text-secondary">{ef.label}</span>
                          <span className="font-mono font-bold ms-text-amber">{ef.value}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </Panel>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: EKSPERIMEN KECIL */}
        {activeTab === 'EKSPERIMEN' && (
          <div className="space-y-3">
            <p className="ms-text-body ms-text-secondary">
              Pilih uji coba singkat dari mini-game bengkel untuk mengumpulkan tambahan{' '}
              <strong className="ms-text-cream">Catatan &amp; Jam Riset</strong>. Boleh diulang kapan
              saja tanpa batas waktu menekan.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {RESEARCH_EXPERIMENTS.map((exp) => {
                const done = researchState.experimentsCompleted.includes(exp.id);
                const meta = RESEARCH_BRANCH_META.find((b) => b.id === exp.branchId);
                return (
                  <Panel key={exp.id} variant="card" className="p-3.5 flex flex-col justify-between gap-2.5">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <Badge tone="info" showSymbol={false}>
                          {meta?.icon} {meta?.name}
                        </Badge>
                        {done ? (
                          <Badge tone="success">Teruji</Badge>
                        ) : (
                          <Badge tone="warning">Baru</Badge>
                        )}
                      </div>
                      <h3 className="ms-text-body font-bold ms-text-cream">{exp.title}</h3>
                      <p className="ms-text-caption ms-text-secondary">{exp.prompt}</p>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <span className="ms-text-caption font-mono ms-text-amber">
                        +{exp.rewardNotes} Catatan · +{exp.rewardHours} Jam
                      </span>
                      <Button
                        variant="primary"
                        leftIcon={<Play className="w-4 h-4" aria-hidden="true" />}
                        onClick={() => handleStartExperiment(exp)}
                      >
                        {done ? 'Uji Ulang' : 'Mulai Uji'}
                      </Button>
                    </div>
                  </Panel>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 3: ALBUM SKEMA */}
        {activeTab === 'SKEMA' && (
          <div className="space-y-3">
            <ProgressBar
              label="Koleksi Skema Bengkel Tercetak"
              value={researchState.unlockedSchemaIds.length}
              max={RESEARCH_SCHEMAS.length}
              tone="info"
              striped={true}
            />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              {RESEARCH_SCHEMAS.map((sch) => {
                const unlocked = researchState.unlockedSchemaIds.includes(sch.id);
                const parentNode = RESEARCH_NODES_BY_ID[sch.unlockedByNodeId];
                return (
                  <Panel key={sch.id} variant={unlocked ? 'card' : 'inset'} className="p-3 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span className="ms-text-caption font-mono font-bold ms-text-cyan">
                        {sch.code}
                      </span>
                      <Badge tone={unlocked ? 'success' : 'disabled'}>
                        {unlocked ? 'Tercetak' : 'Siluet'}
                      </Badge>
                    </div>
                    {/* Skema garis SVG prosedural */}
                    <svg
                      viewBox="0 0 160 56"
                      className="w-full rounded ms-9slice-panel"
                      aria-hidden="true"
                    >
                      <rect
                        x="2"
                        y="2"
                        width="156"
                        height="52"
                        rx="4"
                        fill="none"
                        stroke={unlocked ? 'var(--ms-accent-cyan)' : 'var(--ms-border)'}
                        strokeOpacity={unlocked ? 0.65 : 0.25}
                      />
                      <path
                        d="M16 28 H44 L54 16 H96 L106 28 H142 M44 28 L54 40 H96 L106 28"
                        fill="none"
                        stroke={unlocked ? 'var(--ms-accent-amber)' : 'var(--ms-border)'}
                        strokeOpacity={unlocked ? 0.9 : 0.25}
                        strokeWidth="2"
                      />
                      <circle
                        cx="75"
                        cy="28"
                        r="8"
                        fill="none"
                        stroke={unlocked ? 'var(--ms-accent-cyan)' : 'var(--ms-border)'}
                        strokeWidth="2"
                      />
                    </svg>
                    <h4 className="ms-text-body font-bold ms-text-cream">
                      {unlocked ? sch.title : 'Skema Terkunci'}
                    </h4>
                    <p className="ms-text-caption ms-text-secondary">
                      {unlocked
                        ? `${sch.deviceFamily} — ${sch.summary}`
                        : `Buka simpul "${parentNode?.name ?? sch.unlockedByNodeId}" di Papan Riset.`}
                    </p>
                  </Panel>
                );
              })}
            </div>
          </div>
        )}

        {/* TAB 4: ARSIP EUREKA (>= 125 ENTRI) */}
        {activeTab === 'EUREKA' && (
          <div className="space-y-3">
            <ProgressBar
              label={`Arsip Penemuan "Eureka!" (${EUREKA_CATALOG.length} Catatan)`}
              value={researchState.eurekaUnlockedIds.length}
              max={EUREKA_CATALOG.length}
              tone="warning"
            />
            {researchState.eurekaUnlockedIds.length === 0 ? (
              <EmptyState
                title='Belum Ada Catatan "Eureka!"'
                hint="Buka simpul riset, tuntaskan Eksperimen Kecil, atau selesaikan perbaikan Masterwork untuk mengumpulkan penemuan!"
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                {EUREKA_CATALOG.filter((e) => researchState.eurekaUnlockedIds.includes(e.id)).map(
                  (euk) => {
                    const meta = RESEARCH_BRANCH_META.find((b) => b.id === euk.branchId);
                    return (
                      <Panel key={euk.id} variant="card" className="p-3 space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="ms-text-caption font-mono font-bold ms-text-amber">
                            {meta?.icon} {euk.title}
                          </span>
                          <span className="ms-text-caption ms-text-secondary">{meta?.name}</span>
                        </div>
                        <p className="ms-text-caption ms-text-cream">"{euk.quote}"</p>
                      </Panel>
                    );
                  }
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
