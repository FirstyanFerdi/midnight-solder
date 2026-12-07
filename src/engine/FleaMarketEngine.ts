import { FLEA_MARKET_BALANCE } from '../data/balance';
import { COMPONENT_CATALOG } from '../data/components';
import { FLEA_VENDORS, FLEA_VENDORS_BY_ID } from '../data/vendors';
import {
  ComponentKey,
  FleaMarketListing,
  FleaMarketState,
  FleaStallId,
  FleaVendorMood,
  MusicTrackId,
  VendorMission,
  WeatherType,
} from '../types/game';
import { clamp } from '../utils/math';
import { createSeededRng, pickRandom, randomInt } from '../utils/rng';
import { generateDailyJunkBin } from './MarketEngine';

const MYSTERY_PART_POOL: readonly ComponentKey[] = [
  'resistor',
  'capacitor',
  'copperWire',
  'batteryBelt',
  'solderTin',
  'icChip',
];

const PART_PACK_OFFERS: ReadonlyArray<{ key: ComponentKey; qty: number; basePrice: number; label: string }> = [
  { key: 'resistor', qty: 2, basePrice: 14_000, label: '2× Resistor Cabutan Bagus' },
  { key: 'capacitor', qty: 2, basePrice: 24_000, label: '2× Kapasitor Elko Utuh' },
  { key: 'copperWire', qty: 5, basePrice: 9_000, label: 'Gulungan Tembaga Bekas (5 petak)' },
  { key: 'batteryBelt', qty: 2, basePrice: 20_000, label: '2× Sabuk & Baterai Stok Lama' },
  { key: 'icChip', qty: 1, basePrice: 30_000, label: '1× IC Chip Copotan Kantor' },
];

export function isMysteryStallOpen(weather: WeatherType, isWeekendRush: boolean): boolean {
  return isWeekendRush || weather === 'HEAVY_RAIN' || weather === 'THUNDERSTORM';
}

export function selectActiveVendorsForDay(
  day: number,
  seed: number,
  weather: WeatherType,
  isWeekendRush: boolean
): string[] {
  const active: string[] = [];
  const rongsokanVendors = FLEA_VENDORS.filter((v) => v.stallId === 'RONGSOKAN');
  const compVendors = FLEA_VENDORS.filter((v) => v.stallId === 'KOMPONEN_BEKAS');
  const kasetVendors = FLEA_VENDORS.filter((v) => v.stallId === 'KASET_PIRINGAN');
  const misteriusVendors = FLEA_VENDORS.filter((v) => v.stallId === 'MISTERIUS');

  const rng = createSeededRng(seed + day * 1307);
  const idxRong = (day + Math.floor(rng() * 2)) % rongsokanVendors.length;
  const idxComp = (day + Math.floor(rng() * 2)) % compVendors.length;

  if (rongsokanVendors[idxRong]) active.push(rongsokanVendors[idxRong].id);
  if (compVendors[idxComp]) active.push(compVendors[idxComp].id);
  if (kasetVendors[0]) active.push(kasetVendors[0].id);

  if (isMysteryStallOpen(weather, isWeekendRush) && misteriusVendors[0]) {
    active.push(misteriusVendors[0].id);
  }
  return active;
}

