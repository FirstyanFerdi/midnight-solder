import { describe, expect, it } from 'vitest';
import {
  calculateDailyElectricity,
  calculateDailyNetProfit,
  calculateQualityScore,
  calculateRepairPayout,
  classifyQualityTier,
} from '../src/engine/EconomyEngine';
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

  it('computes daily electricity and net profit', () => {
    expect(calculateDailyElectricity()).toBe(20000);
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
});
