import {
  ALL_WORKBENCH_MODULE_TYPES,
  DEVICE_MODULE_PROFILES,
} from '../data/deviceModules';
import { DEVICES } from '../data/devices';
import { RIVAL_BALANCE } from '../data/balance';
import { STORY_CALENDAR } from '../data/storyCalendar';
import {
  GhostReplayData,
  GhostSample,
  MiniGameType,
  RivalMatchRecord,
  RivalMatchRoundSpec,
  RivalRoundComparison,
  RivalRuntimeState,
  RivalSeasonTitle,
  RivalStyleProfile,
} from '../types/game';
import { clamp } from '../utils/math';
import { createSeededRng } from '../utils/rng';

export const RIVAL_PROFILE_META: Record<
  RivalStyleProfile,
  {
    id: RivalStyleProfile;
    label: string;
    shortDesc: string;
    qOffset: number;
    durationScale: number;
    cleanOffset: number;
    jitterSpread: number;
  }
> = {
  FAST_RECKLESS: {
    id: 'FAST_RECKLESS',
    label: 'Kilat Tangkas',
    shortDesc: 'Solder super cepat, kadang kurang teliti di sudut sempit.',
    qOffset: -2.2,
    durationScale: 0.84,
    cleanOffset: -5,
    jitterSpread: 7.5,
  },
  PRECISION: {
    id: 'PRECISION',
    label: 'Presisi Sunyi',
    shortDesc: 'Langkah lebih lambat tapi mulus nyaris tanpa cacat.',
    qOffset: 2.4,
    durationScale: 1.14,
    cleanOffset: 5,
    jitterSpread: 4.5,
  },
  BALANCED: {
    id: 'BALANCED',
    label: 'Seimbang Gang',
    shortDesc: 'Tempo stabil dan kerapihan konsisten dari awal hingga akhir.',
    qOffset: 0,
    durationScale: 0.99,
    cleanOffset: 0,
    jitterSpread: 6.0,
  },
};

export const RIVAL_SEASON_TITLE_LABELS: Record<RivalSeasonTitle, string> = {
  NONE: 'Belum Bergelar',
  PENANTANG: 'Penantang (3+ Menang)',
  SETARA: 'Setara (4+ Menang)',
  TAK_TERTANDINGI: 'Tak Tertandingi (5/5 Sapu Bersih)',
};

export const JAROT_TRIAL_TECHNIQUE_ID = 'tech_jarot_saran';
export const JAROT_TRIAL_TECHNIQUE_INFO = {
  id: JAROT_TRIAL_TECHNIQUE_ID,
  name: 'Saran dari Jarot',
  description:
    'Catatan trik praktis dari Bang Jarot (+4% zona emas solder, +5% toleransi osiloskop, +6% kecepatan obeng, +5% XP selama 1 hari).',
};

const SEASON_TITLE_ORDER: Record<RivalSeasonTitle, number> = {
  NONE: 0,
  PENANTANG: 1,
  SETARA: 2,
  TAK_TERTANDINGI: 3,
};

