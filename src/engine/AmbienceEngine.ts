import { AMBIENCE_BALANCE, FESTIVAL_BALANCE } from '../data/balance';
import { COSMETICS_BY_ID } from '../data/cosmetics';
import { DECOR_BY_ID } from '../data/decorations';
import { MUSIC_CASSETTES_BY_ID } from '../data/musicTracks';
import { SHOP_THEMES_BY_ID } from '../data/themes';
import { computeFestivalAmbienceBonus } from './FestivalEngine';
import { evaluateLayoutSynergies } from './LayoutEngine';
import {
  AmbienceTierId,
  CatRuntimeState,
  CustomMixtape,
  DecorSlotsState,
  DisplayShelfEntry,
  EquippedCosmetics,
  GameState,
  GangSpotId,
  HeirloomProgressState,
  MusicTrackId,
  ShopThemeId,
  SkyEventId,
  WeatherType,
} from '../types/game';
import { getSkyEventAmbienceContribution } from './SkyEventEngine';
import { clamp } from '../utils/math';

export interface AmbienceContributor {
  key:
    | 'decor'
    | 'themeMatch'
    | 'cassetteWeatherMood'
    | 'catMood'
    | 'gangWarmth'
    | 'etalaseHeirlooms'
    | 'cleanliness'
    | 'flow'
    | 'craftShelf';
  label: string;
  score: number;
  maxScore: number;
  detail: string;
  suggestion: string;
}

export interface AmbienceEvaluation {
  score: number;
  tierId: AmbienceTierId;
  tierLabel: string;
  tipBonusRate: number;
  patienceBonusRate: number;
  positiveEventChanceBonus: number;
  storyDialogueBonusChance: number;
  unlocksSpecialNyamanLayer: boolean;
  lampWarmthRatio: number; // 0.25 .. 1.0
  contributors: AmbienceContributor[];
  oneLineSuggestion: string;
}

export interface AmbienceEvalInput {
  shopTheme: ShopThemeId;
  decorSlots: DecorSlotsState;
  equippedCosmetics: EquippedCosmetics;
  selectedTrack: MusicTrackId;
  activeCustomTape?: CustomMixtape | null;
  hasLofiPlayer?: boolean;
  weather: WeatherType;
  clockMinutes: number;
  hasCatBaut: boolean;
  catState: CatRuntimeState;
  neighborhoodWarmth: Partial<Record<GangSpotId, number>>;
  etalaseHeirloomIds: readonly string[];
  activeHeirloomIds: readonly string[];
  heirlooms?: Record<string, HeirloomProgressState>;
  lastOrderCleanliness: number;
  flow: number;
  displayShelf: readonly DisplayShelfEntry[];
  activeSkyEventId?: SkyEventId | null;
  brewAmbienceBonus?: number;
  layoutAmbienceBonus?: number;
  festivalAmbienceBonus?: number;
  zenMode?: boolean;
}

export const AMBIENCE_TIERS: Record<
  AmbienceTierId,
  {
    id: AmbienceTierId;
    label: string;
    minScore: number;
    tipBonusRate: number;
    patienceBonusRate: number;
    positiveEventChanceBonus: number;
    storyDialogueBonusChance: number;
    lampWarmthRatio: number;
    accentHex: string;
  }
> = {
  DINGIN: {
    id: 'DINGIN',
    label: 'Dingin',
    minScore: 0,
    tipBonusRate: 0,
    patienceBonusRate: 0,
    positiveEventChanceBonus: 0,
    storyDialogueBonusChance: 0,
    lampWarmthRatio: 0.28,
    accentHex: '#94A3B8',
  },
  SEJUK: {
    id: 'SEJUK',
    label: 'Sejuk',
    minScore: 25,
    tipBonusRate: 0.03,
    patienceBonusRate: 0.02,
    positiveEventChanceBonus: 0.03,
    storyDialogueBonusChance: 0.1,
    lampWarmthRatio: 0.48,
    accentHex: '#4EF0D0',
  },
  HANGAT: {
    id: 'HANGAT',
    label: 'Hangat',
    minScore: 50,
    tipBonusRate: 0.06,
    patienceBonusRate: 0.05,
    positiveEventChanceBonus: 0.07,
    storyDialogueBonusChance: 0.25,
    lampWarmthRatio: 0.72,
    accentHex: '#F5A623',
  },
  NYAMAN: {
    id: 'NYAMAN',
    label: 'Nyaman',
    minScore: 75,
    tipBonusRate: 0.09,
    patienceBonusRate: 0.08,
    positiveEventChanceBonus: 0.11,
    storyDialogueBonusChance: 0.45,
    lampWarmthRatio: 0.9,
    accentHex: '#FFE099',
  },
  LEGENDARIS: {
    id: 'LEGENDARIS',
    label: 'Legendaris',
    minScore: 90,
    tipBonusRate: 0.12,
    patienceBonusRate: 0.1,
    positiveEventChanceBonus: 0.15,
    storyDialogueBonusChance: 0.7,
    lampWarmthRatio: 1.0,
    accentHex: '#FFE8A3',
  },
};

