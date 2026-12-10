import { MixtapeMood, ShopThemeId, WeatherType } from '../types/game';

export interface ShopThemeSpec {
  id: ShopThemeId;
  name: string;
  tagline: string;
  accentHex: string;
  lampTintHex: string;
  preferredWeather: readonly WeatherType[];
  preferredMoods: readonly MixtapeMood[];
  decorHint: string;
}

export const SHOP_THEMES: readonly ShopThemeSpec[] = [
  {
    id: 'AMBER_KLASIK',
    name: 'Amber Klasik',
    tagline: 'Lampu meja hangat, poster hujan, dan bau fluks solder tengah malam.',
    accentHex: '#F5A623',
    lampTintHex: '#FFE099',
    preferredWeather: ['DRIZZLE', 'HEAVY_RAIN'],
    preferredMoods: ['HANGAT', 'SENDU'],
    decorHint: 'Cocok dengan Poster Hujan, Toples Kunang, Lampion Gang, & Jam Pasir.',
  },
  {
    id: 'NEON_BASAH',
    name: 'Neon Basah',
    tagline: 'Pantulan cyan osiloskop dan akuarium mini di balik kaca berembun.',
    accentHex: '#4EF0D0',
    lampTintHex: '#8BF7E2',
    preferredWeather: ['HEAVY_RAIN', 'THUNDERSTORM'],
    preferredMoods: ['MISTERIUS', 'SENDU'],
    decorHint: 'Cocok dengan Akuarium Mini Neon, Ornamen Sirkuit, & Kaset Neon Basah.',
  },
  {
    id: 'KAYU_HANGAT',
    name: 'Kayu Hangat',
    tagline: 'Nuansa kedai tradisional dari kayu kenari, teko poci, dan radio tua.',
    accentHex: '#D97736',
    lampTintHex: '#F7BE7C',
    preferredWeather: ['DRIZZLE', 'HEAVY_RAIN'],
    preferredMoods: ['HANGAT', 'CERIA'],
    decorHint: 'Cocok dengan Radio Kayu Mini, Teko Teh, Keset Silakan, & Bantal Baut.',
  },
  {
    id: 'LAB_RETRO',
    name: 'Laboratorium Retro',
    tagline: 'Meja ukur presisi dengan buku skema klasik dan kap lampu enamel hijau.',
    accentHex: '#63D48A',
    lampTintHex: '#EAE4D3',
    preferredWeather: ['THUNDERSTORM', 'DRIZZLE'],
    preferredMoods: ['MISTERIUS', 'HANGAT'],
    decorHint: 'Cocok dengan Buku Skema, Globe Vintage, Kap Enamel, & Plakat Bintang.',
  },
  {
    id: 'KEBUN_KECIL',
    name: 'Kebun Kecil',
    tagline: 'Monstera, kaktus kaleng timah, dan palem sudut menyegarkan udara bengkel.',
    accentHex: '#52B788',
    lampTintHex: '#D9F0C7',
    preferredWeather: ['DRIZZLE', 'HEAVY_RAIN'],
    preferredMoods: ['CERIA', 'HANGAT'],
    decorHint: 'Cocok dengan Pot Monstera, Kaktus Kaleng, Palem Sudut, & Lonceng Kaca.',
  },
  {
    id: 'PANGGUNG_LOFI',
    name: 'Panggung Lo-Fi',
    tagline: 'Ruang rekaman kamar berhias peti kaset retro, piringan, dan lampu peri.',
    accentHex: '#B69CFF',
    lampTintHex: '#E5D4FF',
    preferredWeather: ['HEAVY_RAIN', 'THUNDERSTORM'],
    preferredMoods: ['SENDU', 'CERIA'],
    decorHint: 'Cocok dengan Pemutar Piringan, Peti Kaset, Lampu Peri, & Kucing Keberuntungan.',
  },
];

export const SHOP_THEMES_BY_ID: Record<ShopThemeId, ShopThemeSpec> = SHOP_THEMES.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<ShopThemeId, ShopThemeSpec>
);
