import {
  ExhibitionGuestSpec,
  ExhibitionRibbonId,
  ExhibitionSlotItem,
  ExhibitionThemeSpec,
} from '../types/game';
import { createSeededRng } from '../utils/rng';

export const EXHIBITION_THEMES: readonly ExhibitionThemeSpec[] = [
  {
    id: 'cahaya_hujan',
    title: 'Cahaya Hujan & Lampu Amber',
    description:
      'Karya hangat yang mengingatkan warga pada malam hujan dengan secangkir teh dan lampu meja kuning.',
    preferredTags: ['hangat', 'lampu', 'hujan', 'amber', 'retro', 'rakitan'],
    suggestedMoods: ['HANGAT', 'SENDU'],
  },
  {
    id: 'suara_analog',
    title: 'Gelombang Analog & Kaset',
    description:
      'Kaset lo-fi, pemancar mini, radio tabung, dan segala hal yang berbunyi hangat tanpa layar digital.',
    preferredTags: ['audio', 'musik', 'analog', 'kaset', 'lo_fi', 'radio'],
    suggestedMoods: ['SENDU', 'HANGAT'],
  },
  {
    id: 'mesin_tua',
    title: 'Mekanik Antik & Pusaka',
    description:
      'Pemugaran benda bersejarah berumur puluhan tahun yang kembali mengilap tanpa kehilangan jiwanya.',
    preferredTags: ['pusaka', 'antik', 'presisi', 'kilau', 'mekanik', 'etalase'],
    suggestedMoods: ['HANGAT', 'MISTERIUS'],
  },
  {
    id: 'sudut_kucing',
    title: 'Sudut Baut & Barang Nyeleneh',
    description:
      'Temuan kreatif di luar buku manual — makin lucu, ada jejak si Baut atau stiker aneh, makin disenangi.',
    preferredTags: ['baut', 'nyeleneh', 'kreatif', 'stiker', 'komedi', 'rakitan'],
    suggestedMoods: ['CERIA', 'HANGAT'],
  },
  {
    id: 'neon_gang',
    title: 'Neon Basah Tengah Malam',
    description:
      'Foto sudut gang, pencahayaan cyan, dan perangkat gaya kontras untuk penikmat jam satu pagi.',
    preferredTags: ['neon', 'cyan', 'foto', 'malam', 'stiker', 'kreatif'],
    suggestedMoods: ['MISTERIUS', 'CERIA'],
  },
  {
    id: 'dapur_kedai',
    title: 'Teman Begadang & Kedai',
    description:
      'Pesanan fungsional yang kuat, awet di dapur atau pos ronda, dan dibuat sepenuh hati.',
    preferredTags: ['hangat', 'praktis', 'kedai', 'pesanan', 'kuat', 'tahan'],
    suggestedMoods: ['HANGAT', 'CERIA'],
  },
  {
    id: 'harta_rongsok',
    title: 'Seni Rakit Dari Laci Bekas',
    description:
      'Membuktikan komponen bekas dan solderan rapi mampu melahirkan karya seni layak pajang.',
    preferredTags: ['rakitan', 'kreatif', 'nyeleneh', 'mekanik', 'hemat', 'pesanan'],
    suggestedMoods: ['CERIA', 'MISTERIUS'],
  },
  {
    id: 'jendela_malam',
    title: 'Jendela Pukul Tiga Pagi',
    description:
      'Tangkap suasana langit malam, gerimis, kabut, dan ketenangan sebelum subuh di sudut bengkel.',
    preferredTags: ['langit', 'foto', 'hujan', 'tenang', 'nostalgia', 'sendu'],
    suggestedMoods: ['SENDU', 'MISTERIUS'],
  },
  {
    id: 'serba_bebas',
    title: 'Pameran Terbuka Gang Selatan',
    description:
      'Tema santai tanpa batasan kaku: padukan Rakitan, Pusaka, kaset, foto, dan Pesanan Khusus terbaikmu.',
    preferredTags: ['rakitan', 'pusaka', 'foto', 'kaset', 'pesanan', 'hangat'],
    suggestedMoods: ['HANGAT', 'CERIA', 'SENDU', 'MISTERIUS'],
  },
];

