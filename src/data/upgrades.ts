import { UpgradeId } from '../types/game';
import { UPGRADE_COSTS } from './balance';

export interface UpgradeBlueprint {
  id: UpgradeId;
  category: 'ALAT' | 'COZY';
  name: string;
  cost: number;
  effectText: string;
}

export const UPGRADES: UpgradeBlueprint[] = [
  {
    id: 'solder_digital',
    category: 'ALAT',
    name: 'Solder Digital Presisi',
    cost: UPGRADE_COSTS.solder_digital,
    effectText: 'Zona emas solder +30% lebih lebar.',
  },
  {
    id: 'obeng_elektrik',
    category: 'ALAT',
    name: 'Obeng Elektrik Mini',
    cost: UPGRADE_COSTS.obeng_elektrik,
    effectText: 'Buka/pasang baut 2× lebih cepat.',
  },
  {
    id: 'kaca_pembesar',
    category: 'ALAT',
    name: 'Kaca Pembesar LED',
    cost: UPGRADE_COSTS.kaca_pembesar,
    effectText: 'Menandai 1 komponen rusak otomatis saat casing dibuka.',
  },
  {
    id: 'blower_kompresor',
    category: 'ALAT',
    name: 'Blower Kompresor Halus',
    cost: UPGRADE_COSTS.blower_kompresor,
    effectText: 'Efektivitas & radius bersih debu +50%.',
  },
  {
    id: 'kucing_baut',
    category: 'COZY',
    name: 'Kucing Kampung "Baut"',
    cost: UPGRADE_COSTS.kucing_baut,
    effectText: 'Menemani di sudut konter; kesabaran pelanggan +25%.',
  },
  {
    id: 'pemutar_lofi',
    category: 'COZY',
    name: 'Pemutar Kaset Lo-Fi',
    cost: UPGRADE_COSTS.pemutar_lofi,
    effectText: 'Suasana tenang; penurunan Fokus −30%.',
  },
  {
    id: 'lampu_amber',
    category: 'COZY',
    name: 'Lampu Meja Amber Hemat Daya',
    cost: UPGRADE_COSTS.lampu_amber,
    effectText: 'Listrik harian −Rp7.000 & bebas denda listrik daya tinggi.',
  },
  {
    id: 'mesin_kopi',
    category: 'COZY',
    name: 'Mesin Seduh Kopi Tubruk',
    cost: UPGRADE_COSTS.mesin_kopi,
    effectText: '1 kopi tubruk gratis per malam (Fokus penuh 100%).',
  },
];
