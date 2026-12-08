import { MAILBOX_BALANCE } from '../data/balance';
import {
  GameState,
  MailboxItemState,
  MailboxState,
  MailLetterDefinition,
} from '../types/game';
import { createSeededRng, randomInt } from '../utils/rng';

/**
 * Mengecek apakah surat aman dikirim tanpa spoiler cerita atau mendahului arcStage tokoh.
 */
export function isLetterEligible(
  letter: MailLetterDefinition,
  state: GameState
): boolean {
  if (state.mailbox.deliveredLetterIds.includes(letter.id)) return false;
  if (state.mailbox.scheduledDeliveries.some((s) => s.letterId === letter.id)) {
    return false;
  }
  if (typeof letter.minDay === 'number' && state.day < letter.minDay) return false;

  if (letter.isMainCast) {
    const cust = state.customers[letter.senderId];
    const arcStage = cust?.arcStage ?? 0;
    if (typeof letter.minArcStage === 'number' && arcStage < letter.minArcStage) {
      return false;
    }
    if (typeof letter.maxArcStage === 'number' && arcStage > letter.maxArcStage) {
      return false;
    }
  }

  if (letter.requiredFlags) {
    for (const f of letter.requiredFlags) {
      if (!state.storyFlags[f]) return false;
    }
  }
  if (letter.excludedFlags) {
    for (const f of letter.excludedFlags) {
      if (state.storyFlags[f]) return false;
    }
  }
  return true;
}

/**
 * Menjadwalkan 1 surat yang cocok dengan pemicu (repair_good, commission_good, tape_gifted, dll)
 * untuk tiba 1–4 hari kemudian secara deterministik.
 */
export function scheduleMatchingLetterForTrigger(
  mailbox: MailboxState,
  catalog: readonly MailLetterDefinition[],
  state: GameState,
  triggerTag: string,
  preferredSenderId?: string
): MailboxState {
  const pool = catalog.filter((l) => {
    if (l.triggerTag !== triggerTag) return false;
    return isLetterEligible(l, state);
  });

  if (pool.length === 0) return mailbox;

  const prioritized = preferredSenderId
    ? pool.filter((l) => l.senderId === preferredSenderId)
    : [];
  const candidates = prioritized.length > 0 ? prioritized : pool;

  const rng = createSeededRng(
    state.seed + state.day * 911 + mailbox.deliveredLetterIds.length * 37 + triggerTag.length * 19
  );
  const picked = candidates[Math.floor(rng() * candidates.length)] ?? candidates[0];
  if (!picked) return mailbox;

  const delay = randomInt(
    rng,
    MAILBOX_BALANCE.delayMinDays,
    MAILBOX_BALANCE.delayMaxDays
  );

  return {
    ...mailbox,
    scheduledDeliveries: [
      ...mailbox.scheduledDeliveries,
      {
        letterId: picked.id,
        deliverOnDay: state.day + delay,
        contextLabel: triggerTag,
      },
    ],
  };
}

/**
 * Menurunkan surat terjadwal yang sudah waktunya masuk (maks 3 per pagi agar terasa alami)
 * + menyisipkan surat ambient bila syarat terpenuhi. Surat tidak pernah kedaluwarsa/terhapus.
 */
export function deliverDueLettersForMorning(
  mailbox: MailboxState,
  catalog: readonly MailLetterDefinition[],
  state: GameState,
  catalogById: Record<string, MailLetterDefinition>
): { nextMailbox: MailboxState; newlyDelivered: MailboxItemState[] } {
  const due = mailbox.scheduledDeliveries.filter((s) => s.deliverOnDay <= state.day);
  const future = mailbox.scheduledDeliveries.filter((s) => s.deliverOnDay > state.day);

  // Sisipkan surat ambient kalau hari ini belum penuh
  let nextScheduledFuture = [...future];
  const ambientPool = catalog.filter(
    (l) => l.triggerTag === 'ambient' && isLetterEligible(l, state)
  );
  const itemsToDeliverNow = due.slice(0, MAILBOX_BALANCE.maxLettersPerNightDelivery);
  const overflowDue = due.slice(MAILBOX_BALANCE.maxLettersPerNightDelivery).map((d) => ({
    ...d,
    deliverOnDay: state.day + 1,
  }));
  nextScheduledFuture = [...nextScheduledFuture, ...overflowDue];

  if (
    itemsToDeliverNow.length < 1 &&
    ambientPool.length > 0 &&
    state.day >= 2
  ) {
    const rng = createSeededRng(state.seed + state.day * 307);
    const ambientPick =
      ambientPool.find((l) => l.minDay === state.day) ??
      ambientPool[Math.floor(rng() * ambientPool.length)];
    if (ambientPick) {
      itemsToDeliverNow.push({
        letterId: ambientPick.id,
        deliverOnDay: state.day,
        contextLabel: 'ambient',
      });
    }
  }

  const newlyDelivered: MailboxItemState[] = [];
  const nextDeliveredIds = new Set(mailbox.deliveredLetterIds);
  const nextUnreadIds = [...mailbox.unreadIds];
  const nextItems = [...mailbox.items];

  for (let i = 0; i < itemsToDeliverNow.length; i += 1) {
    const entry = itemsToDeliverNow[i];
    const def = catalogById[entry.letterId];
    if (!def || nextDeliveredIds.has(entry.letterId)) continue;
    // Cek ulang batas arcStage saat tiba agar tetap bebas spoiler
    if (def.isMainCast) {
      const cust = state.customers[def.senderId];
      if (typeof def.minArcStage === 'number' && (cust?.arcStage ?? 0) < def.minArcStage) {
        continue;
      }
    }
    const item: MailboxItemState = {
      id: `mail_${state.day}_${entry.letterId}`,
      letterId: entry.letterId,
      receivedDay: state.day,
      opened: false,
      attachmentClaimed: false,
    };
    newlyDelivered.push(item);
    nextItems.unshift(item);
    nextUnreadIds.push(item.id);
    nextDeliveredIds.add(entry.letterId);
  }

  return {
    nextMailbox: {
      items: nextItems,
      unreadIds: Array.from(new Set(nextUnreadIds)),
      scheduledDeliveries: nextScheduledFuture,
      deliveredLetterIds: Array.from(nextDeliveredIds),
    },
    newlyDelivered,
  };
}

export function markAllLettersReadCalmly(mailbox: MailboxState): MailboxState {
  return {
    ...mailbox,
    unreadIds: [],
  };
}

export function openMailboxLetter(
  mailbox: MailboxState,
  itemId: string
): MailboxState {
  return {
    ...mailbox,
    items: mailbox.items.map((it) =>
      it.id === itemId ? { ...it, opened: true } : it
    ),
    unreadIds: mailbox.unreadIds.filter((id) => id !== itemId),
  };
}