function shuffleWithRng<T>(rng: () => number, items: readonly T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function pickRivalStyleForDay(
  seed: number,
  day: number,
  matchIndex: number
): RivalStyleProfile {
  const rng = createSeededRng(seed + day * 131 + matchIndex * 57 + 911);
  const styles: RivalStyleProfile[] = ['FAST_RECKLESS', 'PRECISION', 'BALANCED'];
  return styles[Math.floor(rng() * styles.length) % styles.length];
}

/**
 * Menormalkan waktu pengerjaan menjadi skor kecepatan 18..100 yang transparan.
 */
export function computeRivalSpeedScore(
  durationSec: number,
  difficulty: 1 | 2 | 3
): number {
  const idealSec = difficulty === 1 ? 12 : difficulty === 2 ? 15 : 18;
  const raw = 100 - Math.max(0, durationSec - idealSec) * 2.0;
  return Math.round(clamp(raw, 18, 100) * 10) / 10;
}

/**
 * Rumus skor Lomba Servis transparan:
 * 65% Kualitas (Q) + 25% Kecepatan + 10% Kebersihan.
 */
export function computeRivalRoundScore(params: {
  q: number;
  durationSec: number;
  cleanliness: number;
  difficulty: 1 | 2 | 3;
}): number {
  const q = clamp(params.q, 0, 100);
  const clean = clamp(params.cleanliness, 0, 100);
  const speed = computeRivalSpeedScore(params.durationSec, params.difficulty);
  const total =
    RIVAL_BALANCE.weights.quality * q +
    RIVAL_BALANCE.weights.speed * speed +
    RIVAL_BALANCE.weights.cleanliness * clean;
  return Math.round(clamp(total, 0, 100) * 10) / 10;
}

export function isStoryBusyArcDay(day: number): boolean {
  if (day === 14) return true;
  const entriesOnDay = STORY_CALENDAR.filter((e) => e.day === day);
  return entriesOnDay.length >= 2;
}

/**
 * Cek kelayakan Lomba Servis hari ini tanpa menekan cerita utama.
 * Cerita utama: mulai Hari 7 pada Malam Minggu (kecuali hari yang padat arc/ending).
 * Mode Santai / Endless / Musim Gang: selalu tersedia (maks 1 lomba per hari).
 */
export function isRivalMatchAvailableToday(params: {
  day: number;
  endlessMode: boolean;
  hasActiveSeason: boolean;
  rivalryEnabled?: boolean;
  lastMatchDay: number;
}): { available: boolean; reason: string } {
  if (params.rivalryEnabled === false) {
    return { available: false, reason: 'Mode rivalitas dimatikan di Pengaturan.' };
  }
  if (params.lastMatchDay === params.day) {
    return {
      available: false,
      reason: 'Bang Jarot sudah berlomba malam ini — ia sedang menyeruput kopi hingga besok.',
    };
  }
  if (params.endlessMode || params.hasActiveSeason) {
    return {
      available: true,
      reason: 'Bengkel Jarot terbuka untuk tantangan Lomba Servis hari ini.',
    };
  }
  if (params.day < RIVAL_BALANCE.unlockStoryDay) {
    return {
      available: false,
      reason: `Bang Jarot baru siap dilomba mulai Hari ${RIVAL_BALANCE.unlockStoryDay}.`,
    };
  }
  if (params.day % 7 !== 0) {
    return {
      available: false,
      reason: 'Di mode cerita utama, Bang Jarot menantang tiap Malam Minggu (Hari 7, 14, ...).',
    };
  }
  if (isStoryBusyArcDay(params.day)) {
    return {
      available: false,
      reason: 'Malam ini padat urusan pelanggan utama; lomba ditunda ke malam santai.',
    };
  }
  return {
    available: true,
    reason: 'Malam Minggu terbuka: Bang Jarot melambaikan solder dari seberang gang.',
  };
}

/**
 * Membangun 3 ronde seeded identik (perangkat + modul + varian + difficulty) untuk pemain dan Jarot.
 */
export function generateRivalMatchRounds(
  seed: number,
  day: number,
  matchIndex: number,
  playerLevel: number
): RivalMatchRoundSpec[] {
  const rng = createSeededRng(seed + day * 409 + matchIndex * 101 + 77);
  const diff: 1 | 2 | 3 = playerLevel >= 6 ? 3 : playerLevel >= 3 ? 2 : 1;
  const deviceIds = Object.keys(DEVICES).filter(
    (id) => !DEVICES[id]?.isStoryExclusive && DEVICES[id]?.tier <= diff
  );
  const candidatePool =
    deviceIds.length >= 3 ? deviceIds : Object.keys(DEVICES).slice(0, 6);

  const pickedTypes = new Set<MiniGameType>();
  const rounds: RivalMatchRoundSpec[] = [];
  const allModulesShuffled = shuffleWithRng(rng, ALL_WORKBENCH_MODULE_TYPES);

  for (let i = 0; i < RIVAL_BALANCE.roundsPerMatch; i += 1) {
    const pickedModule =
      allModulesShuffled.find((m) => !pickedTypes.has(m)) ??
      allModulesShuffled[i % allModulesShuffled.length];
    pickedTypes.add(pickedModule);

    let chosenDeviceId = candidatePool[(i * 3 + Math.floor(rng() * candidatePool.length)) % candidatePool.length];
    let chosenVariant = 'CLASSIC';

    // Cari perangkat yang memang memiliki profil cocok untuk modul tersebut
    for (const dId of shuffleWithRng(rng, candidatePool)) {
      const profile = DEVICE_MODULE_PROFILES[dId];
      const modOpt = profile?.pool.find((p) => p.type === pickedModule);
      if (modOpt) {
        chosenDeviceId = dId;
        chosenVariant =
          modOpt.variants.find((v) => v !== 'CLASSIC') ?? modOpt.variants[0] ?? 'CLASSIC';
        break;
      }
    }

    rounds.push({
      roundIndex: i,
      deviceId: chosenDeviceId,
      moduleType: pickedModule,
      variant: chosenVariant,
      difficulty: i === 2 && diff < 3 ? ((diff + 1) as 1 | 2 | 3) : diff,
      seed: Math.abs(seed + day * 7919 + matchIndex * 503 + (i + 1) * 997),
    });
  }

  return rounds;
}

/**
 * Menghitung performa Jarot secara adaptif (rubber-banding lembut 85–105% terhadap rata-rata 10 hasil terakhir pemain).
 * Deterministik penuh per seed.
 */
export function computeAdaptiveJarotTarget(params: {
  recentPlayerQ: readonly number[];
  style: RivalStyleProfile;
  difficulty: 1 | 2 | 3;
  seed: number;
  roundIndex: number;
  streakBias?: number;
}): {
  rivalQ: number;
  rivalDurationSec: number;
  rivalCleanliness: number;
  appliedSkillScale: number;
} {
  const recent = params.recentPlayerQ.slice(-RIVAL_BALANCE.recentHistoryWindow);
  const playerAvgQ =
    recent.length > 0
      ? recent.reduce((acc, val) => acc + val, 0) / recent.length
      : 78;

  // Rubber-banding lembut dalam rentang 85..105% terhadap performa terbaru pemain
  // agar pemula tetap punya peluang nyata (25-45%), biasa berimbang (40-60%), ahli unggul adil (55-75%)
  const clampedPlayerQ = clamp(playerAvgQ, 55, 95);
  const desiredScale = 1.016 - (clampedPlayerQ - 64) * 0.0009;
  const skillScale = clamp(
    desiredScale + (params.streakBias ?? 0),
    RIVAL_BALANCE.rubberBandMin,
    RIVAL_BALANCE.rubberBandMax
  );

  const meta = RIVAL_PROFILE_META[params.style];
  const rng = createSeededRng(
    params.seed + (params.roundIndex + 1) * 313 + meta.id.length * 41
  );
  // Box-Muller ringan via jumlah 2 uniform untuk variasi normal-halus terpusat di 0
  const centeredNoise = (rng() + rng() - 1) * meta.jitterSpread;
  const speedNoise = (rng() + rng() - 1) * 2.6;

  const rawQ = clampedPlayerQ * skillScale + meta.qOffset + centeredNoise;
  const rivalQ = Math.round(clamp(rawQ, 48, 97) * 10) / 10;

  const diffOffset = params.difficulty === 1 ? -1.5 : params.difficulty === 3 ? 1.0 : 0;
  const baseDur = clamp(24.2 + (78 - clampedPlayerQ) * 0.5 + diffOffset, 16, 35);
  const rawDur = baseDur * meta.durationScale + speedNoise;
  const rivalDurationSec = Math.round(clamp(rawDur, 10, 48) * 10) / 10;

  const rawClean =
    clamp(78 + (clampedPlayerQ - 60) * 0.52, 76, 96) +
    meta.cleanOffset +
    (rng() - 0.5) * 4;
  const rivalCleanliness = Math.round(clamp(rawClean, 65, 100));

  return {
    rivalQ,
    rivalDurationSec,
    rivalCleanliness,
    appliedSkillScale: Math.round(skillScale * 1000) / 1000,
  };
}

/**
 * Menghasilkan jejak kursor hantu sintetis untuk Bang Jarot agar kompatibel dengan MiniGameShell & GhostReplayData.
 */
export function generateSyntheticRivalGhost(params: {
  seed: number;
  moduleType: MiniGameType;
  variant: string;
  rivalQ: number;
  rivalDurationSec: number;
  recordedAtDay: number;
}): GhostReplayData {
  const rng = createSeededRng(params.seed + params.moduleType.length * 131 + 4099);
  const totalMs = Math.max(4000, Math.round(params.rivalDurationSec * 1000));
  const stepMs = 300;
  const stepCount = clamp(Math.floor(totalMs / stepMs), 12, 110);

  const samples: GhostSample[] = [];
  let cx = 120 + Math.round(rng() * 240);
  let cy = 80 + Math.round(rng() * 90);

  for (let i = 0; i < stepCount; i += 1) {
    const dtMs = i === 0 ? 0 : Math.round(totalMs / stepCount);
    const angle = rng() * Math.PI * 2;
    const dist = 16 + rng() * 44;
    cx = clamp(Math.round(cx + Math.cos(angle) * dist), 36, 444);
    cy = clamp(Math.round(cy + Math.sin(angle) * dist), 32, 218);

    const event =
      i === 1
        ? 'DOWN'
        : i === stepCount - 1
          ? 'UP'
          : i % 5 === 0
            ? 'SNAP'
            : i % 4 === 0
              ? 'ROTATE'
              : 'MOVE';

    samples.push({ dtMs, x: cx, y: cy, event });
  }

  return {
    version: 1,
    seed: params.seed,
    moduleType: params.moduleType,
    variant: params.variant || 'CLASSIC',
    accuracy: Math.round(clamp(params.rivalQ, 0, 100)),
    durationMs: totalMs,
    flawless: params.rivalQ >= 95,
    recordedAtDay: params.recordedAtDay,
    samples,
  };
}

export function buildRivalGhostForRound(params: {
  roundSpec: RivalMatchRoundSpec;
  recentPlayerQ: readonly number[];
  style: RivalStyleProfile;
  recordedAtDay: number;
  streakBias?: number;
}): {
  target: ReturnType<typeof computeAdaptiveJarotTarget>;
  ghost: GhostReplayData;
} {
  const target = computeAdaptiveJarotTarget({
    recentPlayerQ: params.recentPlayerQ,
    style: params.style,
    difficulty: params.roundSpec.difficulty,
    seed: params.roundSpec.seed,
    roundIndex: params.roundSpec.roundIndex,
    streakBias: params.streakBias,
  });
  const ghost = generateSyntheticRivalGhost({
    seed: params.roundSpec.seed,
    moduleType: params.roundSpec.moduleType,
    variant: params.roundSpec.variant,
    rivalQ: target.rivalQ,
    rivalDurationSec: target.rivalDurationSec,
    recordedAtDay: params.recordedAtDay,
  });
  return { target, ghost };
}

export function scoreAndCompareRivalRound(params: {
  roundSpec: RivalMatchRoundSpec;
  playerQ: number;
  playerDurationSec: number;
  playerCleanliness: number;
  recentPlayerQ: readonly number[];
  style: RivalStyleProfile;
  recordedAtDay: number;
  streakBias?: number;
}): { comparison: RivalRoundComparison; rivalGhost: GhostReplayData } {
  const { target, ghost } = buildRivalGhostForRound({
    roundSpec: params.roundSpec,
    recentPlayerQ: params.recentPlayerQ,
    style: params.style,
    recordedAtDay: params.recordedAtDay,
    streakBias: params.streakBias,
  });

  const playerScore = computeRivalRoundScore({
    q: params.playerQ,
    durationSec: params.playerDurationSec,
    cleanliness: params.playerCleanliness,
    difficulty: params.roundSpec.difficulty,
  });
  const rivalScore = computeRivalRoundScore({
    q: target.rivalQ,
    durationSec: target.rivalDurationSec,
    cleanliness: target.rivalCleanliness,
    difficulty: params.roundSpec.difficulty,
  });

  const winner: RivalRoundComparison['winner'] =
    Math.abs(playerScore - rivalScore) < 0.05
      ? 'DRAW'
      : playerScore > rivalScore
        ? 'PLAYER'
        : 'RIVAL';

  return {
    comparison: {
      roundIndex: params.roundSpec.roundIndex,
      moduleType: params.roundSpec.moduleType,
      playerQ: Math.round(params.playerQ * 10) / 10,
      playerDurationSec: Math.round(params.playerDurationSec * 10) / 10,
      playerCleanliness: Math.round(params.playerCleanliness),
      playerScore,
      rivalQ: target.rivalQ,
      rivalDurationSec: target.rivalDurationSec,
      rivalCleanliness: target.rivalCleanliness,
      rivalScore,
      winner,
      rivalGhostSamples: ghost.samples.slice(0, 48),
    },
    rivalGhost: ghost,
  };
}

export function resolveSeasonTitleFromWins(wins: number): RivalSeasonTitle {
  if (wins >= 5) return 'TAK_TERTANDINGI';
  if (wins >= 4) return 'SETARA';
  if (wins >= 3) return 'PENANTANG';
  return 'NONE';
}

export interface EvaluatedRivalMatchResult {
  nextRivalState: RivalRuntimeState;
  record: RivalMatchRecord;
  xpGain: number;
  trophyGranted: string | null;
  memoryUnlockedId: string | null;
  stickerUnlockedId: string | null;
  trialTechniqueGranted: boolean;
  finishedSeasonTitle: RivalSeasonTitle | null;
}

/**
 * Mengevaluasi hasil akhir 3 ronde Lomba Servis tanpa hukuman uang/reputasi/stok.
 * Baik menang maupun kalah selalu membuka apresiasi dan hadiah berguna.
 */
export function evaluateRivalMatchOutcome(params: {
  stateBefore: RivalRuntimeState;
  rounds: readonly RivalRoundComparison[];
  style: RivalStyleProfile;
  day: number;
  seed: number;
  isSeasonMatch: boolean;
}): EvaluatedRivalMatchResult {
  const playerWins = params.rounds.filter((r) => r.winner === 'PLAYER').length;
  const rivalWins = params.rounds.filter((r) => r.winner === 'RIVAL').length;
  const overallWinner: RivalMatchRecord['overallWinner'] =
    playerWins > rivalWins
      ? 'PLAYER'
      : rivalWins > playerWins
        ? 'RIVAL'
        : 'DRAW';

  const nextPlayed = params.stateBefore.matchesPlayed + 1;
  const nextWon = params.stateBefore.matchesWon + (overallWinner === 'PLAYER' ? 1 : 0);
  const nextLost = params.stateBefore.matchesLost + (overallWinner === 'RIVAL' ? 1 : 0);

  const avgPlayerRoundQ =
    params.rounds.length > 0
      ? Math.round(
          (params.rounds.reduce((sum, r) => sum + r.playerQ, 0) / params.rounds.length) * 10
        ) / 10
      : 75;
  const nextRecentPlayerQ = [
    ...params.stateBefore.recentPlayerQ,
    avgPlayerRoundQ,
  ].slice(-RIVAL_BALANCE.recentHistoryWindow);

  let trophyGranted: string | null = null;
  let memoryUnlockedId: string | null = null;
  let stickerUnlockedId: string | null = null;
  let trialTechniqueGranted = false;
  let rewardLabel = '';

  const nextTrophies = [...params.stateBefore.trophiesUnlocked];
  let nextTrialTechId = params.stateBefore.trialTechniqueId;
  let nextTrialExpires = params.stateBefore.trialTechniqueExpiresDay;

  if (overallWinner === 'PLAYER') {
    const candidateTrophy =
      nextWon === 1
        ? 'piala_gang_jarot_1'
        : nextWon >= 3
          ? 'piala_gang_jarot_serangkai'
          : `piala_gang_jarot_${nextWon}`;
    if (!nextTrophies.includes(candidateTrophy)) {
      nextTrophies.push(candidateTrophy);
      trophyGranted = candidateTrophy;
    }
    memoryUnlockedId = nextWon === 1 ? 'mem_jarot_lomba_perdana' : 'mem_jarot_tanding_ulang';
    stickerUnlockedId = 'acc_lencana_jarot';
    rewardLabel = `Menang ${playerWins}-${rivalWins}: Piala Gang + +${RIVAL_BALANCE.winXpBonus} XP + Pin & Kenangan`;
  } else {
    trialTechniqueGranted = true;
    nextTrialTechId = JAROT_TRIAL_TECHNIQUE_ID;
    nextTrialExpires = params.day + 1;
    memoryUnlockedId = 'mem_jarot_tips_kalah';
    rewardLabel = `${overallWinner === 'DRAW' ? 'Seri' : 'Kalah Terhormat'} ${playerWins}-${rivalWins}: Teknik Uji Coba "Saran dari Jarot" (1 hari) + +${RIVAL_BALANCE.loseXpBonus} XP`;
  }

  let seasonActive = params.stateBefore.seasonActive;
  let seasonMatchesPlayed = params.stateBefore.seasonMatchesPlayed;
  let seasonWins = params.stateBefore.seasonWins;
  let seasonCompletedCount = params.stateBefore.seasonCompletedCount;
  let seasonTitle = params.stateBefore.seasonTitle;
  let finishedSeasonTitle: RivalSeasonTitle | null = null;

  if (params.isSeasonMatch && seasonActive) {
    seasonMatchesPlayed += 1;
    if (overallWinner === 'PLAYER') seasonWins += 1;
    if (seasonMatchesPlayed >= RIVAL_BALANCE.seasonTargetMatches) {
      const earnedTitle = resolveSeasonTitleFromWins(seasonWins);
      if (SEASON_TITLE_ORDER[earnedTitle] > SEASON_TITLE_ORDER[seasonTitle]) {
        seasonTitle = earnedTitle;
      }
      finishedSeasonTitle = earnedTitle;
      seasonActive = false;
      seasonCompletedCount += 1;
      rewardLabel += ` · Musim selesai (${RIVAL_SEASON_TITLE_LABELS[earnedTitle]})`;
    }
  }

  const record: RivalMatchRecord = {
    id: `rival_${params.day}_${nextPlayed}_${params.seed % 1000}`,
    day: params.day,
    rivalStyle: params.style,
    rounds: [...params.rounds],
    playerWins,
    rivalWins,
    overallWinner,
    isSeasonMatch: params.isSeasonMatch && params.stateBefore.seasonActive,
    rewardLabel,
  };

  const nextArcStage: 0 | 1 | 2 | 3 =
    nextPlayed >= 3 && (nextWon >= 1 || seasonCompletedCount > 0)
      ? 3
      : nextPlayed >= 2
        ? 2
        : 1;

  const nextRivalState: RivalRuntimeState = {
    ...params.stateBefore,
    introduced: true,
    arcStage: Math.max(params.stateBefore.arcStage, nextArcStage) as 0 | 1 | 2 | 3,
    affinity: Math.min(10, params.stateBefore.affinity + 1),
    matchesPlayed: nextPlayed,
    matchesWon: nextWon,
    matchesLost: nextLost,
    recentPlayerQ: nextRecentPlayerQ,
    lastMatchDay: params.day,
    seasonActive,
    seasonMatchesPlayed,
    seasonWins,
    seasonCompletedCount,
    seasonTitle,
    trophiesUnlocked: nextTrophies,
    trialTechniqueId: nextTrialTechId,
    trialTechniqueExpiresDay: nextTrialExpires,
    matchHistory: [record, ...params.stateBefore.matchHistory].slice(0, 30),
  };

  return {
    nextRivalState,
    record,
    xpGain:
      overallWinner === 'PLAYER'
        ? RIVAL_BALANCE.winXpBonus
        : RIVAL_BALANCE.loseXpBonus,
    trophyGranted,
    memoryUnlockedId,
    stickerUnlockedId,
    trialTechniqueGranted,
    finishedSeasonTitle,
  };
}

export function pickNextJarotArcNode(params: {
  matchesPlayed: number;
  matchesWon: number;
  seasonCompletedCount: number;
  storyFlags: Record<string, boolean>;
}): 'jarot_arc_1' | 'jarot_arc_2' | 'jarot_arc_3' | null {
  if (!params.storyFlags.Jarot_Arc1Done && params.matchesPlayed >= 1) {
    return 'jarot_arc_1';
  }
  if (!params.storyFlags.Jarot_Arc2Done && params.matchesPlayed >= 2) {
    return 'jarot_arc_2';
  }
  if (
    !params.storyFlags.Jarot_Arc3Done &&
    params.matchesPlayed >= 3 &&
    (params.matchesWon >= 1 || params.seasonCompletedCount >= 1)
  ) {
    return 'jarot_arc_3';
  }
  return null;
}

export function composeJarotAtmosphereReaction(params: {
  ambienceScore: number;
  gangWarmth: number;
  etalaseCount: number;
}): string {
  if (params.etalaseCount >= 2) {
    return '"Waduh, kilau Pusaka di etalasemu kelihatan sampai teras bengkel saya, Kawan!"';
  }
  if (params.ambienceScore >= 75 && params.gangWarmth >= 15) {
    return '"Suasana tokomu hangat betul malam ini — bahkan tetangga ujung gang ikut betah mampir."';
  }
  if (params.ambienceScore >= 50) {
    return '"Cahaya amber dan musikmu bikin hujan tengah malam ini tidak terasa dingin lagi."';
  }
  return '"Ayo panaskan solder! Kalau butuh kawan adu cepat atau komponen kilat, tengok saja seberang jalan."';
}

export type SimulatedPlayerSkillTier = 'pemula' | 'biasa' | 'ahli';

/**
 * Simulasi deterministik 1.000 pertandingan adaptif untuk memastikan keadilan rubber-banding:
 * pemula menang 25–45%, biasa menang 40–60%, ahli menang 55–75%, serta bebas rentetan ekstrem.
 */
export function simulateRivalMatchSeries(
  tier: SimulatedPlayerSkillTier,
  matchCount = 1000,
  baseSeed = 202607
): {
  tier: SimulatedPlayerSkillTier;
  matchCount: number;
  wins: number;
  losses: number;
  draws: number;
  winRate: number;
  maxConsecutiveWins: number;
  maxConsecutiveLosses: number;
} {
  const rng = createSeededRng(baseSeed + tier.length * 1009);
  const profileByTier: Record<
    SimulatedPlayerSkillTier,
    { qMean: number; qSpread: number; durMean: number; cleanMean: number }
  > = {
    pemula: { qMean: 66, qSpread: 6.5, durMean: 30.5, cleanMean: 82 },
    biasa: { qMean: 78, qSpread: 5.5, durMean: 24.5, cleanMean: 88 },
    ahli: { qMean: 89, qSpread: 4.5, durMean: 18.0, cleanMean: 94 },
  };
  const cfg = profileByTier[tier];

  let recentPlayerQ: number[] = [cfg.qMean];
  let wins = 0;
  let losses = 0;
  let draws = 0;
  let curWinStreak = 0;
  let curLossStreak = 0;
  let maxConsecutiveWins = 0;
  let maxConsecutiveLosses = 0;

  for (let m = 0; m < matchCount; m += 1) {
    const day = 8 + m;
    const style = pickRivalStyleForDay(baseSeed, day, m);
    const rounds = generateRivalMatchRounds(baseSeed, day, m, tier === 'ahli' ? 6 : 3);
    // Stabilizer lembut agar kekalahan/kemenangan beruntun panjang diredam dalam batas rubber-band
    const streakBias =
      curLossStreak >= 3
        ? -0.025
        : curWinStreak >= 3
          ? 0.025
          : clamp((curWinStreak - curLossStreak) * 0.008, -0.02, 0.02);

    const compared: RivalRoundComparison[] = [];
    for (const round of rounds) {
      const qNoise = (rng() + rng() - 1) * cfg.qSpread;
      const dNoise = (rng() + rng() - 1) * 3.0;
      const playerQ = clamp(cfg.qMean + qNoise, 40, 100);
      const playerDurationSec = clamp(cfg.durMean + dNoise, 9, 48);
      const playerCleanliness = clamp(cfg.cleanMean + (rng() - 0.5) * 6, 60, 100);

      const { comparison } = scoreAndCompareRivalRound({
        roundSpec: round,
        playerQ,
        playerDurationSec,
        playerCleanliness,
        recentPlayerQ,
        style,
        recordedAtDay: day,
        streakBias,
      });
      compared.push(comparison);
    }

    const pWins = compared.filter((r) => r.winner === 'PLAYER').length;
    const rWins = compared.filter((r) => r.winner === 'RIVAL').length;
    const avgQ =
      compared.reduce((s, r) => s + r.playerQ, 0) / Math.max(1, compared.length);
    recentPlayerQ = [...recentPlayerQ, avgQ].slice(-RIVAL_BALANCE.recentHistoryWindow);

    if (pWins > rWins) {
      wins += 1;
      curWinStreak += 1;
      curLossStreak = 0;
      if (curWinStreak > maxConsecutiveWins) maxConsecutiveWins = curWinStreak;
    } else if (rWins > pWins) {
      losses += 1;
      curLossStreak += 1;
      curWinStreak = 0;
      if (curLossStreak > maxConsecutiveLosses) maxConsecutiveLosses = curLossStreak;
    } else {
      draws += 1;
      curWinStreak = 0;
      curLossStreak = 0;
    }
  }

  return {
    tier,
    matchCount,
    wins,
    losses,
    draws,
    winRate: wins / matchCount,
    maxConsecutiveWins,
    maxConsecutiveLosses,
  };
}
