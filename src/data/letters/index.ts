import { POSTCARD_TEMPLATES_BY_ID } from '../../art/sprites/postcardSprites';
import { decodeMixtapeCode } from '../../engine/MixtapeEngine';
import { MailLetterDefinition } from '../../types/game';
import { BLUEPRINTS_BY_ID } from '../blueprints';
import { MEMORY_FRAGMENTS } from '../memories';
import { STORY_FLAGS, isRegisteredStoryFlag } from '../storyFlags';
import { CASE_THANK_YOU_LETTERS } from './caseLetters';
import { GENERIC_AND_SEASONAL_LETTERS } from './genericAndSeasonal';
import { JAROT_LETTERS } from './jarotLetters';
import { MAIN_CAST_LETTERS } from './mainCast';
import {
  PHASE13_EXAM_LETTERS,
  PHASE13_NIGHT_GUEST_LETTERS,
} from './phase13Letters';

const MEMORY_ID_SET = new Set(MEMORY_FRAGMENTS.map((m) => m.id));

export const LETTERS_CATALOG: MailLetterDefinition[] = [
  ...MAIN_CAST_LETTERS,
  ...GENERIC_AND_SEASONAL_LETTERS,
  ...CASE_THANK_YOU_LETTERS,
  ...JAROT_LETTERS,
  ...PHASE13_EXAM_LETTERS,
  ...PHASE13_NIGHT_GUEST_LETTERS,
];

export const LETTERS_BY_ID: Record<string, MailLetterDefinition> = Object.fromEntries(
  LETTERS_CATALOG.map((l) => [l.id, l])
);

const LATE_SPOILER_FLAGS = new Set<string>([
  STORY_FLAGS.SARI_ALLIANCE,
  STORY_FLAGS.HENDRA_LEGAL,
  STORY_FLAGS.HENDRA_OLD_FREQ,
  STORY_FLAGS.RAKA_TRUSTED,
  STORY_FLAGS.K_TRUSTED_HIGH,
  STORY_FLAGS.K_COPIED_DATA,
  STORY_FLAGS.SEASON_PASAR_MALAM_DONE,
  STORY_FLAGS.SEASON_MATI_LAMPU_DONE,
  STORY_FLAGS.SEASON_HUJAN_ABADI_DONE,
]);

export function validateLettersRegistry(): string[] {
  const errors: string[] = [];
  if (LETTERS_CATALOG.length < 100) {
    errors.push(`Total surat minimal 100, saat ini ${LETTERS_CATALOG.length}`);
  }

  const mainIds = ['char_sari', 'char_hendra', 'char_mira', 'char_raka', 'char_k'];
  for (const cid of mainIds) {
    const count = LETTERS_CATALOG.filter((l) => l.senderId === cid).length;
    if (count < 10) {
      errors.push(`Tokoh ${cid} baru punya ${count} surat (minimal 10)`);
    }
  }

  const seen = new Set<string>();
  for (const letter of LETTERS_CATALOG) {
    if (seen.has(letter.id)) {
      errors.push(`ID surat duplikat: ${letter.id}`);
    }
    seen.add(letter.id);

    if (!POSTCARD_TEMPLATES_BY_ID[letter.postcardTemplateId]) {
      errors.push(
        `Template kartu pos tidak ditemukan: ${letter.postcardTemplateId} pada ${letter.id}`
      );
    }

    for (const flag of [...(letter.requiredFlags ?? []), ...(letter.excludedFlags ?? [])]) {
      if (!isRegisteredStoryFlag(flag)) {
        errors.push(`Flag surat tidak terdaftar (${flag}) di ${letter.id}`);
      }
      if (
        LATE_SPOILER_FLAGS.has(flag) &&
        (letter.minDay ?? 0) < 6 &&
        (letter.minArcStage ?? 0) < 1
      ) {
        errors.push(`Risiko spoiler di surat ${letter.id} dengan flag ${flag}`);
      }
    }

    if (letter.attachment) {
      const att = letter.attachment;
      if (att.kind === 'NPC_TAPE') {
        if (!att.shareCode || !decodeMixtapeCode(att.shareCode).ok) {
          errors.push(`Kode MSTAPE/KKTAPE tidak valid di lampiran surat ${letter.id}`);
        }
      } else if (att.kind === 'MEMORY' && (!att.id || !MEMORY_ID_SET.has(att.id))) {
        errors.push(`MemoryFragment tidak valid di surat ${letter.id}: ${att.id}`);
      } else if (att.kind === 'BLUEPRINT' && (!att.id || !BLUEPRINTS_BY_ID[att.id])) {
        errors.push(`Blueprint tidak valid di surat ${letter.id}: ${att.id}`);
      }
    }

    if (letter.replyOptions) {
      for (const rep of letter.replyOptions) {
        if (rep.flagToSet && !isRegisteredStoryFlag(rep.flagToSet)) {
          errors.push(`Flag balasan tidak terdaftar (${rep.flagToSet}) di ${letter.id}`);
        }
      }
    }
  }

  return errors;
}
