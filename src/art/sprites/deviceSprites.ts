import { DEVICES } from '../../data/devices';
import { PALETTE } from '../palette';
import { SpriteDefinition } from '../SpriteFactory';
import { PixelGridBuilder } from './pixelBuilder';

const DEV_W = 192;
const DEV_H = 112;

const DEVICE_PALETTE: Record<string, string> = {
  o: PALETTE.outline,
  i: PALETTE.indigo1,
  n: PALETTE.indigo2,
  b: PALETTE.indigo3,
  e: PALETTE.emerald1,
  E: PALETTE.emerald2,
  G: PALETTE.emerald3,
  t: PALETTE.teal1,
  T: PALETTE.teal2,
  c: PALETTE.cyan3,
  C: PALETTE.cyan4,
  a: PALETTE.amber3,
  A: PALETTE.amber4,
  g: PALETTE.amber2,
  r: PALETTE.coral2,
  R: PALETTE.coral3,
  d: PALETTE.wood1,
  w: PALETTE.wood2,
  W: PALETTE.wood3,
  m: PALETTE.metal1,
  M: PALETTE.metal2,
  L: PALETTE.metal3,
  s: PALETTE.metal4,
  p: PALETTE.cream3,
  P: PALETTE.cream4,
};

type DeviceArchetype =
  | 'FLASHLIGHT'
  | 'RADIO'
  | 'WATCH_PAGER'
  | 'FAN_MOTOR'
  | 'CASSETTE'
  | 'HANDHELD_SCREEN'
  | 'TUBE_RADIO'
  | 'SYNTH_PEDAL'
  | 'CRT_TV'
  | 'CAMERA'
  | 'WALL_CLOCK'
  | 'SCALE'
  | 'TRANSMITTER'
  | 'HDD';

function getArchetype(deviceId: string): DeviceArchetype {
  if (deviceId.includes('senter')) return 'FLASHLIGHT';
  if (deviceId === 'radio_tabung' || deviceId === 'pemutar_piringan') return 'TUBE_RADIO';
  if (deviceId === 'radio_saku' || deviceId === 'radio_mobil_tua') return 'RADIO';
  if (deviceId === 'jam_digital' || deviceId === 'pager' || deviceId === 'gps_handheld' || deviceId === 'kalkulator_tabung') {
    return 'WATCH_PAGER';
  }
  if (deviceId === 'kipas_mini' || deviceId === 'blender' || deviceId === 'mesin_giling_kopi' || deviceId === 'mesin_jahit_mini') {
    return 'FAN_MOTOR';
  }
  if (deviceId === 'walkman' || deviceId === 'tape_recorder_k') return 'CASSETTE';
  if (deviceId === 'game_handheld') return 'HANDHELD_SCREEN';
  if (deviceId === 'mini_synth' || deviceId === 'pedal_efek_gitar') return 'SYNTH_PEDAL';
  if (deviceId === 'crt_portable' || deviceId === 'lampu_lava_retro') return 'CRT_TV';
  if (deviceId === 'kamera_film' || deviceId === 'proyektor_slide') return 'CAMERA';
  if (deviceId === 'jam_dinding_neon' || deviceId === 'jam_kuku_antik') return 'WALL_CLOCK';
  if (deviceId === 'timbangan_digital') return 'SCALE';
  if (deviceId === 'pemancar_fm' || deviceId === 'dekoder_sinyal') return 'TRANSMITTER';
  return 'HDD';
}

