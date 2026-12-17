import { ComponentKey, FleaStallId } from '../types/game';
import { COMPONENT_CATALOG } from './components';

export interface FleaVendorDefinition {
  id: string;
  name: string;
  role: string;
  stallId: FleaStallId;
  visualSeedId: string; // referensi ke GENERIC_CUSTOMERS untuk sprite piksel konsisten
  personalityQuote: string;
  baseTolerance: number; // 0..1 batas sabar tawar-menawar
  preferredMissionPart: ComponentKey;
  missionRewardKind: 'RARE_PART' | 'CASSETTE' | 'BLUEPRINT' | 'COSMETIC';
  missionRewardId: string;
  missionRewardLabel: string;
  lines: readonly string[]; // min 10 baris khas
}

export const FLEA_STALL_META: Record<
  FleaStallId,
  { id: FleaStallId; name: string; tagline: string; colorHex: string }
> = {
  RONGSOKAN: {
    id: 'RONGSOKAN',
    name: 'Lapak Rongsokan',
    tagline: 'Besi tua, radio penyok, dan harta karun karatan.',
    colorHex: '#F5A623',
  },
  KOMPONEN_BEKAS: {
    id: 'KOMPONEN_BEKAS',
    name: 'Lapak Komponen Bekas',
    tagline: 'Cabutan TV, resistor langka, dan gulungan kabel.',
    colorHex: '#4EF0D0',
  },
  KASET_PIRINGAN: {
    id: 'KASET_PIRINGAN',
    name: 'Lapak Kaset & Piringan',
    tagline: 'Pita pita lawas, skema servis tua, dan musik lo-fi.',
    colorHex: '#E8A87C',
  },
  MISTERIUS: {
    id: 'MISTERIUS',
    name: 'Lapak Misterius',
    tagline: 'Buka hanya saat Malam Minggu atau Hujan Deras / Badai.',
    colorHex: '#D884FF',
  },
};

