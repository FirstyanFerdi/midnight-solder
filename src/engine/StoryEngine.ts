import { STORY_BALANCE } from '../data/balance';
import { STORY_CALENDAR } from '../data/storyCalendar';
import { ALL_STORY_FLAGS, isRegisteredStoryFlag, STORY_FLAGS } from '../data/storyFlags';
import {
  ComponentKey,
  Condition,
  DialogueNode,
  Effect,
  EndingId,
  GameState,
  StoryCalendarEntry,
  StoryCharacterId,
} from '../types/game';
import { clamp } from '../utils/math';
import { createSeededRng } from '../utils/rng';
import { weatherSatisfiesRequirement } from './WeatherEngine';

export function evaluateCondition(
  condition: Condition | undefined,
  state: GameState
): boolean {
  if (!condition) return true;

  if (condition.all && !condition.all.every((c) => evaluateCondition(c, state))) {
    return false;
  }
  if (condition.any && !condition.any.some((c) => evaluateCondition(c, state))) {
    return false;
  }
  if (condition.not && evaluateCondition(condition.not, state)) {
    return false;
  }
  if (condition.flag) {
    const actual = Boolean(state.storyFlags[condition.flag.key]);
    if (actual !== condition.flag.value) return false;
  }
  if (condition.affinityGte) {
    const affinity = state.customers[condition.affinityGte.customerId]?.affinity ?? 0;
    if (affinity < condition.affinityGte.value) return false;
  }
  if (condition.arcStageEq) {
    const stage = state.customers[condition.arcStageEq.customerId]?.arcStage ?? 0;
    if (stage !== condition.arcStageEq.value) return false;
  }
  if (condition.dayGte !== undefined && state.day < condition.dayGte) {
    return false;
  }
  if (
    condition.lastResultTierEq !== undefined &&
    state.lastResultTier !== condition.lastResultTierEq
  ) {
    return false;
  }
  if (condition.moneyGte !== undefined && state.money < condition.moneyGte) {
    return false;
  }

  return true;
}

export function resolveDialogue(
  nodeId: string,
  dialogueMap: Record<string, DialogueNode>,
  state: GameState,
  visited: Set<string> = new Set()
): DialogueNode | null {
  if (!nodeId || visited.has(nodeId)) return null;
  visited.add(nodeId);

  const node = dialogueMap[nodeId];
  if (!node) return null;

  if (node.condition && !evaluateCondition(node.condition, state)) {
    if (node.next) {
      return resolveDialogue(node.next, dialogueMap, state, visited);
    }
    return null;
  }

  const filteredChoices = node.choices
    ? node.choices.filter((ch) => evaluateCondition(ch.condition, state))
    : undefined;

  return {
    ...node,
    choices: filteredChoices,
  };
}

export function applyEffects(
  effects: readonly Effect[] | undefined,
  state: GameState
): GameState {
  if (!effects || effects.length === 0) return state;

  let next = state;

  for (const eff of effects) {
    switch (eff.type) {
      case 'setFlag': {
        if (!isRegisteredStoryFlag(eff.flag)) {
          throw new Error(`Unregistered story flag: ${String(eff.flag)}`);
        }
        next = {
          ...next,
          storyFlags: {
            ...next.storyFlags,
            [eff.flag]: eff.value,
          },
          guaranteedRareJunkPending:
            eff.flag === STORY_FLAGS.RAKA_TRUSTED && eff.value
              ? true
              : next.guaranteedRareJunkPending,
          nostalgiaCustomerUnlocked:
            eff.flag === STORY_FLAGS.HENDRA_OLD_FREQ && eff.value
              ? true
              : next.nostalgiaCustomerUnlocked,
        };
        break;
      }

      case 'addAffinity': {
        const current = next.customers[eff.customerId];
        if (!current) break;
        const updatedAffinity = clamp(
          current.affinity + eff.delta,
          STORY_BALANCE.minAffinity,
          STORY_BALANCE.maxAffinity
        );
        next = {
          ...next,
          customers: {
            ...next.customers,
            [eff.customerId]: {
              ...current,
              affinity: updatedAffinity,
            },
          },
        };
        break;
      }

      case 'advanceArc': {
        const current = next.customers[eff.customerId];
        if (!current) break;
        const nextStage = clamp(
          eff.toStage ?? current.arcStage + 1,
          0,
          3
        );
        next = {
          ...next,
          customers: {
            ...next.customers,
            [eff.customerId]: {
              ...current,
              arcStage: Math.max(current.arcStage, nextStage),
            },
          },
        };
        break;
      }

      case 'addMoney': {
        next = {
          ...next,
          money: Math.max(0, next.money + eff.amount),
        };
        break;
      }

      case 'addReputation': {
        next = {
          ...next,
          reputation: clamp(next.reputation + eff.delta, 0, 100),
        };
        break;
      }

      case 'giveItem': {
        if (eff.item === 'rarePart') {
          next = {
            ...next,
            rareParts: Math.max(0, next.rareParts + eff.amount),
          };
        } else if (eff.item === 'lofiCassette') {
          next = {
            ...next,
            hasMiraCassette: true,
          };
        } else if (eff.item === 'coffeeBuff') {
          next = {
            ...next,
            coffeeBuffDaysRemaining: Math.max(
              next.coffeeBuffDaysRemaining,
              eff.amount
            ),
          };
        } else {
          const key = eff.item as ComponentKey;
          next = {
            ...next,
            inventory: {
              ...next.inventory,
              [key]: Math.max(0, (next.inventory[key] ?? 0) + eff.amount),
            },
          };
        }
        break;
      }

      case 'spawnOrder': {
        const targetDay = next.day + Math.max(0, eff.dayOffset ?? 1);
        next = {
          ...next,
          shoddyReturnQueue: [
            ...next.shoddyReturnQueue,
            {
              customerId: eff.customerId,
              deviceId: eff.deviceId,
              returnDay: targetDay,
            },
          ],
        };
        break;
      }

      case 'unlockEvent': {
        const hasEvent = next.unlockedEvents.includes(eff.eventId);
        const nextEvents = hasEvent
          ? next.unlockedEvents
          : [...next.unlockedEvents, eff.eventId];
        let nextJournal = next.journalEntries;
        if (eff.summary && !hasEvent) {
          const inferredChar = inferCharacterFromEventId(eff.eventId);
          if (inferredChar) {
            const stage = next.customers[inferredChar]?.arcStage ?? 1;
            nextJournal = [
              ...next.journalEntries,
              {
                day: next.day,
                customerId: inferredChar,
                arcStage: Math.max(1, stage),
                summary: eff.summary,
              },
            ];
          }
        }
        next = {
          ...next,
          unlockedEvents: nextEvents,
          journalEntries: nextJournal,
        };
        break;
      }
    }
  }

  return next;
}

