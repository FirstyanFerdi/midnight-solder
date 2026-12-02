import { JUNK_BIN_BALANCE, MARKET_BALANCE } from '../data/balance';
import { COMPONENT_CATALOG } from '../data/components';
import { ComponentKey, JunkItem } from '../types/game';
import { clamp } from '../utils/math';
import { createSeededRng, pickRandom, randomInt } from '../utils/rng';

const MARKET_TRADABLE_KEYS: ComponentKey[] = [
  'solderTin',
  'resistor',
  'capacitor',
  'copperWire',
  'icChip',
  'batteryBelt',
];

const UP_RUMORS = [
  (name: string, pct: number) =>
    `Pasar loak lagi sepi, harga ${name} naik ${pct}% gara-gara stok menipis.`,
  (name: string, pct: number) =>
    `Kabar dari distributor: truk ${name} kejebak banjir, harga naik ${pct}%.`,
  (name: string, pct: number) =>
    `Banyak tugas kuliah teknik minggu ini; ${name} diborong sampai naik ${pct}%.`,
];

const DOWN_RUMORS = [
  (name: string, pct: number) =>
    `Gudang seberang cuci gudang! Harga ${name} turun ${pct}% buat dua hari.`,
  (name: string, pct: number) =>
    `Pasokan ${name} lagi melimpah ruah, supplier kasih potongan ${pct}%.`,
  (name: string, pct: number) =>
    `Salah kirim peti di pelabuhan bikin harga ${name} melorot ${pct}%.`,
];

const JUNK_TEMPLATES: Omit<JunkItem, 'id' | 'price'>[] = [
  {
    name: 'Setrika Uap Bunyi Klakson',
    description: 'Berat, berdebu, tapi elemen dan sekeringnya kelihatan masih manis.',
    tier: 1,
  },
  {
    name: 'Walkman Korban Banjir',
    description: 'Masih ada kaset nyangkut di dalam; papan audio layak dikanibal.',
    tier: 2,
  },
  {
    name: 'Kalkulator Kantor Nyasar',
    description: 'Tombol angka 7 hilang, tapi kabel jumper dan baterai koinnya utuh.',
    tier: 1,
  },
  {
    name: 'Modem Dial-Up Pensiun',
    description: 'Penuh kapasitor sehat dan jalur tembaga tebal dari era warnet.',
    tier: 2,
  },
  {
    name: 'Radio Mobil Tahun 92',
    description: 'Beratnya minta ampun, punya komponen langka bila beruntung.',
    tier: 3,
  },
  {
    name: 'Remote TV Universal Misterius',
    description: 'Entah milik TV siapa, isinya resistor dan baterai cadangan.',
    tier: 1,
  },
];

const SALVAGE_POOL: ComponentKey[] = [
  'scrapPart',
  'scrapPart',
  'resistor',
  'capacitor',
  'copperWire',
  'batteryBelt',
];

export interface MarketForecast {
  multipliers: Record<string, number>;
  rumor: string;
}

/**
 * Fluktuasi harga komponen ±20% setiap 2 hari secara deterministik dari seed + hari.
 */
export function generateDailyMarketPrices(
  day: number,
  seed: number
): MarketForecast {
  const period = Math.floor(Math.max(0, day - 1) / MARKET_BALANCE.fluctuationIntervalDays);
  if (period === 0 && day === 1) {
    const baseline: Record<string, number> = {};
    for (const key of MARKET_TRADABLE_KEYS) {
      baseline[key] = 1;
    }
    return {
      multipliers: baseline,
      rumor: 'Hari pertama buka: harga komponen di supplier masih stabil normal.',
    };
  }

  // Untuk hari ke-2 dan seterusnya, per periode 2 hari gunakan seed deterministik
  const effectivePeriod = day === 2 ? 1 : period + 1;
  const rng = createSeededRng(seed + effectivePeriod * 1009);
  const multipliers: Record<string, number> = {};

  let highlightKey: ComponentKey = MARKET_TRADABLE_KEYS[0];
  let maxDeviation = -1;

  for (const key of MARKET_TRADABLE_KEYS) {
    const shift = (rng() * 0.4) - 0.2; // -0.20 .. +0.20
    const mult = clamp(
      Math.round((1 + shift) * 100) / 100,
      MARKET_BALANCE.minMultiplier,
      MARKET_BALANCE.maxMultiplier
    );
    multipliers[key] = mult;

    const dev = Math.abs(mult - 1);
    if (dev > maxDeviation) {
      maxDeviation = dev;
      highlightKey = key;
    }
  }

  const highlightMult = multipliers[highlightKey] ?? 1;
  const pct = Math.max(1, Math.round(Math.abs(highlightMult - 1) * 100));
  const compName = COMPONENT_CATALOG[highlightKey].shortName;
  const rumor =
    highlightMult >= 1
      ? pickRandom(rng, UP_RUMORS)(compName, pct)
      : pickRandom(rng, DOWN_RUMORS)(compName, pct);

  return { multipliers, rumor };
}

export function generateDailyJunkBin(
  day: number,
  seed: number,
  extraItemsCount = 0
): JunkItem[] {
  const rng = createSeededRng(seed + day * 4093 + 55);
  const count =
    randomInt(
      rng,
      JUNK_BIN_BALANCE.minItems,
      JUNK_BIN_BALANCE.maxItems
    ) + Math.max(0, extraItemsCount);

  const pool = [...JUNK_TEMPLATES];
  const items: JunkItem[] = [];

  for (let i = 0; i < count; i++) {
    const idx = Math.floor(rng() * pool.length);
    const tpl = pool.splice(idx, 1)[0] ?? JUNK_TEMPLATES[i % JUNK_TEMPLATES.length];
    const rawPrice = randomInt(
      rng,
      Math.floor(JUNK_BIN_BALANCE.minPrice / 1000),
      Math.floor(JUNK_BIN_BALANCE.maxPrice / 1000)
    );
    items.push({
      id: `junk_d${day}_${i}_${Math.floor(rng() * 9999)}`,
      name: tpl.name,
      description: tpl.description,
      tier: tpl.tier,
      price: rawPrice * 1000,
    });
  }

  return items;
}

export function disassembleJunkItem(
  item: JunkItem,
  seed: number,
  salt: number
): {
  parts: ComponentKey[];
  rareFound: boolean;
} {
  const itemHash = item.id.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const rng = createSeededRng(seed + itemHash + salt * 61);
  const yieldCount = randomInt(
    rng,
    JUNK_BIN_BALANCE.minYield,
    JUNK_BIN_BALANCE.maxYield
  );

  const parts: ComponentKey[] = [];
  for (let i = 0; i < yieldCount; i++) {
    parts.push(pickRandom(rng, SALVAGE_POOL));
  }

  const rareBonus = item.tier === 3 ? 0.15 : 0;
  const rareFound = rng() < JUNK_BIN_BALANCE.rarePartChance + rareBonus;

  return { parts, rareFound };
}