function buildClosedFrame(deviceId: string): string[] {
  const bp = DEVICES[deviceId];
  const arch = getArchetype(deviceId);
  const g = new PixelGridBuilder(DEV_W, DEV_H);

  // Drop shadow kanan-bawah konsisten
  g.rect(18, 14, DEV_W - 30, DEV_H - 22, 'i');

  const bodyFill =
    bp?.tier === 3 ? 'n' : bp?.tier === 2 ? 't' : 'm';
  const trimFill =
    bp?.tier === 3 ? 'a' : bp?.tier === 2 ? 'c' : 'L';

  if (arch === 'FLASHLIGHT') {
    // Tabung senter memanjang + kepala reflektor
    g.rect(24, 34, 96, 44, bodyFill);
    g.rect(120, 24, 42, 64, trimFill);
    g.rect(152, 28, 12, 56, 'A'); // Lensa reflektor depan
    g.rect(58, 30, 26, 8, 'r'); // Sakelar geser
    g.rect(30, 42, 76, 4, 'L');
  } else if (arch === 'WALL_CLOCK') {
    // Jam dinding bundar dengan cincin neon luar
    g.ellipse(96, 56, 48, 46, bodyFill);
    g.ellipse(96, 56, 42, 40, 'c');
    g.ellipse(96, 56, 37, 35, 'P');
    g.line(96, 56, 96, 32, 'i');
    g.line(96, 56, 118, 56, 'r');
  } else if (arch === 'FAN_MOTOR') {
    // Bodi motor bulat + bilah / penutup gril
    g.rect(42, 16, 108, 80, bodyFill);
    g.ellipse(96, 56, 34, 34, 'L');
    g.ellipse(96, 56, 12, 12, trimFill);
    for (let a = 0; a < 4; a += 1) {
      g.rect(a % 2 === 0 ? 92 : 66, a < 2 ? 26 : 52, a % 2 === 0 ? 8 : 60, a % 2 === 0 ? 60 : 8, 's');
    }
  } else {
    // Casing perangkat elektronik umum dengan detail unik per archetype
    g.rect(16, 10, DEV_W - 32, DEV_H - 22, bodyFill);
    g.rect(20, 14, DEV_W - 40, 4, trimFill);

    if (arch === 'TUBE_RADIO' || arch === 'RADIO') {
      // Kisi speaker + dial frekuensi
      for (let y = 26; y <= 62; y += 5) {
        g.line(30, y, 106, y, 'i');
      }
      g.rect(118, 28, 44, 24, 'A');
      g.line(124, 40, 156, 40, 'r');
      g.ellipse(132, 72, 9, 9, 'L');
      g.ellipse(154, 72, 7, 7, 'L');
    } else if (arch === 'CASSETTE') {
      // Jendela kaset & 2 spul
      g.rect(34, 24, 106, 52, 'i');
      g.rect(46, 32, 82, 34, 'T');
      g.ellipse(68, 49, 10, 10, 'P');
      g.ellipse(106, 49, 10, 10, 'P');
      g.rect(146, 32, 18, 12, 'r');
      g.rect(146, 50, 18, 12, 'a');
    } else if (arch === 'HANDHELD_SCREEN' || arch === 'CRT_TV' || arch === 'WATCH_PAGER') {
      // Layar kaca + tombol D-Pad / dial
      g.rect(48, 22, 96, 54, 'i');
      g.rect(54, 28, 84, 42, 't');
      g.rect(62, 34, 24, 3, 'c');
      g.rect(24, 42, 16, 6, 'a');
      g.rect(29, 37, 6, 16, 'a');
      g.ellipse(158, 44, 6, 6, 'r');
      g.ellipse(158, 62, 6, 6, 'c');
    } else if (arch === 'SYNTH_PEDAL') {
      // Tutup keyboard mini atau pedal stomp
      g.rect(28, 24, 136, 22, 'i');
      g.ellipse(48, 35, 7, 7, 'a');
      g.ellipse(74, 35, 7, 7, 'c');
      g.ellipse(100, 35, 7, 7, 'a');
      for (let kx = 32; kx <= 152; kx += 12) {
        g.rect(kx, 54, 10, 34, 'P');
        g.rect(kx + 7, 54, 5, 18, 'i');
      }
    } else if (arch === 'CAMERA') {
      // Lensa besar di tengah + viewfinder
      g.rect(30, 18, 28, 14, 'i');
      g.ellipse(96, 58, 28, 28, 'i');
      g.ellipse(96, 58, 20, 20, 'T');
      g.ellipse(96, 58, 10, 10, 'c');
      g.set(91, 52, 'P');
    } else if (arch === 'SCALE') {
      // Wadah timbangan + display depan
      g.rect(36, 20, 120, 44, 'L');
      g.rect(62, 70, 68, 18, 'i');
      g.rect(68, 74, 56, 10, 'e');
    } else if (arch === 'TRANSMITTER') {
      // Antena + panel BNC & meter sinyal
      g.rect(144, 2, 6, 16, 'L');
      g.rect(30, 26, 64, 30, 'i');
      g.rect(34, 30, 56, 22, 'a');
      g.ellipse(122, 42, 8, 8, 'L');
      g.ellipse(148, 42, 8, 8, 'L');
    } else {
      // HDD / modul memori tua
      g.rect(26, 18, 140, 74, 'L');
      g.ellipse(86, 55, 28, 28, 'M');
      g.ellipse(86, 55, 9, 9, 'i');
      g.line(124, 78, 94, 56, 's');
    }
  }

  g.applyOutline('o');
  return g.build();
}

