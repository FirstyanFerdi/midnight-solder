import { PALETTE } from '../palette';
import { SpriteDefinition } from '../SpriteFactory';
import { PixelGridBuilder } from './pixelBuilder';

const WB_PALETTE: Record<string, string> = {
  o: PALETTE.outline,
  i: PALETTE.indigo1,
  n: PALETTE.indigo2,
  b: PALETTE.indigo3,
  t: PALETTE.teal2,
  T: PALETTE.teal3,
  c: PALETTE.cyan3,
  C: PALETTE.cyan4,
  e: PALETTE.emerald2,
  E: PALETTE.emerald3,
  a: PALETTE.amber3,
  A: PALETTE.amber4,
  g: PALETTE.amber2,
  r: PALETTE.coral2,
  R: PALETTE.coral3,
  w: PALETTE.wood2,
  W: PALETTE.wood3,
  d: PALETTE.wood1,
  m: PALETTE.metal2,
  M: PALETTE.metal3,
  L: PALETTE.metal4,
  s: PALETTE.metal1,
  p: PALETTE.cream3,
  P: PALETTE.cream4,
};

function makeToolScrewdriver(): SpriteDefinition {
  const g = new PixelGridBuilder(24, 16);
  // Batang logam + ujung pipih kiri
  g.rect(2, 7, 10, 2, 'M');
  g.set(1, 7, 'L');
  g.set(1, 8, 'L');
  // Gagang amber-wood ergonomis
  g.rect(12, 5, 10, 6, 'a');
  g.rect(13, 5, 8, 2, 'A');
  g.rect(14, 9, 6, 2, 'g');
  g.rect(12, 6, 2, 4, 'm');
  g.applyOutline('o');
  return {
    id: 'tool_screwdriver',
    category: 'tool',
    width: 24,
    height: 16,
    paletteMap: WB_PALETTE,
    frames: [g.build()],
  };
}

function makeToolBrush(): SpriteDefinition {
  const g = new PixelGridBuilder(24, 16);
  // Bulu kuas lembut kiri
  g.rect(2, 4, 6, 8, 'p');
  g.line(2, 6, 7, 6, 'm');
  g.line(2, 9, 7, 9, 'm');
  // Penjepit logam + gagang kayu
  g.rect(8, 5, 3, 6, 'M');
  g.rect(11, 6, 11, 4, 'W');
  g.rect(11, 6, 11, 1, 'a');
  g.applyOutline('o');

  // Varian Blower Kompresor
  const b = new PixelGridBuilder(24, 16);
  b.rect(2, 7, 7, 2, 'M');
  b.rect(9, 5, 12, 6, 't');
  b.rect(11, 4, 8, 2, 'c');
  b.rect(16, 11, 4, 3, 'm');
  b.applyOutline('o');

  return {
    id: 'tool_brush',
    category: 'tool',
    width: 24,
    height: 16,
    paletteMap: WB_PALETTE,
    variants: {
      blower: {
        p: PALETTE.cyan3,
        W: PALETTE.teal2,
        a: PALETTE.cyan4,
      },
    },
    frames: [g.build(), b.build()],
  };
}

function makeToolMultimeter(): SpriteDefinition {
  const g = new PixelGridBuilder(20, 24);
  // Bodi multimeter kuning-amber retro
  g.rect(3, 2, 14, 19, 'a');
  g.rect(4, 3, 12, 17, 'g');
  // Layar LCD kecil atas
  g.rect(5, 4, 10, 6, 'e');
  g.rect(6, 5, 8, 4, 'C');
  g.rect(7, 6, 2, 2, 'i');
  g.rect(10, 6, 3, 2, 'i');
  // Dial putar tengah
  g.ellipse(10, 14, 3, 3, 'i');
  g.line(10, 14, 12, 12, 'P');
  // Port probe merah & hitam bawah
  g.rect(5, 19, 2, 2, 'r');
  g.rect(13, 19, 2, 2, 'i');
  g.applyOutline('o');
  return {
    id: 'tool_multimeter',
    category: 'tool',
    width: 20,
    height: 24,
    paletteMap: WB_PALETTE,
    frames: [g.build()],
  };
}

function makeToolDesolderPump(): SpriteDefinition {
  const g = new PixelGridBuilder(24, 16);
  // Nozzle teflon putih kiri
  g.rect(2, 7, 4, 2, 'P');
  // Tabung penyedot cyan & logam
  g.rect(6, 5, 11, 6, 'c');
  g.rect(6, 5, 11, 2, 'C');
  g.rect(11, 6, 2, 4, 'r'); // Tombol pelepas
  // Batang pegas kanan
  g.rect(17, 7, 4, 2, 'M');
  g.rect(20, 5, 2, 6, 'a');
  g.applyOutline('o');
  return {
    id: 'tool_desolder_pump',
    category: 'tool',
    width: 24,
    height: 16,
    paletteMap: WB_PALETTE,
    frames: [g.build()],
  };
}