export function classifyAmbienceTier(score: number): AmbienceTierId {
  const s = clamp(Math.round(score), 0, AMBIENCE_BALANCE.maxTotalScore);
  if (s >= 90) return 'LEGENDARIS';
  if (s >= 75) return 'NYAMAN';
  if (s >= 50) return 'HANGAT';
  if (s >= 25) return 'SEJUK';
  return 'DINGIN';
}

function moodFitsWeather(mood: string, weather: WeatherType): boolean {
  if (weather === 'THUNDERSTORM') return mood === 'MISTERIUS' || mood === 'SENDU';
  if (weather === 'HEAVY_RAIN') return mood === 'SENDU' || mood === 'HANGAT';
  return mood === 'HANGAT' || mood === 'CERIA';
}

export function evaluateShopAmbience(input: AmbienceEvalInput): AmbienceEvaluation {
  const caps = AMBIENCE_BALANCE.caps;
  const theme = SHOP_THEMES_BY_ID[input.shopTheme] ?? SHOP_THEMES_BY_ID.AMBER_KLASIK;

  // 1. Dekorasi terpasang (maks 6 slot -> cap 22)
  const equippedDecorIds = Object.values(input.decorSlots).filter(
    (id): id is string => Boolean(id && DECOR_BY_ID[id])
  );
  const decorScore = Math.round(
    clamp((equippedDecorIds.length / 6) * caps.decor, 0, caps.decor)
  );

  // 2. Kecocokan Tema (dekorasi + kosmetik + musik; tema campuran tetap valid)
  let themeMatchPoints = equippedDecorIds.length > 0 ? 2 : 0;
  let matchingDecorCount = 0;
  for (const decId of equippedDecorIds) {
    if (DECOR_BY_ID[decId]?.themeTag === input.shopTheme) {
      matchingDecorCount += 1;
      themeMatchPoints += 2.2;
    }
  }
  const cosmeticIds = [
    input.equippedCosmetics.jacket,
    input.equippedCosmetics.hat,
    input.equippedCosmetics.accessory,
  ];
  for (const cId of cosmeticIds) {
    if (COSMETICS_BY_ID[cId]?.themeTag === input.shopTheme) {
      themeMatchPoints += 1.5;
    }
  }
  if (input.activeCustomTape) {
    if (theme.preferredMoods.includes(input.activeCustomTape.params.mood)) {
      themeMatchPoints += 3;
    } else {
      themeMatchPoints += 1;
    }
  } else {
    const cassette = MUSIC_CASSETTES_BY_ID[input.selectedTrack];
    if (cassette?.themeTag === input.shopTheme) {
      themeMatchPoints += 3;
    }
  }
  const themeMatchScore = Math.round(clamp(themeMatchPoints, 0, caps.themeMatch));

  // 3. Kaset & Kecocokan Cuaca / Jam Malam (cap 14)
  let musicPoints = 3; // Kaset dasar selalu menyala jika musik aktif
  if (input.hasLofiPlayer) musicPoints += 2;
  const isLateNight = input.clockMinutes >= 180; // 00:00-03:00
  if (input.activeCustomTape) {
    musicPoints += 2; // Kaset buatan sendiri selalu memberi sentuhan personal
    if (moodFitsWeather(input.activeCustomTape.params.mood, input.weather)) {
      musicPoints += 4;
    }
    if (
      (isLateNight && input.activeCustomTape.params.tempo <= 78) ||
      (!isLateNight && input.activeCustomTape.params.tempo >= 74)
    ) {
      musicPoints += 3;
    }
  } else {
    const cassette = MUSIC_CASSETTES_BY_ID[input.selectedTrack];
    if (cassette?.preferredWeather.includes(input.weather)) {
      musicPoints += 5;
    }
    if (
      (isLateNight &&
        (input.selectedTrack === 'jam_3_pagi' ||
          input.selectedTrack === 'jam_2_pagi' ||
          input.selectedTrack === 'neon_basah')) ||
      (!isLateNight && (input.selectedTrack === 'hujan_pertama' || input.selectedTrack === 'kopi_tubruk'))
    ) {
      musicPoints += 4;
    }
  }
  const cassetteScore = Math.round(clamp(musicPoints, 0, caps.cassetteWeatherMood));

  // 4. Suasana Hati Kucing Baut (cap 10)
  let catPoints = 0;
  if (input.hasCatBaut) {
    if (input.catState.state === 'PURR') catPoints = 10;
    else if (input.catState.state === 'SLEEP') catPoints = 9;
    else if (
      input.catState.state === 'IDLE_SIT' ||
      input.catState.state === 'GROOM' ||
      input.catState.state === 'WATCH_RAIN'
    ) {
      catPoints = 7;
    } else if (input.catState.state === 'STARTLED') {
      catPoints = 3;
    } else {
      catPoints = 6;
    }
  }
  const catScore = Math.round(clamp(catPoints, 0, caps.catMood));

  // 5. Kehangatan Gang (cap 12)
  const totalWarmth = Object.values(input.neighborhoodWarmth).reduce(
    (sum, val) => sum + (val ?? 0),
    0
  );
  const gangScore = Math.round(clamp((totalWarmth / 32) * caps.gangWarmth, 0, caps.gangWarmth));

  // 6. Pusaka di Etalase (cap 12)
  const completedCount = input.etalaseHeirloomIds.filter((id) => {
    const h = input.heirlooms?.[id];
    return !h || h.status === 'COMPLETED';
  }).length;
  const activeHeirloomPts = Math.min(2, input.activeHeirloomIds.length) * 3;
  const etalaseScore = Math.round(
    clamp(completedCount * 5 + activeHeirloomPts, 0, caps.etalaseHeirlooms)
  );

  // 7. Kebersihan Meja pada Order Terakhir (cap 8)
  const cleanlinessScore = Math.round(
    clamp((input.lastOrderCleanliness / 100) * caps.cleanliness, 0, caps.cleanliness)
  );

  // 8. Tingkat Aliran / Flow (cap 8)
  const flowScore = Math.round(clamp((clamp(input.flow, 0, 5) / 5) * caps.flow, 0, caps.flow));

  // 9. Rak Pajangan Karya Rakitan (cap 10)
  const shelfCount = Math.min(3, input.displayShelf.length);
  const craftShelfScore = Math.round(
    clamp((shelfCount / 3) * caps.craftShelf, 0, caps.craftShelf)
  );

  const rawTotal =
    decorScore +
    themeMatchScore +
    cassetteScore +
    catScore +
    gangScore +
    etalaseScore +
    cleanlinessScore +
    flowScore +
    craftShelfScore +
    getSkyEventAmbienceContribution(input.activeSkyEventId) +
    clamp(input.brewAmbienceBonus ?? 0, 0, 10) +
    clamp(input.layoutAmbienceBonus ?? 0, 0, 12) +
    clamp(input.festivalAmbienceBonus ?? 0, 0, FESTIVAL_BALANCE.ambienceMaxBonus);

  const totalScore = clamp(Math.round(rawTotal), 0, AMBIENCE_BALANCE.maxTotalScore);
  const tierId = classifyAmbienceTier(totalScore);
  const tierCfg = AMBIENCE_TIERS[tierId];

  const contributors: AmbienceContributor[] = [
    {
      key: 'decor',
      label: 'Dekorasi Toko',
      score: decorScore,
      maxScore: caps.decor,
      detail: `${equippedDecorIds.length}/6 slot ruangan terisi`,
      suggestion: 'Pasang dekorasi di slot dinding, jendela, atau konter yang masih kosong.',
    },
    {
      key: 'themeMatch',
      label: `Tema "${theme.name}"`,
      score: themeMatchScore,
      maxScore: caps.themeMatch,
      detail: `${matchingDecorCount} dekor cocok (tema campuran tetap sah)`,
      suggestion: `Coba selaraskan beberapa dekor/kaset ke tema ${theme.name}.`,
    },
    {
      key: 'cassetteWeatherMood',
      label: 'Musik & Cuaca',
      score: cassetteScore,
      maxScore: caps.cassetteWeatherMood,
      detail: input.activeCustomTape
        ? `Mixtape "${input.activeCustomTape.title}"`
        : MUSIC_CASSETTES_BY_ID[input.selectedTrack]?.title ?? 'Kaset Dasar',
      suggestion: 'Putar kaset atau mixtape yang cocok dengan cuaca malam ini.',
    },
    {
      key: 'catMood',
      label: 'Kucing Baut',
      score: catScore,
      maxScore: caps.catMood,
      detail: input.hasCatBaut ? `Status: ${input.catState.state}` : 'Belum mengundang Baut',
      suggestion: input.hasCatBaut
        ? 'Usap Baut di konter agar ia mendengkur nyaman.'
        : 'Undang Kucing Baut lewat Katalog Upgrade agar bengkel lebih hangat.',
    },
    {
      key: 'gangWarmth',
      label: 'Kehangatan Gang',
      score: gangScore,
      maxScore: caps.gangWarmth,
      detail: `Total ${totalWarmth} poin kehangatan`,
      suggestion: 'Sapa tetangga lewat Peta Gang di Persiapan Sore.',
    },
    {
      key: 'etalaseHeirlooms',
      label: 'Pusaka Etalase',
      score: etalaseScore,
      maxScore: caps.etalaseHeirlooms,
      detail: `${completedCount} Pusaka selesai, ${input.activeHeirloomIds.length} aktif`,
      suggestion: 'Kerjakan tahap Restorasi Pusaka di Stasiun Restorasi.',
    },
    {
      key: 'cleanliness',
      label: 'Kebersihan Meja',
      score: cleanlinessScore,
      maxScore: caps.cleanliness,
      detail: `Order terakhir ${Math.round(input.lastOrderCleanliness)}% bersih`,
      suggestion: 'Bersihkan debu PCB sampai 100% pada perbaikan berikutnya.',
    },
    {
      key: 'flow',
      label: 'Aliran (Flow)',
      score: flowScore,
      maxScore: caps.flow,
      detail: `Tingkat ${clamp(input.flow, 0, 5)}/5`,
      suggestion: 'Raih perbaikan Functional+ (Q >= 65) beruntun untuk menjaga Aliran.',
    },
    {
      key: 'craftShelf',
      label: 'Rak Pajangan Rakitan',
      score: craftShelfScore,
      maxScore: caps.craftShelf,
      detail: `${shelfCount}/3 karya dipajang`,
      suggestion: 'Pajang hasil Bangku Proyek di Rak Pajangan Konter.',
    },
  ];

  // Cari penyumbang dengan rasio terendah (prioritas hal yang actionable)
  const lowest = [...contributors].sort(
    (a, b) => a.score / Math.max(1, a.maxScore) - b.score / Math.max(1, b.maxScore)
  )[0];

  return {
    score: totalScore,
    tierId,
    tierLabel: tierCfg.label,
    tipBonusRate: input.zenMode
      ? 0
      : clamp(tierCfg.tipBonusRate, 0, AMBIENCE_BALANCE.bonuses.maxTipBonus),
    patienceBonusRate: clamp(tierCfg.patienceBonusRate, 0, AMBIENCE_BALANCE.bonuses.maxPatienceBonus),
    positiveEventChanceBonus: clamp(
      tierCfg.positiveEventChanceBonus,
      0,
      AMBIENCE_BALANCE.bonuses.positiveEventChanceMax
    ),
    storyDialogueBonusChance: tierCfg.storyDialogueBonusChance,
    unlocksSpecialNyamanLayer: tierId === 'NYAMAN' || tierId === 'LEGENDARIS',
    lampWarmthRatio: tierCfg.lampWarmthRatio,
    contributors,
    oneLineSuggestion: lowest ? lowest.suggestion : 'Bengkel terasa nyaman sekali malam ini!',
  };
}

