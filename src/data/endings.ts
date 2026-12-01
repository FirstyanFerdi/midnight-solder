import { EndingId } from '../types/game';

export type EndingSceneVisual =
  | 'KIOS_WARM'
  | 'ALL_CUSTOMERS'
  | 'CAT_COUNTER'
  | 'CLEAN_CITY_SHOP'
  | 'NIGHT_SIGNAL'
  | 'FAREWELL_BOXES'
  | 'NEW_ALLEY_RAIN';

export type EndingAudioCue = 'RAIN_SOFT' | 'SILENCE' | 'BELL';

export interface EndingSceneFrame {
  id: string;
  visual: EndingSceneVisual;
  title: string;
  caption: string;
  subCaption?: string;
  durationMs: number;
  audioCue: EndingAudioCue;
}

export interface EndingScript {
  id: EndingId;
  badge: string;
  title: string;
  subtitle: string;
  frames: EndingSceneFrame[];
}

export const ENDINGS_DATA: Record<EndingId, EndingScript> = {
  A_LIGHTS_ON: {
    id: 'A_LIGHTS_ON',
    badge: 'ENDING A · KOMUNITAS',
    title: 'Lampu Tetap Menyala',
    subtitle: 'Kios sempit di ujung gang bertahan bersama orang-orangnya.',
    frames: [
      {
        id: 'a_1',
        visual: 'KIOS_WARM',
        title: 'Setelah Hari Keempat Belas',
        caption: 'Hujan malam turun tipis, tidak lagi terasa seperti kejaran tagihan.',
        subCaption: 'Neon jingga Korslet Kenangan berdengung stabil di balik kaca berembun.',
        durationMs: 4600,
        audioCue: 'RAIN_SOFT',
      },
      {
        id: 'a_2',
        visual: 'NIGHT_SIGNAL',
        title: 'Gelombang yang Tersambung',
        caption: 'Bukti yang diamankan di malam badai menahan rencana penggusuran gang.',
        subCaption: 'Di konter, radio tua memutar frekuensi hangat tanpa gangguan statis.',
        durationMs: 4600,
        audioCue: 'RAIN_SOFT',
      },
      {
        id: 'a_3',
        visual: 'ALL_CUSTOMERS',
        title: 'Pos Jaga Tengah Malam',
        caption: 'Bu Sari membawa piring mendoan, sementara Hendra, Mira, dan Raka ikut berteduh.',
        subCaption: 'Dari kejauhan di tikungan gang, "K" mengangguk singkat sebelum menghilang ke kabut.',
        durationMs: 5000,
        audioCue: 'BELL',
      },
      {
        id: 'a_4',
        visual: 'CAT_COUNTER',
        title: 'Baut & Kopi Terakhir',
        caption: 'Seekor kucing oranye melingkar di samping mangkuk sekrup yang kini mengilat bersih.',
        subCaption: 'Di meja kayu ini, barang rusak tak pernah benar-benar berakhir sia-sia.',
        durationMs: 4600,
        audioCue: 'RAIN_SOFT',
      },
      {
        id: 'a_5',
        visual: 'KIOS_WARM',
        title: 'Pintu Tetap Buka Pukul Sembilan',
        caption: 'Besok malam, gerimis boleh datang lagi. Timah dan obeng selalu siap menunggu.',
        subCaption: 'Terima kasih telah menjaga lampu bengkel tetap menyala.',
        durationMs: 4800,
        audioCue: 'RAIN_SOFT',
      },
    ],
  },
  B_PROFESSIONAL: {
    id: 'B_PROFESSIONAL',
    badge: 'ENDING B · PROFESIONAL',
    title: 'Teknisi Profesional',
    subtitle: 'Sewa lunas dan karier melesat, meninggalkan gang kecil yang sepi.',
    frames: [
      {
        id: 'b_1',
        visual: 'KIOS_WARM',
        title: 'Amplop Terakhir Terlunasi',
        caption: 'Angka di buku kas cukup untuk menutup seluruh sewa tanpa menyisakan utang.',
        subCaption: 'Namun beberapa kursi di sudut gang tidak pernah sempat diisi cerita utuh.',
        durationMs: 4500,
        audioCue: 'RAIN_SOFT',
      },
      {
        id: 'b_2',
        visual: 'CLEAN_CITY_SHOP',
        title: 'Gerai Baru di Pusat Kota',
        caption: 'Lampu LED putih terang, lantai keramik bersih, dan etalase kaca tanpa satu pun bercak debu.',
        subCaption: 'Semua alat tertata presisi—termasuk pelanggan yang datang sesuai nomor antrean.',
        durationMs: 4800,
        audioCue: 'SILENCE',
      },
      {
        id: 'b_3',
        visual: 'NIGHT_SIGNAL',
        title: 'Tanpa Suara Hujan di Atap Seng',
        caption: 'Kaca ganda kedap suara membuat malam terasa datar dan terlalu hening.',
        subCaption: 'Sekilas tanganmu meraba dek kaset lama, mencari dengung radio yang pernah akrab.',
        durationMs: 4800,
        audioCue: 'SILENCE',
      },
      {
        id: 'b_4',
        visual: 'CLEAN_CITY_SHOP',
        title: 'Reputasi Tanpa Cela',
        caption: 'Nota servis kini bertanda resmi dan margin jauh lebih tenang.',
        subCaption: 'Tetapi sesekali, di sela jam lembur, kau masih merindukan secangkir kopi warung Bu Sari.',
        durationMs: 4800,
        audioCue: 'SILENCE',
      },
    ],
  },
  C_MOVE_ALLEY: {
    id: 'C_MOVE_ALLEY',
    badge: 'ENDING C · MULAI LAGI',
    title: 'Pindah Gang',
    subtitle: 'Ruko lama harus dilepas, tetapi keahlian selalu ikut ke mana pun pergi.',
    frames: [
      {
        id: 'c_1',
        visual: 'FAREWELL_BOXES',
        title: 'Tutup Buku Hari Keempat Belas',
        caption: 'Kas akhir belum cukup mengejar tenggat sewa. Sakelar neon dimatikan satu per satu.',
        subCaption: 'Bau solder hangat perlahan tergantikan aroma kardus cokelat dan lakban.',
        durationMs: 4600,
        audioCue: 'RAIN_SOFT',
      },
      {
        id: 'c_2',
        visual: 'ALL_CUSTOMERS',
        title: 'Termos Kopi di Teras',
        caption: 'Warga gang datang membantu mengikat gulungan kabel di bawah gerimis tipis.',
        subCaption: '"Bengkel boleh pindah, tangan teknisinya tetap sama," ujar Pak Hendra pelan.',
        durationMs: 5000,
        audioCue: 'BELL',
      },
      {
        id: 'c_3',
        visual: 'NEW_ALLEY_RAIN',
        title: 'Berjalan Menyusuri Gang Sebelah',
        caption: 'Papan kayu Korslet Kenangan dipanggul menuju kios sewaan baru yang lebih mungil.',
        subCaption: 'Di saku jaket, Baut menyembulkan kepalanya menatap lampu jalan basah.',
        durationMs: 4800,
        audioCue: 'RAIN_SOFT',
      },
      {
        id: 'c_4',
        visual: 'KIOS_WARM',
        title: 'Soket Pertama yang Kembali Nyala',
        caption: 'Di meja sementara yang baru dibersihkan, solder kembali dipanaskan.',
        subCaption: 'Setiap korsleting selalu punya jalan keluar—termasuk cerita yang belum selesai.',
        durationMs: 4600,
        audioCue: 'RAIN_SOFT',
      },
    ],
  },
};
