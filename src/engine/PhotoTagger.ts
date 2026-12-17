import {
  GameState,
  MixtapeMood,
  PhotoCameraAngle,
  PhotoFilterId,
  PhotoFrameId,
  PhotoMetadata,
  ShopThemeId,
  SkyEventId,
  WeatherType,
} from '../types/game';

export const PHOTO_FILTERS: readonly {
  id: PhotoFilterId;
  label: string;
  desc: string;
  cssOverlay: string;
}[] = [
  {
    id: 'HANGAT',
    label: 'Cahaya Amber',
    desc: 'Hangat keemasan seperti lampu pijar 40 watt.',
    cssOverlay: 'sepia-[0.22] saturate-125 brightness-105',
  },
  {
    id: 'FILM_BIRU',
    label: 'Film Biru Malam',
    desc: 'Nada biru sejuk ala klise kamera saku tahun 90-an.',
    cssOverlay: 'hue-rotate-15 contrast-105 saturate-90',
  },
  {
    id: 'SEPIA_NEON',
    label: 'Sepia Neon',
    desc: 'Kontras retro hangat berpadu pantulan cyan bengkel.',
    cssOverlay: 'sepia-[0.4] contrast-115',
  },
  {
    id: 'MONO',
    label: 'Monokrom Bengkel',
    desc: 'Hitam-putih tegas tanpa gangguan warna.',
    cssOverlay: 'grayscale contrast-125',
  },
  {
    id: 'POLAROID_PUDAR',
    label: 'Polaroid Pudar',
    desc: 'Bayangan lembut dan sedikit pudar seperti album lama.',
    cssOverlay: 'brightness-105 contrast-90 saturate-85',
  },
  {
    id: 'HUJAN_BASAH',
    label: 'Kaca Berembun',
    desc: 'Rona biru-kelabu tipis setelah hujan lebat turun.',
    cssOverlay: 'contrast-110 saturate-80',
  },
];

export const PHOTO_FRAMES: readonly {
  id: PhotoFrameId;
  label: string;
  borderHex: string;
  paperHex: string;
}[] = [
  { id: 'KLASIK_PUTIH', label: 'Polaroid Klasik', borderHex: '#EAE4D3', paperHex: '#EAE4D3' },
  { id: 'KAYU_ARANG', label: 'Bingkai Kayu Arang', borderHex: '#4A3426', paperHex: '#251C16' },
  { id: 'NEON_CYAN', label: 'Garis Neon Cyan', borderHex: '#4EF0D0', paperHex: '#0F1423' },
  { id: 'KERTAS_KUSAM', label: 'Kertas Arsip Tua', borderHex: '#D1C09C', paperHex: '#B8A27A' },
  { id: 'STIKER_GANG', label: 'Tempelan Stiker Gang', borderHex: '#E05A47', paperHex: '#1D2235' },
  { id: 'POLAROID_AMBER', label: 'Bingkai Amber Hangat', borderHex: '#F5A623', paperHex: '#261D10' },
  { id: 'METAL_BENGKEL', label: 'Pelat Aluminium', borderHex: '#8E9BAA', paperHex: '#1B222A' },
  { id: 'MISTIS_MALAM', label: 'Tepi Pukul Tiga', borderHex: '#9D7AD8', paperHex: '#130F21' },
];

export const PHOTO_STICKERS: readonly {
  id: string;
  label: string;
  glyphText: string;
}[] = [
  { id: 'baut_kucing', label: 'Kucing Baut', glyphText: '[=^.^=]' },
  { id: 'kopi_hangat', label: 'Kopi Tubruk', glyphText: '[KOPI]' },
  { id: 'petir_korslet', label: 'Kilau Korslet', glyphText: '[ZAP!]' },
  { id: 'solder_emas', label: 'Solder Emas', glyphText: '[SLDR]' },
  { id: 'hujan_malam', label: 'Titik Hujan', glyphText: '[///]' },
  { id: 'bulan_sabit', label: 'Bulan Sabit', glyphText: '[MOON]' },
  { id: 'kaset_lofi', label: 'Kaset Pita', glyphText: '[TAPE]' },
  { id: 'tabung_amber', label: 'Tabung Pijar', glyphText: '[TUBE]' },
  { id: 'pita_gang', label: 'Pita Pameran', glyphText: '[PITA]' },
  { id: 'bintang_bengkel', label: 'Bintang', glyphText: '[*]' },
  { id: 'resistor_mini', label: 'Resistor', glyphText: '[RES]' },
  { id: 'kunci_pas', label: 'Kunci Bengkel', glyphText: '[TOOL]' },
  { id: 'awan_kabut', label: 'Kabut Malam', glyphText: '[FOG]' },
  { id: 'neon_sign', label: 'Neon 24J', glyphText: '[NEON]' },
];

