import { ParticleKind } from '../art/Particles';
import { MiniGameType } from '../types/game';

export interface FeelPreset {
  moduleType: MiniGameType;
  hitstopMs: number;
  shakeIntensity: number;
  particleCount: number;
  particleKind: ParticleKind;
  audioMixScale: number;
  introDurationMs: number;
  outroSuccessStyle: string;
  softFailCue: string;
  sfxPair: [string, string];
  microcopyHint: string;
}

/**
 * Konfigurasi rasa (juice, audio, partikel, hitstop, microcopy)
 * untuk SELURUH 19 modul mini-game di Midnight Solder.
 */
export const FEEL_PRESETS_BY_MODULE: Record<MiniGameType, FeelPreset> = {
  SOLDERING: {
    moduleType: 'SOLDERING',
    hitstopMs: 55,
    shakeIntensity: 3,
    particleCount: 16,
    particleKind: 'TIN_SPARKLE',
    audioMixScale: 1.0,
    introDurationMs: 180,
    outroSuccessStyle: 'Kilau Pin Timah Matang',
    softFailCue: 'Sambungan agak dingin ("pfft"), tinggal panaskan ulang pelan.',
    sfxPair: ['playSolderSizzle', 'playSuccessTing'],
    microcopyHint: 'Tahan tepat di zona emas sampai timah mengilap bulat.',
  },
  COMPONENT_SWAP: {
    moduleType: 'COMPONENT_SWAP',
    hitstopMs: 40,
    shakeIntensity: 2,
    particleCount: 12,
    particleKind: 'LED_FLASH',
    audioMixScale: 0.95,
    introDurationMs: 160,
    outroSuccessStyle: 'Kunci Polaritas Klik Rapi',
    softFailCue: 'Kaki terbalik tipis — cabut lagi tanpa merusak jalur.',
    sfxPair: ['playSnapPart', 'playErrorBuzz'],
    microcopyHint: 'Cek tanda plus-minus sebelum menekan komponen ke lubang PCB.',
  },
  CIRCUIT_ROUTE: {
    moduleType: 'CIRCUIT_ROUTE',
    hitstopMs: 35,
    shakeIntensity: 2,
    particleCount: 14,
    particleKind: 'ELECTRIC_SPARK',
    audioMixScale: 0.9,
    introDurationMs: 170,
    outroSuccessStyle: 'Arus Tembaga Menyala Beruntun',
    softFailCue: 'Belokan menyenggol bekas gosong — geser satu langkah memutar.',
    sfxPair: ['playSwitchClick', 'playSuccessTing'],
    microcopyHint: 'Sambungkan terminal kiri ke kanan tanpa menabrak area hangus.',
  },
  OSCILLOSCOPE: {
    moduleType: 'OSCILLOSCOPE',
    hitstopMs: 45,
    shakeIntensity: 1,
    particleCount: 14,
    particleKind: 'LED_FLASH',
    audioMixScale: 1.05,
    introDurationMs: 180,
    outroSuccessStyle: 'Garis Fosfor Terkunci Stabil',
    softFailCue: 'Gelombang masih bergoyang malu — sejajarkan frekuensi pelan.',
    sfxPair: ['playMultimeterBeep', 'playSuccessTing'],
    microcopyHint: 'Sejajarkan amplitudo dan frekuensi sampai dua garis bersatu.',
  },
  PROBE_HUNT: {
    moduleType: 'PROBE_HUNT',
    hitstopMs: 30,
    shakeIntensity: 4,
    particleCount: 12,
    particleKind: 'ELECTRIC_SPARK',
    audioMixScale: 1.0,
    introDurationMs: 165,
    outroSuccessStyle: 'Pindaian Bersih Bebas Korslet',
    softFailCue: 'ZAP! Kejut statis kecil di ujung jari — papan tetap selamat.',
    sfxPair: ['playProbeBeep', 'playSparkError'],
    microcopyHint: 'Gunakan angka tetangga di multimeter untuk menandai titik putus.',
  },
  COLOR_CODE: {
    moduleType: 'COLOR_CODE',
    hitstopMs: 25,
    shakeIntensity: 2,
    particleCount: 10,
    particleKind: 'TIN_SPARKLE',
    audioMixScale: 0.95,
    introDurationMs: 150,
    outroSuccessStyle: 'Resistor Masuk Laci Pas',
    softFailCue: 'Mirip di cahaya remang — buka kartu tabel bantuan di samping.',
    sfxPair: ['playSnapPart', 'playErrorBuzz'],
    microcopyHint: 'Baca urutan pita warna atau angka bantuan lalu pilih dari laci.',
  },
  FLOW_TILES: {
    moduleType: 'FLOW_TILES',
    hitstopMs: 35,
    shakeIntensity: 1,
    particleCount: 15,
    particleKind: 'LED_FLASH',
    audioMixScale: 0.9,
    introDurationMs: 170,
    outroSuccessStyle: 'Jalur LED Mengalir Penuh',
    softFailCue: 'Arus nyasar ke jalur buntu ("bzz") — putar balik ubinnya.',
    sfxPair: ['playSwitchClick', 'playLedgerTick'],
    microcopyHint: 'Putar ubin tembaga dengan klik atau Q/E hingga menyentuh LED.',
  },
  BELT_PULLEY: {
    moduleType: 'BELT_PULLEY',
    hitstopMs: 40,
    shakeIntensity: 2,
    particleCount: 10,
    particleKind: 'DUST_PUFF',
    audioMixScale: 1.0,
    introDurationMs: 185,
    outroSuccessStyle: 'Putaran Pulley Licin Senyap',
    softFailCue: 'Karet berderit ketegangan — kendurkan sedikit ke zona hijau.',
    sfxPair: ['playRubberCreak', 'playSnapPart'],
    microcopyHint: 'Lilitkan sabuk karet sesuai urutan dan jaga ketegangan ideal.',
  },
  GEAR_MESH: {
    moduleType: 'GEAR_MESH',
    hitstopMs: 45,
    shakeIntensity: 2,
    particleCount: 12,
    particleKind: 'TIN_SPARKLE',
    audioMixScale: 1.0,
    introDurationMs: 175,
    outroSuccessStyle: 'Roda Gigi Berputar Serempak',
    softFailCue: 'Gigi saling mengunci ("klak") — tukar ukuran ke poros sebelah.',
    sfxPair: ['playScrewClick', 'playSuccessTing'],
    microcopyHint: 'Susun ukuran roda gigi hingga poros penggerak memutar target.',
  },
  TUBE_WARMUP: {
    moduleType: 'TUBE_WARMUP',
    hitstopMs: 30,
    shakeIntensity: 2,
    particleCount: 12,
    particleKind: 'TEA_STEAM',
    audioMixScale: 0.95,
    introDurationMs: 190,
    outroSuccessStyle: 'Pijar Oranye Tabung Hangat',
    softFailCue: 'Filamen berkedip keputihan — turunkan tegangan sebelum mengambek.',
    sfxPair: ['playLedgerTick', 'playSolderSizzle'],
    microcopyHint: 'Jaga pijar tabung kaca tetap hangat oranye di zona aman.',
  },
  DISCHARGE: {
    moduleType: 'DISCHARGE',
    hitstopMs: 50,
    shakeIntensity: 4,
    particleCount: 16,
    particleKind: 'ELECTRIC_SPARK',
    audioMixScale: 1.0,
    introDurationMs: 170,
    outroSuccessStyle: 'Muatan Turun Aman 0 Volt',
    softFailCue: 'Tepi jalur tersenggol percikan mini ("ctak") — tarik napas dulu.',
    sfxPair: ['playSparkError', 'playMultimeterBeep'],
    microcopyHint: 'Bimbing resistor pelan di jalur aman menuju kutub kapasitor.',
  },
  TUNER_DIAL: {
    moduleType: 'TUNER_DIAL',
    hitstopMs: 30,
    shakeIntensity: 1,
    particleCount: 12,
    particleKind: 'LED_FLASH',
    audioMixScale: 1.1,
    introDurationMs: 165,
    outroSuccessStyle: 'Gelombang Stasiun Jernih Mengalun',
    softFailCue: 'Itu cuma iklan jamu tengah malam — geser dial sedikit lagi.',
    sfxPair: ['playBroadcastJingle', 'playRadioCue'],
    microcopyHint: 'Putar dial sampai derau statis berubah menjadi siaran jernih.',
  },
  REFLOW: {
    moduleType: 'REFLOW',
    hitstopMs: 50,
    shakeIntensity: 3,
    particleCount: 18,
    particleKind: 'SOLDER_SMOKE',
    audioMixScale: 1.0,
    introDurationMs: 185,
    outroSuccessStyle: 'Pad Chip BGA Meleleh Sempurna',
    softFailCue: 'Heat gun terlalu dekat ("ssst") — angkat sedikit ikuti garis target.',
    sfxPair: ['playSolderSizzle', 'playLedgerTick'],
    microcopyHint: 'Atur jarak heat gun agar suhu chip mengikuti kurva naik-tahan-turun.',
  },
  TWEEZER_SALVAGE: {
    moduleType: 'TWEEZER_SALVAGE',
    hitstopMs: 30,
    shakeIntensity: 2,
    particleCount: 14,
    particleKind: 'TIN_SPARKLE',
    audioMixScale: 0.95,
    introDurationMs: 160,
    outroSuccessStyle: 'Komponen Emas Selamat Utuh',
    softFailCue: 'Kapasitor bermuatan tersentuh duluan — lanjutkan dengan urutan aman.',
    sfxPair: ['playSnapPart', 'playSparkError'],
    microcopyHint: 'Cabut suku cadang dari rongsokan sesuai urutan bebas bahaya.',
  },
  LENS_WIPE: {
    moduleType: 'LENS_WIPE',
    hitstopMs: 25,
    shakeIntensity: 1,
    particleCount: 14,
    particleKind: 'DUST_PUFF',
    audioMixScale: 0.9,
    introDurationMs: 155,
    outroSuccessStyle: 'Pantulan Kaca Lensa Kinclong',
    softFailCue: 'Noda membandel masih samar — usap melingkar sekali lagi.',
    sfxPair: ['playBrushSwish', 'playSuccessTing'],
    microcopyHint: 'Usapkan kain mikrofiber melingkar hingga embun dan jamur hilang.',
  },
  RUST_SCRUB: {
    moduleType: 'RUST_SCRUB',
    hitstopMs: 35,
    shakeIntensity: 3,
    particleCount: 18,
    particleKind: 'DUST_PUFF',
    audioMixScale: 1.0,
    introDurationMs: 180,
    outroSuccessStyle: 'Kilap Logam Bebas Karat',
    softFailCue: 'Tekanan terlalu keras sempat menggores tipis — ikuti arah serat.',
    sfxPair: ['playBrushSwish', 'playScrewClick'],
    microcopyHint: 'Gosok searah serat dengan tekanan sedang agar kilau logam muncul.',
  },
  COIL_WINDING: {
    moduleType: 'COIL_WINDING',
    hitstopMs: 40,
    shakeIntensity: 2,
    particleCount: 14,
    particleKind: 'TIN_SPARKLE',
    audioMixScale: 1.0,
    introDurationMs: 175,
    outroSuccessStyle: 'Lilitan Tembaga Rapat Berkilau',
    softFailCue: 'Satu lilitan agak longgar — tahan ritme agar lapisan berikutnya pas.',
    sfxPair: ['playLedgerTick', 'playScrewClick'],
    microcopyHint: 'Putar gulungan kawat berirama mengikuti jalur lapisan kumparan.',
  },
  BREW: {
    moduleType: 'BREW',
    hitstopMs: 25,
    shakeIntensity: 0,
    particleCount: 10,
    particleKind: 'SOLDER_SMOKE',
    audioMixScale: 0.9,
    introDurationMs: 170,
    outroSuccessStyle: 'Aroma Hangat Menyebar di Konter',
    softFailCue: 'Sedikit terlalu panas atau kurang lama diaduk — tetap layak diseruput malam ini.',
    sfxPair: ['playLedgerTick', 'playSuccessTing'],
    microcopyHint: 'Sesuaikan suhu ketel, takaran tuang, dan aduk berirama tanpa terburu-buru.',
  },
  SCAVENGE: {
    moduleType: 'SCAVENGE',
    hitstopMs: 30,
    shakeIntensity: 2,
    particleCount: 12,
    particleKind: 'TIN_SPARKLE',
    audioMixScale: 1.0,
    introDurationMs: 160,
    outroSuccessStyle: 'Tarik Komponen Utuh dengan Magnet',
    softFailCue: 'Tarikan cuma menangkap tutup botol — geser magnet mengikuti nada bip tercepat.',
    sfxPair: ['playProbeBeep', 'playSnapPart'],
    microcopyHint: 'Ikuti bunyi bip panas-dingin lalu tarik tepat saat sinyal menyentuh PAS!.',
  },
};

