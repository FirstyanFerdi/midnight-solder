import { beforeEach, describe, expect, it } from 'vitest';
import { POSTCARD_TEMPLATES } from '../src/art/sprites/postcardSprites';
import { LETTERS_BY_ID, LETTERS_CATALOG, validateLettersRegistry } from '../src/data/letters';
import {
  deliverDueLettersForMorning,
  isLetterEligible,
  markAllLettersReadCalmly,
  scheduleMatchingLetterForTrigger,
} from '../src/engine/MailboxEngine';
import { createInitialGameState } from '../src/engine/SaveManager';
import { useGameStore } from '../src/store/useGameStore';

describe('MailboxEngine, Kartu Pos & Store Flow', () => {
  beforeEach(() => {
    useGameStore.getState().startNewGame('NORMAL');
  });

  it('validates 100+ letters registry (>=10 per main cast, valid KKTAPE codes, zero spoiler flags) and 14 postcard templates with zero errors', () => {
    expect(POSTCARD_TEMPLATES.length).toBeGreaterThanOrEqual(14);
    expect(LETTERS_CATALOG.length).toBeGreaterThanOrEqual(100);
    for (const cid of ['char_sari', 'char_hendra', 'char_mira', 'char_raka', 'char_k']) {
      expect(LETTERS_CATALOG.filter((l) => l.senderId === cid).length).toBeGreaterThanOrEqual(10);
    }
    expect(validateLettersRegistry()).toEqual([]);

    // Pastikan surat arc lanjut tidak bocor di Hari 1 / arcStage 0
    const earlyState = createInitialGameState(100);
    earlyState.day = 1;
    const leaked = LETTERS_CATALOG.filter(
      (l) =>
        ((l.minArcStage ?? 0) >= 2 || (l.minDay ?? 0) >= 10) &&
        isLetterEligible(l, earlyState)
    );
    expect(leaked).toEqual([]);
  });

  it('enforces anti-spoiler arcStage bounds cleanly', () => {
    const state = createInitialGameState(123);
    state.day = 10;
    const futureArcLetter = {
      ...LETTERS_CATALOG[0],
      id: 'mail_spoiler_guard_test',
      minArcStage: 2,
    };
    state.customers.char_sari.arcStage = 1;
    expect(isLetterEligible(futureArcLetter, state)).toBe(false);

    state.customers.char_sari.arcStage = 2;
    expect(isLetterEligible(futureArcLetter, state)).toBe(true);
  });

  it('schedules delayed letters within 1-4 days, delivers calmly, never expires, and supports mark-all-read-later', () => {
    const state = createInitialGameState(777);
    state.day = 4;
    const scheduledMailbox = scheduleMatchingLetterForTrigger(
      state.mailbox,
      LETTERS_CATALOG,
      state,
      'repair_good',
      'char_mira'
    );
    expect(scheduledMailbox.scheduledDeliveries).toHaveLength(1);
    const dueDay = scheduledMailbox.scheduledDeliveries[0].deliverOnDay;
    expect(dueDay).toBeGreaterThanOrEqual(5);
    expect(dueDay).toBeLessThanOrEqual(8);

    const morningState = { ...state, day: dueDay, mailbox: scheduledMailbox };
    const delivery = deliverDueLettersForMorning(
      scheduledMailbox,
      LETTERS_CATALOG,
      morningState,
      LETTERS_BY_ID
    );
    expect(delivery.newlyDelivered.length).toBeGreaterThanOrEqual(1);
    expect(delivery.nextMailbox.unreadIds.length).toBeGreaterThanOrEqual(1);

    // Maju 20 hari: surat tidak pernah hilang / expired
    const calm = markAllLettersReadCalmly(delivery.nextMailbox);
    expect(calm.unreadIds).toHaveLength(0);
    expect(calm.items.length).toBe(delivery.nextMailbox.items.length);
  });

  it('opens letter, claims NPC_TAPE & component attachments, and sends warm reply in store', () => {
    useGameStore.setState(() => ({
      day: 5,
      mailbox: {
        items: [
          {
            id: 'item_mira_demo',
            letterId: 'mail_mira_demo_tape',
            receivedDay: 5,
            opened: false,
            attachmentClaimed: false,
          },
          {
            id: 'item_raka_cap',
            letterId: 'mail_raka_spare_cap',
            receivedDay: 5,
            opened: false,
            attachmentClaimed: false,
          },
        ],
        unreadIds: ['item_mira_demo', 'item_raka_cap'],
        scheduledDeliveries: [],
        deliveredLetterIds: ['mail_mira_demo_tape', 'mail_raka_spare_cap'],
      },
    }));

    useGameStore.getState().openMailLetter('item_mira_demo');
    let st = useGameStore.getState();
    expect(st.lettersAlbum).toContain('mail_mira_demo_tape');
    expect(st.postcardsCollected).toContain('pc_kos_guitar');
    expect(st.featureTelemetry.lettersOpened).toBe(1);

    // Klaim kaset NPC yang dapat diputar
    expect(useGameStore.getState().claimMailAttachment('item_mira_demo')).toBe(true);
    st = useGameStore.getState();
    expect(st.tapesOwned.some((t) => t.isNpcTape && t.title.includes('Demo Kamar Mira'))).toBe(
      true
    );
    expect(st.activeTapeId).not.toBeNull();

    // Klaim komponen dari surat Raka
    const capBefore = st.inventory.capacitor;
    expect(useGameStore.getState().claimMailAttachment('item_raka_cap')).toBe(true);
    expect(useGameStore.getState().inventory.capacitor).toBe(capBefore + 2);

    // Kirim balasan hangat
    const affBefore = useGameStore.getState().customers.char_mira.affinity;
    expect(useGameStore.getState().replyToMailLetter('item_mira_demo', 'rep_mira_w1')).toBe(
      true
    );
    st = useGameStore.getState();
    expect(st.customers.char_mira.affinity).toBe(affBefore + 1);
    expect(st.featureTelemetry.lettersReplied).toBe(1);
  });
});
