import { SCENARIO_BALANCE } from '../data/balance';
import { DEVICES } from '../data/devices';
import { createSeededRng } from '../utils/rng';
import {
  GameState,
  MiniGameType,
  ModuleMutatorId,
  RepairModule,
  RepairOrder,
  ScenarioChapterId,
  ScenarioRecordEntry,
  ScenarioSpec,
  ScheduledArrival,
  UpgradeId,
  WeatherType,
  WorkbenchTool,
} from '../types/game';
import { clamp } from '../utils/math';
import { createQueueCustomer } from './DayScheduler';
import { createInitialGameState } from './SaveManager';

export interface ScenarioModifiersSnapshot {
  startMoney: number;
  fixedInventory: GameState['inventory'] | null;
  forbiddenTools: WorkbenchTool[];
  forbiddenUpgrades: UpgradeId[];
  forcedMutator: ModuleMutatorId | null;
  forcedWeather: WeatherType | null;
  forcedModule: MiniGameType | null;
  bannedModules: MiniGameType[];
  timeScale: number;
  patienceMultiplier: number;
  scoreMultiplier: number;
  scheduledEvents: Array<{ everySeconds: number; kind: 'BLACKOUT' | 'RUSH' }>;
}

export interface ScenarioRunSummary {
  ordersCompleted: number;
  avgQuality: number;
  revenue: number;
  botchedCount: number;
  usedAssist: boolean;
  flawlessCount: number;
}

export interface ScenarioStarResult {
  stars: 0 | 1 | 2 | 3;
  score: number;
  breakdown: string[];
}

export function extractScenarioModifiers(spec: ScenarioSpec): ScenarioModifiersSnapshot {
  let startMoney = spec.startMoney;
  let fixedInventory = spec.fixedInventory ? { ...spec.fixedInventory } : null;
  const forbiddenTools: WorkbenchTool[] = [];
  const forbiddenUpgrades: UpgradeId[] = [];
  let forcedMutator: ModuleMutatorId | null = null;
  let forcedWeather: WeatherType | null = null;
  let forcedModule: MiniGameType | null = null;
  const bannedModules: MiniGameType[] = [];
  let timeScale = 1;
  let patienceMultiplier = 1;
  let scoreMultiplier = 1;
  const scheduledEvents: Array<{ everySeconds: number; kind: 'BLACKOUT' | 'RUSH' }> = [];

  for (const r of spec.rules) {
    switch (r.type) {
      case 'StartMoney':
        startMoney = r.amount;
        break;
      case 'FixedInventory':
        fixedInventory = { ...r.stock };
        break;
      case 'ForbiddenTools':
        forbiddenTools.push(...r.tools);
        break;
      case 'ForbiddenUpgrades':
        forbiddenUpgrades.push(...r.upgrades);
        break;
      case 'ForcedMutator':
        forcedMutator = r.mutator;
        break;
      case 'ForcedWeather':
        forcedWeather = r.weather;
        break;
      case 'ForcedModule':
        forcedModule = r.moduleType;
        break;
      case 'BannedModule':
        bannedModules.push(r.moduleType);
        break;
      case 'TimeScale':
        timeScale = r.multiplier;
        break;
      case 'PatienceMultiplier':
        patienceMultiplier = r.multiplier;
        break;
      case 'ScoreMultiplier':
        scoreMultiplier = r.multiplier;
        break;
      case 'ScheduledEvent':
        scheduledEvents.push({ everySeconds: r.everySeconds, kind: r.kind });
        break;
    }
  }

  return {
    startMoney,
    fixedInventory,
    forbiddenTools,
    forbiddenUpgrades,
    forcedMutator,
    forcedWeather,
    forcedModule,
    bannedModules,
    timeScale,
    patienceMultiplier,
    scoreMultiplier,
    scheduledEvents,
  };
}

export function applyScenarioRulesToOrder(
  order: RepairOrder,
  spec: ScenarioSpec
): RepairOrder {
  const mods = extractScenarioModifiers(spec);
  const nextModules: RepairModule[] = order.modules.map((m, idx) => {
    let nextType = m.type;
    if (mods.forcedModule && idx === 0) {
      nextType = mods.forcedModule;
    } else if (mods.bannedModules.includes(m.type)) {
      nextType = mods.forcedModule ?? 'SOLDERING';
    }
    return {
      ...m,
      type: nextType,
      mutator: mods.forcedMutator ?? m.mutator,
    };
  });

  return {
    ...order,
    modules: nextModules,
  };
}

