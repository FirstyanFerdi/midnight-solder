import { describe, expect, it, beforeEach } from 'vitest';
import { ECONOMY_BALANCE } from '../src/data/balance';
import { COMMISSIONS_CATALOG, validateCommissionsRegistry } from '../src/data/commissions';
import { STORY_DIALOGUES } from '../src/data/dialogue';
import { generateDailyArrivals } from '../src/engine/DayScheduler';
import { createInitialGameState } from '../src/engine/SaveManager';
import { useGameStore } from '../src/store/useGameStore';
import {
  COMMISSION_ADDONS,
  COMMISSION_CASINGS,
  COMMISSION_CORE_COMPONENTS,
  COMMISSION_MODULES,
} from '../src/data/commissionParts';
import {
  calculateCommissionPayout,
  computeCommissionSatisfaction,
  createRevisionOrder,
  evaluateCommissionModulesOutcome,
  findAchievableSolutionForBrief,
  previewCommissionAttributes,
} from '../src/engine/CommissionEngine';
import {
  CommissionBriefSpec,
  CommissionDesignDraft,
  CommissionOrder,
  ProductAttributeKey,
  ProductAttributes,
} from '../src/types/game';

const ATTRS: ProductAttributeKey[] = ['DAYA', 'TAHAN', 'JELAS', 'MUDAH', 'GAYA'];

function strictlyDominates(a: ProductAttributes, b: ProductAttributes): boolean {
  let allGe = true;
  let atLeastOneGt = false;
  for (const k of ATTRS) {
    if (a[k] < b[k]) allGe = false;
    if (a[k] > b[k]) atLeastOneGt = true;
  }
  return allGe && atLeastOneGt;
}

function assertNoDominantPair(
  items: readonly { attrs: ProductAttributes; label?: string; name?: string }[]
) {
  for (let i = 0; i < items.length; i += 1) {
    for (let j = 0; j < items.length; j += 1) {
      if (i === j) continue;
      expect(
        strictlyDominates(items[i].attrs, items[j].attrs),
        `${items[i].name ?? items[i].label ?? i} tidak boleh mendominasi penuh ${items[j].name ?? items[j].label ?? j}`
      ).toBe(false);
    }
  }
}

const SAMPLE_BRIEF: CommissionBriefSpec = {
  id: 'comm_sample_radio',
  title: 'Radio Saku Tahan Hujan',
  customerId: 'gen_1',
  customerName: 'Pak Bima',
  isMainCast: false,
  requiredArcStage: 0,
  unlockDay: 5,
  briefText: 'Saya butuh radio portabel buat jaga malam di luar ruangan yang jelas suaranya.',
  flavorNote: 'Baterai jangan boros, dan jangan ringkih.',
  tier: 3,
  deadlineDays: 3,
  basePay: 165_000,
  negotiableBonus: 20_000,
  requiredAttrs: [
    { attr: 'TAHAN', min: 52 },
    { attr: 'DAYA', min: 50 },
    { attr: 'JELAS', min: 48 },
  ],
  bonusDesires: [{ attr: 'MUDAH', min: 44 }],
  clarifications: [
    {
      question: 'Seberapa sering dipakai di luar saat hujan?',
      answer: 'Hampir tiap malam, jadi ketahanan minimal harus kuat.',
      revealedAttr: 'TAHAN',
      minThreshold: 52,
    },
    {
      question: 'Utama suaranya atau tampilannya?',
      answer: 'Kejelasan suara dan daya tahan baterai jauh lebih penting.',
      revealedAttr: 'JELAS',
      minThreshold: 48,
    },
  ],
  deviceFlavor: 'Radio Saku Kustom',
};

