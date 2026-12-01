import { describe, expect, it } from 'vitest';
import { ECONOMY_BALANCE } from '../src/data/balance';
import { TIER_2_DEVICE_IDS, TIER_3_DEVICE_IDS } from '../src/data/devices';
import { createOrderFromDevice, generateDailyArrivals } from '../src/engine/DayScheduler';
import {
  calculateDailyElectricity,
  calculateDailyNetProfit,
  calculateLandlordLoanDebt,
  calculateQualityScore,
  calculateRentDue,
  calculateRepairPayout,
  classifyQualityTier,
  findAdvanceHelpCandidate,
} from '../src/engine/EconomyEngine';
import { createInitialGameState } from '../src/engine/SaveManager';
import { getWeatherForDay } from '../src/engine/WeatherEngine';
import { RepairOrder } from '../src/types/game';

describe('EconomyEngine', () => {
  it('computes Q accurately and hits exact boundaries 40, 65, and 90', () => {
    // Q = 0.2*100 + 0.5*80 + 0.3*100 = 20 + 40 + 30 = 90
    const q90 = calculateQualityScore({
      cleanliness: 100,
      moduleAccuracies: [80],
      partQualities: [100],
      overheatCount: 0,
    });
    expect(q90).toBe(90);
    expect(classifyQualityTier(q90)).toBe('MASTERWORK');

    // Q = 0.2*100 + 0.5*30 + 0.3*100 = 20 + 15 + 30 = 65
    const q65 = calculateQualityScore({
      cleanliness: 100,
      moduleAccuracies: [30],
      partQualities: [100],
      overheatCount: 0,
    });
    expect(q65).toBe(65);
    expect(classifyQualityTier(q65)).toBe('FUNCTIONAL');

    // Q = 0.2*50 + 0.5*60 + 0.3*0 = 10 + 30 + 0 = 40
    const q40 = calculateQualityScore({
      cleanliness: 50,
      moduleAccuracies: [60],
      partQualities: [0],
      overheatCount: 0,
    });
    expect(q40).toBe(40);
    expect(classifyQualityTier(q40)).toBe('SHODDY');

    // Just below 40 -> BOTCHED
    const q39 = calculateQualityScore({
      cleanliness: 45,
      moduleAccuracies: [60],
      partQualities: [0],
      overheatCount: 0,
    });
    expect(q39).toBe(39);
    expect(classifyQualityTier(q39)).toBe('BOTCHED');
  });

  it('caps overheat penalty at 40 and clamps Q to [0, 100]', () => {
    // 5 overheats * 12 = 60, capped at 40 => 100 - 40 = 60
    const qWithMaxOverheat = calculateQualityScore({
      cleanliness: 100,
      moduleAccuracies: [100],
      partQualities: [100],
      overheatCount: 5,
    });
    expect(qWithMaxOverheat).toBe(60);
    expect(classifyQualityTier(qWithMaxOverheat)).toBe('SHODDY');

    // Clamp floor at 0
    const qZero = calculateQualityScore({
      cleanliness: 0,
      moduleAccuracies: [0],
      partQualities: [0],
      overheatCount: 4,
    });
    expect(qZero).toBe(0);
  });

  it('computes payout, tip, reputation, and botched refund per PRD Bab 3.4 & 4.3', () => {
    const baseOrder: RepairOrder = {
      orderId: 'ord_1',
      customerId: 'cust_darma',
      customerName: 'Pak Darma',
      deviceId: 'senter_jadul',
      deviceName: 'Senter Tahan Banting',
      tier: 1,
      basePay: 35000,
      dueDay: 1,
      screwsTotal: 2,
      screwsRemoved: 2,
      dustLevel: 0,
      overheatCount: 0,
      modules: [
        {
          id: 'm1',
          label: 'Pin',
          type: 'SOLDERING',
          position: { x: 30, y: 40 },
          difficulty: 1,
          isDiagnosed: true,
          isCompleted: true,
          accuracyScore: 100,
        },
        {
          id: 'm2',
          label: 'Res',
          type: 'COMPONENT_SWAP',
          position: { x: 60, y: 50 },
          difficulty: 1,
          isDiagnosed: true,
          isCompleted: true,
          accuracyScore: 100,
          partQuality: 100,
        },
      ],
      status: 'READY',
      symptomText: 'Kedap-kedip',
      estimatedParts: ['solderTin', 'resistor'],
      partsUsed: ['solderTin', 'resistor'], // 1500 + 8000 = 9500
      isDiscounted: false,
      isCarryOver: false,
      powerTested: true,
    };

    const masterwork = calculateRepairPayout(baseOrder, 0); // tip min 25%
    // Bill = 35000 + 9500 * 1.4 = 35000 + 13300 = 48300
    expect(masterwork.resultTier).toBe('MASTERWORK');
    expect(masterwork.serviceAndPartsBill).toBe(48300);
    expect(masterwork.tip).toBe(Math.round(48300 * 0.25));
    expect(masterwork.reputationDelta).toBe(2);

    const botchedOrder: RepairOrder = {
      ...baseOrder,
      dustLevel: 90,
      overheatCount: 4, // penalty 40
      modules: [
        {
          ...baseOrder.modules[0],
          accuracyScore: 10,
        },
        {
          ...baseOrder.modules[1],
          accuracyScore: 10,
          partQuality: 75,
        },
      ],
    };
    const botched = calculateRepairPayout(botchedOrder, 1);
    expect(botched.resultTier).toBe('BOTCHED');
    expect(botched.collectedServicePay).toBe(0);
    expect(botched.penaltyRefund).toBe(Math.round(9500 * 0.5));
    expect(botched.netDelta).toBe(-Math.round(9500 * 0.5));
    expect(botched.reputationDelta).toBe(-3);
  });

  it('computes daily electricity with high-power usage and Lampu Amber savings', () => {
    expect(calculateDailyElectricity([], false)).toBe(20000);
    expect(calculateDailyElectricity([], true)).toBe(30000);
    expect(calculateDailyElectricity(['solder_digital'], false)).toBe(30000);
    // Dengan Lampu Amber Hemat Daya: tidak kena denda daya tinggi + diskon Rp7.000
    expect(calculateDailyElectricity(['solder_digital', 'lampu_amber'], true)).toBe(13000);
    expect(calculateDailyElectricity(['lampu_amber'], false)).toBe(13000);
    expect(
      calculateDailyNetProfit({
        revenue: 140000,
        tips: 25000,
        expenses: 30000,
        repairsCompleted: 3,
        electricityCost: 20000,
      })
    ).toBe(115000);
  });

  it('computes Q accurately across a 4-module mixed Tier 2/3 order', () => {
    const mixedOrder: RepairOrder = {
      orderId: 'ord_mix',
      customerId: 'cust_darma',
      customerName: 'Pak Darma',
      deviceId: 'walkman',
      deviceName: 'Walkman Kaset',
      tier: 2,
      basePay: 65000,
      dueDay: 4,
      screwsTotal: 4,
      screwsRemoved: 4,
      dustLevel: 10, // C = 90
      overheatCount: 1, // P = 12
      modules: [
        {
          id: 'm_solder',
          label: 'Pin',
          type: 'SOLDERING',
          position: { x: 20, y: 20 },
          difficulty: 2,
          isDiagnosed: true,
          isCompleted: true,
          accuracyScore: 80,
        },
        {
          id: 'm_swap',
          label: 'Cap',
          type: 'COMPONENT_SWAP',
          position: { x: 40, y: 40 },
          difficulty: 2,
          isDiagnosed: true,
          isCompleted: true,
          accuracyScore: 100,
          partQuality: 75, // scrap
        },
        {
          id: 'm_route',
          label: 'Route',
          type: 'CIRCUIT_ROUTE',
          position: { x: 60, y: 60 },
          difficulty: 2,
          isDiagnosed: true,
          isCompleted: true,
          accuracyScore: 90,
        },
        {
          id: 'm_osc',
          label: 'Osc',
          type: 'OSCILLOSCOPE',
          position: { x: 80, y: 80 },
          difficulty: 2,
          isDiagnosed: true,
          isCompleted: true,
          accuracyScore: 90,
        },
      ],
      status: 'READY',
      symptomText: 'Serak',
      estimatedParts: ['capacitor'],
      partsUsed: ['scrapPart'],
      isDiscounted: false,
      isCarryOver: false,
      powerTested: true,
    };

    // C = 90 (0.2*90=18), A = (80+100+90+90)/4 = 90 (0.5*90=45), K = 75 (0.3*75=22.5), P = 12
    // Q = 18 + 45 + 22.5 - 12 = 73.5 -> FUNCTIONAL
    const res = calculateRepairPayout(mixedOrder, 0.5);
    expect(res.qualityScore).toBe(73.5);
    expect(res.resultTier).toBe('FUNCTIONAL');
  });

  it('computes Day 7, Day 14, Endless rent, landlord loan +20%, and advance help candidate', () => {
    expect(calculateRentDue(6, 0, false)).toBe(0);
    expect(calculateRentDue(7, 0, false)).toBe(1200000);
    expect(calculateRentDue(14, 0, false)).toBe(2600000);

    // Pinjaman kekurangan Rp200.000 dengan bunga 20% = utang Rp240.000 terbawa ke Hari 14
    const loanDebt = calculateLandlordLoanDebt(200000);
    expect(loanDebt).toBe(240000);
    expect(calculateRentDue(14, loanDebt, false)).toBe(2840000);

    // Endless Mode minggu berikutnya naik 10% per minggu
    expect(calculateRentDue(21, 0, true)).toBe(Math.round(2600000 * 1.1));
    expect(calculateRentDue(28, 0, true)).toBe(Math.round(2600000 * 1.21));

    const state = createInitialGameState();
    expect(findAdvanceHelpCandidate(state.customers, false)).toBeNull();
    state.customers.char_sari.affinity = 8;
    expect(findAdvanceHelpCandidate(state.customers, false)?.id).toBe('char_sari');
    expect(findAdvanceHelpCandidate(state.customers, true)).toBeNull();
  });

  it('applies +20% thunderstorm pay bonus only to Tier 2 and Tier 3 orders', () => {
    const t2Normal = createOrderFromDevice({
      orderId: 'o_t2_n',
      customerId: 'cust_1',
      customerName: 'A',
      deviceId: TIER_2_DEVICE_IDS[0],
      dueDay: 4,
      isStormPayBonus: false,
    });
    const t2Storm = { ...t2Normal, orderId: 'o_t2_s', isStormPayBonus: true };
    t2Normal.dustLevel = 0;
    t2Storm.dustLevel = 0;
    for (const m of t2Normal.modules) {
      m.isCompleted = true;
      m.accuracyScore = 85;
    }
    for (const m of t2Storm.modules) {
      m.isCompleted = true;
      m.accuracyScore = 85;
    }

    const normalPay = calculateRepairPayout(t2Normal, 0.5);
    const stormPay = calculateRepairPayout(t2Storm, 0.5);
    expect(t2Storm.tier).toBe(2);
    expect(stormPay.collectedServicePay).toBe(
      Math.round(t2Storm.basePay * 1.2)
    );
    expect(stormPay.collectedServicePay).toBeGreaterThan(normalPay.collectedServicePay);

    const t3Storm = createOrderFromDevice({
      orderId: 'o_t3_s',
      customerId: 'cust_1',
      customerName: 'A',
      deviceId: TIER_3_DEVICE_IDS[0],
      dueDay: 4,
      isStormPayBonus: true,
    });
    t3Storm.dustLevel = 0;
    for (const m of t3Storm.modules) {
      m.isCompleted = true;
      m.accuracyScore = 85;
    }
    const t3Pay = calculateRepairPayout(t3Storm, 0.5);
    expect(t3Storm.tier).toBe(3);
    expect(t3Pay.collectedServicePay).toBe(Math.round(t3Storm.basePay * 1.2));

    const t1Storm = createOrderFromDevice({
      orderId: 'o_t1_s',
      customerId: 'cust_1',
      customerName: 'A',
      deviceId: 'senter_jadul',
      dueDay: 4,
      isStormPayBonus: true,
    });
    t1Storm.dustLevel = 0;
    for (const m of t1Storm.modules) {
      m.isCompleted = true;
      m.accuracyScore = 85;
    }
    const t1Pay = calculateRepairPayout(t1Storm, 0.5);
    expect(t1Pay.collectedServicePay).toBe(t1Storm.basePay);
  });

  it('14-day economy with weather storms & Malam Minggu clears Day 7 (1.2M) and Day 14 (2.6M) rent', () => {
    const state = createInitialGameState(4242);
    let money = ECONOMY_BALANCE.startingMoney;
    const weatherByDay = { ...state.weatherByDay };
    let paidDay7 = false;

    for (let day = 1; day <= 14; day += 1) {
      const weather = getWeatherForDay(day, state.seed, false, weatherByDay);
      weatherByDay[day] = weather;
      state.day = day;
      state.weather = weather;
      state.weatherByDay = weatherByDay;

      const arrivals = generateDailyArrivals(day, state.seed, [], { state });
      for (let i = 0; i < arrivals.length; i += 1) {
        const arr = arrivals[i];
        const order = createOrderFromDevice({
          orderId: `sim_d${day}_${i}`,
          customerId: arr.customerId,
          customerName: arr.customerId,
          deviceId: arr.deviceId,
          dueDay: day,
          isStormPayBonus: weather === 'THUNDERSTORM',
          storyEventId: arr.storyEventId,
        });
        order.dustLevel = 5;
        order.partsUsed = [...order.estimatedParts];
        for (const m of order.modules) {
          m.isCompleted = true;
          m.accuracyScore = 86;
          m.partQuality = 100;
        }
        const payout = calculateRepairPayout(order, 0.5);
        // Kurangi biaya estimasi pembelian stok ekuivalen komponen
        money += payout.netDelta - payout.usedPartsValue;
      }

      money -= calculateDailyElectricity([], false);

      if (day === 7) {
        expect(money).toBeGreaterThanOrEqual(ECONOMY_BALANCE.rentDay7);
        money -= ECONOMY_BALANCE.rentDay7;
        paidDay7 = true;
      }
      if (day === 14) {
        expect(money).toBeGreaterThanOrEqual(ECONOMY_BALANCE.rentDay14);
      }
    }

    expect(paidDay7).toBe(true);
  });
});