function inferCharacterFromEventId(eventId: string): StoryCharacterId | null {
  if (eventId.startsWith('sari')) return 'char_sari';
  if (eventId.startsWith('hendra')) return 'char_hendra';
  if (eventId.startsWith('mira')) return 'char_mira';
  if (eventId.startsWith('raka')) return 'char_raka';
  if (eventId.startsWith('k_')) return 'char_k';
  return null;
}

export function getScheduledStoryOrders(
  day: number,
  state: GameState,
  calendar: readonly StoryCalendarEntry[] = STORY_CALENDAR
): StoryCalendarEntry[] {
  if (state.endlessMode || day > STORY_BALANCE.storyDurationDays) {
    return [];
  }

  let effectiveCalendar = calendar;
  if (state.ngPlusCount > 0) {
    // Dalam New Game+, urutan kemunculan pelanggan utama non-K diacak per putaran
    const orderableChars: StoryCharacterId[] = ['char_sari', 'char_hendra', 'char_mira', 'char_raka'];
    const rng = createSeededRng(state.seed + state.ngPlusCount * 997);
    const shuffled = [...orderableChars];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1)) % (i + 1);
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    const charRemap = new Map<string, StoryCharacterId>();
    orderableChars.forEach((orig, idx) => charRemap.set(orig, shuffled[idx]));
    effectiveCalendar = calendar.map((entry) => {
      if (entry.customerId === 'char_k') return entry;
      const mappedChar = charRemap.get(entry.customerId);
      if (!mappedChar || mappedChar === entry.customerId) return entry;
      return entry;
    });
    // Acak pula distribusi hari non-K lintas kalender NG+
    const daySlots = calendar
      .filter((e) => e.customerId !== 'char_k' && !e.isFollowUpOnly)
      .map((e) => e.day);
    const shuffledDays = [...daySlots];
    for (let i = shuffledDays.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1)) % (i + 1);
      [shuffledDays[i], shuffledDays[j]] = [shuffledDays[j], shuffledDays[i]];
    }
    let slotIdx = 0;
    effectiveCalendar = calendar.map((entry) => {
      if (entry.customerId === 'char_k' || entry.isFollowUpOnly) return entry;
      const assignedDay = shuffledDays[slotIdx++] ?? entry.day;
      return { ...entry, day: assignedDay };
    });
  }

  const todayEntries = effectiveCalendar.filter(
    (entry) =>
      entry.day === day &&
      weatherSatisfiesRequirement(state.weather, entry.requiresWeather) &&
      (!entry.condition || evaluateCondition(entry.condition, state))
  );

  // Fallback penjadwalan ulang K bila terlewat sebelumnya (syarat cuaca >= HEAVY_RAIN dan batas Hari 13)
  if (state.pendingKStoryId && day <= 13) {
    const pendingEntry = effectiveCalendar.find((e) => e.id === state.pendingKStoryId);
    const kArc = state.customers.char_k?.arcStage ?? 0;
    if (
      pendingEntry &&
      kArc < pendingEntry.arcStage &&
      weatherSatisfiesRequirement(state.weather, pendingEntry.requiresWeather)
    ) {
      const hasKToday = todayEntries.some((e) => e.customerId === 'char_k');
      if (!hasKToday) {
        return [...todayEntries, pendingEntry];
      }
      // Jika hari ini sudah ada jadwal K namun arc sebelumnya belum selesai, dahulukan pendingEntry
      return todayEntries.map((e) =>
        e.customerId === 'char_k' && pendingEntry.arcStage < e.arcStage
          ? pendingEntry
          : e
      );
    }
  }

  return todayEntries;
}

