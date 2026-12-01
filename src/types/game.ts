import { StoryFlag } from '../data/storyFlags';

export type GamePhase = 'TITLE' | 'MORNING_PREP' | 'NIGHT_SHIFT' | 'DAILY_LEDGER' | 'ENDING';
export type ViewMode = 'COUNTER' | 'WORKBENCH';
export type WeatherType = 'DRIZZLE' | 'HEAVY_RAIN' | 'THUNDERSTORM';
export type MiniGameType = 'SOLDERING' | 'COMPONENT_SWAP' | 'CIRCUIT_ROUTE' | 'OSCILLOSCOPE';
export type EndingId = 'A_LIGHTS_ON' | 'B_PROFESSIONAL' | 'C_MOVE_ALLEY';
export type Tier = 1 | 2 | 3;
export type QualityTier = 'MASTERWORK' | 'FUNCTIONAL' | 'SHODDY' | 'BOTCHED';
export type GraphicsQuality = 'LOW' | 'MEDIUM' | 'HIGH';
export type ColorBlindMode = 'NORMAL' | 'PROTAN_DEUTAN' | 'TRITAN' | 'HIGH_CONTRAST';
export type FontMode = 'PIXEL' | 'SIMPLE';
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
  position: { x: number; y: number }; // % pada PCB
  requiredPart?: ComponentKey;
  difficulty: 1 | 2 | 3;
  isDiagnosed: boolean;
  isCompleted: boolean;
  accuracyScore: number; // 0-100
  partQuality?: number; // 0-100
  usedPartKey?: ComponentKey | 'rarePart';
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
}

export interface SaveFile {
  version: number;
  savedAt: string;
  state: GameState;
}
