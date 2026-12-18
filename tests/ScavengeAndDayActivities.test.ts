import { describe, expect, it } from 'vitest';
import { DAY_PHASE_BALANCE } from '../src/data/balance';
import { STORY_FLAGS } from '../src/data/storyFlags';
import { generateDailyArrivals } from '../src/engine/DayScheduler';
import {
  attemptMagnetPull,
  computeScavengeAccuracy,
  evaluateProbeTemperature,
  generateScavengeInstance,
} from '../src/engine/games/ScavengeEngine';
import { MYSTERY_CASES_CATALOG } from '../src/data/cases';
import { useGameStore } from '../src/store/useGameStore';
import { RepairOrder } from '../src/types/game';
import { createSeededRng } from '../src/utils/rng';

describe('Modul ke-19 SCAVENGE & 8 Aktivitas Fase Siang (M5)', () => {
  it('ScavengeEngine 100% dapat diselesaikan di 200 seed × 3 difficulty & akurasi deterministik', () => {
    const variants = ['TUMPUKAN_KARDUS', 'GOT_KERING', 'LACI_KIOS'] as const;
    for (const diff of [1, 2, 3] as const) {
      for (let s = 1; s <= 200; s += 1) {
        const variant = variants[s % variants.length];
        const seed = s * 97 + diff * 31;
        const inst1 = generateScavengeInstance(
          { type: 'SCAVENGE', difficulty: diff, seed, variant },
          createSeededRng(seed)
        );
        const inst2 = generateScavengeInstance(
          { type: 'SCAVENGE', difficulty: diff, seed, variant },
          createSeededRng(seed)
        );
        expect(inst1).toEqual(inst2);
        expect(inst1.targets.length).toBe(diff === 1 ? 3 : diff === 2 ? 4 : 5);

        // Semua target harus terpisah rapi dan bisa ditarik tepat di pusat
        const found = new Set<string>();
        const precs: number[] = [];
        for (const t of inst1.targets) {
          const probe = evaluateProbeTemperature(t.x, t.y, [t], inst1.magnetRadius);
          expect(probe.tempTier).toBe('PAS');
          const pull = attemptMagnetPull(t.x, t.y, inst1.targets, found, inst1.magnetRadius);
          expect(pull.hitTarget?.id).toBe(t.id);
          expect(pull.precision).toBeGreaterThanOrEqual(95);
          found.add(t.id);
          precs.push(pull.precision);
        }

        const acc = computeScavengeAccuracy({
          foundCount: found.size,
          targetCount: inst1.targets.length,
          precisions: precs,
          misses: 0,
          usedAssist: false,
        });
        expect(acc).toBe(100);
      }
    }
  });

  it('semua 8 aktivitas siang menghormati batas slot, kas harian, dan antar Titip meringankan antrean malam', () => {
    const store = useGameStore.getState();
    store.startNewGame('NORMAL');
    store.proceedToNextDay();
    expect(useGameStore.getState().phase).toBe('DAY_PHASE');

    useGameStore.setState((s) => ({
      money: 200_000,
      dayPhase: {
        ...s.dayPhase,
        slotsMax: 6,
      },
      activeOrders: [
        {
          orderId: 'carry_ready_1',
          customerId: 'gen_1',
          customerName: 'Mas Budi',
          deviceId: 'radio_kecil',
          deviceName: 'Radio Saku',
          tier: 1,
          basePay: 45_000,
          dueDay: 2,
          screwsTotal: 2,
          screwsRemoved: 2,
          dustLevel: 0,
          overheatCount: 0,
          modules: [],
          status: 'READY',
          symptomText: 'Senyap',
          estimatedParts: ['resistor'],
          partsUsed: ['resistor'],
          isDiscounted: false,
          isCarryOver: true,
          powerTested: true,
          finalQuality: 92,
        } satisfies RepairOrder,
      ],
    }));

    // 1. SCAVENGE
    const scv = useGameStore.getState().completeDayScavengeActivity('pos_ronda', 94, 'TUMPUKAN_KARDUS');
    expect(scv).not.toBeNull();
    expect(scv!.parts.length).toBe(3);

    // 2. DELIVER_ORDER
    const deliv = useGameStore.getState().deliverOrderDuringDay('kedai_sari', 'carry_ready_1');
    expect(deliv).not.toBeNull();
    expect(useGameStore.getState().storyFlags[STORY_FLAGS.DAY_FIRST_DELIVERY]).toBe(true);
    expect(useGameStore.getState().activeOrders).toHaveLength(0);
    expect(useGameStore.getState().dayPhase.preVisitedCustomerIdsTonight).toContain('gen_1');

    const arrivalsTonight = generateDailyArrivals(
      useGameStore.getState().day,
      useGameStore.getState().seed,
      [],
      { state: useGameStore.getState() }
    );
    expect(
      arrivalsTonight.some((a) => !a.isStoryCustomer && a.customerId === 'gen_1')
    ).toBe(false);

    // 3. HELP_NEIGHBOR
    const help = useGameStore.getState().completeDayNeighborHelp('kios_fotokopi', 90);
    expect(help).not.toBeNull();
    expect(help!.earnedMoney).toBeLessThanOrEqual(DAY_PHASE_BALANCE.neighborHelpPay);

    // 4. HANGOUT
    const hang = useGameStore.getState().performDayHangout('rumah_hendra');
    expect(hang).not.toBeNull();
    expect(hang!.rumor.length).toBeGreaterThan(5);

    // 5. LOCAL_SHOP
    const offers = Object.entries(useGameStore.getState().dayPhase.localStockOffers);
    const firstKey = offers.find(([, q]) => (q ?? 0) > 0)?.[0] as keyof typeof useGameStore.getState.prototype;
    expect(firstKey).toBeDefined();
    expect(
      useGameStore.getState().buyLocalDayComponent('warung_rokok', firstKey as never)
    ).toBe(true);

    // 6. PHOTO_SPOT
    const ph = useGameStore.getState().captureDayPhotoSpot('menara_raka');
    expect(ph.ok).toBe(true);

    // Verifikasi slot 6/6 terpakai penuh lalu aktivitas tambahan terblokir tanpa batas eksploit
    expect(useGameStore.getState().dayPhase.slotsUsed).toBe(6);
    expect(
      useGameStore.getState().performDayHangout('kedai_sari')
    ).toBeNull();

    // 7. CASE_CLUE & 8. CHALLENGE_JAROT pada hari baru dengan slot segar
    useGameStore.getState().proceedToNextDay();
    const caseSpec = MYSTERY_CASES_CATALOG[0];
    useGameStore.getState().acceptMysteryCaseOffer(caseSpec.id);
    const clueRes = useGameStore.getState().searchCaseClueDuringDay('pos_ronda', caseSpec.id);
    expect(clueRes.ok).toBe(true);
    expect(useGameStore.getState().markJarotDayChallengeUsed('bengkel_jarot')).toBe(true);
    expect(useGameStore.getState().dayPhase.slotsUsed).toBe(2);
  });
});
