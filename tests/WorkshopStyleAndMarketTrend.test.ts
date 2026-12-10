import { describe, expect, it } from 'vitest';
import {
  getToolPatinaMeta,
  LEGACY_TECHNIQUES,
  TOOL_MOD_SLOTS_PER_TOOL,
  validateWorkshopStylesData,
  WORKSHOP_STYLES,
} from '../src/data/workshopStyles';
import {
  appendPriceHistory,
  buildMarketSparklinePoints,
  evaluateMarketPriceTrend,
  MAX_PRICE_HISTORY_DAYS,
} from '../src/engine/MarketTrendEngine';
import { isTechniqueUnlockedForModule } from '../src/engine/MasteryEngine';
import { getEffectiveStats } from '../src/engine/UpgradeEngine';
import {
  computeUnlockedToolMods,
  computeWorkshopStyleAndLoadoutModifiers,
  incrementToolUsageCount,
  isLegacyTechniqueUnlocked,
  renameToolInLoadout,
  toggleToolModInLoadout,
} from '../src/engine/WorkshopStyleEngine';
import { HeirloomProgressState } from '../src/types/game';

describe('Gaya Bengkel, Loadout Alat, Patina, Teknik Warisan & Tren Pasar', () => {
  it('validasi data workshopStyles memiliki 4 jalur x 6 perk dan 6 Teknik Warisan', () => {
    const res = validateWorkshopStylesData();
    expect(res.valid, res.errors.join('\n')).toBe(true);
    expect(WORKSHOP_STYLES).toHaveLength(4);
    expect(LEGACY_TECHNIQUES).toHaveLength(6);
  });

  it('perk Gaya Bengkel terbuka bertahap mengikuti Level dan memengaruhi getEffectiveStats', () => {
    const lv1Mods = computeWorkshopStyleAndLoadoutModifiers({
      workshopStyle: 'MONTIR_CEPAT',
      level: 1,
    });
    const lv11Mods = computeWorkshopStyleAndLoadoutModifiers({
      workshopStyle: 'MONTIR_CEPAT',
      level: 11,
    });
    expect(lv11Mods.screwSpeedDelta).toBeGreaterThan(lv1Mods.screwSpeedDelta);
    expect(lv11Mods.tipBonusRate).toBeGreaterThan(0);

    const eff = getEffectiveStats([], 0, {
      workshopStyle: 'PENGRAJIN',
      level: 10,
    });
    expect(eff.craftSellBonusMultiplier).toBeGreaterThan(1.1);
    expect(eff.commissionPayBonusMultiplier).toBeGreaterThan(1.05);
  });

  it('Loadout Alat menjaga batas 2 slot per alat, menolak alat salah, dan mendukung nama + patina', () => {
    const unlocked = computeUnlockedToolMods([], 6);
    expect(unlocked).toContain('mod_solder_fast');
    expect(unlocked).toContain('mod_solder_fine');
    expect(unlocked).toContain('mod_solder_brass');

    const r1 = toggleToolModInLoadout({}, 'SOLDER', 'mod_solder_fast', unlocked);
    const r2 = toggleToolModInLoadout(r1.nextLoadouts, 'SOLDER', 'mod_solder_fine', unlocked);
    const r3 = toggleToolModInLoadout(r2.nextLoadouts, 'SOLDER', 'mod_solder_brass', unlocked);
    expect(r3.changed).toBe(true);
    expect(r3.nextLoadouts.SOLDER?.mods).toHaveLength(TOOL_MOD_SLOTS_PER_TOOL);
    expect(r3.nextLoadouts.SOLDER?.mods).toEqual(['mod_solder_fine', 'mod_solder_brass']);

    const badTool = toggleToolModInLoadout(r3.nextLoadouts, 'BRUSH', 'mod_solder_fast', unlocked);
    expect(badTool.changed).toBe(false);

    const renamed = renameToolInLoadout(r3.nextLoadouts, 'SOLDER', '  Solder Andalan Bapak  ');
    expect(renamed.SOLDER?.customName).toBe('Solder Andalan Bapak');

    const worn = incrementToolUsageCount(renamed, 'SOLDER', 125);
    expect(getToolPatinaMeta(worn.SOLDER?.usesCount ?? 0).tier).toBe('LEGENDARIS');
    expect(getToolPatinaMeta(0).tier).toBe('BARU');
    expect(getToolPatinaMeta(20).tier).toBe('TERPAKAI');
    expect(getToolPatinaMeta(60).tier).toBe('BERPATINA');
  });

  it('Teknik Warisan hanya terbuka bila Pusaka terkait selesai bermutu ISTIMEWA', () => {
    const lockedHeirlooms: Record<string, HeirloomProgressState> = {
      heirloom_kamera_lipat: {
        heirloomId: 'heirloom_kamera_lipat',
        status: 'COMPLETED',
        currentStageIndex: 5,
        stageScores: [70, 72, 74, 70, 75],
        retriedStagesTonight: [],
        lusterScore: 72,
        grade: 'BAGUS',
        completedDay: 10,
        curtainLifted: true,
      },
    };
    expect(isLegacyTechniqueUnlocked('tech_warisan_kamera', lockedHeirlooms)).toBe(false);

    const unlockedHeirlooms: Record<string, HeirloomProgressState> = {
      heirloom_kamera_lipat: {
        ...lockedHeirlooms.heirloom_kamera_lipat,
        lusterScore: 95,
        grade: 'ISTIMEWA',
      },
    };
    expect(isLegacyTechniqueUnlocked('tech_warisan_kamera', unlockedHeirlooms)).toBe(true);
    expect(
      isTechniqueUnlockedForModule('tech_warisan_kamera', 'GEAR_MESH', 0, unlockedHeirlooms)
    ).toBe(true);
    expect(
      isTechniqueUnlockedForModule('tech_warisan_kamera', 'SOLDERING', 999, unlockedHeirlooms)
    ).toBe(false);
  });

  it('MarketTrendEngine menyimpan jendela 7 hari dan menghasilkan sparkline + tips pasar', () => {
    let hist = appendPriceHistory(undefined, { solderTin: 1.0, resistor: 0.85 });
    for (let i = 0; i < 9; i++) {
      hist = appendPriceHistory(hist, { solderTin: 0.8 + i * 0.04, resistor: 1.2 });
    }
    expect(hist.solderTin).toHaveLength(MAX_PRICE_HISTORY_DAYS);

    const downTrend = evaluateMarketPriceTrend([100, 102, 82], 'Timah');
    expect(downTrend.direction).toBe('DOWN');
    expect(downTrend.tipText).toContain('miring');

    const upTrend = evaluateMarketPriceTrend([100, 98, 122], 'IC');
    expect(upTrend.direction).toBe('UP');
    expect(upTrend.tipText).toContain('tinggi');

    const svgPts = buildMarketSparklinePoints(hist.solderTin, 60, 20);
    expect(svgPts.split(' ')).toHaveLength(MAX_PRICE_HISTORY_DAYS);
  });
});
