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
import { BrewMiniGameDef } from '../BrewGame';
import { ScavengeMiniGameDef } from '../ScavengeGame';
import { SolderingMiniGameDef } from '../SolderingGame';
import { TubeWarmupMiniGameDef } from '../TubeWarmupGame';
import { TunerDialMiniGameDef } from '../TunerDialGame';
import { TweezerSalvageMiniGameDef } from '../TweezerSalvageGame';
import type { MiniGameType, WorkbenchTool } from '../../../types/game';
import type { AnyMiniGameDefinition, MiniGameDefinition } from './types';

const REGISTRY = new Map<MiniGameType, AnyMiniGameDefinition>();

export function registerMiniGame<TInstance, TRawInput>(
  def: MiniGameDefinition<TInstance, TRawInput>
): void {
  REGISTRY.set(def.id, def as unknown as AnyMiniGameDefinition);
}

export function getMiniGameDefinition(type: MiniGameType): AnyMiniGameDefinition | undefined {
  return REGISTRY.get(type);
}

export function hasMiniGame(type: MiniGameType): boolean {
  return REGISTRY.has(type);
}

export function getAllMiniGameDefinitions(): AnyMiniGameDefinition[] {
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
registerMiniGame(BrewMiniGameDef);
registerMiniGame(ScavengeMiniGameDef);
