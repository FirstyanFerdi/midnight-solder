import { EASTER_EGG_BALANCE } from '../data/balance';
import { EASTER_EGGS_BY_ID, EASTER_EGGS_CATALOG } from '../data/easterEggs';
import { GameState } from '../types/game';

export interface EasterEggAwardResult {
  newlyFoundIds: string[];
  nextFoundIds: string[];
  ladderBonusAdded: number;
  notificationText: string | null;
}

/**
 * Mencoba membuka satu Easter Egg aksi langsung (klik papan neon, usap Baut, ganti nama alat, dll.)
 * dengan idempotensi penuh dan tanpa penalti.
 */
export function tryTriggerActionEasterEgg(
  currentFound: readonly string[],
  eggId: string
): EasterEggAwardResult {
  const def = EASTER_EGGS_BY_ID[eggId];
  if (!def || currentFound.includes(eggId)) {
    return {
      newlyFoundIds: [],
      nextFoundIds: [...currentFound],
      ladderBonusAdded: 0,
      notificationText: null,
    };
  }
  const currentBonus = Math.min(
    EASTER_EGG_BALANCE.maxTotalLadderBonus,
    currentFound.length * EASTER_EGG_BALANCE.ladderBonusPerEgg
  );
  const nextFoundIds = [...currentFound, eggId];
  const nextBonus = Math.min(
    EASTER_EGG_BALANCE.maxTotalLadderBonus,
    nextFoundIds.length * EASTER_EGG_BALANCE.ladderBonusPerEgg
  );
  return {
    newlyFoundIds: [eggId],
    nextFoundIds,
    ladderBonusAdded: Math.max(0, nextBonus - currentBonus),
    notificationText: `Rahasia Gang Terungkap — ${def.title}: "${def.discoveryText}" (+${def.ladderBonus} Poin Tangga)`,
  };
}

/**
 * Mengevaluasi kondisi pasif dari state game nyata untuk seluruh Easter Egg berbasis milestone/kombinasi.
 */
