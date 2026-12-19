import { MEMORY_FRAGMENTS } from '../data/memories';
import { STORY_CALENDAR } from '../data/storyCalendar';
import { UPGRADES } from '../data/upgrades';
import { MEMORY_MILESTONE_REWARDS } from './MemoryEngine';
import { getXpProgressInLevel } from './LevelEngine';
import { getWeatherForDay, isWeekendNight } from './WeatherEngine';
import { WeatherType } from '../types/game';
import { formatRupiah } from '../utils/format';
import { clamp } from '../utils/math';

export interface NightStarInput {
  day: number;
  netProfit: number;
  repairsCompleted: number;
  challengesCompleted: number;
  bestQualityScore?: number;
}

export function computeNightStarRating(input: NightStarInput): 1 | 2 | 3 | 4 | 5 {
  if (input.repairsCompleted <= 0) return 1;
  const targetProfit = input.day <= 7 ? 110_000 : 175_000;
  let score = 1;

  if (input.netProfit >= targetProfit * 0.5) score += 1;
  if (input.netProfit >= targetProfit) score += 1;
  if ((input.bestQualityScore ?? 0) >= 88) score += 1;
  if (input.challengesCompleted >= 1 || input.repairsCompleted >= 4) score += 1;

  return clamp(score, 1, 5) as 1 | 2 | 3 | 4 | 5;
}

export interface ClosestTargetProgress {
  id: string;
  label: string;
  progressRatio: number;
}

export function computeClosestTargets(input: {
  money: number;
  ownedUpgrades: readonly string[];
  memoriesUnlockedCount: number;
  xp: number;
  level: number;
}): ClosestTargetProgress[] {
  const results: ClosestTargetProgress[] = [];

  // 1. Upgrade alat/cozy terdekat yang belum dimiliki
  const unowned = UPGRADES.filter((u) => !input.ownedUpgrades.includes(u.id)).sort(
    (a, b) => a.cost - b.cost
  );
  if (unowned.length > 0) {
    const nextUp = unowned[0];
    const diff = Math.max(0, nextUp.cost - input.money);
    results.push({
      id: `upgrade_${nextUp.id}`,
      label:
        diff === 0
          ? `${nextUp.name} sudah bisa dibeli di Persiapan Pagi!`
          : `${formatRupiah(diff)} lagi untuk ${nextUp.name}`,
      progressRatio: clamp(input.money / Math.max(1, nextUp.cost), 0, 1),
    });
  }

  // 2. Milestone Kenangan terdekat (kelipatan 10)
  const totalMemories = MEMORY_FRAGMENTS.length;
  const nextMilestone = MEMORY_MILESTONE_REWARDS.find(
    (m) => input.memoriesUnlockedCount < m.milestoneCount
  );
  if (nextMilestone) {
    const diff = nextMilestone.milestoneCount - input.memoriesUnlockedCount;
    results.push({
      id: `mem_milestone_${nextMilestone.milestoneCount}`,
      label: `${diff} Kenangan lagi untuk ${nextMilestone.label}`,
      progressRatio: clamp(input.memoriesUnlockedCount / nextMilestone.milestoneCount, 0, 1),
    });
  } else {
    results.push({
      id: 'mem_complete',
      label: `Album Kenangan (${input.memoriesUnlockedCount}/${totalMemories})`,
      progressRatio: clamp(input.memoriesUnlockedCount / Math.max(1, totalMemories), 0, 1),
    });
  }

  // 3. Level Bengkel berikutnya
  const xpProg = getXpProgressInLevel(input.xp);
  if (xpProg.nextLevelXp !== null) {
    results.push({
      id: `level_${input.level + 1}`,
      label: `Level ${input.level + 1} tinggal ${xpProg.xpNeededForNext} XP`,
      progressRatio: xpProg.progressRatio,
    });
  } else {
    results.push({
      id: 'level_max',
      label: 'Level Bengkel Maksimal (Lv.10)',
      progressRatio: 1,
    });
  }

  return results;
}

