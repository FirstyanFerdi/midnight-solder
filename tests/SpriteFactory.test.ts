import { describe, expect, it } from 'vitest';
import { PALETTE, computePixelViewport } from '../src/art/palette';
import {
  SpriteDefinition,
  composeSpriteLayers,
  validateSpriteDefinition,
  validateSpriteRegistry,
} from '../src/art/SpriteFactory';
import { ALL_SPRITES } from '../src/art/sprites';
import {
  getMainCharacterSprite,
  getMainPortraitSprite,
} from '../src/art/sprites/characterSprites';
import {
  getLarasCharacterSprite,
  getLarasPortraitSprite,
} from '../src/art/sprites/larasSprites';
import { getDeviceSprite } from '../src/art/sprites/deviceSprites';
import { getGenericCustomerSprite } from '../src/art/sprites/genericCustomerSprites';
import { GENERIC_CUSTOMERS } from '../src/data/customers';
import { DEVICES } from '../src/data/devices';

describe('SpriteFactory & Palette', () => {
  it('all foundation, counter, character, portrait & generic sprites pass validation', () => {
    const issues = validateSpriteRegistry(ALL_SPRITES);
    expect(issues).toEqual([]);
  });

  it('all 5 main characters have 48x64 sprites across 3 expressions and 64x64 portraits', () => {
    const mainIds = ['char_sari', 'char_hendra', 'char_mira', 'char_raka', 'char_k'] as const;
    const exprs = ['neutral', 'happy', 'anxious'] as const;

    for (const id of mainIds) {
      for (const expr of exprs) {
        const sprite = getMainCharacterSprite(id, expr);
        const portrait = getMainPortraitSprite(id, expr);
        expect(sprite).not.toBeNull();
        expect(sprite?.width).toBe(48);
        expect(sprite?.height).toBe(64);
        expect(sprite?.frames.length).toBeGreaterThanOrEqual(4);
        expect(portrait).not.toBeNull();
        expect(portrait?.width).toBe(64);
        expect(portrait?.height).toBe(64);
      }
    }

    for (const expr of exprs) {
      const larasSp = getLarasCharacterSprite(expr);
      const larasPt = getLarasPortraitSprite(expr);
      expect(larasSp.width).toBe(48);
      expect(larasSp.height).toBe(64);
      expect(larasSp.frames.length).toBeGreaterThanOrEqual(4);
      expect(larasPt.width).toBe(64);
      expect(larasPt.height).toBe(64);
      expect(validateSpriteDefinition(larasSp)).toEqual([]);
      expect(validateSpriteDefinition(larasPt)).toEqual([]);
    }
  });

  it('all 12 generic customers produce distinct 48x64 modular appearances', () => {
    const signatures = new Set<string>();
    for (const cust of GENERIC_CUSTOMERS) {
      const sprite = getGenericCustomerSprite(cust.id);
      expect(sprite.width).toBe(48);
      expect(sprite.height).toBe(64);
      const signature = `${JSON.stringify(sprite.paletteMap)}|${sprite.frames[0].join('\n')}`;
      signatures.add(signature);
    }
    expect(signatures.size).toBe(GENERIC_CUSTOMERS.length);
  });

  it('every device in data/devices.ts has a 2-state (closed + open PCB) pixel sprite', () => {
    for (const id of Object.keys(DEVICES)) {
      const sp = getDeviceSprite(id);
      expect(sp.id).toBe(`device_${id}`);
      expect(sp.width).toBe(192);
      expect(sp.height).toBe(112);
      expect(sp.frames.length).toBe(2);
    }
  });

  it('rejects malformed sprites (row width mismatch, height mismatch, unknown palette char, duplicate id)', () => {
    const badSprite: SpriteDefinition = {
      id: 'bad_test',
      category: 'ui',
      width: 4,
      height: 3,
      paletteMap: { a: PALETTE.amber3 },
      frames: [
        [
          'aaaa',
          'aaX', // bad width AND unknown char X
        ], // only 2 rows instead of 3
      ],
    };

    const issues = validateSpriteDefinition(badSprite);
    expect(issues.length).toBeGreaterThanOrEqual(3);
    expect(issues.some((i) => i.message.includes('baris'))).toBe(true);
    expect(issues.some((i) => i.message.includes('panjangnya'))).toBe(true);
    expect(issues.some((i) => i.message.includes('"X"'))).toBe(true);

    const dupIssues = validateSpriteRegistry([ALL_SPRITES[0], ALL_SPRITES[0]]);
    expect(dupIssues.some((i) => i.message.includes('Duplikasi'))).toBe(true);
  });

  it('composes modular sprite layers cleanly without symbol collisions', () => {
    const baseLayer: SpriteDefinition = {
      id: 'layer_body',
      category: 'character',
      width: 4,
      height: 4,
      paletteMap: { a: PALETTE.skin3 },
      frames: [['.aa.', '.aa.', 'aaaa', '.aa.']],
    };
    const topLayer: SpriteDefinition = {
      id: 'layer_coat',
      category: 'character',
      width: 4,
      height: 4,
      // Intentionally reuse 'a' with a different color to test remapping
      paletteMap: { a: PALETTE.teal3 },
      frames: [['....', '....', 'aaaa', 'a..a']],
    };

    const composed = composeSpriteLayers('char_composed_test', 'character', [
      baseLayer,
      topLayer,
    ]);
    expect(validateSpriteDefinition(composed)).toEqual([]);
    expect(Object.values(composed.paletteMap)).toContain(PALETTE.skin3);
    expect(Object.values(composed.paletteMap)).toContain(PALETTE.teal3);
  });

  it('computes integer viewport scale for standard desktop resolutions and safe letterbox', () => {
    const vp1080 = computePixelViewport(1920, 1080);
    expect(vp1080.scale).toBe(4);
    expect(vp1080.drawWidth).toBe(1920);
    expect(vp1080.drawHeight).toBe(1080);
    expect(vp1080.isIntegerScale).toBe(true);

    const vp960 = computePixelViewport(1024, 600);
    expect(vp960.scale).toBe(2);
    expect(vp960.drawWidth).toBe(960);
    expect(vp960.drawHeight).toBe(540);
    expect(vp960.offsetX).toBe(32);
    expect(vp960.offsetY).toBe(30);
  });
});
