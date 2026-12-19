import { EXHIBITION_BALANCE } from '../data/balance';
import {
  composeExhibitionGuestComment,
  EXHIBITION_GUESTS,
  EXHIBITION_RIBBON_META,
  EXHIBITION_THEMES,
  EXHIBITION_THEMES_BY_ID,
} from '../data/exhibitionTaste';
import { HEIRLOOMS_BY_ID } from '../data/heirlooms';
import { FESTIVALS_BY_ID } from '../data/festivals';
import {
  ExhibitionGuestSpec,
  ExhibitionResultEntry,
  ExhibitionRibbonId,
  ExhibitionSlotItem,
  ExhibitionThemeSpec,
  GameState,
  GangSpotId,
  PhotoMetadata,
} from '../types/game';
import { clamp } from '../utils/math';
import { createSeededRng } from '../utils/rng';

/**
 * Mengumpulkan semua kandidat karya milik pemain yang layak dipajang di Pameran Gang:
 * Rakitan bermutu, Pusaka Istimewa/terpugar, Kaset buatan sendiri, Foto, dan Pesanan Khusus >= 4 bintang.
 */
export function collectEligibleExhibitionItems(
  state: GameState,
  savedPhotos: readonly PhotoMetadata[] = []
): ExhibitionSlotItem[] {
  const candidates: ExhibitionSlotItem[] = [];
  let idx = 0;

  // 1. Rakitan Bangku Proyek (Karya Sendiri bermutu Bagus / Istimewa / >= 60)
  for (const c of state.craftedItems ?? []) {
    if (c.qualityScore < 60 && c.qualityTier === 'BIASA') continue;
    const tags = ['rakitan', 'kreatif', c.qualityTier === 'ISTIMEWA' ? 'presisi' : 'hangat'];
    if (c.mod === 'STIKER_KUSTOM') tags.push('stiker', 'nyeleneh');
    if (c.mod === 'LED_WARNA') tags.push('lampu', 'neon');
    if (c.name.toLowerCase().includes('kucing')) tags.push('baut', 'komedi');
    candidates.push({
      slotIndex: idx++,
      kind: 'CRAFT',
      refId: c.uid,
      title: `${c.name} (${c.qualityTier})`,
      baseQualityScore: clamp(c.qualityScore, 62, 98),
      tags: Array.from(new Set(tags)),
    });
  }

  // 2. Pusaka Selesai / Etalase
  const shownHeirloomIds = new Set<string>([
    ...(state.etalaseHeirloomIds ?? []),
    ...Object.values(state.heirlooms ?? {})
      .filter((h) => h.status === 'COMPLETED' || h.completedDay !== null)
      .map((h) => h.heirloomId),
  ]);
  for (const hId of shownHeirloomIds) {
    const hState = state.heirlooms?.[hId];
    const spec = HEIRLOOMS_BY_ID[hId];
    if (!spec) continue;
    const tags = ['pusaka', 'antik', 'kilau', 'presisi', 'etalase'];
    if (spec.id.includes('radio') || spec.id.includes('gramofon')) {
      tags.push('audio', 'analog', 'radio');
    }
    candidates.push({
      slotIndex: idx++,
      kind: 'HEIRLOOM',
      refId: spec.id,
      title: spec.name,
      baseQualityScore: clamp(Math.round(hState?.lusterScore ?? 85), 70, 100),
      tags: Array.from(new Set(tags)),
    });
  }

  // 3. Mixtape Kaset Buatan Sendiri
  for (const tape of state.tapesOwned ?? []) {
    const tags = ['kaset', 'audio', 'musik', 'analog', 'lo_fi'];
    if (tape.params.mood === 'HANGAT') tags.push('hangat');
    if (tape.params.mood === 'SENDU') tags.push('sendu', 'nostalgia', 'hujan');
    if (tape.params.mood === 'MISTERIUS') tags.push('malam', 'neon');
    if (tape.params.rainLevel >= 2) tags.push('hujan');
    if (tape.stickerId) tags.push('stiker');
    candidates.push({
      slotIndex: idx++,
      kind: 'TAPE',
      refId: tape.id,
      title: `Kaset: ${tape.title}`,
      baseQualityScore: clamp(
        74 + tape.params.melodyDensity * 5 + (tape.params.hasMiraGuitarLayer ? 7 : 0),
        70,
        96
      ),
      tags: Array.from(new Set(tags)),
    });
  }

  // 4. Foto Mode Foto
  for (const photo of savedPhotos) {
    const tags = ['foto', ...photo.tags];
    candidates.push({
      slotIndex: idx++,
      kind: 'PHOTO',
      refId: photo.id,
      title: photo.caption.trim() || `Potret ${photo.angle}`,
      baseQualityScore: clamp(76 + (photo.bautPresent ? 8 : 0) + (photo.stickers.length > 0 ? 4 : 0), 72, 95),
      tags: Array.from(new Set(tags)),
    });
  }

  // 5. Pesanan Khusus >= 4 bintang (riwayat selesai atau pesanan aktif siap bintang >= 4)
  for (const rec of state.commissionHistory ?? []) {
    if (rec.stars >= 4) {
      candidates.push({
        slotIndex: idx++,
        kind: 'COMMISSION',
        refId: rec.id,
        title: `Pesanan: ${rec.title}`,
        baseQualityScore: clamp(rec.stars * 19 + 12, 74, 98),
        tags: ['pesanan', 'praktis', 'kuat', 'hangat', 'kreatif'],
      });
    }
  }

  return candidates;
}

