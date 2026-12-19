import { StoryFlag } from '../data/storyFlags';

export type GamePhase =
  | 'TITLE'
  | 'DAY_PHASE'
  | 'MORNING_PREP'
  | 'NIGHT_SHIFT'
  | 'DAILY_LEDGER'
  | 'ENDING';
export type ViewMode = 'COUNTER' | 'WORKBENCH';
export type WeatherType = 'DRIZZLE' | 'HEAVY_RAIN' | 'THUNDERSTORM';
export type MiniGameType =
  | 'SOLDERING'
  | 'COMPONENT_SWAP'
  | 'CIRCUIT_ROUTE'
  | 'OSCILLOSCOPE'
  | 'PROBE_HUNT'
  | 'COLOR_CODE'
  | 'FLOW_TILES'
  | 'BELT_PULLEY'
  | 'GEAR_MESH'
  | 'TUBE_WARMUP'
  | 'DISCHARGE'
  | 'TUNER_DIAL'
  | 'REFLOW'
  | 'TWEEZER_SALVAGE'
  | 'LENS_WIPE'
  | 'RUST_SCRUB'
  | 'COIL_WINDING'
  | 'BREW'
  | 'SCAVENGE';

export type ModuleMutatorId =
  | 'REMANG'
  | 'MEJA_GOYANG'
  | 'TANGAN_LICIN'
  | 'KABEL_KUSUT'
  | 'BURU_BURU'
  | 'KOPI_TUMPAH';

export interface ModuleSpec {
  type: MiniGameType;
  variant?: string;
  difficulty: 1 | 2 | 3;
  seed: number;
  mutator?: ModuleMutatorId;
  nightGuestMutator?: NightGuestMutatorId;
  partsRequired?: ComponentKey[];
  tuning?: Record<string, number | boolean | string>;
}

export interface MiniGameResult {
  accuracy: number; // 0..100
  durationMs: number;
  attempts: number;
  mistakes: number;
  usedAssist: boolean;
  skipped: boolean;
  flawless: boolean;
}
export type EndingId = 'A_LIGHTS_ON' | 'B_PROFESSIONAL' | 'C_MOVE_ALLEY';
export type Tier = 1 | 2 | 3;
export type QualityTier = 'MASTERWORK' | 'FUNCTIONAL' | 'SHODDY' | 'BOTCHED';
export type GraphicsQuality = 'LOW' | 'MEDIUM' | 'HIGH';
export type ColorBlindMode = 'NORMAL' | 'PROTAN_DEUTAN' | 'TRITAN' | 'HIGH_CONTRAST';
export type FontMode = 'PIXEL' | 'SIMPLE';
export type DifficultyPreset = 'SANTAI' | 'NORMAL' | 'TEKNISI_SEJATI';
export type MusicTrackId =
  | 'hujan_pertama'
  | 'kopi_tubruk'
  | 'neon_basah'
  | 'jam_3_pagi'
  | 'jam_2_pagi'
  | 'fest_pasar_malam'
  | 'fest_syukuran'
  | 'fest_pesta_rakyat'
  | 'fest_bazar_amal'
  | 'fest_panen_hujan'
  | 'fest_tutup_tahun';
export type PerkBranch = 'TANGAN' | 'MATA' | 'HATI';
export type PerkId =
  | 'tangan_dingin'
  | 'obeng_sakti'
  | 'hemat_timah'
  | 'kuas_lembut'
  | 'telinga_multimeter'
  | 'mata_elang'
  | 'gelombang_jinak'
  | 'pembaca_gejala'
  | 'obrolan_hangat'
  | 'seduhan_cermat'
  | 'tawar_menawar'
  | 'kenangan_tajam';
export type PerkRanks = Partial<Record<PerkId, number>>;
export type DecorSlot =
  | 'WALL_SHELF'
  | 'SIDE_TABLE'
  | 'WINDOW'
  | 'FLOOR'
  | 'CEILING'
  | 'COUNTER';
export type DecorSlotsState = Partial<Record<DecorSlot, string | null>>;
export type CustomerTrait =
  | 'REWEL'
  | 'DERMAWAN'
  | 'PEMALU'
  | 'TUKANG_CERITA'
  | 'TELITI'
  | 'SANTAI'
  | 'TERBURU'
  | 'NOSTALGIA'
  | 'HEMAT'
  | 'LOYAL';
export type ChallengeType =
  | 'NO_OVERHEAT'
  | 'CLEAN_100'
  | 'FAST_90S'
  | 'SCRAP_ONLY'
  | 'MIN_ACC_85'
  | 'NO_MULTIMETER'
  | 'TIN_SAVER_3'
  | 'OPTIMAL_ROUTING'
  | 'ZERO_WRONG_SWAP'
  | 'QUICK_OSCILLOSCOPE'
  | 'SINGLE_PASS_BRUSH'
  | 'PERFECT_POWER_TEST'
  | 'FLAWLESS_STREAK'
  | 'ZERO_ASSIST'
  | 'PROBE_MASTER';
export type CatState =
  | 'SLEEP'
  | 'IDLE_SIT'
  | 'STRETCH'
  | 'GROOM'
  | 'WATCH_RAIN'
  | 'STARTLED'
  | 'PURR'
  | 'WALK';

export type StoryCharacterId =
  | 'char_sari'
  | 'char_hendra'
  | 'char_mira'
  | 'char_raka'
  | 'char_k';

export type UpgradeId =
  | 'solder_digital'
  | 'obeng_elektrik'
  | 'kaca_pembesar'
  | 'blower_kompresor'
  | 'kucing_baut'
  | 'pemutar_lofi'
  | 'lampu_amber'
  | 'mesin_kopi';

export type WorkbenchTool =
  | 'SCREWDRIVER'
  | 'BRUSH'
  | 'MULTIMETER'
  | 'SOLDER'
  | 'DESOLDER_PUMP'
  | 'CABLE';

export type NightSubState =
  | 'COUNTER_IDLE'
  | 'CUSTOMER_ENTERING'
  | 'INSPECTION'
  | 'DECISION'
  | 'WORKBENCH'
  | 'HANDOVER'
  | 'STORY_SCENE';

export interface ComponentStock {
  solderTin: number;
  resistor: number;
  capacitor: number;
  copperWire: number;
  icChip: number;
  batteryBelt: number;
  scrapPart: number;
}

export type ComponentKey = keyof ComponentStock;

export interface RepairModule {
  id: string;
  label: string;
  type: MiniGameType;
  variant?: string;
  mutator?: ModuleMutatorId;
  nightGuestMutator?: NightGuestMutatorId;
  moduleSeed?: number;
  position: { x: number; y: number }; // % pada PCB
  requiredPart?: ComponentKey;
  difficulty: 1 | 2 | 3;
  isDiagnosed: boolean;
  isCompleted: boolean;
  accuracyScore: number; // 0-100
  partQuality?: number; // 0-100
  usedPartKey?: ComponentKey | 'rarePart';
  resultSummary?: MiniGameResult;
}

export interface OrderChallenge {
  id: ChallengeType;
  label: string;
  description: string;
  rewardBonusRate: number;
  xpBonus: number;
  memoryChanceBonus: number;
  status: 'ACTIVE' | 'COMPLETED' | 'FAILED';
}

export interface MemoryFragment {
  id: string;
  deviceId: string;
  orderIndex: 1 | 2 | 3;
  title: string;
  text: string;
  unlockHint: string;
  authorLabel: string;
  triggerType: 'NON_BOTCHED' | 'MASTERWORK' | 'SECRET';
}

export interface NightCardModifiers {
  tipMultiplierDelta?: number;
  patienceMultiplierDelta?: number;
  junkExtraItems?: number;
  initialDustDelta?: number;
  customerCountDelta?: number;
  focusDecayMultiplier?: number;
  servicePayMultiplierDelta?: number;
  xpMultiplierDelta?: number;
}

export interface NightCardDefinition {
  id: string;
  name: string;
  upsideText: string;
  downsideText: string;
  modifiers: NightCardModifiers;
}

export type DailyShiftMode = 'DAILY' | 'WEEKLY';

export interface DailyShiftHistoryEntry {
  dateKey: string;
  mode?: DailyShiftMode;
  seed: number;
  score: number;
  finalMoney: number;
  avgQuality: number;
  challengesCompleted: number;
  code: string;
}

