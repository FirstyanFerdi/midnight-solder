import { describe, expect, it } from 'vitest';
import { CAT_LINES } from '../src/data/catLines';
import { LETTERS_CATALOG, validateLettersRegistry } from '../src/data/letters';
import { MEMORY_FRAGMENTS, validateMemoriesRegistry } from '../src/data/memories';
import { NIGHT_EVENTS, validateNightEventsRegistry } from '../src/data/nightEvents';
import { RADIO_SEGMENTS, validateRadioRegistry } from '../src/data/radio/segments';
import { CONTEXTUAL_REACTIONS, validateReactionsRegistry } from '../src/data/reactions';
import { collectActiveReactionTags, pickContextualReaction } from '../src/engine/ReactionsEngine';
import {
  composeTemplateText,
  getTemplateCombinationCount,
} from '../src/engine/TemplateText';
import { ShopThemeId, WeatherType } from '../src/types/game';

describe('Komentar Kontekstual, TemplateText & Ekspansi Konten Teks (M7)', () => {
  it('memiliki >= 150 komentar kontekstual valid dan anti-ulang 10 interaksi', () => {
    const val = validateReactionsRegistry();
    expect(val.valid).toBe(true);
    expect(val.errors).toEqual([]);
    expect(CONTEXTUAL_REACTIONS.length).toBeGreaterThanOrEqual(174);

    const tags = collectActiveReactionTags({
      shopTheme: 'AMBER_KLASIK',
      ambienceScore: 76,
      weather: 'HEAVY_RAIN',
      hasDecorEquipped: true,
      hasCatBaut: true,
      hasTapePlaying: true,
      hasEtalaseHeirloom: true,
      hasCraftShelf: true,
      flowLevel: 4,
      activeSeasonId: 'MUSIM_HAJATAN',
      seed: 101,
      interactionTick: 1,
    });
    expect(tags).toContain('CRAFT_SHELF');
    expect(tags).toContain('HIGH_FLOW');
    expect(tags).toContain('SEASON_ACTIVE');

    let history: string[] = [];
    const seen10: string[] = [];
    for (let i = 0; i < 10; i++) {
      const res = pickContextualReaction(
        {
          shopTheme: 'NEON_BASAH',
          ambienceScore: 82,
          weather: 'THUNDERSTORM',
          hasDecorEquipped: true,
          hasCatBaut: true,
          hasTapePlaying: true,
          hasEtalaseHeirloom: true,
          lastResultTier: 'MASTERWORK',
          customerTrait: 'NOSTALGIA',
          seed: 9001,
          interactionTick: i + 1,
        },
        history
      );
      expect(seen10).not.toContain(res.reaction.id);
      seen10.push(res.reaction.id);
      history = res.nextHistoryIds;
    }
    expect(new Set(seen10).size).toBe(10);
  });

  it('TemplateText punya >= 1000 kombinasi dan 50 sampel seed unik <= 3 baris tanpa placeholder', () => {
    expect(getTemplateCombinationCount()).toBeGreaterThanOrEqual(1000);

    const themes: ShopThemeId[] = [
      'AMBER_KLASIK',
      'NEON_BASAH',
      'KAYU_HANGAT',
      'LAB_RETRO',
      'KEBUN_KECIL',
      'PANGGUNG_LOFI',
    ];
    const weathers: WeatherType[] = ['DRIZZLE', 'HEAVY_RAIN', 'THUNDERSTORM'];
    const kinds = [
      'GREETING_COUNTER',
      'INTERVIEW_FOLLOWUP',
      'HANDOVER_GENERIC',
      'CLOSING_THOUGHT',
    ] as const;

    const outputs = new Set<string>();
    for (let i = 0; i < 50; i++) {
      const txt = composeTemplateText({
        kind: kinds[i % kinds.length],
        customerName: `Warga ${i + 1}`,
        deviceName: `Perangkat #${(i % 7) + 1}`,
        weather: weathers[i % weathers.length],
        clockMinutes: (i * 19) % 340,
        shopTheme: themes[i % themes.length],
        seed: 5100 + i * 73,
      });
      expect(txt.length).toBeGreaterThan(15);
      expect(txt).not.toContain('{');
      expect(txt).not.toContain('}');
      expect(txt).not.toContain('undefined');
      expect(txt.split(/\r?\n/).length).toBeLessThanOrEqual(3);
      outputs.add(txt);
    }
    expect(outputs.size).toBe(50);
  });

  it('memvalidasi ekspansi konten (+24 events, +60 surat, +40 radio, +30 kenangan, +20 Baut)', () => {
    expect(NIGHT_EVENTS.length).toBeGreaterThanOrEqual(60);
    expect(validateNightEventsRegistry().valid).toBe(true);

    expect(LETTERS_CATALOG.length).toBeGreaterThanOrEqual(160);
    expect(validateLettersRegistry()).toEqual([]);

    expect(RADIO_SEGMENTS.length).toBeGreaterThanOrEqual(160);
    expect(validateRadioRegistry().valid).toBe(true);

    expect(MEMORY_FRAGMENTS.length).toBeGreaterThanOrEqual(120);
    expect(validateMemoriesRegistry().valid).toBe(true);

    expect(CAT_LINES.length).toBeGreaterThanOrEqual(28);
    expect(new Set(CAT_LINES).size).toBe(CAT_LINES.length);
  });
});
