import { ComponentKey } from '../types/game';
import { COMPONENT_PACK_SIZE, COMPONENT_PRICES } from './balance';

export interface ComponentMeta {
  key: ComponentKey;
  name: string;
  shortName: string;
  description: string;
  price: number;
  packSize: number;
  availableInMvpShop: boolean;
  symbol: 'circle' | 'triangle' | 'square' | 'diamond' | 'coil';
  colorHex: string;
}

export const COMPONENT_CATALOG: Record<ComponentKey, ComponentMeta> = {
  solderTin: {
    key: 'solderTin',
    name: 'Timah Solder (1 Roll)',
    shortName: 'Timah',
    description: '1 roll berisi 10 titik solder. Wajib tersedia saat menyolder.',
    price: COMPONENT_PRICES.solderTin,
    packSize: COMPONENT_PACK_SIZE.solderTin,
    availableInMvpShop: true,
    symbol: 'coil',
    colorHex: '#C5D0D8',
  },
  resistor: {
    key: 'resistor',
    name: 'Resistor / Sekering',
    shortName: 'Resistor',
    description: 'Penahan arus dasar untuk perangkat Tier 1 & alat rumah tangga.',
    price: COMPONENT_PRICES.resistor,
    packSize: COMPONENT_PACK_SIZE.resistor,
    availableInMvpShop: true,
    symbol: 'square',
    colorHex: '#E8A87C',
  },
  capacitor: {
    key: 'capacitor',
    name: 'Kapasitor Elektrolit',
    shortName: 'Kapasitor',
    description: 'Penstabil audio & daya. Perhatikan polaritas + / - saat pasang.',
    price: COMPONENT_PRICES.capacitor,
    packSize: COMPONENT_PACK_SIZE.capacitor,
    availableInMvpShop: true,
    symbol: 'circle',
    colorHex: '#4EF0D0',
  },
  copperWire: {
    key: 'copperWire',
    name: 'Kabel Tembaga (Jumper)',
    shortName: 'Kabel (5 petak)',
    description: '1 unit berisi 5 petak jalur PCB untuk mini-game Trace Routing.',
    price: COMPONENT_PRICES.copperWire,
    packSize: COMPONENT_PACK_SIZE.copperWire,
    availableInMvpShop: true,
    symbol: 'diamond',
    colorHex: '#D97742',
  },
  icChip: {
    key: 'icChip',
    name: 'IC Chip / Tabung Vakum',
    shortName: 'IC Chip',
    description: 'Komponen utama perangkat Tier 2 & 3. Stok supplier maks 3/hari.',
    price: COMPONENT_PRICES.icChip,
    packSize: COMPONENT_PACK_SIZE.icChip,
    availableInMvpShop: true,
    symbol: 'square',
    colorHex: '#8E9AAF',
  },
  batteryBelt: {
    key: 'batteryBelt',
    name: 'Baterai Koin / Sabuk',
    shortName: 'Baterai / Sabuk',
    description: 'Sumber daya cadangan dan sabuk penggerak untuk jam, walkman, & kamera.',
    price: COMPONENT_PRICES.batteryBelt,
    packSize: COMPONENT_PACK_SIZE.batteryBelt,
    availableInMvpShop: true,
    symbol: 'triangle',
    colorHex: '#F5A623',
  },
  scrapPart: {
    key: 'scrapPart',
    name: 'Komponen Rongsokan (Scrap)',
    shortName: 'Scrap',
    description: 'Pengganti darurat dari kanibalisasi Junk Bin (kualitas K=75).',
    price: COMPONENT_PRICES.scrapPart,
    packSize: COMPONENT_PACK_SIZE.scrapPart,
    availableInMvpShop: false,
    symbol: 'diamond',
    colorHex: '#9E8E72',
  },
};

export const MVP_SHOP_COMPONENTS: ComponentMeta[] = Object.values(COMPONENT_CATALOG).filter(
  (item) => item.availableInMvpShop
);