export function evaluatePassiveEasterEggs(
  state: Pick<
    GameState,
    | 'easterEggsFound'
    | 'weather'
    | 'clockMinutes'
    | 'flow'
    | 'ambienceScore'
    | 'selectedTrack'
    | 'ownedUpgrades'
    | 'radioState'
    | 'heirlooms'
    | 'etalaseHeirloomIds'
    | 'activeHeirloomIds'
    | 'customers'
    | 'freeCoffeeUsedTonight'
    | 'displayShelf'
    | 'craftedItems'
    | 'craftedAlbumIds'
    | 'featureTelemetry'
    | 'postcardsCollected'
    | 'lastOrderCleanliness'
    | 'toolLoadouts'
    | 'tapeGiftHistory'
  > & {
    examState?: GameState['examState'];
    layout?: GameState['layout'];
    researchState?: GameState['researchState'];
    festivalState?: GameState['festivalState'];
    classState?: GameState['classState'];
  },
  extra?: {
    lastQualityScore?: number;
    toolCustomName?: string;
    petCatAtCounter?: boolean;
    drankCoffee?: boolean;
  }
): EasterEggAwardResult {
  const foundSet = new Set(state.easterEggsFound ?? []);
  const newlyFoundIds: string[] = [];

  const grantIf = (id: string, condition: boolean) => {
    if (condition && !foundSet.has(id) && EASTER_EGGS_BY_ID[id]) {
      foundSet.add(id);
      newlyFoundIds.push(id);
    }
  };

  // 2. Baut tengah malam saat badai petir (>= 02:00 / clockMinutes >= 300)
  grantIf(
    'egg_baut_tengah_malam',
    Boolean(extra?.petCatAtCounter) &&
      state.ownedUpgrades.includes('kucing_baut') &&
      state.weather === 'THUNDERSTORM' &&
      state.clockMinutes >= 300
  );

  // 3. Stasiun Frekuensi K aktif saat badai atau mendekati 03:00
  grantIf(
    'egg_k_frekuensi',
    state.radioState.active &&
      state.radioState.stationId === 'FREKUENSI_K' &&
      (state.weather === 'THUNDERSTORM' || state.clockMinutes >= 330)
  );

  // 4. Stasiun Pak Hendra + Pusaka Radio Tabung Sultan aktif/di etalase
  grantIf(
    'egg_hendra_tabung',
    state.radioState.active &&
      state.radioState.stationId === 'STASIUN_HENDRA' &&
      (state.activeHeirloomIds.includes('heirloom_radio_sultan_1962') ||
        state.etalaseHeirloomIds.includes('heirloom_radio_sultan_1962'))
  );

  // 5. Mixtape Mira kecocokan tinggi (>= 75)
  grantIf(
    'egg_mira_gitar',
    (state.tapeGiftHistory ?? []).some((g) => g.recipientId === 'char_mira' && g.matchScore >= 75)
  );

  // 6. Sinyal Raka + Aliran >= 4
  grantIf(
    'egg_raka_sinyal',
    (state.customers.char_raka?.affinity ?? 0) >= 6 && state.flow >= 4
  );

  // 7. Bu Sari + kopi di malam hujan deras/badai
  grantIf(
    'egg_sari_kopi',
    (state.customers.char_sari?.affinity ?? 0) >= 8 &&
      (state.freeCoffeeUsedTonight || Boolean(extra?.drankCoffee)) &&
      (state.weather === 'HEAVY_RAIN' || state.weather === 'THUNDERSTORM')
  );

  // 8. Nama alat kustom mengandung "korslet"
  const anyToolHasKorslet =
    Boolean(extra?.toolCustomName && /korslet/i.test(extra.toolCustomName)) ||
    Object.values(state.toolLoadouts ?? {}).some((cfg) =>
      Boolean(cfg?.customName && /korslet/i.test(cfg.customName))
    );
  grantIf('egg_alat_korslet', anyToolHasKorslet);

  // 9. Kualitas tepat 69
  grantIf('egg_skor_unik_69', extra?.lastQualityScore === 69);

  // 10. Aliran 5 + Suasana Legendaris (>= 90)
  grantIf('egg_aliran_legendaris', state.flow >= 5 && state.ambienceScore >= 90);

  // 11. Baut + Detektor Kucing Lewat terakit/terkoleksi
  const hasCatDetector =
    state.craftedAlbumIds.includes('bp_detektor_kucing') ||
    state.craftedItems.some((item) => item.blueprintId === 'bp_detektor_kucing');
  grantIf(
    'egg_rakitan_detektor_kucing',
    state.ownedUpgrades.includes('kucing_baut') && hasCatDetector
  );

  // 12. Putar Jam Tiga Pagi setelah 02:30 (clockMinutes >= 330)
  grantIf(
    'egg_musik_tiga_pagi',
    state.selectedTrack === 'jam_3_pagi' && state.clockMinutes >= 330
  );

  // 13. Tawar-menawar sukses 3x + Suasana >= 50
  grantIf(
    'egg_tawar_santai',
    state.featureTelemetry.bargainsWon >= 3 && state.ambienceScore >= 50
  );

  // 14. Koleksi >= 6 kartu pos di Kotak Surat
  grantIf('egg_kolektor_kartu_pos', state.postcardsCollected.length >= 6);

  // 15. Pak Haji Teguh babak 1+ & >= 2 sertifikat ujian
  grantIf(
    'egg_teguh_rapi',
    (state.examState?.teguhArcStage ?? 0) >= 1 &&
      (state.examState?.unlockedCertificates?.length ?? 0) >= 2
  );

  // 16. Baut + minimal 8 furnitur tertata di Mode Tata
  grantIf(
    'egg_baut_denah_hangat',
    state.ownedUpgrades.includes('kucing_baut') &&
      (state.layout?.placements?.length ?? 0) >= 8
  );

  // 17. Putar kaset Jam 2 Pagi lewat 02:00
  grantIf(
    'egg_jam_dua_kaset',
    state.selectedTrack === 'jam_2_pagi' && state.clockMinutes >= 300
  );

  // 18. Bu Laras arc >= 2 & >= 25 Eureka
  grantIf(
    'egg_laras_arsip_eureka',
    (state.researchState?.larasArcStage ?? 0) >= 2 &&
      (state.researchState?.eurekaUnlockedIds?.length ?? 0) >= 25
  );

  // 19. Dimas Asisten >= 2 + >= 2 Warga Terampil + Kucing Baut
  grantIf(
    'egg_dimas_kopi_kelas',
    state.ownedUpgrades.includes('kucing_baut') &&
      (state.classState?.dimasAssistantRank ?? 0) >= 2 &&
      (state.classState?.skilledCitizensCount ?? 0) >= 2
  );

  // 20. Tugu Lampu Gang Tahap 6 + Suasana >= 80
  grantIf(
    'egg_tugu_malam_puncak',
    (state.festivalState?.landmarkStage ?? 0) >= 6 && state.ambienceScore >= 80
  );

  if (newlyFoundIds.length === 0) {
    return {
      newlyFoundIds: [],
      nextFoundIds: [...(state.easterEggsFound ?? [])],
      ladderBonusAdded: 0,
      notificationText: null,
    };
  }

  const prevCount = (state.easterEggsFound ?? []).length;
  const prevCap = Math.min(
    EASTER_EGG_BALANCE.maxTotalLadderBonus,
    prevCount * EASTER_EGG_BALANCE.ladderBonusPerEgg
  );
  const nextFoundIds = Array.from(foundSet);
  const nextCap = Math.min(
    EASTER_EGG_BALANCE.maxTotalLadderBonus,
    nextFoundIds.length * EASTER_EGG_BALANCE.ladderBonusPerEgg
  );
  const firstDef = EASTER_EGGS_BY_ID[newlyFoundIds[0]];
  const msg =
    newlyFoundIds.length === 1 && firstDef
      ? `Rahasia Gang Terungkap — ${firstDef.title}: "${firstDef.discoveryText}"`
      : `${newlyFoundIds.length} Rahasia Gang Terungkap! (${nextFoundIds.length}/${EASTER_EGGS_CATALOG.length})`;

  return {
    newlyFoundIds,
    nextFoundIds,
    ladderBonusAdded: Math.max(0, nextCap - prevCap),
    notificationText: msg,
  };
}
