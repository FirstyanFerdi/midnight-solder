import { StoryFlag } from '../data/storyFlags';

export type GamePhase = 'TITLE' | 'MORNING_PREP' | 'NIGHT_SHIFT' | 'DAILY_LEDGER' | 'ENDING';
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
  | 'LENS_WIPE';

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
export type MusicTrackId = 'hujan_pertama' | 'kopi_tubruk' | 'neon_basah' | 'jam_3_pagi';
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

export interface DailyShiftHistoryEntry {
  dateKey: string;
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
  | 'menara_raka';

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
  dailyShiftState: {
    active: boolean;
    dateKey: string;
    nightIndex: number;
    score: number;
    repairsCount?: number;
    qualitySum?: number;
    challengesCount?: number;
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
}

export interface SaveFile {
  version: number;
  savedAt: string;
  state: GameState;
}
