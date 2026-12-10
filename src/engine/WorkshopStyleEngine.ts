import {
  HeirloomProgressState,
  ToolLoadoutConfig,
  WorkbenchTool,
  WorkshopStyleId,
} from '../types/game';
import {
  getLegacyTechniqueById,
  getLegacyTechniquesForModule,
  getToolLoadoutModById,
  getWorkshopStyleById,
  LEGACY_TECHNIQUES,
  TOOL_LOADOUT_MODS,
  TOOL_MOD_SLOTS_PER_TOOL,
  WorkshopStyleEffects,
} from '../data/workshopStyles';
import { TECHNIQUES_BY_ID, TechniqueModifiers } from '../data/techniques';
import { clamp } from '../utils/math';
import type { MiniGameType } from '../types/game';

export interface AggregatedWorkshopModifiers {
  tipBonusRate: number;
  screwSpeedDelta: number;
  brushCleanDelta: number;
  patienceDelta: number;
  focusDecayDelta: number;
  solderGoldZoneDelta: number;
  solderSpeedScaleDelta: number;
  oscToleranceDelta: number;
  tinSaveDelta: number;
  falseReadingMultiplierDelta: number;
  craftSellBonusRate: number;
  commissionBonusRate: number;
  commissionJelasBonus: number;
  heirloomStageBonus: number;
  secretMemoryChanceDelta: number;
  startingFocusDelta: number;
  xpBonusRate: number;
  rustScrubRadiusDelta: number;
  symptomDetailBonus: number;
}

const ZERO_MODIFIERS: AggregatedWorkshopModifiers = {
  tipBonusRate: 0,
  screwSpeedDelta: 0,
  brushCleanDelta: 0,
  patienceDelta: 0,
  focusDecayDelta: 0,
  solderGoldZoneDelta: 0,
  solderSpeedScaleDelta: 0,
  oscToleranceDelta: 0,
  tinSaveDelta: 0,
  falseReadingMultiplierDelta: 0,
  craftSellBonusRate: 0,
  commissionBonusRate: 0,
  commissionJelasBonus: 0,
  heirloomStageBonus: 0,
  secretMemoryChanceDelta: 0,
  startingFocusDelta: 0,
  xpBonusRate: 0,
  rustScrubRadiusDelta: 0,
  symptomDetailBonus: 0,
};

function accumulateEffect(
  acc: AggregatedWorkshopModifiers,
  eff: WorkshopStyleEffects
): void {
  if (eff.tipBonusRate) acc.tipBonusRate += eff.tipBonusRate;
  if (eff.screwSpeedDelta) acc.screwSpeedDelta += eff.screwSpeedDelta;
  if (eff.brushCleanDelta) acc.brushCleanDelta += eff.brushCleanDelta;
  if (eff.patienceDelta) acc.patienceDelta += eff.patienceDelta;
  if (eff.focusDecayDelta) acc.focusDecayDelta += eff.focusDecayDelta;
  if (eff.solderGoldZoneDelta) acc.solderGoldZoneDelta += eff.solderGoldZoneDelta;
  if (eff.solderSpeedScaleDelta) acc.solderSpeedScaleDelta += eff.solderSpeedScaleDelta;
  if (eff.oscToleranceDelta) acc.oscToleranceDelta += eff.oscToleranceDelta;
  if (eff.tinSaveDelta) acc.tinSaveDelta += eff.tinSaveDelta;
  if (eff.falseReadingMultiplierDelta) {
    acc.falseReadingMultiplierDelta += eff.falseReadingMultiplierDelta;
  }
  if (eff.craftSellBonusRate) acc.craftSellBonusRate += eff.craftSellBonusRate;
  if (eff.commissionBonusRate) acc.commissionBonusRate += eff.commissionBonusRate;
  if (eff.commissionJelasBonus) acc.commissionJelasBonus += eff.commissionJelasBonus;
  if (eff.heirloomStageBonus) acc.heirloomStageBonus += eff.heirloomStageBonus;
  if (eff.secretMemoryChanceDelta) {
    acc.secretMemoryChanceDelta += eff.secretMemoryChanceDelta;
  }
  if (eff.startingFocusDelta) acc.startingFocusDelta += eff.startingFocusDelta;
  if (eff.xpBonusRate) acc.xpBonusRate += eff.xpBonusRate;
  if (eff.rustScrubRadiusDelta) acc.rustScrubRadiusDelta += eff.rustScrubRadiusDelta;
  if (eff.symptomDetailBonus) acc.symptomDetailBonus += eff.symptomDetailBonus;
}