export function isExhibitionDueForMilestone(state: GameState): {
  ready: boolean;
  reason: string;
} {
  const lastDay = state.exhibitionState?.lastHeldDay ?? 0;
  if (state.day < 5 && !state.endlessMode) {
    return {
      ready: true, // Pameran selalu dapat dibuka kapan saja atas permintaan pemain
      reason: 'Pameran Gang dapat digelar kapan pun saat kamu siap memajang karya.',
    };
  }
  if (state.day === 14 && lastDay < 14) {
    return {
      ready: true,
      reason: 'Penutup dua minggu di gang selatan — saat tepat menggelar Pameran Gang!',
    };
  }
  if (state.endlessMode && state.day > 14 && state.day % EXHIBITION_BALANCE.endlessCycleDays === 0 && lastDay !== state.day) {
    return {
      ready: true,
      reason: `Siklus ${EXHIBITION_BALANCE.endlessCycleDays} hari Mode Santai: Pameran Gang kembali menanti karyamu!`,
    };
  }
  if ((state.seasonsProgress?.completedSeasons.length ?? 0) > (state.exhibitionState?.exhibitionsHeld ?? 0)) {
    return {
      ready: true,
      reason: 'Akhir Musim Gang tiba! Warga ingin melihat karya terbaikmu di panel pameran.',
    };
  }
  return {
    ready: true,
    reason: 'Pameran sukarela siap digelar kapan saja tanpa batas waktu.',
  };
}

export function pickExhibitionGuests(
  state: GameState,
  theme: ExhibitionThemeSpec,
  seed: number
): ExhibitionGuestSpec[] {
  const rng = createSeededRng(seed + state.day * 71 + theme.id.length * 43);
  const wantCount =
    EXHIBITION_BALANCE.guestsPerExhibitionMin +
    (rng() > 0.45 ? 1 : 0);

  // Beri peluang hadir lebih tinggi untuk tokoh utama ber-affinity >= 4 atau warga akrab
  const weighted = EXHIBITION_GUESTS.map((g) => {
    let w = 1.0;
    if (g.customerId) {
      const aff = state.customers[g.customerId]?.affinity ?? 0;
      if (aff >= 4) w += 0.65;
    }
    const overlap = g.likedTags.filter((t) => theme.preferredTags.includes(t)).length;
    w += overlap * 0.45;
    return { guest: g, weight: w };
  });

  const chosen: ExhibitionGuestSpec[] = [];
  const pool = [...weighted];
  while (chosen.length < wantCount && pool.length > 0) {
    const totalW = pool.reduce((s, x) => s + x.weight, 0);
    let r = rng() * totalW;
    let pickIdx = 0;
    for (let i = 0; i < pool.length; i += 1) {
      r -= pool[i].weight;
      if (r <= 0) {
        pickIdx = i;
        break;
      }
    }
    chosen.push(pool[pickIdx].guest);
    pool.splice(pickIdx, 1);
  }

  return chosen;
}