export const FLEA_VENDORS: readonly FleaVendorDefinition[] = [
  {
    id: 'vendor_koh_ahmad',
    name: 'Koh Ahmad',
    role: 'Kolektor Rongsokan Gang Tengah',
    stallId: 'RONGSOKAN',
    visualSeedId: 'cust_darma',
    personalityQuote: '"Barang penyok bukan berarti mati; cuma lagi nunggu obeng yang sabar."',
    baseTolerance: 0.72,
    preferredMissionPart: 'capacitor',
    missionRewardKind: 'BLUEPRINT',
    missionRewardId: 'bp_kipas_usb',
    missionRewardLabel: 'Cetak Biru: Kipas Meja USB Kardus',
    lines: [
      'Selamat sore, Teknisi! Hari ini dapet banyak barang bongkaran gudang pasar lama.',
      'Jangan lihat casing penyoknya—coba goyang, di dalam masih banyak part bagus.',
      'Kalau mau tawar boleh, asal jangan bikin kopi saya tumpah ya.',
      'Saya tuh lebih senang barang ini pindah ke tangan teknisi daripada dilebur kiloan.',
      'Kemarin ada yang nawar setengah harga buat kipas tembaga, ya saya senyumin aja.',
      'Kalau hujan deras begini, barang rongsokan besi paling cepat dicari tukang servis.',
      'Tuh, lihat gulungan kabel di pojok—itu tembaga murni tahun sembilan puluhan.',
      'Saya catat di buku kecil kalau kamu langganan jujur. Nanti dikasih harga saudara.',
      'Kalau ketemu kapasitor elko masih gemuk tapi utuh, kabar-kabari ya.',
      'Mau borong cepat atau ngobrol dulu? Dua-duanya gratis ongkos senyum.',
    ],
  },
  {
    id: 'vendor_mpok_tini',
    name: 'Mpok Tini',
    role: 'Jagoan Bongkar Alat Rumah Tangga',
    stallId: 'RONGSOKAN',
    visualSeedId: 'cust_ningsih',
    personalityQuote: '"Setrika rusak aja masih bisa nyanyi kalau kabelnya disayang."',
    baseTolerance: 0.65,
    preferredMissionPart: 'copperWire',
    missionRewardKind: 'RARE_PART',
    missionRewardId: 'rarePart',
    missionRewardLabel: '1 Komponen Langka (K=100)',
    lines: [
      'Sore, Nak! Mpok baru dapet blender tua sama senter ronda dari ujung gang.',
      'Ini semua baru dilap pakai kanebo lho, nggak terlalu berdebu kayak kemarin.',
      'Nawar jangan kejam-kejam ya, Mpok masih harus bayar parkir gerobak nih.',
      'Biasanya kalau alat dapur mati, paling sekeringnya doang yang merajuk.',
      'Suami Mpok dulu tukang kipas angin; sekarang ilmunya turun ke lapak ini.',
      'Kalau butuh tembaga lilitan, bongkar aja setrika lawas di baki kiri.',
      'Eh, katanya malam ini Bu Sari bikin gorengan ekstra buat anak ronda.',
      'Jangan ragu pegang dulu barangnya, asal jangan dijatuhin ke aspal basah.',
      'Mpok sering keliling dua tiga hari sekali; kalau belum sempat belanja, ketemu lagi lusa!',
      'Bungkus kresek hitam apa langsung masuk tas bengkel nih?',
    ],
  },
  {
    id: 'vendor_bang_joko',
    name: 'Bang Joko',
    role: 'Spesialis Cabutan TV Tabung',
    stallId: 'KOMPONEN_BEKAS',
    visualSeedId: 'cust_bima',
    personalityQuote: '"Resistor tua kalau nggak retak masih lebih awet daripada barang baru murah."',
    baseTolerance: 0.6,
    preferredMissionPart: 'resistor',
    missionRewardKind: 'BLUEPRINT',
    missionRewardId: 'bp_alarm_pintu',
    missionRewardLabel: 'Cetak Biru: Alarm Pintu Magnet Mini',
    lines: [
      'Masuk, Bang! Di lapak ini komponen udah dites multimeter sebelum dipajang.',
      'Resistor sama kapasitor cabutan Jepang tuh kakinya masih tebel-tebel.',
      'Tawar tipis boleh, tapi jangan disamain harga kiloan ya, ini udah disortir.',
      'Kemarin habis nyabut IC timer dari mesin fotokopi tua, masih kinclong.',
      'Hati-hati kalau beli di luar, banyak kapasitor kering tapi casingnya mulus.',
      'Anak bengkel kalau malam dingin butuh timah bagus, jangan timah abal-abal.',
      'Saya lagi nyari resistor cadangan buat proyek penguat suara mushola sebelah.',
      'Kalau cuaca begini, pelanggan servis radio biasanya membludak tengah malam.',
      'Kotak misteri? Wah saya nggak jual kucing dalam karung—tapi di ujung sana ada lapaknya.',
      'Ambil secukupnya, sisanya buat modal besok malam.',
    ],
  },
  {
    id: 'vendor_mas_rio',
    name: 'Mas Rio',
    role: 'Pengepul Sparepart Kantor Bekas',
    stallId: 'KOMPONEN_BEKAS',
    visualSeedId: 'cust_hendrik',
    personalityQuote: '"Dari printer kantor macet sampai jam digital—semuanya punya nyawa kedua."',
    baseTolerance: 0.78,
    preferredMissionPart: 'batteryBelt',
    missionRewardKind: 'COSMETIC',
    missionRewardId: 'acc_headband_kuning',
    missionRewardLabel: 'Aksesori Teknisi: Ikat Kepala Kuning',
    lines: [
      'Sore, Rek! Lagi ada lelangan peralatan kantor lama, lumayan banyak IC utuh.',
      'Saya tuh paling hobi ngumpulin sabuk karet sama baterai koin cadangan.',
      'Tawar aja santai, saya orangnya fleksibel asal sama-sama enak.',
      'Kadang dari satu mesin tik listrik bisa dapet empat roda gigi kuningan.',
      'Kabel jumper di toko sebelah lagi naik ya harganya? Di sini masih ramah.',
      'Kalau punya sabuk atau baterai lebih di bengkel, boleh tukar sama koleksi saya.',
      'Kemarin lihat Raka ngebut lewat gang, kayaknya lagi buru-buru benerin pemancar.',
      'Jangan lupa siapin kopi, dengar-dengar angin malam ini agak dingin.',
      'Lapak saya giliran sama Bang Joko; dua hari lagi saya pasti nongol lagi di sini.',
      'Semua part udah dibungkus plastik klip anti lembap.',
    ],
  },
  {
    id: 'vendor_kak_nina',
    name: 'Kak Nina',
    role: 'Penjaga Lapak Kaset & Skema Lawas',
    stallId: 'KASET_PIRINGAN',
    visualSeedId: 'cust_melati',
    personalityQuote: '"Pita kusut bisa digulung pensil; lagu lama selalu nemu pendengarnya."',
    baseTolerance: 0.68,
    preferredMissionPart: 'solderTin',
    missionRewardKind: 'CASSETTE',
    missionRewardId: 'kopi_tubruk',
    missionRewardLabel: 'Kaset Musik / Cetak Biru Pemancar',
    lines: [
      'Halo, anak bengkel! Sore ini ada beberapa catatan skema rakitan klasik masuk lapak.',
      'Kaset di boks kayu itu semuanya udah dicek pakai dek portabel.',
      'Kalau mau nawar buku skema atau rakitan, senyum dulu ya biar adem.',
      'Dulu Mira sering nongkrong di sini nyari kaset rekaman kosong murah.',
      'Pak Hendra juga pernah nitip piringan hitam lama buat dicari jarumnya.',
      'Musik latar yang bagus tuh bikin tangan solder nggak gampang gemetar.',
      'Lagi nyari timah solder yang lentur buat nyambung pin head kaset tua nih.',
      'Setiap lembar cetak biru di sini saya tulis ulang pakai spidol anti air.',
      'Kalau belum kebeli hari ini, santai aja—lapak kaset selalu buka saban sore.',
      'Jangan lupa bersihkan head tape kalau suaranya mendem ya!',
    ],
  },
  {
    id: 'vendor_oma_sinta',
    name: 'Oma Sinta',
    role: 'Penjaga Lapak Misterius Payung Ungu',
    stallId: 'MISTERIUS',
    visualSeedId: 'cust_wati',
    personalityQuote: '"Kotak kecil ini isinya kejutan jujur—kalau matamu tajam, silakan intip sedikit."',
    baseTolerance: 0.55,
    preferredMissionPart: 'icChip',
    missionRewardKind: 'BLUEPRINT',
    missionRewardId: 'bp_detektor_kucing',
    missionRewardLabel: 'Cetak Biru: Detektor Kucing Lewat',
    lines: [
      'Gerimis atau Malam Minggu memang waktu paling pas membuka payung ungu ini, Nak.',
      'Di keranjang Oma ada Kotak Misterius—harganya tetap, isinya 1 sampai 3 komponen.',
      'Oma kasih tahu terus terang: peluang komponen langka sekitar 22%, bukan sulap rahasia.',
      'Punya Kaca Pembesar atau Mata Elang? Boleh intip satu isi kotak sebelum bayar.',
      'Demi kebaikan dompetmu sendiri, Oma batasi cuma tiga kotak misterius tiap sore.',
      'Kadang ada cetak biru mainan aneh di antara tumpukan sekrup lama.',
      'Jangan coba-coba tawar kotak misterius ya, itu harga pas dari gudang.',
      'Kucing hitam putihmu di bengkel tuh suka nggak sama lampu berkedip?',
      'Kalau punya IC Chip cadangan, Oma mau tukar sama catatan cetak biru lucu ini.',
      'Hati-hati jalan pulang nanti, gang sebelah agak becek dekat pos ronda.',
    ],
  },
  {
    id: 'vendor_bang_jarot',
    name: 'Bang Jarot',
    role: 'Teknisi Seberang · Lapak Komponen',
    stallId: 'KOMPONEN_BEKAS',
    visualSeedId: 'char_jarot',
    personalityQuote: '"Saya nggak jualan mahal ke saingan sendiri — biar lombanya tetap seimbang!"',
    baseTolerance: 0.78,
    preferredMissionPart: 'capacitor',
    missionRewardKind: 'COSMETIC',
    missionRewardId: 'acc_lencana_jarot',
    missionRewardLabel: 'Pin Rivalitas Bang Jarot',
    lines: [
      'Sore, Kawan! Kebetulan meja seberang lagi kelebihan stok elko, ya saya gelar di sini sekalian.',
      'Kalau mau tawar jangan ragu — asal alasannya teknik, bukan alasan tanggal tua melulu!',
      'Denger-denger Pusaka di etalasemu makin mengkilap ya? Saya ikut bangga lihat tetangga maju.',
      'Kucingmu si Baut kemarin mampir nangkring di atas trafo dinginku, untung nggak nyetrum.',
      'Setiap kali hujan deras begini, komponen cabutan dari amplifier tua paling banyak dicari.',
      'Jangan lupa: Malam Minggu nanti mampir ke meja saya, kita adu cepat tiga ronde lagi!',
      'Kalau kalah lomba nanti saya tetap kasih catatan kecil rahasia cara ngebut solder timah.',
      'Di laci paling kiri ini ada gulungan kabel bagus—saya pisahkan khusus biar tidak kebeli orang lain.',
      'Kalau suasana tokomu lagi hangat dan terang, pelanggan di sini pun ikut kerasan mampir.',
      'Ambil yang kamu perlukan saja; yang penting malam ini gang kita ramai nyala lagi!',
    ],
  },
];

