import { WORKBENCH_BALANCE } from '../data/balance';
import { GameState, TutorialProgress } from '../types/game';

export type TutorialTargetId =
  | 'counter_queue'
  | 'inspection_accept'
  | 'hud_workbench_btn'
  | 'wb_screws'
  | 'wb_brush'
  | 'wb_multimeter'
  | 'wb_solder'
  | 'wb_power_test'
  | 'counter_handover'
  | 'morning_supplier';

export interface TutorialStepDef {
  id: string;
  order: number;
  target: TutorialTargetId;
  title: string;
  line: string;
  lostHint: string;
  isSatisfied: (state: GameState) => boolean;
}

export interface ContextualHintDef {
  id: 'junk_bin' | 'upgrades' | 'focus' | 'circuit_routing' | 'oscilloscope' | 'blackout';
  title: string;
  body: string;
}

export const CONTEXTUAL_HINTS: Record<ContextualHintDef['id'], ContextualHintDef> = {
  junk_bin: {
    id: 'junk_bin',
    title: 'Kotak Rongsokan',
    body: 'Barang rongsok murah bisa dibongkar di Workbench untuk mendapat komponen acak atau barang langka.',
  },
  upgrades: {
    id: 'upgrades',
    title: 'Katalog Alat & Upgrade',
    body: 'Investasi obeng elektrik atau pemutar kaset lo-fi memangkas capek jangka panjang.',
  },
  focus: {
    id: 'focus',
    title: 'Fokus Menurun',
    body: 'Jika Fokus < 40%, tangan mulai gemetar saat menyolder. Seduh teh atau kopi di bar atas!',
  },
  circuit_routing: {
    id: 'circuit_routing',
    title: 'Jalur PCB',
    body: 'Tarik titik sewarna/sesimbol tanpa menabrak lubang baut atau noda gosong.',
  },
  oscilloscope: {
    id: 'oscilloscope',
    title: 'Kalibrasi Osiloskop',
    body: 'Putar Frekuensi, Amplitudo, dan Fase sampai gelombang kuning mengunci target hijau.',
  },
  blackout: {
    id: 'blackout',
    title: 'Listrik Gang Padam!',
    body: 'Arahkan senter ke pojok kiri bawah dan nyalakan Sakelar Aki sebelum 20 detik habis.',
  },
};