/**
 * Evaluasi ending sesuai PRD Bab 5.3 dengan urutan prioritas: C -> A -> B.
 */
export function evaluateEnding(state: GameState): EndingId {
  // 1. Ending C: Sewa Hari 14 tidak lunas
  if (!state.rentPaidDay14) {
    return 'C_MOVE_ALLEY';
  }

  // 2. Ending A: Sewa lunas & reputasi >= 70 & >= 3 arc selesai affinity >= 8 & data K & aliansi Bu Sari
  const completedHighAffinityArcs = Object.values(state.customers).filter(
    (c) =>
      c.isMainCast &&
      c.arcStage >= 3 &&
      c.affinity >= STORY_BALANCE.endingAMinAffinity
  ).length;

  const hasKData =
    Boolean(state.storyFlags[STORY_FLAGS.K_COPIED_DATA]) ||
    Boolean(state.storyFlags[STORY_FLAGS.K_TRUSTED_HIGH]);

  const hasSariAlliance = Boolean(state.storyFlags[STORY_FLAGS.SARI_ALLIANCE]);

  if (
    state.reputation >= STORY_BALANCE.endingAMinReputation &&
    completedHighAffinityArcs >= STORY_BALANCE.endingAMinCompletedArcs &&
    hasKData &&
    hasSariAlliance
  ) {
    return 'A_LIGHTS_ON';
  }

  // 3. Ending B: Sewa lunas tetapi syarat A tidak terpenuhi
  return 'B_PROFESSIONAL';
}

function collectFlagsFromCondition(
  condition: Condition | undefined,
  acc: string[]
): void {
  if (!condition) return;
  if (condition.flag) acc.push(condition.flag.key);
  if (condition.all) {
    for (const c of condition.all) collectFlagsFromCondition(c, acc);
  }
  if (condition.any) {
    for (const c of condition.any) collectFlagsFromCondition(c, acc);
  }
  if (condition.not) {
    collectFlagsFromCondition(condition.not, acc);
  }
}

/**
 * Validasi otomatis seluruh dialog:
 * - Semua flag terdaftar di storyFlags.ts
 * - Semua next & choice.next mengarah ke node yang ada
 * - Tidak ada kotak dialog > 3 baris
 * - Setiap choice punya effects atau next (tidak buntu)
 */
export function validateDialogueRegistry(
  dialogueMap: Record<string, DialogueNode>
): string[] {
  const errors: string[] = [];

  for (const [key, node] of Object.entries(dialogueMap)) {
    if (key !== node.id) {
      errors.push(`Node key "${key}" tidak sama dengan node.id "${node.id}".`);
    }
    if (node.lines.length === 0 || node.lines.length > 3) {
      errors.push(
        `Node "${node.id}" harus memiliki 1-3 baris (ditemukan ${node.lines.length}).`
      );
    }

    const flagsUsed: string[] = [];
    collectFlagsFromCondition(node.condition, flagsUsed);
    for (const eff of node.effects ?? []) {
      if (eff.type === 'setFlag') flagsUsed.push(eff.flag);
    }

    for (const flag of flagsUsed) {
      if (!ALL_STORY_FLAGS.has(flag)) {
        errors.push(`Node "${node.id}" memakai flag tak terdaftar "${flag}".`);
      }
    }

    if (node.next && !dialogueMap[node.next]) {
      errors.push(
        `Node "${node.id}" menunjuk next "${node.next}" yang tidak ada.`
      );
    }

    if (node.choices) {
      if (node.choices.length > 3) {
        errors.push(
          `Node "${node.id}" memiliki ${node.choices.length} pilihan (maks 3).`
        );
      }
      for (const ch of node.choices) {
        const chFlags: string[] = [];
        collectFlagsFromCondition(ch.condition, chFlags);
        for (const eff of ch.effects) {
          if (eff.type === 'setFlag') chFlags.push(eff.flag);
        }
        for (const flag of chFlags) {
          if (!ALL_STORY_FLAGS.has(flag)) {
            errors.push(
              `Choice "${ch.id}" di node "${node.id}" memakai flag tak terdaftar "${flag}".`
            );
          }
        }
        if (ch.next && !dialogueMap[ch.next]) {
          errors.push(
            `Choice "${ch.id}" di node "${node.id}" menunjuk next "${ch.next}" yang tidak ada.`
          );
        }
        if (ch.effects.length === 0 && !ch.next) {
          errors.push(
            `Choice "${ch.id}" di node "${node.id}" buntu (tanpa effects maupun next).`
          );
        }
      }
    }
  }

  return errors;
}