export interface PlayerStats {
  totalRepairs: number;
  masterworkCount: number;
  functionalCount: number;
  shoddyCount: number;
  botchedCount: number;
  maxFlowStreak: number;
  currentMasterworkStreak: number;
  bestMasterworkStreak: number;
  totalTips: number;
  totalRevenue: number;
  playTimeSeconds: number;
  junkDisassembledCount: number;
  catPetsTotal: number;
  polarityMistakesTonight: number;
  totalChallengesCompleted: number;
  closeTimeChallengeCount: number;
  totalRespecs: number;
  memoriesUnlockedCount: number;
}

export interface NightTelemetryEntry {
  day: number;
  mode: 'STORY' | 'ENDLESS' | 'DAILY_SHIFT';
  revenue: number;
  repairsByTier: Record<QualityTier, number>;
  avgModuleDurationSec: number;
  avgFocus: number;
  failReasons: string[];
  selectedCardId: string | null;
}

export interface RepairOrder {
  orderId: string;
  customerId: string;
  customerName: string;
  deviceId: string;
  deviceName: string;
  tier: Tier;
  basePay: number;
  dueDay: number;
  screwsTotal: number;
  screwsRemoved: number;
  dustLevel: number; // 100 = sangat kotor
  overheatCount: number; // penalti = min(40, 12 * count)
  modules: RepairModule[];
  status: 'PENDING' | 'IN_PROGRESS' | 'READY' | 'DELIVERED' | 'REFUSED';
  symptomText: string;
  estimatedParts: ComponentKey[];
  partsUsed: ComponentKey[];
  isDiscounted: boolean;
  discountRate?: number; // opsional untuk diskon cerita (mis. Mira 30%)
  isCarryOver: boolean;
  isWarrantyReturn?: boolean;
  isStormPayBonus?: boolean;
  storyEventId?: string;
  powerTested: boolean;
  finalQuality?: number;
  wasAutoCompleted?: boolean;
  resultTier?: QualityTier;
  challenge?: OrderChallenge;
  mutator?: ModuleMutatorId;
  startedAtRealMs?: number;
  usedMultimeter?: boolean;
  tinUsedCount?: number;
  wrongSwapCount?: number;
  interviewCompleted?: boolean;
  interviewGuess?: DiagnosticGuessCategory;
  interviewGuessCorrect?: boolean;
  interviewRevealedHints?: {
    moduleTypes: MiniGameType[];
    parts: ComponentKey[];
  };
  mysteryCaseId?: string;
  mysteryCaseEfficient?: boolean;
  nightGuestId?: string;
  nightGuestMutator?: NightGuestMutatorId;
}

// === FASE 7 (v1.2): Wawancara Gejala, Pasar Loak, Rakitan, Event, Gang, Radio, Magang, Musim, Kosmetik ===

export type InterviewQuestionId =
  | 'WHEN_BROKEN'
  | 'DROP_OR_WATER'
  | 'SOUND_CLUE'
  | 'BURNT_SMELL'
  | 'LAST_USER'
  | 'REPAIR_HISTORY';

export type DiagnosticGuessCategory =
  | 'SOLDER_JOINT'
  | 'COMPONENT_FAIL'
  | 'TRACE_DAMAGE'
  | 'SIGNAL_DRIFT'
  | 'MECHANICAL_WEAR'
  | 'THERMAL_OPTIC';

export interface InterviewAnswerEntry {
  questionId: InterviewQuestionId;
  label: string;
  answerText: string;
  isDecoy: boolean;
  hintedModuleType?: MiniGameType;
  hintedPart?: ComponentKey;
  hintText: string;
  storyDetail?: string;
  flagUnlock?: StoryFlag;
}

export interface InterviewRecordEntry {
  day: number;
  queueId: string;
  customerId: string;
  deviceId: string;
  questionsAsked: InterviewQuestionId[];
  guess?: DiagnosticGuessCategory;
  guessCorrect?: boolean;
}

export interface GuessStats {
  totalGuesses: number;
  correctGuesses: number;
  interviewsCompleted: number;
  quickInspectionsUsed: number;
}

export type FleaStallId =
  | 'RONGSOKAN'
  | 'KOMPONEN_BEKAS'
  | 'KASET_PIRINGAN'
  | 'MISTERIUS';

export type FleaVendorMood =
  | 'CALM'
  | 'PLEASED'
  | 'SUSPICIOUS'
  | 'ANNOYED'
  | 'CLOSED';

export interface FleaMarketListing {
  listingId: string;
  vendorId: string;
  stallId: FleaStallId;
  kind: 'JUNK' | 'PART_PACK' | 'CASSETTE' | 'MYSTERY_BOX' | 'BLUEPRINT';
  name: string;
  description: string;
  basePrice: number;
  currentOfferPrice?: number;
  negotiatedDiscountRate?: number;
  bargainLocked?: boolean;
  sold: boolean;
  payload: {
    junkItem?: JunkItem;
    partKey?: ComponentKey;
    partCount?: number;
    trackId?: MusicTrackId;
    blueprintId?: string;
    tier?: Tier;
  };
}

export interface VendorMission {
  missionId: string;
  vendorId: string;
  requestedPart: ComponentKey;
  requestedCount: number;
  rewardKind: 'CASSETTE' | 'BLUEPRINT' | 'RARE_PART' | 'COSMETIC';
  rewardId: string;
  rewardLabel: string;
  description: string;
  status: 'ACTIVE' | 'COMPLETED';
  startedDay: number;
}

export interface FleaMarketState {
  lastRolledDay: number;
  activeVendorIds: string[];
  listings: FleaMarketListing[];
  mysteryBoxesOpenedToday: number;
  rumorsReadToday: string[];
  vendorsMetIds: string[];
}

export type CraftQualityTier = 'BIASA' | 'BAGUS' | 'ISTIMEWA';

export type CraftModId = 'LED_WARNA' | 'STIKER_KUSTOM' | 'BIP_KUSTOM';

export interface CraftedItem {
  uid: string;
  blueprintId: string;
  name: string;
  qualityScore: number;
  qualityTier: CraftQualityTier;
  sellPrice: number;
  createdDay: number;
  mod?: CraftModId;
  equippedAsTool?: boolean;
}

export interface DisplayShelfEntry {
  slotIdx: number;
  craftedUid: string;
}

export interface GiftHistoryEntry {
  day: number;
  customerId: string;
  blueprintId: string;
  loved: boolean;
}

export type GangSpotId =
  | 'kedai_sari'
  | 'pos_ronda'
  | 'warung_rokok'
  | 'kios_fotokopi'
  | 'bengkel_motor'
  | 'rumah_hendra'
  | 'kos_mira'
  | 'menara_raka'
  | 'bengkel_jarot';

export type RadioStationId = 'GANG_FM' | 'STASIUN_HENDRA' | 'FREKUENSI_K';

export interface RadioState {
  active: boolean;
  stationId: RadioStationId;
  volume: number;
  lastSegmentId: string | null;
  segmentsHeardCount: number;
}

export type InternTaskId = 'CLEAN_DUST' | 'SORT_JUNK' | 'TIDY_DRAWER';

export interface InternState {
  recruited: boolean;
  dismissed: boolean;
  name: string;
  rank: 1 | 2 | 3;
  xp: number;
  arcStage: 0 | 1 | 2 | 3;
  activeTask: InternTaskId | null;
  lastPaidDay: number;
  lastReportText: string | null;
  tasksCompleted: number;
}

export type SeasonId = 'PASAR_MALAM' | 'MATI_LAMPU' | 'HUJAN_ABADI';

export interface SeasonsProgress {
  activeSeasonId: SeasonId | null;
  seasonDay: number;
  completedSeasons: SeasonId[];
  seasonCustomerStages: Record<string, number>;
}

export type CosmeticCategory = 'HAIR' | 'JACKET' | 'HAT' | 'ACCESSORY';

export interface EquippedCosmetics {
  hair: string;
  jacket: string;
  hat: string;
  accessory: string;
  hairColor: string;
  jacketColor: string;
  hatColor: string;
}