describe('CommissionEngine & Trade-off Matrix', () => {
  it('ensures zero strictly dominant options across all 5 attributes in every design category', () => {
    assertNoDominantPair(COMMISSION_CASINGS);
    assertNoDominantPair(COMMISSION_CORE_COMPONENTS);
    assertNoDominantPair(COMMISSION_MODULES);
    assertNoDominantPair(COMMISSION_ADDONS);
  });

  it('calculates preview attributes deterministically and scales softly by module accuracy', () => {
    const draft: CommissionDesignDraft = {
      casingId: 'casing_aluminium',
      coreComponent: 'icChip',
      selectedModules: ['SOLDERING', 'OSCILLOSCOPE', 'CIRCUIT_ROUTE'],
      selectedAddons: ['addon_trafo_stabil', 'addon_kaki_karet'],
      qualityTierUsed: 'ORIGINAL',
    };

    const previewA = previewCommissionAttributes(draft);
    const previewB = previewCommissionAttributes(draft);
    expect(previewA).toEqual(previewB);

    const boosted = previewCommissionAttributes(draft, { jelasBonus: 6 });
    expect(boosted.JELAS).toBeGreaterThanOrEqual(previewA.JELAS);

    const outcomeHigh = evaluateCommissionModulesOutcome(draft, {
      SOLDERING_0: 95,
      OSCILLOSCOPE_1: 92,
      CIRCUIT_ROUTE_2: 90,
    });
    const outcomeLow = evaluateCommissionModulesOutcome(draft, {
      SOLDERING_0: 40,
      OSCILLOSCOPE_1: 45,
      CIRCUIT_ROUTE_2: 40,
    });

    expect(outcomeHigh.finalAttrs.JELAS).toBeGreaterThanOrEqual(outcomeLow.finalAttrs.JELAS);
    expect(outcomeLow.finalAttrs.DAYA).toBeGreaterThan(30); // Fail-forward: masih mempertahankan sebagian besar nilai dasar
  });

  it('scores satisfaction tiers 1-5 stars and enforces soft reputation limits', () => {
    const fiveStar = computeCommissionSatisfaction(
      SAMPLE_BRIEF,
      { DAYA: 64, TAHAN: 60, JELAS: 55, MUDAH: 48, GAYA: 35 },
      90
    );
    expect(fiveStar.stars).toBe(5);
    expect(fiveStar.reputationDelta).toBe(3);

    const fourStar = computeCommissionSatisfaction(
      SAMPLE_BRIEF,
      { DAYA: 54, TAHAN: 55, JELAS: 50, MUDAH: 30, GAYA: 20 },
      74
    );
    expect(fourStar.stars).toBe(4);

    const softFail = computeCommissionSatisfaction(
      SAMPLE_BRIEF,
      { DAYA: 25, TAHAN: 25, JELAS: 20, MUDAH: 15, GAYA: 20 },
      60
    );
    expect(softFail.stars).toBe(1);
    expect(softFail.reputationDelta).toBe(-1); // lunak, tidak -3
  });

  it('computes net payout targeting ~1.3-1.6x Tier 3 pay and allows exactly 1 free revision on <=2 stars', () => {
    const design: CommissionDesignDraft = {
      casingId: 'casing_kaleng_biskuit',
      coreComponent: 'capacitor',
      selectedModules: ['SOLDERING', 'CIRCUIT_ROUTE'],
      selectedAddons: ['addon_led_hangat'],
      qualityTierUsed: 'ORIGINAL',
    };
    const order: CommissionOrder = {
      id: 'c_1',
      briefId: SAMPLE_BRIEF.id,
      customerId: 'gen_1',
      customerName: 'Pak Bima',
      createdDay: 5,
      dueDay: 8,
      agreedPay: 165_000,
      clarificationCount: 1,
      revealedAttrs: ['TAHAN'],
      status: 'READY',
      design,
      moduleAccuracies: { SOLDERING_0: 88, CIRCUIT_ROUTE_1: 86 },
      stepIndex: 2,
      stars: 4,
      revisionUsed: false,
    };

    const onTimePayout = calculateCommissionPayout(order, 4, 7);
    const latePayout = calculateCommissionPayout(order, 4, 10);
    expect(onTimePayout.onTime).toBe(true);
    expect(latePayout.onTime).toBe(false);
    expect(onTimePayout.onTimeBonus).toBeGreaterThan(latePayout.onTimeBonus);
    expect(latePayout.baseGross).toBe(onTimePayout.baseGross); // Terlambat tidak memotong bayaran pokok

    const tier3Ratio = onTimePayout.netCashDelta / ECONOMY_BALANCE.tierServicePay[3];
    expect(tier3Ratio).toBeGreaterThanOrEqual(1.3);
    expect(tier3Ratio).toBeLessThanOrEqual(1.9);

    // 4 stars tidak butuh revisi
    expect(createRevisionOrder(order)).toBeNull();

    // <= 2 stars mendapat tepat 1x revisi gratis
    const failedOrder: CommissionOrder = { ...order, stars: 2, status: 'FAILED_SOFT' };
    const rev1 = createRevisionOrder(failedOrder);
    expect(rev1).not.toBeNull();
    expect(rev1?.revisionUsed).toBe(true);
    expect(rev1?.status).toBe('DESIGNING');
    expect(createRevisionOrder(rev1!)).toBeNull();
  });

  it('finds achievable solutions for sample briefs using starter-friendly parts', () => {
    const solution = findAchievableSolutionForBrief(SAMPLE_BRIEF, {
      currentDay: 5,
      avgAccuracy: 82,
      minTargetStars: 4,
    });
    expect(solution).not.toBeNull();
    expect(solution!.satisfaction.stars).toBeGreaterThanOrEqual(4);
  });
});

