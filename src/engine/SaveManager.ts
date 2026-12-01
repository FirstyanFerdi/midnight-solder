import {
  DEFAULT_SETTINGS,
  ECONOMY_BALANCE,
  INITIAL_STOCK,
  SAVE_VERSION,
  STORAGE_KEY,
} from '../data/balance';
import { GENERIC_CUSTOMERS } from '../data/customers';
import { CustomerState, GameState, SaveFile } from '../types/game';

export interface SaveValidationResult {
  ok: boolean;
  save?: SaveFile;
  error?: string;
}

function buildInitialCustomers(): Record<string, CustomerState> {
  const map: Record<string, CustomerState> = {};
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
    money: ECONOMY_BALANCE.startingMoney,
    debt: 0,
    reputation: ECONOMY_BALANCE.startingReputation,
    focus: ECONOMY_BALANCE.startingFocus,
    inventory: { ...INITIAL_STOCK },
    marketPriceMultiplier: {},
    ownedUpgrades: [],
    activeOrders: [],
    selectedOrderId: null,
    queue: [],
    scheduledArrivals: [],
    customers: buildInitialCustomers(),
    settings: { ...DEFAULT_SETTINGS },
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
 * Migrasi bertingkat agar save lama tetap kompatibel.
 */
export function migrateSave(raw: SaveFile): SaveFile {
  const base = createInitialGameState(
    typeof raw.state?.seed === 'number' ? raw.state.seed : 20261201
  );

  const mergedState: GameState = {
    ...base,
    ...raw.state,
    inventory: {
      ...base.inventory,
      ...(raw.state.inventory ?? {}),
    },
    settings: {
      ...base.settings,
      ...(raw.state.settings ?? {}),
    },
    dailyStats: {
      ...base.dailyStats,
      ...(raw.state.dailyStats ?? {}),
    },
    customers: {
      ...base.customers,
      ...(raw.state.customers ?? {}),
    },
    activeOrders: Array.isArray(raw.state.activeOrders) ? raw.state.activeOrders : [],
    queue: Array.isArray(raw.state.queue) ? raw.state.queue : [],
    scheduledArrivals: Array.isArray(raw.state.scheduledArrivals)
      ? raw.state.scheduledArrivals
      : [],
    ownedUpgrades: Array.isArray(raw.state.ownedUpgrades) ? raw.state.ownedUpgrades : [],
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