export const EXHIBITION_THEMES_BY_ID: Record<string, ExhibitionThemeSpec> =
  Object.fromEntries(EXHIBITION_THEMES.map((t) => [t.id, t]));

export const EXHIBITION_RIBBON_META: Record<
  ExhibitionRibbonId,
  { id: ExhibitionRibbonId; label: string; description: string }
> = {
  PALING_HANGAT: {
    id: 'PALING_HANGAT',
    label: 'Pita Paling Hangat',
    description: 'Diakui warga karena atmosfer akrab, selaras tema hujan dan kenangan pribadi.',
  },
  PALING_TELITI: {
    id: 'PALING_TELITI',
    label: 'Pita Paling Teliti',
    description: 'Memukau kolektor lewat presisi mutu, kebersihan, dan nilai kualitas tinggi.',
  },
  PALING_NYELENEH: {
    id: 'PALING_NYELENEH',
    label: 'Pita Paling Nyeleneh',
    description: 'Kreativitas tak terduga dengan stiker, modifikasi unik, dan sentuhan humor.',
  },
  PILIHAN_PENGUNJUNG: {
    id: 'PILIHAN_PENGUNJUNG',
    label: 'Pita Pilihan Pengunjung',
    description: 'Keseluruhan panel memikat seluruh tamu dari berbagai latar belakang.',
  },
};

