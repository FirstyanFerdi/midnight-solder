import { SHOP_THEMES_BY_ID } from '../data/themes';
import { CustomerTrait, ShopThemeId, WeatherType } from '../types/game';
import { createSeededRng } from '../utils/rng';

export type TemplateSlotKind =
  | 'GREETING_COUNTER'
  | 'INTERVIEW_FOLLOWUP'
  | 'HANDOVER_GENERIC'
  | 'CLOSING_THOUGHT';

export interface TemplateContext {
  kind: TemplateSlotKind;
  customerName: string;
  deviceName: string;
  symptomText?: string;
  weather: WeatherType;
  clockMinutes: number;
  shopTheme: ShopThemeId;
  trait?: CustomerTrait;
  seed: number;
}

const WEATHER_LABELS: Record<WeatherType, readonly string[]> = {
  DRIZZLE: ['gerimis tipis', 'rintik tenang', 'hujan halus di luar'],
  HEAVY_RAIN: ['hujan deras', 'kucuran hujan lebat', 'derasnya air malam'],
  THUNDERSTORM: ['badai petir', 'kilat dan guntur', 'angin badai tengah malam'],
};

const HOUR_MOOD_PHRASES: readonly string[] = [
  'jam sembilan lewat',
  'lewat tengah malam',
  'menjelang pukul satu',
  'pukul dua lewat',
  'sebelum jam tutup',
];

const GREET_INTROS_BY_REGISTER: Record<'WARM' | 'DRY' | 'BRISK', readonly string[]> = {
  WARM: [
    'Malam, teknisi. Saya {name} datang membawa {device}.',
    'Halo dari depan konter! {name} menitip {device} sebentar.',
    'Selamat malam di tengah {weatherPhrase}. Saya {name}, mau cek {device}.',
    'Syukur lampu konter masih menyala di {hourPhrase}. Ini {device} milik saya, {name}.',
    'Permisi, {name} mampir pelan-pelan membawa {device}.',
    'Angin dingin membawa saya, {name}, ke sini bareng {device}.',
  ],
  DRY: [
    'Ini {device} saya—keluhannya cukup bikin geleng kepala.',
    'Saya {name}. {device} ini mendadak punya kepribadian sendiri.',
    'Mohon periksa {device} ini sebelum saya tergoda menepuknya pakai sandal.',
    'Saya {name} bawa {device}; gejalanya muncul persis saat {weatherPhrase}.',
    'Cuma di jam begini {name} dan {device} bandel masih berkeliaran.',
    'Tolong dengarkan keluhan {device} ini sebentar, {name} sudah kehabisan akal.',
  ],
  BRISK: [
    'Malam, saya {name}. Boleh cek {device} ini sebentar?',
    'Singkat saja, {name} perlu perbaiki {device} biar besok bisa dipakai.',
    'Saya {name}, mampir sejenak di {hourPhrase} untuk {device}.',
    'Di luar {weatherPhrase}, jadi saya langsung saja taruh {device} di sini.',
    'Mohon bantu lihat {device} milik saya, {name}.',
    'Semoga bengkel belum penuh, {name} bawa {device} yang perlu ditangani.',
  ],
};

const INTERVIEW_BITS: readonly string[] = [
  'Saat {weatherPhrase} mulai turun, {device} ini mengeluarkan bunyi aneh di sebelah {name}.',
  'Terakhir dipakai sekitar {hourPhrase} oleh {name}, lalu tiba-tiba indikatornya berkedip lemah.',
  'Kalau digoyang sedikit di konter {themeName} ini, {device} kadang sempat menyala dua detik.',
  '{name} belum pernah membongkarnya, cuma {device} sempat tersimpan dekat jendela yang lembap.',
  'Saya perhatikan bagian casing {device} terasa agak hangat saat {weatherPhrase}.',
  'Kata {name}, komponen di dalam {device} mungkin sekadar kelelahan dimakan usia di {hourPhrase}.',
  'Sewaktu {weatherPhrase}, {device} mulai terdengar serak setiap tombol utamanya ditekan {name}.',
  'Menurut catatan {name}, gejala pada {device} pertama muncul beberapa malam sebelum mampir ke {themeName}.',
];

const GREET_BRIDGES: readonly string[] = [
  'Nuansa {themeName} di dalam sini rasanya langsung meredakan cemas {name}.',
  'Di jalan barusan lumayan basah karena {weatherPhrase}, tapi {device} tetap aman terbungkus.',
  'Sejak kemarin sore {device} ini terus ngambek setiap disentuh {name}.',
  '{name} sudah membungkusnya rapat supaya {device} tidak kena lembap di {hourPhrase}.',
  'Tetangga bilang bengkel tengah malam {themeName} ini paling sabar memeriksa {device}.',
  'Kelihatannya masih ada harapan bagi {device} selama ketemu tangan yang telaten.',
  'Di {hourPhrase} begini biasanya jarang bengkel buka saat {weatherPhrase}.',
  'Semoga pemeriksaan awal {device} menemukan penyakitnya tanpa drama berlebih.',
];