export interface FeatureTelemetryCounters {
  interviewsStarted: number;
  guessesCorrect: number;
  bargainsAttempted: number;
  bargainsWon: number;
  mysteryBoxesOpened: number;
  craftedCount: number;
  craftSoldCount: number;
  giftsGivenCount: number;
  nightEventsResolved: number;
  internTasksRun: number;
  radioSegmentsPlayed: number;
  // Fase 8 (Pesanan Khusus, Mixtape Maker & Kotak Surat)
  commissionsCompleted: number;
  commissionFiveStars: number;
  commissionRevisionsUsed: number;
  tapesCreated: number;
  tapeMinutesPlayed: number;
  tapeGiftsGiven: number;
  lettersReceived: number;
  lettersOpened: number;
  lettersReplied: number;
  // Fase 9 (Restorasi Pusaka, Malam Lain & Hantu Rekor)
  heirloomStagesDone: number;
  heirloomsCompleted: number;
  scenariosPlayed: number;
  ghostRacesWon: number;
  closingRitualsWatched: number;
  // Fase 10 (Suasana Toko, Target, Teknik, Gas Terus & Selesaikan Otomatis)
  ambienceTierHits?: number;
  targetsCompleted?: number;
  gasTerusAttempts?: number;
  gasTerusSuccess?: number;
  autoCompleteUsed?: number;
  // Fase 11 (Shift Mingguan & Rahasia Gang)
  weeklyShiftsCompleted?: number;
  easterEggsDiscovered?: number;
  // Fase 12 (Kasus Misteri, Rivalitas, Pameran & Mode Foto, Paket Pemanis)
  casesSolvedCount?: number;
  caseWrongGuessesCount?: number;
  rivalMatchesPlayed?: number;
  rivalMatchesWon?: number;
  exhibitionsHeld?: number;
  photosTaken?: number;
  photosExported?: number;
  skyEventsObserved?: number;
  brewsCompleted?: number;
  // Fase 13 (Siang Hari, Tata Ruang, Ujian & Jam Hantu)
  dayActivitiesByType?: Partial<Record<DayActivityType, number>>;
  daySlotsTotalUsed?: number;
  layoutEditsCount?: number;
  layoutSynergiesPeak?: number;
  examAttemptsTotal?: number;
  examPassesTotal?: number;
  nightGuestsServed?: number;
}

// ============================================================
// Fase 8: Pesanan Khusus (Commission)
// ============================================================
export type ProductAttributeKey = 'DAYA' | 'TAHAN' | 'JELAS' | 'MUDAH' | 'GAYA';

export type ProductAttributes = Record<ProductAttributeKey, number>;

export type CommissionStatus =
  | 'BRIEFED'
  | 'DESIGNING'
  | 'READY'
  | 'DELIVERED'
  | 'FAILED_SOFT';

export interface CommissionRequirement {
  attr: ProductAttributeKey;
  min: number;
  weight?: number;
}

export interface CommissionClarification {
  question: string;
  answer: string;
  revealedAttr: ProductAttributeKey;
  minThreshold: number;
}

export interface CommissionBriefSpec {
  id: string;
  title: string;
  customerId: string;
  customerName: string;
  isMainCast: boolean;
  requiredArcStage: number;
  unlockDay: number;
  briefText: string;
  flavorNote: string;
  tier: Tier;
  deadlineDays: number;
  basePay: number;
  negotiableBonus: number;
  requiredAttrs: CommissionRequirement[];
  bonusDesires: CommissionRequirement[];
  clarifications: CommissionClarification[];
  deviceFlavor: string;
  completionFlag?: StoryFlag;
  completionNodeId?: string;
}

export type CommissionPartGrade = 'ORIGINAL' | 'SCRAP' | 'RARE';

export interface CommissionDesignDraft {
  casingId: string;
  coreComponent: ComponentKey;
  selectedModules: MiniGameType[];
  selectedAddons: string[];
  qualityTierUsed: CommissionPartGrade;
}

export interface CommissionOrder {
  id: string;
  briefId: string;
  customerId: string;
  customerName: string;
  createdDay: number;
  dueDay: number;
  agreedPay: number;
  clarificationCount: number;
  revealedAttrs: ProductAttributeKey[];
  status: CommissionStatus;
  design: CommissionDesignDraft | null;
  moduleAccuracies: Record<string, number>;
  stepIndex: number;
  stars: number;
  revisionUsed: boolean;
  lastFeedbackText?: string;
}

export interface CommissionRecordEntry {
  id: string;
  briefId: string;
  title: string;
  customerId: string;
  customerName: string;
  dayCompleted: number;
  stars: number;
  totalEarned: number;
  revisionUsed: boolean;
}

// ============================================================
// Fase 8: Mixtape Maker (MSTAPE- / KKTAPE- lama)
// ============================================================
export type MixtapeMood = 'HANGAT' | 'SENDU' | 'CERIA' | 'MISTERIUS';

export type MixtapeInstrument = 'RHODES' | 'PLUCK' | 'PAD';

export type MixtapeBassPattern =
  | 'WARM_ROOT'
  | 'WALKING'
  | 'OCTAVE_PULSE'
  | 'SUB_HOLD';

export type MixtapeDrumPattern =
  | 'RAIN_BRUSH'
  | 'DUSTY_BOOM'
  | 'VINYL_SHUFFLE'
  | 'MIDNIGHT_TRIP'
  | 'MINIMAL_TICK'
  | 'BENGKEL_PULSE'
  | 'QUIET_HEART'
  | 'PASAR_MALAM_SWING';

export type MixtapeStickerId =
  | 'NONE'
  | 'BAUT_PAW'
  | 'RAIN_DROP'
  | 'SOLDER_STAR'
  | 'KEDAI_CUP'
  | 'TOWER_SIGNAL'
  | 'CASSETTE_HEART';

export interface MixtapeParams {
  tempo: number; // 68..92 BPM
  swing: number; // 0..40 %
  mood: MixtapeMood;
  keyRoot: number; // 0..11 semitone from C
  progressionId: string;
  instrument: MixtapeInstrument;
  bassPattern: MixtapeBassPattern;
  drumPattern: MixtapeDrumPattern;
  melodyDensity: 0 | 1 | 2 | 3;
  chordDensity: 0 | 1 | 2 | 3;
  barCount: 4 | 8;
  rainLevel: 0 | 1 | 2 | 3;
  vinylCrackle: 0 | 1 | 2 | 3;
  tapeWobble: 0 | 1 | 2 | 3;
  reverbLevel: 0 | 1 | 2 | 3;
  hasMiraGuitarLayer?: boolean;
}

export interface CustomMixtape {
  id: string;
  title: string;
  shareCode: string;
  createdDay: number;
  authorName: string;
  isNpcTape?: boolean;
  labelColor: string;
  stickerId: MixtapeStickerId;
  params: MixtapeParams;
}

export interface TapeTasteProfile {
  targetId: string;
  preferredMoods: MixtapeMood[];
  preferredTempoRange: [number, number];
  preferredInstruments: MixtapeInstrument[];
  minRainLevel?: 0 | 1 | 2 | 3;
  maxRainLevel?: 0 | 1 | 2 | 3;
  preferredWobbleRange?: [number, number];
  hintText: string;
}

export interface TapeGiftRecord {
  id: string;
  tapeId: string;
  tapeTitle: string;
  recipientId: string;
  recipientName: string;
  dayGiven: number;
  matchScore: number;
  affinityGain: number;
}

// ============================================================
// Fase 8: Kotak Surat & Kartu Pos
// ============================================================
export type LetterAttachmentKind =
  | 'COMPONENT'
  | 'BUFF'
  | 'MEMORY'
  | 'STICKER'
  | 'MONEY'
  | 'BLUEPRINT'
  | 'NPC_TAPE';

export interface LetterAttachment {
  kind: LetterAttachmentKind;
  id?: string;
  componentKey?: ComponentKey;
  amount?: number;
  shareCode?: string;
  tapeTitle?: string;
  label: string;
}

export type LetterReplyTone = 'WARM' | 'QUIRKY';

export interface LetterReplyOption {
  id: string;
  tone: LetterReplyTone;
  label: string;
  responseLine: string;
  affinityDelta: number;
  flagToSet?: StoryFlag;
}

export interface MailLetterDefinition {
  id: string;
  senderId: string;
  senderName: string;
  isMainCast: boolean;
  minArcStage?: number;
  maxArcStage?: number;
  minDay?: number;
  requiredFlags?: StoryFlag[];
  excludedFlags?: StoryFlag[];
  triggerTag: string;
  subject: string;
  body: string[];
  postcardTemplateId: string;
  postmarkCity: string;
  attachment?: LetterAttachment;
  replyOptions?: [LetterReplyOption, LetterReplyOption];
}

export interface MailboxItemState {
  id: string;
  letterId: string;
  receivedDay: number;
  opened: boolean;
  attachmentClaimed: boolean;
  selectedReplyId?: string;
  replyFollowUpText?: string;
}

export interface ScheduledLetterDelivery {
  letterId: string;
  deliverOnDay: number;
  contextLabel?: string;
}

export interface MailboxState {
  items: MailboxItemState[];
  unreadIds: string[];
  scheduledDeliveries: ScheduledLetterDelivery[];
  deliveredLetterIds: string[];
}

