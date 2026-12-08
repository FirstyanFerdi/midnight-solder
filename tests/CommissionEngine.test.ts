import { describe, expect, it } from 'vitest';
import { ECONOMY_BALANCE } from '../src/data/balance';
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