/**
 * Hitung bonus kumulatif dari Gaya Bengkel aktif (sesuai Level Bengkel) + Loadout Alat terpasang.
 */
export function computeWorkshopStyleAndLoadoutModifiers(params: {
  workshopStyle?: WorkshopStyleId | null;
  level?: number;
  toolLoadouts?: Partial<Record<WorkbenchTool, ToolLoadoutConfig>>;
}): AggregatedWorkshopModifiers {
  const acc: AggregatedWorkshopModifiers = { ...ZERO_MODIFIERS };
  const lvl = Math.max(1, params.level ?? 1);
  const styleDef = getWorkshopStyleById(params.workshopStyle);
  if (styleDef) {
    for (const perk of styleDef.perks) {
      if (lvl >= perk.minLevel) {
        accumulateEffect(acc, perk.effects);
      }
    }
  }

  if (params.toolLoadouts) {
    for (const toolCfg of Object.values(params.toolLoadouts)) {
      if (!toolCfg || !Array.isArray(toolCfg.mods)) continue;
      for (const modId of toolCfg.mods.slice(0, TOOL_MOD_SLOTS_PER_TOOL)) {
        const modDef = getToolLoadoutModById(modId);
        if (modDef) {
          accumulateEffect(acc, modDef.effects);
        }
      }
    }
  }

  return {
    tipBonusRate: clamp(Math.round(acc.tipBonusRate * 1000) / 1000, -0.1, 0.2),
    screwSpeedDelta: clamp(Math.round(acc.screwSpeedDelta * 1000) / 1000, -0.2, 0.5),
    brushCleanDelta: clamp(Math.round(acc.brushCleanDelta * 1000) / 1000, -0.15, 0.5),
    patienceDelta: clamp(Math.round(acc.patienceDelta * 1000) / 1000, -0.15, 0.25),
    focusDecayDelta: clamp(Math.round(acc.focusDecayDelta * 1000) / 1000, -0.25, 0.2),
    solderGoldZoneDelta: clamp(Math.round(acc.solderGoldZoneDelta * 1000) / 1000, -0.2, 0.35),
    solderSpeedScaleDelta: clamp(Math.round(acc.solderSpeedScaleDelta * 1000) / 1000, -0.25, 0.35),
    oscToleranceDelta: clamp(Math.round(acc.oscToleranceDelta * 1000) / 1000, -0.15, 0.35),
    tinSaveDelta: clamp(Math.round(acc.tinSaveDelta * 1000) / 1000, 0, 0.3),
    falseReadingMultiplierDelta: clamp(
      Math.round(acc.falseReadingMultiplierDelta * 1000) / 1000,
      -0.5,
      0.1
    ),
    craftSellBonusRate: clamp(Math.round(acc.craftSellBonusRate * 1000) / 1000, 0, 0.25),
    commissionBonusRate: clamp(Math.round(acc.commissionBonusRate * 1000) / 1000, -0.1, 0.25),
    commissionJelasBonus: Math.round(acc.commissionJelasBonus),
    heirloomStageBonus: Math.round(acc.heirloomStageBonus),
    secretMemoryChanceDelta: clamp(
      Math.round(acc.secretMemoryChanceDelta * 1000) / 1000,
      0,
      0.2
    ),
    startingFocusDelta: Math.round(acc.startingFocusDelta),
    xpBonusRate: clamp(Math.round(acc.xpBonusRate * 1000) / 1000, -0.1, 0.2),
    rustScrubRadiusDelta: clamp(Math.round(acc.rustScrubRadiusDelta * 1000) / 1000, 0, 0.4),
    symptomDetailBonus: Math.round(acc.symptomDetailBonus),
  };
}

/**
 * Hitung daftar modifikasi alat yang sudah terbuka berdasar level dan koleksi saat ini.
 */
export function computeUnlockedToolMods(
  existingUnlocked: readonly string[],
  level: number
): string[] {
  const next = new Set(existingUnlocked);
  for (const mod of TOOL_LOADOUT_MODS) {
    if (mod.starterUnlocked) {
      next.add(mod.id);
    } else if (mod.unlockLevel && level >= mod.unlockLevel) {
      next.add(mod.id);
    }
  }
  return Array.from(next);
}