const HANDOVER_CLOSERS: readonly string[] = [
  'Terima kasih banyak sudah menyelamatkan {device} di tengah {weatherPhrase}!',
  'Rasanya lega bagi {name} pulang membawa {device} sehat di {hourPhrase}.',
  'Kalau kelak {device} rewel lagi, {name} pasti kembali ke sudut {themeName} ini.',
  'Sukses selalu jaga malamnya—terima kasih atas kesabaran untuk {device}.',
  'Nanti {name} ceritakan ke tetangga betapa rapi kerja di Midnight Solder!',
  'Sampai ketemu lagi di malam berikutnya, salam hangat dari {name}.',
];

const CLOSING_REFLECTIONS: readonly string[] = [
  'Jam kerja di sudut {themeName} berakhir tenang bersama sisa rintik {weatherPhrase}.',
  'Satu malam lagi terlewati di {hourPhrase}; meja rapi dan komponen tersimpan aman.',
  'Lampu etalase meredup perlahan, menandai servis terakhir untuk {device} sudah tuntas.',
  'Semua catatan {name} telah masuk buku; besok pagi gang akan terbangun lebih hangat.',
  'Solder beristirahat, teh mendingin, dan hujan masih bernyanyi pelan di atap seng.',
  'Penutup malam tiba tanpa tergesa—selalu ada ruang untuk memperbaiki esok hari.',
];

function getRegisterForTrait(trait?: CustomerTrait): 'WARM' | 'DRY' | 'BRISK' {
  if (trait === 'REWEL' || trait === 'NOSTALGIA' || trait === 'HEMAT') return 'DRY';
  if (trait === 'TERBURU' || trait === 'TELITI') return 'BRISK';
  return 'WARM';
}

function getHourLabel(clockMinutes: number): string {
  const idx = Math.min(
    HOUR_MOOD_PHRASES.length - 1,
    Math.max(0, Math.floor((Math.max(0, clockMinutes) / 360) * HOUR_MOOD_PHRASES.length))
  );
  return HOUR_MOOD_PHRASES[idx];
}

function sanitizeMaxLines(text: string, maxLines = 3): string {
  const lines = text
    .split(/\r?\n+/)
    .map((l) => l.trim())
    .filter(Boolean)
    .slice(0, maxLines);
  return lines.join('\n').replace(/\{[^}]+\}/g, '').trim();
}

export function composeTemplateText(ctx: TemplateContext): string {
  const rng = createSeededRng(ctx.seed);
  const weatherOptions = WEATHER_LABELS[ctx.weather] ?? WEATHER_LABELS.DRIZZLE;
  const weatherPhrase = weatherOptions[Math.floor(rng() * weatherOptions.length)];
  const hourPhrase = getHourLabel(ctx.clockMinutes);
  const themeName = SHOP_THEMES_BY_ID[ctx.shopTheme]?.name ?? 'Amber Klasik';
  const register = getRegisterForTrait(ctx.trait);

  const fill = (raw: string) =>
    raw
      .split('{name}').join(ctx.customerName.trim() || 'Warga')
      .split('{device}').join(ctx.deviceName.trim() || 'perangkat')
      .split('{weatherPhrase}').join(weatherPhrase)
      .split('{hourPhrase}').join(hourPhrase)
      .split('{themeName}').join(themeName);

  let sentence1 = '';
  let sentence2 = '';

  if (ctx.kind === 'GREETING_COUNTER') {
    const intros = GREET_INTROS_BY_REGISTER[register];
    sentence1 = fill(intros[Math.floor(rng() * intros.length)]);
    sentence2 = fill(GREET_BRIDGES[Math.floor(rng() * GREET_BRIDGES.length)]);
  } else if (ctx.kind === 'INTERVIEW_FOLLOWUP') {
    const pool = INTERVIEW_BITS;
    const i1 = Math.floor(rng() * pool.length);
    const i2 = (i1 + 1 + Math.floor(rng() * (pool.length - 1))) % pool.length;
    sentence1 = fill(pool[i1]);
    sentence2 = fill(pool[i2]);
  } else if (ctx.kind === 'HANDOVER_GENERIC') {
    const bridges = GREET_BRIDGES;
    sentence1 = fill(bridges[Math.floor(rng() * bridges.length)]);
    sentence2 = fill(HANDOVER_CLOSERS[Math.floor(rng() * HANDOVER_CLOSERS.length)]);
  } else {
    sentence1 = fill(CLOSING_REFLECTIONS[Math.floor(rng() * CLOSING_REFLECTIONS.length)]);
    sentence2 = fill(HANDOVER_CLOSERS[Math.floor(rng() * HANDOVER_CLOSERS.length)]);
  }

  return sanitizeMaxLines(`${sentence1} ${sentence2}`, 3);
}

/**
 * Menghitung batas bawah jumlah kombinasi unik teoretis dari TemplateText.
 */
export function getTemplateCombinationCount(): number {
  const weatherVars = 3;
  const hourVars = HOUR_MOOD_PHRASES.length;
  const themeVars = 6;
  const introVars =
    GREET_INTROS_BY_REGISTER.WARM.length +
    GREET_INTROS_BY_REGISTER.DRY.length +
    GREET_INTROS_BY_REGISTER.BRISK.length;
  const bridgeVars = GREET_BRIDGES.length;
  return introVars * bridgeVars * weatherVars * hourVars * themeVars;
}
