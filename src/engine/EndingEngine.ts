import { STORY_FLAGS } from '../data/storyFlags';
import { EndingId, GameState } from '../types/game';
import { classifyAmbienceTier } from './AmbienceEngine';
import { composeNeighborhoodEpilogueLine, getTotalGangWarmth } from './NeighborhoodEngine';

export interface EndingSummaryStats {
  ending: EndingId;
  money: number;
  debt: number;
  reputation: number;
  totalRevenue: number;
  totalTips: number;
  totalRepairs: number;
  masterworkCount: number;
  completedArcs: number;
  seenEndingsCount: number;
}

export function buildEndingSummary(state: GameState): EndingSummaryStats {
  const ending: EndingId = state.ending ?? 'B_PROFESSIONAL';
  const completedArcs = Object.values(state.customers).filter(
    (c) => c.isMainCast && c.arcStage >= 3
  ).length;

  return {
    ending,
    money: state.money,
    debt: state.debt,
    reputation: state.reputation,
    totalRevenue: state.runStats.totalRevenue,
    totalTips: state.runStats.totalTips,
    totalRepairs: state.runStats.totalRepairs,
    masterworkCount: state.runStats.masterworkCount,
    completedArcs,
    seenEndingsCount: state.seenEndings.length,
  };
}

/**
 * Menyusun paragraf epilog personal berdasarkan ending aktif, flag cerita, dan statistik bengkel.
 */
export function composeEpilogue(state: GameState): string[] {
  const ending: EndingId = state.ending ?? 'B_PROFESSIONAL';
  const flags = state.storyFlags;
  const lines: string[] = [];

  if (ending === 'A_LIGHTS_ON') {
    lines.push(
      'Sewa ruko lunas tepat waktu, dan papan neon Midnight Solder kembali berdenyut tenang di balik tirai gerimis gang.'
    );
  } else if (ending === 'B_PROFESSIONAL') {
    lines.push(
      'Kas bengkel berhasil menutup sewa Hari 14. Reputasi teknisimu membawamu ke gerai servis besar berlampu putih di pusat kota—serba rapi, namun terlalu sunyi tanpa suara hujan di seng.'
    );
  } else {
    lines.push(
      'Buku kas belum sanggup mengejar tagihan sewa Hari 14. Kardus-kardus peralatan dirapikan malam itu, sementara kopi panas dari tetangga gang menemani papan nama kayu dipanggul ke sudut jalan baru.'
    );
  }

  // Bu Sari
  if (flags[STORY_FLAGS.SARI_ALLIANCE] && ending === 'A_LIGHTS_ON') {
    lines.push(
      'Warung Bu Sari dan bengkelmu kini jadi pos jaga tak resmi penghujung malam; kompor minyak dan solder tua saling berbagi pelanggan.'
    );
  } else if (flags[STORY_FLAGS.SARI_SHOP_THRIVING]) {
    lines.push(
      'Bu Sari masih rutin menyisihkan gorengan hangat di pojok konter, tanda bahwa etalase kecilmu masih dianggap rumah kedua oleh warga gang.'
    );
  } else {
    lines.push(
      'Lampu warung Bu Sari meredup lebih cepat di seberang jalan, menyisakan sapaan singkat setiap gerimis turun.'
    );
  }

  // Pak Hendra
  if (flags[STORY_FLAGS.HENDRA_OLD_FREQ]) {
    lines.push(
      'Radio tabung Pak Hendra tetap menyetel frekuensi lama—kadang sinyalnya tersendat, tapi selalu menghadirkan lagu-lagu yang membuat malam tidak terasa terlalu panjang.'
    );
  } else if (flags[STORY_FLAGS.HENDRA_LEGAL]) {
    lines.push(
      'Siaran legal berlisensi yang diperjuangkan Pak Hendra kini mengudara jernih tanpa perlu bersembunyi dari pemeriksaan malam.'
    );
  }

  // Mira
  if (state.hasMiraCassette || flags[STORY_FLAGS.MIRA_DISCOUNT]) {
    lines.push(
      'Kaset rekaman "Midnight Solder" milik Mira berputar lembut di dek konter setiap pukul sebelas malam—hadiah kecil dari malam-malam lembur.'
    );
  }

  // Raka
  if (flags[STORY_FLAGS.RAKA_TRUSTED] || (state.customers.char_raka?.arcStage ?? 0) >= 3) {
    lines.push(
      'Raka akhirnya memilih berdamai dengan obyek rekamannya sendiri; sesekali ia masih mampir hanya untuk memesan kopi saset tanpa membawa barang rusak.'
    );
  }

  // K
  if (flags[STORY_FLAGS.K_TRUSTED_HIGH]) {
    lines.push(
      'Pelanggan berinisial "K" meninggalkan catatan singkat tanpa nama: berkas sengketa lahan telah sampai ke meja yang tepat, dan kios kecilmu aman dari penggusuran.'
    );
  } else if (flags[STORY_FLAGS.K_COPIED_DATA]) {
    lines.push(
      'Salinan data yang diamankan dari malam badai bersama "K" sempat bikin tegang seisi gang, sebelum akhirnya mereda menjadi cerita bisik-bisik di warung kopi.'
    );
  } else if (flags[STORY_FLAGS.K_RESPECTED]) {
    lines.push(
      '"K" menghilang begitu saja selepas badai mereda, meninggalkan sebaris terima kasih profesional di balik nota perbaikan.'
    );
  }

  // Ringkasan kerja teknisi & kucing Baut
  if (state.runStats.totalRepairs > 0) {
    lines.push(
      `Sepanjang dua minggu, ${state.runStats.totalRepairs} perangkat kembali bernyawa (${state.runStats.masterworkCount} dengan sentuhan Masterwork)—sementara si kucing Baut tetap setia mengklaim sudut meja paling hangat.`
    );
  } else {
    lines.push(
      'Meski buku servis masih jarang terisi, kopi hitam dan si kucing Baut selalu memastikan lampu meja tak pernah padam sia-sia.'
    );
  }

  lines.push(composeNeighborhoodEpilogueLine(state.neighborhoodWarmth));
  return lines;
}

