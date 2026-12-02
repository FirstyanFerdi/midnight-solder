export interface RadioBroadcastSnippet {
  id: string;
  stationName: string;
  tag: 'IKLAN' | 'KUIS' | 'CUACA' | 'CURHAT';
  text: string;
}

export const RADIO_BROADCAST_SNIPPETS: readonly RadioBroadcastSnippet[] = [
  {
    id: 'rb_jamu',
    stationName: 'Radio Begadang 98.4 FM',
    tag: 'IKLAN',
    text: 'Pegal gara-gara nyolder jam 2 pagi? Minum Jamu Setrum Cap Obeng—bukan untuk kapasitor!',
  },
  {
    id: 'rb_kuis',
    stationName: 'Kuis Telinga Malam 101.2 FM',
    tag: 'KUIS',
    text: 'Tebak lagu tengah malam: bunyinya "tiiit... kresek... nggiiiing". Benar, itu radio Anda yang baru saja waras!',
  },
  {
    id: 'rb_cuaca',
    stationName: 'Info Langit Kota 94.6 FM',
    tag: 'CUACA',
    text: 'Prakiraan cuaca: hujan lokal tepat di atap bengkel elektronik, cerah di rumah tetangga yang sudah tidur.',
  },
  {
    id: 'rb_curhat',
    stationName: 'Gelombang Teduh 104.8 FM',
    tag: 'CURHAT',
    text: 'Penelpon dari Gang Kabel: "Kulkas saya bersenandung pelan." Penyiar: "Mungkin dia lelah bekerja tanpa libur."',
  },
  {
    id: 'rb_iklan_kopi',
    stationName: 'Warung Nada 92.1 FM',
    tag: 'IKLAN',
    text: 'Kopi Tubruk Pak Kumis: hitamnya menyaingi casing TV tabung, hangatnya bertahan lebih lama dari solder murah.',
  },
  {
    id: 'rb_quiz_baut',
    stationName: 'Frekuensi Nostalgia 99.7 FM',
    tag: 'KUIS',
    text: 'Pertanyaan berhadiah sepiring gorengan: ke mana perginya 1 sekrup sisa saat barang sudah rapi dirakit ulang?',
  },
  {
    id: 'rb_cuaca_petir',
    stationName: 'Berita Rintik 96.3 FM',
    tag: 'CUACA',
    text: 'Petir menyambar antena tetangga namun memilih mampir ngopi sejenak di tiang listrik depan bengkel.',
  },
  {
    id: 'rb_curhat_kaset',
    stationName: 'Pita Malam 106.5 FM',
    tag: 'CURHAT',
    text: 'Pesan penyiar: jangan buang kaset kusut. Terkadang ia hanya butuh diputar pelan memakai pensil kayu.',
  },
];

export const DECOY_STATIC_BLURBS: readonly string[] = [
  '...promo panci anti konslet... [sinyal berdesis melemah]...',
  '...siaran ulang berita kemarin lusa... [tertelan statis]...',
  '...iklan baterai tahan dua minggu... [frekuensi nyaris hilang]...',
];