// ============================================================
// Fase 9: Restorasi Pusaka, Malam Lain, Hantu Rekor & Penutup Malam
// ============================================================
export type HeirloomStageType =
  | 'BONGKAR'
  | 'RUST_SCRUB'
  | 'COIL_WINDING'
  | 'GANTI_LANGKA'
  | 'SAMBUNG_JALUR'
  | 'PENALAAN'
  | 'POLES'
  | 'UJI_BERTAHAP';

export type HeirloomGrade = 'BIASA' | 'BAGUS' | 'ISTIMEWA';

export interface HeirloomStageSpec {
  id: string;
  label: string;
  moduleType: MiniGameType;
  stageKind: HeirloomStageType;
  materials: Partial<Record<ComponentKey, number>>;
  rareParts?: number;
  focusCostEvening: number;
  minutesNight: number;
  difficulty: 1 | 2 | 3;
}

export interface HeirloomStoryFragment {
  stageIndex: number;
  title: string;
  text: string;
}

export interface HeirloomSpec {
  id: string;
  name: string;
  eraYear: number;
  oldOwnerName: string;
  oldOwnerRole: string;
  introSummary: string;
  unlockSource: 'FLEA_MARKET' | 'STORY_HENDRA' | 'NIGHT_EVENT' | 'MAILBOX' | 'SEASON';
  minDay: number;
  stages: HeirloomStageSpec[];
  storyFragments: HeirloomStoryFragment[];
  completionReward: {
    memoryId?: string;
    decorId?: string;
    trackId?: MusicTrackId;
    gangSpot?: GangSpotId;
    skinId?: string;
  };
}

export type HeirloomRuntimeStatus = 'VAULT' | 'ACTIVE' | 'COMPLETED';

export interface HeirloomProgressState {
  heirloomId: string;
  status: HeirloomRuntimeStatus;
  currentStageIndex: number;
  stageScores: number[];
  retriedStagesTonight: number[];
  lusterScore: number;
  grade: HeirloomGrade | null;
  completedDay: number | null;
  curtainLifted: boolean;
}

export type ScenarioChapterId = 1 | 2 | 3 | 4;

export type ScenarioRule =
  | { type: 'StartMoney'; amount: number; description: string }
  | { type: 'FixedInventory'; stock: ComponentStock; description: string }
  | { type: 'ForbiddenTools'; tools: WorkbenchTool[]; description: string }
  | { type: 'ForbiddenUpgrades'; upgrades: UpgradeId[]; description: string }
  | { type: 'ForcedMutator'; mutator: ModuleMutatorId; description: string }
  | { type: 'ForcedWeather'; weather: WeatherType; description: string }
  | { type: 'ForcedModule'; moduleType: MiniGameType; description: string }
  | { type: 'BannedModule'; moduleType: MiniGameType; description: string }
  | { type: 'TimeScale'; multiplier: number; description: string }
  | { type: 'PatienceMultiplier'; multiplier: number; description: string }
  | { type: 'ScoreMultiplier'; multiplier: number; description: string }
  | {
      type: 'ScheduledEvent';
      everySeconds: number;
      kind: 'BLACKOUT' | 'RUSH';
      description: string;
    };

export interface ScenarioStarTargets {
  star1Desc: string;
  star2Desc: string;
  star3Desc: string;
  minOrdersCompleted: number;
  minAvgQuality?: number;
  minRevenue?: number;
  maxBotchedAllowed?: number;
  requireZeroAssist?: boolean;
  minPerfectCount?: number;
}

export interface ScenarioQueueEntry {
  customerId: string;
  deviceId: string;
  minute: number;
  sameNight?: boolean;
}

export interface ScenarioSpec {
  id: string;
  chapter: ScenarioChapterId;
  orderInChapter: number;
  title: string;
  intro: string;
  closingMessage: string;
  hintText: string;
  seed: number;
  rules: ScenarioRule[];
  queueScript: ScenarioQueueEntry[];
  startMoney: number;
  fixedInventory?: ComponentStock;
  starTargets: ScenarioStarTargets;
  rewardLabel: string;
  rewardSkinId?: string;
  rewardStickerId?: string;
  rewardBlueprintId?: string;
}

export interface ScenarioRecordEntry {
  scenarioId: string;
  stars: number;
  bestScore: number;
  bestDurationMs: number;
  attempts: number;
}

export type GhostSampleEvent = 'MOVE' | 'DOWN' | 'UP' | 'ROTATE' | 'DROP' | 'SNAP';

export interface GhostSample {
  dtMs: number;
  x: number;
  y: number;
  event: GhostSampleEvent;
}

export interface GhostReplayData {
  version: number;
  seed: number;
  moduleType: MiniGameType;
  variant: string;
  accuracy: number;
  durationMs: number;
  flawless: boolean;
  recordedAtDay: number;
  samples: GhostSample[];
}

export interface GhostRecordMeta {
  key: string;
  moduleType: MiniGameType;
  variant: string;
  seed: number;
  bestAccuracy: number;
  bestDurationMs: number;
  hasGhostBlob: boolean;
  updatedAt: number;
}

export interface PersonalModuleRecord {
  bestAccuracy: number;
  bestDurationMs: number;
  attempts: number;
  accuracyHistory: number[];
}

export interface GhostSettings {
  enabled: boolean;
  showTrail: boolean;
  mode: 'BEST' | 'LAST';
}

export type ClosingLineCategory =
  | 'RAIN'
  | 'THUNDER'
  | 'GOOD_NIGHT'
  | 'BUSY_WEEKEND'
  | 'HEIRLOOM'
  | 'CALM';

export interface ClosingLineSpec {
  id: string;
  category: ClosingLineCategory;
  text: string;
}

export interface BlackoutState {
  active: boolean;
  triggeredTonight: boolean;
  scheduledMinute: number | null;
  remainingSeconds: number;
  resolved: 'NONE' | 'RESTORED' | 'TIMEOUT';
}

export interface RunStats {
  totalRevenue: number;
  totalTips: number;
  masterworkCount: number;
  totalRepairs: number;
}

export interface JunkItem {
  id: string;
  name: string;
  description: string;
  price: number;
  tier: Tier;
}

export interface ShoddyReturnEntry {
  customerId: string;
  deviceId: string;
  returnDay: number;
}

export interface QueueCustomer {
  queueId: string;
  customerId: string;
  customerName: string;
  deviceId: string;
  patience: number; // detik tersisa
  maxPatience: number;
  arrivalMinute: number;
  greetingLine: string;
  isPickup: boolean;
  carryOverOrderId?: string;
  isWarrantyReturn?: boolean;
  isStoryCustomer?: boolean;
  requiresSameNight?: boolean;
  storyEventId?: string;
  introNodeId?: string;
  handoverNodePrefix?: string;
  commissionBriefId?: string;
}

export interface ScheduledArrival {
  minute: number;
  customerId: string;
  deviceId: string;
  spawned: boolean;
  isWarrantyReturn?: boolean;
  isStoryCustomer?: boolean;
  requiresSameNight?: boolean;
  storyEventId?: string;
  introNodeId?: string;
  handoverNodePrefix?: string;
  commissionBriefId?: string;
}

export interface CustomerState {
  id: string;
  name: string;
  isMainCast: boolean;
  arcStage: number; // 0..3
  affinity: number; // -10..20
  flags: Record<string, boolean>;
}

export interface Condition {
  all?: Condition[];
  any?: Condition[];
  not?: Condition;
  flag?: { key: StoryFlag; value: boolean };
  affinityGte?: { customerId: string; value: number };
  arcStageEq?: { customerId: string; value: number };
  dayGte?: number;
  lastResultTierEq?: QualityTier;
  moneyGte?: number;
}

export type Effect =
  | { type: 'setFlag'; flag: StoryFlag; value: boolean }
  | { type: 'addAffinity'; customerId: string; delta: number }
  | { type: 'advanceArc'; customerId: string; toStage?: number }
  | { type: 'addMoney'; amount: number }
  | { type: 'addReputation'; delta: number }
  | {
      type: 'giveItem';
      item: ComponentKey | 'rarePart' | 'lofiCassette' | 'coffeeBuff';
      amount: number;
    }
  | { type: 'spawnOrder'; customerId: string; deviceId: string; dayOffset?: number }
  | { type: 'unlockEvent'; eventId: string; summary?: string };

export interface DialogueChoice {
  id: string;
  label: string;
  condition?: Condition;
  effects: Effect[];
  next?: string;
}

export interface DialogueNode {
  id: string;
  speakerId: string;
  speakerName?: string;
  speakerRole?: string;
  lines: string[]; // maks 3 baris per kotak
  choices?: DialogueChoice[];
  next?: string;
  condition?: Condition;
  effects?: Effect[];
}