export function scoreExhibitionSlotForGuest(params: {
  slot: ExhibitionSlotItem;
  guest: ExhibitionGuestSpec;
  theme: ExhibitionThemeSpec;
  shopThemeTagMatches: boolean;
  mixtapeMoodMatch: boolean;
}): { score: number; stars: 1 | 2 | 3 | 4 | 5 } {
  const { slot, guest, theme } = params;
  const tagSet = new Set(slot.tags.map((t) => t.toLowerCase()));

  const themeOverlap = theme.preferredTags.filter((t) => tagSet.has(t)).length;
  const themeBonus = Math.min(
    EXHIBITION_BALANCE.themeBonusMax,
    themeOverlap * 5 + (params.mixtapeMoodMatch ? 5 : 0) + (params.shopThemeTagMatches ? 4 : 0)
  );

  const likedMatches = guest.likedTags.filter((t) => tagSet.has(t)).length;
  const dislikedMatches = guest.dislikedTags.filter((t) => tagSet.has(t)).length;

  const rarityBoost =
    slot.kind === 'HEIRLOOM' ? (guest.prefersRarityWeight - 1) * 14 : 0;
  const quirkBoost =
    tagSet.has('nyeleneh') || tagSet.has('stiker') || tagSet.has('baut')
      ? (guest.prefersQuirkWeight - 1) * 14
      : 0;
  const neatBoost =
    slot.baseQualityScore >= 85 ? (guest.prefersNeatnessWeight - 1) * 12 : 0;

  const raw =
    slot.baseQualityScore * 0.78 +
    themeBonus * 0.85 +
    likedMatches * 4.5 -
    dislikedMatches * 3.5 +
    rarityBoost +
    quirkBoost +
    neatBoost;

  const score = Math.round(clamp(raw, 45, 100) * 10) / 10;
  const stars: 1 | 2 | 3 | 4 | 5 =
    score >= 92 ? 5 : score >= 82 ? 4 : score >= 70 ? 3 : score >= 58 ? 2 : 1;
  return { score, stars };
}

export function pickRibbonForExhibition(
  slots: readonly ExhibitionSlotItem[],
  avgScore: number
): ExhibitionRibbonId {
  const quirkyCount = slots.filter((s) =>
    s.tags.some((t) => t === 'nyeleneh' || t === 'stiker' || t === 'baut' || t === 'komedi')
  ).length;
  const warmCount = slots.filter((s) =>
    s.tags.some((t) => t === 'hangat' || t === 'hujan' || t === 'kaset' || t === 'nostalgia')
  ).length;
  const neatCount = slots.filter((s) => s.baseQualityScore >= 88).length;

  if (neatCount >= Math.max(2, Math.ceil(slots.length / 2)) && avgScore >= 84) {
    return 'PALING_TELITI';
  }
  if (quirkyCount >= Math.max(2, Math.ceil(slots.length / 2))) {
    return 'PALING_NYELENEH';
  }
  if (warmCount >= 2) {
    return 'PALING_HANGAT';
  }
  return 'PILIHAN_PENGUNJUNG';
}

export interface EvaluatedExhibitionOutcome {
  entry: ExhibitionResultEntry;
  ambienceTempBonus: number;
  warmthSpots: GangSpotId[];
  xpGain: number;
  ladderPointsGain: number;
  cosmeticUnlockedId: string | null;
  memoryUnlockedId: string | null;
  rewardSummary: string;
}

/**
 * Mengevaluasi pameran 1–6 slot secara deterministik dan ramah tanpa eksploit uang.
 */
