import { GangSpotId } from '../types/game';

export interface GangSpotDefinition {
  id: GangSpotId;
  name: string;
  resident: string;
  distanceLabel: string;
  mapPos: { x: number; y: number }; // koordinat logis 0..100 pada Peta Gang
  shortDesc: string;
  visitLabel: string;
  visitOutcome: string;
  visitFocusDelta: number;
  visitMoneyCost?: number;
  warmthFlavorByLevel: readonly [string, string, string];
}

export const GANG_SPOTS: readonly GangSpotDefinition[] = [
  {
    id: 'kedai_sari',
    name: 'Kedai Kopi Bu Sari',
    resident: 'Bu Sari',
    distanceLabel: 'Seberang bengkel',
    mapPos: { x: 22, y: 66 },
    shortDesc: 'Warung kopi 24 jam dengan lampu kuning hangat dan teko aluminium tua.',
    visitLabel: 'Bantu Lap Meja & Cicipi Kue (Gratis)',
    visitOutcome: 'Bu Sari mengangsurkan gelas teh melati hangat sebelum sore turun hujan.',
    visitFocusDelta: 4,
    warmthFlavorByLevel: [
      'Kedai mulai buka redup di seberang.',
      'Aroma kopi tubruk dan gorengan sering menyeberang ke bengkel.',
      'Lampu kuning kedai selalu jadi mercusuar terhangat di tengah gang.',
    ],
  },
  {
    id: 'pos_ronda',
    name: 'Pos Ronda RT 04',
    resident: 'Pak RT & Warga Malam',
    distanceLabel: 'Tikungan gang utara',
    mapPos: { x: 46, y: 24 },
    shortDesc: 'Gardu bambu dengan papan catur kayu dan kentongan yang digantung miring.',
    visitLabel: 'Cek Senter Ronda & Ngobrol Sebentar',
    visitOutcome: 'Bapak ronda menitip kabar aman untuk jalanan depan bengkel malam ini.',
    visitFocusDelta: 2,
    warmthFlavorByLevel: [
      'Pos tampak lengang di tikungan.',
      'Lampu bohlam pos terang ditemani suara papan catur.',
      'Pos ronda selalu melirik ke arah bengkel kalau ada suara gaduh malam.',
    ],
  },
  {
    id: 'warung_rokok',
    name: 'Warung Kelontong Cik Mei',
    resident: 'Cik Mei',
    distanceLabel: 'Sebelah kiri ruko',
    mapPos: { x: 16, y: 38 },
    shortDesc: 'Etalase kecil penuh permen jahe, baterai AA, dan kerupuk kaleng.',
    visitLabel: 'Tukar Uang Receh & Sapa Cik Mei',
    visitOutcome: 'Cik Mei memberi dua permen jahe hangat dan menanya kabar Kucing Baut.',
    visitFocusDelta: 3,
    warmthFlavorByLevel: [
      'Rolling door warung dibuka setengah.',
      'Etalase rapi bersinar hangat menyambut warga pulang kerja.',
      'Cik Mei rutin meletakkan sekotak kerupuk di meja titip gang.',
    ],
  },
  {
    id: 'kios_fotokopi',
    name: 'Kios Fotokopi Mas Jono',
    resident: 'Mas Jono',
    distanceLabel: '3 pintu ke kanan',
    mapPos: { x: 70, y: 64 },
    shortDesc: 'Dua mesin fotokopi lawas yang bau ozon hangat dan kertas A4.',
    visitLabel: 'Bantu Rapikan Kertas Skema',
    visitOutcome: 'Mas Jono meminjamkan majalah skema elektronik tahun lama buat dibaca sore.',
    visitFocusDelta: 3,
    warmthFlavorByLevel: [
      'Mesin fotokopi sering memanggil teknisi.',
      'Suara cetak kertas terdengar teratur hingga jam sebelas malam.',
      'Kios ini jadi tempat anak mahasiswa menumpang cetak sambil menyapa bengkelmu.',
    ],
  },
  {
    id: 'bengkel_motor',
    name: 'Bengkel Motor Bang Ujang',
    resident: 'Bang Ujang',
    distanceLabel: 'Dekat mulut gang',
    mapPos: { x: 84, y: 40 },
    shortDesc: 'Aroma oli bersih, kunci pas menggantung rapi, dan kompresor biru.',
    visitLabel: 'Tukar Tips Kunci & Oli Ringan',
    visitOutcome: 'Bang Ujang tertawa lebar dan menyumbang sedikit pelumas engsel pintu bengkel.',
    visitFocusDelta: 2,
    warmthFlavorByLevel: [
      'Terdengar bunyi ketok kunci sesekali.',
      'Lampu sorot bengkel motor menyinari separuh mulut gang yang basah.',
      'Dua bengkel saling bantu tiap ada ojol kempes ban atau kehabisan baterai.',
    ],
  },
  {
    id: 'rumah_hendra',
    name: 'Rumah Antena Pak Hendra',
    resident: 'Pak Hendra',
    distanceLabel: 'Gang buntu barat',
    mapPos: { x: 26, y: 18 },
    shortDesc: 'Rumah tua dengan tiang antena bambu tinggi dan jendela kayu berjeruji.',
    visitLabel: 'Kunjungi Ruang Radio Pak Hendra',
    visitOutcome: 'Pak Hendra memutar rekaman hujan tahun 1989 yang menenangkan pikiran.',
    visitFocusDelta: 4,
    warmthFlavorByLevel: [
      'Ruang tamu di balik tirai jarang menyala.',
      'Tampak siluet jarum VU meter kuning di balik jendela kaca rumah.',
      'Rumah kecil ini kembali bernafas lewat suara frekuensi malam yang bersih.',
    ],
  },
  {
    id: 'kos_mira',
    name: 'Kos-Kosan Pintu Hijau Mira',
    resident: 'Mira & Anak Kos',
    distanceLabel: 'Gang samping kanan',
    mapPos: { x: 66, y: 24 },
    shortDesc: 'Jemuran berkanopi seng dan jendela lantai dua tempat gitar akustik sering terdengar.',
    visitLabel: 'Sapa Anak Kos & Dengarkan Latihan Gitar',
    visitOutcome: 'Petikan akor pelan dari jendela lantai dua bikin mood sore terasa ringan.',
    visitFocusDelta: 4,
    warmthFlavorByLevel: [
      'Jendela lantai dua tertutup tirai gelap.',
      'Sesekali lampu meja belajar menyala sampai dini hari.',
      'Melodi lofi gitar kos sering menyatu dengan suara gerimis di kaca bengkel.',
    ],
  },
  {
    id: 'menara_raka',
    name: 'Menara Pemancar Ujung Rel',
    resident: 'Raka',
    distanceLabel: 'Ujung gang selatan',
    mapPos: { x: 82, y: 78 },
    shortDesc: 'Menara relay kecil dengan lampu penanda merah berkedip pelan di balik kabut hujan.',
    visitLabel: 'Lambaikan Senter ke Arah Menara',
    visitOutcome: 'Lampu menara membalas dua kedipan cepat—tanda Raka sedang jaga aman di atas sana.',
    visitFocusDelta: 3,
    warmthFlavorByLevel: [
      'Lampu merah menara berkedip sepi dari kejauhan.',
      'Radio genggam Raka rutin menyapa di jalur warga.',
      'Menara berkedip mantap menjaga seluruh gang tetap terhubung sepanjang badai.',
    ],
  },
  {
    id: 'bengkel_jarot',
    name: 'Bengkel Kilat Bang Jarot',
    resident: 'Bang Jarot',
    distanceLabel: 'Seberang kiri bengkel',
    mapPos: { x: 44, y: 80 },
    shortDesc: 'Bengkel berkanopi biru-kuning dengan jam stopwatch besar tergantung di tiang pintu.',
    visitLabel: 'Adu Solder Ringan & Sapa Bang Jarot',
    visitOutcome: 'Bang Jarot tertawa lebar sambil menepuk meja kerjanya dan melempar tip ringan soal komponen.',
    visitFocusDelta: 3,
    warmthFlavorByLevel: [
      'Suara blower bengkel seberang kadang terdengar hingga ke pintu.',
      'Bang Jarot kerap mengacungkan dua jari tiap melintasi hujan di depan ruko.',
      'Lampu kanopi bengkel seberang dan Midnight Solder menyala berdampingan menjaga gang tetap hidup.',
    ],
  },
];

export const GANG_SPOTS_BY_ID: Record<GangSpotId, GangSpotDefinition> = Object.fromEntries(
  GANG_SPOTS.map((s) => [s.id, s])
) as Record<GangSpotId, GangSpotDefinition>;

export function validateNeighborhoodRegistry(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  if (GANG_SPOTS.length < 8) {
    errors.push(`Minimal 8 titik gang diperlukan, saat ini ${GANG_SPOTS.length}.`);
  }
  const seen = new Set<string>();
  for (const s of GANG_SPOTS) {
    if (seen.has(s.id)) errors.push(`ID titik gang duplikat: ${s.id}`);
    seen.add(s.id);
    if (!s.name.trim() || !s.resident.trim()) {
      errors.push(`Titik gang ${s.id} punya nama atau penghuni kosong.`);
    }
  }
  return { valid: errors.length === 0, errors };
}