export const EXHIBITION_GUESTS: readonly ExhibitionGuestSpec[] = [
  {
    id: 'guest_kolektor_bima',
    name: 'Pak Bima',
    archetype: 'Kolektor Antik',
    likedTags: ['pusaka', 'antik', 'presisi', 'kilau', 'mekanik'],
    dislikedTags: ['nyeleneh'],
    prefersRarityWeight: 1.35,
    prefersNeatnessWeight: 1.3,
    prefersQuirkWeight: 0.7,
    voiceRegister: 'KRITIS',
  },
  {
    id: 'guest_anak_smk',
    name: 'Dimas & Rombongan SMK',
    archetype: 'Anak Magang Teknik',
    likedTags: ['rakitan', 'kreatif', 'neon', 'pesanan', 'mekanik'],
    dislikedTags: [],
    prefersRarityWeight: 0.9,
    prefersNeatnessWeight: 1.0,
    prefersQuirkWeight: 1.35,
    voiceRegister: 'ANTUSIAS',
  },
  {
    id: 'guest_kakek_jam',
    name: 'Kakek Darma',
    archetype: 'Penjaga Tradisi Gang',
    likedTags: ['hangat', 'antik', 'pusaka', 'nostalgia', 'kedai'],
    dislikedTags: ['cyan'],
    prefersRarityWeight: 1.1,
    prefersNeatnessWeight: 1.25,
    prefersQuirkWeight: 0.85,
    voiceRegister: 'NOSTALGIA',
  },
  {
    id: 'guest_mhs_desain',
    name: 'Putri',
    archetype: 'Mahasiswi Desain',
    likedTags: ['foto', 'stiker', 'amber', 'cyan', 'nyeleneh'],
    dislikedTags: [],
    prefersRarityWeight: 0.95,
    prefersNeatnessWeight: 1.05,
    prefersQuirkWeight: 1.4,
    voiceRegister: 'ANTUSIAS',
  },
  {
    id: 'guest_kritikus_audio',
    name: 'Bang Agus',
    archetype: 'Kritikus Audio & Kopi',
    likedTags: ['kaset', 'audio', 'musik', 'analog', 'lo_fi'],
    dislikedTags: ['komedi'],
    prefersRarityWeight: 1.15,
    prefersNeatnessWeight: 1.25,
    prefersQuirkWeight: 0.85,
    voiceRegister: 'KERING',
  },
  {
    id: 'guest_ibu_hemat',
    name: 'Bu Ningsih',
    archetype: 'Pemilik Kedai Praktis',
    likedTags: ['praktis', 'kuat', 'tahan', 'pesanan', 'hangat'],
    dislikedTags: [],
    prefersRarityWeight: 0.85,
    prefersNeatnessWeight: 1.15,
    prefersQuirkWeight: 0.95,
    voiceRegister: 'HANGAT',
  },
  {
    id: 'guest_pemburu_unik',
    name: 'Mas Edo',
    archetype: 'Pemburu Barang Aneh',
    likedTags: ['nyeleneh', 'baut', 'komedi', 'stiker', 'kreatif'],
    dislikedTags: [],
    prefersRarityWeight: 1.0,
    prefersNeatnessWeight: 0.8,
    prefersQuirkWeight: 1.45,
    voiceRegister: 'KERING',
  },
  {
    id: 'guest_foto_tari',
    name: 'Mbak Tari',
    archetype: 'Fotografer Malam',
    likedTags: ['foto', 'langit', 'hujan', 'malam', 'baut'],
    dislikedTags: [],
    prefersRarityWeight: 1.05,
    prefersNeatnessWeight: 1.2,
    prefersQuirkWeight: 1.15,
    voiceRegister: 'NOSTALGIA',
  },
  {
    id: 'char_sari',
    name: 'Bu Sari',
    archetype: 'Tetangga Kedai Kopi',
    isMainCast: true,
    customerId: 'char_sari',
    likedTags: ['hangat', 'kedai', 'amber', 'rakitan', 'praktis'],
    dislikedTags: [],
    prefersRarityWeight: 0.95,
    prefersNeatnessWeight: 1.1,
    prefersQuirkWeight: 1.1,
    voiceRegister: 'HANGAT',
  },
  {
    id: 'char_hendra',
    name: 'Pak Hendra',
    archetype: 'Penyiar Radio Pensiun',
    isMainCast: true,
    customerId: 'char_hendra',
    likedTags: ['pusaka', 'radio', 'analog', 'nostalgia', 'kaset'],
    dislikedTags: [],
    prefersRarityWeight: 1.2,
    prefersNeatnessWeight: 1.15,
    prefersQuirkWeight: 0.9,
    voiceRegister: 'NOSTALGIA',
  },
  {
    id: 'char_mira',
    name: 'Mira',
    archetype: 'Musisi Kamar',
    isMainCast: true,
    customerId: 'char_mira',
    likedTags: ['kaset', 'musik', 'lo_fi', 'stiker', 'foto'],
    dislikedTags: [],
    prefersRarityWeight: 0.95,
    prefersNeatnessWeight: 1.05,
    prefersQuirkWeight: 1.3,
    voiceRegister: 'ANTUSIAS',
  },
  {
    id: 'char_raka',
    name: 'Raka',
    archetype: 'Kurir Menara Malam',
    isMainCast: true,
    customerId: 'char_raka',
    likedTags: ['kuat', 'tahan', 'hujan', 'neon', 'pesanan'],
    dislikedTags: [],
    prefersRarityWeight: 1.0,
    prefersNeatnessWeight: 1.1,
    prefersQuirkWeight: 1.15,
    voiceRegister: 'KERING',
  },
  {
    id: 'char_k',
    name: 'K',
    archetype: 'Pengunjung Berjas Hujan',
    isMainCast: true,
    customerId: 'char_k',
    likedTags: ['presisi', 'malam', 'langit', 'pusaka', 'kilau'],
    dislikedTags: ['komedi'],
    prefersRarityWeight: 1.3,
    prefersNeatnessWeight: 1.35,
    prefersQuirkWeight: 0.75,
    voiceRegister: 'KERING',
  },
  {
    id: 'char_jarot',
    name: 'Bang Jarot',
    archetype: 'Rival Seberang Gang',
    isMainCast: false,
    customerId: 'char_jarot',
    likedTags: ['rakitan', 'pesanan', 'presisi', 'mekanik', 'stiker'],
    dislikedTags: [],
    prefersRarityWeight: 1.1,
    prefersNeatnessWeight: 1.2,
    prefersQuirkWeight: 1.25,
    voiceRegister: 'KERING',
  },
];

