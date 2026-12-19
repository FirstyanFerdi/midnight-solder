import { SpriteDefinition } from '../SpriteFactory';
import { CHAR_PALETTE, drawFaceExpressions } from './characterSprites';
import { PixelGridBuilder } from './pixelBuilder';

function buildStudentFrame(
  studentId: 'stud_dimas' | 'stud_sinta' | 'stud_bayu' | 'stud_nisa',
  frameStep: number
): string[] {
  const g = new PixelGridBuilder(48, 64);
  const by = frameStep % 2 === 1 ? 1 : 0;
  const cx = 24;
  const headY = 20 + by;

  const coatColor =
    studentId === 'stud_dimas'
      ? 't'
      : studentId === 'stud_sinta'
        ? 'a'
        : studentId === 'stud_bayu'
          ? 'd'
          : 'r';
  const accentColor =
    studentId === 'stud_dimas'
      ? 'c'
      : studentId === 'stud_sinta'
        ? 'p'
        : studentId === 'stud_bayu'
          ? 'a'
          : 'M';

  // Tubuh & celemek prakarya
  g.ellipse(cx, 45 + by, 14, 15, coatColor);
  g.rect(11, 39 + by, 26, 23, coatColor);
  g.rect(17, 38 + by, 14, 22, accentColor);
  // Alat prakarya kecil di tangan
  g.rect(29, 44 + by, 6, 6, 'm');
  if (frameStep % 2 === 1) {
    g.set(32, 42 + by, 'c');
  }

  // Leher & kepala
  g.rect(21, 29 + by, 6, 4, 'k');
  g.ellipse(cx, headY, 9, 10, 'k');

  // Gaya rambut khas per murid
  if (studentId === 'stud_dimas') {
    g.ellipse(cx, headY - 8, 9, 5, 'D');
    g.rect(15, headY - 5, 18, 2, 'c'); // ikat kepala asisten
  } else if (studentId === 'stud_sinta') {
    g.ellipse(cx, headY - 7, 10, 6, 'w');
    g.rect(14, headY - 6, 4, 12, 'w');
    g.rect(30, headY - 6, 4, 12, 'w');
    g.rect(17, headY - 2, 5, 3, 'M');
    g.rect(26, headY - 2, 5, 3, 'M');
  } else if (studentId === 'stud_bayu') {
    g.rect(14, headY - 12, 20, 6, 'a'); // topi kurir terbalik
    g.rect(28, headY - 10, 7, 3, 'a');
  } else {
    g.ellipse(cx, headY - 7, 11, 6, 'D'); // sanggul rapi Bu Nisa
    g.ellipse(cx - 6, headY - 10, 4, 4, 'w');
    g.line(18, headY - 5, 30, headY - 5, 'a');
  }

  drawFaceExpressions(g, cx, headY, frameStep === 1 ? 'happy' : 'neutral', false, frameStep === 2);

  g.applyOutline('o');
  return g.build();
}

export const STUDENT_SPRITES: SpriteDefinition[] = [];
export const STUDENT_SPRITE_BY_ID: Record<string, SpriteDefinition> = {};

const STUDENT_IDS = ['stud_dimas', 'stud_sinta', 'stud_bayu', 'stud_nisa'] as const;

for (const id of STUDENT_IDS) {
  const sprite: SpriteDefinition = {
    id: `${id}_idle`,
    category: 'character',
    width: 48,
    height: 64,
    paletteMap: { ...CHAR_PALETTE },
    frameDurationsMs: [520, 520, 220],
    frames: [
      buildStudentFrame(id, 0),
      buildStudentFrame(id, 1),
      buildStudentFrame(id, 2),
    ],
  };
  STUDENT_SPRITES.push(sprite);
  STUDENT_SPRITE_BY_ID[sprite.id] = sprite;
}
