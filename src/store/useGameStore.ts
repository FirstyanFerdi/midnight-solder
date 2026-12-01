import { create } from 'zustand';
import { PersistStorage, StorageValue, persist } from 'zustand/middleware';
import {
  ECONOMY_BALANCE,
  FOCUS_BALANCE,
  JUNK_BIN_BALANCE,
  MARKET_BALANCE,
  PART_QUALITY_SCORES,
  SAVE_VERSION,
  STORAGE_KEY,
  TIME_BALANCE,
  WORKBENCH_BALANCE,
} from '../data/balance';
import { COMPONENT_CATALOG } from '../data/components';
import { getCustomerProfile } from '../data/customers';
import { UPGRADES } from '../data/upgrades';
import {
  canEnqueueCustomer,
  createOrderFromDevice,
  createQueueCustomer,
  generateDailyArrivals,
  getGameMinutesPerRealSecond,
  tickPatienceQueue,
} from '../engine/DayScheduler';
import {
  calculateDailyElectricity,
  calculateRepairPayout,
  RepairPayoutResult,
} from '../engine/EconomyEngine';
import {
  disassembleJunkItem,
  generateDailyJunkBin,
  generateDailyMarketPrices,
} from '../engine/MarketEngine';
import {
  clearLocalStorageSave,
  createInitialGameState,
  parseAndValidateSave,
  saveStateToLocalStorage,
  serializeSave,
} from '../engine/SaveManager';
import { SoundEngine } from '../engine/SoundEngine';
import { getEffectiveStats } from '../engine/UpgradeEngine';
import {
  ComponentKey,
  GameSettings,
  GameState,
  QueueCustomer,
  RepairOrder,
  UpgradeId,
  ViewMode,
  WorkbenchTool,
} from '../types/game';
import { clamp } from '../utils/math';
import { createSeededRng } from '../utils/rng';

export interface TransientFeedback {
  id: number;
  message: string;
  tone: 'info' | 'success' | 'warn' | 'error';
  shake?: boolean;
}

export interface GameActions {
  selectedTool: WorkbenchTool;
  activeQueueCustomerId: string | null;
  lastPayoutPreview: RepairPayoutResult | null;
  feedback: TransientFeedback | null;
  hasSavedProgress: () => boolean;
  startNewGame: () => void;
  continueSavedGame: () => void;
  setViewMode: (viewMode: ViewMode) => void;
  toggleViewMode: () => void;
  togglePause: () => void;
  setSelectedTool: (tool: WorkbenchTool) => void;
  selectOrder: (orderId: string | null) => void;
  updateSettings: (partial: Partial<GameSettings>) => void;
  buyComponent: (key: ComponentKey) => boolean;
  buyUpgrade: (upgradeId: UpgradeId) => boolean;
  buyJunkItem: (junkId: string) => boolean;
  disassembleOwnedJunk: (
    junkId: string
  ) => { parts: ComponentKey[]; rareFound: boolean } | null;
  drinkBeverage: (kind: 'TEA' | 'COFFEE' | 'FREE_TUBRUK') => boolean;
  openShopNightShift: () => void;
  tickNightShift: (deltaRealSeconds: number) => void;
  openCustomerInspection: (queueId: string) => void;
  cancelCustomerInteraction: () => void;
  acceptCustomerOrder: (mode: 'NOW' | 'CARRY_OVER' | 'NEGO') => void;
  rejectCustomerOrder: () => void;
  startHandoverForCustomer: (queueId: string) => void;
  completeHandover: () => void;
  removeScrewOnSelected: () => void;
  cleanDustOnSelected: (amount?: number) => void;
  diagnoseModuleOnSelected: (moduleId: string) => { falseReading: boolean };
  completeSolderingModule: (
    moduleId: string,
    accuracyScore: number,
    usedTin: boolean
  ) => void;
  recordSolderOverheat: () => void;
  consumeSolderTin: () => boolean;
  completeComponentSwapModule: (
    moduleId: string,
    accuracyScore: number,
    usedPartKey: ComponentKey,
    isScrap: boolean,
    isRare?: boolean
  ) => void;
  completeCircuitRouteModule: (
    moduleId: string,
    accuracyScore: number,
    cellsUsed: number,
    useScrapFallback: boolean
  ) => void;
  completeOscilloscopeModule: (moduleId: string, accuracyScore: number) => void;
  runPowerTestOnSelected: () => void;
  closeShopToLedger: () => void;
  proceedToNextDay: () => void;
  exportSaveJson: () => string;
  importSaveJson: (jsonText: string) => { ok: boolean; error?: string };
  clearFeedback: () => void;
  pushFeedback: (message: string, tone: TransientFeedback['tone'], shake?: boolean) => void;
}

export type GameStore = GameState & GameActions;