export function buildTomorrowTeaser(input: {
  day: number;
  seed: number;
  endlessMode: boolean;
  weatherByDay: Record<number, WeatherType>;
  pendingKStoryId: string | null;
  activeCasesCount?: number;
  lastCaseOfferDay?: number;
  pendingExhibitionShow?: boolean;
  rivalIntroduced?: boolean;
  ambienceScore?: number;
  eligibleExamName?: string | null;
  dayPhaseEnabled?: boolean;
  researchReadyHint?: boolean;
  activeFestivalName?: string | null;
  nightClassReady?: boolean;
}): string {
  const tomorrow = input.day + 1;
  const weather = getWeatherForDay(
    tomorrow,
    input.seed,
    input.endlessMode,
    input.weatherByDay
  );
  const weekend = isWeekendNight(tomorrow, input.endlessMode);

  const weatherLabel =
    weather === 'THUNDERSTORM'
      ? 'badai petir'
      : weather === 'HEAVY_RAIN'
        ? 'hujan lebat'
        : 'gerimis tenang';

  const caseHintEligible =
    tomorrow >= 4 &&
    (input.activeCasesCount ?? 0) < 2 &&
    (input.lastCaseOfferDay === undefined ||
      input.lastCaseOfferDay === 0 ||
      tomorrow - input.lastCaseOfferDay >= 3);
  const caseTeaserSuffix = caseHintEligible
    ? ' Kabarnya ada warga menyimpan perangkat bergelagat misterius untuk Papan Bukti.'
    : '';
  const extraTeasers: string[] = [];
  if (input.pendingExhibitionShow) {
    extraTeasers.push('Pameran Gang bebas digelar besok sore untuk memamerkan karya pilihanmu.');
  }
  if (weekend && (tomorrow >= 7 || input.endlessMode) && input.rivalIntroduced) {
    extraTeasers.push('Bang Jarot biasanya memanaskan solder untuk Lomba Servis Malam Minggu.');
  }
  if (input.eligibleExamName) {
    extraTeasers.push(`Pak Haji Teguh menunggu kesediaanmu di meja ${input.eligibleExamName} (opsional).`);
  }
  if (tomorrow >= 9 && (input.ambienceScore ?? 0) >= 50 && !weekend) {
    extraTeasers.push('Suasana toko sudah hangat: pintu tetap ramah bagi kunjungan larut pukul 02:00.');
  } else if (input.dayPhaseEnabled !== false && tomorrow >= 2) {
    extraTeasers.push('Keliling Gang siap dikunjungi siang hari atau dilewati kapan saja.');
  }
  if (input.activeFestivalName) {
    extraTeasers.push(`${input.activeFestivalName} berlangsung di gang — ikut kegiatan sebisanya!`);
  } else if (input.researchReadyHint) {
    extraTeasers.push('Catatan Papan Riset siap dibuka dengan tenang besok.');
  } else if (input.nightClassReady) {
    extraTeasers.push('Bangku Kelas Malam terbuka bagi warga yang ingin belajar santai.');
  }
  const fase12Suffix = extraTeasers.length > 0 ? ` ${extraTeasers.join(' ')}` : '';

  if (!input.endlessMode && tomorrow <= 14) {
    const hasStoryVisit =
      STORY_CALENDAR.some((e) => e.day === tomorrow && !e.isFollowUpOnly) ||
      (Boolean(input.pendingKStoryId) && weather !== 'DRIZZLE');
    if (weekend) {
      return `Besok (Malam Minggu · ${weatherLabel}): diperkirakan ramai pelanggan yang butuh selesai malam itu juga.${fase12Suffix}`;
    }
    if (hasStoryVisit) {
      return `Besok (${weatherLabel}): seseorang dari lingkungan gang memberi sinyal akan mampir lagi.${fase12Suffix}`;
    }
    return `Besok diperkirakan ${weatherLabel}. Stok suku cadang bisa dicek ulang di Persiapan Pagi.${caseTeaserSuffix}${fase12Suffix}`;
  }

  if (weekend) {
    return `Besok (Malam Minggu · ${weatherLabel}): arus bengkel bakal ramai dan serba cepat.${fase12Suffix}`;
  }
  return `Besok (${weatherLabel}): persiapkan komponen secukupnya dan pilih Kartu Malam yang pas.${caseTeaserSuffix}${fase12Suffix}`;
}