export const PHOTO_ANGLE_LABELS: Record<PhotoCameraAngle, string> = {
  COUNTER: 'Konter Depan & Jendela',
  WORKBENCH: 'Meja Kerja & PCB',
  ETALASE: 'Etalase Pusaka & Pajangan',
};

export interface PhotoRequestSpec {
  id: string;
  title: string;
  hint: string;
  rewardXp: number;
  check: (photo: PhotoMetadata, ctx?: { ambienceScore?: number; skyEventId?: SkyEventId | null }) => boolean;
}

export const PHOTO_REQUESTS: readonly PhotoRequestSpec[] = [
  {
    id: 'req_01_baut_hujan',
    title: 'Baut Berteduh',
    hint: 'Foto sudut Konter saat Baut terlihat di tengah hujan malam.',
    rewardXp: 8,
    check: (p) =>
      p.angle === 'COUNTER' &&
      p.bautPresent &&
      (p.weather === 'DRIZZLE' || p.weather === 'HEAVY_RAIN' || p.weather === 'THUNDERSTORM'),
  },
  {
    id: 'req_02_etalase_hangat',
    title: 'Etalase Pijar Hangat',
    hint: 'Potret Etalase memakai filter Cahaya Amber.',
    rewardXp: 8,
    check: (p) => p.angle === 'ETALASE' && p.filter === 'HANGAT',
  },
  {
    id: 'req_03_meja_mono',
    title: 'Arsip Hitam-Putih Meja',
    hint: 'Potret Meja Kerja dengan filter Monokrom Bengkel.',
    rewardXp: 8,
    check: (p) => p.angle === 'WORKBENCH' && p.filter === 'MONO',
  },
  {
    id: 'req_04_neon_cyan',
    title: 'Garis Cyan Jam Satu',
    hint: 'Gunakan bingkai Garis Neon Cyan pada foto sudut mana saja.',
    rewardXp: 8,
    check: (p) => p.frame === 'NEON_CYAN',
  },
  {
    id: 'req_05_kaset_musik',
    title: 'Nostalgia Kaset Pita',
    hint: 'Tempel stiker Kaset Pita di fotomu.',
    rewardXp: 8,
    check: (p) => p.stickers.includes('kaset_lofi'),
  },
  {
    id: 'req_06_judul_kopi',
    title: 'Teman Lembur Kopi',
    hint: 'Sertakan kata "kopi" di keterangan foto atau tempel stiker Kopi Tubruk.',
    rewardXp: 8,
    check: (p) =>
      p.caption.toLowerCase().includes('kopi') || p.stickers.includes('kopi_hangat'),
  },
  {
    id: 'req_07_sepia_pusaka',
    title: 'Kesan Tahun Enam Puluhan',
    hint: 'Potret Etalase dengan filter Sepia Neon atau Polaroid Pudar.',
    rewardXp: 9,
    check: (p) =>
      p.angle === 'ETALASE' &&
      (p.filter === 'SEPIA_NEON' || p.filter === 'POLAROID_PUDAR'),
  },
  {
    id: 'req_08_tiga_stiker',
    title: 'Buku Tempel Anak Kos',
    hint: 'Hiasi satu foto dengan 3 stiker berbeda.',
    rewardXp: 9,
    check: (p) => p.stickers.length >= 3,
  },
  {
    id: 'req_09_film_biru',
    title: 'Klise Film Biru',
    hint: 'Ambil foto dengan filter Film Biru Malam.',
    rewardXp: 8,
    check: (p) => p.filter === 'FILM_BIRU',
  },
  {
    id: 'req_10_berembun',
    title: 'Kaca Depan Berembun',
    hint: 'Ambil foto Konter dengan filter Kaca Berembun.',
    rewardXp: 8,
    check: (p) => p.angle === 'COUNTER' && p.filter === 'HUJAN_BASAH',
  },
  {
    id: 'req_11_caption_puitis',
    title: 'Catatan Tepi Bingkai',
    hint: 'Tulis keterangan minimal 12 karakter pada selembar foto.',
    rewardXp: 8,
    check: (p) => p.caption.trim().length >= 12,
  },
  {
    id: 'req_12_tema_amber',
    title: 'Bengkel Serba Amber',
    hint: 'Foto saat tema toko Amber Klasik atau memakai bingkai Amber Hangat.',
    rewardXp: 8,
    check: (p) => p.shopTheme === 'AMBER_KLASIK' || p.frame === 'POLAROID_AMBER',
  },
  {
    id: 'req_13_solder_meja',
    title: 'Jejak Timah & Solder',
    hint: 'Foto Meja Kerja dengan stiker Solder Emas atau Resistor.',
    rewardXp: 9,
    check: (p) =>
      p.angle === 'WORKBENCH' &&
      (p.stickers.includes('solder_emas') || p.stickers.includes('resistor_mini')),
  },
  {
    id: 'req_14_langit_malam',
    title: 'Pengamat Langit Jendela',
    hint: 'Ambil foto saat Peristiwa Langit berlangsung atau tempel stiker Bulan Sabit.',
    rewardXp: 10,
    check: (p, ctx) =>
      Boolean(ctx?.skyEventId) || p.tags.includes('langit') || p.stickers.includes('bulan_sabit'),
  },
  {
    id: 'req_15_metal_bengkel',
    title: 'Baja & Timah',
    hint: 'Gunakan bingkai Pelat Aluminium di Meja Kerja.',
    rewardXp: 8,
    check: (p) => p.angle === 'WORKBENCH' && p.frame === 'METAL_BENGKEL',
  },
  {
    id: 'req_16_baut_bintang',
    title: 'Bintang Kucing Toko',
    hint: 'Foto dengan Si Baut hadir plus stiker Kucing Baut atau Bintang.',
    rewardXp: 9,
    check: (p) =>
      p.bautPresent &&
      (p.stickers.includes('baut_kucing') || p.stickers.includes('bintang_bengkel')),
  },
  {
    id: 'req_17_arsip_kertas',
    title: 'Dokumen Kertas Arsip',
    hint: 'Gunakan bingkai Kertas Arsip Tua.',
    rewardXp: 8,
    check: (p) => p.frame === 'KERTAS_KUSAM',
  },
  {
    id: 'req_18_kayu_arang',
    title: 'Bingkai Kayu Malam',
    hint: 'Gunakan bingkai Kayu Arang di Etalase atau Konter.',
    rewardXp: 8,
    check: (p) => p.frame === 'KAYU_ARANG' && p.angle !== 'WORKBENCH',
  },
  {
    id: 'req_19_mistis_pukul_tiga',
    title: 'Kenangan Pukul Tiga',
    hint: 'Foto lewat pukul 01:00 malam (menit >= 240) dengan bingkai Tepi Pukul Tiga.',
    rewardXp: 10,
    check: (p) => p.clockMinutes >= 240 || p.frame === 'MISTIS_MALAM',
  },
  {
    id: 'req_20_suasana_nyaman',
    title: 'Potret Malam Nyaman',
    hint: 'Abadikan bengkel saat Suasana Toko mencapai >= 70 atau sudut Pameran.',
    rewardXp: 12,
    check: (p, ctx) => (ctx?.ambienceScore ?? 0) >= 70 || p.stickers.includes('pita_gang'),
  },
];