function extractGameState(store: GameStore): GameState {
  return {
    day: store.day,
    phase: store.phase,
    viewMode: store.viewMode,
    nightSubState: store.nightSubState,
    clockMinutes: store.clockMinutes,
    isPaused: store.isPaused,
    weather: store.weather,
    money: store.money,
    debt: store.debt,
    reputation: store.reputation,
    focus: store.focus,
    inventory: store.inventory,
    rareParts: store.rareParts,
    marketPriceMultiplier: store.marketPriceMultiplier,
    marketRumor: store.marketRumor,
    ownedUpgrades: store.ownedUpgrades,
    junkBinItems: store.junkBinItems,
    ownedJunkItems: store.ownedJunkItems,
    freeCoffeeUsedTonight: store.freeCoffeeUsedTonight,
    highPowerToolUsedToday: store.highPowerToolUsedToday,
    icChipBoughtToday: store.icChipBoughtToday,
    shoddyReturnQueue: store.shoddyReturnQueue,
    activeOrders: store.activeOrders,
    selectedOrderId: store.selectedOrderId,
    queue: store.queue,
    scheduledArrivals: store.scheduledArrivals,
    customers: store.customers,
    ending: store.ending,
    settings: store.settings,
    seed: store.seed,
    dailyStats: store.dailyStats,
    lastHandoverMessage: store.lastHandoverMessage,
  };
}

const saveFilePersistStorage: PersistStorage<GameState> = {
  getItem: (name): StorageValue<GameState> | null => {
    if (typeof localStorage === 'undefined') return null;
    const raw = localStorage.getItem(name);
    if (!raw) return null;
    const parsed = parseAndValidateSave(raw);
    if (!parsed.ok || !parsed.save) return null;
    return {
      state: parsed.save.state,
      version: parsed.save.version,
    };
  },
  setItem: (name, value) => {
    if (typeof localStorage === 'undefined') return;
    try {
      localStorage.setItem(name, serializeSave(value.state));
    } catch {
      // Abaikan kegagalan kuota localStorage
    }
  },
  removeItem: (name) => {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(name);
  },
};

function findReadyOrderForQueue(
  activeOrders: readonly RepairOrder[],
  cust: QueueCustomer
): RepairOrder | undefined {
  if (cust.carryOverOrderId) {
    return activeOrders.find(
      (o) => o.orderId === cust.carryOverOrderId && o.status === 'READY'
    );
  }
  return activeOrders.find(
    (o) =>
      o.customerId === cust.customerId &&
      o.deviceId === cust.deviceId &&
      o.status === 'READY'
  );
}

