import {
  BACKUP_SLOTS_STORAGE_KEY,
  DAY_PHASE_BALANCE,
  DEFAULT_KEYBINDINGS,
  DEFAULT_SETTINGS,
  ECONOMY_BALANCE,
  INITIAL_STOCK,
  LEGACY_STORAGE_KEY,
  MAX_BACKUP_SLOTS,
  PHOTO_MODE_BALANCE,
  RADIO_BALANCE,
  SAVE_VERSION,
  STORAGE_KEY,
  UI_LAYOUT_BALANCE,
} from '../data/balance';
import { GENERIC_CUSTOMERS, MAIN_CHARACTER_PROFILES } from '../data/customers';
import { convertLegacyDecorToLayout } from './LayoutEngine';
import {
  BackupSlotMeta,
  CustomerState,
  GameState,
  GangSpotId,
  SaveBackupSlot,
  SaveFile,
  WorkbenchTool,
} from '../types/game';

const DEFAULT_NEIGHBORHOOD_WARMTH: Record<GangSpotId, number> = {
  kedai_sari: 1,
  pos_ronda: 0,
  warung_rokok: 0,
  kios_fotokopi: 0,
  bengkel_motor: 0,
  rumah_hendra: 0,
  kos_mira: 0,
  menara_raka: 0,
  bengkel_jarot: 0,
};

const DEFAULT_TOOL_LAYOUT: WorkbenchTool[] = [
  'SCREWDRIVER',
  'BRUSH',
  'MULTIMETER',
  'SOLDER',
  'DESOLDER_PUMP',
  'CABLE',
];

const CORRUPT_SAVE_QUARANTINE_KEY = 'midnight_solder_corrupt_quarantine_v1';
let corruptSaveOverwriteBlocked = false;

export function isCorruptSaveOverwriteBlocked(): boolean {
  return corruptSaveOverwriteBlocked;
}

export function setCorruptSaveOverwriteBlocked(blocked: boolean): void {
  corruptSaveOverwriteBlocked = blocked;
}

export function quarantineCorruptSavePayload(raw: string): void {
  if (!raw || typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(CORRUPT_SAVE_QUARANTINE_KEY, raw);
  } catch {
    // Abaikan kegagalan kuota penyimpanan karantina
  }
}

export function getQuarantinedCorruptSave(): string | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    return localStorage.getItem(CORRUPT_SAVE_QUARANTINE_KEY);
  } catch {
    return null;
  }
}

export function clearQuarantinedCorruptSave(): void {
  corruptSaveOverwriteBlocked = false;
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(CORRUPT_SAVE_QUARANTINE_KEY);
  } catch {
    // Abaikan kegagalan hapus kunci karantina
  }
}

export interface SaveValidationResult {
  ok: boolean;
  save?: SaveFile;
  originalVersion?: number;
  error?: string;
}

function buildInitialCustomers(): Record<string, CustomerState> {
  const map: Record<string, CustomerState> = {};
  for (const profile of MAIN_CHARACTER_PROFILES) {
    map[profile.id] = {
      id: profile.id,
      name: profile.name,
      isMainCast: true,
      arcStage: 0,
      affinity: 0,
      flags: {},
    };
  }
  for (const profile of GENERIC_CUSTOMERS) {
    map[profile.id] = {
      id: profile.id,
      name: profile.name,
      isMainCast: false,
      arcStage: 0,
      affinity: 0,
      flags: {},
    };
  }
  return map;
}