export interface StoryCalendarEntry {
  id: string;
  day: number;
  customerId: StoryCharacterId;
  deviceId: string;
  arcStage: 1 | 2 | 3;
  minMinute: number;
  maxMinute: number;
  requiresWeather?: WeatherType;
  introNodeId: string;
  handoverNodePrefix: string;
  condition?: Condition;
  isFollowUpOnly?: boolean;
}

export interface JournalEntry {
  day: number;
  customerId: StoryCharacterId;
  arcStage: number;
  summary: string;
}

export interface StorySceneReturnState {
  viewMode: ViewMode;
  nightSubState: NightSubState;
  activeQueueCustomerId: string | null;
}

export interface KeyBindings {
  toggleView: string;
  pause: string;
  menu: string;
  tools: [string, string, string, string, string, string];
}

export interface TutorialProgress {
  completed: boolean;
  skipped: boolean;
  currentStepIndex: number;
  completedSteps: string[];
}

export interface CatRuntimeState {
  state: CatState;
  location: 'COUNTER' | 'WORKBENCH';
  lastPetNight: number;
  linesShownTonight: number;
}

export type UiDensityMode = 'NYAMAN' | 'STANDAR' | 'RINGKAS';

export interface GameSettings {
  zenMode: boolean;
  volumeMusic: number;
  volumeAmbience: number;
  volumeSfx: number;
  reduceMotion: boolean;
  highContrast: boolean;
  qualityLevel: GraphicsQuality;
  filmGrain: boolean;
  toggleHoldMode: boolean;
  assistMode: boolean;
  snapRouting: boolean;
  colorMode: ColorBlindMode;
  fontMode: FontMode;
  dialogScale: number;
  captionsEnabled: boolean;
  monoAudio: boolean;
  hintsEnabled: boolean;
  logoJingleEnabled?: boolean;
  gameSpeed?: GameSpeedMultiplier;
  skipAnimations?: boolean;
  autoCompleteEnabled?: boolean;
  showAllFeatures?: boolean;
  compactInspection?: boolean;
  gasTerusEnabled?: boolean;
  showNeutralRecommendation?: boolean;
  rivalryEnabled?: boolean;
  photosLowFlashMode?: boolean;
  showDaytime?: boolean;
  noSupernatural?: boolean;
  examFriendlyMode?: boolean;
  uiDensity?: UiDensityMode;
  uiScale?: number;
  hudPins?: string[];
  recentDestinations?: string[];
  quickJumpHistory?: string[];
}

export interface DailyStats {
  revenue: number;
  tips: number;
  expenses: number;
  repairsCompleted: number;
  electricityCost: number;
  challengesCompleted?: number;
  bestRepair?: {
    deviceName: string;
    customerName: string;
    qualityScore: number;
    tier: QualityTier;
    quote: string;
  } | null;
}

export interface GameState {
  day: number; // 1..14+
  phase: GamePhase;
  viewMode: ViewMode;
  nightSubState: NightSubState;
  clockMinutes: number; // 0 (21:00) .. 360 (03:00)
  isPaused: boolean;
  weather: WeatherType;
  weatherByDay: Record<number, WeatherType>;
  blackoutState: BlackoutState;
  isWeekendRush: boolean;
  weekendSnackReceived: boolean;
  pendingKStoryId: string | null;
  seenEndings: EndingId[];
  runStats: RunStats;
  money: number;
  debt: number;
  reputation: number; // 0..100
  focus: number; // 0..100
  inventory: ComponentStock;
  rareParts: number; // komponen langka dari Junk Bin (K = 100)
  marketPriceMultiplier: Record<string, number>;
  marketRumor: string;
  ownedUpgrades: string[];
  junkBinItems: JunkItem[];
  ownedJunkItems: JunkItem[];
  freeCoffeeUsedTonight: boolean;
  highPowerToolUsedToday: boolean;
  icChipBoughtToday: number;
  shoddyReturnQueue: ShoddyReturnEntry[];
  activeOrders: RepairOrder[];
  selectedOrderId: string | null;
  queue: QueueCustomer[];
  scheduledArrivals: ScheduledArrival[];
  customers: Record<string, CustomerState>;
  storyFlags: Record<string, boolean>;
  coffeeBuffDaysRemaining: number;
  hasMiraCassette: boolean;
  guaranteedRareJunkPending: boolean;
  nostalgiaCustomerUnlocked: boolean;
  unlockedEvents: string[];
  journalEntries: JournalEntry[];
  endlessMode: boolean;
  rentPaidDay7: boolean;
  rentPaidDay14: boolean;
  advanceHelpUsed: boolean;
  lastResultTier?: QualityTier;
  activeStoryNodeId: string | null;
  storySceneReturnState: StorySceneReturnState | null;
  ending?: EndingId;
  settings: GameSettings;
  keyBindings: KeyBindings;
  tutorialProgress: TutorialProgress;
  hintsSeen: string[];
  catState: CatRuntimeState;
  seed: number;
  dailyStats: DailyStats;
  lastHandoverMessage: string | null;
  flow: number;
  xp: number;
  level: number;
  skillPoints: number;
  perks: PerkRanks;
  memoriesUnlocked: string[];
  achievements: string[];
  stats: PlayerStats;
  decorSlots: DecorSlotsState;
  ownedDecor: string[];
  unlockedTracks: MusicTrackId[];
  selectedTrack: MusicTrackId;
  difficultyPreset: DifficultyPreset;
  adaptiveDifficulty: boolean;
  consecutiveBotched: number;
  activeNightCardId: string | null;
  lastMorningCardOfferIds: string[];
  dailyHistory: DailyShiftHistoryEntry[];
  weeklyHistory: DailyShiftHistoryEntry[];
  dailyShiftState: {
    active: boolean;
    mode?: DailyShiftMode;
    dateKey: string;
    nightIndex: number;
    score: number;
    repairsCount?: number;
    qualitySum?: number;
    challengesCount?: number;
    weeklyThemeTitle?: string;
    weeklyRuleText?: string;
  } | null;
  starsWorkshop: number;
  unlockedPrestigeItems: string[];
  ngPlusCount: number;
  microStoriesSeen: string[];
  telemetryOptIn: boolean;
  telemetryLogs: NightTelemetryEntry[];
  nightChallengeCount: number;
  // Save v7 (Fase 6 - Variasi Modul, Penguasaan, Ruang Latihan)
  modulesSeen: string[];
  variantsSeen: string[];
  masteryStars: Record<string, number>;
  masteryStats: Record<
    string,
    {
      completions: number;
      masterworks: number;
      flawlessCount: number;
      bestAccuracy: number;
      recentAccuracies?: number[];
    }
  >;
  practiceRecords: Record<
    string,
    {
      bestAccuracy: number;
      bestDurationMs: number;
      attempts: number;
    }
  >;
  varietyHistory: string[];
  mutatorsEnabled: boolean;
  adaptiveModuleDifficulty: boolean;
  moduleConsecutiveResults: Record<
    string,
    {
      streakFail: number;
      streakFlawless: number;
      offset: number;
    }
  >;
  toolSkins: Record<string, string>;
  dailyPracticeXpDate: string;
  dailyPracticeXpEarned: number;
  moduleTelemetry: Record<
    string,
    {
      attempts: number;
      fails: number;
      skips: number;
      assistUses: number;
      totalDurationMs: number;
      flawlessCount: number;
    }
  >;
  // Save v8 (Fase 7 - Dunia Hidup, Detektif Perbaikan & Proyek Rakitan)
  interviewHistory: InterviewRecordEntry[];
  guessStats: GuessStats;
  marketState: FleaMarketState;
  vendorMissions: VendorMission[];
  vendorAffinity: Record<string, number>;
  blueprintsUnlocked: string[];
  craftedItems: CraftedItem[];
  craftedAlbumIds: string[];
  displayShelf: DisplayShelfEntry[];
  displaySoldTonight: number;
  activeCraftBuffIds: string[];
  giftsGivenHistory: GiftHistoryEntry[];
  activeNightEventId: string | null;
  activeNightEventStage: 'DIALOGUE' | 'RESULT' | null;
  activeNightEventOutcomeText: string | null;
  nightEventsShownTonight: number;
  nightEventHistory: string[];
  lastNightEventId: string | null;
  neighborhoodWarmth: Record<GangSpotId, number>;
  gangInteractionsToday: GangSpotId[];
  radioState: RadioState;
  internState: InternState;
  seasonsProgress: SeasonsProgress;
  cosmeticsUnlocked: string[];
  equippedCosmetics: EquippedCosmetics;
  toolLayout: WorkbenchTool[];
  featureTelemetry: FeatureTelemetryCounters;
  // Save v9 (Fase 8 - Pesanan Khusus, Mixtape Maker & Kotak Surat)
  activeCommissions: CommissionOrder[];
  commissionHistory: CommissionRecordEntry[];
  tapesOwned: CustomMixtape[];
  activeTapeId: string | null;
  tapeGiftHistory: TapeGiftRecord[];
  tapeTasteKnown: Record<string, string[]>;
  mailbox: MailboxState;
  lettersAlbum: string[];
  postcardsCollected: string[];
  // Save v10 (Fase 9 - Restorasi Pusaka, Malam Lain, Hantu Rekor & Penutup Malam)
  heirlooms: Record<string, HeirloomProgressState>;
  activeHeirloomIds: string[];
  heirloomVaultIds: string[];
  etalaseHeirloomIds: string[];
  heirloomStageDoneMorningDay: number;
  scenarioRecords: Record<string, ScenarioRecordEntry>;
  unlockedScenarioChapters: ScenarioChapterId[];
  activeScenarioRunId: string | null;
  personalRecords: Record<string, PersonalModuleRecord>;
  ghostIndex: Record<string, GhostRecordMeta>;
  ghostSettings: GhostSettings;
  closingRitualEnabled: boolean;
  lastClosingLines: string[];
  // Save v11 (Fase 10 - Rebrand Midnight Solder & Deepening Pass)
  shopTheme: ShopThemeId;
  ambienceScore: number;
  lastOrderCleanliness: number;
  activeTargets: TargetBoardItem[];
  offeredTargetIds: string[];
  completedTargetsTotal: number;
  ladderPoints: number;
  featureUnlocksSeen: string[];
  masteryXp: Record<string, number>;
  equippedTechniques: Partial<Record<MiniGameType, string>>;
  secretVariantsFound: string[];
  momentumStreak: number;
  workshopStyle: WorkshopStyleId | null;
  workshopStyleRanks: Partial<Record<WorkshopStyleId, number>>;
  toolLoadouts: Partial<Record<WorkbenchTool, ToolLoadoutConfig>>;
  unlockedToolMods: string[];
  momenBersama: MomenBersamaProgress;
  crossScenesSeen: string[];
  reactionHistory: string[];
  wargaTetapVisited: string[];
  epilogCache: Record<string, string[]>;
  priceHistory: Partial<Record<ComponentKey, number[]>>;
  backupSlotsMeta: BackupSlotMeta[];
  // Save v12 (Fase 11 - Shift Mingguan & Rahasia Gang)
  easterEggsFound: string[];
  // Save v13 (Fase 12 - Misteri, Rivalitas, Pameran & Mode Foto, Paket Pemanis)
  activeCases: ActiveMysteryCaseState[];
  casesSolved: SolvedMysteryCaseRecord[];
  detectiveXp: number;
  detectiveRank: number;
  lastCaseOfferDay: number;
  rivalState: RivalRuntimeState;
  exhibitionState: ExhibitionRuntimeState;
  photoAlbum: PhotoMetadata[];
  skyEventsSeen: SkyEventId[];
  activeSkyEventId: SkyEventId | null;
  lastSkyEventDay: number;
  brewState: BrewState;
  bautEvolution: BautEvolutionState;
  // Save v14 (Fase 13 - Siang Hari, Tata Ruang, Ujian & Jam Hantu)
  dayPhase: DayPhaseRuntimeState;
  layout: WorkshopLayoutState;
  examState: ExamRuntimeState;
  nightGuestState: NightGuestRuntimeState;
  // Save v15 (Fase 14 - Perombakan UI, Riset, Festival & Kelas Malam)
  researchState: ResearchRuntimeState;
  festivalState: FestivalRuntimeState;
  classState: ClassRuntimeState;
}