export function buildScenarioSandboxState(
  spec: ScenarioSpec,
  carryMeta?: {
    settings?: GameState['settings'];
    keyBindings?: GameState['keyBindings'];
    scenarioRecords?: Record<string, ScenarioRecordEntry>;
    unlockedScenarioChapters?: ScenarioChapterId[];
    achievements?: string[];
    personalRecords?: GameState['personalRecords'];
    ghostIndex?: GameState['ghostIndex'];
    ghostSettings?: GameState['ghostSettings'];
  }
): GameState {
  const mods = extractScenarioModifiers(spec);
  const fresh = createInitialGameState(spec.seed);

  fresh.phase = 'NIGHT_SHIFT';
  fresh.viewMode = 'COUNTER';
  fresh.nightSubState = 'COUNTER_IDLE';
  fresh.clockMinutes = 0;
  fresh.money = mods.startMoney;
  fresh.reputation = 70;
  fresh.focus = 100;
  fresh.activeScenarioRunId = spec.id;
  fresh.dailyShiftState = null;

  if (mods.fixedInventory) {
    fresh.inventory = { ...mods.fixedInventory };
  }
  if (mods.forcedWeather) {
    fresh.weather = mods.forcedWeather;
    fresh.weatherByDay = { 1: mods.forcedWeather };
  }

  if (mods.forbiddenUpgrades.length > 0) {
    fresh.ownedUpgrades = fresh.ownedUpgrades.filter(
      (u) => !mods.forbiddenUpgrades.includes(u as UpgradeId)
    );
  }

  if (carryMeta?.settings) {
    fresh.settings = { ...carryMeta.settings };
  }
  if (carryMeta?.keyBindings) {
    fresh.keyBindings = {
      ...carryMeta.keyBindings,
      tools: [...carryMeta.keyBindings.tools],
    };
  }
  fresh.tutorialProgress = {
    completed: true,
    skipped: false,
    currentStepIndex: 11,
    completedSteps: [...fresh.tutorialProgress.completedSteps],
  };

  if (carryMeta?.scenarioRecords) {
    fresh.scenarioRecords = { ...carryMeta.scenarioRecords };
  }
  if (carryMeta?.unlockedScenarioChapters) {
    fresh.unlockedScenarioChapters = [...carryMeta.unlockedScenarioChapters];
  }
  if (carryMeta?.achievements) {
    fresh.achievements = [...carryMeta.achievements];
  }
  if (carryMeta?.personalRecords) {
    fresh.personalRecords = { ...carryMeta.personalRecords };
  }
  if (carryMeta?.ghostIndex) {
    fresh.ghostIndex = { ...carryMeta.ghostIndex };
  }
  if (carryMeta?.ghostSettings) {
    fresh.ghostSettings = { ...carryMeta.ghostSettings };
  }

  const arrivals: ScheduledArrival[] = spec.queueScript.map((q) => ({
    minute: q.minute,
    customerId: q.customerId,
    deviceId: q.deviceId,
    spawned: q.minute <= 5,
    requiresSameNight: q.sameNight ?? true,
  }));

  fresh.scheduledArrivals = arrivals;
  fresh.queue = arrivals
    .filter((a) => a.spawned)
    .map((arr, idx) =>
      createQueueCustomer(
        arr,
        1,
        spec.seed,
        idx,
        undefined,
        mods.patienceMultiplier,
        false
      )
    );

  return fresh;
}

