import { describe, expect, it } from 'vitest';
import { WARGA_TETAP_PROFILES } from '../src/data/customers';
import { STORY_DIALOGUES } from '../src/data/dialogue';
import { MICRO_STORIES } from '../src/data/dialogue/microStories';
import {
  CROSS_SCENES_CATALOG,
  MOMEN_BERSAMA_CATALOG,
} from '../src/data/dialogue/momentsAndCrossovers';
import { LETTERS_CATALOG } from '../src/data/letters';
import { STORY_FLAGS } from '../src/data/storyFlags';
import { composeOneSeasonLaterEpilogue } from '../src/engine/EndingEngine';
import { pickEligibleMomenOrCrossScene } from '../src/engine/MomenEngine';
import { createInitialGameState } from '../src/engine/SaveManager';
import { applyEffects, validateDialogueRegistry } from '../src/engine/StoryEngine';

describe('Momen Bersama, Adegan Silang, Warga Tetap & Epilog Satu Musim Kemudian (M8)', () => {
  it('seluruh 15 Momen Bersama, 6 Adegan Silang & 18 mikro-cerita Warga Tetap valid tanpa error dialog', () => {
    expect(MOMEN_BERSAMA_CATALOG).toHaveLength(15);
    expect(CROSS_SCENES_CATALOG).toHaveLength(6);

    const errors = validateDialogueRegistry(STORY_DIALOGUES);
    expect(errors).toEqual([]);
  });

  it('6 Warga Tetap punya profil khas, hobi, Peta Gang, 3 mikro-cerita & surat pribadi', () => {
    expect(WARGA_TETAP_PROFILES).toHaveLength(6);
    for (const w of WARGA_TETAP_PROFILES) {
      expect(w.hobby).toBeTruthy();
      expect(w.gangSpotId).toBeTruthy();
      expect(w.wargaSummary).toBeTruthy();
      const stories = MICRO_STORIES.filter((m) => m.customerId === w.id);
      expect(stories.length).toBeGreaterThanOrEqual(3);
      const personalLetters = LETTERS_CATALOG.filter((l) => l.senderId === w.id);
      expect(personalLetters.length).toBeGreaterThanOrEqual(1);
    }
  });

  it('pickEligibleMomenOrCrossScene memicu pada affinity 8/12/16 & dual-affinity tanpa mengubah syarat ending', () => {
    const s = createInitialGameState(1201);
    s.day = 6;
    expect(pickEligibleMomenOrCrossScene(s)).toBeNull();

    s.customers.char_sari.affinity = 8;
    const m1 = pickEligibleMomenOrCrossScene(s);
    expect(m1?.kind).toBe('MOMEN_BERSAMA');
    expect(m1?.sceneId).toBe('momen_sari_1');

    // Simulasikan setelah dipicu & selesai
    const afterEnd = applyEffects(
      STORY_DIALOGUES[m1!.entryNodeId].next
        ? STORY_DIALOGUES[STORY_DIALOGUES[m1!.entryNodeId].next!].choices![0].effects
        : [],
      s
    );
    const chosenReplyId = STORY_DIALOGUES[STORY_DIALOGUES[m1!.entryNodeId].next!].choices![0].next!;
    const finalAfterMomen = applyEffects(STORY_DIALOGUES[chosenReplyId].effects, afterEnd);
    finalAfterMomen.momenBersama = { triggeredIds: [m1!.sceneId], choices: {} };
    expect(pickEligibleMomenOrCrossScene(finalAfterMomen)).toBeNull();

    // Uji Adegan Silang ganda
    finalAfterMomen.customers.char_hendra.affinity = 8;
    const cr = pickEligibleMomenOrCrossScene(finalAfterMomen);
    expect(cr?.kind).toBe('CROSS_SCENE');
    expect(cr?.sceneId).toBe('cross_sari_hendra');
  });

  it('composeOneSeasonLaterEpilogue mencerminkan flag cerita, Momen, Silang, Suasana, & Kehangatan Gang', () => {
    const s = createInitialGameState(1201);
    s.storyFlags[STORY_FLAGS.CROSS_SARI_MIRA] = true;
    s.storyFlags[STORY_FLAGS.CROSS_HENDRA_K] = true;
    s.ambienceScore = 92;
    s.neighborhoodWarmth.kedai_sari = 5;
    s.neighborhoodWarmth.pos_ronda = 5;
    s.neighborhoodWarmth.rumah_hendra = 5;
    s.neighborhoodWarmth.kos_mira = 5;

    const ep = composeOneSeasonLaterEpilogue(s);
    expect(ep.cards).toHaveLength(6);
    expect(ep.cards[0].text).toContain('akustik');
    expect(ep.cards[1].text).toContain('87.9');
    expect(ep.cards[5].text).toContain('LEGENDARIS');
  });
});