export type ShopThemeId =
  | 'AMBER_KLASIK'
  | 'NEON_BASAH'
  | 'KAYU_HANGAT'
  | 'LAB_RETRO'
  | 'KEBUN_KECIL'
  | 'PANGGUNG_LOFI';

export type AmbienceTierId = 'DINGIN' | 'SEJUK' | 'HANGAT' | 'NYAMAN' | 'LEGENDARIS';

export type WorkshopStyleId = 'MONTIR_CEPAT' | 'PENYELARAS' | 'RESTORATOR' | 'PENGRAJIN';

export type GameSpeedMultiplier = 1 | 1.5 | 2;

export interface TargetBoardItem {
  id: string;
  label: string;
  description: string;
  metricKey: string;
  targetCount: number;
  startBaseline: number;
  expiresAfterNights: number;
  startedDay: number;
  completed: boolean;
  claimed: boolean;
  rewardXp: number;
  rewardLadderPoints: number;
  rewardComponent?: ComponentKey;
}

export interface MomenBersamaProgress {
  triggeredIds: string[];
  choices: Record<string, string>;
}

export interface ToolLoadoutConfig {
  mods: string[];
  customName?: string;
  usesCount: number;
}

export interface BackupSlotMeta {
  slotIndex: number;
  savedAt: string;
  reason: string;
  day: number;
  phase: GamePhase;
  checksum: string;
}

export interface SaveBackupSlot extends BackupSlotMeta {
  payloadJson: string;
}

export interface SaveFile {
  version: number;
  savedAt: string;
  checksum?: string;
  state: GameState;
}

// ============================================================
// Fase 12 (v1.7): Kasus Misteri, Rivalitas, Pameran & Pemanis
// ============================================================

export type CaseToolId =
  | 'INTERVIEW'
  | 'AUDIO_SMELL'
  | 'ISOLATION_TEST'
  | 'SCHEMATIC'
  | 'HISTORY';

export type CaseAudioHintId =
  | 'HUM_60HZ'
  | 'CAP_WHINE'
  | 'ARC_SNAP'
  | 'DRY_CRACKLE'
  | 'CLEAN_SILENCE'
  | 'RELAY_CLICK';

export interface CaseHypothesisSpec {
  id: string;
  label: string;
  shortTag: string;
  description: string;
}

export interface CaseEvidenceSpec {
  id: string;
  tool: CaseToolId;
  title: string;
  detailText: string;
  audioClueId?: CaseAudioHintId;
  smellText?: string;
  audioCaption?: string;
  supportsIds: string[];
  weakensIds: string[];
  eliminatesIds: string[];
  isDecoy?: boolean;
  requiresSchematicModule?: MiniGameType;
  costMinutes: number;
}

export interface MysteryCaseSpec {
  id: string;
  title: string;
  tier: Tier;
  isColdCase: boolean;
  minDay: number;
  minLevel: number;
  deviceId: string;
  customerId: string;
  customerName: string;
  symptoms: string[];
  hypotheses: CaseHypothesisSpec[];
  evidencePool: CaseEvidenceSpec[];
  correctHypothesisId: string;
  recommendedModule: MiniGameType;
  recommendedPart: ComponentKey;
  closingStory: string;
  rewardMemoryId: string;
  rewardBlueprintId?: string;
  rewardRarePart?: boolean;
  letterId?: string;
}

export interface ActiveMysteryCaseState {
  caseId: string;
  receivedDay: number;
  collectedEvidenceIds: string[];
  eliminatedHypothesisIds: string[];
  pinnedHypothesisIds: string[];
  wrongGuessCount: number;
  hintRevealed: boolean;
  completedTools: CaseToolId[];
  audioMatchedId?: CaseAudioHintId;
  schematicResult?: 'NONE' | 'SUCCESS' | 'FUZZY';
  status: 'OPEN' | 'SOLVED_DEDUCTION' | 'SOLVED_TRIAL' | 'DISMISSED';
}

export interface SolvedMysteryCaseRecord {
  caseId: string;
  daySolved: number;
  viaDeduction: boolean;
  wrongGuesses: number;
  evidenceUsedCount: number;
}

export type RivalStyleProfile = 'FAST_RECKLESS' | 'PRECISION' | 'BALANCED';

export type RivalSeasonTitle = 'NONE' | 'PENANTANG' | 'SETARA' | 'TAK_TERTANDINGI';

export interface RivalMatchRoundSpec {
  roundIndex: number;
  deviceId: string;
  moduleType: MiniGameType;
  variant: string;
  difficulty: 1 | 2 | 3;
  seed: number;
}