export interface OneSeasonLaterCard {
  characterId: string;
  name: string;
  role: string;
  text: string;
}

/**
 * Epilog "Satu Musim Kemudian" (Fase 10): satu adegan pendek per karakter
 * yang mencerminkan pilihan cerita, Momen Bersama, Adegan Silang, Suasana & Kehangatan Gang.
 */
export function composeOneSeasonLaterEpilogue(
  state: GameState
): { title: string; cards: OneSeasonLaterCard[] } {
  const flags = state.storyFlags;
  const totalWarmth = getTotalGangWarmth(state.neighborhoodWarmth);
  const ambienceTier = classifyAmbienceTier(state.ambienceScore ?? 0);
  const etalaseCount = state.etalaseHeirloomIds?.length ?? 0;

  const sariText = flags[STORY_FLAGS.CROSS_SARI_MIRA]
    ? 'Setiap Jumat malam hujan reda, teras kedai Bu Sari dan kontermu berubah jadi ruang akustik kecil tempat warga mampir menyeruput wedang jahe.'
    : flags[STORY_FLAGS.SARI_ALLIANCE]
      ? 'Satu musim berlalu, lampu warung Bu Sari dan papan neon Midnight Solder tetap menyala berseberangan seperti sepasang penjaga tikungan.'
      : flags[STORY_FLAGS.MOMEN_SARI_2]
        ? 'Bu Sari masih menaruh sepiring gorengan hangat sebelum menutup wajan malamnya, sambil menghitung pelanggan bersama di buku kas lama.'
        : 'Kedai Bu Sari tetap ramai di jam sarapan subuh, dan sapaan hangat lintas jalan terus berjalan seperti biasa.';

  const hendraText = flags[STORY_FLAGS.CROSS_HENDRA_K]
    ? 'Pak Hendra menaruh dua pemutar piringan yang kini bersisian dengan arsip gelombang pendek; sesekali sinyal 87.9 ikut menyapa siaran malamnya.'
    : flags[STORY_FLAGS.HENDRA_LEGAL]
      ? 'Satu musim kemudian, Gelombang Hendra mengudara jernih dengan izin komunitas penuh, memutarkan permintaan lagu dari seluruh gang.'
      : flags[STORY_FLAGS.HENDRA_OLD_FREQ]
        ? 'Meski tidak setiap malam mengudara, tiap kali hujan deras turun, suara Pak Hendra terdengar tenang menyapa pekerja malam dari radio antik.'
        : 'Pak Hendra masih rutin menyortir piringan hitam lama sambil menjaga agar tabung pemancarnya selalu kering.';

  const miraText = flags[STORY_FLAGS.CROSS_MIRA_RAKA]
    ? 'Mira lulus tepat waktu dan kaset demo pertamanya diputar di helm radio Raka maupun tape deck konter bengkel setiap pukul sebelas.'
    : flags[STORY_FLAGS.MOMEN_MIRA_3]
      ? 'Selepas sidang akhir, kamar kos Mira kini lebih mirip studio mini yang rutin meminjam kabel bersih buatan tanganmu.'
      : 'Mira masih mengetik lagu baru di tengah malam hujan, sesekali menempelkan stiker kecil di sudut kotak perkakas.';

  const rakaText = flags[STORY_FLAGS.CROSS_SARI_HENDRA]
    ? 'Raka sekarang sering jadi kurir sukarela kopi Bu Sari ke rumah Pak Hendra sebelum menanjak ke menara timur.'
    : flags[STORY_FLAGS.RAKA_TRUSTED]
      ? 'Raka tetap menjadi mata pertama yang tahu kapan gardu menara berkedip—dan selalu menyisakan komponen loakan terbaik untuk lacimu.'
      : 'Deru motor Raka masih terdengar sebentar lewat depan gang sebelum lampu belakangnya menghilang menuju menara selatan.';

  const kText = flags[STORY_FLAGS.MOMEN_K_3] || flags[STORY_FLAGS.K_TRUSTED_HIGH]
    ? 'Sosok berjas hujan gelap itu tak pernah mampir membawa masalah lagi—hanya kadang meninggalkan catatan cuaca rapi atau komponen langka tanpa tanda pengirim.'
    : flags[STORY_FLAGS.K_COPIED_DATA]
      ? 'Dari menara seberang kali, lampu indikator 87.9 berkedip tenang sekali seminggu, tanda gelombang K tetap terjaga.'
      : 'Jas hujan gelap K sesekali melintas ujung rel di malam badai, mengingatkan bahwa ketelitian kecil selalu berarti besar.';

  const jarotWarmth = state.neighborhoodWarmth.bengkel_jarot ?? 0;
  const jarotPlayed = state.rivalState?.matchesPlayed ?? 0;
  const jarotRespect = Boolean(flags[STORY_FLAGS.JAROT_RIVAL_RESPECT]);
  const jarotText =
    jarotWarmth >= 4 || jarotRespect
      ? `Dari seberang jalan, neon Bengkel Bang Jarot kini menyala serempak dengan lampu ambermu; ${jarotPlayed} lomba persahabatan dan pin kuningan mengikat kalian sebagai pasangan teknisi paling kompak di gang.`
      : jarotPlayed > 0 || jarotWarmth >= 2
        ? `Bang Jarot masih sesekali mengintip ke meja seberang sambil memamerkan rol timah baru, menanti tantangan Lomba Servis berikutnya saat hujan turun.`
        : `Lampu neon biru Bengkel Bang Jarot di seberang jalan tetap bersinar tenang, siap diajak beradu cepat suatu Malam Minggu nanti.`;

  const shopAtmosphere =
    totalWarmth >= 20 || ambienceTier === 'NYAMAN' || ambienceTier === 'LEGENDARIS'
      ? `Dengan Suasana bengkel berada di tingkat ${ambienceTier} (${etalaseCount} Pusaka berkilau di etalase) dan Kehangatan Gang ${totalWarmth}, Midnight Solder resmi jadi sudut malam paling hidup di kota.`
      : `Lampu bengkel tetap menyala stabil (${ambienceTier}) ditemani dengkuran Si Baut, menunggu siapa saja yang butuh memugar kenangan di musim berikutnya.`;

  return {
    title: 'Satu Musim Kemudian — Kabar Gang & Sahabat Bengkel',
    cards: [
      { characterId: 'char_sari', name: 'Bu Sari', role: 'Kedai Kopi 24 Jam', text: sariText },
      { characterId: 'char_hendra', name: 'Pak Hendra', role: 'Penyiar AM 1080', text: hendraText },
      { characterId: 'char_mira', name: 'Mira', role: 'Musisi Kamar', text: miraText },
      { characterId: 'char_raka', name: 'Raka', role: 'Kurir & Menara', text: rakaText },
      { characterId: 'char_k', name: 'K', role: 'Frekuensi 87.9 MHz', text: kText },
      {
        characterId: 'gang_toko',
        name: 'Midnight Solder & Gang',
        role: 'Suasana & Bengkel Seberang',
        text: `${shopAtmosphere} ${jarotText}`,
      },
    ],
  };
}
