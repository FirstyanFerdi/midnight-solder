import { INTERVIEW_BALANCE } from '../data/balance';
import { getCustomerProfile } from '../data/customers';
import { DEVICES } from '../data/devices';
import {
  DEVICE_INTERVIEW_ENTRIES,
  GUESS_CATEGORIES,
  INTERVIEW_QUESTIONS,
  MAIN_CAST_INTERVIEW_HOOKS,
  TRAIT_INTERVIEW_VOICES,
} from '../data/interviews';
import {
  ComponentKey,
  DiagnosticGuessCategory,
  InterviewAnswerEntry,
  InterviewQuestionId,
  MiniGameType,
  RepairModule,
} from '../types/game';
import { createSeededRng } from '../utils/rng';

export function mapModuleTypeToGuessCategory(type: MiniGameType): DiagnosticGuessCategory {
  switch (type) {
    case 'SOLDERING':
    case 'REFLOW':
      return 'SOLDER_JOINT';
    case 'COMPONENT_SWAP':
    case 'COLOR_CODE':
      return 'COMPONENT_FAIL';
    case 'CIRCUIT_ROUTE':
    case 'FLOW_TILES':
    case 'PROBE_HUNT':
      return 'TRACE_DAMAGE';
    case 'OSCILLOSCOPE':
    case 'TUNER_DIAL':
    case 'DISCHARGE':
      return 'SIGNAL_DRIFT';
    case 'BELT_PULLEY':
    case 'GEAR_MESH':
    case 'COIL_WINDING':
      return 'MECHANICAL_WEAR';
    case 'TUBE_WARMUP':
    case 'LENS_WIPE':
    case 'TWEEZER_SALVAGE':
    case 'RUST_SCRUB':
    case 'BREW':
      return 'THERMAL_OPTIC';
    case 'SCAVENGE':
      return 'COMPONENT_FAIL';
  }
}

export function buildInterviewQuestionPool(params: {
  deviceId: string;
  customerId: string;
  day: number;
  seed: number;
  queueId: string;
}): InterviewAnswerEntry[] {
  const entries = DEVICE_INTERVIEW_ENTRIES[params.deviceId] ?? DEVICE_INTERVIEW_ENTRIES.senter_jadul;
  const profile = getCustomerProfile(params.customerId);
  const voice = TRAIT_INTERVIEW_VOICES[profile.trait ?? 'DEFAULT'];
  const mainHook = MAIN_CAST_INTERVIEW_HOOKS[params.customerId];

  const queueHash = params.queueId.split('').reduce((a, ch) => a + ch.charCodeAt(0), 0);
  const rng = createSeededRng(params.seed + params.day * 211 + queueHash * 17);

  return INTERVIEW_QUESTIONS.map((qSpec) => {
    const template = entries.find((e) => e.questionId === qSpec.id) ?? entries[0];
    const variantIdx = Math.floor(rng() * template.variants.length);
    const rawLine = template.variants[variantIdx] ?? template.variants[0];

    let answerText = `${voice.prefix}${rawLine}`;
    if (template.isDecoy && voice.decoySuffix) {
      answerText = `${answerText}${voice.decoySuffix}`;
    }

    let storyDetail: string | undefined;
    let flagUnlock = undefined;
    if (mainHook && mainHook.triggerQuestion === qSpec.id) {
      storyDetail = mainHook.extraNote;
      flagUnlock = mainHook.flagUnlock;
    }

    return {
      questionId: qSpec.id,
      label: qSpec.shortLabel,
      answerText: answerText.trim(),
      isDecoy: template.isDecoy,
      hintedModuleType: template.hintedModuleType,
      hintedPart: template.hintedPart,
      hintText: template.hintText,
      storyDetail,
      flagUnlock,
    };
  });
}