export function generateFleaMarketState(params: {
  day: number;
  seed: number;
  weather: WeatherType;
  isWeekendRush: boolean;
  unlockedTracks: readonly MusicTrackId[];
  blueprintsUnlocked: readonly string[];
  extraJunkCount?: number;
  existingVendorsMet?: readonly string[];
}): FleaMarketState {
  const rng = createSeededRng(params.seed + params.day * 3079 + 19);
  const activeVendorIds = selectActiveVendorsForDay(
    params.day,
    params.seed,
    params.weather,
    params.isWeekendRush
  );

  const listings: FleaMarketListing[] = [];

  // 1. Lapak Rongsokan: barang junk (sinkron dengan generateDailyJunkBin)
  const rongVendor =
    activeVendorIds.find((id) => FLEA_VENDORS_BY_ID[id]?.stallId === 'RONGSOKAN') ??
    'vendor_koh_ahmad';
  const junkItems = generateDailyJunkBin(params.day, params.seed, params.extraJunkCount ?? 0);
  for (const j of junkItems) {
    listings.push({
      listingId: `fm_${j.id}`,
      vendorId: rongVendor,
      stallId: 'RONGSOKAN',
      kind: 'JUNK',
      name: j.name,
      description: j.description,
      basePrice: j.price,
      sold: false,
      payload: { junkItem: j, tier: j.tier },
    });
  }

  // 2. Lapak Komponen Bekas: 2-3 bundel komponen copotan hemat
  const compVendor =
    activeVendorIds.find((id) => FLEA_VENDORS_BY_ID[id]?.stallId === 'KOMPONEN_BEKAS') ??
    'vendor_bang_joko';
  const packPool = [...PART_PACK_OFFERS];
  for (let i = 0; i < 2; i++) {
    const pickIdx = Math.floor(rng() * packPool.length);
    const chosen = packPool.splice(pickIdx, 1)[0] ?? PART_PACK_OFFERS[i];
    listings.push({
      listingId: `fm_part_d${params.day}_${i}`,
      vendorId: compVendor,
      stallId: 'KOMPONEN_BEKAS',
      kind: 'PART_PACK',
      name: chosen.label,
      description: `Bundel hemat ${COMPONENT_CATALOG[chosen.key].name}.`,
      basePrice: chosen.basePrice,
      sold: false,
      payload: { partKey: chosen.key, partCount: chosen.qty },
    });
  }

  // 3. Lapak Kaset & Piringan: kaset lo-fi atau cetak biru bengkel
  const kasetVendor =
    activeVendorIds.find((id) => FLEA_VENDORS_BY_ID[id]?.stallId === 'KASET_PIRINGAN') ??
    'vendor_kak_nina';
  const candidateBlueprints: ReadonlyArray<{ id: string; name: string; price: number }> = [
    { id: 'bp_pemancar_lofi', name: 'Cetak Biru: Pemancar Lo-Fi Saku', price: 42_000 },
    { id: 'bp_kotak_musik', name: 'Cetak Biru: Kotak Musik Sirkuit', price: 38_000 },
    { id: 'bp_jam_pasir', name: 'Cetak Biru: Jam Pasir Elektronik', price: 36_000 },
    { id: 'bp_pengingat_minum', name: 'Cetak Biru: Pengingat Minum Kopi', price: 32_000 },
  ];
  const unownedBp = candidateBlueprints.find(
    (b) => !params.blueprintsUnlocked.includes(b.id)
  );
  if (unownedBp) {
    listings.push({
      listingId: `fm_bp_d${params.day}_${unownedBp.id}`,
      vendorId: kasetVendor,
      stallId: 'KASET_PIRINGAN',
      kind: 'BLUEPRINT',
      name: unownedBp.name,
      description: 'Skema rakitan proyek pribadi bertuliskan tangan Kak Nina.',
      basePrice: unownedBp.price,
      sold: false,
      payload: { blueprintId: unownedBp.id },
    });
  }
  const missingCassette = (['kopi_tubruk', 'neon_basah'] as MusicTrackId[]).find(
    (t) => !params.unlockedTracks.includes(t)
  );
  if (missingCassette) {
    listings.push({
      listingId: `fm_cassette_d${params.day}_${missingCassette}`,
      vendorId: kasetVendor,
      stallId: 'KASET_PIRINGAN',
      kind: 'CASSETTE',
      name:
        missingCassette === 'kopi_tubruk'
          ? 'Kaset Lawas: Kopi Tubruk (Lo-Fi)'
          : 'Kaset Lawas: Neon Basah (Lo-Fi)',
      description: 'Pita audio bersih, cocok diputar saat menyolder tengah malam.',
      basePrice: 55_000,
      sold: false,
      payload: { trackId: missingCassette },
    });
  }

  // 4. Lapak Misterius (jika buka): Kotak Misterius (maks 3 per sore)
  const misteriusVendor = activeVendorIds.find(
    (id) => FLEA_VENDORS_BY_ID[id]?.stallId === 'MISTERIUS'
  );
  if (misteriusVendor) {
    for (let b = 0; b < FLEA_MARKET_BALANCE.maxMysteryBoxesPerMorning; b++) {
      listings.push({
        listingId: `fm_mbox_d${params.day}_${b}`,
        vendorId: misteriusVendor,
        stallId: 'MISTERIUS',
        kind: 'MYSTERY_BOX',
        name: `Kotak Misterius #${b + 1}`,
        description:
          'Berisi 1–3 komponen acak. Peluang Komponen Langka (K=100): ~22%. Tanpa biaya tambahan.',
        basePrice: FLEA_MARKET_BALANCE.mysteryBoxPrice,
        bargainLocked: true, // harga tetap transparan
        sold: false,
        payload: {},
      });
    }
  }

  const nextMet = Array.from(
    new Set([...(params.existingVendorsMet ?? []), ...activeVendorIds])
  );

  return {
    lastRolledDay: params.day,
    activeVendorIds,
    listings,
    mysteryBoxesOpenedToday: 0,
    rumorsReadToday: [],
    vendorsMetIds: nextMet,
  };
}