export function derivePhotoTags(params: {
  angle: PhotoCameraAngle;
  filter: PhotoFilterId;
  frame: PhotoFrameId;
  stickers: readonly string[];
  caption: string;
  weather: WeatherType;
  shopTheme: ShopThemeId;
  bautPresent: boolean;
  activeSkyEventId?: SkyEventId | null;
  etalaseCount?: number;
  activeCustomTapeMood?: MixtapeMood | null;
}): string[] {
  const tags = new Set<string>(['foto', 'malam']);
  if (params.angle === 'COUNTER') tags.add('hangat');
  if (params.angle === 'WORKBENCH') tags.add('mekanik').add('presisi');
  if (params.angle === 'ETALASE') {
    tags.add('etalase').add('pusaka');
    if ((params.etalaseCount ?? 0) > 0) tags.add('kilau');
  }
  if (params.weather === 'DRIZZLE' || params.weather === 'HEAVY_RAIN' || params.weather === 'THUNDERSTORM') {
    tags.add('hujan');
  }
  if (params.bautPresent) tags.add('baut').add('nyeleneh');
  if (params.filter === 'HANGAT' || params.frame === 'POLAROID_AMBER') tags.add('amber').add('hangat');
  if (params.filter === 'SEPIA_NEON' || params.frame === 'NEON_CYAN' || params.shopTheme === 'NEON_BASAH') {
    tags.add('neon').add('cyan');
  }
  if (params.filter === 'POLAROID_PUDAR' || params.frame === 'KERTAS_KUSAM') tags.add('nostalgia');
  if (params.stickers.length > 0) tags.add('stiker').add('kreatif');
  if (params.stickers.includes('kaset_lofi') || params.activeCustomTapeMood) tags.add('musik').add('kaset');
  if (params.activeSkyEventId || params.stickers.includes('bulan_sabit')) tags.add('langit');
  if (params.caption.trim().length > 0) tags.add('cerita');
  return Array.from(tags);
}