// Komponen pembentuk komentar prosedural (> 5 register * 6 pembuka * 6 isi * 6 penutup = > 1.080 kombinasi)
const VOICE_OPENERS: Record<ExhibitionGuestSpec['voiceRegister'], readonly string[]> = {
  HANGAT: [
    'Begitu melangkah masuk dan menatap bagian ini,',
    'Sambil menghangatkan tangan dekat etalase,',
    'Rasanya seperti pulang ke teras setelah hujan,',
    'Ada cerita manusia yang menempel erat di sudutnya;',
    'Saya tersenyum pelan waktu melihat detail kecilnya:',
    'Hampir seperti disiapkan khusus untuk tetangga sebelah,',
  ],
  KERING: [
    'Tanpa perlu banyak brosur penjelasan,',
    'Jujur saya sempat mengira pajangan begini hanya pemanis meja, tapi',
    'Sebagai orang yang biasa menilai barang dari sambungannya,',
    'Agak di luar dugaan di gang sekecil ini — nyatanya',
    'Boleh juga selera teknis yang dipilih malam ini:',
    'Kalau bengkel seberang melihat ini tanpa berkedip,',
  ],
  ANTUSIAS: [
    'Wah, tunggu dulu — boleh saya foto sebentar dari samping?',
    'Serius, panel yang satu ini langsung mencuri pandangan dari pintu!',
    'Keren banget paduannya; teman-teman pasti penasaran siapa perancangnya.',
    'Ini dia yang bikin pameran malam hari terasa jauh lebih seru:',
    'Ide seperti ini jarang sekali terpikirkan di toko reparasi biasa!',
    'Boleh dibilang ini pusat perhatian meja pamer untuk saya pribadi:',
  ],
  KRITIS: [
    'Dari jarak setengah meter, tingkat penyelesaiannya cukup meyakinkan:',
    'Saya memeriksa kelurusan sambungan dan keseimbangan proporsinya;',
    'Tidak semua karya pajangan lolos pengamatan dekat, namun di sini',
    'Secara teknis penempatan dan perawatannya patut dicatat rapi:',
    'Ada disiplin kerja yang tidak terburu-buru di balik pengerjaannya.',
    'Jika dinilai memakai standar bengkel lawas sekalipun,',
  ],
  NOSTALGIA: [
    'Ada gema malam tahun sembilan puluhan yang terasa samar lewat',
    'Memandangi sudut cahaya amber yang memantul di permukaannya,',
    'Serupa halaman buku harian lama yang dibuka lagi di tengah gerimis,',
    'Banyak benda tua hilang begitu saja, beruntung sekali masih ada',
    'Rasanya masih tercium bau hujan aspal dan radio keluarga saat melihat',
    'Di ruang kaca seperti ini, benda sederhana berubah menjadi penanda waktu:',
  ],
};

const OBSERVATIONS_BY_KIND: Record<ExhibitionSlotItem['kind'], readonly string[]> = {
  CRAFT: [
    'rakitan tangan ini punya kepribadian yang jujur dan tidak canggung,',
    'kreativitas meramu bahan bekasnya terasa matang di setiap sudut,',
    'bodi dan komponen buatan sendirinya mengundang orang bertanya cara membuatnya,',
    'kesan buatan rumah yang hangat berpadu pas dengan fungsi nyatanya,',
    'tampak jelas tangan perakitnya sengaja menyisakan ruang untuk kejutan kecil,',
    'sentuhan modifikasinya membuat karya ini berbeda dari barang pabrikan mana pun,',
  ],
  HEIRLOOM: [
    'barang bersejarah yang dipugar ini bersinar tenang tanpa menghapus usianya,',
    'kilau permukaannya membuktikan berpuluh jam gosok karat dan penalaan sabar,',
    'sulit dipercaya rongsokan tua sanggup berdiri segagah ini lagi di etalase,',
    'tiap kenop dan kaca tuanya menceritakan perjalanan panjang pemilik lamanya,',
    'pemugaran multi-malamnya sukses menjaga martabat benda klasik itu tetap utuh,',
    'bukan sekadar bersih — jiwa mesin lawasnya ikut terbangun di bawah lampu sorot,',
  ],
  TAPE: [
    'rekaman kaset rumahan itu terasa menyatukan suasana ruangan dalam satu ketukan,',
    'susunan akord dan bunyi vinyl-nya membuat orang lupa sedang berteduh dari hujan,',
    'judul pita yang terpajang mengundang pengunjung menebak suasana di baliknya,',
    'aransemen lo-fi rakitannya mengisi sela keheningan malam dengan sangat pas,',
    'lapisan nada hangat dari tape deck membuktikan selera musik bengkel ini hidup,',
    'sampul label kasetnya langsung memicu obrolan musik antar pengunjung gang,',
  ],
  PHOTO: [
    'potret sudut bengkel itu menangkap detik kecil yang biasanya luput di mata,',
    'bingkai foto dan perpaduan cahayanya menyimpan suasana tengah malam utuh,',
    'komposisi fotonya jujur apa adanya — debu, cahaya lampu, dan cerita tenang,',
    'gambar yang terbingkai itu bikin sudut gang ini terasa seperti galeri saku,',
    'nuansa warna fotonya serasi sekali dengan rintik air di jendela luar,',
    'siapa pun yang melihat cetakan fotonya langsung merasakan dingin-hangat meja ini,',
  ],
  COMMISSION: [
    'pesanan khusus pelanggan itu menunjukkan ketelitian membaca keinginan manusia,',
    'keseimbangan daya, ketahanan, dan kenyamanannya tampak dipikirkan matang,',
    'hasil racikan custom ini layak jadi contoh bagaimana fungsi bertemu gaya,',
    'solusi desain untuk pemesannya terasa ramah sekaligus tangguh dipakai harian,',
    'tiap detail tambahannya menjawab keluhan unik tanpa terkesan berlebihan,',
    'rancangan pesanan ini membuktikan bengkel sanggup menciptakan bukan cuma memperbaiki,',
  ],
};