export function evaluateExhibitionShow(params: {
  state: GameState;
  themeId: string;
  slots: readonly ExhibitionSlotItem[];
  seed?: number;
}): EvaluatedExhibitionOutcome {
  const resolvedSeed = params.seed ?? params.state.seed + params.state.day * 313;
  const theme =
    EXHIBITION_THEMES_BY_ID[params.themeId] ?? EXHIBITION_THEMES[0];
  const validSlots = params.slots
    .slice(0, EXHIBITION_BALANCE.maxSlots)
    .map((s, idx) => ({ ...s, slotIndex: idx }));

  const guests = pickExhibitionGuests(params.state, theme, resolvedSeed);
  const activeTape = params.state.activeTapeId
    ? params.state.tapesOwned.find((t) => t.id === params.state.activeTapeId)
    : undefined;
  const mixtapeMoodMatch = Boolean(
    activeTape && theme.suggestedMoods.includes(activeTape.params.mood)
  );
  const shopThemeTagMatches = validSlots.some((sl) =>
    sl.tags.some(
      (t) =>
        (params.state.shopTheme === 'AMBER_KLASIK' && t === 'amber') ||
        (params.state.shopTheme === 'NEON_BASAH' && t === 'neon') ||
        (params.state.shopTheme === 'PANGGUNG_LOFI' && t === 'kaset')
    )
  );

  const slotReviews: ExhibitionResultEntry['slotReviews'] = [];
  let totalScore = 0;
  const usedComments = new Set<string>();

  for (let i = 0; i < validSlots.length; i += 1) {
    const slot = validSlots[i];
    const guest = guests[i % guests.length] ?? EXHIBITION_GUESTS[0];
    const evalSlot = scoreExhibitionSlotForGuest({
      slot,
      guest,
      theme,
      shopThemeTagMatches,
      mixtapeMoodMatch,
    });
    totalScore += evalSlot.score;

    let comment = composeExhibitionGuestComment({
      guest,
      item: slot,
      theme,
      stars: evalSlot.stars,
      seed: resolvedSeed + i * 97,
    });
    let salt = 1;
    while (usedComments.has(comment) && salt < 12) {
      comment = composeExhibitionGuestComment({
        guest,
        item: slot,
        theme,
        stars: evalSlot.stars,
        seed: resolvedSeed + i * 97 + salt * 733,
      });
      salt += 1;
    }
    usedComments.add(comment);

    slotReviews.push({
      slotIndex: slot.slotIndex,
      title: slot.title,
      guestName: guest.name,
      stars: evalSlot.stars,
      comment,
    });
  }

  const rawAvg =
    validSlots.length > 0
      ? Math.round((totalScore / validSlots.length) * 10) / 10
      : 0;
  const activeFestSpec = params.state.festivalState?.activeFestivalId
    ? FESTIVALS_BY_ID[params.state.festivalState.activeFestivalId]
    : null;
  const festExhibitionBonus =
    activeFestSpec && activeFestSpec.suggestedThemeId === params.state.shopTheme ? 5 : 0;
  const avgScore = clamp(rawAvg + festExhibitionBonus, 0, 100);
  const ribbonId = pickRibbonForExhibition(validSlots, avgScore);
  const ribbonMeta = EXHIBITION_RIBBON_META[ribbonId];

  // Hadiah tanpa uang eksploit: XP, Poin Tangga, Kehangatan Gang (2 titik), Suasana sementara
  const rng = createSeededRng(resolvedSeed + 557);
  const allSpots: GangSpotId[] = [
    'kedai_sari',
    'pos_ronda',
    'warung_rokok',
    'kios_fotokopi',
    'bengkel_motor',
    'rumah_hendra',
    'kos_mira',
    'menara_raka',
    'bengkel_jarot',
  ];
  const warmthSpots = [...allSpots]
    .sort(() => rng() - 0.5)
    .slice(0, EXHIBITION_BALANCE.gangWarmthBonusSpots);

  const prevHeld = params.state.exhibitionState?.exhibitionsHeld ?? 0;
  const cosmeticUnlockedId = prevHeld === 0 ? 'acc_pin_pameran' : null;
  const xpGain = Math.round(14 + avgScore * 0.16);
  const ladderPointsGain = 15 + Math.floor(avgScore / 20);
  const rewardLabel = `${ribbonMeta.label} · +${xpGain} XP · +${EXHIBITION_BALANCE.ambienceTemporaryBonus} Suasana · Kehangatan ${warmthSpots.length} sudut gang`;

  const entry: ExhibitionResultEntry = {
    id: `exh_${params.state.day}_${prevHeld + 1}_${resolvedSeed % 1000}`,
    dayHeld: params.state.day,
    themeId: theme.id,
    themeTitle: theme.title,
    itemsCount: validSlots.length,
    avgScore,
    ribbonId,
    ribbonLabel: ribbonMeta.label,
    guestsNames: guests.map((g) => g.name),
    slotReviews,
    rewardLabel,
  };

  return {
    entry,
    ambienceTempBonus: EXHIBITION_BALANCE.ambienceTemporaryBonus,
    warmthSpots,
    xpGain,
    ladderPointsGain,
    cosmeticUnlockedId,
    memoryUnlockedId: prevHeld === 0 ? 'mem_exhibition_perdana' : null,
    rewardSummary: rewardLabel,
  };
}