export function resolveInterviewQuestionAnswer(
  pool: readonly InterviewAnswerEntry[],
  questionId: InterviewQuestionId,
  alreadyAsked: readonly InterviewQuestionId[],
  maxQuestions = INTERVIEW_BALANCE.maxQuestionsPerOrder
): {
  ok: boolean;
  entry?: InterviewAnswerEntry;
  reason?: string;
} {
  if (alreadyAsked.includes(questionId)) {
    return { ok: false, reason: 'Pertanyaan tersebut sudah ditanyakan ke pelanggan ini.' };
  }
  if (alreadyAsked.length >= maxQuestions) {
    return {
      ok: false,
      reason: `Batas maksimal ${maxQuestions} pertanyaan per wawancara sudah tercapai.`,
    };
  }
  const entry = pool.find((p) => p.questionId === questionId);
  if (!entry) {
    return { ok: false, reason: 'Pertanyaan tidak ditemukan untuk perangkat ini.' };
  }
  return { ok: true, entry };
}

export function getValidGuessCategoriesForDevice(
  deviceId: string,
  orderModules?: readonly RepairModule[]
): DiagnosticGuessCategory[] {
  const dev = DEVICES[deviceId];
  const types: MiniGameType[] =
    orderModules && orderModules.length > 0
      ? orderModules.map((m) => m.type)
      : dev
        ? dev.modules.map((m) => m.type)
        : ['SOLDERING'];

  return Array.from(new Set(types.map(mapModuleTypeToGuessCategory)));
}

export interface DiagnosticGuessEvaluation {
  correct: boolean;
  guess: DiagnosticGuessCategory;
  validCategories: DiagnosticGuessCategory[];
  xpBonus: number;
  flowBonus: number;
  freePart: ComponentKey | null;
  reactionText: string;
}

const WRONG_GUESS_COMMENTS: readonly string[] = [
  '"Hm... kayaknya bukan itu deh, Mas, tapi saya percaya insting teknisi aja."',
  '"Wah, kalau bagian itu masih sehat perasaan... tapi cek dulu aja nanti di dalam!"',
  '"Hehe, tebakan yang berani! Nanti tinggal lihat pas bautnya dibuka."',
];

export function evaluateDiagnosticGuess(params: {
  deviceId: string;
  guess: DiagnosticGuessCategory;
  orderModules?: readonly RepairModule[];
  seed?: number;
  day?: number;
}): DiagnosticGuessEvaluation {
  const validCategories = getValidGuessCategoriesForDevice(
    params.deviceId,
    params.orderModules
  );
  const correct = validCategories.includes(params.guess);

  if (!correct) {
    const rng = createSeededRng((params.seed ?? 77) + (params.day ?? 1) * 43 + params.guess.length);
    const comment = WRONG_GUESS_COMMENTS[Math.floor(rng() * WRONG_GUESS_COMMENTS.length)];
    return {
      correct: false,
      guess: params.guess,
      validCategories,
      xpBonus: 0,
      flowBonus: 0,
      freePart: null,
      reactionText: `${comment} (Tanpa penalti!)`,
    };
  }

  const dev = DEVICES[params.deviceId];
  const guessMeta = GUESS_CATEGORIES.find((g) => g.id === params.guess);
  // Pilih komponen dari blueprint perangkat yang cocok dengan dugaan, atau preferredPart kategori
  const matchingBlueprintMod = dev?.modules.find(
    (m) => mapModuleTypeToGuessCategory(m.type) === params.guess && m.requiredPart
  );
  const freePart: ComponentKey =
    matchingBlueprintMod?.requiredPart ??
    (dev?.estimatedParts[0] ?? guessMeta?.preferredPart ?? 'solderTin');

  return {
    correct: true,
    guess: params.guess,
    validCategories,
    xpBonus: INTERVIEW_BALANCE.guessXpBonus,
    flowBonus: INTERVIEW_BALANCE.guessFlowBonus,
    freePart,
    reactionText: '"Wah, jeli juga! Langsung ketebak penyakitnya sebelum buka casing!"',
  };
}