const REACTIONS_HIGH: readonly string[] = [
  'karya seperti "{title}" benar-benar menghidupkan tema {theme}.',
  '"{title}" pantas diberi tepuk tangan kecil dan tempat utama sepanjang malam.',
  'kehadiran "{title}" mengangkat seluruh meja pamer untuk tema {theme}.',
  'memilih "{title}" untuk slot ini adalah keputusan kurasi yang tajam.',
  'saya betah berlama-lama menatap "{title}" di tema {theme} ini.',
  'jarang saya keluar dari gang tanpa mengingat karya sebagus "{title}".',
];

const REACTIONS_MID: readonly string[] = [
  '"{title}" tetap memberi warna tenang di sela tema {theme}.',
  'meski sederhana, "{title}" tetap nyambung saat disandingkan dalam panel {theme}.',
  '"{title}" terasa ramah dan jujur untuk ukuran pameran lingkungan.',
  'ada potensi besar di balik "{title}" kalau ditambah sentuhan penegas tema.',
  'kehadiran "{title}" melengkapi cerita bengkel malam ini dengan nyaman.',
  'tetangga mana pun pasti mengangguk ramah melihat "{title}" ikut terpajang.',
];

export function countPossibleExhibitionCommentCombinations(): number {
  const voiceCount = Object.keys(VOICE_OPENERS).length;
  const openerCount = VOICE_OPENERS.HANGAT.length;
  const obsCount = OBSERVATIONS_BY_KIND.CRAFT.length;
  const reactCount = REACTIONS_HIGH.length;
  return voiceCount * openerCount * obsCount * reactCount;
}

/**
 * Menghasilkan komentar pengunjung yang bervariasi, spesifik item/tema, bebas pengulangan sempit.
 * Total kombinasi struktur > 1.080 kalimat unik (di atas syarat minimal 400).
 */
export function composeExhibitionGuestComment(params: {
  guest: ExhibitionGuestSpec;
  item: ExhibitionSlotItem;
  theme: ExhibitionThemeSpec;
  stars: number;
  seed: number;
}): string {
  const rng = createSeededRng(
    params.seed +
      params.guest.id.length * 137 +
      params.item.slotIndex * 911 +
      params.item.refId.length * 53 +
      params.stars * 29
  );

  const openers = VOICE_OPENERS[params.guest.voiceRegister];
  const observations = OBSERVATIONS_BY_KIND[params.item.kind];
  const reactions = params.stars >= 4 ? REACTIONS_HIGH : REACTIONS_MID;

  const opener = openers[Math.floor(rng() * openers.length) % openers.length];
  const obs = observations[Math.floor(rng() * observations.length) % observations.length];
  const rawReact = reactions[Math.floor(rng() * reactions.length) % reactions.length];

  const filledReact = rawReact
    .replace(/\{title\}/g, params.item.title)
    .replace(/\{theme\}/g, params.theme.title);

  return `${opener} ${obs} ${filledReact}`;
}
