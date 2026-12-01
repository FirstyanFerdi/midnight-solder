import { ComponentKey, MiniGameType, Tier } from '../types/game';
import { ECONOMY_BALANCE } from './balance';

export interface DeviceModuleBlueprint {
  id: string;
  label: string;
  type: MiniGameType;
  position: { x: number; y: number };
  requiredPart?: ComponentKey;
  difficulty: 1 | 2 | 3;
}

export interface DeviceBlueprint {
  id: string;
  name: string;
  tier: Tier;
  basePay: number;
  screwsTotal: number;
  initialDust: number;
  symptomText: string;
  estimatedParts: ComponentKey[];
  modules: DeviceModuleBlueprint[];
}

export const DEVICES: Record<string, DeviceBlueprint> = {
  senter_jadul: {
    id: 'senter_jadul',
    name: 'Senter Tahan Banting',
    tier: 1,
    basePay: ECONOMY_BALANCE.tierServicePay[1],
    screwsTotal: 2,
    initialDust: 55,
    symptomText: 'Cahayanya kedap-kedip kayak kode morse tiap kali digoyang.',
    estimatedParts: ['solderTin', 'resistor'],
    modules: [
      {
        id: 'mod_switch_solder',
        label: 'Pin Sakelar Geser',
        type: 'SOLDERING',
        position: { x: 34, y: 42 },
        requiredPart: 'solderTin',
        difficulty: 1,
      },
      {
        id: 'mod_resistor_swap',
        label: 'Resistor Pembatas LED',
        type: 'COMPONENT_SWAP',
        position: { x: 66, y: 54 },
        requiredPart: 'resistor',
        difficulty: 1,
      },
    ],
  },
  radio_saku: {
    id: 'radio_saku',
    name: 'Radio Saku AM/FM',
    tier: 1,
    basePay: ECONOMY_BALANCE.tierServicePay[1],
    screwsTotal: 4,
    initialDust: 70,
    symptomText: 'Bunyinya cuma desis hujan, padahal lagi nggak nyetel lagu galau.',
    estimatedParts: ['solderTin', 'capacitor'],
    modules: [
      {
        id: 'mod_cap_swap',
        label: 'Kapasitor Filter Audio',
        type: 'COMPONENT_SWAP',
        position: { x: 38, y: 58 },
        requiredPart: 'capacitor',
        difficulty: 2,
      },
      {
        id: 'mod_speaker_solder',
        label: 'Kaki Spiker Internal',
        type: 'SOLDERING',
        position: { x: 68, y: 38 },
        requiredPart: 'solderTin',
        difficulty: 1,
      },
    ],
  },
  jam_digital: {
    id: 'jam_digital',
    name: 'Jam Digital Meja',
    tier: 1,
    basePay: ECONOMY_BALANCE.tierServicePay[1],
    screwsTotal: 4,
    initialDust: 62,
    symptomText: 'Angkanya nyala separuh dan selalu reset ke 00:00 pas mati lampu.',
    estimatedParts: ['batteryBelt', 'solderTin'],
    modules: [
      {
        id: 'mod_batt_swap',
        label: 'Baterai Koin Memori',
        type: 'COMPONENT_SWAP',
        position: { x: 32, y: 48 },
        requiredPart: 'batteryBelt',
        difficulty: 1,
      },
      {
        id: 'mod_seg_solder',
        label: 'Pin Layar 7-Segmen',
        type: 'SOLDERING',
        position: { x: 64, y: 46 },
        requiredPart: 'solderTin',
        difficulty: 2,
      },
    ],
  },
};

export const TIER_1_DEVICE_IDS = Object.keys(DEVICES);