export interface BargainSession {
  listingId: string;
  vendorId: string;
  basePrice: number;
  currentOfferPrice: number;
  requestedDiscountRate: number;
  maxAcceptableDiscount: number;
  patienceLeft: number;
  maxPatience: number;
  mood: FleaVendorMood;
  reactionLine: string;
  closed: boolean;
  accepted: boolean;
}

export function initBargainSession(params: {
  listing: FleaMarketListing;
  seed: number;
  day: number;
  negotiationBonusRank?: number;
  memoriesUnlockedCount?: number;
}): BargainSession {
  const vendor = FLEA_VENDORS_BY_ID[params.listing.vendorId] ?? FLEA_VENDORS[0];
  const hash = params.listing.listingId.split('').reduce((a, c) => a + c.charCodeAt(0), 0);
  const rng = createSeededRng(params.seed + params.day * 197 + hash * 11);

  const negoBoost = (params.negotiationBonusRank ?? 0) * 0.04;
  const memoryWarmth = Math.min(0.05, Math.floor((params.memoriesUnlockedCount ?? 0) / 20) * 0.015);
  const rawMax =
    0.14 + vendor.baseTolerance * 0.14 + negoBoost + memoryWarmth + (rng() - 0.5) * 0.04;
  const maxAcceptableDiscount = clamp(
    Math.round(rawMax * 100) / 100,
    0.1,
    FLEA_MARKET_BALANCE.maxDiscountRate
  );

  return {
    listingId: params.listing.listingId,
    vendorId: vendor.id,
    basePrice: params.listing.basePrice,
    currentOfferPrice: params.listing.basePrice,
    requestedDiscountRate: 0.1,
    maxAcceptableDiscount,
    patienceLeft: 3,
    maxPatience: 3,
    mood: 'CALM',
    reactionLine: `"Harga awal ${params.listing.basePrice.toLocaleString('id-ID')}. Mau tawar berapa?"`,
    closed: false,
    accepted: false,
  };
}

export function evaluateBargainOffer(
  session: BargainSession,
  requestedDiscountRate: number
): BargainSession {
  if (session.closed || session.accepted) return session;

  const targetDisc = clamp(
    Math.round(requestedDiscountRate * 100) / 100,
    0,
    FLEA_MARKET_BALANCE.maxDiscountRate
  );
  const offerPrice = Math.max(
    1000,
    Math.round((session.basePrice * (1 - targetDisc)) / 500) * 500
  );

  if (targetDisc <= session.maxAcceptableDiscount) {
    return {
      ...session,
      requestedDiscountRate: targetDisc,
      currentOfferPrice: offerPrice,
      mood: 'PLEASED',
      reactionLine:
        targetDisc >= 0.25
          ? '"Wah, pinter banget nawarnya! Deal lah buat anak bengkel."'
          : '"Oke, cocok! Bungkus dengan harga itu."',
      accepted: true,
    };
  }

  const nextPatience = session.patienceLeft - 1;
  const overRatio = targetDisc - session.maxAcceptableDiscount;

  if (nextPatience <= 0) {
    return {
      ...session,
      requestedDiscountRate: 0,
      currentOfferPrice: session.basePrice,
      patienceLeft: 0,
      mood: 'CLOSED',
      reactionLine:
        '"Waduh, kejauhan turunnya. Tawarannya tutup dulu ya—tapi masih boleh ambil di harga normal kok."',
      closed: true,
      accepted: false,
    };
  }

  const mood: FleaVendorMood = overRatio > 0.12 ? 'ANNOYED' : 'SUSPICIOUS';
  const counterLine =
    mood === 'ANNOYED'
      ? '"Eh, jangan segitu dong! Naikin lagi sedikit tawarnya."'
      : '"Hmm, mepet banget nih... kurangin dikit potongannya baru saya lepas."';

  return {
    ...session,
    requestedDiscountRate: targetDisc,
    currentOfferPrice: offerPrice,
    patienceLeft: nextPatience,
    mood,
    reactionLine: counterLine,
  };
}