export const FLEA_VENDORS_BY_ID: Record<string, FleaVendorDefinition> = Object.fromEntries(
  FLEA_VENDORS.map((v) => [v.id, v])
);

export function validateVendorsRegistry(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (FLEA_VENDORS.length < 5) {
    errors.push(`Minimal 5 pedagang Pasar Loak diperlukan, saat ini ${FLEA_VENDORS.length}.`);
  }

  const seenIds = new Set<string>();
  for (const v of FLEA_VENDORS) {
    if (seenIds.has(v.id)) errors.push(`ID pedagang duplikat: ${v.id}`);
    seenIds.add(v.id);
    if (!v.name.trim() || !v.personalityQuote.trim()) {
      errors.push(`Pedagang ${v.id} memiliki nama atau kutipan kosong.`);
    }
    if (v.lines.length < 10) {
      errors.push(`Pedagang ${v.id} memiliki < 10 baris dialog (${v.lines.length}).`);
    }
    if (!COMPONENT_CATALOG[v.preferredMissionPart]) {
      errors.push(`Pedagang ${v.id} menunjuk preferredMissionPart tidak valid: ${v.preferredMissionPart}.`);
    }
    if (!(v.stallId in FLEA_STALL_META)) {
      errors.push(`Pedagang ${v.id} menunjuk stallId tidak valid: ${v.stallId}.`);
    }
  }

  return { valid: errors.length === 0, errors };
}
