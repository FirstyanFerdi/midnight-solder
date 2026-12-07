import { STORY_FLAGS } from '../data/storyFlags';
import { EndingId, GameState } from '../types/game';
import { composeNeighborhoodEpilogueLine } from './NeighborhoodEngine';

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
      'Sewa ruko lunas tepat waktu, dan papan neon Korslet Kenangan kembali berdenyut tenang di balik tirai gerimis gang.'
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
      'Kaset rekaman "Korslet Kenangan" milik Mira berputar lembut di dek konter setiap pukul sebelas malam—hadiah kecil dari malam-malam lembur.'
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