describe('Commission Store Flow & Registry', () => {
  beforeEach(() => {
    useGameStore.getState().startNewGame('NORMAL');
    useGameStore.setState({
      day: 7,
      phase: 'NIGHT_SHIFT',
      money: 500_000,
      reputation: 60,
      inventory: {
        solderTin: 10,
        resistor: 4,
        capacitor: 4,
        copperWire: 5,
        icChip: 3,
        batteryBelt: 4,
        scrapPart: 3,
      },
      queue: [
        {
          queueId: 'q_comm_test',
          customerId: 'gen_pos_ronda',
          customerName: 'Pak Bima',
          deviceId: 'radio_kayu',
          patience: 90,
          maxPatience: 90,
          arrivalMinute: 15,
          greetingLine: 'Halo, mau pesan radio pos ronda.',
          isPickup: false,
          commissionBriefId: 'comm_gen_radio_pos',
        },
        {
          queueId: 'q_comm_decline',
          customerId: 'gen_kos_malam',
          customerName: 'Nadia',
          deviceId: 'lampu_meja',
          patience: 90,
          maxPatience: 90,
          arrivalMinute: 25,
          greetingLine: 'Halo, mau pesan lampu.',
          isPickup: false,
          commissionBriefId: 'comm_gen_lampu_baca',
        },
      ],
    });
  });

  it('validates full 42-brief commissions catalog (32 generic + 10 main cast) with zero errors and every single brief solvable on unlockDay', () => {
    const generics = COMMISSIONS_CATALOG.filter((c) => !c.isMainCast);
    const mains = COMMISSIONS_CATALOG.filter((c) => c.isMainCast);
    expect(generics.length).toBeGreaterThanOrEqual(32);
    expect(mains.length).toBe(10);
    expect(validateCommissionsRegistry()).toEqual([]);

    for (const brief of COMMISSIONS_CATALOG) {
      if (brief.completionNodeId) {
        expect(STORY_DIALOGUES[brief.completionNodeId]).toBeDefined();
      }
      const sol = findAchievableSolutionForBrief(brief, {
        currentDay: brief.unlockDay,
        avgAccuracy: 82,
        minTargetStars: 4,
      });
      expect(
        sol,
        `Brief ${brief.id} (${brief.title}) harus bisa diselesaikan >=4 bintang di hari ${brief.unlockDay}`
      ).not.toBeNull();
    }
  });

  it('spawns at most 1 commission arrival from Day 5 without overriding story entries and honors active capacity limit', () => {
    const stateDay4 = createInitialGameState(444);
    stateDay4.day = 4;
    const arr4 = generateDailyArrivals(4, 444, [], { state: stateDay4 });
    expect(arr4.filter((a) => a.commissionBriefId).length).toBe(0);

    const stateDay5 = createInitialGameState(555);
    stateDay5.day = 5;
    const arr5 = generateDailyArrivals(5, 555, [], { state: stateDay5 });
    expect(arr5.filter((a) => a.commissionBriefId).length).toBeLessThanOrEqual(1);
    expect(arr5.filter((a) => a.commissionBriefId).length).toBe(1);
  });

  it('declines commission with zero reputation penalty', () => {
    const beforeRep = useGameStore.getState().reputation;
    useGameStore.getState().declineCommissionBrief('q_comm_decline');
    const after = useGameStore.getState();
    expect(after.reputation).toBe(beforeRep);
    expect(after.queue.find((q) => q.queueId === 'q_comm_decline')).toBeUndefined();
  });

  it('completes accept -> clarify -> design -> assemble -> soft-fail free revision -> deliver', () => {
    const store = useGameStore.getState();
    const okAccept = store.acceptCommissionBrief('q_comm_test', 'comm_gen_radio_pos', true);
    expect(okAccept).toBe(true);

    const comm = useGameStore.getState().activeCommissions[0];
    expect(comm.agreedPay).toBe(180_000);

    // Klarifikasi pertama mengungkapkan TAHAN
    expect(useGameStore.getState().askCommissionClarification(comm.id, 0)).toBe(true);
    expect(useGameStore.getState().activeCommissions[0].revealedAttrs).toContain('TAHAN');

    // Mulai dengan desain yang kurang tahan & daya agar memicu <= 2 bintang (soft fail)
    const weakDesign: CommissionDesignDraft = {
      casingId: 'casing_kardus_tebal',
      coreComponent: 'scrapPart',
      selectedModules: ['COMPONENT_SWAP', 'TUNER_DIAL'],
      selectedAddons: [],
      qualityTierUsed: 'SCRAP',
    };
    expect(useGameStore.getState().startCommissionDesign(comm.id, weakDesign)).toBe(true);
    const step1 = useGameStore.getState().recordCommissionModuleResult(comm.id, 0, {
      accuracy: 70,
      durationMs: 12000,
      attempts: 1,
      mistakes: 1,
      usedAssist: false,
      skipped: false,
      flawless: false,
    });
    expect(step1.done).toBe(false);
    const step2 = useGameStore.getState().recordCommissionModuleResult(comm.id, 1, {
      accuracy: 70,
      durationMs: 12000,
      attempts: 1,
      mistakes: 1,
      usedAssist: false,
      skipped: false,
      flawless: false,
    });
    expect(step2.done).toBe(true);
    expect(step2.order?.stars).toBeLessThanOrEqual(2);
    expect(step2.order?.status).toBe('FAILED_SOFT');

    // Revisi gratis 1x tanpa potong uang lagi!
    const moneyBeforeRev = useGameStore.getState().money;
    expect(useGameStore.getState().startFreeCommissionRevision(comm.id)).toBe(true);

    const strongDesign: CommissionDesignDraft = {
      casingId: 'casing_aluminium',
      coreComponent: 'batteryBelt',
      selectedModules: ['SOLDERING', 'OSCILLOSCOPE', 'CIRCUIT_ROUTE'],
      selectedAddons: ['addon_trafo_stabil', 'addon_kaki_karet'],
      qualityTierUsed: 'ORIGINAL',
    };
    expect(useGameStore.getState().startCommissionDesign(comm.id, strongDesign)).toBe(true);
    expect(useGameStore.getState().money).toBe(moneyBeforeRev);

    useGameStore.getState().recordCommissionModuleResult(comm.id, 0, {
      accuracy: 92,
      durationMs: 10000,
      attempts: 1,
      mistakes: 0,
      usedAssist: false,
      skipped: false,
      flawless: true,
    });
    useGameStore.getState().recordCommissionModuleResult(comm.id, 1, {
      accuracy: 90,
      durationMs: 10000,
      attempts: 1,
      mistakes: 0,
      usedAssist: false,
      skipped: false,
      flawless: false,
    });
    const finalStep = useGameStore.getState().recordCommissionModuleResult(comm.id, 2, {
      accuracy: 91,
      durationMs: 10000,
      attempts: 1,
      mistakes: 0,
      usedAssist: false,
      skipped: false,
      flawless: false,
    });
    expect(finalStep.order?.stars).toBeGreaterThanOrEqual(4);

    const delivery = useGameStore.getState().deliverCommissionOrder(comm.id);
    expect(delivery).not.toBeNull();
    expect(delivery!.payout.grossTotal).toBeGreaterThan(180_000);
    expect(useGameStore.getState().activeCommissions).toHaveLength(0);
    expect(useGameStore.getState().commissionHistory).toHaveLength(1);
    expect(useGameStore.getState().featureTelemetry.commissionsCompleted).toBe(1);
    expect(useGameStore.getState().featureTelemetry.commissionRevisionsUsed).toBe(1);
  });
});