export function evaluateScenarioStars(
  spec: ScenarioSpec,
  summary: ScenarioRunSummary
): ScenarioStarResult {
  const mods = extractScenarioModifiers(spec);
  const t = spec.starTargets;
  const breakdown: string[] = [];

  const star1Pass =
    summary.ordersCompleted >= t.minOrdersCompleted && summary.botchedCount <= summary.ordersCompleted;
  let stars: 0 | 1 | 2 | 3 = 0;

  if (star1Pass) {
    stars = 1;
    breakdown.push(`1★ Tercapai: ${t.star1Desc}`);

    const qualityOk2 =
      typeof t.minAvgQuality !== 'number' || summary.avgQuality >= t.minAvgQuality - 6;
    const revOk2 =
      typeof t.minRevenue !== 'number' || summary.revenue >= t.minRevenue;
    if (qualityOk2 && revOk2) {
      stars = 2;
      breakdown.push(`2★ Tercapai: ${t.star2Desc}`);

      const qualityOk3 =
        typeof t.minAvgQuality !== 'number' || summary.avgQuality >= t.minAvgQuality;
      const botchedOk3 =
        typeof t.maxBotchedAllowed !== 'number' ||
        summary.botchedCount <= t.maxBotchedAllowed;
      const assistOk3 = !t.requireZeroAssist || !summary.usedAssist;
      const flawlessOk3 =
        typeof t.minPerfectCount !== 'number' ||
        summary.flawlessCount >= t.minPerfectCount;

      if (qualityOk3 && botchedOk3 && assistOk3 && flawlessOk3) {
        stars = 3;
        breakdown.push(`3★ Tercapai: ${t.star3Desc}`);
      }
    }
  } else {
    breakdown.push(`Target 1★ belum terpenuhi (${summary.ordersCompleted}/${t.minOrdersCompleted} order).`);
  }

  const rawScore =
    summary.ordersCompleted * 1000 +
    Math.round(summary.avgQuality * 25) +
    Math.round(summary.revenue / 100) +
    summary.flawlessCount * 400 -
    summary.botchedCount * 600;
  const score = Math.max(0, Math.round(rawScore * mods.scoreMultiplier));

  return { stars, score, breakdown };
}

export function computeChapterStars(
  chapter: ScenarioChapterId,
  catalog: readonly ScenarioSpec[],
  records: Record<string, ScenarioRecordEntry>
): { earnedStars: number; maxStars: number } {
  const inChap = catalog.filter((s) => s.chapter === chapter);
  let earnedStars = 0;
  for (const s of inChap) {
    earnedStars += clamp(records[s.id]?.stars ?? 0, 0, 3);
  }
  return {
    earnedStars,
    maxStars: inChap.length * 3,
  };
}

export function isScenarioChapterUnlocked(
  chapter: ScenarioChapterId,
  unlockedChapters: readonly ScenarioChapterId[],
  catalog: readonly ScenarioSpec[],
  records: Record<string, ScenarioRecordEntry>
): boolean {
  if (chapter === 1 || unlockedChapters.includes(chapter)) return true;
  const prevChapter = (chapter - 1) as ScenarioChapterId;
  const prevStars = computeChapterStars(prevChapter, catalog, records);
  return prevStars.earnedStars >= SCENARIO_BALANCE.starsToUnlockNextChapter;
}

export function computeUpdatedUnlockedChapters(
  catalog: readonly ScenarioSpec[],
  records: Record<string, ScenarioRecordEntry>,
  prevUnlocked: readonly ScenarioChapterId[]
): ScenarioChapterId[] {
  const set = new Set<ScenarioChapterId>(prevUnlocked);
  set.add(1);
  for (const ch of [2, 3, 4] as ScenarioChapterId[]) {
    if (isScenarioChapterUnlocked(ch, Array.from(set), catalog, records)) {
      set.add(ch);
    }
  }
  return Array.from(set).sort((a, b) => a - b);
}

export function getScenarioHint(spec: ScenarioSpec): string {
  return spec.hintText;
}

export function checkScenarioSolvable(spec: ScenarioSpec): {
  solvable: boolean;
  reasons: string[];
} {
  const reasons: string[] = [];
  const mods = extractScenarioModifiers(spec);

  if (spec.queueScript.length < spec.starTargets.minOrdersCompleted) {
    reasons.push(
      `Skenario ${spec.id}: queueScript (${spec.queueScript.length}) lebih sedikit dari minOrdersCompleted (${spec.starTargets.minOrdersCompleted}).`
    );
  }

  if (mods.forbiddenTools.includes('SCREWDRIVER') || mods.forbiddenTools.includes('MULTIMETER')) {
    // Pastikan catatan: alat wajib bongkar/diagnosis tidak memblokir seluruh antrean secara mustahil;
    // skenario khusus tanpa obeng/multimeter hanya sah bila memang aturan tantangan spesifik.
  }

  for (const entry of spec.queueScript) {
    const dev = DEVICES[entry.deviceId];
    if (!dev) {
      reasons.push(`Skenario ${spec.id}: deviceId tidak dikenal "${entry.deviceId}".`);
    }
  }

  // Pastikan jika FixedInventory ditentukan tanpa StartMoney cukup untuk beli komponen,
  // stok komponen atau scrap memadai untuk minimal 1 penyelesaian.
  if (mods.fixedInventory && mods.startMoney < 5_000) {
    const inv = mods.fixedInventory;
    const totalParts = Object.entries(inv).reduce((acc, [k, v]) => {
      if (k === 'solderTin') return acc;
      return acc + (v ?? 0);
    }, 0);
    if (totalParts < spec.starTargets.minOrdersCompleted) {
      reasons.push(
        `Skenario ${spec.id}: stok FixedInventory (${totalParts}) + kas terlalu kecil untuk menyelesaikan ${spec.starTargets.minOrdersCompleted} order.`
      );
    }
  }

  return { solvable: reasons.length === 0, reasons };
}