let feedbackSeq = 1;

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      ...createInitialGameState(),
      selectedTool: 'SCREWDRIVER',
      activeQueueCustomerId: null,
      lastPayoutPreview: null,
      feedback: null,

      hasSavedProgress: () => {
        const s = get();
        return s.phase !== 'TITLE' || s.day > 1 || s.dailyStats.repairsCompleted > 0;
      },

      startNewGame: () => {
        SoundEngine.unlock();
        SoundEngine.playSwitchClick();
        clearLocalStorageSave();
        const fresh = createInitialGameState(Date.now() & 0x7fffffff);
        const forecast = generateDailyMarketPrices(1, fresh.seed);
        fresh.phase = 'MORNING_PREP';
        fresh.marketPriceMultiplier = forecast.multipliers;
        fresh.marketRumor = forecast.rumor;
        fresh.junkBinItems = generateDailyJunkBin(1, fresh.seed);
        set({
          ...fresh,
          selectedTool: 'SCREWDRIVER',
          activeQueueCustomerId: null,
          lastPayoutPreview: null,
          feedback: null,
        });
        saveStateToLocalStorage(fresh);
      },

      continueSavedGame: () => {
        SoundEngine.unlock();
        SoundEngine.playSwitchClick();
        const state = get();
        SoundEngine.updateVolumes(state.settings);
        const needMarketInit = Object.keys(state.marketPriceMultiplier).length === 0;
        const needJunkInit =
          state.phase === 'MORNING_PREP' &&
          state.junkBinItems.length === 0 &&
          state.ownedJunkItems.length === 0;

        if (state.phase === 'TITLE' || needMarketInit || needJunkInit) {
          const forecast = needMarketInit
            ? generateDailyMarketPrices(state.day, state.seed)
            : { multipliers: state.marketPriceMultiplier, rumor: state.marketRumor };
          set({
            phase: state.phase === 'TITLE' ? 'MORNING_PREP' : state.phase,
            marketPriceMultiplier: forecast.multipliers,
            marketRumor: forecast.rumor,
            junkBinItems: needJunkInit
              ? generateDailyJunkBin(state.day, state.seed)
              : state.junkBinItems,
          });
        }
      },

      setViewMode: (viewMode) => {
        SoundEngine.unlock();
        SoundEngine.playSwitchClick();
        set({
          viewMode,
          nightSubState: viewMode === 'WORKBENCH' ? 'WORKBENCH' : 'COUNTER_IDLE',
        });
      },

      toggleViewMode: () => {
        const current = get().viewMode;
        get().setViewMode(current === 'COUNTER' ? 'WORKBENCH' : 'COUNTER');
      },

      togglePause: () => {
        SoundEngine.playSwitchClick();
        set((s) => ({ isPaused: !s.isPaused }));
      },

      setSelectedTool: (tool) => {
        SoundEngine.unlock();
        SoundEngine.playSwitchClick();
        set({ selectedTool: tool });
      },

      selectOrder: (orderId) => {
        SoundEngine.playSwitchClick();
        set({ selectedOrderId: orderId });
      },

      updateSettings: (partial) => {
        set((s) => {
          const nextSettings = { ...s.settings, ...partial };
          SoundEngine.updateVolumes(nextSettings);
          return { settings: nextSettings };
        });
      },

      buyComponent: (key) => {
        SoundEngine.unlock();
        const item = COMPONENT_CATALOG[key];
        const state = get();
        if (!item) return false;

        if (key === 'icChip' && state.icChipBoughtToday >= MARKET_BALANCE.icChipDailyLimit) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Batas pembelian IC Chip harian (maks 3/hari) tercapai.', 'warn', true);
          return false;
        }

        const mult = state.marketPriceMultiplier[key] ?? 1;
        const effectivePrice = Math.round(item.price * mult);
        if (state.money < effectivePrice) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Uang kas tidak cukup untuk membeli komponen ini.', 'error', true);
          return false;
        }
        SoundEngine.playSuccessTing();
        set((s) => ({
          money: s.money - effectivePrice,
          icChipBoughtToday:
            key === 'icChip' ? s.icChipBoughtToday + 1 : s.icChipBoughtToday,
          inventory: {
            ...s.inventory,
            [key]: s.inventory[key] + item.packSize,
          },
          dailyStats: {
            ...s.dailyStats,
            expenses: s.dailyStats.expenses + effectivePrice,
          },
        }));
        return true;
      },

      buyUpgrade: (upgradeId) => {
        SoundEngine.unlock();
        const state = get();
        if (state.ownedUpgrades.includes(upgradeId)) return false;
        const blueprint = UPGRADES.find((u) => u.id === upgradeId);
        if (!blueprint) return false;
        if (state.money < blueprint.cost) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Uang kas tidak cukup untuk membeli upgrade ini.', 'error', true);
          return false;
        }

        SoundEngine.playSuccessTing();
        set((s) => ({
          money: s.money - blueprint.cost,
          ownedUpgrades: [...s.ownedUpgrades, upgradeId],
          dailyStats: {
            ...s.dailyStats,
            expenses: s.dailyStats.expenses + blueprint.cost,
          },
        }));
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(`Upgrade aktif: ${blueprint.name}!`, 'success');
        return true;
      },

      buyJunkItem: (junkId) => {
        SoundEngine.unlock();
        const state = get();
        const item = state.junkBinItems.find((j) => j.id === junkId);
        if (!item) return false;
        if (state.money < item.price) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Uang kas tidak cukup untuk membeli rongsokan ini.', 'error', true);
          return false;
        }
        SoundEngine.playSuccessTing();
        set((s) => ({
          money: s.money - item.price,
          junkBinItems: s.junkBinItems.filter((j) => j.id !== junkId),
          ownedJunkItems: [...s.ownedJunkItems, item],
          dailyStats: {
            ...s.dailyStats,
            expenses: s.dailyStats.expenses + item.price,
          },
        }));
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(`${item.name} masuk keranjang bengkel.`, 'info');
        return true;
      },

      disassembleOwnedJunk: (junkId) => {
        SoundEngine.unlock();
        const state = get();
        if (state.phase !== 'NIGHT_SHIFT' || state.queue.length > 0) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback(
            'Bongkar rongsokan hanya bisa dilakukan saat tidak ada pelanggan di konter.',
            'warn',
            true
          );
          return null;
        }
        const item = state.ownedJunkItems.find((j) => j.id === junkId);
        if (!item) return null;

        const res = disassembleJunkItem(
          item,
          state.seed + state.day * 71,
          state.ownedJunkItems.length + state.dailyStats.repairsCompleted
        );

        SoundEngine.playScrewClick();
        SoundEngine.playSuccessTing();

        set((s) => {
          const nextInventory = { ...s.inventory };
          for (const key of res.parts) {
            nextInventory[key] = (nextInventory[key] ?? 0) + 1;
          }
          return {
            clockMinutes: Math.min(
              TIME_BALANCE.nightDurationMinutes,
              s.clockMinutes + JUNK_BIN_BALANCE.disassembleGameMinutes
            ),
            inventory: nextInventory,
            rareParts: s.rareParts + (res.rareFound ? 1 : 0),
            ownedJunkItems: s.ownedJunkItems.filter((j) => j.id !== junkId),
          };
        });

        const partLabels = res.parts.map((k) => COMPONENT_CATALOG[k].shortName).join(', ');
        get().pushFeedback(
          res.rareFound
            ? `Dapat: ${partLabels} + 1 Komponen Langka (K=100)!`
            : `Berhasil dikanibal: ${partLabels}.`,
          'success'
        );
        saveStateToLocalStorage(extractGameState(get()));
        return res;
      },

      drinkBeverage: (kind) => {
        SoundEngine.unlock();
        const state = get();
        if (state.settings.zenMode) return false;
        const stats = getEffectiveStats(state.ownedUpgrades);

        if (kind === 'FREE_TUBRUK') {
          if (stats.freeCoffeesPerNight <= 0 || state.freeCoffeeUsedTonight) return false;
          SoundEngine.playSuccessTing();
          set({
            focus: FOCUS_BALANCE.maxFocus,
            freeCoffeeUsedTonight: true,
          });
          get().pushFeedback('Kopi Tubruk gratis diteguk — Fokus pulih 100%!', 'success');
          return true;
        }

        const cost = kind === 'TEA' ? FOCUS_BALANCE.teaCost : FOCUS_BALANCE.coffeeCost;
        const gain = kind === 'TEA' ? FOCUS_BALANCE.teaRestore : FOCUS_BALANCE.coffeeRestore;
        if (state.money < cost) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Kas tidak cukup untuk menyeduh minuman.', 'error', true);
          return false;
        }

        SoundEngine.playSuccessTing();
        set((s) => ({
          money: s.money - cost,
          focus: clamp(s.focus + gain, FOCUS_BALANCE.minFocus, FOCUS_BALANCE.maxFocus),
          dailyStats: {
            ...s.dailyStats,
            expenses: s.dailyStats.expenses + cost,
          },
        }));
        get().pushFeedback(
          kind === 'TEA' ? 'Teh hangat (+30 Fokus).' : 'Kopi hitam (+50 Fokus).',
          'info'
        );
        return true;
      },

      openShopNightShift: () => {
        SoundEngine.unlock();
        SoundEngine.playDoorBell();
        const state = get();
        const stats = getEffectiveStats(state.ownedUpgrades);
        const arrivals = generateDailyArrivals(
          state.day,
          state.seed,
          state.shoddyReturnQueue
        );

        // Pelanggan dengan order titipan READY dijadwalkan menjemput lebih awal malam ini
        const readyCarryOvers = state.activeOrders.filter(
          (o) => o.isCarryOver && o.status === 'READY'
        );
        const carryOverQueue: QueueCustomer[] = readyCarryOvers.map((order, idx) =>
          createQueueCustomer(
            {
              minute: 5 + idx * 10,
              customerId: order.customerId,
              deviceId: order.deviceId,
              spawned: true,
            },
            state.day,
            state.seed,
            90 + idx,
            order,
            stats.customerPatienceMultiplier
          )
        );

        set({
          phase: 'NIGHT_SHIFT',
          viewMode: 'COUNTER',
          nightSubState: 'COUNTER_IDLE',
          clockMinutes: 0,
          isPaused: false,
          focus: FOCUS_BALANCE.startingNightFocus,
          freeCoffeeUsedTonight: false,
          highPowerToolUsedToday: false,
          scheduledArrivals: arrivals,
          queue: carryOverQueue.slice(0, TIME_BALANCE.maxQueueSize),
          activeQueueCustomerId: null,
          lastPayoutPreview: null,
        });
        saveStateToLocalStorage(extractGameState(get()));
      },

      tickNightShift: (deltaRealSeconds) => {
        const state = get();
        if (state.phase !== 'NIGHT_SHIFT' || state.isPaused) return;
        const clampedDelta = Math.min(deltaRealSeconds, 0.25);
        const stats = getEffectiveStats(state.ownedUpgrades);

        const minuteRate = getGameMinutesPerRealSecond(
          state.viewMode,
          state.settings.zenMode
        );
        const nextMinutes = Math.min(
          TIME_BALANCE.nightDurationMinutes,
          state.clockMinutes + clampedDelta * minuteRate
        );

        // Fokus berkurang di Workbench (nonaktif di Zen Mode)
        const nextFocus =
          state.viewMode === 'WORKBENCH' && !state.settings.zenMode
            ? clamp(
                state.focus -
                  clampedDelta *
                    FOCUS_BALANCE.decayPerRealSecond *
                    stats.focusDecayMultiplier,
                FOCUS_BALANCE.minFocus,
                FOCUS_BALANCE.maxFocus
              )
            : state.focus;

        let nextArrivals = state.scheduledArrivals;
        let nextQueue = state.queue;
        let spawnedAny = false;
        let rejectedFull = false;

        if (nextMinutes < TIME_BALANCE.nightDurationMinutes) {
          nextArrivals = state.scheduledArrivals.map((arr, idx) => {
            if (!arr.spawned && nextMinutes >= arr.minute) {
              if (canEnqueueCustomer(nextQueue)) {
                const qc = createQueueCustomer(
                  arr,
                  state.day,
                  state.seed,
                  idx,
                  undefined,
                  stats.customerPatienceMultiplier
                );
                nextQueue = [...nextQueue, qc];
                spawnedAny = true;
              } else {
                rejectedFull = true;
              }
              return { ...arr, spawned: true };
            }
            return arr;
          });
        }

        const patienceTick = tickPatienceQueue(
          nextQueue,
          clampedDelta,
          state.viewMode,
          state.settings.zenMode
        );

        let nextRep = state.reputation;
        let nextActiveQueueCustomerId = state.activeQueueCustomerId;
        let nextNightSubState = state.nightSubState;

        if (patienceTick.timedOutCount > 0) {
          nextRep = clamp(
            nextRep +
              patienceTick.timedOutCount * TIME_BALANCE.patienceTimeoutReputationPenalty,
            0,
            100
          );
          if (
            nextActiveQueueCustomerId &&
            !patienceTick.nextQueue.some((q) => q.queueId === nextActiveQueueCustomerId)
          ) {
            nextActiveQueueCustomerId = null;
            if (state.viewMode === 'COUNTER') {
              nextNightSubState = 'COUNTER_IDLE';
            }
          }
        }

        if (spawnedAny) {
          SoundEngine.playDoorBell();
        }

        set({
          clockMinutes: nextMinutes,
          focus: nextFocus,
          scheduledArrivals: nextArrivals,
          queue: patienceTick.nextQueue,
          reputation: nextRep,
          activeQueueCustomerId: nextActiveQueueCustomerId,
          nightSubState: nextNightSubState,
        });

        if (patienceTick.timedOutCount > 0) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Pelanggan pergi karena kelamaan menunggu (-1 Reputasi).', 'warn', true);
        } else if (rejectedFull) {
          get().pushFeedback('Antrean penuh (maks 3)! Pelanggan ke-4 pergi.', 'info');
        }
      },

      openCustomerInspection: (queueId) => {
        SoundEngine.unlock();
        SoundEngine.playSwitchClick();
        const state = get();
        const customer = state.queue.find((q) => q.queueId === queueId);
        if (!customer) return;

        const readyOrder = findReadyOrderForQueue(state.activeOrders, customer);
        if (readyOrder) {
          const rng = createSeededRng(state.seed + state.day * 33 + state.dailyStats.repairsCompleted);
          const payout = calculateRepairPayout(readyOrder, rng());
          set({
            activeQueueCustomerId: queueId,
            selectedOrderId: readyOrder.orderId,
            nightSubState: 'HANDOVER',
            lastPayoutPreview: payout,
          });
          return;
        }

        set({
          activeQueueCustomerId: queueId,
          nightSubState: 'INSPECTION',
        });
      },

      cancelCustomerInteraction: () => {
        SoundEngine.playSwitchClick();
        set({
          activeQueueCustomerId: null,
          nightSubState: 'COUNTER_IDLE',
          lastPayoutPreview: null,
        });
      },

      acceptCustomerOrder: (mode) => {
        SoundEngine.unlock();
        const state = get();
        const qc = state.queue.find((q) => q.queueId === state.activeQueueCustomerId);
        if (!qc) return;

        const orderId = `ord_d${state.day}_${Date.now()}_${Math.floor(Math.random() * 999)}`;
        const isCarryOver = mode === 'CARRY_OVER';
        const isDiscounted = mode === 'NEGO';

        const newOrder = createOrderFromDevice({
          orderId,
          customerId: qc.customerId,
          customerName: qc.customerName,
          deviceId: qc.deviceId,
          dueDay: isCarryOver ? state.day + 1 : state.day,
          isDiscounted,
          isCarryOver,
          isWarrantyReturn: qc.isWarrantyReturn,
        });

        SoundEngine.playSuccessTing();

        if (isCarryOver) {
          // Titip ambil besok: masuk daftar order & pelanggan meninggalkan antrean
          set({
            activeOrders: [...state.activeOrders, newOrder],
            selectedOrderId: orderId,
            queue: state.queue.filter((q) => q.queueId !== qc.queueId),
            activeQueueCustomerId: null,
            nightSubState: 'COUNTER_IDLE',
          });
          get().pushFeedback(
            `${newOrder.deviceName} dititipkan untuk besok. Kerjakan kapan saja di Meja Kerja.`,
            'info'
          );
          return;
        }

        // Terima sekarang / Nego: pelanggan menunggu di antrean sampai diserahkan atau pindah ke Workbench
        set({
          activeOrders: [...state.activeOrders, newOrder],
          selectedOrderId: orderId,
          viewMode: 'WORKBENCH',
          nightSubState: 'WORKBENCH',
        });
      },

      rejectCustomerOrder: () => {
        SoundEngine.playSwitchClick();
        const state = get();
        if (!state.activeQueueCustomerId) return;
        set({
          queue: state.queue.filter((q) => q.queueId !== state.activeQueueCustomerId),
          activeQueueCustomerId: null,
          nightSubState: 'COUNTER_IDLE',
        });
        get().pushFeedback('Order ditolak secara halus.', 'info');
      },

      startHandoverForCustomer: (queueId) => {
        get().openCustomerInspection(queueId);
      },

      completeHandover: () => {
        SoundEngine.unlock();
        const state = get();
        const qc = state.queue.find((q) => q.queueId === state.activeQueueCustomerId);
        const order = state.activeOrders.find((o) => o.orderId === state.selectedOrderId);
        if (!order || !state.lastPayoutPreview) return;

        const payout = state.lastPayoutPreview;
        const profile = getCustomerProfile(order.customerId);
        const line = profile.handoverLines[payout.resultTier];

        if (payout.resultTier === 'BOTCHED') {
          SoundEngine.playErrorBuzz();
        } else {
          SoundEngine.playSuccessTing();
        }

        const updatedOrders = state.activeOrders.map((o) =>
          o.orderId === order.orderId
            ? {
                ...o,
                status: 'DELIVERED' as const,
                finalQuality: payout.qualityScore,
                resultTier: payout.resultTier,
              }
            : o
        );

        const remainingReady = updatedOrders.find((o) => o.status === 'IN_PROGRESS');

        // Peluang 35% pelanggan balik 2 hari kemudian bila hasil SHODDY
        let nextShoddyQueue = state.shoddyReturnQueue;
        if (payout.resultTier === 'SHODDY' && !order.isWarrantyReturn) {
          const returnRng = createSeededRng(
            state.seed + state.day * 251 + state.dailyStats.repairsCompleted * 13
          );
          if (returnRng() < ECONOMY_BALANCE.shoddyReturnChance) {
            nextShoddyQueue = [
              ...nextShoddyQueue,
              {
                customerId: order.customerId,
                deviceId: order.deviceId,
                returnDay: state.day + ECONOMY_BALANCE.shoddyReturnDelayDays,
              },
            ];
          }
        }

        set((s) => ({
          money: Math.max(0, s.money + payout.netDelta),
          reputation: clamp(s.reputation + payout.reputationDelta, 0, 100),
          shoddyReturnQueue: nextShoddyQueue,
          activeOrders: updatedOrders,
          selectedOrderId: remainingReady ? remainingReady.orderId : null,
          queue: qc ? s.queue.filter((q) => q.queueId !== qc.queueId) : s.queue,
          activeQueueCustomerId: null,
          nightSubState: 'COUNTER_IDLE',
          lastPayoutPreview: null,
          lastHandoverMessage: `${profile.name}: "${line}"`,
          dailyStats: {
            ...s.dailyStats,
            revenue: s.dailyStats.revenue + payout.collectedServicePay - payout.penaltyRefund,
            tips: s.dailyStats.tips + payout.tip,
            repairsCompleted: s.dailyStats.repairsCompleted + 1,
          },
        }));

        saveStateToLocalStorage(extractGameState(get()));
      },

      removeScrewOnSelected: () => {
        const state = get();
        const order = state.activeOrders.find((o) => o.orderId === state.selectedOrderId);
        if (!order || order.screwsRemoved >= order.screwsTotal) return;
        SoundEngine.playScrewClick();

        const nextRemoved = Math.min(order.screwsTotal, order.screwsRemoved + 1);
        const justOpened = nextRemoved >= order.screwsTotal;
        const stats = getEffectiveStats(state.ownedUpgrades);
        let autoMarked = false;

        set((s) => ({
          activeOrders: s.activeOrders.map((o) => {
            if (o.orderId !== order.orderId) return o;
            let nextModules = o.modules;
            if (justOpened && stats.autoDiagnoseCount > 0) {
              let remaining = stats.autoDiagnoseCount;
              nextModules = o.modules.map((m) => {
                if (!m.isDiagnosed && remaining > 0) {
                  remaining -= 1;
                  autoMarked = true;
                  return { ...m, isDiagnosed: true };
                }
                return m;
              });
            }
            return { ...o, screwsRemoved: nextRemoved, modules: nextModules };
          }),
        }));

        if (autoMarked) {
          get().pushFeedback('Kaca Pembesar LED menandai 1 komponen rusak otomatis!', 'info');
        }
      },

      cleanDustOnSelected: (amount = WORKBENCH_BALANCE.brushCleanPerSwipe) => {
        const state = get();
        const order = state.activeOrders.find((o) => o.orderId === state.selectedOrderId);
        if (!order || order.dustLevel <= 0) return;
        const stats = getEffectiveStats(state.ownedUpgrades);
        const effectiveAmount = Math.round(amount * stats.brushCleanMultiplier);
        SoundEngine.playBrushSwish();
        set((s) => ({
          activeOrders: s.activeOrders.map((o) =>
            o.orderId === order.orderId
              ? { ...o, dustLevel: Math.max(0, o.dustLevel - effectiveAmount) }
              : o
          ),
        }));
      },

      diagnoseModuleOnSelected: (moduleId) => {
        const state = get();
        const order = state.activeOrders.find((o) => o.orderId === state.selectedOrderId);
        if (!order) return { falseReading: false };

        const falseReading =
          order.dustLevel > WORKBENCH_BALANCE.dustThresholdFalseReading &&
          Math.random() < WORKBENCH_BALANCE.falseReadingChance;

        if (falseReading) {
          SoundEngine.playMultimeterBeep(true);
          get().pushFeedback(
            'Debu tebal bikin pembacaan multimeter goyang! Bersihkan dulu atau ukur ulang.',
            'warn',
            true
          );
          return { falseReading: true };
        }

        SoundEngine.playMultimeterBeep(false);
        set((s) => ({
          activeOrders: s.activeOrders.map((o) =>
            o.orderId === order.orderId
              ? {
                  ...o,
                  modules: o.modules.map((m) =>
                    m.id === moduleId ? { ...m, isDiagnosed: true } : m
                  ),
                }
              : o
          ),
        }));
        return { falseReading: false };
      },

      consumeSolderTin: () => {
        const state = get();
        if (state.inventory.solderTin <= 0) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Stok Timah Solder habis!', 'error', true);
          return false;
        }
        const orderId = state.selectedOrderId;
        set((s) => ({
          inventory: {
            ...s.inventory,
            solderTin: s.inventory.solderTin - 1,
          },
          activeOrders: orderId
            ? s.activeOrders.map((o) =>
                o.orderId === orderId ? { ...o, partsUsed: [...o.partsUsed, 'solderTin'] } : o
              )
            : s.activeOrders,
        }));
        return true;
      },

      recordSolderOverheat: () => {
        const orderId = get().selectedOrderId;
        if (!orderId) return;
        SoundEngine.playErrorBuzz();
        set((s) => ({
          activeOrders: s.activeOrders.map((o) =>
            o.orderId === orderId ? { ...o, overheatCount: o.overheatCount + 1 } : o
          ),
        }));
        get().pushFeedback('Overheat! Suhu terlalu tinggi — penalti Q bertambah.', 'error', true);
      },

      completeSolderingModule: (moduleId, accuracyScore, usedTin) => {
        const state = get();
        const order = state.activeOrders.find((o) => o.orderId === state.selectedOrderId);
        if (!order) return;

        SoundEngine.playSuccessTing();
        set((s) => ({
          inventory: usedTin
            ? { ...s.inventory, solderTin: Math.max(0, s.inventory.solderTin - 1) }
            : s.inventory,
          activeOrders: s.activeOrders.map((o) =>
            o.orderId === order.orderId
              ? {
                  ...o,
                  partsUsed: usedTin ? [...o.partsUsed, 'solderTin'] : o.partsUsed,
                  modules: o.modules.map((m) =>
                    m.id === moduleId
                      ? {
                          ...m,
                          isDiagnosed: true,
                          isCompleted: true,
                          accuracyScore: clamp(Math.round(accuracyScore), 0, 100),
                          partQuality: PART_QUALITY_SCORES.original,
                        }
                      : m
                  ),
                }
              : o
          ),
        }));
      },

      completeComponentSwapModule: (moduleId, accuracyScore, usedPartKey, isScrap, isRare = false) => {
        const state = get();
        const order = state.activeOrders.find((o) => o.orderId === state.selectedOrderId);
        if (!order) return;

        if (isRare) {
          if (state.rareParts <= 0) {
            SoundEngine.playErrorBuzz();
            return;
          }
          SoundEngine.playSuccessTing();
          set((s) => ({
            rareParts: Math.max(0, s.rareParts - 1),
            activeOrders: s.activeOrders.map((o) =>
              o.orderId === order.orderId
                ? {
                    ...o,
                    modules: o.modules.map((m) =>
                      m.id === moduleId
                        ? {
                            ...m,
                            isDiagnosed: true,
                            isCompleted: true,
                            accuracyScore: clamp(Math.round(accuracyScore), 0, 100),
                            partQuality: PART_QUALITY_SCORES.rare,
                            usedPartKey: 'rarePart',
                          }
                        : m
                    ),
                  }
                : o
            ),
          }));
          return;
        }

        const actualKey: ComponentKey = isScrap ? 'scrapPart' : usedPartKey;
        if (state.inventory[actualKey] <= 0) {
          SoundEngine.playErrorBuzz();
          return;
        }

        SoundEngine.playSuccessTing();
        set((s) => ({
          inventory: {
            ...s.inventory,
            [actualKey]: Math.max(0, s.inventory[actualKey] - 1),
          },
          activeOrders: s.activeOrders.map((o) =>
            o.orderId === order.orderId
              ? {
                  ...o,
                  partsUsed: [...o.partsUsed, actualKey],
                  modules: o.modules.map((m) =>
                    m.id === moduleId
                      ? {
                          ...m,
                          isDiagnosed: true,
                          isCompleted: true,
                          accuracyScore: clamp(Math.round(accuracyScore), 0, 100),
                          partQuality: isScrap
                            ? PART_QUALITY_SCORES.scrap
                            : PART_QUALITY_SCORES.original,
                          usedPartKey: actualKey,
                        }
                      : m
                  ),
                }
              : o
          ),
        }));
      },

      completeCircuitRouteModule: (moduleId, accuracyScore, cellsUsed, useScrapFallback) => {
        const state = get();
        const order = state.activeOrders.find((o) => o.orderId === state.selectedOrderId);
        if (!order) return;

        const wireUsed = Math.min(state.inventory.copperWire, Math.max(1, cellsUsed));
        const scrapUsed = useScrapFallback && state.inventory.scrapPart > 0 ? 1 : 0;
        const addedParts: ComponentKey[] = [
          ...Array.from({ length: wireUsed }, () => 'copperWire' as const),
          ...(scrapUsed > 0 ? ['scrapPart' as const] : []),
        ];

        SoundEngine.playSuccessTing();
        set((s) => ({
          inventory: {
            ...s.inventory,
            copperWire: Math.max(0, s.inventory.copperWire - wireUsed),
            scrapPart: Math.max(0, s.inventory.scrapPart - scrapUsed),
          },
          activeOrders: s.activeOrders.map((o) =>
            o.orderId === order.orderId
              ? {
                  ...o,
                  partsUsed: [...o.partsUsed, ...addedParts],
                  modules: o.modules.map((m) =>
                    m.id === moduleId
                      ? {
                          ...m,
                          isDiagnosed: true,
                          isCompleted: true,
                          accuracyScore: clamp(Math.round(accuracyScore), 0, 100),
                          partQuality:
                            scrapUsed > 0
                              ? PART_QUALITY_SCORES.scrap
                              : PART_QUALITY_SCORES.original,
                        }
                      : m
                  ),
                }
              : o
          ),
        }));
      },

      completeOscilloscopeModule: (moduleId, accuracyScore) => {
        const state = get();
        const order = state.activeOrders.find((o) => o.orderId === state.selectedOrderId);
        if (!order) return;

        SoundEngine.playSuccessTing();
        set((s) => ({
          highPowerToolUsedToday: true,
          activeOrders: s.activeOrders.map((o) =>
            o.orderId === order.orderId
              ? {
                  ...o,
                  modules: o.modules.map((m) =>
                    m.id === moduleId
                      ? {
                          ...m,
                          isDiagnosed: true,
                          isCompleted: true,
                          accuracyScore: clamp(Math.round(accuracyScore), 0, 100),
                          partQuality: PART_QUALITY_SCORES.original,
                        }
                      : m
                  ),
                }
              : o
          ),
        }));
      },

      runPowerTestOnSelected: () => {
        const state = get();
        const order = state.activeOrders.find((o) => o.orderId === state.selectedOrderId);
        if (!order) return;
        const allModulesDone = order.modules.every((m) => m.isCompleted);
        if (!allModulesDone) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Selesaikan seluruh modul sebelum uji nyala!', 'warn', true);
          return;
        }

        SoundEngine.playSuccessTing();
        set((s) => ({
          activeOrders: s.activeOrders.map((o) =>
            o.orderId === order.orderId
              ? { ...o, powerTested: true, status: 'READY' as const }
              : o
          ),
        }));
        saveStateToLocalStorage(extractGameState(get()));

        if (order.isCarryOver) {
          get().pushFeedback(
            `${order.deviceName} siap! Pelanggan akan mengambilnya besok malam.`,
            'success'
          );
        } else {
          get().pushFeedback(
            `${order.deviceName} menyala normal! Kembali ke Konter (TAB) untuk serah terima.`,
            'success'
          );
        }
      },

      closeShopToLedger: () => {
        SoundEngine.unlock();
        SoundEngine.playSwitchClick();
        const state = get();
        const electricityCost = calculateDailyElectricity(
          state.ownedUpgrades,
          state.highPowerToolUsedToday
        );

        set((s) => ({
          phase: 'DAILY_LEDGER',
          viewMode: 'COUNTER',
          nightSubState: 'COUNTER_IDLE',
          isPaused: false,
          money: Math.max(0, s.money - electricityCost),
          queue: [],
          activeQueueCustomerId: null,
          dailyStats: {
            ...s.dailyStats,
            electricityCost,
          },
        }));
        saveStateToLocalStorage(extractGameState(get()));
      },

      proceedToNextDay: () => {
        SoundEngine.unlock();
        SoundEngine.playSwitchClick();
        const state = get();
        const nextDay = state.day + 1;
        const forecast = generateDailyMarketPrices(nextDay, state.seed);
        const nextJunk = generateDailyJunkBin(nextDay, state.seed);

        set((s) => ({
          day: nextDay,
          phase: 'MORNING_PREP',
          viewMode: 'COUNTER',
          nightSubState: 'COUNTER_IDLE',
          clockMinutes: 0,
          isPaused: false,
          marketPriceMultiplier: forecast.multipliers,
          marketRumor: forecast.rumor,
          junkBinItems: nextJunk,
          freeCoffeeUsedTonight: false,
          highPowerToolUsedToday: false,
          icChipBoughtToday: 0,
          shoddyReturnQueue: s.shoddyReturnQueue.filter((r) => r.returnDay > s.day),
          queue: [],
          scheduledArrivals: [],
          activeQueueCustomerId: null,
          lastPayoutPreview: null,
          lastHandoverMessage: null,
          // Order non-titipan yang tidak selesai hangus di pergantian hari; order titipan tetap tersimpan
          activeOrders: s.activeOrders.filter(
            (o) => o.isCarryOver && (o.status === 'IN_PROGRESS' || o.status === 'READY')
          ),
          dailyStats: {
            revenue: 0,
            tips: 0,
            expenses: 0,
            repairsCompleted: 0,
            electricityCost: 0,
          },
        }));
        saveStateToLocalStorage(extractGameState(get()));
      },

      exportSaveJson: () => {
        return serializeSave(extractGameState(get()));
      },

      importSaveJson: (jsonText) => {
        const result = parseAndValidateSave(jsonText);
        if (!result.ok || !result.save) {
          return { ok: false, error: result.error };
        }
        const loaded = result.save.state;
        SoundEngine.updateVolumes(loaded.settings);
        set({
          ...loaded,
          activeQueueCustomerId: null,
          lastPayoutPreview: null,
          feedback: null,
        });
        saveStateToLocalStorage(loaded);
        return { ok: true };
      },

      clearFeedback: () => set({ feedback: null }),

      pushFeedback: (message, tone, shake = false) => {
        const nextId = feedbackSeq++;
        set({ feedback: { id: nextId, message, tone, shake } });
      },
    }),
    {
      name: STORAGE_KEY,
      version: SAVE_VERSION,
      storage: saveFilePersistStorage,
      partialize: (state) => extractGameState(state),
    }
  )
);
