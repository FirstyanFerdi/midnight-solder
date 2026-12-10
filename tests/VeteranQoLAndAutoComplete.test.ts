import { describe, expect, it } from 'vitest';
import {
  computeAutoCompleteModuleAccuracy,
  estimateOrderQualityRange,
  findNextPendingOrderId,
  isOrderAutoCompleteEligible,
} from '../src/engine/AutoCompleteEngine';
import { createOrderFromDevice } from '../src/engine/DayScheduler';
import { MASTERY_RANK_XP_THRESHOLDS } from '../src/engine/MasteryEngine';
import { useGameStore } from '../src/store/useGameStore';

describe('Kualitas Hidup Veteran: Kecepatan, Auto-Complete, Pratinjau Q & Next Order', () => {
  it('hanya mengizinkan Selesaikan Otomatis untuk Tier 1 non-cerita dengan semua modul Peringkat 5', () => {
    const rank5Xp = MASTERY_RANK_XP_THRESHOLDS[4];
    const order = createOrderFromDevice({
      orderId: 'ord_t1',
      customerId: 'cust_darma',
      customerName: 'Darma',
      deviceId: 'radio_saku',
      dueDay: 4,
    });
    const fullXp = Object.fromEntries(order.modules.map((m) => [m.type, rank5Xp]));

    expect(
      isOrderAutoCompleteEligible({
        order,
        masteryXp: fullXp,
        autoCompleteEnabled: true,
        isScenarioRun: false,
      })
    ).toBe(true);

    expect(
      isOrderAutoCompleteEligible({
        order,
        masteryXp: fullXp,
        autoCompleteEnabled: false,
        isScenarioRun: false,
      })
    ).toBe(false);
    expect(
      isOrderAutoCompleteEligible({
        order: { ...order, storyEventId: 'story_d2_hendra' },
        masteryXp: fullXp,
        autoCompleteEnabled: true,
        isScenarioRun: false,
      })
    ).toBe(false);
    expect(
      isOrderAutoCompleteEligible({
        order: { ...order, tier: 2 },
        masteryXp: fullXp,
        autoCompleteEnabled: true,
        isScenarioRun: false,
      })
    ).toBe(false);
    expect(
      isOrderAutoCompleteEligible({
        order,
        masteryXp: {},
        autoCompleteEnabled: true,
        isScenarioRun: false,
      })
    ).toBe(false);
  });

  it('menghitung 95% rata-rata 10 percobaan terakhir dan memperkirakan rentang Q', () => {
    const acc = computeAutoCompleteModuleAccuracy('SOLDERING', {
      SOLDERING: {
        completions: 12,
        masterworks: 8,
        flawlessCount: 4,
        bestAccuracy: 100,
        recentAccuracies: [88, 92, 90, 86, 94, 90, 92, 88, 90, 90],
      },
    });
    expect(acc).toBe(86);

    const order = createOrderFromDevice({
      orderId: 'ord_q',
      customerId: 'cust_darma',
      customerName: 'Darma',
      deviceId: 'radio_saku',
      dueDay: 2,
    });
    order.dustLevel = 10;
    const est = estimateOrderQualityRange(order);
    expect(est.maxQ).toBeGreaterThanOrEqual(est.minQ);
    expect(est.readyToTest).toBe(false);
  });

  it('kecepatan game 2x mempercepat jam Konter tepat 2x lipat tetapi menjaga Workbench tetap 1x', () => {
    const store = useGameStore.getState();
    store.startNewGame('NORMAL');
    store.updateSettings({ gameSpeed: 1 });
    store.openShopNightShift();

    useGameStore.setState({ viewMode: 'COUNTER', clockMinutes: 0 });
    store.tickNightShift(0.2);
    const counterStep1x = useGameStore.getState().clockMinutes;

    useGameStore.setState({ viewMode: 'WORKBENCH', clockMinutes: 0 });
    store.tickNightShift(0.2);
    const workbenchStep1x = useGameStore.getState().clockMinutes;

    store.updateSettings({ gameSpeed: 2 });
    useGameStore.setState({ viewMode: 'COUNTER', clockMinutes: 0 });
    store.tickNightShift(0.2);
    const counterStep2x = useGameStore.getState().clockMinutes;

    useGameStore.setState({ viewMode: 'WORKBENCH', clockMinutes: 0 });
    store.tickNightShift(0.2);
    const workbenchStep2x = useGameStore.getState().clockMinutes;

    expect(counterStep2x).toBeCloseTo(counterStep1x * 2, 4);
    expect(workbenchStep2x).toBeCloseTo(workbenchStep1x, 4);
  });

  it('store autoCompleteSelectedOrder & selectNextActiveOrder berjalan deterministik tanpa Mastery XP', () => {
    const rank5Xp = MASTERY_RANK_XP_THRESHOLDS[4];
    const order1 = createOrderFromDevice({
      orderId: 'ord_auto_1',
      customerId: 'cust_darma',
      customerName: 'Darma',
      deviceId: 'radio_saku',
      dueDay: 3,
    });
    const order2 = createOrderFromDevice({
      orderId: 'ord_auto_2',
      customerId: 'cust_rina',
      customerName: 'Rina',
      deviceId: 'radio_saku',
      dueDay: 3,
    });
    const fullXp = Object.fromEntries(order1.modules.map((m) => [m.type, rank5Xp]));

    useGameStore.getState().startNewGame('NORMAL');
    useGameStore.getState().updateSettings({ autoCompleteEnabled: true });
    useGameStore.getState().openShopNightShift();
    useGameStore.setState({
      viewMode: 'WORKBENCH',
      nightSubState: 'WORKBENCH',
      activeOrders: [order1, order2],
      selectedOrderId: 'ord_auto_1',
      masteryXp: fullXp,
      momentumStreak: 2,
    });

    const ok = useGameStore.getState().autoCompleteSelectedOrder();
    expect(ok).toBe(true);
    const afterAuto = useGameStore.getState();
    const updatedOrder1 = afterAuto.activeOrders.find((o) => o.orderId === 'ord_auto_1');
    expect(updatedOrder1?.modules.every((m) => m.isCompleted)).toBe(true);
    expect(updatedOrder1?.wasAutoCompleted).toBe(true);
    expect(afterAuto.momentumStreak).toBe(0);
    expect(afterAuto.masteryXp[order1.modules[0].type]).toBe(rank5Xp);

    expect(findNextPendingOrderId(afterAuto.activeOrders, 'ord_auto_1')).toBe('ord_auto_2');
    expect(useGameStore.getState().selectNextActiveOrder()).toBe(true);
    expect(useGameStore.getState().selectedOrderId).toBe('ord_auto_2');
  });
});