export const TUTORIAL_STEPS: readonly TutorialStepDef[] = [
  {
    id: 'welcome_shop',
    order: 1,
    target: 'counter_queue',
    title: 'Shift Malam Pertama',
    line: 'Toko buka 21:00–03:00. Tunggu lonceng berbunyi menyambut Bu Sari.',
    lostHint: 'Tersesat? Tunggu sebentar di Konter, pelanggan pertama pasti masuk.',
    isSatisfied: (s) =>
      s.day >= 2 || s.queue.length > 0 || s.activeOrders.length > 0,
  },
  {
    id: 'inspect_sari',
    order: 2,
    target: 'counter_queue',
    title: 'Inspeksi Cepat',
    line: 'Klik tombol "Periksa" pada Bu Sari untuk mengecek keluhan perangkatnya.',
    lostHint: 'Tersesat? Klik tombol kuning Periksa di kartu antrean Bu Sari.',
    isSatisfied: (s) =>
      s.day >= 2 ||
      s.nightSubState === 'INSPECTION' ||
      s.activeOrders.length > 0,
  },
  {
    id: 'accept_order',
    order: 3,
    target: 'inspection_accept',
    title: 'Terima Pesanan',
    line: 'Klik "Terima Sekarang". Jangan khawatir, Hari 1 bebas gagal total.',
    lostHint: 'Tersesat? Pilih Terima Sekarang pada jendela inspeksi.',
    isSatisfied: (s) => s.day >= 2 || s.activeOrders.length > 0,
  },
  {
    id: 'go_workbench',
    order: 4,
    target: 'hud_workbench_btn',
    title: 'Pindah ke Meja Kerja',
    line: 'Tekan TAB atau tombol Meja Kerja; jam malam berjalan 50% lebih pelan di sana.',
    lostHint: 'Tersesat? Tekan TAB di keyboard atau klik tombol Meja Kerja di atas.',
    isSatisfied: (s) =>
      s.day >= 2 || s.viewMode === 'WORKBENCH',
  },
  {
    id: 'remove_screws',
    order: 5,
    target: 'wb_screws',
    title: 'Buka Casing',
    line: 'Pilih Obeng (1), lalu klik-tahan tiap sekrup sampai masuk mangkuk magnet.',
    lostHint: 'Tersesat? Pastikan alat 1 (Obeng) aktif lalu tahan klik pada baut sudut.',
    isSatisfied: (s) =>
      s.day >= 2 ||
      s.activeOrders.some((o) => o.screwsRemoved >= o.screwsTotal),
  },
  {
    id: 'clean_dust',
    order: 6,
    target: 'wb_brush',
    title: 'Bersihkan Debu',
    line: 'Pilih Kuas (2) dan usap papan PCB hingga kebersihan >= 90%.',
    lostHint: 'Tersesat? Aktifkan Kuas (2) lalu tahan klik sambil menggeser di atas papan.',
    isSatisfied: (s) =>
      s.day >= 2 ||
      s.activeOrders.some(
        (o) => 100 - o.dustLevel >= WORKBENCH_BALANCE.cleanlinessTargetPercent
      ),
  },
  {
    id: 'diagnose_multi',
    order: 7,
    target: 'wb_multimeter',
    title: 'Diagnosis Multimeter',
    line: 'Pilih Multimeter (3) lalu klik tiap modul di PCB untuk mendeteksi kerusakan.',
    lostHint: 'Tersesat? Pilih Multimeter (3) dan klik kotak modul bertanda ? di PCB.',
    isSatisfied: (s) =>
      s.day >= 2 ||
      s.activeOrders.some(
        (o) => o.modules.length > 0 && o.modules.every((m) => m.isDiagnosed)
      ),
  },
  {
    id: 'solder_practice',
    order: 8,
    target: 'wb_solder',
    title: 'Solder Mode Latihan',
    line: 'Pilih Solder (4) & selesaikan modul. Hari 1 tidak menghabiskan stok timah.',
    lostHint: 'Tersesat? Pilih Solder (4), klik modul rusak, tahan di pin sampai zona emas.',
    isSatisfied: (s) =>
      s.day >= 2 ||
      s.activeOrders.some(
        (o) => o.modules.length > 0 && o.modules.every((m) => m.isCompleted)
      ),
  },
  {
    id: 'power_test',
    order: 9,
    target: 'wb_power_test',
    title: 'Uji Nyala',
    line: 'Semua modul beres! Klik tombol "Uji Nyala" di kanan bawah meja.',
    lostHint: 'Tersesat? Tekan tombol Uji Nyala di pojok kanan bawah Workbench.',
    isSatisfied: (s) =>
      s.day >= 2 || s.activeOrders.some((o) => o.powerTested),
  },
  {
    id: 'handover_ledger',
    order: 10,
    target: 'counter_handover',
    title: 'Serah Terima & Buku Kas',
    line: 'Balik ke Konter (TAB), klik Serahkan ke Bu Sari, lalu tutup toko saat selesai.',
    lostHint: 'Tersesat? Kembali ke Konter, klik Serahkan & kumpulkan bayaran.',
    isSatisfied: (s) =>
      s.day >= 2 ||
      s.phase === 'DAILY_LEDGER' ||
      s.activeOrders.some((o) => o.status === 'DELIVERED'),
  },
  {
    id: 'morning_buy_stock',
    order: 11,
    target: 'morning_supplier',
    title: 'Belanja Stok Pagi Hari 2',
    line: 'Sebelum buka malam kedua, beli minimal 1 komponen di Katalog Supplier.',
    lostHint: 'Tersesat? Klik Beli pada salah satu komponen murah seperti Resistor.',
    isSatisfied: (s) =>
      s.day >= 3 ||
      (s.day >= 2 && s.phase === 'MORNING_PREP' && s.dailyStats.expenses > 0) ||
      (s.day >= 2 && s.phase === 'NIGHT_SHIFT'),
  },
];

/**
 * Mengamati state game dan memajukan progres tutorial tanpa pernah mengunci pemain
 * bila ia melompati langkah atau melakukan aksi lebih cepat.
 */
export function evaluateTutorialProgress(state: GameState): {
  activeStep: TutorialStepDef | null;
  nextProgress: TutorialProgress;
} {
  const prev = state.tutorialProgress;
  if (prev.completed || prev.skipped || state.endlessMode) {
    return { activeStep: null, nextProgress: prev };
  }

  if (state.phase === 'TITLE' || state.phase === 'ENDING') {
    return { activeStep: null, nextProgress: prev };
  }

  let idx = Math.max(0, Math.min(TUTORIAL_STEPS.length, prev.currentStepIndex));
  const completedSet = new Set(prev.completedSteps);

  // Maju terus selama syarat langkah saat ini (atau langkah lanjutan) sudah terpenuhi oleh aksi pemain
  while (idx < TUTORIAL_STEPS.length) {
    const step = TUTORIAL_STEPS[idx];
    if (step.isSatisfied(state)) {
      completedSet.add(step.id);
      idx += 1;
    } else {
      break;
    }
  }

  const finishedNow = idx >= TUTORIAL_STEPS.length;
  return {
    activeStep: finishedNow ? null : TUTORIAL_STEPS[idx],
    nextProgress: {
      completed: finishedNow,
      skipped: prev.skipped,
      currentStepIndex: idx,
      completedSteps: Array.from(completedSet),
    },
  };
}

export function isTutorialPracticeMode(state: Pick<GameState, 'day' | 'tutorialProgress'>): boolean {
  return state.day === 1 && !state.tutorialProgress.skipped;
}

export function pickPendingContextualHint(
  state: GameState,
  candidateId: ContextualHintDef['id']
): ContextualHintDef | null {
  if (!state.settings.hintsEnabled) return null;
  if (state.hintsSeen.includes(candidateId)) return null;
  return CONTEXTUAL_HINTS[candidateId] ?? null;
}
