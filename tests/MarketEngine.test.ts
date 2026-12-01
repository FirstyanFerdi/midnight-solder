import { describe, expect, it } from 'vitest';
import { JUNK_BIN_BALANCE, MARKET_BALANCE } from '../src/data/balance';
import {
  disassembleJunkItem,
  generateDailyJunkBin,
  generateDailyMarketPrices,
} from '../src/engine/MarketEngine';

describe('MarketEngine', () => {
  it('generates deterministic market price shifts within ±20% and explanatory rumor', () => {
    const day1 = generateDailyMarketPrices(1, 20261201);
    const day2A = generateDailyMarketPrices(2, 20261201);
    const day2B = generateDailyMarketPrices(2, 20261201);
    const day4 = generateDailyMarketPrices(4, 20261201);

    expect(day2A).toEqual(day2B);
    expect(day2A.multipliers).not.toEqual(day1.multipliers);
    expect(day4.multipliers).not.toEqual(day2A.multipliers);
    expect(day2A.rumor.length).toBeGreaterThan(10);

    for (const val of Object.values(day2A.multipliers)) {
      expect(val).toBeGreaterThanOrEqual(MARKET_BALANCE.minMultiplier);
      expect(val).toBeLessThanOrEqual(MARKET_BALANCE.maxMultiplier);
    }
  });

  it('spawns 2-3 junk items between Rp15.000 and Rp40.000 and yields 2-4 parts on disassemble', () => {
    const items = generateDailyJunkBin(3, 555);
    expect(items.length).toBeGreaterThanOrEqual(JUNK_BIN_BALANCE.minItems);
    expect(items.length).toBeLessThanOrEqual(JUNK_BIN_BALANCE.maxItems);

    for (const item of items) {
      expect(item.price).toBeGreaterThanOrEqual(JUNK_BIN_BALANCE.minPrice);
      expect(item.price).toBeLessThanOrEqual(JUNK_BIN_BALANCE.maxPrice);

      const res = disassembleJunkItem(item, 555, 1);
      expect(res.parts.length).toBeGreaterThanOrEqual(JUNK_BIN_BALANCE.minYield);
      expect(res.parts.length).toBeLessThanOrEqual(JUNK_BIN_BALANCE.maxYield);
    }
  });
});
