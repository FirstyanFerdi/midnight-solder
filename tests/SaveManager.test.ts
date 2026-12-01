import { describe, expect, it } from 'vitest';
import { ECONOMY_BALANCE, SAVE_VERSION } from '../src/data/balance';
import {
  createInitialGameState,
  parseAndValidateSave,
  serializeSave,
} from '../src/engine/SaveManager';

describe('SaveManager', () => {
  it('serializes and parses a valid v2 save file cleanly', () => {
    const initial = createInitialGameState(12345);
    initial.day = 4;
    initial.money = 515000;
    initial.phase = 'NIGHT_SHIFT';
    initial.rareParts = 2;
    initial.ownedUpgrades = ['kucing_baut'];

    const json = serializeSave(initial);
    const result = parseAndValidateSave(json);

    expect(result.ok).toBe(true);
    expect(result.save?.version).toBe(SAVE_VERSION);
    expect(result.save?.state.day).toBe(4);
    expect(result.save?.state.money).toBe(515000);
    expect(result.save?.state.rareParts).toBe(2);
    expect(result.save?.state.ownedUpgrades).toEqual(['kucing_baut']);
  });

  it('migrates a v1 save file to v2 with safe defaults without losing progress', () => {
    const v1Payload = JSON.stringify({
      version: 1,
      savedAt: '2026-12-01T00:00:00Z',
      state: {
        day: 3,
        phase: 'MORNING_PREP',
        viewMode: 'COUNTER',
        nightSubState: 'COUNTER_IDLE',
        clockMinutes: 0,
        isPaused: false,
        weather: 'DRIZZLE',
        money: 480000,
        debt: 0,
        reputation: 64,
        inventory: {
          solderTin: 8,
          resistor: 2,
          capacitor: 1,
          copperWire: 0,
          icChip: 0,
          batteryBelt: 1,
          scrapPart: 2,
        },
        activeOrders: [],
        selectedOrderId: null,
        queue: [],
        scheduledArrivals: [],
        customers: {},
        settings: {
          zenMode: true,
          volumeMusic: 0.4,
          volumeAmbience: 0.5,
          volumeSfx: 0.6,
          reduceMotion: false,
          highContrast: false,
        },
        seed: 777,
        dailyStats: {
          revenue: 0,
          tips: 0,
          expenses: 0,
          repairsCompleted: 0,
          electricityCost: 0,
        },
        lastHandoverMessage: null,
      },
    });

    const result = parseAndValidateSave(v1Payload);
    expect(result.ok).toBe(true);
    expect(result.save?.version).toBe(2);
    expect(result.save?.state.day).toBe(3);
    expect(result.save?.state.money).toBe(480000);
    expect(result.save?.state.reputation).toBe(64);
    expect(result.save?.state.settings.zenMode).toBe(true);
    expect(result.save?.state.focus).toBe(ECONOMY_BALANCE.startingFocus);
    expect(result.save?.state.rareParts).toBe(0);
    expect(result.save?.state.ownedUpgrades).toEqual([]);
    expect(result.save?.state.junkBinItems).toEqual([]);
    expect(result.save?.state.marketPriceMultiplier).toEqual({});
    expect(result.save?.state.customers.cust_darma).toBeDefined();
  });

  it('rejects malformed JSON strings', () => {
    const result = parseAndValidateSave('{broken json');
    expect(result.ok).toBe(false);
    expect(result.error).toBeTruthy();
  });

  it('rejects saves missing required fields or with invalid phase', () => {
    const badPhase = JSON.stringify({
      version: 2,
      savedAt: '2026-12-01T00:00:00Z',
      state: {
        ...createInitialGameState(),
        phase: 'UNKNOWN_PHASE',
      },
    });
    const res1 = parseAndValidateSave(badPhase);
    expect(res1.ok).toBe(false);

    const missingInventory = JSON.stringify({
      version: 2,
      savedAt: '2026-12-01T00:00:00Z',
      state: {
        day: 1,
        money: 100000,
        reputation: 50,
        clockMinutes: 0,
        phase: 'MORNING_PREP',
      },
    });
    const res2 = parseAndValidateSave(missingInventory);
    expect(res2.ok).toBe(false);
  });

  it('rejects saves from a future version', () => {
    const future = JSON.stringify({
      version: SAVE_VERSION + 5,
      savedAt: '2026-12-01T00:00:00Z',
      state: createInitialGameState(),
    });
    const res = parseAndValidateSave(future);
    expect(res.ok).toBe(false);
  });
});
