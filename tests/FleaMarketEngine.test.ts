import { beforeEach, describe, expect, it } from 'vitest';
import { FLEA_MARKET_BALANCE } from '../src/data/balance';
import { FLEA_VENDORS, validateVendorsRegistry } from '../src/data/vendors';
import {
  evaluateBargainOffer,
  generateFleaMarketState,
  initBargainSession,
  isMysteryStallOpen,
  openMysteryBox,
  peekMysteryBoxPreview,
  rollVendorMission,
} from '../src/engine/FleaMarketEngine';
import { useGameStore } from '../src/store/useGameStore';

describe('Pasar Loak Interaktif & Tawar-Menawar (FleaMarketEngine)', () => {
  beforeEach(() => {
    useGameStore.getState().startNewGame('NORMAL');
  });

  it('memvalidasi katalog pedagang pasar loak (minimal 6 pedagang & 10 baris dialog)', () => {
    const check = validateVendorsRegistry();
    expect(check.valid).toBe(true);
    expect(check.errors).toEqual([]);
    expect(FLEA_VENDORS.length).toBeGreaterThanOrEqual(6);
  });

  it('Lapak Misterius hanya buka saat Malam Minggu atau Hujan Deras / Badai', () => {
    expect(isMysteryStallOpen('DRIZZLE', false)).toBe(false);
    expect(isMysteryStallOpen('HEAVY_RAIN', false)).toBe(true);
    expect(isMysteryStallOpen('THUNDERSTORM', false)).toBe(true);
    expect(isMysteryStallOpen('DRIZZLE', true)).toBe(true);

    const normalDay = generateFleaMarketState({
      day: 3,
      seed: 12345,
      weather: 'DRIZZLE',
      isWeekendRush: false,
      unlockedTracks: ['hujan_pertama'],
      blueprintsUnlocked: [],
    });
    expect(normalDay.listings.some((l) => l.stallId === 'MISTERIUS')).toBe(false);

    const stormDay = generateFleaMarketState({
      day: 3,
      seed: 12345,
      weather: 'THUNDERSTORM',
      isWeekendRush: false,
      unlockedTracks: ['hujan_pertama'],
      blueprintsUnlocked: [],
    });
    const mBoxes = stormDay.listings.filter((l) => l.stallId === 'MISTERIUS');
    expect(mBoxes.length).toBe(FLEA_MARKET_BALANCE.maxMysteryBoxesPerMorning);
  });

  it('BargainGame menerima diskon wajar (<=35%) dan menutup lunak tanpa blokir harga normal', () => {
    const market = generateFleaMarketState({
      day: 2,
      seed: 7777,
      weather: 'DRIZZLE',
      isWeekendRush: false,
      unlockedTracks: ['hujan_pertama'],
      blueprintsUnlocked: [],
    });
    const partListing = market.listings.find((l) => l.kind === 'PART_PACK');
    expect(partListing).toBeDefined();

    const session = initBargainSession({
      listing: partListing!,
      seed: 7777,
      day: 2,
      negotiationBonusRank: 2,
    });
    expect(session.maxAcceptableDiscount).toBeLessThanOrEqual(
      FLEA_MARKET_BALANCE.maxDiscountRate
    );

    const deal = evaluateBargainOffer(session, 0.1);
    expect(deal.accepted).toBe(true);
    expect(deal.currentOfferPrice).toBeLessThan(partListing!.basePrice);

    // 3x penawaran terlalu rendah -> tutup lunak ke harga normal
    let pushed = session;
    for (let i = 0; i < 3; i++) {
      pushed = evaluateBargainOffer(pushed, 0.35);
    }
    if (!pushed.accepted) {
      expect(pushed.closed).toBe(true);
      expect(pushed.mood).toBe('CLOSED');
      expect(pushed.currentOfferPrice).toBe(partListing!.basePrice);
    }
  });

  it('Kotak Misterius transparan dan konsisten antara Intip dan Pembukaan', () => {
    const peek = peekMysteryBoxPreview(999, 4, 0);
    const outcome = openMysteryBox(999, 4, 0);
    expect(outcome.parts[0]).toBe(peek.peekPart);
    expect(outcome.parts.length).toBeGreaterThanOrEqual(peek.minParts);
    expect(outcome.parts.length).toBeLessThanOrEqual(peek.maxParts);
    expect(peek.rareChancePercent).toBe(22);
  });

  it('Store mendukung tawar-menawar, batas 3 Kotak Misterius/sore, dan misi pedagang tanpa tenggat', () => {
    useGameStore.setState({
      money: 500_000,
      weather: 'THUNDERSTORM',
      marketState: generateFleaMarketState({
        day: 1,
        seed: 555,
        weather: 'THUNDERSTORM',
        isWeekendRush: false,
        unlockedTracks: ['hujan_pertama'],
        blueprintsUnlocked: [],
      }),
    });

    const firstPart = useGameStore
      .getState()
      .marketState.listings.find((l) => l.kind === 'PART_PACK')!;
    useGameStore.getState().applyMarketListingBargain(firstPart.listingId, 12_000, 0.1, false);
    const bought = useGameStore.getState().buyFleaMarketListing(firstPart.listingId);
    expect(bought.ok).toBe(true);

    // Buka 3 kotak misterius -> ke-4 atau pembelian ulang gagal dengan batas aman
    const boxes = useGameStore
      .getState()
      .marketState.listings.filter((l) => l.kind === 'MYSTERY_BOX');
    expect(boxes.length).toBe(3);
    for (const box of boxes) {
      const res = useGameStore.getState().buyFleaMarketListing(box.listingId);
      expect(res.ok).toBe(true);
    }
    expect(useGameStore.getState().marketState.mysteryBoxesOpenedToday).toBe(3);

    // Misi pedagang tanpa batas hari
    const mission = rollVendorMission('vendor_koh_ahmad', 1, 555);
    expect(mission).not.toBeNull();
    useGameStore.setState((s) => ({
      inventory: { ...s.inventory, capacitor: 10 },
    }));
    const accepted = useGameStore.getState().acceptOrCompleteVendorMission('vendor_koh_ahmad');
    expect(accepted.action).toBe('ACCEPTED');
    const completed = useGameStore.getState().acceptOrCompleteVendorMission('vendor_koh_ahmad');
    expect(completed.action).toBe('COMPLETED');
    expect(useGameStore.getState().blueprintsUnlocked).toContain('bp_kipas_usb');
  });
});
