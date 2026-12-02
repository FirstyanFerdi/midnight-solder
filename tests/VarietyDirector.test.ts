import { describe, expect, it } from 'vitest';
import {
  ALL_WORKBENCH_MODULE_TYPES,
  CLASSIC_MODULE_TYPES,
} from '../src/data/deviceModules';
import { DEVICES } from '../src/data/devices';
import { createOrderFromDevice } from '../src/engine/DayScheduler';
import {
  isModuleUnlockedForDay,
  selectVariedModulesForOrder,
} from '../src/engine/VarietyDirector';
import { MiniGameType } from '../src/types/game';
import { createSeededRng } from '../src/utils/rng';

describe('VarietyDirector', () => {
  it('enforces gradual day introduction schedule cleanly', () => {
    for (let day = 1; day <= 3; day++) {
      for (const type of ALL_WORKBENCH_MODULE_TYPES) {
        expect(isModuleUnlockedForDay(type, day, false, 1)).toBe(
          CLASSIC_MODULE_TYPES.has(type)
        );
      }
    }

    expect(isModuleUnlockedForDay('PROBE_HUNT', 4, false, 1)).toBe(true);
    expect(isModuleUnlockedForDay('COLOR_CODE', 4, false, 1)).toBe(true);
    expect(isModuleUnlockedForDay('FLOW_TILES', 4, false, 1)).toBe(true);
    expect(isModuleUnlockedForDay('BELT_PULLEY', 5, false, 1)).toBe(false);

    expect(isModuleUnlockedForDay('BELT_PULLEY', 7, false, 1)).toBe(true);
    expect(isModuleUnlockedForDay('GEAR_MESH', 7, false, 1)).toBe(true);
    expect(isModuleUnlockedForDay('TUNER_DIAL', 7, false, 1)).toBe(true);
    expect(isModuleUnlockedForDay('DISCHARGE', 8, false, 1)).toBe(false);

    for (const type of ALL_WORKBENCH_MODULE_TYPES) {
      expect(isModuleUnlockedForDay(type, 10, false, 1)).toBe(true);
      expect(isModuleUnlockedForDay(type, 1, true, 1)).toBe(true);
    }
  });

  it('guarantees first encounter has difficulty 1 and returns deterministic results per seed', () => {
    const dev = DEVICES.radio_tabung;
    const modsA = selectVariedModulesForOrder({
      deviceId: dev.id,
      baseModules: dev.modules,
      context: {
        seed: 4444,
        day: 12,
        orderNumber: 5,
        modulesSeen: ['SOLDERING', 'COMPONENT_SWAP', 'CIRCUIT_ROUTE', 'OSCILLOSCOPE'],
        varietyHistory: ['SOLDERING'],
        allowedTypes: new Set(ALL_WORKBENCH_MODULE_TYPES),
      },
    });
    const modsB = selectVariedModulesForOrder({
      deviceId: dev.id,
      baseModules: dev.modules,
      context: {
        seed: 4444,
        day: 12,
        orderNumber: 5,
        modulesSeen: ['SOLDERING', 'COMPONENT_SWAP', 'CIRCUIT_ROUTE', 'OSCILLOSCOPE'],
        varietyHistory: ['SOLDERING'],
        allowedTypes: new Set(ALL_WORKBENCH_MODULE_TYPES),
      },
    });

    expect(modsA).toEqual(modsB);
    expect(modsA.length).toBe(dev.modules.length);
    for (const m of modsA) {
      if (!CLASSIC_MODULE_TYPES.has(m.type)) {
        expect(m.difficulty).toBe(1);
      }
    }
  });

  it('passes 1000-night variety simulation: <= 5% consecutive repeats, >= 3 types per 5 orders, 0 unsolvable', () => {
    const deviceIds = Object.keys(DEVICES);
    const rng = createSeededRng(202611);
    const allowedSet = new Set<MiniGameType>(ALL_WORKBENCH_MODULE_TYPES);

    let varietyHistory: string[] = [];
    const seen = new Set<string>();
    const variantsSeen = new Set<string>();

    let totalConsecutivePairs = 0;
    let identicalConsecutivePairs = 0;
    let lastModuleType: string | null = null;
    const rollingOrders: MiniGameType[][] = [];
    let fiveOrderWindowsChecked = 0;
    let fiveOrderWindowsBelowThree = 0;

    for (let night = 1; night <= 1000; night++) {
      const day = ((night - 1) % 14) + 1;
      const ordersTonight = 4 + (night % 2);
      let specialsTonight = 0;

      for (let oIdx = 0; oIdx < ordersTonight; oIdx++) {
        const devId = deviceIds[Math.floor(rng() * deviceIds.length)];
        const order = createOrderFromDevice({
          orderId: `sim_${night}_${oIdx}`,
          customerId: 'cust_darma',
          customerName: 'Simulasi',
          deviceId: devId,
          dueDay: day,
          varietyContext: {
            seed: 9001,
            day,
            orderNumber: night * 10 + oIdx,
            endlessMode: true,
            workshopLevel: Math.min(10, 1 + Math.floor(night / 5)),
            modulesSeen: Array.from(seen),
            variantsSeen: Array.from(variantsSeen),
            varietyHistory,
            specialModulesTonight: specialsTonight,
            allowedTypes: allowedSet,
          },
        });

        expect(order.modules.length).toBeGreaterThanOrEqual(2);

        const typesInOrder: MiniGameType[] = [];
        for (const m of order.modules) {
          expect(allowedSet.has(m.type)).toBe(true);
          if (lastModuleType !== null) {
            totalConsecutivePairs += 1;
            if (lastModuleType === m.type) {
              identicalConsecutivePairs += 1;
            }
          }
          lastModuleType = m.type;
          typesInOrder.push(m.type);
          seen.add(m.type);
          if (m.variant) variantsSeen.add(`${m.type}:${m.variant}`);
          if (!CLASSIC_MODULE_TYPES.has(m.type)) specialsTonight += 1;
        }

        varietyHistory = [...varietyHistory, ...typesInOrder].slice(-18);

        rollingOrders.push(typesInOrder);
        if (rollingOrders.length > 5) rollingOrders.shift();
        if (rollingOrders.length === 5) {
          fiveOrderWindowsChecked += 1;
          const uniqueIn5 = new Set(rollingOrders.flat());
          if (uniqueIn5.size < 3) {
            fiveOrderWindowsBelowThree += 1;
          }
        }
      }
    }

    const consecutiveRepeatRatio = identicalConsecutivePairs / Math.max(1, totalConsecutivePairs);
    expect(consecutiveRepeatRatio).toBeLessThanOrEqual(0.05);
    expect(fiveOrderWindowsChecked).toBeGreaterThan(3000);
    expect(fiveOrderWindowsBelowThree).toBe(0);
    expect(seen.size).toBe(ALL_WORKBENCH_MODULE_TYPES.length);
  });

  it('causes all 14 module types to appear in a normal 14-day progression run', () => {
    const normalDevices = Object.values(DEVICES)
      .filter((d) => !d.isStoryExclusive)
      .map((d) => d.id);
    const rng = createSeededRng(77331);
    const allowedSet = new Set<MiniGameType>(ALL_WORKBENCH_MODULE_TYPES);
    const seen = new Set<string>();
    let varietyHistory: string[] = [];

    for (let day = 1; day <= 14; day++) {
      let specialsTonight = 0;
      const ordersToday = 5;
      for (let i = 0; i < ordersToday; i++) {
        const tierPool = normalDevices.filter((id) => {
          const t = DEVICES[id].tier;
          if (day <= 2) return t === 1;
          if (day <= 6) return t <= 2;
          return true;
        });
        const devId = tierPool[Math.floor(rng() * tierPool.length)];
        const order = createOrderFromDevice({
          orderId: `d${day}_${i}`,
          customerId: 'cust_darma',
          customerName: 'Run 14 Hari',
          deviceId: devId,
          dueDay: day,
          varietyContext: {
            seed: 123456,
            day,
            orderNumber: day * 10 + i,
            endlessMode: false,
            workshopLevel: Math.min(10, day),
            modulesSeen: Array.from(seen),
            varietyHistory,
            specialModulesTonight: specialsTonight,
            allowedTypes: allowedSet,
          },
        });
        for (const m of order.modules) {
          seen.add(m.type);
          if (!CLASSIC_MODULE_TYPES.has(m.type)) specialsTonight += 1;
        }
        varietyHistory = [...varietyHistory, ...order.modules.map((m) => m.type)].slice(-18);
      }
    }

    expect(seen.size).toBe(ALL_WORKBENCH_MODULE_TYPES.length);
  });
});
