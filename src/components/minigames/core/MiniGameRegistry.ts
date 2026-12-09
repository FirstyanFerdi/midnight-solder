import { BeltPulleyMiniGameDef } from '../BeltPulleyGame';
import { CircuitRouteMiniGameDef } from '../CircuitGridGame';
import { ColorCodeMiniGameDef } from '../ColorCodeGame';
import { ComponentSwapMiniGameDef } from '../ComponentSwapGame';
import { DischargeMiniGameDef } from '../DischargeGame';
import { FlowTilesMiniGameDef } from '../FlowTilesGame';
import { GearMeshMiniGameDef } from '../GearMeshGame';
import { LensWipeMiniGameDef } from '../LensWipeGame';
import { OscilloscopeMiniGameDef } from '../OscilloscopeGame';
import { ProbeHuntMiniGameDef } from '../ProbeHuntGame';
import { ReflowMiniGameDef } from '../ReflowGame';
import { RustScrubMiniGameDef } from '../RustScrubGame';
import { CoilWindingMiniGameDef } from '../CoilWindingGame';
import { SolderingMiniGameDef } from '../SolderingGame';
import { TubeWarmupMiniGameDef } from '../TubeWarmupGame';
import { TunerDialMiniGameDef } from '../TunerDialGame';
import { TweezerSalvageMiniGameDef } from '../TweezerSalvageGame';
import type { MiniGameType, WorkbenchTool } from '../../../types/game';
import type { MiniGameDefinition } from './types';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
const REGISTRY = new Map<MiniGameType, MiniGameDefinition<any, any>>();

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function registerMiniGame(def: MiniGameDefinition<any, any>): void {
  REGISTRY.set(def.id, def);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getMiniGameDefinition(type: MiniGameType): MiniGameDefinition<any, any> | undefined {
  return REGISTRY.get(type);
}

export function hasMiniGame(type: MiniGameType): boolean {
  return REGISTRY.has(type);
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function getAllMiniGameDefinitions(): MiniGameDefinition<any, any>[] {
  return Array.from(REGISTRY.values());
}

export function getRegisteredMiniGameTypeSet(): Set<MiniGameType> {
  return new Set(REGISTRY.keys());
}

export function getWorkbenchToolPrompt(tool: WorkbenchTool): string {
  switch (tool) {
    case 'SCREWDRIVER':
      return 'Obeng (1)';
    case 'BRUSH':
      return 'Kuas (2)';
    case 'MULTIMETER':
      return 'Multi (3)';
    case 'SOLDER':
      return 'Solder (4)';
    case 'DESOLDER_PUMP':
      return 'Sedot (5)';
    case 'CABLE':
      return 'Kabel (6)';
  }
}

// Pendaftaran modul inti bawaan
registerMiniGame(SolderingMiniGameDef);
registerMiniGame(ComponentSwapMiniGameDef);
registerMiniGame(CircuitRouteMiniGameDef);
registerMiniGame(OscilloscopeMiniGameDef);
registerMiniGame(ProbeHuntMiniGameDef);
registerMiniGame(ColorCodeMiniGameDef);
registerMiniGame(FlowTilesMiniGameDef);
registerMiniGame(BeltPulleyMiniGameDef);
registerMiniGame(GearMeshMiniGameDef);
registerMiniGame(TubeWarmupMiniGameDef);
registerMiniGame(DischargeMiniGameDef);
registerMiniGame(TunerDialMiniGameDef);
registerMiniGame(ReflowMiniGameDef);
registerMiniGame(LensWipeMiniGameDef);
registerMiniGame(TweezerSalvageMiniGameDef);
registerMiniGame(RustScrubMiniGameDef);
registerMiniGame(CoilWindingMiniGameDef);