export function computeLiveAmbience(s: GameState): AmbienceEvaluation {
  const activeCustomTape = s.activeTapeId
    ? s.tapesOwned.find((t) => t.id === s.activeTapeId) ?? null
    : null;
  return evaluateShopAmbience({
    shopTheme: s.shopTheme,
    decorSlots: s.decorSlots,
    equippedCosmetics: s.equippedCosmetics,
    selectedTrack: s.selectedTrack,
    activeCustomTape,
    hasLofiPlayer: s.ownedUpgrades.includes('pemutar_lofi'),
    weather: s.weather,
    clockMinutes: s.clockMinutes,
    hasCatBaut: s.ownedUpgrades.includes('kucing_baut'),
    catState: s.catState,
    neighborhoodWarmth: s.neighborhoodWarmth,
    etalaseHeirloomIds: s.etalaseHeirloomIds,
    activeHeirloomIds: s.activeHeirloomIds,
    heirlooms: s.heirlooms,
    lastOrderCleanliness: s.lastOrderCleanliness,
    flow: s.flow,
    displayShelf: s.displayShelf,
    activeSkyEventId: s.activeSkyEventId,
    brewAmbienceBonus:
      s.brewState?.activeBuff && s.brewState.activeBuff.remainingNights > 0
        ? s.brewState.activeBuff.ambienceBonus
        : 0,
    layoutAmbienceBonus: Math.min(
      12,
      evaluateLayoutSynergies(s.layout?.placements ?? [], s.shopTheme).ambienceBonus
    ),
    festivalAmbienceBonus: computeFestivalAmbienceBonus(s.festivalState),
    zenMode: s.settings.zenMode,
  });
}
