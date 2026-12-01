export type GamePhase = 'TITLE' | 'MORNING_PREP' | 'NIGHT_SHIFT' | 'DAILY_LEDGER' | 'ENDING';
export type ViewMode = 'COUNTER' | 'WORKBENCH';
export type WeatherType = 'DRIZZLE' | 'HEAVY_RAIN' | 'THUNDERSTORM';
export type MiniGameType = 'SOLDERING' | 'COMPONENT_SWAP' | 'CIRCUIT_ROUTE' | 'OSCILLOSCOPE';
export type EndingId = 'A_LIGHTS_ON' | 'B_PROFESSIONAL' | 'C_MOVE_ALLEY';
export type Tier = 1 | 2 | 3;
export type QualityTier = 'MASTERWORK' | 'FUNCTIONAL' | 'SHODDY' | 'BOTCHED';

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
  | 'HANDOVER';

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
  isCarryOver: boolean;
  isWarrantyReturn?: boolean;
  powerTested: boolean;
  finalQuality?: number;
  resultTier?: QualityTier;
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
}

export interface ScheduledArrival {
  minute: number;
  customerId: string;
  deviceId: string;
  spawned: boolean;
  isWarrantyReturn?: boolean;
}

export interface CustomerState {
  id: string;
  name: string;
  isMainCast: boolean;
  arcStage: number; // 0..3
  affinity: number; // -10..20
  flags: Record<string, boolean>;
}

export interface GameSettings {
  zenMode: boolean;
  volumeMusic: number;
  volumeAmbience: number;
  volumeSfx: number;
  reduceMotion: boolean;
  highContrast: boolean;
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
  ending?: EndingId;
  settings: GameSettings;
  seed: number;
  dailyStats: DailyStats;
  lastHandoverMessage: string | null;
}

export interface SaveFile {
  version: number;
  savedAt: string;
  state: GameState;
}