export interface RivalRoundComparison {
  roundIndex: number;
  moduleType: MiniGameType;
  playerQ: number;
  playerDurationSec: number;
  playerCleanliness: number;
  playerScore: number;
  rivalQ: number;
  rivalDurationSec: number;
  rivalCleanliness: number;
  rivalScore: number;
  winner: 'PLAYER' | 'RIVAL' | 'DRAW';
  rivalGhostSamples?: GhostSample[];
}

export interface RivalMatchRecord {
  id: string;
  day: number;
  rivalStyle: RivalStyleProfile;
  rounds: RivalRoundComparison[];
  playerWins: number;
  rivalWins: number;
  overallWinner: 'PLAYER' | 'RIVAL' | 'DRAW';
  isSeasonMatch: boolean;
  rewardLabel: string;
}

export interface RivalRuntimeState {
  introduced: boolean;
  arcStage: 0 | 1 | 2 | 3;
  affinity: number;
  matchesPlayed: number;
  matchesWon: number;
  matchesLost: number;
  recentPlayerQ: number[];
  lastMatchDay: number;
  seasonActive: boolean;
  seasonMatchesPlayed: number;
  seasonWins: number;
  seasonCompletedCount: number;
  seasonTitle: RivalSeasonTitle;
  trophiesUnlocked: string[];
  trialTechniqueId: string | null;
  trialTechniqueExpiresDay: number;
  matchHistory: RivalMatchRecord[];
}

export type PhotoFilterId =
  | 'HANGAT'
  | 'FILM_BIRU'
  | 'SEPIA_NEON'
  | 'MONO'
  | 'POLAROID_PUDAR'
  | 'HUJAN_BASAH';

export type PhotoFrameId =
  | 'KLASIK_PUTIH'
  | 'KAYU_ARANG'
  | 'NEON_CYAN'
  | 'KERTAS_KUSAM'
  | 'STIKER_GANG'
  | 'POLAROID_AMBER'
  | 'METAL_BENGKEL'
  | 'MISTIS_MALAM';

export type PhotoCameraAngle = 'COUNTER' | 'WORKBENCH' | 'ETALASE';

export interface PhotoMetadata {
  id: string;
  createdDay: number;
  clockMinutes: number;
  angle: PhotoCameraAngle;
  filter: PhotoFilterId;
  frame: PhotoFrameId;
  stickers: string[];
  caption: string;
  weather: WeatherType;
  shopTheme: ShopThemeId;
  tags: string[];
  ariaDescription: string;
  bautPresent: boolean;
  featuredInExhibition?: boolean;
  storageKeyRef: string;
}

export type ExhibitionItemKind = 'CRAFT' | 'HEIRLOOM' | 'TAPE' | 'PHOTO' | 'COMMISSION';

export interface ExhibitionSlotItem {
  slotIndex: number;
  kind: ExhibitionItemKind;
  refId: string;
  title: string;
  baseQualityScore: number;
  tags: string[];
}

export interface ExhibitionThemeSpec {
  id: string;
  title: string;
  description: string;
  preferredTags: string[];
  suggestedMoods: MixtapeMood[];
  unlockHint?: string;
}

export interface ExhibitionGuestSpec {
  id: string;
  name: string;
  archetype: string;
  isMainCast?: boolean;
  customerId?: string;
  likedTags: string[];
  dislikedTags: string[];
  prefersRarityWeight: number;
  prefersNeatnessWeight: number;
  prefersQuirkWeight: number;
  voiceRegister: 'HANGAT' | 'KERING' | 'ANTUSIAS' | 'KRITIS' | 'NOSTALGIA';
}

export type ExhibitionRibbonId =
  | 'PALING_HANGAT'
  | 'PALING_TELITI'
  | 'PALING_NYELENEH'
  | 'PILIHAN_PENGUNJUNG';

export interface ExhibitionResultEntry {
  id: string;
  dayHeld: number;
  themeId: string;
  themeTitle: string;
  itemsCount: number;
  avgScore: number;
  ribbonId: ExhibitionRibbonId;
  ribbonLabel: string;
  guestsNames: string[];
  slotReviews: Array<{
    slotIndex: number;
    title: string;
    guestName: string;
    stars: number;
    comment: string;
  }>;
  rewardLabel: string;
}

export interface ExhibitionRuntimeState {
  lastHeldDay: number;
  exhibitionsHeld: number;
  ribbonsEarned: ExhibitionRibbonId[];
  history: ExhibitionResultEntry[];
  completedPhotoRequests: string[];
  pendingFreeShow: boolean;
}

export type SkyEventId =
  | 'PELANGI_MALAM'
  | 'HUJAN_METEOR'
  | 'GERHANA_BULAN'
  | 'KABUT_TEBAL'
  | 'BULAN_MERAH'
  | 'KUNANG_KUNANG'
  | 'LANGIT_JINGGA'
  | 'LAYANG_LAYANG';

export type BrewVariantId = 'KOPI_TUBRUK' | 'TEH_TUBRUK' | 'WEDANG_JAHE';

export type BrewGrade = 'BIASA' | 'MANTAP' | 'JUARA';

export interface BrewState {
  recipesUnlocked: BrewVariantId[];
  activeBuff: {
    variant: BrewVariantId;
    grade: BrewGrade;
    remainingNights: number;
    focusDecayScale: number;
    patienceBonus: number;
    ambienceBonus: number;
  } | null;
  brewsCompletedTotal: number;
  juaraVariants: BrewVariantId[];
}

export type BautPersonalityId = 'PEMALAS' | 'PENASARAN' | 'PENJAGA' | 'MANJA';

export interface BautEvolutionState {
  personality: BautPersonalityId;
  petTotal: number;
  calmNights: number;
  busyNights: number;
  unlockedCostumes: string[];
  equippedCostume: string | null;
  unlockedTricks: string[];
  lastTrickDay: number;
  kittenVisitCount: number;
  kittenPresentTonight: boolean;
}

// ============================================================
// Fase 13 (v1.8): Siang Hari, Tata Ruang, Ujian & Jam Hantu
// ============================================================

export type DayWeatherType = 'CERAH' | 'MENDUNG' | 'GERIMIS' | 'HUJAN_DERAS';

export type DayLocationId =
  | 'kedai_sari'
  | 'pos_ronda'
  | 'warung_rokok'
  | 'kios_fotokopi'
  | 'bengkel_jarot'
  | 'rumah_hendra'
  | 'kos_mira'
  | 'menara_raka'
  | 'lapak_musiman';

export type DayActivityType =
  | 'SCAVENGE'
  | 'DELIVER_ORDER'
  | 'HELP_NEIGHBOR'
  | 'HANGOUT'
  | 'LOCAL_SHOP'
  | 'PHOTO_SPOT'
  | 'CASE_CLUE'
  | 'CHALLENGE_JAROT';

export interface DayLocationSpec {
  id: DayLocationId;
  name: string;
  subtitle: string;
  description: string;
  activities: DayActivityType[];
  npcIds: string[];
  closedInHeavyRain?: boolean;
  requiresSeasonOrEndless?: boolean;
  palettePrimaryHex: string;
  paletteAccentHex: string;
}

export interface DayEventChoice {
  id: string;
  label: string;
  outcomeText: string;
  warmthSpot?: GangSpotId;
  warmthDelta?: number;
  moneyDelta?: number;
  partReward?: ComponentKey;
  focusBonus?: number;
  memoryId?: string;
  rumorText?: string;
}

export interface DayEventSpec {
  id: string;
  locationId: DayLocationId;
  title: string;
  description: string;
  weatherFilter?: DayWeatherType[];
  minDay?: number;
  minWarmth?: number;
  seasonOnly?: boolean;
  choices: [DayEventChoice, DayEventChoice];
}

export interface DaySummaryLog {
  day: number;
  weather: DayWeatherType;
  slotsUsed: number;
  slotsMax: number;
  visitedCount: number;
  deliveriesDone: number;
  earnedMoney: number;
  partsFoundCount: number;
  highlights: string[];
}

export interface DayPhaseRuntimeState {
  day: number;
  weather: DayWeatherType;
  slotsMax: number;
  slotsUsed: number;
  currentLocationId: DayLocationId | null;
  visitedLocationIds: DayLocationId[];
  activitiesCompletedToday: Array<{
    locationId: DayLocationId;
    activity: DayActivityType;
    summary: string;
  }>;
  eventsTriggeredTodayByLocation: Partial<Record<DayLocationId, string>>;
  dayEventsSeenHistory: string[];
  deliveriesDoneToday: string[];
  preVisitedCustomerIdsTonight: string[];
  dayEarningsCapRemaining: number;
  scavengedCountTotal: number;
  neighborHelpsTotal: number;
  deliveriesTotal: number;
  fourSlotDaysCount: number;
  hangoutsTotal: number;
  localStockOffers: Partial<Record<ComponentKey, number>>;
  lastCompletedDayLog: DaySummaryLog | null;
}

