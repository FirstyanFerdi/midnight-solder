import { CosmeticCategory, ShopThemeId } from '../types/game';

export interface CosmeticItem {
  id: string;
  name: string;
  category: CosmeticCategory;
  price: number;
  styleTag: string;
  themeTag?: ShopThemeId;
  description: string;
}

export const COSMETIC_COLOR_SWATCHES: readonly { label: string; hex: string }[] = [
  { label: 'Arang Malam', hex: '#252B3B' },
  { label: 'Biru Denim', hex: '#2B5B84' },
  { label: 'Cokelat Kayu', hex: '#6F4E37' },
  { label: 'Jingga Solder', hex: '#F5A623' },
  { label: 'Cyan Osiloskop', hex: '#4EF0D0' },
  { label: 'Hijau Pinus', hex: '#2E6F40' },
  { label: 'Merah Marun', hex: '#8E354A' },
  { label: 'Krem Hangat', hex: '#E8D8B9' },
];

export const COSMETICS_CATALOG: readonly CosmeticItem[] = [
  // HAIR (6)
  {
    id: 'hair_messy',
    name: 'Rambut Acak Tengah Malam',
    category: 'HAIR',
    price: 0,
    styleTag: 'MESSY',
    description: 'Gaya bawaan yang kelihatan sibuk bahkan sebelum memegang solder.',
  },
  {
    id: 'hair_short_neat',
    name: 'Potongan Pendek Rapi',
    category: 'HAIR',
    price: 12_000,
    styleTag: 'NEAT',
    description: 'Tidak menutupi pandangan saat membaca cincin warna resistor.',
  },
  {
    id: 'hair_ponytail',
    name: 'Kuncir Belakang',
    category: 'HAIR',
    price: 15_000,
    styleTag: 'PONY',
    description: 'Mengikat aman ujung rambut supaya jauh dari timah panas.',
  },
  {
    id: 'hair_bob',
    name: 'Bob Sebahu Hangat',
    category: 'HAIR',
    price: 16_000,
    styleTag: 'BOB',
    description: 'Ringan dan praktis di balik kaca lampu bengkel.',
  },
  {
    id: 'hair_curly',
    name: 'Ikal Mengembang',
    category: 'HAIR',
    price: 18_000,
    styleTag: 'CURLY',
    description: 'Tetap mengembang percaya diri walau kelembapan gang 90%.',
  },
  {
    id: 'hair_undercut',
    name: 'Belah Samping Retro',
    category: 'HAIR',
    price: 20_000,
    styleTag: 'SIDE',
    description: 'Tampilan teknisi majalah elektronika akhir delapan puluhan.',
  },

  // JACKET (6)
  {
    id: 'jacket_denim',
    name: 'Jaket Denim Bengkel',
    category: 'JACKET',
    price: 0,
    styleTag: 'DENIM',
    themeTag: 'AMBER_KLASIK',
    description: 'Denim tebal penuh kantong tempat menyimpan pinset dan obeng mini.',
  },
  {
    id: 'jacket_apron',
    name: 'Celemek Kanvas Solder',
    category: 'JACKET',
    price: 18_000,
    styleTag: 'APRON',
    themeTag: 'KAYU_HANGAT',
    description: 'Anti cipratan fluks dengan saku dada khusus rol timah.',
  },
  {
    id: 'jacket_hoodie',
    name: 'Hoodie Gerimis Tebal',
    category: 'JACKET',
    price: 22_000,
    styleTag: 'HOODIE',
    themeTag: 'NEON_BASAH',
    description: 'Kain katun hangat buat berjaga saat badai melewati tengah malam.',
  },
  {
    id: 'jacket_flannel',
    name: 'Kemeja Flanel Kotak',
    category: 'JACKET',
    price: 24_000,
    styleTag: 'FLANNEL',
    themeTag: 'KEBUN_KECIL',
    description: 'Santai tapi tetap rapi menyambut pelanggan kenalan lama.',
  },
  {
    id: 'jacket_lab_coat',
    name: 'Jas Teknis Paman Hendra',
    category: 'JACKET',
    price: 32_000,
    styleTag: 'LAB',
    themeTag: 'LAB_RETRO',
    description: 'Potongan bersih dengan banyak tempat menjepit pulpen uji.',
  },
  {
    id: 'jacket_parka',
    name: 'Parka Hujan Ujung Gang',
    category: 'JACKET',
    price: 35_000,
    styleTag: 'PARKA',
    themeTag: 'PANGGUNG_LOFI',
    description: 'Terinspirasi mantel anti-gerimis milik Raka di menara.',
  },

  // HAT (6)
  {
    id: 'hat_none',
    name: 'Tanpa Topi',
    category: 'HAT',
    price: 0,
    styleTag: 'NONE',
    description: 'Kepala bebas tanpa penutup.',
  },
  {
    id: 'hat_cap',
    name: 'Topi Kain Kanvas Terbalik',
    category: 'HAT',
    price: 14_000,
    styleTag: 'CAP',
    themeTag: 'AMBER_KLASIK',
    description: 'Klasik anak bengkel sore supaya tidak silau lampu gantung.',
  },
  {
    id: 'hat_beanie',
    name: 'Kupluk Rajut Malam',
    category: 'HAT',
    price: 16_000,
    styleTag: 'BEANIE',
    themeTag: 'KAYU_HANGAT',
    description: 'Rajutan hangat warna bebas untuk malam dingin berangin.',
  },
  {
    id: 'hat_visor',
    name: 'Topi Visor Akuntan Jadul',
    category: 'HAT',
    price: 20_000,
    styleTag: 'VISOR',
    themeTag: 'LAB_RETRO',
    description: 'Mika hijau teduh pelindung mata saat menatap papan hijau PCB.',
  },
  {
    id: 'hat_beret',
    name: 'Baret Studio Lofi',
    category: 'HAT',
    price: 25_000,
    styleTag: 'BERET',
    themeTag: 'PANGGUNG_LOFI',
    description: 'Gaya pengamat audio yang hobi mengkalibrasi jarum VU.',
  },
  {
    id: 'hat_cat_ears',
    name: 'Bando Telinga Kucing Baut',
    category: 'HAT',
    price: 28_000,
    styleTag: 'CAT',
    themeTag: 'NEON_BASAH',
    description: 'Dibuat iseng agar pelanggan tersenyum begitu masuk pintu.',
  },

  // ACCESSORY (6)
  {
    id: 'acc_none',
    name: 'Tanpa Aksesori',
    category: 'ACCESSORY',
    price: 0,
    styleTag: 'NONE',
    description: 'Polos tanpa aksesori tambahan.',
  },
  {
    id: 'acc_glasses',
    name: 'Kacamata Bulat Anti-Silau',
    category: 'ACCESSORY',
    price: 15_000,
    styleTag: 'GLASSES',
    themeTag: 'LAB_RETRO',
    description: 'Frame tipis untuk membaca kode angka IC berukuran mikro.',
  },
  {
    id: 'acc_loupe',
    name: 'Kaca Pembesar Teknisi Jam',
    category: 'ACCESSORY',
    price: 24_000,
    styleTag: 'LOUPE',
    themeTag: 'AMBER_KLASIK',
    description: 'Lensa monokular terpasang keren di pinggir kening.',
  },
  {
    id: 'acc_headband_kuning',
    name: 'Ikat Kepala Kuning Pasar Loak',
    category: 'ACCESSORY',
    price: 18_000,
    styleTag: 'HEADBAND',
    themeTag: 'PANGGUNG_LOFI',
    description: 'Hadiah khas Mas Rio — menahan keringat saat lembur jam dua.',
  },
  {
    id: 'acc_scarf',
    name: 'Syal Rajut Kedai Kopi',
    category: 'ACCESSORY',
    price: 22_000,
    styleTag: 'SCARF',
    themeTag: 'KEBUN_KECIL',
    description: 'Lingkar leher hangat untuk malam hujan berangin.',
  },
  {
    id: 'acc_pin_baut',
    name: 'Pin Enamel Kucing Baut',
    category: 'ACCESSORY',
    price: 20_000,
    styleTag: 'PIN',
    themeTag: 'NEON_BASAH',
    description: 'Pin kecil bergambar kepala kucing di kerah baju.',
  },
  {
    id: 'acc_lencana_jarot',
    name: 'Pin Rivalitas Bang Jarot',
    category: 'ACCESSORY',
    price: 0,
    styleTag: 'PIN',
    themeTag: 'AMBER_KLASIK',
    description: 'Pin kuningan berbentuk dua solder bersilang hadiah persahabatan bengkel seberang.',
  },
  {
    id: 'acc_pin_pameran',
    name: 'Pita & Pin Pameran Gang',
    category: 'ACCESSORY',
    price: 0,
    styleTag: 'PIN',
    themeTag: 'PANGGUNG_LOFI',
    description: 'Peniti pita kain biru-emas kenang-kenangan menggelar Pameran Gang pertama.',
  },
];

export const COSMETICS_BY_ID: Record<string, CosmeticItem> = Object.fromEntries(
  COSMETICS_CATALOG.map((c) => [c.id, c])
);

export function validateCosmeticsRegistry(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (COSMETICS_CATALOG.length < 24) {
    errors.push(`Minimal 24 item kosmetik diperlukan, saat ini ${COSMETICS_CATALOG.length}.`);
  }
  const seen = new Set<string>();
  const cats: Record<CosmeticCategory, number> = {
    HAIR: 0,
    JACKET: 0,
    HAT: 0,
    ACCESSORY: 0,
  };
  for (const c of COSMETICS_CATALOG) {
    if (seen.has(c.id)) errors.push(`ID kosmetik duplikat: ${c.id}`);
    seen.add(c.id);
    if (!c.name.trim()) errors.push(`Item ${c.id} punya nama kosong.`);
    cats[c.category] += 1;
  }
  for (const [cat, cnt] of Object.entries(cats)) {
    if (cnt < 4) errors.push(`Kategori ${cat} punya < 4 item (${cnt}).`);
  }
  return { valid: errors.length === 0, errors };
}