/**
 * Pasang atau lepas mod pada slot alat (maks 2 slot per alat, hanya untuk alat yang cocok).
 */
export function toggleToolModInLoadout(
  currentLoadouts: Partial<Record<WorkbenchTool, ToolLoadoutConfig>>,
  tool: WorkbenchTool,
  modId: string,
  unlockedMods: readonly string[]
): {
  nextLoadouts: Partial<Record<WorkbenchTool, ToolLoadoutConfig>>;
  changed: boolean;
  reason?: string;
} {
  const modDef = getToolLoadoutModById(modId);
  if (!modDef || modDef.tool !== tool) {
    return {
      nextLoadouts: currentLoadouts,
      changed: false,
      reason: 'Modifikasi tidak cocok untuk alat ini.',
    };
  }
  if (!unlockedMods.includes(modId) && !modDef.starterUnlocked) {
    return {
      nextLoadouts: currentLoadouts,
      changed: false,
      reason: modDef.unlockHint,
    };
  }

  const prev = currentLoadouts[tool] ?? { mods: [], usesCount: 0 };
  const hasMod = prev.mods.includes(modId);
  let nextMods: string[];
  if (hasMod) {
    nextMods = prev.mods.filter((id) => id !== modId);
  } else if (prev.mods.length < TOOL_MOD_SLOTS_PER_TOOL) {
    nextMods = [...prev.mods, modId];
  } else {
    // Ganti slot terlama bila sudah penuh 2
    nextMods = [prev.mods[1], modId];
  }

  return {
    nextLoadouts: {
      ...currentLoadouts,
      [tool]: {
        ...prev,
        mods: nextMods,
      },
    },
    changed: true,
  };
}

export function renameToolInLoadout(
  currentLoadouts: Partial<Record<WorkbenchTool, ToolLoadoutConfig>>,
  tool: WorkbenchTool,
  rawName: string
): Partial<Record<WorkbenchTool, ToolLoadoutConfig>> {
  const cleaned = rawName.trim().slice(0, 24);
  const prev = currentLoadouts[tool] ?? { mods: [], usesCount: 0 };
  return {
    ...currentLoadouts,
    [tool]: {
      ...prev,
      customName: cleaned || undefined,
    },
  };
}

export function incrementToolUsageCount(
  currentLoadouts: Partial<Record<WorkbenchTool, ToolLoadoutConfig>>,
  tool: WorkbenchTool,
  delta = 1
): Partial<Record<WorkbenchTool, ToolLoadoutConfig>> {
  const prev = currentLoadouts[tool] ?? { mods: [], usesCount: 0 };
  return {
    ...currentLoadouts,
    [tool]: {
      ...prev,
      usesCount: Math.max(0, (prev.usesCount ?? 0) + delta),
    },
  };
}

/**
 * Teknik Warisan terbuka otomatis saat Pusaka terkait selesai dengan mutu ISTIMEWA.
 */
export function isLegacyTechniqueUnlocked(
  techniqueId: string,
  heirlooms?: Record<string, HeirloomProgressState>
): boolean {
  const tech = LEGACY_TECHNIQUES.find((t) => t.id === techniqueId);
  if (!tech || !heirlooms) return false;
  const prog = heirlooms[tech.heirloomId];
  return Boolean(prog && prog.status === 'COMPLETED' && prog.grade === tech.requiresGrade);
}

export function getUnlockedLegacyTechniqueIds(
  heirlooms?: Record<string, HeirloomProgressState>
): string[] {
  return LEGACY_TECHNIQUES.filter((t) => isLegacyTechniqueUnlocked(t.id, heirlooms)).map(
    (t) => t.id
  );
}

export function getAvailableLegacyTechniquesForModule(
  moduleType: MiniGameType,
  heirlooms?: Record<string, HeirloomProgressState>
) {
  return getLegacyTechniquesForModule(moduleType).filter((t) =>
    isLegacyTechniqueUnlocked(t.id, heirlooms)
  );
}

export function resolveTechniqueById(techId: string | undefined | null): {
  id: string;
  name: string;
  description: string;
  upsideText: string;
  tradeOffText: string;
  modifiers: TechniqueModifiers;
} | undefined {
  if (!techId) return undefined;
  return TECHNIQUES_BY_ID[techId] ?? getLegacyTechniqueById(techId);
}
