import { DialogueNode } from '../../types/game';
import { COMMISSION_DIALOGUES } from './commissions';
import { CRAFT_GIFT_DIALOGUES } from './craftGifts';
import { EPILOGUE_DIALOGUES } from './epilogues';
import { HENDRA_DIALOGUES } from './hendra';
import { INTERN_DIMAS_DIALOGUES } from './internDimas';
import { JAROT_DIALOGUES } from './jarot';
import { INTERVIEW_DETAIL_DIALOGUES } from './interviewDetails';
import { K_DIALOGUES } from './k';
import { MICRO_STORY_DIALOGUES } from './microStories';
import { MIRA_DIALOGUES } from './mira';
import { MOMENTS_AND_CROSSOVERS_DIALOGUES } from './momentsAndCrossovers';
import { RAKA_DIALOGUES } from './raka';
import { SARI_DIALOGUES } from './sari';
import { SEASON_DIALOGUES } from './seasons';
import { TAPE_GIFT_DIALOGUES } from './tapeGifts';
import { TEGUH_DIALOGUES } from './teguh';
import { LARAS_DIALOGUES } from './laras';

export const STORY_DIALOGUES: Record<string, DialogueNode> = {
  ...SARI_DIALOGUES,
  ...HENDRA_DIALOGUES,
  ...MIRA_DIALOGUES,
  ...RAKA_DIALOGUES,
  ...K_DIALOGUES,
  ...EPILOGUE_DIALOGUES,
  ...MICRO_STORY_DIALOGUES,
  ...INTERVIEW_DETAIL_DIALOGUES,
  ...CRAFT_GIFT_DIALOGUES,
  ...COMMISSION_DIALOGUES,
  ...INTERN_DIMAS_DIALOGUES,
  ...JAROT_DIALOGUES,
  ...SEASON_DIALOGUES,
  ...TAPE_GIFT_DIALOGUES,
  ...MOMENTS_AND_CROSSOVERS_DIALOGUES,
  ...TEGUH_DIALOGUES,
  ...LARAS_DIALOGUES,
};