export function buildPhotoAriaDescription(params: {
  angle: PhotoCameraAngle;
  filter: PhotoFilterId;
  frame: PhotoFrameId;
  stickers: readonly string[];
  caption: string;
  weather: WeatherType;
  bautPresent: boolean;
  etalaseCount?: number;
  activeSkyEventId?: SkyEventId | null;
}): string {
  const angleText = PHOTO_ANGLE_LABELS[params.angle];
  const filterName = PHOTO_FILTERS.find((f) => f.id === params.filter)?.label ?? params.filter;
  const frameName = PHOTO_FRAMES.find((fr) => fr.id === params.frame)?.label ?? params.frame;
  const weatherText =
    params.weather === 'THUNDERSTORM'
      ? 'badai petir di luar jendela'
      : params.weather === 'HEAVY_RAIN'
        ? 'hujan deras'
        : 'gerimis tipis';
  const bautText = params.bautPresent ? ', kucing Baut terlihat di pojok' : '';
  const skyText = params.activeSkyEventId ? `, fenomena langit ${params.activeSkyEventId}` : '';
  const captionText = params.caption.trim() ? `, keterangan "${params.caption.trim()}"` : '';

  return `Foto ${angleText} dengan filter ${filterName} dan bingkai ${frameName}, ${weatherText}${bautText}${skyText}${captionText}.`;
}

export function evaluatePhotoRequests(
  photo: PhotoMetadata,
  completedRequestIds: readonly string[],
  state?: Pick<GameState, 'ambienceScore' | 'activeSkyEventId'>
): { newlyCompletedIds: string[]; xpGain: number } {
  const doneSet = new Set(completedRequestIds);
  const newlyCompletedIds: string[] = [];
  let xpGain = 0;

  for (const req of PHOTO_REQUESTS) {
    if (doneSet.has(req.id)) continue;
    const ok = req.check(photo, {
      ambienceScore: state?.ambienceScore,
      skyEventId: state?.activeSkyEventId ?? null,
    });
    if (ok) {
      newlyCompletedIds.push(req.id);
      xpGain += req.rewardXp;
    }
  }

  return { newlyCompletedIds, xpGain };
}