function buildOpenPcbFrame(deviceId: string): string[] {
  const bp = DEVICES[deviceId];
  const arch = getArchetype(deviceId);
  const g = new PixelGridBuilder(DEV_W, DEV_H);

  // Drop shadow bawah papan
  g.rect(18, 14, DEV_W - 30, DEV_H - 22, 'i');

  // Casing tepi + Papan PCB utama (Emerald atau Amber-Phenolic untuk radio/kaset tua)
  const isVintageBoard = arch === 'TUBE_RADIO' || deviceId === 'walkman' || deviceId === 'kamera_film';
  const boardMain = isVintageBoard ? 'w' : 'E';
  const boardDark = isVintageBoard ? 'd' : 'e';
  const traceColor = isVintageBoard ? 'a' : 'G';

  g.rect(14, 8, DEV_W - 28, DEV_H - 18, 'n'); // Bibir casing terbuka
  g.rect(20, 14, DEV_W - 40, DEV_H - 30, boardMain);
  g.rect(22, 16, DEV_W - 44, 4, boardDark);

  // Lubang baut di keempat sudut PCB ber-ring tembaga
  const corners = [
    [28, 22],
    [DEV_W - 28, 22],
    [28, DEV_H - 22],
    [DEV_W - 28, DEV_H - 22],
  ];
  for (const [cx, cy] of corners) {
    g.ellipse(cx, cy, 4, 4, 'g');
    g.ellipse(cx, cy, 2, 2, 'i');
  }

  // Jalur tembaga bercabang & Via berkilau
  g.line(34, 30, 86, 30, traceColor);
  g.line(86, 30, 102, 46, traceColor);
  g.line(102, 46, 156, 46, traceColor);
  g.line(34, 78, 72, 78, traceColor);
  g.line(72, 78, 94, 62, traceColor);
  g.line(94, 62, 152, 62, traceColor);
  g.line(48, 42, 48, 74, 'a');
  g.line(140, 26, 140, 82, 'a');

  // Via berkilau & pad solder
  const vias = [
    [60, 30],
    [86, 30],
    [130, 46],
    [72, 78],
    [122, 62],
    [140, 34],
  ];
  for (const [vx, vy] of vias) {
    g.rect(vx - 1, vy - 1, 3, 3, 'A');
    g.set(vx, vy, 'i');
  }

  // IC Berkaki di tengah PCB
  g.rect(80, 40, 30, 24, 'i');
  g.set(83, 43, 'P'); // Dot pin 1
  for (let px = 83; px <= 107; px += 4) {
    g.rect(px, 37, 2, 3, 's');
    g.rect(px, 64, 2, 3, 's');
  }

  // Resistor berpita warna (2 buah)
  g.rect(40, 26, 14, 6, 'p');
  g.rect(43, 26, 2, 6, 'r');
  g.rect(47, 26, 2, 6, 'a');
  g.rect(51, 26, 2, 6, 'E');
  g.rect(36, 28, 4, 2, 'L');
  g.rect(54, 28, 4, 2, 'L');

  // Kapasitor silinder bertanda polaritas putih (-)
  g.ellipse(126, 34, 8, 8, 'b');
  g.rect(130, 28, 3, 12, 'P');
  g.set(124, 32, 'C');

  // Baterai koin atau trafo tergantung tier/archetype
  if (arch === 'TUBE_RADIO' || arch === 'TRANSMITTER' || arch === 'SYNTH_PEDAL') {
    // Tabung vakum kaca dengan filamen menyala amber + trafo
    g.rect(144, 52, 16, 26, 't');
    g.rect(146, 54, 12, 22, 'c');
    g.rect(149, 58, 6, 12, 'a'); // Filamen menyala hangat
    g.rect(150, 60, 4, 4, 'A');
    g.rect(145, 76, 14, 6, 'L');
  } else if (bp?.tier >= 2) {
    // Trafo berlilitan tembaga
    g.rect(138, 58, 22, 22, 'M');
    g.rect(142, 62, 14, 14, 'W');
    g.line(142, 66, 155, 66, 'a');
    g.line(142, 71, 155, 71, 'a');
  } else {
    // Baterai koin CR2032 berkilau
    g.ellipse(148, 70, 9, 9, 'L');
    g.ellipse(148, 70, 6, 6, 's');
    g.set(148, 70, 'P');
  }

  // Indikator silkscreen teks kecil piksel (garis putih tipis)
  g.line(82, 33, 92, 33, 'P');
  g.line(40, 22, 48, 22, 'P');
  g.line(120, 23, 128, 23, 'P');

  g.applyOutline('o');
  return g.build();
}

const DEVICE_SPRITE_INDEX = new Map<string, SpriteDefinition>();
export const DEVICE_SPRITES: SpriteDefinition[] = [];

for (const deviceId of Object.keys(DEVICES)) {
  const sprite: SpriteDefinition = {
    id: `device_${deviceId}`,
    category: 'device',
    width: DEV_W,
    height: DEV_H,
    paletteMap: DEVICE_PALETTE,
    frameDurationsMs: [1000, 1000],
    // frame 0 = casing tertutup, frame 1 = PCB terbuka
    frames: [buildClosedFrame(deviceId), buildOpenPcbFrame(deviceId)],
  };
  DEVICE_SPRITES.push(sprite);
  DEVICE_SPRITE_INDEX.set(deviceId, sprite);
}

export function getDeviceSprite(deviceId: string): SpriteDefinition {
  return DEVICE_SPRITE_INDEX.get(deviceId) ?? DEVICE_SPRITES[0];
}