export type WorkshopRoomId = 'RUANG_DEPAN' | 'RUANG_BELAKANG' | 'GUDANG' | 'LOTENG';

export type FurnitureCategory =
  | 'KERJA'
  | 'PENYIMPANAN'
  | 'SANTAI'
  | 'PAJANGAN'
  | 'DAPUR'
  | 'HIASAN';

export interface FurnitureSpec {
  id: string;
  name: string;
  description: string;
  category: FurnitureCategory;
  width: number;
  height: number;
  allowedRooms?: WorkshopRoomId[];
  cost: number;
  starsCost?: number;
  themeTag: ShopThemeId;
  unlockHint: string;
  ambienceBonus: number;
  focusBonus?: number;
  patienceBonus?: number;
  legacyDecorId?: string;
  legacyUpgradeId?: UpgradeId;
  isHeirloomShowcase?: boolean;
  isExamCertificate?: ExamTierId;
  colorPrimary: string;
  colorAccent: string;
  spriteKind: string;
}

export interface PlacedFurnitureItem {
  uid: string;
  furnitureId: string;
  roomId: WorkshopRoomId;
  x: number;
  y: number;
  rotation: 0 | 90;
}

export interface SavedLayoutSlot {
  name: string;
  placements: PlacedFurnitureItem[];
}

export interface SynergyRuleSpec {
  id: string;
  name: string;
  description: string;
  categoryA: FurnitureCategory;
  categoryB: FurnitureCategory;
  itemIdA?: string;
  itemIdB?: string;
  nearFixedFeature?: 'COUNTER' | 'WORKBENCH' | 'WINDOW' | 'DOOR';
  maxDistance: number;
  effectType:
    | 'AMBIENCE'
    | 'FOCUS_RECOVERY'
    | 'PART_SPEED'
    | 'RAIN_PATIENCE'
    | 'BAUT_CHEER'
    | 'STORY_CHANCE';
  bonusValue: number;
  effectLabel: string;
}

export interface WorkshopLayoutState {
  unlockedRooms: WorkshopRoomId[];
  ownedFurnitureIds: string[];
  placements: PlacedFurnitureItem[];
  savedSlots: Array<SavedLayoutSlot | null>;
  historyPast: PlacedFurnitureItem[][];
  historyFuture: PlacedFurnitureItem[][];
  activeSynergyIdsSeen: string[];
  shareImportCount: number;
}

export type ExamTierId = 'DASAR' | 'PRESISI' | 'TELITI' | 'WARISAN' | 'MASTER';

export type ExamGrade = 'BELUM_LULUS' | 'LULUS' | 'CUM_LAUDE' | 'SEMPURNA';

export type TechnicianTitle = 'Pratama' | 'Madya' | 'Utama' | 'Ahli' | 'Master';

export interface ExamSpec {
  id: ExamTierId;
  orderIndex: number;
  name: string;
  grantedTitle: TechnicianTitle;
  unlockLevel: number;
  requireMastery3AllPrimary?: boolean;
  fixedSeed: number;
  modules: Array<{
    moduleType: MiniGameType;
    variant: string;
    difficulty: 1 | 2 | 3;
  }>;
  includesMiniCase?: boolean;
  rewardCertificateFurnitureId: string;
  rewardBlueprintId?: string;
  rewardToolSkinId?: string;
  grantsExtraTechniqueSlot?: boolean;
  letterId: string;
}

export interface ExamAttemptRecord {
  examId: ExamTierId;
  bestScore: number;
  bestGrade: ExamGrade;
  attempts: number;
  passedDay: number | null;
  friendlyAssistUsed: boolean;
}

export interface ExamRuntimeState {
  records: Partial<Record<ExamTierId, ExamAttemptRecord>>;
  highestTitle: TechnicianTitle | null;
  teguhArcStage: 0 | 1 | 2;
  teguhAffinity: number;
  teguhMet: boolean;
  extraTechniqueSlotFromExam: number;
  unlockedCertificates: ExamTierId[];
  teguhCommentsSeen: string[];
}

export type NightGuestMutatorId =
  | 'WAKTU_LAMBAT'
  | 'GEMA'
  | 'KABUT'
  | 'CERMIN'
  | 'SENYAP'
  | 'EMBUN_TETES'
  | 'DETAK_LAMPU'
  | 'REKAMAN_USANG'
  | 'KABEL_SILANG'
  | 'NOCTURNE_RINGAN';

export interface NightGuestSpec {
  id: string;
  supernaturalName: string;
  realisticName: string;
  supernaturalRole: string;
  realisticRole: string;
  deviceId: string;
  mutatorId: NightGuestMutatorId;
  mutatorName: string;
  mutatorDescSupernatural: string;
  mutatorDescRealistic: string;
  greetingSupernatural: string;
  greetingRealistic: string;
  act1TextSupernatural: string;
  act1TextRealistic: string;
  act2TextSupernatural: string;
  act2TextRealistic: string;
  closingSupernatural: string;
  closingRealistic: string;
  rewardMemoryIds: string[];
  rewardBlueprintId?: string;
  rewardCosmeticId?: string;
  rewardLetterId?: string;
  accentHex: string;
}

export interface NightGuestRuntimeState {
  guestsMetIds: string[];
  guestArcStages: Record<string, 0 | 1 | 2>;
  activeGuestIdTonight: string | null;
  activeGuestCueActive: boolean;
  lastGuestDay: number;
  guestsServedTotal: number;
  twistsCompletedCount: number;
  arsipSeberangUnlocked: string[];
  guestHistory: Array<{
    guestId: string;
    day: number;
    qualityTier: QualityTier;
  }>;
}

// ============================================================
// Fase 14 (Save v15): Laboratorium Riset, Festival Gang, Kelas Malam
// ============================================================

export type ResearchBranchId =
  | 'PRESISI'
  | 'DIAGNOSTIK'
  | 'EKONOMI_SUMBER'
  | 'ERGONOMI'
  | 'KOMUNITAS';

export interface ResearchRuntimeState {
  notes: number;
  researchHours: number;
  unlockedNodeIds: string[];
  lockedExclusiveIds: string[];
  completedNodeDays: Record<string, number>;
  activeExperimentId: string | null;
  experimentsCompleted: string[];
  unlockedSchemaIds: string[];
  eurekaUnlockedIds: string[];
  lastRespecDay: number;
  larasMet: boolean;
  larasArcStage: 0 | 1 | 2 | 3;
  larasAffinity: number;
  researchLevelPeak: number;
}

export type FestivalId =
  | 'PASAR_MALAM_GANG'
  | 'MALAM_HAJATAN'
  | 'LOMBA_AGUSTUSAN'
  | 'BAZAR_AMAL'
  | 'PANEN_HUJAN'
  | 'PERGANTIAN_TAHUN';

export interface FestivalRuntimeState {
  activeFestivalId: FestivalId | null;
  activeFestivalStartDay: number;
  scheduledNextDay: number;
  cycleIndex: number;
  festivalsHeldCount: number;
  completedFestivalIds: FestivalId[];
  landmarkStage: number; // 0..6 Tugu Lampu Gang
  communityBoardProgress: number;
  communityBoardTarget: number;
  activitiesCompleted: string[];
  themedOrdersServed: number;
  unlockedDecorIds: string[];
  unlockedTapeTrackIds: string[];
  lastFestivalSummary: {
    festivalId: FestivalId;
    dayEnded: number;
    boardPercent: number;
    landmarkStage: number;
  } | null;
}

export type ClassStudentId = 'stud_dimas' | 'stud_sinta' | 'stud_bayu' | 'stud_nisa';

export type ClassTeachApproach = 'DEMONSTRASI' | 'BIMBINGAN' | 'PROYEK_KECIL';

export interface StudentProgressEntry {
  studentId: ClassStudentId;
  skillPoints: number;
  arcStage: 0 | 1 | 2 | 3;
  sessionsCount: number;
  approachesUsed: Record<ClassTeachApproach, number>;
  graduatedSkilledCitizen: boolean;
  lastLessonDay: number;
  projectCompletedId: string | null;
  examSimScore: number;
}

export interface ClassRuntimeState {
  unlocked: boolean;
  students: Record<ClassStudentId, StudentProgressEntry>;
  sessionsHeldTotal: number;
  sessionsTodayDay: number;
  dimasAssistantRank: number; // 0..3
  skilledCitizensCount: number;
  studentProjectsCompleted: string[];
  examSimulationsPassed: number;
}
