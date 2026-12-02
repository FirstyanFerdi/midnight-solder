import { NightCardDefinition } from '../types/game';

export const NIGHT_CARDS: readonly NightCardDefinition[] = [
  {
    id: 'card_hujan_rejeki',
    name: 'Hujan Rejeki',
    upsideText: 'Tip pelanggan +30%',
    downsideText: 'Kesabaran antrean -20%',
    modifiers: { tipMultiplierDelta: 0.3, patienceMultiplierDelta: -0.2 },
  },
  {
    id: 'card_gudang_berantakan',
    name: 'Gudang Berantakan',
    upsideText: 'Barang Loak +1 stok jual & XP +10%',
    downsideText: 'Debu awal perangkat +15%',
    modifiers: { junkExtraItems: 1, xpMultiplierDelta: 0.1, initialDustDelta: 15 },
  },
  {
    id: 'card_malam_sunyi',
    name: 'Malam Sunyi',
    upsideText: 'Penurunan Fokus -40%',
    downsideText: 'Jumlah pelanggan -1 malam ini',
    modifiers: { focusDecayMultiplier: 0.6, customerCountDelta: -1 },
  },
  {
    id: 'card_borongan_lembur',
    name: 'Borongan Lembur',
    upsideText: 'Pelanggan +1 & XP +15%',
    downsideText: 'Tarif jasa dasar -10%',
    modifiers: { customerCountDelta: 1, xpMultiplierDelta: 0.15, servicePayMultiplierDelta: -0.1 },
  },
  {
    id: 'card_timah_panas',
    name: 'Timah Panas',
    upsideText: 'XP perbaikan +25% & tip +10%',
    downsideText: 'Penurunan Fokus +25%',
    modifiers: { xpMultiplierDelta: 0.25, tipMultiplierDelta: 0.1, focusDecayMultiplier: 1.25 },
  },
  {
    id: 'card_pelanggan_sabar',
    name: 'Pelanggan Sabar',
    upsideText: 'Kesabaran antrean +25%',
    downsideText: 'Tip pelanggan -15%',
    modifiers: { patienceMultiplierDelta: 0.25, tipMultiplierDelta: -0.15 },
  },
  {
    id: 'card_kilat_malam',
    name: 'Kilat Malam',
    upsideText: 'Tarif jasa +18%',
    downsideText: 'Penurunan Fokus +30%',
    modifiers: { servicePayMultiplierDelta: 0.18, focusDecayMultiplier: 1.3 },
  },
  {
    id: 'card_kopi_pekat',
    name: 'Kopi Pekat',
    upsideText: 'Penurunan Fokus -35% & tip +12%',
    downsideText: 'Tarif jasa -8%',
    modifiers: { focusDecayMultiplier: 0.65, tipMultiplierDelta: 0.12, servicePayMultiplierDelta: -0.08 },
  },
  {
    id: 'card_gerimis_ramah',
    name: 'Gerimis Ramah',
    upsideText: 'Kesabaran +15% & XP +12%',
    downsideText: 'Tarif jasa -8%',
    modifiers: { patienceMultiplierDelta: 0.15, xpMultiplierDelta: 0.12, servicePayMultiplierDelta: -0.08 },
  },
  {
    id: 'card_pasokan_loak',
    name: 'Pasokan Loak',
    upsideText: 'Barang Loak +2 opsi di pagi ini',
    downsideText: 'Tip pelanggan -12% & debu awal +10%',
    modifiers: { junkExtraItems: 2, tipMultiplierDelta: -0.12, initialDustDelta: 10 },
  },
  {
    id: 'card_servis_cepat',
    name: 'Servis Ekspres',
    upsideText: 'Tarif jasa +15% & tip +12%',
    downsideText: 'Kesabaran -22% & Fokus +15% boros',
    modifiers: {
      servicePayMultiplierDelta: 0.15,
      tipMultiplierDelta: 0.12,
      patienceMultiplierDelta: -0.22,
      focusDecayMultiplier: 1.15,
    },
  },
  {
    id: 'card_papan_kotor',
    name: 'Papan Tua Berdebu',
    upsideText: 'Tip +22% & XP +20%',
    downsideText: 'Debu awal perangkat +20%',
    modifiers: { tipMultiplierDelta: 0.22, xpMultiplierDelta: 0.2, initialDustDelta: 20 },
  },
  {
    id: 'card_tamu_loyal',
    name: 'Langganan Setia',
    upsideText: 'Tip +20% & kesabaran +10%',
    downsideText: 'Tarif jasa -10% & pelanggan -1',
    modifiers: {
      tipMultiplierDelta: 0.2,
      patienceMultiplierDelta: 0.1,
      servicePayMultiplierDelta: -0.1,
      customerCountDelta: -1,
    },
  },
  {
    id: 'card_meja_terang',
    name: 'Lampu Sorot Penuh',
    upsideText: 'Penurunan Fokus -25% & XP +10%',
    downsideText: 'Debu awal terlihat +12%',
    modifiers: { focusDecayMultiplier: 0.75, xpMultiplierDelta: 0.1, initialDustDelta: 12 },
  },
  {
    id: 'card_order_padat',
    name: 'Gang Sedang Ramai',
    upsideText: 'Pelanggan +2 malam ini',
    downsideText: 'Kesabaran -18% & tip -10%',
    modifiers: { customerCountDelta: 2, patienceMultiplierDelta: -0.18, tipMultiplierDelta: -0.1 },
  },
  {
    id: 'card_teknisi_tenang',
    name: 'Napas Panjang',
    upsideText: 'Debu awal perangkat -15% & Fokus -20% boros',
    downsideText: 'Tarif jasa -10%',
    modifiers: { initialDustDelta: -15, focusDecayMultiplier: 0.8, servicePayMultiplierDelta: -0.1 },
  },
  {
    id: 'card_apresiasi_khusus',
    name: 'Bonus Apresiasi',
    upsideText: 'Tip +28%',
    downsideText: 'Debu awal +12% & Fokus +15% boros',
    modifiers: { tipMultiplierDelta: 0.28, initialDustDelta: 12, focusDecayMultiplier: 1.15 },
  },
  {
    id: 'card_latihan_keras',
    name: 'Latihan Intensif',
    upsideText: 'XP perbaikan +35%',
    downsideText: 'Tarif jasa -12% & kesabaran -10%',
    modifiers: { xpMultiplierDelta: 0.35, servicePayMultiplierDelta: -0.12, patienceMultiplierDelta: -0.1 },
  },
  {
    id: 'card_shift_hemat',
    name: 'Malam Efisien',
    upsideText: 'Tarif jasa +14% & debu awal -10%',
    downsideText: 'Pelanggan -1 malam ini',
    modifiers: { servicePayMultiplierDelta: 0.14, initialDustDelta: -10, customerCountDelta: -1 },
  },
  {
    id: 'card_cuaca_ekstrem',
    name: 'Angin Kencang',
    upsideText: 'Tarif jasa +20% & XP +15%',
    downsideText: 'Kesabaran -15% & debu awal +15%',
    modifiers: {
      servicePayMultiplierDelta: 0.2,
      xpMultiplierDelta: 0.15,
      patienceMultiplierDelta: -0.15,
      initialDustDelta: 15,
    },
  },
];

export const NIGHT_CARDS_BY_ID: Record<string, NightCardDefinition> = NIGHT_CARDS.reduce(
  (acc, c) => {
    acc[c.id] = c;
    return acc;
  },
  {} as Record<string, NightCardDefinition>
);