function makeToolCableSpool(): SpriteDefinition {
  const g = new PixelGridBuilder(20, 16);
  // Flensa gulungan kiri-kanan
  g.rect(3, 2, 14, 2, 'd');
  g.rect(3, 12, 14, 2, 'd');
  // Lilitan tembaga hangat
  g.rect(5, 4, 10, 8, 'W');
  g.line(5, 5, 14, 5, 'a');
  g.line(5, 8, 14, 8, 'a');
  g.line(5, 10, 14, 10, 'g');
  // Ujung kabel menjulur
  g.line(15, 7, 18, 9, 'r');
  g.set(18, 9, 'A');
  g.applyOutline('o');
  return {
    id: 'tool_cable_spool',
    category: 'tool',
    width: 20,
    height: 16,
    paletteMap: WB_PALETTE,
    frames: [g.build()],
  };
}

function makePartSprite(
  id: string,
  draw: (g: PixelGridBuilder) => void
): SpriteDefinition {
  const g = new PixelGridBuilder(16, 16);
  draw(g);
  g.applyOutline('o');
  return {
    id,
    category: 'part',
    width: 16,
    height: 16,
    paletteMap: WB_PALETTE,
    frames: [g.build()],
  };
}

export const TOOL_SCREWDRIVER_SPRITE = makeToolScrewdriver();
export const TOOL_BRUSH_SPRITE = makeToolBrush();
export const TOOL_MULTIMETER_SPRITE = makeToolMultimeter();
export const TOOL_DESOLDER_PUMP_SPRITE = makeToolDesolderPump();
export const TOOL_CABLE_SPOOL_SPRITE = makeToolCableSpool();

export const PART_SOLDER_TIN_SPRITE = makePartSprite('part_solder_tin', (g) => {
  g.rect(3, 3, 10, 2, 't');
  g.rect(3, 11, 10, 2, 't');
  g.rect(4, 5, 8, 6, 'L');
  g.line(4, 7, 11, 7, 'm');
  g.line(12, 6, 14, 4, 'P');
});

export const PART_CAPACITOR_SPRITE = makePartSprite('part_capacitor', (g) => {
  g.rect(5, 3, 6, 8, 'b');
  g.rect(9, 3, 2, 8, 'P'); // Garis polaritas negatif (-)
  g.rect(6, 3, 4, 1, 'L');
  g.line(6, 11, 6, 14, 'M');
  g.line(9, 11, 9, 14, 'M');
});

export const PART_COPPER_WIRE_SPRITE = makePartSprite('part_copper_wire', (g) => {
  g.ellipse(8, 8, 5, 4, 'W');
  g.ellipse(8, 8, 2, 2, '.');
  g.line(11, 10, 14, 13, 'a');
});

export const PART_IC_CHIP_SPRITE = makePartSprite('part_ic_chip', (g) => {
  g.rect(4, 4, 8, 8, 'i');
  g.set(5, 5, 'P'); // Pin 1 dot
  for (let y = 5; y <= 10; y += 2) {
    g.set(2, y, 'L');
    g.set(3, y, 'M');
    g.set(12, y, 'M');
    g.set(13, y, 'L');
  }
});

export const PART_BATTERY_BELT_SPRITE = makePartSprite('part_battery_belt', (g) => {
  g.ellipse(8, 8, 4, 4, 'M');
  g.ellipse(8, 8, 2, 2, 'L');
  g.set(7, 7, 'P');
});

export const PART_SCRAP_SPRITE = makePartSprite('part_scrap', (g) => {
  g.rect(3, 5, 6, 6, 'E');
  g.rect(6, 4, 6, 4, 'W');
  g.set(4, 7, 'r');
  g.set(10, 6, 'a');
});

export const PART_RARE_SPRITE = makePartSprite('part_rare', (g) => {
  g.rect(4, 4, 8, 8, 'a');
  g.rect(5, 5, 6, 6, 'A');
  g.set(8, 8, 'C');
  g.set(2, 6, 'A');
  g.set(13, 9, 'A');
});

export const PROP_SCREW_SPRITE: SpriteDefinition = {
  id: 'prop_screw',
  category: 'prop',
  width: 10,
  height: 10,
  paletteMap: WB_PALETTE,
  frames: [
    (() => {
      const g = new PixelGridBuilder(10, 10);
      g.ellipse(5, 5, 3, 3, 'L');
      g.line(3, 3, 7, 7, 'i');
      g.applyOutline('o');
      return g.build();
    })(),
  ],
};

export const WORKBENCH_SPRITES: readonly SpriteDefinition[] = [
  TOOL_SCREWDRIVER_SPRITE,
  TOOL_BRUSH_SPRITE,
  TOOL_MULTIMETER_SPRITE,
  TOOL_DESOLDER_PUMP_SPRITE,
  TOOL_CABLE_SPOOL_SPRITE,
  PART_SOLDER_TIN_SPRITE,
  PART_CAPACITOR_SPRITE,
  PART_COPPER_WIRE_SPRITE,
  PART_IC_CHIP_SPRITE,
  PART_BATTERY_BELT_SPRITE,
  PART_SCRAP_SPRITE,
  PART_RARE_SPRITE,
  PROP_SCREW_SPRITE,
];
