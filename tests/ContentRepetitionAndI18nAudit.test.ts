import { describe, expect, it } from 'vitest';
import { CLOSING_LINES } from '../src/data/closingLines';
import { STORY_DIALOGUES } from '../src/data/dialogue';
import { EASTER_EGGS_CATALOG, validateEasterEggsCatalog } from '../src/data/easterEggs';
import { LETTERS_CATALOG, validateLettersRegistry } from '../src/data/letters';
import { MEMORY_FRAGMENTS, validateMemoriesRegistry } from '../src/data/memories';
import { NIGHT_EVENTS, validateNightEventsRegistry } from '../src/data/nightEvents';
import { RADIO_SEGMENTS, validateRadioRegistry } from '../src/data/radio/segments';
import { CONTEXTUAL_REACTIONS, validateReactionsRegistry } from '../src/data/reactions';
import { validateDialogueRegistry } from '../src/engine/StoryEngine';
import { ID_STRINGS } from '../src/i18n/id';

function assertUniqueTexts(label: string, texts: readonly string[]): void {
  const seen = new Map<string, number>();
  const duplicates: string[] = [];
  for (const raw of texts) {
    const normalized = raw.trim().toLowerCase();
    expect(normalized.length, `Teks kosong pada ${label}`).toBeGreaterThan(5);
    expect(normalized, `Placeholder belum terisi pada ${label}`).not.toMatch(/\{[a-z_]+\}/i);
    const prevCount = seen.get(normalized) ?? 0;
    if (prevCount === 1) {
      duplicates.push(raw.slice(0, 60));
    }
    seen.set(normalized, prevCount + 1);
  }
  expect(duplicates, `Ditemukan duplikat persis pada ${label}`).toEqual([]);
}

describe('Fase 11 M10: Audit Repetisi Teks, Validasi Katalog & Sentralisasi i18n', () => {
  it('seluruh katalog narasi bebas duplikat teks persis dan bebas placeholder tersisa', () => {
    assertUniqueTexts(
      'CONTEXTUAL_REACTIONS',
      CONTEXTUAL_REACTIONS.map((r) => r.text)
    );
    assertUniqueTexts(
      'CLOSING_LINES',
      CLOSING_LINES.map((c) => c.text)
    );
    assertUniqueTexts(
      'MEMORY_FRAGMENTS',
      MEMORY_FRAGMENTS.map((m) => m.text)
    );
    assertUniqueTexts(
      'NIGHT_EVENTS.title',
      NIGHT_EVENTS.map((e) => e.title)
    );
    assertUniqueTexts(
      'LETTERS_CATALOG.body',
      LETTERS_CATALOG.map((l) => l.body.join(' '))
    );
    assertUniqueTexts(
      'RADIO_SEGMENTS.text',
      RADIO_SEGMENTS.map((s) => s.text)
    );
    assertUniqueTexts(
      'EASTER_EGGS_CATALOG.discoveryText',
      EASTER_EGGS_CATALOG.map((e) => e.discoveryText)
    );
  });

  it('seluruh validator katalog lintas file dan referensi dialog StoryEngine lulus bersih', () => {
    expect(validateReactionsRegistry().valid).toBe(true);
    expect(validateMemoriesRegistry().valid).toBe(true);
    expect(validateNightEventsRegistry().valid).toBe(true);
    expect(validateRadioRegistry().valid).toBe(true);
    expect(validateLettersRegistry()).toEqual([]);
    expect(validateEasterEggsCatalog().valid).toBe(true);
    expect(validateDialogueRegistry(STORY_DIALOGUES)).toEqual([]);
    expect(Object.keys(STORY_DIALOGUES).length).toBeGreaterThan(20);
  });

  it('ID_STRINGS menyimpan terjemahan terpusat lengkap untuk Shift Mingguan, Buku Teknisi, dan Mode Aman', () => {
    expect(ID_STRINGS.app.title).toBe('Midnight Solder');
    expect(ID_STRINGS.settings.aboutPrivacy).toContain('MSW-');
    expect(ID_STRINGS.shiftMode.weeklyTitle).toContain('MSW-');
    expect(ID_STRINGS.technicianBook.title).toBe('Buku Teknisi');
    expect(ID_STRINGS.safeMode.title).toContain('Mode Aman');
  });
});
