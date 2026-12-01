import {
  DEFAULT_KEYBINDINGS,
  DEFAULT_SETTINGS,
  ECONOMY_BALANCE,
  INITIAL_STOCK,
  SAVE_VERSION,
  STORAGE_KEY,
} from '../data/balance';
import { GENERIC_CUSTOMERS, MAIN_CHARACTER_PROFILES } from '../data/customers';
import { CustomerState, GameState, SaveFile } from '../types/game';

export interface SaveValidationResult {
  ok: boolean;
  save?: SaveFile;
  error?: string;
}

function buildInitialCustomers(): Record<string, CustomerState> {
  const map: Record<string, CustomerState> = {};
  for (const profile of MAIN_CHARACTER_PROFILES) {
    map[profile.id] = {
      id: profile.id,
      name: profile.name,
      isMainCast: true,
      arcStage: 0,
      affinity: 0,
      flags: {},
    };
  }
  for (const profile of GENERIC_CUSTOMERS) {
    map[profile.id] = {
      id: profile.id,
      name: profile.name,
      isMainCast: false,
      arcStage: 0,
      affinity: 0,
      flags: {},
    };
  }
  return map;
}

export function createInitialGameState(seed = 20261201): GameState {
  return {
    day: 1,
    phase: 'TITLE',
    viewMode: 'COUNTER',
    nightSubState: 'COUNTER_IDLE',
    clockMinutes: 0,
    isPaused: false,
    weather: 'DRIZZLE',
    weatherByDay: { 1: 'DRIZZLE' },
    blackoutState: {
      active: false,
      triggeredTonight: false,
      scheduledMinute: null,
      remainingSeconds: 0,
      resolved: 'NONE',
    },
    isWeekendRush: false,
    weekendSnackReceived: false,
    pendingKStoryId: null,
    seenEndings: [],
    runStats: {
      totalRevenue: 0,
      totalTips: 0,
      masterworkCount: 0,
      totalRepairs: 0,
    },
    money: ECONOMY_BALANCE.startingMoney,
    debt: 0,
    reputation: ECONOMY_BALANCE.startingReputation,
    focus: ECONOMY_BALANCE.startingFocus,
    inventory: { ...INITIAL_STOCK },
    rareParts: 0,
    marketPriceMultiplier: {},
    marketRumor: 'Harga komponen hari ini masih normal seperti semalam.',
    ownedUpgrades: [],
    junkBinItems: [],
    ownedJunkItems: [],
    freeCoffeeUsedTonight: false,
    highPowerToolUsedToday: false,
    icChipBoughtToday: 0,
    shoddyReturnQueue: [],
    activeOrders: [],
    selectedOrderId: null,
    queue: [],
    scheduledArrivals: [],
    customers: buildInitialCustomers(),
    storyFlags: {},
    coffeeBuffDaysRemaining: 0,
    hasMiraCassette: false,
    guaranteedRareJunkPending: false,
    nostalgiaCustomerUnlocked: false,
    unlockedEvents: [],
    journalEntries: [],
    endlessMode: false,
    rentPaidDay7: false,
    rentPaidDay14: false,
    advanceHelpUsed: false,
    activeStoryNodeId: null,
    storySceneReturnState: null,
    settings: { ...DEFAULT_SETTINGS },
    keyBindings: {
      toggleView: DEFAULT_KEYBINDINGS.toggleView,
      pause: DEFAULT_KEYBINDINGS.pause,
      menu: DEFAULT_KEYBINDINGS.menu,
      tools: [...DEFAULT_KEYBINDINGS.tools],
    },
    tutorialProgress: {
      completed: false,
      skipped: false,
      currentStepIndex: 0,
      completedSteps: [],
    },
    hintsSeen: [],
    catState: {
      state: 'SLEEP',
      location: 'COUNTER',
      lastPetNight: 0,
      linesShownTonight: 0,
    },
    seed,
    dailyStats: {
      revenue: 0,
      tips: 0,
      expenses: 0,
      repairsCompleted: 0,
      electricityCost: 0,
    },
    lastHandoverMessage: null,
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Migrasi bertingkat v1 -> v2 -> v3 agar seluruh save lama tetap kompatibel penuh.
 */
export function migrateSave(raw: SaveFile): SaveFile {
  const sourceVersion = typeof raw.version === 'number' ? raw.version : 1;
  const base = createInitialGameState(
    typeof raw.state?.seed === 'number' ? raw.state.seed : 20261201
  );

  let state = { ...raw.state } as Partial<GameState>;

  // Langkah migrasi v1 -> v2
  if (sourceVersion < 2) {
    state = {
      ...state,
      focus:
        typeof state.focus === 'number' && !Number.isNaN(state.focus)
          ? state.focus
          : ECONOMY_BALANCE.startingFocus,
      rareParts: typeof state.rareParts === 'number' ? state.rareParts : 0,
      marketPriceMultiplier: isPlainObject(state.marketPriceMultiplier)
        ? state.marketPriceMultiplier
        : {},
      marketRumor:
        typeof state.marketRumor === 'string'
          ? state.marketRumor
          : base.marketRumor,
      ownedUpgrades: Array.isArray(state.ownedUpgrades) ? state.ownedUpgrades : [],
      junkBinItems: Array.isArray(state.junkBinItems) ? state.junkBinItems : [],
      ownedJunkItems: Array.isArray(state.ownedJunkItems) ? state.ownedJunkItems : [],
      freeCoffeeUsedTonight: Boolean(state.freeCoffeeUsedTonight),
      highPowerToolUsedToday: Boolean(state.highPowerToolUsedToday),
      icChipBoughtToday:
        typeof state.icChipBoughtToday === 'number' ? state.icChipBoughtToday : 0,
      shoddyReturnQueue: Array.isArray(state.shoddyReturnQueue)
        ? state.shoddyReturnQueue
        : [],
    };
  }

  // Langkah migrasi v2 -> v3
  if (sourceVersion < 3) {
    state = {
      ...state,
      storyFlags: isPlainObject(state.storyFlags) ? state.storyFlags : {},
      coffeeBuffDaysRemaining:
        typeof state.coffeeBuffDaysRemaining === 'number'
          ? state.coffeeBuffDaysRemaining
          : 0,
      hasMiraCassette: Boolean(state.hasMiraCassette),
      guaranteedRareJunkPending: Boolean(state.guaranteedRareJunkPending),
      nostalgiaCustomerUnlocked: Boolean(state.nostalgiaCustomerUnlocked),
      unlockedEvents: Array.isArray(state.unlockedEvents) ? state.unlockedEvents : [],
      journalEntries: Array.isArray(state.journalEntries) ? state.journalEntries : [],
      endlessMode: Boolean(state.endlessMode),
      rentPaidDay7: Boolean(state.rentPaidDay7),
      rentPaidDay14: Boolean(state.rentPaidDay14),
      advanceHelpUsed: Boolean(state.advanceHelpUsed),
      activeStoryNodeId:
        typeof state.activeStoryNodeId === 'string' ? state.activeStoryNodeId : null,
      storySceneReturnState: state.storySceneReturnState ?? null,
    };
  }

  // Langkah migrasi v3 -> v4
  if (sourceVersion < 4) {
    const activeDay = typeof state.day === 'number' ? state.day : 1;
    const existingWeatherByDay = isPlainObject(state.weatherByDay)
      ? ({ ...state.weatherByDay } as Record<number, GameState['weather']>)
      : {};
    if (!existingWeatherByDay[activeDay]) {
      existingWeatherByDay[activeDay] = state.weather ?? 'DRIZZLE';
    }
    state = {
      ...state,
      weatherByDay: existingWeatherByDay,
      blackoutState: isPlainObject(state.blackoutState)
        ? { ...base.blackoutState, ...state.blackoutState }
        : { ...base.blackoutState },
      isWeekendRush: Boolean(state.isWeekendRush),
      weekendSnackReceived: Boolean(state.weekendSnackReceived),
      pendingKStoryId:
        typeof state.pendingKStoryId === 'string' ? state.pendingKStoryId : null,
      seenEndings: Array.isArray(state.seenEndings) ? state.seenEndings : [],
      runStats: isPlainObject(state.runStats)
        ? { ...base.runStats, ...state.runStats }
        : { ...base.runStats },
    };
  }

  // Langkah migrasi v4 -> v5
  if (sourceVersion < 5) {
    const prevSettings: Record<string, unknown> = isPlainObject(state.settings)
      ? state.settings
      : {};
    const prevKeyBindings: Record<string, unknown> = isPlainObject(state.keyBindings)
      ? state.keyBindings
      : {};
    const prevTutorial: Record<string, unknown> = isPlainObject(state.tutorialProgress)
      ? state.tutorialProgress
      : {};
    const prevHighContrast = Boolean(prevSettings.highContrast);
    state = {
      ...state,
      settings: {
        ...base.settings,
        ...(prevSettings as Partial<GameState['settings']>),
        colorMode:
          typeof prevSettings.colorMode === 'string'
            ? (prevSettings.colorMode as GameState['settings']['colorMode'])
            : prevHighContrast
              ? 'HIGH_CONTRAST'
              : base.settings.colorMode,
      },
      keyBindings: isPlainObject(state.keyBindings)
        ? {
            ...base.keyBindings,
            ...(prevKeyBindings as Partial<GameState['keyBindings']>),
            tools:
              Array.isArray(prevKeyBindings.tools) && prevKeyBindings.tools.length === 6
                ? (prevKeyBindings.tools as GameState['keyBindings']['tools'])
                : [...base.keyBindings.tools],
          }
        : { ...base.keyBindings, tools: [...base.keyBindings.tools] },
      tutorialProgress: isPlainObject(state.tutorialProgress)
        ? {
            ...base.tutorialProgress,
            ...(prevTutorial as Partial<GameState['tutorialProgress']>),
            completedSteps: Array.isArray(prevTutorial.completedSteps)
              ? (prevTutorial.completedSteps as string[])
              : [],
          }
        : { ...base.tutorialProgress, completedSteps: [] },
      hintsSeen: Array.isArray(state.hintsSeen) ? state.hintsSeen : [],
      catState: isPlainObject(state.catState)
        ? { ...base.catState, ...state.catState }
        : { ...base.catState },
    };
  }

  const mergedState: GameState = {
    ...base,
    ...state,
    inventory: {
      ...base.inventory,
      ...(state.inventory ?? {}),
    },
    settings: {
      ...base.settings,
      ...(state.settings ?? {}),
    },
    keyBindings: {
      ...base.keyBindings,
      ...(state.keyBindings ?? {}),
      tools:
        Array.isArray(state.keyBindings?.tools) && state.keyBindings.tools.length === 6
          ? state.keyBindings.tools
          : [...base.keyBindings.tools],
    },
    tutorialProgress: {
      ...base.tutorialProgress,
      ...(state.tutorialProgress ?? {}),
      completedSteps: Array.isArray(state.tutorialProgress?.completedSteps)
        ? state.tutorialProgress.completedSteps
        : [],
    },
    hintsSeen: Array.isArray(state.hintsSeen) ? state.hintsSeen : [],
    catState: {
      ...base.catState,
      ...(state.catState ?? {}),
    },
    dailyStats: {
      ...base.dailyStats,
      ...(state.dailyStats ?? {}),
    },
    blackoutState: {
      ...base.blackoutState,
      ...(state.blackoutState ?? {}),
    },
    runStats: {
      ...base.runStats,
      ...(state.runStats ?? {}),
    },
    weatherByDay: {
      ...base.weatherByDay,
      ...(state.weatherByDay ?? {}),
    },
    customers: {
      ...base.customers,
      ...(state.customers ?? {}),
    },
    storyFlags: {
      ...base.storyFlags,
      ...(state.storyFlags ?? {}),
    },
    marketPriceMultiplier: {
      ...base.marketPriceMultiplier,
      ...(state.marketPriceMultiplier ?? {}),
    },
    activeOrders: Array.isArray(state.activeOrders) ? state.activeOrders : [],
    queue: Array.isArray(state.queue) ? state.queue : [],
    scheduledArrivals: Array.isArray(state.scheduledArrivals)
      ? state.scheduledArrivals
      : [],
    ownedUpgrades: Array.isArray(state.ownedUpgrades) ? state.ownedUpgrades : [],
    junkBinItems: Array.isArray(state.junkBinItems) ? state.junkBinItems : [],
    ownedJunkItems: Array.isArray(state.ownedJunkItems) ? state.ownedJunkItems : [],
    shoddyReturnQueue: Array.isArray(state.shoddyReturnQueue)
      ? state.shoddyReturnQueue
      : [],
    unlockedEvents: Array.isArray(state.unlockedEvents) ? state.unlockedEvents : [],
    journalEntries: Array.isArray(state.journalEntries) ? state.journalEntries : [],
  };

  return {
    version: SAVE_VERSION,
    savedAt: raw.savedAt || new Date().toISOString(),
    state: mergedState,
  };
}

export function serializeSave(state: GameState): string {
  const payload: SaveFile = {
    version: SAVE_VERSION,
    savedAt: new Date().toISOString(),
    state,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseAndValidateSave(jsonText: string): SaveValidationResult {
  if (!jsonText || typeof jsonText !== 'string') {
    return { ok: false, error: 'Berkas save kosong.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, error: 'Format JSON tidak valid atau rusak.' };
  }

  if (!isPlainObject(parsed)) {
    return { ok: false, error: 'Struktur save bukan objek JSON.' };
  }

  const version = parsed.version;
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    return { ok: false, error: 'Versi save tidak dikenali.' };
  }

  if (version > SAVE_VERSION) {
    return {
      ok: false,
      error: `Versi save (${version}) lebih baru daripada aplikasi (v${SAVE_VERSION}).`,
    };
  }

  if (!isPlainObject(parsed.state)) {
    return { ok: false, error: 'Data state permainan tidak ditemukan.' };
  }

  const stateObj = parsed.state;
  const requiredNumbers: (keyof GameState)[] = ['day', 'money', 'reputation', 'clockMinutes'];
  for (const field of requiredNumbers) {
    if (typeof stateObj[field] !== 'number' || Number.isNaN(stateObj[field] as number)) {
      return { ok: false, error: `Field "${String(field)}" tidak valid.` };
    }
  }

  const validPhases = ['TITLE', 'MORNING_PREP', 'NIGHT_SHIFT', 'DAILY_LEDGER', 'ENDING'];
  if (typeof stateObj.phase !== 'string' || !validPhases.includes(stateObj.phase)) {
    return { ok: false, error: 'Fase permainan pada save tidak valid.' };
  }

  if (!isPlainObject(stateObj.inventory)) {
    return { ok: false, error: 'Data stok komponen rusak.' };
  }

  const migrated = migrateSave(parsed as unknown as SaveFile);
  return { ok: true, save: migrated };
}

export function saveStateToLocalStorage(state: GameState): boolean {
  if (typeof localStorage === 'undefined') return false;
  try {
    localStorage.setItem(STORAGE_KEY, serializeSave(state));
    return true;
  } catch {
    return false;
  }
}

export function loadStateFromLocalStorage(): GameState | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const validated = parseAndValidateSave(raw);
    return validated.ok && validated.save ? validated.save.state : null;
  } catch {
    return null;
  }
}

export function clearLocalStorageSave(): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Abaikan error storage bila private mode memblokir
  }
}