export interface MysteryBoxOutcome {
  parts: ComponentKey[];
  rareCount: number;
  peekHintPart: ComponentKey;
}

export function peekMysteryBoxPreview(
  seed: number,
  day: number,
  boxIndex: number
): {
  peekPart: ComponentKey;
  rareChancePercent: number;
  minParts: number;
  maxParts: number;
} {
  const rng = createSeededRng(seed + day * 5113 + boxIndex * 89);
  const count = randomInt(
    rng,
    FLEA_MARKET_BALANCE.mysteryBoxMinParts,
    FLEA_MARKET_BALANCE.mysteryBoxMaxParts
  );
  void count;
  const peekPart = pickRandom(rng, MYSTERY_PART_POOL);
  return {
    peekPart,
    rareChancePercent: Math.round(FLEA_MARKET_BALANCE.mysteryBoxRareChance * 100),
    minParts: FLEA_MARKET_BALANCE.mysteryBoxMinParts,
    maxParts: FLEA_MARKET_BALANCE.mysteryBoxMaxParts,
  };
}

export function openMysteryBox(
  seed: number,
  day: number,
  boxIndex: number
): MysteryBoxOutcome {
  const rng = createSeededRng(seed + day * 5113 + boxIndex * 89);
  const count = randomInt(
    rng,
    FLEA_MARKET_BALANCE.mysteryBoxMinParts,
    FLEA_MARKET_BALANCE.mysteryBoxMaxParts
  );
  const parts: ComponentKey[] = [];
  for (let i = 0; i < count; i++) {
    parts.push(pickRandom(rng, MYSTERY_PART_POOL));
  }
  const rareHit = rng() < FLEA_MARKET_BALANCE.mysteryBoxRareChance ? 1 : 0;
  return {
    parts,
    rareCount: rareHit,
    peekHintPart: parts[0],
  };
}

export function rollVendorMission(
  vendorId: string,
  day: number,
  seed: number
): VendorMission | null {
  const vendor = FLEA_VENDORS_BY_ID[vendorId];
  if (!vendor) return null;
  const rng = createSeededRng(seed + day * 991 + vendorId.length * 13);
  const count = vendor.preferredMissionPart === 'icChip' ? 1 : randomInt(rng, 2, 3);
  const partLabel = COMPONENT_CATALOG[vendor.preferredMissionPart].shortName;
  return {
    missionId: `vm_${vendorId}_d${day}`,
    vendorId,
    requestedPart: vendor.preferredMissionPart,
    requestedCount: count,
    rewardKind: vendor.missionRewardKind,
    rewardId: vendor.missionRewardId,
    rewardLabel: vendor.missionRewardLabel,
    description: `Bawakan ${count}× ${partLabel} untuk ${vendor.name} (tanpa batas tenggat).`,
    status: 'ACTIVE',
    startedDay: day,
  };
}

export function rollVendorRumor(
  vendorId: string,
  day: number,
  seed: number,
  weather: WeatherType,
  marketRumor: string
): string {
  const vendor = FLEA_VENDORS_BY_ID[vendorId] ?? FLEA_VENDORS[0];
  const rng = createSeededRng(seed + day * 709 + vendor.id.length * 29);
  const pool = [
    marketRumor,
    weather === 'THUNDERSTORM'
      ? 'Kabarnya malam ini petir bikin pelanggan banyak bawa barang korslet kelas berat.'
      : 'Cuaca sore cenderung gerimis tenang; pelanggan bakal lebih sabar.',
    pickRandom(rng, vendor.lines),
  ];
  return pickRandom(rng, pool);
}

export function getStallVendorForListing(
  market: FleaMarketState,
  stallId: FleaStallId
): string | null {
  for (const vid of market.activeVendorIds) {
    if (FLEA_VENDORS_BY_ID[vid]?.stallId === stallId) {
      return vid;
    }
  }
  return null;
}
