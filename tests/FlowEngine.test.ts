import { describe, expect, it } from 'vitest';
import { createOrderFromDevice } from '../src/engine/DayScheduler';
import { calculateRepairPayout } from '../src/engine/EconomyEngine';
import {
  getFlowDeskWarmthIntensity,
  getFlowMusicLayer,
  getFlowTipMultiplierBonus,
  getNextDayStartingFlow,
  updateFlowLevel,
} from '../src/engine/FlowEngine';

describe('FlowEngine', () => {
  it('increments on FUNCTIONAL/MASTERWORK, decrements on SHODDY, and resets on BOTCHED', () => {
    let flow = 0;
    flow = updateFlowLevel(flow, 'FUNCTIONAL');
    expect(flow).toBe(1);
    flow = updateFlowLevel(flow, 'MASTERWORK');
    expect(flow).toBe(2);
    flow = updateFlowLevel(flow, 'FUNCTIONAL');
    flow = updateFlowLevel(flow, 'MASTERWORK');
    flow = updateFlowLevel(flow, 'MASTERWORK');
    expect(flow).toBe(5);
    // Clamped at 5
    expect(updateFlowLevel(flow, 'MASTERWORK')).toBe(5);

    // Shoddy drops by 1 without going below 0
    expect(updateFlowLevel(5, 'SHODDY')).toBe(4);
    expect(updateFlowLevel(0, 'SHODDY')).toBe(0);

    // Botched resets to 0
    expect(updateFlowLevel(4, 'BOTCHED')).toBe(0);
  });

  it('caps flow carryover to max 2 at the start of a new day', () => {
    expect(getNextDayStartingFlow(0)).toBe(0);
    expect(getNextDayStartingFlow(1)).toBe(1);
    expect(getNextDayStartingFlow(2)).toBe(2);
    expect(getNextDayStartingFlow(5)).toBe(2);
  });

  it('gives up to +20% tip bonus when normal mode, and 0 in Zen Mode', () => {
    expect(getFlowTipMultiplierBonus(0, false)).toBe(0);
    expect(getFlowTipMultiplierBonus(3, false)).toBe(0.12);
    expect(getFlowTipMultiplierBonus(5, false)).toBe(0.2);
    expect(getFlowTipMultiplierBonus(5, true)).toBe(0);
    expect(getFlowDeskWarmthIntensity(5)).toBe(1);
    expect(getFlowMusicLayer(0)).toBe('BASE');
    expect(getFlowMusicLayer(2)).toBe('DRUMS');
    expect(getFlowMusicLayer(4)).toBe('MELODY');
  });

  it('increases tip payout via FlowEngine in normal mode but disables bonus in Zen Mode', () => {
    const order = createOrderFromDevice({
      orderId: 'flow_payout',
      customerId: 'cust_darma',
      customerName: 'Pak Darma',
      deviceId: 'senter_jadul',
      dueDay: 1,
    });
    order.dustLevel = 0;
    order.powerTested = true;
    order.modules = order.modules.map((m) => ({
      ...m,
      isDiagnosed: true,
      isCompleted: true,
      accuracyScore: 98,
      partQuality: 100,
    }));

    const basePayout = calculateRepairPayout(order, 0.5, { flowLevel: 0, zenMode: false });
    const flow5Payout = calculateRepairPayout(order, 0.5, { flowLevel: 5, zenMode: false });
    const zenFlow5Payout = calculateRepairPayout(order, 0.5, { flowLevel: 5, zenMode: true });

    expect(flow5Payout.tip).toBeGreaterThan(basePayout.tip);
    expect(zenFlow5Payout.tip).toBe(basePayout.tip);
  });
});