export function createInitialGameState(seed = 20261201): GameState {
  return {
    day: 1,
    phase: 'TITLE',
    viewMode: 'COUNTER',
    nightSubState: 'COUNTER_IDLE',
    clockMinutes: 0,
    isPaused: false,
    weather: 'DRIZZLE',
    weatherByDay: { 1: 'DRIZZLE' },
    blackoutState: {
      active: false,
      triggeredTonight: false,
      scheduledMinute: null,
      remainingSeconds: 0,
      resolved: 'NONE',
    },
    isWeekendRush: false,
    weekendSnackReceived: false,
    pendingKStoryId: null,
    seenEndings: [],
    runStats: {
      totalRevenue: 0,
      totalTips: 0,
      masterworkCount: 0,
      totalRepairs: 0,
    },
    money: ECONOMY_BALANCE.startingMoney,
    debt: 0,
    reputation: ECONOMY_BALANCE.startingReputation,
    focus: ECONOMY_BALANCE.startingFocus,
    inventory: { ...INITIAL_STOCK },
    rareParts: 0,
    marketPriceMultiplier: {},
    marketRumor: 'Harga komponen hari ini masih normal seperti semalam.',
    ownedUpgrades: [],
    junkBinItems: [],
    ownedJunkItems: [],
    freeCoffeeUsedTonight: false,
    highPowerToolUsedToday: false,
    icChipBoughtToday: 0,
    shoddyReturnQueue: [],
    activeOrders: [],
    selectedOrderId: null,
    queue: [],
    scheduledArrivals: [],
    customers: buildInitialCustomers(),
    storyFlags: {},
    coffeeBuffDaysRemaining: 0,
    hasMiraCassette: false,
    guaranteedRareJunkPending: false,
    nostalgiaCustomerUnlocked: false,
    unlockedEvents: [],
    journalEntries: [],
    endlessMode: false,
    rentPaidDay7: false,
    rentPaidDay14: false,
    advanceHelpUsed: false,
    activeStoryNodeId: null,
    storySceneReturnState: null,
    settings: { ...DEFAULT_SETTINGS },
    keyBindings: {
      toggleView: DEFAULT_KEYBINDINGS.toggleView,
      pause: DEFAULT_KEYBINDINGS.pause,
      menu: DEFAULT_KEYBINDINGS.menu,
      tools: [...DEFAULT_KEYBINDINGS.tools],
    },
    tutorialProgress: {
      completed: false,
      skipped: false,
      currentStepIndex: 0,
      completedSteps: [],
    },
    hintsSeen: [],
    catState: {
      state: 'SLEEP',
      location: 'COUNTER',
      lastPetNight: 0,
      linesShownTonight: 0,
    },
    seed,
    dailyStats: {
      revenue: 0,
      tips: 0,
      expenses: 0,
      repairsCompleted: 0,
      electricityCost: 0,
      challengesCompleted: 0,
      bestRepair: null,
    },
    lastHandoverMessage: null,
    flow: 0,
    xp: 0,
    level: 1,
    skillPoints: 0,
    perks: {},
    memoriesUnlocked: [],
    achievements: [],
    stats: {
      totalRepairs: 0,
      masterworkCount: 0,
      functionalCount: 0,
      shoddyCount: 0,
      botchedCount: 0,
      maxFlowStreak: 0,
      currentMasterworkStreak: 0,
      bestMasterworkStreak: 0,
      totalTips: 0,
      totalRevenue: 0,
      playTimeSeconds: 0,
      junkDisassembledCount: 0,
      catPetsTotal: 0,
      polarityMistakesTonight: 0,
      totalChallengesCompleted: 0,
      closeTimeChallengeCount: 0,
      totalRespecs: 0,
      memoriesUnlockedCount: 0,
    },
    decorSlots: {},
    ownedDecor: [],
    unlockedTracks: ['hujan_pertama'],
    selectedTrack: 'hujan_pertama',
    difficultyPreset: 'NORMAL',
    adaptiveDifficulty: true,
    consecutiveBotched: 0,
    activeNightCardId: null,
    lastMorningCardOfferIds: [],
    dailyHistory: [],
    weeklyHistory: [],
    dailyShiftState: null,
    starsWorkshop: 0,
    unlockedPrestigeItems: [],
    ngPlusCount: 0,
    microStoriesSeen: [],
    telemetryOptIn: false,
    telemetryLogs: [],
    nightChallengeCount: 0,
    modulesSeen: [],
    variantsSeen: [],
    masteryStars: {},
    masteryStats: {},
    practiceRecords: {},
    varietyHistory: [],
    mutatorsEnabled: true,
    adaptiveModuleDifficulty: true,
    moduleConsecutiveResults: {},
    toolSkins: {},
    dailyPracticeXpDate: '',
    dailyPracticeXpEarned: 0,
    moduleTelemetry: {},
    interviewHistory: [],
    guessStats: {
      totalGuesses: 0,
      correctGuesses: 0,
      interviewsCompleted: 0,
      quickInspectionsUsed: 0,
    },
    marketState: {
      lastRolledDay: 0,
      activeVendorIds: [],
      listings: [],
      mysteryBoxesOpenedToday: 0,
      rumorsReadToday: [],
      vendorsMetIds: [],
    },
    vendorMissions: [],
    vendorAffinity: {},
    blueprintsUnlocked: ['bp_radio_kristal', 'bp_lampu_kaleng', 'bp_speaker_kardus'],
    craftedItems: [],
    craftedAlbumIds: [],
    displayShelf: [],
    displaySoldTonight: 0,
    activeCraftBuffIds: [],
    giftsGivenHistory: [],
    activeNightEventId: null,
    activeNightEventStage: null,
    activeNightEventOutcomeText: null,
    nightEventsShownTonight: 0,
    nightEventHistory: [],
    lastNightEventId: null,
    neighborhoodWarmth: { ...DEFAULT_NEIGHBORHOOD_WARMTH },
    gangInteractionsToday: [],
    radioState: {
      active: false,
      stationId: 'GANG_FM',
      volume: RADIO_BALANCE.defaultVolume,
      lastSegmentId: null,
      segmentsHeardCount: 0,
    },
    internState: {
      recruited: false,
      dismissed: false,
      name: 'Dimas',
      rank: 1,
      xp: 0,
      arcStage: 0,
      activeTask: null,
      lastPaidDay: 0,
      lastReportText: null,
      tasksCompleted: 0,
    },
    seasonsProgress: {
      activeSeasonId: null,
      seasonDay: 0,
      completedSeasons: [],
      seasonCustomerStages: {},
    },
    cosmeticsUnlocked: [
      'hair_messy',
      'jacket_denim',
      'hat_none',
      'acc_none',
    ],
    equippedCosmetics: {
      hair: 'hair_messy',
      jacket: 'jacket_denim',
      hat: 'hat_none',
      accessory: 'acc_none',
      hairColor: '#252B3B',
      jacketColor: '#1E3C4B',
      hatColor: '#F5A623',
    },
    toolLayout: [...DEFAULT_TOOL_LAYOUT],
    featureTelemetry: {
      interviewsStarted: 0,
      guessesCorrect: 0,
      bargainsAttempted: 0,
      bargainsWon: 0,
      mysteryBoxesOpened: 0,
      craftedCount: 0,
      craftSoldCount: 0,
      giftsGivenCount: 0,
      nightEventsResolved: 0,
      internTasksRun: 0,
      radioSegmentsPlayed: 0,
      commissionsCompleted: 0,
      commissionFiveStars: 0,
      commissionRevisionsUsed: 0,
      tapesCreated: 0,
      tapeMinutesPlayed: 0,
      tapeGiftsGiven: 0,
      lettersReceived: 0,
      lettersOpened: 0,
      lettersReplied: 0,
      heirloomStagesDone: 0,
      heirloomsCompleted: 0,
      scenariosPlayed: 0,
      ghostRacesWon: 0,
      closingRitualsWatched: 0,
      ambienceTierHits: 0,
      targetsCompleted: 0,
      gasTerusAttempts: 0,
      gasTerusSuccess: 0,
      autoCompleteUsed: 0,
      weeklyShiftsCompleted: 0,
      easterEggsDiscovered: 0,
      casesSolvedCount: 0,
      caseWrongGuessesCount: 0,
      rivalMatchesPlayed: 0,
      rivalMatchesWon: 0,
      exhibitionsHeld: 0,
      photosTaken: 0,
      photosExported: 0,
      skyEventsObserved: 0,
      brewsCompleted: 0,
      dayActivitiesByType: {},
      daySlotsTotalUsed: 0,
      layoutEditsCount: 0,
      layoutSynergiesPeak: 0,
      examAttemptsTotal: 0,
      examPassesTotal: 0,
      nightGuestsServed: 0,
    },
    activeCommissions: [],
    commissionHistory: [],
    tapesOwned: [],
    activeTapeId: null,
    tapeGiftHistory: [],
    tapeTasteKnown: {},
    mailbox: {
      items: [],
      unreadIds: [],
      scheduledDeliveries: [],
      deliveredLetterIds: [],
    },
    lettersAlbum: [],
    postcardsCollected: [],
    heirlooms: {},
    activeHeirloomIds: [],
    heirloomVaultIds: [],
    etalaseHeirloomIds: [],
    heirloomStageDoneMorningDay: 0,
    scenarioRecords: {},
    unlockedScenarioChapters: [1],
    activeScenarioRunId: null,
    personalRecords: {},
    ghostIndex: {},
    ghostSettings: {
      enabled: true,
      showTrail: true,
      mode: 'BEST',
    },
    closingRitualEnabled: true,
    lastClosingLines: [],
    // Save v11 (Fase 10 - Deepening Pass)
    shopTheme: 'AMBER_KLASIK',
    ambienceScore: 38,
    lastOrderCleanliness: 80,
    activeTargets: [],
    offeredTargetIds: [],
    completedTargetsTotal: 0,
    ladderPoints: 0,
    featureUnlocksSeen: [],
    masteryXp: {},
    equippedTechniques: {},
    secretVariantsFound: [],
    momentumStreak: 0,
    workshopStyle: null,
    workshopStyleRanks: {},
    toolLoadouts: {},
    unlockedToolMods: [],
    momenBersama: {
      triggeredIds: [],
      choices: {},
    },
    crossScenesSeen: [],
    reactionHistory: [],
    wargaTetapVisited: [],
    epilogCache: {},
    priceHistory: {},
    backupSlotsMeta: [],
    // Save v12 (Fase 11 - Shift Mingguan & Rahasia Gang)
    easterEggsFound: [],
    // Save v13 (Fase 12 - Kasus Misteri, Rivalitas, Pameran & Mode Foto, Pemanis)
    activeCases: [],
    casesSolved: [],
    detectiveXp: 0,
    detectiveRank: 1,
    lastCaseOfferDay: 0,
    rivalState: {
      introduced: false,
      arcStage: 0,
      affinity: 0,
      matchesPlayed: 0,
      matchesWon: 0,
      matchesLost: 0,
      recentPlayerQ: [],
      lastMatchDay: 0,
      seasonActive: false,
      seasonMatchesPlayed: 0,
      seasonWins: 0,
      seasonCompletedCount: 0,
      seasonTitle: 'NONE',
      trophiesUnlocked: [],
      trialTechniqueId: null,
      trialTechniqueExpiresDay: 0,
      matchHistory: [],
    },
    exhibitionState: {
      lastHeldDay: 0,
      exhibitionsHeld: 0,
      ribbonsEarned: [],
      history: [],
      completedPhotoRequests: [],
      pendingFreeShow: false,
    },
    photoAlbum: [],
    skyEventsSeen: [],
    activeSkyEventId: null,
    lastSkyEventDay: 0,
    brewState: {
      recipesUnlocked: ['KOPI_TUBRUK'],
      activeBuff: null,
      brewsCompletedTotal: 0,
      juaraVariants: [],
    },
    bautEvolution: {
      personality: 'PEMALAS',
      petTotal: 0,
      calmNights: 0,
      busyNights: 0,
      unlockedCostumes: [],
      equippedCostume: null,
      unlockedTricks: [],
      lastTrickDay: 0,
      kittenVisitCount: 0,
      kittenPresentTonight: false,
    },
    // Save v14 (Fase 13 - Siang Hari, Tata Ruang, Ujian & Jam Hantu)
    dayPhase: {
      day: 1,
      weather: 'CERAH',
      slotsMax: DAY_PHASE_BALANCE.baseSlots,
      slotsUsed: 0,
      currentLocationId: null,
      visitedLocationIds: [],
      activitiesCompletedToday: [],
      eventsTriggeredTodayByLocation: {},
      dayEventsSeenHistory: [],
      deliveriesDoneToday: [],
      preVisitedCustomerIdsTonight: [],
      dayEarningsCapRemaining: DAY_PHASE_BALANCE.dailyEarningsCap,
      scavengedCountTotal: 0,
      neighborHelpsTotal: 0,
      deliveriesTotal: 0,
      fourSlotDaysCount: 0,
      hangoutsTotal: 0,
      localStockOffers: {},
      lastCompletedDayLog: null,
    },
    layout: {
      unlockedRooms: ['RUANG_DEPAN'],
      ownedFurnitureIds: [],
      placements: [],
      savedSlots: [null, null, null],
      historyPast: [],
      historyFuture: [],
      activeSynergyIdsSeen: [],
      shareImportCount: 0,
    },
    examState: {
      records: {},
      highestTitle: null,
      teguhArcStage: 0,
      teguhAffinity: 0,
      teguhMet: false,
      extraTechniqueSlotFromExam: 0,
      unlockedCertificates: [],
      teguhCommentsSeen: [],
    },
    nightGuestState: {
      guestsMetIds: [],
      guestArcStages: {},
      activeGuestIdTonight: null,
      activeGuestCueActive: false,
      lastGuestDay: 0,
      guestsServedTotal: 0,
      twistsCompletedCount: 0,
      arsipSeberangUnlocked: [],
      guestHistory: [],
    },
    // Save v15 (Fase 14 - Riset, Festival Gang, & Kelas Malam)
    researchState: {
      notes: 0,
      researchHours: 0,
      unlockedNodeIds: [],
      lockedExclusiveIds: [],
      completedNodeDays: {},
      activeExperimentId: null,
      experimentsCompleted: [],
      unlockedSchemaIds: [],
      eurekaUnlockedIds: [],
      lastRespecDay: 0,
      larasMet: false,
      larasArcStage: 0,
      larasAffinity: 0,
      researchLevelPeak: 0,
    },
    festivalState: {
      activeFestivalId: null,
      activeFestivalStartDay: 0,
      scheduledNextDay: 7,
      cycleIndex: 0,
      festivalsHeldCount: 0,
      completedFestivalIds: [],
      landmarkStage: 0,
      communityBoardProgress: 0,
      communityBoardTarget: 100,
      activitiesCompleted: [],
      themedOrdersServed: 0,
      unlockedDecorIds: [],
      unlockedTapeTrackIds: [],
      lastFestivalSummary: null,
    },
    classState: {
      unlocked: false,
      students: {
        stud_dimas: {
          studentId: 'stud_dimas',
          skillPoints: 0,
          arcStage: 0,
          sessionsCount: 0,
          approachesUsed: { DEMONSTRASI: 0, BIMBINGAN: 0, PROYEK_KECIL: 0 },
          graduatedSkilledCitizen: false,
          lastLessonDay: 0,
          projectCompletedId: null,
          examSimScore: 0,
        },
        stud_sinta: {
          studentId: 'stud_sinta',
          skillPoints: 0,
          arcStage: 0,
          sessionsCount: 0,
          approachesUsed: { DEMONSTRASI: 0, BIMBINGAN: 0, PROYEK_KECIL: 0 },
          graduatedSkilledCitizen: false,
          lastLessonDay: 0,
          projectCompletedId: null,
          examSimScore: 0,
        },
        stud_bayu: {
          studentId: 'stud_bayu',
          skillPoints: 0,
          arcStage: 0,
          sessionsCount: 0,
          approachesUsed: { DEMONSTRASI: 0, BIMBINGAN: 0, PROYEK_KECIL: 0 },
          graduatedSkilledCitizen: false,
          lastLessonDay: 0,
          projectCompletedId: null,
          examSimScore: 0,
        },
        stud_nisa: {
          studentId: 'stud_nisa',
          skillPoints: 0,
          arcStage: 0,
          sessionsCount: 0,
          approachesUsed: { DEMONSTRASI: 0, BIMBINGAN: 0, PROYEK_KECIL: 0 },
          graduatedSkilledCitizen: false,
          lastLessonDay: 0,
          projectCompletedId: null,
          examSimScore: 0,
        },
      },
      sessionsHeldTotal: 0,
      sessionsTodayDay: 0,
      dimasAssistantRank: 0,
      skilledCitizensCount: 0,
      studentProjectsCompleted: [],
      examSimulationsPassed: 0,
    },
  };
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

/**
 * Migrasi bertingkat v1 -> v2 -> v3 agar seluruh save lama tetap kompatibel penuh.
 */
export function migrateSave(raw: SaveFile): SaveFile {
  const sourceVersion = typeof raw.version === 'number' ? raw.version : 1;
  const base = createInitialGameState(
    typeof raw.state?.seed === 'number' ? raw.state.seed : 20261201
  );

  let state = { ...raw.state } as Partial<GameState>;

  // Langkah migrasi v1 -> v2
  if (sourceVersion < 2) {
    state = {
      ...state,
      focus:
        typeof state.focus === 'number' && !Number.isNaN(state.focus)
          ? state.focus
          : ECONOMY_BALANCE.startingFocus,
      rareParts: typeof state.rareParts === 'number' ? state.rareParts : 0,
      marketPriceMultiplier: isPlainObject(state.marketPriceMultiplier)
        ? state.marketPriceMultiplier
        : {},
      marketRumor:
        typeof state.marketRumor === 'string'
          ? state.marketRumor
          : base.marketRumor,
      ownedUpgrades: Array.isArray(state.ownedUpgrades) ? state.ownedUpgrades : [],
      junkBinItems: Array.isArray(state.junkBinItems) ? state.junkBinItems : [],
      ownedJunkItems: Array.isArray(state.ownedJunkItems) ? state.ownedJunkItems : [],
      freeCoffeeUsedTonight: Boolean(state.freeCoffeeUsedTonight),
      highPowerToolUsedToday: Boolean(state.highPowerToolUsedToday),
      icChipBoughtToday:
        typeof state.icChipBoughtToday === 'number' ? state.icChipBoughtToday : 0,
      shoddyReturnQueue: Array.isArray(state.shoddyReturnQueue)
        ? state.shoddyReturnQueue
        : [],
    };
  }

  // Langkah migrasi v2 -> v3
  if (sourceVersion < 3) {
    state = {
      ...state,
      storyFlags: isPlainObject(state.storyFlags) ? state.storyFlags : {},
      coffeeBuffDaysRemaining:
        typeof state.coffeeBuffDaysRemaining === 'number'
          ? state.coffeeBuffDaysRemaining
          : 0,
      hasMiraCassette: Boolean(state.hasMiraCassette),
      guaranteedRareJunkPending: Boolean(state.guaranteedRareJunkPending),
      nostalgiaCustomerUnlocked: Boolean(state.nostalgiaCustomerUnlocked),
      unlockedEvents: Array.isArray(state.unlockedEvents) ? state.unlockedEvents : [],
      journalEntries: Array.isArray(state.journalEntries) ? state.journalEntries : [],
      endlessMode: Boolean(state.endlessMode),
      rentPaidDay7: Boolean(state.rentPaidDay7),
      rentPaidDay14: Boolean(state.rentPaidDay14),
      advanceHelpUsed: Boolean(state.advanceHelpUsed),
      activeStoryNodeId:
        typeof state.activeStoryNodeId === 'string' ? state.activeStoryNodeId : null,
      storySceneReturnState: state.storySceneReturnState ?? null,
    };
  }

  // Langkah migrasi v3 -> v4
  if (sourceVersion < 4) {
    const activeDay = typeof state.day === 'number' ? state.day : 1;
    const existingWeatherByDay = isPlainObject(state.weatherByDay)
      ? ({ ...state.weatherByDay } as Record<number, GameState['weather']>)
      : {};
    if (!existingWeatherByDay[activeDay]) {
      existingWeatherByDay[activeDay] = state.weather ?? 'DRIZZLE';
    }
    state = {
      ...state,
      weatherByDay: existingWeatherByDay,
      blackoutState: isPlainObject(state.blackoutState)
        ? { ...base.blackoutState, ...state.blackoutState }
        : { ...base.blackoutState },
      isWeekendRush: Boolean(state.isWeekendRush),
      weekendSnackReceived: Boolean(state.weekendSnackReceived),
      pendingKStoryId:
        typeof state.pendingKStoryId === 'string' ? state.pendingKStoryId : null,
      seenEndings: Array.isArray(state.seenEndings) ? state.seenEndings : [],
      runStats: isPlainObject(state.runStats)
        ? { ...base.runStats, ...state.runStats }
        : { ...base.runStats },
    };
  }

  // Langkah migrasi v4 -> v5
  if (sourceVersion < 5) {
    const prevSettings: Record<string, unknown> = isPlainObject(state.settings)
      ? state.settings
      : {};
    const prevKeyBindings: Record<string, unknown> = isPlainObject(state.keyBindings)
      ? state.keyBindings
      : {};
    const prevTutorial: Record<string, unknown> = isPlainObject(state.tutorialProgress)
      ? state.tutorialProgress
      : {};
    const prevHighContrast = Boolean(prevSettings.highContrast);
    state = {
      ...state,
      settings: {
        ...base.settings,
        ...(prevSettings as Partial<GameState['settings']>),
        colorMode:
          typeof prevSettings.colorMode === 'string'
            ? (prevSettings.colorMode as GameState['settings']['colorMode'])
            : prevHighContrast
              ? 'HIGH_CONTRAST'
              : base.settings.colorMode,
      },
      keyBindings: isPlainObject(state.keyBindings)
        ? {
            ...base.keyBindings,
            ...(prevKeyBindings as Partial<GameState['keyBindings']>),
            tools:
              Array.isArray(prevKeyBindings.tools) && prevKeyBindings.tools.length === 6
                ? (prevKeyBindings.tools as GameState['keyBindings']['tools'])
                : [...base.keyBindings.tools],
          }
        : { ...base.keyBindings, tools: [...base.keyBindings.tools] },
      tutorialProgress: isPlainObject(state.tutorialProgress)
        ? {
            ...base.tutorialProgress,
            ...(prevTutorial as Partial<GameState['tutorialProgress']>),
            completedSteps: Array.isArray(prevTutorial.completedSteps)
              ? (prevTutorial.completedSteps as string[])
              : [],
          }
        : { ...base.tutorialProgress, completedSteps: [] },
      hintsSeen: Array.isArray(state.hintsSeen) ? state.hintsSeen : [],
      catState: isPlainObject(state.catState)
        ? { ...base.catState, ...state.catState }
        : { ...base.catState },
    };
  }

  // Langkah migrasi v5 -> v6
  if (sourceVersion < 6) {
    const prevRunStats = isPlainObject(state.runStats)
      ? state.runStats
      : base.runStats;
    const prevStats = isPlainObject(state.stats) ? state.stats : {};
    state = {
      ...state,
      flow: typeof state.flow === 'number' ? state.flow : 0,
      xp: typeof state.xp === 'number' ? state.xp : 0,
      level: typeof state.level === 'number' && state.level >= 1 ? state.level : 1,
      skillPoints: typeof state.skillPoints === 'number' ? state.skillPoints : 0,
      perks: isPlainObject(state.perks) ? { ...state.perks } : {},
      memoriesUnlocked: Array.isArray(state.memoriesUnlocked)
        ? [...state.memoriesUnlocked]
        : [],
      achievements: Array.isArray(state.achievements) ? [...state.achievements] : [],
      stats: {
        ...base.stats,
        totalRepairs:
          typeof prevRunStats.totalRepairs === 'number' ? prevRunStats.totalRepairs : 0,
        masterworkCount:
          typeof prevRunStats.masterworkCount === 'number'
            ? prevRunStats.masterworkCount
            : 0,
        totalTips:
          typeof prevRunStats.totalTips === 'number' ? prevRunStats.totalTips : 0,
        totalRevenue:
          typeof prevRunStats.totalRevenue === 'number' ? prevRunStats.totalRevenue : 0,
        ...prevStats,
      },
      decorSlots: isPlainObject(state.decorSlots) ? { ...state.decorSlots } : {},
      ownedDecor: Array.isArray(state.ownedDecor) ? [...state.ownedDecor] : [],
      unlockedTracks:
        Array.isArray(state.unlockedTracks) && state.unlockedTracks.length > 0
          ? [...state.unlockedTracks]
          : ['hujan_pertama'],
      selectedTrack:
        typeof state.selectedTrack === 'string' ? state.selectedTrack : 'hujan_pertama',
      difficultyPreset:
        state.difficultyPreset === 'SANTAI' ||
        state.difficultyPreset === 'NORMAL' ||
        state.difficultyPreset === 'TEKNISI_SEJATI'
          ? state.difficultyPreset
          : 'NORMAL',
      adaptiveDifficulty:
        typeof state.adaptiveDifficulty === 'boolean' ? state.adaptiveDifficulty : true,
      consecutiveBotched:
        typeof state.consecutiveBotched === 'number' ? state.consecutiveBotched : 0,
      activeNightCardId:
        typeof state.activeNightCardId === 'string' ? state.activeNightCardId : null,
      lastMorningCardOfferIds: Array.isArray(state.lastMorningCardOfferIds)
        ? [...state.lastMorningCardOfferIds]
        : [],
      dailyHistory: Array.isArray(state.dailyHistory) ? [...state.dailyHistory] : [],
      dailyShiftState: isPlainObject(state.dailyShiftState)
        ? (state.dailyShiftState as GameState['dailyShiftState'])
        : null,
      starsWorkshop:
        typeof state.starsWorkshop === 'number' ? state.starsWorkshop : 0,
      unlockedPrestigeItems: Array.isArray(state.unlockedPrestigeItems)
        ? [...state.unlockedPrestigeItems]
        : [],
      ngPlusCount: typeof state.ngPlusCount === 'number' ? state.ngPlusCount : 0,
      microStoriesSeen: Array.isArray(state.microStoriesSeen)
        ? [...state.microStoriesSeen]
        : [],
      telemetryOptIn: Boolean(state.telemetryOptIn),
      telemetryLogs: Array.isArray(state.telemetryLogs) ? [...state.telemetryLogs] : [],
      nightChallengeCount:
        typeof state.nightChallengeCount === 'number' ? state.nightChallengeCount : 0,
    };
  }

  // Langkah migrasi v6 -> v7
  if (sourceVersion < 7) {
    state = {
      ...state,
      modulesSeen: Array.isArray(state.modulesSeen) ? [...state.modulesSeen] : [],
      variantsSeen: Array.isArray(state.variantsSeen) ? [...state.variantsSeen] : [],
      masteryStars: isPlainObject(state.masteryStars)
        ? { ...(state.masteryStars as Record<string, number>) }
        : {},
      masteryStats: isPlainObject(state.masteryStats)
        ? { ...(state.masteryStats as GameState['masteryStats']) }
        : {},
      practiceRecords: isPlainObject(state.practiceRecords)
        ? { ...(state.practiceRecords as GameState['practiceRecords']) }
        : {},
      varietyHistory: Array.isArray(state.varietyHistory)
        ? [...state.varietyHistory]
        : [],
      mutatorsEnabled:
        typeof state.mutatorsEnabled === 'boolean' ? state.mutatorsEnabled : true,
      adaptiveModuleDifficulty:
        typeof state.adaptiveModuleDifficulty === 'boolean'
          ? state.adaptiveModuleDifficulty
          : true,
      moduleConsecutiveResults: isPlainObject(state.moduleConsecutiveResults)
        ? { ...(state.moduleConsecutiveResults as GameState['moduleConsecutiveResults']) }
        : {},
      toolSkins: isPlainObject(state.toolSkins)
        ? { ...(state.toolSkins as Record<string, string>) }
        : {},
      dailyPracticeXpDate:
        typeof state.dailyPracticeXpDate === 'string'
          ? state.dailyPracticeXpDate
          : '',
      dailyPracticeXpEarned:
        typeof state.dailyPracticeXpEarned === 'number'
          ? state.dailyPracticeXpEarned
          : 0,
      moduleTelemetry: isPlainObject(state.moduleTelemetry)
        ? { ...(state.moduleTelemetry as GameState['moduleTelemetry']) }
        : {},
    };
  }

  // Langkah migrasi v7 -> v8 (Fase 7)
  if (sourceVersion < 8) {
    state = {
      ...state,
      interviewHistory: Array.isArray(state.interviewHistory)
        ? [...state.interviewHistory]
        : [],
      guessStats: isPlainObject(state.guessStats)
        ? { ...base.guessStats, ...(state.guessStats as Partial<GameState['guessStats']>) }
        : { ...base.guessStats },
      marketState: isPlainObject(state.marketState)
        ? { ...base.marketState, ...(state.marketState as Partial<GameState['marketState']>) }
        : { ...base.marketState },
      vendorMissions: Array.isArray(state.vendorMissions) ? [...state.vendorMissions] : [],
      vendorAffinity: isPlainObject(state.vendorAffinity)
        ? { ...(state.vendorAffinity as Record<string, number>) }
        : {},
      blueprintsUnlocked:
        Array.isArray(state.blueprintsUnlocked) && state.blueprintsUnlocked.length > 0
          ? [...state.blueprintsUnlocked]
          : [...base.blueprintsUnlocked],
      craftedItems: Array.isArray(state.craftedItems) ? [...state.craftedItems] : [],
      craftedAlbumIds: Array.isArray(state.craftedAlbumIds)
        ? [...state.craftedAlbumIds]
        : [],
      displayShelf: Array.isArray(state.displayShelf) ? [...state.displayShelf] : [],
      displaySoldTonight:
        typeof state.displaySoldTonight === 'number' ? state.displaySoldTonight : 0,
      activeCraftBuffIds: Array.isArray(state.activeCraftBuffIds)
        ? [...state.activeCraftBuffIds]
        : [],
      giftsGivenHistory: Array.isArray(state.giftsGivenHistory)
        ? [...state.giftsGivenHistory]
        : [],
      activeNightEventId:
        typeof state.activeNightEventId === 'string' ? state.activeNightEventId : null,
      activeNightEventStage:
        state.activeNightEventStage === 'DIALOGUE' || state.activeNightEventStage === 'RESULT'
          ? state.activeNightEventStage
          : null,
      activeNightEventOutcomeText:
        typeof state.activeNightEventOutcomeText === 'string'
          ? state.activeNightEventOutcomeText
          : null,
      nightEventsShownTonight:
        typeof state.nightEventsShownTonight === 'number'
          ? state.nightEventsShownTonight
          : 0,
      nightEventHistory: Array.isArray(state.nightEventHistory)
        ? [...state.nightEventHistory]
        : [],
      lastNightEventId:
        typeof state.lastNightEventId === 'string' ? state.lastNightEventId : null,
      neighborhoodWarmth: isPlainObject(state.neighborhoodWarmth)
        ? {
            ...base.neighborhoodWarmth,
            ...(state.neighborhoodWarmth as Partial<GameState['neighborhoodWarmth']>),
          }
        : { ...base.neighborhoodWarmth },
      gangInteractionsToday: Array.isArray(state.gangInteractionsToday)
        ? [...state.gangInteractionsToday]
        : [],
      radioState: isPlainObject(state.radioState)
        ? { ...base.radioState, ...(state.radioState as Partial<GameState['radioState']>) }
        : { ...base.radioState },
      internState: isPlainObject(state.internState)
        ? { ...base.internState, ...(state.internState as Partial<GameState['internState']>) }
        : { ...base.internState },
      seasonsProgress: isPlainObject(state.seasonsProgress)
        ? {
            ...base.seasonsProgress,
            ...(state.seasonsProgress as Partial<GameState['seasonsProgress']>),
          }
        : { ...base.seasonsProgress },
      cosmeticsUnlocked:
        Array.isArray(state.cosmeticsUnlocked) && state.cosmeticsUnlocked.length > 0
          ? [...state.cosmeticsUnlocked]
          : [...base.cosmeticsUnlocked],
      equippedCosmetics: isPlainObject(state.equippedCosmetics)
        ? {
            ...base.equippedCosmetics,
            ...(state.equippedCosmetics as Partial<GameState['equippedCosmetics']>),
          }
        : { ...base.equippedCosmetics },
      toolLayout:
        Array.isArray(state.toolLayout) && state.toolLayout.length === 6
          ? [...state.toolLayout]
          : [...base.toolLayout],
      featureTelemetry: isPlainObject(state.featureTelemetry)
        ? {
            ...base.featureTelemetry,
            ...(state.featureTelemetry as Partial<GameState['featureTelemetry']>),
          }
        : { ...base.featureTelemetry },
    };
  }

  if (sourceVersion < 10) {
    state = {
      ...state,
      heirlooms: isPlainObject(state.heirlooms)
        ? { ...(state.heirlooms as GameState['heirlooms']) }
        : {},
      activeHeirloomIds: Array.isArray(state.activeHeirloomIds) ? [...state.activeHeirloomIds] : [],
      heirloomVaultIds: Array.isArray(state.heirloomVaultIds) ? [...state.heirloomVaultIds] : [],
      etalaseHeirloomIds: Array.isArray(state.etalaseHeirloomIds)
        ? [...state.etalaseHeirloomIds]
        : [],
      heirloomStageDoneMorningDay:
        typeof state.heirloomStageDoneMorningDay === 'number'
          ? state.heirloomStageDoneMorningDay
          : 0,
      scenarioRecords: isPlainObject(state.scenarioRecords)
        ? { ...(state.scenarioRecords as GameState['scenarioRecords']) }
        : {},
      unlockedScenarioChapters:
        Array.isArray(state.unlockedScenarioChapters) && state.unlockedScenarioChapters.length > 0
          ? [...state.unlockedScenarioChapters]
          : [1],
      activeScenarioRunId:
        typeof state.activeScenarioRunId === 'string' ? state.activeScenarioRunId : null,
      personalRecords: isPlainObject(state.personalRecords)
        ? { ...(state.personalRecords as GameState['personalRecords']) }
        : {},
      ghostIndex: isPlainObject(state.ghostIndex)
        ? { ...(state.ghostIndex as GameState['ghostIndex']) }
        : {},
      ghostSettings: isPlainObject(state.ghostSettings)
        ? {
            ...base.ghostSettings,
            ...(state.ghostSettings as Partial<GameState['ghostSettings']>),
          }
        : { ...base.ghostSettings },
      closingRitualEnabled:
        typeof state.closingRitualEnabled === 'boolean' ? state.closingRitualEnabled : true,
      lastClosingLines: Array.isArray(state.lastClosingLines) ? [...state.lastClosingLines] : [],
      featureTelemetry: isPlainObject(state.featureTelemetry)
        ? {
            ...base.featureTelemetry,
            ...(state.featureTelemetry as Partial<GameState['featureTelemetry']>),
          }
        : { ...base.featureTelemetry },
    };
  }

  // Langkah migrasi v8 -> v9 (Fase 8 - Pesanan Khusus, Mixtape Maker & Kotak Surat)
  if (sourceVersion < 9) {
    const rawMailbox = isPlainObject(state.mailbox)
      ? (state.mailbox as Partial<GameState['mailbox']>)
      : {};
    state = {
      ...state,
      activeCommissions: Array.isArray(state.activeCommissions)
        ? [...state.activeCommissions]
        : [],
      commissionHistory: Array.isArray(state.commissionHistory)
        ? [...state.commissionHistory]
        : [],
      tapesOwned: Array.isArray(state.tapesOwned) ? [...state.tapesOwned] : [],
      activeTapeId: typeof state.activeTapeId === 'string' ? state.activeTapeId : null,
      tapeGiftHistory: Array.isArray(state.tapeGiftHistory)
        ? [...state.tapeGiftHistory]
        : [],
      tapeTasteKnown: isPlainObject(state.tapeTasteKnown)
        ? { ...(state.tapeTasteKnown as Record<string, string[]>) }
        : {},
      mailbox: {
        items: Array.isArray(rawMailbox.items) ? [...rawMailbox.items] : [],
        unreadIds: Array.isArray(rawMailbox.unreadIds) ? [...rawMailbox.unreadIds] : [],
        scheduledDeliveries: Array.isArray(rawMailbox.scheduledDeliveries)
          ? [...rawMailbox.scheduledDeliveries]
          : [],
        deliveredLetterIds: Array.isArray(rawMailbox.deliveredLetterIds)
          ? [...rawMailbox.deliveredLetterIds]
          : [],
      },
      lettersAlbum: Array.isArray(state.lettersAlbum) ? [...state.lettersAlbum] : [],
      postcardsCollected: Array.isArray(state.postcardsCollected)
        ? [...state.postcardsCollected]
        : [],
      featureTelemetry: isPlainObject(state.featureTelemetry)
        ? {
            ...base.featureTelemetry,
            ...(state.featureTelemetry as Partial<GameState['featureTelemetry']>),
          }
        : { ...base.featureTelemetry },
    };
  }

  if (sourceVersion < 10) {
    state = {
      ...state,
      heirlooms: isPlainObject(state.heirlooms)
        ? { ...(state.heirlooms as GameState['heirlooms']) }
        : {},
      activeHeirloomIds: Array.isArray(state.activeHeirloomIds) ? [...state.activeHeirloomIds] : [],
      heirloomVaultIds: Array.isArray(state.heirloomVaultIds) ? [...state.heirloomVaultIds] : [],
      etalaseHeirloomIds: Array.isArray(state.etalaseHeirloomIds)
        ? [...state.etalaseHeirloomIds]
        : [],
      heirloomStageDoneMorningDay:
        typeof state.heirloomStageDoneMorningDay === 'number'
          ? state.heirloomStageDoneMorningDay
          : 0,
      scenarioRecords: isPlainObject(state.scenarioRecords)
        ? { ...(state.scenarioRecords as GameState['scenarioRecords']) }
        : {},
      unlockedScenarioChapters:
        Array.isArray(state.unlockedScenarioChapters) && state.unlockedScenarioChapters.length > 0
          ? [...state.unlockedScenarioChapters]
          : [1],
      activeScenarioRunId:
        typeof state.activeScenarioRunId === 'string' ? state.activeScenarioRunId : null,
      personalRecords: isPlainObject(state.personalRecords)
        ? { ...(state.personalRecords as GameState['personalRecords']) }
        : {},
      ghostIndex: isPlainObject(state.ghostIndex)
        ? { ...(state.ghostIndex as GameState['ghostIndex']) }
        : {},
      ghostSettings: isPlainObject(state.ghostSettings)
        ? {
            ...base.ghostSettings,
            ...(state.ghostSettings as Partial<GameState['ghostSettings']>),
          }
        : { ...base.ghostSettings },
      closingRitualEnabled:
        typeof state.closingRitualEnabled === 'boolean' ? state.closingRitualEnabled : true,
      lastClosingLines: Array.isArray(state.lastClosingLines) ? [...state.lastClosingLines] : [],
      featureTelemetry: isPlainObject(state.featureTelemetry)
        ? {
            ...base.featureTelemetry,
            ...(state.featureTelemetry as Partial<GameState['featureTelemetry']>),
          }
        : { ...base.featureTelemetry },
    };
  }

  const mergedState: GameState = {
    ...base,
    ...state,
    inventory: {
      ...base.inventory,
      ...(state.inventory ?? {}),
    },
    settings: {
      ...base.settings,
      ...(state.settings ?? {}),
      uiDensity:
        state.settings?.uiDensity === 'NYAMAN' ||
        state.settings?.uiDensity === 'RINGKAS' ||
        state.settings?.uiDensity === 'STANDAR'
          ? state.settings.uiDensity
          : 'STANDAR',
      uiScale:
        typeof state.settings?.uiScale === 'number' && !Number.isNaN(state.settings.uiScale)
          ? Math.max(
              UI_LAYOUT_BALANCE.minUiScale,
              Math.min(UI_LAYOUT_BALANCE.maxUiScale, state.settings.uiScale)
            )
          : 1,
      hudPins: Array.isArray(state.settings?.hudPins)
        ? state.settings.hudPins
            .filter((p): p is string => typeof p === 'string')
            .slice(0, UI_LAYOUT_BALANCE.maxHudPins)
        : [...(base.settings.hudPins ?? [])],
      recentDestinations: Array.isArray(state.settings?.recentDestinations)
        ? state.settings.recentDestinations
            .filter((d): d is string => typeof d === 'string')
            .slice(0, 3)
        : [],
      quickJumpHistory: Array.isArray(state.settings?.quickJumpHistory)
        ? state.settings.quickJumpHistory
            .filter((q): q is string => typeof q === 'string')
            .slice(0, 8)
        : [],
    },
    keyBindings: {
      ...base.keyBindings,
      ...(state.keyBindings ?? {}),
      tools:
        Array.isArray(state.keyBindings?.tools) && state.keyBindings.tools.length === 6
          ? state.keyBindings.tools
          : [...base.keyBindings.tools],
    },
    tutorialProgress: {
      ...base.tutorialProgress,
      ...(state.tutorialProgress ?? {}),
      completedSteps: Array.isArray(state.tutorialProgress?.completedSteps)
        ? state.tutorialProgress.completedSteps
        : [],
    },
    hintsSeen: Array.isArray(state.hintsSeen) ? state.hintsSeen : [],
    catState: {
      ...base.catState,
      ...(state.catState ?? {}),
    },
    dailyStats: {
      ...base.dailyStats,
      ...(state.dailyStats ?? {}),
    },
    blackoutState: {
      ...base.blackoutState,
      ...(state.blackoutState ?? {}),
    },
    runStats: {
      ...base.runStats,
      ...(state.runStats ?? {}),
    },
    weatherByDay: {
      ...base.weatherByDay,
      ...(state.weatherByDay ?? {}),
    },
    customers: {
      ...base.customers,
      ...(state.customers ?? {}),
    },
    storyFlags: {
      ...base.storyFlags,
      ...(state.storyFlags ?? {}),
    },
    marketPriceMultiplier: {
      ...base.marketPriceMultiplier,
      ...(state.marketPriceMultiplier ?? {}),
    },
    activeOrders: Array.isArray(state.activeOrders) ? state.activeOrders : [],
    queue: Array.isArray(state.queue) ? state.queue : [],
    scheduledArrivals: Array.isArray(state.scheduledArrivals)
      ? state.scheduledArrivals
      : [],
    ownedUpgrades: Array.isArray(state.ownedUpgrades) ? state.ownedUpgrades : [],
    junkBinItems: Array.isArray(state.junkBinItems) ? state.junkBinItems : [],
    ownedJunkItems: Array.isArray(state.ownedJunkItems) ? state.ownedJunkItems : [],
    shoddyReturnQueue: Array.isArray(state.shoddyReturnQueue)
      ? state.shoddyReturnQueue
      : [],
    unlockedEvents: Array.isArray(state.unlockedEvents) ? state.unlockedEvents : [],
    journalEntries: Array.isArray(state.journalEntries) ? state.journalEntries : [],
    perks: isPlainObject(state.perks) ? { ...state.perks } : {},
    memoriesUnlocked: Array.isArray(state.memoriesUnlocked)
      ? [...state.memoriesUnlocked]
      : [],
    achievements: Array.isArray(state.achievements) ? [...state.achievements] : [],
    stats: {
      ...base.stats,
      ...(isPlainObject(state.stats) ? state.stats : {}),
    },
    decorSlots: isPlainObject(state.decorSlots) ? { ...state.decorSlots } : {},
    ownedDecor: Array.isArray(state.ownedDecor) ? [...state.ownedDecor] : [],
    unlockedTracks:
      Array.isArray(state.unlockedTracks) && state.unlockedTracks.length > 0
        ? [...state.unlockedTracks]
        : [...base.unlockedTracks],
    lastMorningCardOfferIds: Array.isArray(state.lastMorningCardOfferIds)
      ? [...state.lastMorningCardOfferIds]
      : [],
    dailyHistory: Array.isArray(state.dailyHistory) ? [...state.dailyHistory] : [],
    unlockedPrestigeItems: Array.isArray(state.unlockedPrestigeItems)
      ? [...state.unlockedPrestigeItems]
      : [],
    microStoriesSeen: Array.isArray(state.microStoriesSeen)
      ? [...state.microStoriesSeen]
      : [],
    telemetryLogs: Array.isArray(state.telemetryLogs) ? [...state.telemetryLogs] : [],
    modulesSeen: Array.isArray(state.modulesSeen) ? [...state.modulesSeen] : [],
    variantsSeen: Array.isArray(state.variantsSeen) ? [...state.variantsSeen] : [],
    masteryStars: isPlainObject(state.masteryStars)
      ? { ...(state.masteryStars as Record<string, number>) }
      : {},
    masteryStats: isPlainObject(state.masteryStats)
      ? { ...(state.masteryStats as GameState['masteryStats']) }
      : {},
    practiceRecords: isPlainObject(state.practiceRecords)
      ? { ...(state.practiceRecords as GameState['practiceRecords']) }
      : {},
    varietyHistory: Array.isArray(state.varietyHistory)
      ? [...state.varietyHistory]
      : [],
    moduleConsecutiveResults: isPlainObject(state.moduleConsecutiveResults)
      ? { ...(state.moduleConsecutiveResults as GameState['moduleConsecutiveResults']) }
      : {},
    toolSkins: isPlainObject(state.toolSkins)
      ? { ...(state.toolSkins as Record<string, string>) }
      : {},
    moduleTelemetry: isPlainObject(state.moduleTelemetry)
      ? { ...(state.moduleTelemetry as GameState['moduleTelemetry']) }
      : {},
    interviewHistory: Array.isArray(state.interviewHistory)
      ? [...state.interviewHistory]
      : [],
    guessStats: {
      ...base.guessStats,
      ...(isPlainObject(state.guessStats) ? state.guessStats : {}),
    },
    marketState: {
      ...base.marketState,
      ...(isPlainObject(state.marketState) ? state.marketState : {}),
      activeVendorIds: Array.isArray(state.marketState?.activeVendorIds)
        ? [...state.marketState.activeVendorIds]
        : [],
      listings: Array.isArray(state.marketState?.listings)
        ? [...state.marketState.listings]
        : [],
      rumorsReadToday: Array.isArray(state.marketState?.rumorsReadToday)
        ? [...state.marketState.rumorsReadToday]
        : [],
      vendorsMetIds: Array.isArray(state.marketState?.vendorsMetIds)
        ? [...state.marketState.vendorsMetIds]
        : [],
    },
    vendorMissions: Array.isArray(state.vendorMissions) ? [...state.vendorMissions] : [],
    vendorAffinity: isPlainObject(state.vendorAffinity)
      ? { ...(state.vendorAffinity as Record<string, number>) }
      : {},
    blueprintsUnlocked:
      Array.isArray(state.blueprintsUnlocked) && state.blueprintsUnlocked.length > 0
        ? [...state.blueprintsUnlocked]
        : [...base.blueprintsUnlocked],
    craftedItems: Array.isArray(state.craftedItems) ? [...state.craftedItems] : [],
    craftedAlbumIds: Array.isArray(state.craftedAlbumIds)
      ? [...state.craftedAlbumIds]
      : [],
    displayShelf: Array.isArray(state.displayShelf) ? [...state.displayShelf] : [],
    activeCraftBuffIds: Array.isArray(state.activeCraftBuffIds)
      ? [...state.activeCraftBuffIds]
      : [],
    giftsGivenHistory: Array.isArray(state.giftsGivenHistory)
      ? [...state.giftsGivenHistory]
      : [],
    nightEventHistory: Array.isArray(state.nightEventHistory)
      ? [...state.nightEventHistory]
      : [],
    neighborhoodWarmth: {
      ...base.neighborhoodWarmth,
      ...(isPlainObject(state.neighborhoodWarmth) ? state.neighborhoodWarmth : {}),
    },
    gangInteractionsToday: Array.isArray(state.gangInteractionsToday)
      ? [...state.gangInteractionsToday]
      : [],
    radioState: {
      ...base.radioState,
      ...(isPlainObject(state.radioState) ? state.radioState : {}),
    },
    internState: {
      ...base.internState,
      ...(isPlainObject(state.internState) ? state.internState : {}),
    },
    seasonsProgress: {
      ...base.seasonsProgress,
      ...(isPlainObject(state.seasonsProgress) ? state.seasonsProgress : {}),
      completedSeasons: Array.isArray(state.seasonsProgress?.completedSeasons)
        ? [...state.seasonsProgress.completedSeasons]
        : [],
      seasonCustomerStages: isPlainObject(state.seasonsProgress?.seasonCustomerStages)
        ? { ...state.seasonsProgress.seasonCustomerStages }
        : {},
    },
    cosmeticsUnlocked:
      Array.isArray(state.cosmeticsUnlocked) && state.cosmeticsUnlocked.length > 0
        ? [...state.cosmeticsUnlocked]
        : [...base.cosmeticsUnlocked],
    equippedCosmetics: {
      ...base.equippedCosmetics,
      ...(isPlainObject(state.equippedCosmetics) ? state.equippedCosmetics : {}),
    },
    toolLayout:
      Array.isArray(state.toolLayout) && state.toolLayout.length === 6
        ? [...state.toolLayout]
        : [...base.toolLayout],
    featureTelemetry: {
      ...base.featureTelemetry,
      ...(isPlainObject(state.featureTelemetry) ? state.featureTelemetry : {}),
    },
    activeCommissions: Array.isArray(state.activeCommissions)
      ? [...state.activeCommissions]
      : [],
    commissionHistory: Array.isArray(state.commissionHistory)
      ? [...state.commissionHistory]
      : [],
    tapesOwned: Array.isArray(state.tapesOwned) ? [...state.tapesOwned] : [],
    activeTapeId: typeof state.activeTapeId === 'string' ? state.activeTapeId : null,
    tapeGiftHistory: Array.isArray(state.tapeGiftHistory)
      ? [...state.tapeGiftHistory]
      : [],
    tapeTasteKnown: isPlainObject(state.tapeTasteKnown)
      ? { ...state.tapeTasteKnown }
      : {},
    mailbox: {
      items: Array.isArray(state.mailbox?.items) ? [...state.mailbox.items] : [],
      unreadIds: Array.isArray(state.mailbox?.unreadIds)
        ? [...state.mailbox.unreadIds]
        : [],
      scheduledDeliveries: Array.isArray(state.mailbox?.scheduledDeliveries)
        ? [...state.mailbox.scheduledDeliveries]
        : [],
      deliveredLetterIds: Array.isArray(state.mailbox?.deliveredLetterIds)
        ? [...state.mailbox.deliveredLetterIds]
        : [],
    },
    lettersAlbum: Array.isArray(state.lettersAlbum) ? [...state.lettersAlbum] : [],
    postcardsCollected: Array.isArray(state.postcardsCollected)
      ? [...state.postcardsCollected]
      : [],
    heirlooms: isPlainObject(state.heirlooms)
      ? { ...(state.heirlooms as GameState['heirlooms']) }
      : {},
    activeHeirloomIds: Array.isArray(state.activeHeirloomIds) ? [...state.activeHeirloomIds] : [],
    heirloomVaultIds: Array.isArray(state.heirloomVaultIds) ? [...state.heirloomVaultIds] : [],
    etalaseHeirloomIds: Array.isArray(state.etalaseHeirloomIds)
      ? [...state.etalaseHeirloomIds]
      : [],
    heirloomStageDoneMorningDay:
      typeof state.heirloomStageDoneMorningDay === 'number'
        ? state.heirloomStageDoneMorningDay
        : base.heirloomStageDoneMorningDay,
    scenarioRecords: isPlainObject(state.scenarioRecords)
      ? { ...(state.scenarioRecords as GameState['scenarioRecords']) }
      : {},
    unlockedScenarioChapters:
      Array.isArray(state.unlockedScenarioChapters) && state.unlockedScenarioChapters.length > 0
        ? [...state.unlockedScenarioChapters]
        : [...base.unlockedScenarioChapters],
    activeScenarioRunId:
      typeof state.activeScenarioRunId === 'string' ? state.activeScenarioRunId : null,
    personalRecords: isPlainObject(state.personalRecords)
      ? { ...(state.personalRecords as GameState['personalRecords']) }
      : {},
    ghostIndex: isPlainObject(state.ghostIndex)
      ? { ...(state.ghostIndex as GameState['ghostIndex']) }
      : {},
    ghostSettings: isPlainObject(state.ghostSettings)
      ? {
          ...base.ghostSettings,
          ...(state.ghostSettings as Partial<GameState['ghostSettings']>),
        }
      : { ...base.ghostSettings },
    closingRitualEnabled:
      typeof state.closingRitualEnabled === 'boolean'
        ? state.closingRitualEnabled
        : base.closingRitualEnabled,
    lastClosingLines: Array.isArray(state.lastClosingLines) ? [...state.lastClosingLines] : [],
    // Langkah migrasi v10 -> v11 (Fase 10 - Deepening Pass)
    shopTheme: typeof state.shopTheme === 'string' ? state.shopTheme : base.shopTheme,
    ambienceScore:
      typeof state.ambienceScore === 'number' && Number.isFinite(state.ambienceScore)
        ? state.ambienceScore
        : base.ambienceScore,
    lastOrderCleanliness:
      typeof state.lastOrderCleanliness === 'number' && Number.isFinite(state.lastOrderCleanliness)
        ? state.lastOrderCleanliness
        : base.lastOrderCleanliness,
    activeTargets: Array.isArray(state.activeTargets) ? [...state.activeTargets] : [],
    offeredTargetIds: Array.isArray(state.offeredTargetIds) ? [...state.offeredTargetIds] : [],
    completedTargetsTotal:
      typeof state.completedTargetsTotal === 'number' ? state.completedTargetsTotal : 0,
    ladderPoints: typeof state.ladderPoints === 'number' ? state.ladderPoints : 0,
    featureUnlocksSeen: Array.isArray(state.featureUnlocksSeen)
      ? [...state.featureUnlocksSeen]
      : [],
    masteryXp: isPlainObject(state.masteryXp)
      ? { ...(state.masteryXp as GameState['masteryXp']) }
      : {},
    equippedTechniques: isPlainObject(state.equippedTechniques)
      ? { ...(state.equippedTechniques as GameState['equippedTechniques']) }
      : {},
    secretVariantsFound: Array.isArray(state.secretVariantsFound)
      ? [...state.secretVariantsFound]
      : [],
    momentumStreak: typeof state.momentumStreak === 'number' ? state.momentumStreak : 0,
    workshopStyle:
      typeof state.workshopStyle === 'string'
        ? (state.workshopStyle as GameState['workshopStyle'])
        : null,
    workshopStyleRanks: isPlainObject(state.workshopStyleRanks)
      ? { ...(state.workshopStyleRanks as GameState['workshopStyleRanks']) }
      : {},
    toolLoadouts: isPlainObject(state.toolLoadouts)
      ? { ...(state.toolLoadouts as GameState['toolLoadouts']) }
      : {},
    unlockedToolMods: Array.isArray(state.unlockedToolMods) ? [...state.unlockedToolMods] : [],
    momenBersama: isPlainObject(state.momenBersama)
      ? {
          triggeredIds: Array.isArray(state.momenBersama.triggeredIds)
            ? [...state.momenBersama.triggeredIds]
            : [],
          choices: isPlainObject(state.momenBersama.choices)
            ? { ...(state.momenBersama.choices as Record<string, string>) }
            : {},
        }
      : { triggeredIds: [], choices: {} },
    crossScenesSeen: Array.isArray(state.crossScenesSeen) ? [...state.crossScenesSeen] : [],
    reactionHistory: Array.isArray(state.reactionHistory) ? [...state.reactionHistory] : [],
    wargaTetapVisited: Array.isArray(state.wargaTetapVisited)
      ? [...state.wargaTetapVisited]
      : [],
    epilogCache: isPlainObject(state.epilogCache)
      ? { ...(state.epilogCache as GameState['epilogCache']) }
      : {},
    priceHistory: isPlainObject(state.priceHistory)
      ? { ...(state.priceHistory as GameState['priceHistory']) }
      : {},
    backupSlotsMeta: Array.isArray(state.backupSlotsMeta) ? [...state.backupSlotsMeta] : [],
    // Langkah migrasi v11 -> v12 (Fase 11 - Shift Mingguan & Rahasia Gang)
    weeklyHistory: Array.isArray(state.weeklyHistory) ? [...state.weeklyHistory] : [],
    easterEggsFound: Array.isArray(state.easterEggsFound) ? [...state.easterEggsFound] : [],
    // Langkah migrasi v12 -> v13 (Fase 12 - Kasus Misteri, Rivalitas, Pameran, Foto & Pemanis)
    activeCases: Array.isArray(state.activeCases) ? [...state.activeCases] : [],
    casesSolved: Array.isArray(state.casesSolved) ? [...state.casesSolved] : [],
    detectiveXp: typeof state.detectiveXp === 'number' ? state.detectiveXp : 0,
    detectiveRank:
      typeof state.detectiveRank === 'number' && state.detectiveRank >= 1
        ? state.detectiveRank
        : 1,
    lastCaseOfferDay: typeof state.lastCaseOfferDay === 'number' ? state.lastCaseOfferDay : 0,
    rivalState: isPlainObject(state.rivalState)
      ? {
          ...base.rivalState,
          ...(state.rivalState as Partial<GameState['rivalState']>),
          recentPlayerQ: Array.isArray(state.rivalState.recentPlayerQ)
            ? [...state.rivalState.recentPlayerQ]
            : [],
          trophiesUnlocked: Array.isArray(state.rivalState.trophiesUnlocked)
            ? [...state.rivalState.trophiesUnlocked]
            : [],
          matchHistory: Array.isArray(state.rivalState.matchHistory)
            ? [...state.rivalState.matchHistory]
            : [],
        }
      : { ...base.rivalState },
    exhibitionState: isPlainObject(state.exhibitionState)
      ? {
          ...base.exhibitionState,
          ...(state.exhibitionState as Partial<GameState['exhibitionState']>),
          ribbonsEarned: Array.isArray(state.exhibitionState.ribbonsEarned)
            ? [...state.exhibitionState.ribbonsEarned]
            : [],
          history: Array.isArray(state.exhibitionState.history)
            ? [...state.exhibitionState.history]
            : [],
          completedPhotoRequests: Array.isArray(state.exhibitionState.completedPhotoRequests)
            ? [...state.exhibitionState.completedPhotoRequests]
            : [],
        }
      : { ...base.exhibitionState },
    photoAlbum: Array.isArray(state.photoAlbum)
      ? state.photoAlbum.slice(0, PHOTO_MODE_BALANCE.maxSavedPhotos)
      : [],
    skyEventsSeen: Array.isArray(state.skyEventsSeen) ? [...state.skyEventsSeen] : [],
    activeSkyEventId:
      typeof state.activeSkyEventId === 'string'
        ? (state.activeSkyEventId as GameState['activeSkyEventId'])
        : null,
    lastSkyEventDay: typeof state.lastSkyEventDay === 'number' ? state.lastSkyEventDay : 0,
    brewState: isPlainObject(state.brewState)
      ? {
          ...base.brewState,
          ...(state.brewState as Partial<GameState['brewState']>),
          recipesUnlocked:
            Array.isArray(state.brewState.recipesUnlocked) &&
            state.brewState.recipesUnlocked.length > 0
              ? [...state.brewState.recipesUnlocked]
              : [...base.brewState.recipesUnlocked],
          juaraVariants: Array.isArray(state.brewState.juaraVariants)
            ? [...state.brewState.juaraVariants]
            : [],
        }
      : { ...base.brewState },
    bautEvolution: isPlainObject(state.bautEvolution)
      ? {
          ...base.bautEvolution,
          ...(state.bautEvolution as Partial<GameState['bautEvolution']>),
          unlockedCostumes: Array.isArray(state.bautEvolution.unlockedCostumes)
            ? [...state.bautEvolution.unlockedCostumes]
            : [],
          unlockedTricks: Array.isArray(state.bautEvolution.unlockedTricks)
            ? [...state.bautEvolution.unlockedTricks]
            : [],
        }
      : { ...base.bautEvolution },
    dayPhase: isPlainObject(state.dayPhase)
      ? {
          ...base.dayPhase,
          ...(state.dayPhase as Partial<GameState['dayPhase']>),
          visitedLocationIds: Array.isArray(state.dayPhase.visitedLocationIds)
            ? [...state.dayPhase.visitedLocationIds]
            : [],
          activitiesCompletedToday: Array.isArray(state.dayPhase.activitiesCompletedToday)
            ? [...state.dayPhase.activitiesCompletedToday]
            : [],
          dayEventsSeenHistory: Array.isArray(state.dayPhase.dayEventsSeenHistory)
            ? [...state.dayPhase.dayEventsSeenHistory]
            : [],
          deliveriesDoneToday: Array.isArray(state.dayPhase.deliveriesDoneToday)
            ? [...state.dayPhase.deliveriesDoneToday]
            : [],
          preVisitedCustomerIdsTonight: Array.isArray(state.dayPhase.preVisitedCustomerIdsTonight)
            ? [...state.dayPhase.preVisitedCustomerIdsTonight]
            : [],
          eventsTriggeredTodayByLocation: isPlainObject(state.dayPhase.eventsTriggeredTodayByLocation)
            ? { ...state.dayPhase.eventsTriggeredTodayByLocation }
            : {},
          localStockOffers: isPlainObject(state.dayPhase.localStockOffers)
            ? { ...state.dayPhase.localStockOffers }
            : {},
        }
      : { ...base.dayPhase },
    layout: isPlainObject(state.layout)
      ? {
          ...base.layout,
          ...(state.layout as Partial<GameState['layout']>),
          unlockedRooms:
            Array.isArray(state.layout.unlockedRooms) && state.layout.unlockedRooms.length > 0
              ? [...state.layout.unlockedRooms]
              : [...base.layout.unlockedRooms],
          ownedFurnitureIds: Array.isArray(state.layout.ownedFurnitureIds)
            ? [...state.layout.ownedFurnitureIds]
            : [],
          placements: Array.isArray(state.layout.placements) ? [...state.layout.placements] : [],
          savedSlots:
            Array.isArray(state.layout.savedSlots) && state.layout.savedSlots.length === 3
              ? [...state.layout.savedSlots]
              : [null, null, null],
          historyPast: Array.isArray(state.layout.historyPast) ? [...state.layout.historyPast] : [],
          historyFuture: Array.isArray(state.layout.historyFuture)
            ? [...state.layout.historyFuture]
            : [],
          activeSynergyIdsSeen: Array.isArray(state.layout.activeSynergyIdsSeen)
            ? [...state.layout.activeSynergyIdsSeen]
            : [],
        }
      : { ...base.layout },
    examState: isPlainObject(state.examState)
      ? {
          ...base.examState,
          ...(state.examState as Partial<GameState['examState']>),
          records: isPlainObject(state.examState.records) ? { ...state.examState.records } : {},
          unlockedCertificates: Array.isArray(state.examState.unlockedCertificates)
            ? [...state.examState.unlockedCertificates]
            : [],
          teguhCommentsSeen: Array.isArray(state.examState.teguhCommentsSeen)
            ? [...state.examState.teguhCommentsSeen]
            : [],
        }
      : { ...base.examState },
    nightGuestState: isPlainObject(state.nightGuestState)
      ? {
          ...base.nightGuestState,
          ...(state.nightGuestState as Partial<GameState['nightGuestState']>),
          guestsMetIds: Array.isArray(state.nightGuestState.guestsMetIds)
            ? [...state.nightGuestState.guestsMetIds]
            : [],
          guestArcStages: isPlainObject(state.nightGuestState.guestArcStages)
            ? { ...state.nightGuestState.guestArcStages }
            : {},
          arsipSeberangUnlocked: Array.isArray(state.nightGuestState.arsipSeberangUnlocked)
            ? [...state.nightGuestState.arsipSeberangUnlocked]
            : [],
          guestHistory: Array.isArray(state.nightGuestState.guestHistory)
            ? [...state.nightGuestState.guestHistory]
            : [],
        }
      : { ...base.nightGuestState },
    researchState: isPlainObject(state.researchState)
      ? {
          ...base.researchState,
          ...(state.researchState as Partial<GameState['researchState']>),
          unlockedNodeIds: Array.isArray(state.researchState.unlockedNodeIds)
            ? [...state.researchState.unlockedNodeIds]
            : [],
          lockedExclusiveIds: Array.isArray(state.researchState.lockedExclusiveIds)
            ? [...state.researchState.lockedExclusiveIds]
            : [],
          completedNodeDays: isPlainObject(state.researchState.completedNodeDays)
            ? { ...state.researchState.completedNodeDays }
            : {},
          experimentsCompleted: Array.isArray(state.researchState.experimentsCompleted)
            ? [...state.researchState.experimentsCompleted]
            : [],
          unlockedSchemaIds: Array.isArray(state.researchState.unlockedSchemaIds)
            ? [...state.researchState.unlockedSchemaIds]
            : [],
          eurekaUnlockedIds: Array.isArray(state.researchState.eurekaUnlockedIds)
            ? [...state.researchState.eurekaUnlockedIds]
            : [],
        }
      : { ...base.researchState },
    festivalState: isPlainObject(state.festivalState)
      ? {
          ...base.festivalState,
          ...(state.festivalState as Partial<GameState['festivalState']>),
          completedFestivalIds: Array.isArray(state.festivalState.completedFestivalIds)
            ? [...state.festivalState.completedFestivalIds]
            : [],
          activitiesCompleted: Array.isArray(state.festivalState.activitiesCompleted)
            ? [...state.festivalState.activitiesCompleted]
            : [],
          unlockedDecorIds: Array.isArray(state.festivalState.unlockedDecorIds)
            ? [...state.festivalState.unlockedDecorIds]
            : [],
          unlockedTapeTrackIds: Array.isArray(state.festivalState.unlockedTapeTrackIds)
            ? [...state.festivalState.unlockedTapeTrackIds]
            : [],
        }
      : { ...base.festivalState },
    classState: isPlainObject(state.classState)
      ? {
          ...base.classState,
          ...(state.classState as Partial<GameState['classState']>),
          students: {
            stud_dimas: {
              ...base.classState.students.stud_dimas,
              ...(isPlainObject(state.classState.students?.stud_dimas)
                ? state.classState.students.stud_dimas
                : {}),
              approachesUsed: {
                ...base.classState.students.stud_dimas.approachesUsed,
                ...(isPlainObject(state.classState.students?.stud_dimas?.approachesUsed)
                  ? state.classState.students.stud_dimas.approachesUsed
                  : {}),
              },
            },
            stud_sinta: {
              ...base.classState.students.stud_sinta,
              ...(isPlainObject(state.classState.students?.stud_sinta)
                ? state.classState.students.stud_sinta
                : {}),
              approachesUsed: {
                ...base.classState.students.stud_sinta.approachesUsed,
                ...(isPlainObject(state.classState.students?.stud_sinta?.approachesUsed)
                  ? state.classState.students.stud_sinta.approachesUsed
                  : {}),
              },
            },
            stud_bayu: {
              ...base.classState.students.stud_bayu,
              ...(isPlainObject(state.classState.students?.stud_bayu)
                ? state.classState.students.stud_bayu
                : {}),
              approachesUsed: {
                ...base.classState.students.stud_bayu.approachesUsed,
                ...(isPlainObject(state.classState.students?.stud_bayu?.approachesUsed)
                  ? state.classState.students.stud_bayu.approachesUsed
                  : {}),
              },
            },
            stud_nisa: {
              ...base.classState.students.stud_nisa,
              ...(isPlainObject(state.classState.students?.stud_nisa)
                ? state.classState.students.stud_nisa
                : {}),
              approachesUsed: {
                ...base.classState.students.stud_nisa.approachesUsed,
                ...(isPlainObject(state.classState.students?.stud_nisa?.approachesUsed)
                  ? state.classState.students.stud_nisa.approachesUsed
                  : {}),
              },
            },
          },
          studentProjectsCompleted: Array.isArray(state.classState.studentProjectsCompleted)
            ? [...state.classState.studentProjectsCompleted]
            : [],
        }
      : { ...base.classState },
  };

  const completedHeirloomsCount = Object.values(mergedState.heirlooms ?? {}).filter(
    (h) => h.status === 'COMPLETED' || h.completedDay !== null
  ).length;
  const gangWarmthTotal = Object.values(mergedState.neighborhoodWarmth ?? {}).reduce(
    (sum, v) => sum + (typeof v === 'number' ? v : 0),
    0
  );
  mergedState.layout = convertLegacyDecorToLayout({
    existingLayout: state.layout,
    decorSlots: mergedState.decorSlots,
    ownedDecor: mergedState.ownedDecor,
    ownedUpgrades: mergedState.ownedUpgrades,
    etalaseHeirloomIds: mergedState.etalaseHeirloomIds,
    unlockedCertificates: mergedState.examState.unlockedCertificates,
    level: mergedState.level,
    starsWorkshop: mergedState.starsWorkshop,
    completedHeirloomsCount,
    gangWarmthTotal,
  });

  return {
    version: SAVE_VERSION,
    savedAt: raw.savedAt || new Date().toISOString(),
    state: mergedState,
  };
}

/**
 * Menghitung checksum integritas FNV-1a 32-bit hex dari string state canonical.
 */
export function computeSaveChecksum(stateJson: string): string {
  let hash = 0x811c9dc5;
  for (let i = 0; i < stateJson.length; i += 1) {
    hash ^= stateJson.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export function serializeSave(state: GameState): string {
  const checksum = computeSaveChecksum(JSON.stringify(state));
  const payload: SaveFile = {
    version: SAVE_VERSION,
    savedAt: new Date().toISOString(),
    checksum,
    state,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseAndValidateSave(jsonText: string): SaveValidationResult & {
  checksumMismatch?: boolean;
} {
  if (!jsonText || typeof jsonText !== 'string') {
    return { ok: false, error: 'Berkas save kosong.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, error: 'Format JSON tidak valid atau rusak.' };
  }

  if (!isPlainObject(parsed)) {
    return { ok: false, error: 'Struktur save bukan objek JSON.' };
  }

  const version = parsed.version;
  if (typeof version !== 'number' || !Number.isInteger(version) || version < 1) {
    return { ok: false, error: 'Versi save tidak dikenali.' };
  }

  if (version > SAVE_VERSION) {
    return {
      ok: false,
      error: `Versi save (${version}) lebih baru daripada aplikasi (v${SAVE_VERSION}).`,
    };
  }

  if (!isPlainObject(parsed.state)) {
    return { ok: false, error: 'Data state permainan tidak ditemukan.' };
  }

  if (typeof parsed.checksum === 'string' && parsed.checksum.length > 0) {
    const actualChecksum = computeSaveChecksum(JSON.stringify(parsed.state));
    if (actualChecksum !== parsed.checksum) {
      return {
        ok: false,
        checksumMismatch: true,
        error: 'Checksum integritas save tidak cocok (berkas rusak atau terpotong).',
      };
    }
  }

  const stateObj = parsed.state;
  const requiredNumbers: (keyof GameState)[] = ['day', 'money', 'reputation', 'clockMinutes'];
  for (const field of requiredNumbers) {
    if (typeof stateObj[field] !== 'number' || Number.isNaN(stateObj[field] as number)) {
      return { ok: false, error: `Field "${String(field)}" tidak valid.` };
    }
  }

  const validPhases = [
    'TITLE',
    'DAY_PHASE',
    'MORNING_PREP',
    'NIGHT_SHIFT',
    'DAILY_LEDGER',
    'ENDING',
  ];
  if (typeof stateObj.phase !== 'string' || !validPhases.includes(stateObj.phase)) {
    return { ok: false, error: 'Fase permainan pada save tidak valid.' };
  }

  if (!isPlainObject(stateObj.inventory)) {
    return { ok: false, error: 'Data stok komponen rusak.' };
  }

  const migrated = migrateSave(parsed as unknown as SaveFile);
  return { ok: true, save: migrated, originalVersion: version };
}

export function listBackupSlots(): SaveBackupSlot[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(BACKUP_SLOTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is SaveBackupSlot =>
        isPlainObject(item) &&
        typeof item.payloadJson === 'string' &&
        typeof item.checksum === 'string' &&
        typeof item.day === 'number' &&
        typeof item.phase === 'string'
    );
  } catch {
    return [];
  }
}

export function recordRollingBackup(
  state: GameState,
  reason: string,
  rawPreMigrationJson?: string
): BackupSlotMeta[] {
  const payloadJson = rawPreMigrationJson ?? serializeSave(state);
  let parsedStateForCheck: unknown = state;
  if (rawPreMigrationJson) {
    try {
      const p = JSON.parse(rawPreMigrationJson) as { state?: unknown };
      if (p && p.state) parsedStateForCheck = p.state;
    } catch {
      parsedStateForCheck = state;
    }
  }
  const checksum = computeSaveChecksum(JSON.stringify(parsedStateForCheck));
  const entry: SaveBackupSlot = {
    slotIndex: 1,
    savedAt: new Date().toISOString(),
    reason,
    day: state.day,
    phase: state.phase,
    checksum,
    payloadJson,
  };

  if (typeof localStorage === 'undefined') {
    return [
      {
        slotIndex: 1,
        savedAt: entry.savedAt,
        reason: entry.reason,
        day: entry.day,
        phase: entry.phase,
        checksum: entry.checksum,
      },
    ];
  }

  const prev = listBackupSlots();
  const top = prev[0];
  if (top && top.checksum === checksum && top.reason === reason) {
    return prev.map(({ payloadJson: _p, ...meta }, idx) => ({ ...meta, slotIndex: idx + 1 }));
  }

  const nextSlots = [entry, ...prev].slice(0, MAX_BACKUP_SLOTS).map((slot, idx) => ({
    ...slot,
    slotIndex: idx + 1,
  }));

  try {
    localStorage.setItem(BACKUP_SLOTS_STORAGE_KEY, JSON.stringify(nextSlots));
  } catch {
    // Jika kuota penuh, pangkas slot paling lama dan coba simpan 1 terbaru saja
    try {
      localStorage.setItem(BACKUP_SLOTS_STORAGE_KEY, JSON.stringify([nextSlots[0]]));
    } catch {
      // Abaikan bila private storage memblokir
    }
  }

  return nextSlots.map(({ payloadJson: _p, ...meta }) => meta);
}

export function restoreBackupSlot(slotIndex: number): {
  ok: boolean;
  state?: GameState;
  error?: string;
} {
  const slots = listBackupSlots();
  const found = slots.find((s) => s.slotIndex === slotIndex) ?? slots[slotIndex - 1];
  if (!found) {
    return { ok: false, error: 'Slot backup tidak ditemukan.' };
  }
  const validated = parseAndValidateSave(found.payloadJson);
  if (!validated.ok || !validated.save) {
    return { ok: false, error: validated.error ?? 'Backup tidak valid atau rusak.' };
  }
  if (typeof localStorage !== 'undefined') {
    try {
      localStorage.setItem(STORAGE_KEY, serializeSave(validated.save.state));
    } catch {
      // Tetap kembalikan state hasil pemulihan ke memori
    }
  }
  clearQuarantinedCorruptSave();
  return { ok: true, state: validated.save.state };
}

export function saveStateToLocalStorage(
  state: GameState,
  opts?: { backupReason?: string; forceOverwrite?: boolean }
): boolean {
  if (typeof localStorage === 'undefined') return false;
  if (state.activeScenarioRunId) return false;
  if (corruptSaveOverwriteBlocked && !opts?.forceOverwrite) return false;
  if (opts?.forceOverwrite) {
    clearQuarantinedCorruptSave();
  }
  try {
    if (state.phase !== 'TITLE' && !state.dailyShiftState?.active) {
      const top = listBackupSlots()[0];
      if (!top || top.day !== state.day || top.phase !== state.phase || opts?.backupReason) {
        recordRollingBackup(
          state,
          opts?.backupReason ?? `H${state.day} · ${state.phase}`
        );
      }
    }
    localStorage.setItem(STORAGE_KEY, serializeSave(state));
    return true;
  } catch {
    return false;
  }
}

/**
 * Memigrasikan save kunci lama (korslet_kenangan_save_v1) sekali ke kunci baru
 * tanpa menghapus salinan lama agar kompatibilitas mundur tetap aman.
 */
export function migrateLegacySaveStorageIfNeeded(): boolean {
  if (typeof localStorage === 'undefined') return false;
  try {
    const existingNew = localStorage.getItem(STORAGE_KEY);
    if (existingNew) return false;
    const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!legacyRaw) return false;
    const rawParsed = JSON.parse(legacyRaw) as { version?: number };
    const validated = parseAndValidateSave(legacyRaw);
    if (!validated.ok || !validated.save) return false;
    if (typeof rawParsed?.version === 'number' && rawParsed.version < SAVE_VERSION) {
      recordRollingBackup(validated.save.state, `Pre-Migrasi v${rawParsed.version}`, legacyRaw);
    }
    localStorage.setItem(STORAGE_KEY, serializeSave(validated.save.state));
    return true;
  } catch {
    return false;
  }
}

export function hasAnySavedGameInStorage(): boolean {
  if (typeof localStorage === 'undefined') return false;
  return Boolean(
    localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY)
  );
}

export function inspectStoredSaveStatus(): {
  status: 'EMPTY' | 'OK' | 'CORRUPT';
  error?: string;
  rawCorruptText?: string;
  state?: GameState;
  version?: number;
  backupSlots: SaveBackupSlot[];
} {
  const backupSlots = listBackupSlots();
  if (typeof localStorage === 'undefined') {
    return { status: 'EMPTY', backupSlots };
  }
  const raw = localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
  if (!raw) {
    const quarantined = getQuarantinedCorruptSave();
    if (quarantined) {
      corruptSaveOverwriteBlocked = true;
      return {
        status: 'CORRUPT',
        error: 'Save utama hilang setelah terdeteksi rusak; salinan karantina tersedia untuk diekspor.',
        rawCorruptText: quarantined,
        backupSlots,
      };
    }
    return { status: 'EMPTY', backupSlots };
  }
  const validated = parseAndValidateSave(raw);
  if (!validated.ok || !validated.save) {
    corruptSaveOverwriteBlocked = true;
    quarantineCorruptSavePayload(raw);
    return {
      status: 'CORRUPT',
      error: validated.error ?? 'Save lokal rusak atau tidak lengkap.',
      rawCorruptText: raw,
      backupSlots,
    };
  }
  return {
    status: 'OK',
    state: validated.save.state,
    version: validated.save.version,
    backupSlots,
  };
}

export function loadStateFromLocalStorage(): GameState | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    migrateLegacySaveStorageIfNeeded();
    const raw =
      localStorage.getItem(STORAGE_KEY) ?? localStorage.getItem(LEGACY_STORAGE_KEY);
    if (!raw) return null;
    const rawObj = JSON.parse(raw) as { version?: number };
    const validated = parseAndValidateSave(raw);
    if (!validated.ok || !validated.save) {
      corruptSaveOverwriteBlocked = true;
      quarantineCorruptSavePayload(raw);
      return null;
    }
    if (typeof rawObj?.version === 'number' && rawObj.version < SAVE_VERSION) {
      recordRollingBackup(validated.save.state, `Pre-Migrasi v${rawObj.version}`, raw);
    }
    return validated.save.state;
  } catch {
    return null;
  }
}

export function clearLocalStorageSave(): void {
  clearQuarantinedCorruptSave();
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Abaikan error storage bila private mode memblokir
  }
}