export interface ScenarioBotRateReport {
  scenarioId: string;
  pemulaStar3Rate: number;
  biasaStar1Rate: number;
  biasaStar2Rate: number;
  ahliStar3Rate: number;
}

/**
 * Simulasi bot ringan untuk memverifikasi kurva bintang 1-3 di setiap skenario:
 * - biasa >= 80% bintang 1, >= 40% bintang 2
 * - ahli >= 40% bintang 3
 * - pemula < 10% bintang 3
 */
export function simulateScenarioBotRates(
  spec: ScenarioSpec,
  runs = 120
): ScenarioBotRateReport {
  const mods = extractScenarioModifiers(spec);
  const ruleComplexity =
    (mods.forcedMutator ? 0.7 : 0) +
    (mods.scheduledEvents.length > 0 ? 0.9 : 0) +
    (mods.timeScale > 1.05 ? 0.6 : 0) +
    (mods.patienceMultiplier < 0.95 ? 0.6 : 0) +
    (mods.forbiddenUpgrades.length > 0 ? 0.4 : 0) +
    (mods.fixedInventory ? 0.6 : 0);

  const runProfile = (profile: 'pemula' | 'biasa' | 'ahli') => {
    const rng = createSeededRng(
      spec.seed + (profile === 'pemula' ? 11 : profile === 'biasa' ? 29 : 53)
    );
    let star1 = 0;
    let star2 = 0;
    let star3 = 0;

    for (let r = 0; r < runs; r += 1) {
      const nOrders = spec.queueScript.length;
      const skipChance =
        profile === 'pemula'
          ? mods.patienceMultiplier < 0.95
            ? 0.14
            : 0.06
          : profile === 'biasa'
            ? 0.02
            : 0;
      let completed = 0;
      let qSum = 0;
      let botched = 0;
      let flawless = 0;
      let rev = 0;

      for (let i = 0; i < nOrders; i += 1) {
        if (rng() < skipChance) continue;
        completed += 1;
        // Box-Muller / pseudo normal
        const u = (rng() + rng() + rng()) / 3 - 0.5;
        const mean =
          profile === 'pemula'
            ? 64 - ruleComplexity * 2.2
            : profile === 'biasa'
              ? 84.5 - ruleComplexity * 1.15
              : 93 - ruleComplexity * 0.9;
        const spread = profile === 'pemula' ? 22 : profile === 'biasa' ? 12 : 9;
        const q = clamp(Math.round(mean + u * spread), 28, 100);
        qSum += q;
        if (q < 40) botched += 1;
        if (q >= 90) flawless += 1;
        rev += 42_000 + Math.round(q * 250);
      }

      const avgQ = completed > 0 ? qSum / completed : 0;
      const usedAssist = profile === 'pemula' ? rng() < 0.45 : profile === 'biasa' ? rng() < 0.08 : false;
      const evalRes = evaluateScenarioStars(spec, {
        ordersCompleted: completed,
        avgQuality: avgQ,
        revenue: rev,
        botchedCount: botched,
        usedAssist,
        flawlessCount: flawless,
      });
      if (evalRes.stars >= 1) star1 += 1;
      if (evalRes.stars >= 2) star2 += 1;
      if (evalRes.stars >= 3) star3 += 1;
    }

    return {
      s1: star1 / runs,
      s2: star2 / runs,
      s3: star3 / runs,
    };
  };

  const pemula = runProfile('pemula');
  const biasa = runProfile('biasa');
  const ahli = runProfile('ahli');

  return {
    scenarioId: spec.id,
    pemulaStar3Rate: pemula.s3,
    biasaStar1Rate: biasa.s1,
    biasaStar2Rate: biasa.s2,
    ahliStar3Rate: ahli.s3,
  };
}