export function getModuleFeelPreset(moduleType: MiniGameType): FeelPreset {
  return FEEL_PRESETS_BY_MODULE[moduleType];
}

export interface ModuleJuiceAuditRow {
  moduleType: MiniGameType;
  introUnder250Ms: boolean;
  hasMidProgress: boolean;
  hasTwoUniqueSfx: boolean;
  hasDistinctOutro: boolean;
  hasDrySoftFail: boolean;
  hasMicrocopy: boolean;
  passed: boolean;
}

export function auditAllModulesJuiceChecklist(): ModuleJuiceAuditRow[] {
  return Object.values(FEEL_PRESETS_BY_MODULE).map((preset) => {
    const introUnder250Ms = preset.introDurationMs > 0 && preset.introDurationMs < 250;
    const hasMidProgress = preset.particleCount > 0 && preset.hitstopMs >= 0;
    const hasTwoUniqueSfx =
      preset.sfxPair.length === 2 &&
      preset.sfxPair[0] !== preset.sfxPair[1] &&
      preset.sfxPair[0].trim().length > 0 &&
      preset.sfxPair[1].trim().length > 0;
    const hasDistinctOutro = preset.outroSuccessStyle.trim().length > 6;
    const hasDrySoftFail = preset.softFailCue.trim().length > 10;
    const hasMicrocopy = preset.microcopyHint.trim().length > 10;
    const passed =
      introUnder250Ms &&
      hasMidProgress &&
      hasTwoUniqueSfx &&
      hasDistinctOutro &&
      hasDrySoftFail &&
      hasMicrocopy;
    return {
      moduleType: preset.moduleType,
      introUnder250Ms,
      hasMidProgress,
      hasTwoUniqueSfx,
      hasDistinctOutro,
      hasDrySoftFail,
      hasMicrocopy,
      passed,
    };
  });
}

export function validateFeelPresetsRegistry(): { valid: boolean; errors: string[] } {
  const errors: string[] = [];
  const audit = auditAllModulesJuiceChecklist();
  if (audit.length !== 19) {
    errors.push(`Diharapkan 19 modul diaudit, hanya ada ${audit.length}.`);
  }
  const seenOutro = new Set<string>();
  for (const row of audit) {
    if (!row.passed) {
      errors.push(`Modul ${row.moduleType} gagal checklist audit juice.`);
    }
    const preset = FEEL_PRESETS_BY_MODULE[row.moduleType];
    if (seenOutro.has(preset.outroSuccessStyle)) {
      errors.push(`Animasi sukses ${preset.moduleType} duplikat dengan modul lain.`);
    }
    seenOutro.add(preset.outroSuccessStyle);
  }
  return { valid: errors.length === 0, errors };
}
