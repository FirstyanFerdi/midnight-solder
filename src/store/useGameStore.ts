import { create } from 'zustand';
import { PersistStorage, StorageValue, persist } from 'zustand/middleware';
import {
  AUTO_COMPLETE_BALANCE,
  COMMISSION_BALANCE,
  CRAFTING_BALANCE,
  DAILY_SHIFT_BALANCE,
  DAY_PHASE_BALANCE,
  DEFAULT_KEYBINDINGS,
  DIFFICULTY_PRESETS,
  ECONOMY_BALANCE,
  FLEA_MARKET_BALANCE,
  FOCUS_BALANCE,
  GANG_WARMTH_BALANCE,
  HEIRLOOM_BALANCE,
  INTERVIEW_BALANCE,
  JUNK_BIN_BALANCE,
  LAYOUT_BALANCE,
  LEGACY_SCENARIO_BACKUP_KEY,
  LEGACY_SHIFT_BACKUP_KEY,
  LEGACY_STORAGE_KEY,
  MAILBOX_BALANCE,
  MARKET_BALANCE,
  MIXTAPE_BALANCE,
  MYSTERY_CASE_BALANCE,
  NG_PLUS_BALANCE,
  NIGHT_GUEST_BALANCE,
  PART_QUALITY_SCORES,
  REGISTERED_MINI_GAME_TYPES,
  RESEARCH_BALANCE,
  SAVE_VERSION,
  SCENARIO_BACKUP_KEY,
  SHIFT_BACKUP_KEY,
  STORAGE_KEY,
  STORY_BALANCE,
  TIME_BALANCE,
  WEEKEND_BALANCE,
  WORKBENCH_BALANCE,
} from '../data/balance';
import { COMPONENT_CATALOG } from '../data/components';
import { AchievementDefinition } from '../data/achievements';
import { getCustomerProfile } from '../data/customers';
import { DECOR_BY_ID, PRESTIGE_SHOP_ITEMS } from '../data/decorations';
import {
  FURNITURE_BY_ID,
  LEGACY_DECOR_TO_FURNITURE_ID,
  LEGACY_UPGRADE_TO_FURNITURE_ID,
} from '../data/furniture';
import { DAY_EVENTS_BY_ID } from '../data/dayEvents';
import { pickNextTeguhArcNode } from '../data/dialogue/teguh';
import { pickNextLarasArcNode } from '../data/dialogue/laras';
import { EXAM_BY_ID } from '../data/exams';
import { pickTeguhExamComment } from '../data/teguhComments';
import { compareTechnicianTitles, computeExamScore } from '../engine/ExamEngine';
import {
  buildDayHangoutOutcome,
  buildDayPhotoPayload,
  buildDaySummaryLog,
  canSpendDaySlot,
  computeDayDeliveryReward,
  computeDayNeighborHelpReward,
  computeLocalShopPrice,
  consumeDaySlot,
  DAY_LOCATION_TO_GANG_SPOT,
  initializeDayPhaseForDay,
  rollDayEventForLocation,
  visitDayLocation,
} from '../engine/DayPhaseEngine';
import { rollScavengeLoot, ScavengeVariantId } from '../engine/games/ScavengeEngine';
import {
  applyPresetToOwnedLayout,
  autoArrangeLayout,
  decodeLayoutCode,
  evaluateLayoutSynergies,
  getUnlockedWorkshopRooms,
  placeFurnitureInLayout,
  redoLayoutEdit,
  removeFurnitureFromLayout,
  rotateFurnitureInLayout,
  sanitizeLayoutPlacements,
  undoLayoutEdit,
} from '../engine/LayoutEngine';
import { STORY_DIALOGUES } from '../data/dialogue';
import { NIGHT_CARDS_BY_ID } from '../data/nightCards';
import { STORY_CALENDAR } from '../data/storyCalendar';
import { STORY_FLAGS } from '../data/storyFlags';
import { PERKS_BY_ID } from '../data/perks';
import { UPGRADES } from '../data/upgrades';
import {
  activateBlackout,
  applyBlackoutSuccess,
  applyBlackoutTimeout,
  scheduleBlackoutForNight,
  shouldTriggerBlackoutNow,
  tickBlackoutTimer,
} from '../engine/BlackoutEngine';
import { evaluateAchievements } from '../engine/AchievementEngine';
import { evaluateAdaptiveDifficulty } from '../engine/AdaptiveEngine';
import {
  pickNextNightEvent,
  resolveNightEventChoice as resolveEventChoiceDef,
  shouldTriggerNightEventNow,
} from '../engine/EventDirector';
import {
  applySpotWarmth,
  computeNeighborhoodBonuses,
  getTotalGangWarmth,
} from '../engine/NeighborhoodEngine';
import { computeLiveAmbience } from '../engine/AmbienceEngine';
import { composeEpilogue, composeOneSeasonLaterEpilogue } from '../engine/EndingEngine';
import { pickEligibleMomenOrCrossScene } from '../engine/MomenEngine';
import { pickContextualReaction } from '../engine/ReactionsEngine';
import { composeTemplateText } from '../engine/TemplateText';
import {
  createActiveTargetItem,
  drawTargetOffers,
  getCurrentLadderRank,
  getTargetTemplateById,
  getUnlockedLadderCosmetics,
  syncTargetsCompletion,
} from '../engine/TargetEngine';
import { FEATURE_UNLOCK_BY_ID } from '../data/featureUnlocks';
import { SHOP_THEMES_BY_ID } from '../data/themes';
import {
  formatRadioCaption,
  isRadioStationAvailable,
  selectNextRadioSegment,
} from '../engine/RadioEngine';
import { GANG_SPOTS_BY_ID } from '../data/neighborhood';
import { COSMETICS_BY_ID } from '../data/cosmetics';
import { reorderToolLayout } from '../engine/CosmeticEngine';
import { DEVICES } from '../data/devices';
import {
  computeInternActiveBonuses,
  INTERN_TASKS,
  isInternEligible,
  pickNextDimasArcNode,
  runInternEveningShift,
} from '../engine/InternEngine';
import { SEASONS_BY_ID } from '../data/seasons';
import {
  advanceSeasonAfterNight,
  getSeasonStoryNodeForNight,
  getSeasonWeatherForNight,
  isSeasonsModeUnlocked,
  startSeasonRun,
} from '../engine/SeasonEngine';
import { drawNightCardOffers, getNightCardModifiers } from '../engine/CardEngine';
import { computeDecorBuffs, equipDecorItem } from '../engine/DecorEngine';
import {
  buildDailyShiftSetup,
  buildWeeklyShiftSetup,
  computeDailyShiftScore,
  formatDailyShiftShareCode,
  formatDateKey,
  formatWeekKey,
  formatWeeklyShiftShareCode,
  recordDailyShiftEntry,
  recordWeeklyShiftEntry,
} from '../engine/DailyShiftEngine';
import {
  evaluatePassiveEasterEggs,
  tryTriggerActionEasterEgg,
} from '../engine/EasterEggEngine';
import {
  activateHeirloomFromVault,
  canStartHeirloomStage,
  computeHeirloomPassiveFocusBonus,
  pickEligibleHeirloomToUnlock,
  recordHeirloomStageOutcome,
  resetHeirloomNightRetries,
  unlockHeirloomToVault,
} from '../engine/HeirloomEngine';
import { buildGhostRecordKey } from '../engine/GhostEngine';
import { clearGhostVault, saveGhostRunToStorage } from '../engine/GhostStorage';
import { appendClosingLineHistory, selectClosingLine } from '../engine/ClosingRitualEngine';
import { getHeirloomById } from '../data/heirlooms';
import {
  applyScenarioRulesToOrder,
  buildScenarioSandboxState,
  computeUpdatedUnlockedChapters,
  evaluateScenarioStars,
  extractScenarioModifiers,
  ScenarioStarResult,
} from '../engine/ScenarioEngine';
import {
  getScenarioById,
  SCENARIO_CHAPTER_META,
  SCENARIOS_CATALOG,
} from '../data/scenarios';
import {
  performBautTrick,
  petCatBaut,
  stepCatState,
  syncBautEvolutionProgress,
  tryPickCatObservation,
} from '../engine/CatEngine';
import {
  buildBrewBuffEffect,
  gradeBrewAccuracy,
} from '../engine/games/BrewEngine';
import {
  evaluateOrderChallenge,
  rollOrderChallenge,
} from '../engine/ChallengeEngine';
import { evaluateMutatorRewardBonus, rollOrderMutator } from '../engine/MutatorEngine';
import { computeSalvageLootBonus } from '../engine/games/TweezerSalvageEngine';
import { CLASSIC_MODULE_TYPES } from '../data/deviceModules';
import {
  addFlowPartial,
  getNextDayStartingFlow,
  updateFlowLevel,
} from '../engine/FlowEngine';
import {
  buildInterviewQuestionPool,
  DiagnosticGuessEvaluation,
  evaluateDiagnosticGuess,
  resolveInterviewQuestionAnswer,
} from '../engine/InterviewEngine';
import {
  applyCosmeticModToItem,
  computeEquippedCraftBuffs,
  computeUnlockedBlueprints,
  consumeMaterialsForBlueprint,
  CRAFT_MOD_CATALOG,
  CraftGiftOutcome,
  evaluateCraftGiftOutcome,
  evaluateCraftOutcome,
  pickDisplayShelfBuyerMatch,
  placeItemOnDisplayShelf,
  removeItemFromDisplayShelf,
  toggleCraftBuffSelection,
} from '../engine/CraftingEngine';
import { BLUEPRINTS_BY_ID } from '../data/blueprints';
import { MAIN_CAST_INTERVIEW_HOOKS } from '../data/interviews';
import {
  canEnqueueCustomer,
  createOrderFromDevice,
  createQueueCustomer,
  generateDailyArrivals,
  getGameMinutesPerRealSecond,
  tickPatienceQueue,
} from '../engine/DayScheduler';
import {
  calculateDailyElectricity,
  calculateLandlordLoanDebt,
  calculateRentDue,
  calculateRepairPayout,
  findAdvanceHelpCandidate,
  RepairPayoutResult,
} from '../engine/EconomyEngine';
import {
  disassembleJunkItem,
  generateDailyJunkBin,
  generateDailyMarketPrices,
} from '../engine/MarketEngine';
import {
  generateFleaMarketState,
  MysteryBoxOutcome,
  openMysteryBox,
  rollVendorMission,
} from '../engine/FleaMarketEngine';
import { FLEA_VENDORS_BY_ID } from '../data/vendors';
import { evaluateMemoryUnlocks } from '../engine/MemoryEngine';
import {
  clearLocalStorageSave,
  createInitialGameState,
  isCorruptSaveOverwriteBlocked,
  migrateLegacySaveStorageIfNeeded,
  parseAndValidateSave,
  quarantineCorruptSavePayload,
  recordRollingBackup,
  restoreBackupSlot,
  saveStateToLocalStorage,
  serializeSave,
  setCorruptSaveOverwriteBlocked,
} from '../engine/SaveManager';
import { SoundEngine } from '../engine/SoundEngine';
import {
  appendTelemetryEntry,
  buildNightTelemetryEntry,
  createEmptyTelemetryAccumulator,
  recordFocusTelemetry,
  recordOrderTelemetry,
  serializeTelemetryLogs,
} from '../engine/TelemetryEngine';
import {
  applyXpAward,
  calculateRepairXp,
  respecAllPerks,
  upgradePerkRank,
} from '../engine/LevelEngine';
import {
  computeAllMasteryStars,
  computeGasTerusOutcome,
  computeModuleMasteryRank,
  computeModuleMasteryXpGain,
  computePracticeXpAward,
  evaluateMomentumStep,
  evaluateSecretVariantUnlock,
  evaluateUnlockedToolSkins,
  getDailySpotlightModule,
  getMomentumMultiplier,
  isTechniqueUnlockedForModule,
  TOOL_SKIN_CATALOG,
} from '../engine/MasteryEngine';
import {
  getSecretVariantForModule,
} from '../data/techniques';
import {
  computeAutoCompleteModuleAccuracy,
  findNextPendingOrderId,
  isOrderAutoCompleteEligible,
} from '../engine/AutoCompleteEngine';
import { getWorkshopStyleById } from '../data/workshopStyles';
import { appendPriceHistory } from '../engine/MarketTrendEngine';
import {
  computeUnlockedToolMods,
  incrementToolUsageCount,
  renameToolInLoadout,
  resolveTechniqueById,
  toggleToolModInLoadout,
} from '../engine/WorkshopStyleEngine';
import { evaluateGenericCustomerLoyalty } from '../engine/LoyaltyEngine';
import { applyEffects, evaluateEnding, resolveDialogue } from '../engine/StoryEngine';
import { isTutorialPracticeMode } from '../engine/TutorialEngine';
import { getEffectiveStats } from '../engine/UpgradeEngine';
import {
  computeClassPassiveBonuses,
  runNightClassSession,
  runStudentExamSimulation,
} from '../engine/ClassEngine';
import {
  advanceFestivalForMorning,
  completeFestivalActivity,
  contributeFestivalBoard,
  finishFestivalAndBuildOutcome,
  pickNextFestivalMemoryIds,
  startFestival,
} from '../engine/FestivalEngine';
import { FESTIVALS_BY_ID } from '../data/festivals';
import { RESEARCH_EXPERIMENTS_BY_ID, RESEARCH_NODES_BY_ID, ResearchExperimentSpec } from '../data/research';
import {
  awardResearchResources,
  completeResearchExperiment,
  respecResearchTree,
  startResearchExperiment,
  unlockResearchNode,
} from '../engine/ResearchEngine';
import {
  getWeatherForDay,
  isWeekendNight,
  shouldTriggerWeekendSnack,
} from '../engine/WeatherEngine';
import { COMMISSIONS_BY_ID } from '../data/commissions';
import {
  calculateCommissionPayout,
  calculateDesignCost,
  computeCommissionSatisfaction,
  createRevisionOrder,
  evaluateCommissionModulesOutcome,
} from '../engine/CommissionEngine';
import {
  decodeMixtapeCode,
  encodeMixtapeCode,
  evaluateTapeTasteMatch,
} from '../engine/MixtapeEngine';
import { getTapeTasteProfile } from '../data/tapeTaste';
import { LETTERS_BY_ID, LETTERS_CATALOG } from '../data/letters';
import {
  deliverDueLettersForMorning,
  markAllLettersReadCalmly,
  openMailboxLetter,
  scheduleMatchingLetterForTrigger,
} from '../engine/MailboxEngine';
import { MEMORIES_BY_ID } from '../data/memories';
import { MYSTERY_CASES_BY_ID } from '../data/cases';
import {
  evaluateRivalMatchOutcome,
  pickNextJarotArcNode,
} from '../engine/RivalEngine';
import { evaluateExhibitionShow } from '../engine/ExhibitionEngine';
import { rollSkyEventForNight } from '../engine/SkyEventEngine';
import {
  getNextNightGuestActStage,
  getNightGuestById,
  getNightGuestDisplayCopy,
  pickEligibleNightGuest,
  shouldTriggerNightGuestTonight,
} from '../engine/NightGuestEngine';
import { getFeaturedPhotoIdSet, savePhotoBlob } from '../engine/PhotoStorage';
import { evaluatePhotoRequests } from '../engine/PhotoTagger';
import {
  activateTrialAndErrorFallback,
  computeDetectiveRank,
  createActiveMysteryCase,
  getDetectiveRankTitle,
  investigateCaseWithTool,
  matchCaseAudioClue,
  submitCaseDeduction,
  toggleEliminateHypothesis,
  togglePinHypothesis,
} from '../engine/CaseEngine';
import {
  CaseAudioHintId,
  CaseToolId,
  ClassStudentId,
  ClassTeachApproach,
  ComponentKey,
  CommissionDesignDraft,
  CommissionOrder,
  CustomMixtape,
  DayLocationId,
  DecorSlot,
  DiagnosticGuessCategory,
  DifficultyPreset,
  ExamGrade,
  ExamTierId,
  FestivalId,
  GameSettings,
  GameState,
  InterviewAnswerEntry,
  InterviewQuestionId,
  MemoryFragment,
  MiniGameResult,
  MiniGameType,
  MixtapeParams,
  BrewVariantId,
  ExhibitionResultEntry,
  ExhibitionSlotItem,
  PhotoMetadata,
  RivalMatchRecord,
  RivalRoundComparison,
  RivalStyleProfile,
  MixtapeStickerId,
  MusicTrackId,
  PerkId,
  PlacedFurnitureItem,
  QueueCustomer,
  RepairOrder,
  ShopThemeId,
  TutorialProgress,
  UpgradeId,
  ViewMode,
  WeatherType,
  WorkbenchTool,
  WorkshopLayoutState,
  WorkshopRoomId,
  WorkshopStyleId,
} from '../types/game';
import { clamp } from '../utils/math';
import { createSeededRng } from '../utils/rng';

export interface TransientFeedback {
  id: number;
  message: string;
  tone: 'info' | 'success' | 'warn' | 'error';
  shake?: boolean;
}

export interface ActiveInterviewSession {
  queueId: string;
  deviceId: string;
  customerId: string;
  pool: InterviewAnswerEntry[];
  askedIds: InterviewQuestionId[];
  answers: InterviewAnswerEntry[];
  revealedModules: MiniGameType[];
  revealedParts: ComponentKey[];
  guess?: DiagnosticGuessCategory;
  guessEval?: DiagnosticGuessEvaluation;
  storyDetailLines?: string[];
}

export interface GameActions {
  selectedTool: WorkbenchTool;
  activeQueueCustomerId: string | null;
  activeInterview: ActiveInterviewSession | null;
  lastPayoutPreview: RepairPayoutResult | null;
  rentSettledForDay: number | null;
  feedback: TransientFeedback | null;
  activeMemoryToast: MemoryFragment | null;
  newMemoriesTonight: MemoryFragment[];
  activeAchievementToast: AchievementDefinition | null;
  lastScenarioOutcome: {
    scenarioId: string;
    result: ScenarioStarResult;
    durationMs: number;
    newlyUnlockedChapter: import('../types/game').ScenarioChapterId | null;
  } | null;
  closingRitualActive: boolean;
  hasSavedProgress: () => boolean;
  startNewGame: (preset?: DifficultyPreset) => void;
  startNewGamePlus: () => void;
  continueSavedGame: () => void;
  setViewMode: (viewMode: ViewMode) => void;
  toggleViewMode: () => void;
  togglePause: () => void;
  setSelectedTool: (tool: WorkbenchTool) => void;
  selectOrder: (orderId: string | null) => void;
  updateSettings: (partial: Partial<GameSettings>) => void;
  updateKeyBinding: (
    target: 'toggleView' | 'pause' | 'menu' | { toolIndex: number },
    key: string
  ) => void;
  resetKeyBindings: () => void;
  buyComponent: (key: ComponentKey) => boolean;
  buyUpgrade: (upgradeId: UpgradeId) => boolean;
  buyJunkItem: (junkId: string) => boolean;
  ensureFleaMarketToday: () => void;
  applyMarketListingBargain: (
    listingId: string,
    finalPrice: number,
    discountRate: number,
    closedWithoutDeal: boolean
  ) => void;
  buyFleaMarketListing: (listingId: string) => {
    ok: boolean;
    mysteryResult?: MysteryBoxOutcome;
  };
  acceptOrCompleteVendorMission: (vendorId: string) => {
    action: 'ACCEPTED' | 'COMPLETED' | 'INSUFFICIENT' | 'NONE';
    message: string;
  };
  recordVendorRumorRead: (rumorText: string) => void;
  completeCraftProject: (
    blueprintId: string,
    moduleAccuracies: readonly number[]
  ) => import('../types/game').CraftedItem | null;
  placeCraftOnDisplayShelf: (craftedUid: string) => boolean;
  removeCraftFromDisplayShelf: (craftedUid: string) => void;
  applyCraftMod: (
    craftedUid: string,
    mod: import('../types/game').CraftModId
  ) => boolean;
  toggleEquipCraftBuff: (blueprintId: string) => boolean;
  giftCraftedItemToCustomer: (
    craftedUid: string,
    queueId: string
  ) => (CraftGiftOutcome & { dialogueLines?: string[] }) | null;
  resolveNightEventChoice: (choiceId: string) => void;
  dismissNightEvent: () => void;
  interactNeighborhoodSpot: (spotId: import('../types/game').GangSpotId) => boolean;
  toggleRadioActive: () => void;
  selectRadioStation: (stationId: import('../types/game').RadioStationId) => boolean;
  advanceRadioSegment: () => void;
  recruitOrResumeIntern: () => boolean;
  dismissInternSoftly: () => void;
  setInternTask: (taskId: import('../types/game').InternTaskId) => void;
  startSeason: (seasonId: import('../types/game').SeasonId) => boolean;
  buyOrEquipCosmetic: (cosmeticId: string) => boolean;
  updateCosmeticColor: (
    field: 'hairColor' | 'jacketColor' | 'hatColor',
    hex: string
  ) => void;
  moveToolLayoutItem: (index: number, direction: 'LEFT' | 'RIGHT') => void;
  resetToolLayout: () => void;
  syncUnlockedBlueprints: () => void;
  disassembleOwnedJunk: (
    junkId: string,
    interactiveSalvage?: {
      accuracy: number;
      flawless: boolean;
      skipped?: boolean;
    }
  ) => { parts: ComponentKey[]; rareFound: boolean; bonusPartsAdded?: number } | null;
  drinkBeverage: (kind: 'TEA' | 'COFFEE' | 'FREE_TUBRUK') => boolean;
  openShopNightShift: () => void;
  resolveBlackoutBackupSwitch: () => void;
  tickNightShift: (deltaRealSeconds: number) => void;
  openCustomerInspection: (queueId: string) => void;
  askInterviewQuestion: (
    queueId: string,
    questionId: InterviewQuestionId
  ) => InterviewAnswerEntry | null;
  submitInterviewGuess: (
    queueId: string,
    guess: DiagnosticGuessCategory
  ) => DiagnosticGuessEvaluation | null;
  cancelCustomerInteraction: () => void;
  acceptCustomerOrder: (mode: 'NOW' | 'CARRY_OVER' | 'NEGO') => void;
  rejectCustomerOrder: () => void;
  startHandoverForCustomer: (queueId: string) => void;
  completeHandover: () => void;
  triggerStoryScene: (nodeId: string) => void;
  advanceStoryNode: (choiceId?: string) => void;
  removeScrewOnSelected: () => void;
  cleanDustOnSelected: (amount?: number) => void;
  diagnoseModuleOnSelected: (moduleId: string) => { falseReading: boolean };
  completeSolderingModule: (
    moduleId: string,
    accuracyScore: number,
    usedTin: boolean
  ) => void;
  recordSolderOverheat: () => void;
  consumeSolderTin: () => boolean;
  recordComponentSwapError: () => void;
  completeComponentSwapModule: (
    moduleId: string,
    accuracyScore: number,
    usedPartKey: ComponentKey,
    isScrap: boolean,
    isRare?: boolean
  ) => void;
  completeCircuitRouteModule: (
    moduleId: string,
    accuracyScore: number,
    cellsUsed: number,
    useScrapFallback: boolean
  ) => void;
  completeOscilloscopeModule: (moduleId: string, accuracyScore: number) => void;
  completeModuleWithResult: (
    moduleId: string,
    result: import('../types/game').MiniGameResult,
    options?: {
      usedPartKey?: ComponentKey | 'rarePart';
      partQuality?: number;
      preservePartMeta?: boolean;
    }
  ) => void;
  runPowerTestOnSelected: () => void;
  autoCompleteSelectedOrder: () => boolean;
  selectNextActiveOrder: () => boolean;
  closeShopToLedger: () => void;
  payRentNormal: () => void;
  takeLandlordLoan: () => void;
  acceptCustomerAdvanceHelp: () => void;
  failDay14Rent: () => void;
  finishDay14ToEnding: () => void;
  enterEndlessMode: () => void;
  proceedToNextDay: () => void;
  saveAndExitToTitle: () => void;
  exportSaveJson: () => string;
  importSaveJson: (jsonText: string) => { ok: boolean; error?: string };
  restoreFromBackupSlot: (slotIndex: number) => boolean;
  petCat: () => { rewarded: boolean; line: string | null };
  advanceCatBehavior: (lightningOrThunder?: boolean) => string | null;
  syncTutorialProgress: (progress: TutorialProgress) => void;
  skipTutorial: () => void;
  replayTutorial: () => void;
  markHintSeen: (hintId: string) => void;
  upgradePerk: (perkId: PerkId) => boolean;
  respecPerks: () => void;
  selectMusicTrack: (trackId: MusicTrackId) => boolean;
  buyAndEquipDecor: (itemId: string) => boolean;
  equipDecorToSlot: (slot: DecorSlot, itemId: string | null) => boolean;
  setShopTheme: (themeId: ShopThemeId) => void;
  buyPrestigeItem: (prestigeId: string) => boolean;
  selectNightCard: (cardId: string) => void;
  setDifficultyPreset: (preset: DifficultyPreset) => void;
  setAdaptiveDifficulty: (enabled: boolean) => void;
  setMutatorsEnabled: (enabled: boolean) => void;
  setAdaptiveModuleDifficulty: (enabled: boolean) => void;
  markModuleSeen: (moduleType: string) => void;
  recordPracticeResult: (moduleType: string, result: import('../types/game').MiniGameResult) => void;
  startDailyShift: (dateOrWeekKey?: string, mode?: 'DAILY' | 'WEEKLY') => void;
  exitDailyShiftToTitle: () => void;
  // Fase 8: Pesanan Khusus
  acceptCommissionBrief: (
    queueId: string,
    briefId: string,
    negotiatedBonus: boolean
  ) => boolean;
  declineCommissionBrief: (queueId: string) => void;
  askCommissionClarification: (commissionId: string, questionIdx: number) => boolean;
  startCommissionDesign: (commissionId: string, design: CommissionDesignDraft) => boolean;
  recordCommissionModuleResult: (
    commissionId: string,
    stepIndex: number,
    result: MiniGameResult
  ) => { done: boolean; order: CommissionOrder | null };
  deliverCommissionOrder: (
    commissionId: string
  ) => {
    payout: ReturnType<typeof calculateCommissionPayout>;
    stars: 1 | 2 | 3 | 4 | 5;
  } | null;
  startFreeCommissionRevision: (commissionId: string) => boolean;
  // Fase 8: Mixtape Maker
  saveCustomMixtape: (input: {
    id?: string;
    title: string;
    labelColor: string;
    stickerId: MixtapeStickerId;
    params: MixtapeParams;
  }) => CustomMixtape | null;
  selectActiveCustomTape: (tapeId: string | null) => void;
  renameCustomMixtape: (tapeId: string, newTitle: string) => void;
  deleteCustomMixtape: (tapeId: string) => void;
  importMixtapeFromCode: (
    rawCode: string,
    customTitle?: string
  ) => { ok: boolean; tape?: CustomMixtape; error?: string };
  giftTapeToCustomer: (
    tapeId: string,
    queueId: string
  ) => {
    score: number;
    affinityGain: number;
    reactionLine: string;
    dialogueLines: string[];
  } | null;
  // Fase 8: Kotak Surat
  openMailLetter: (itemId: string) => void;
  claimMailAttachment: (itemId: string) => boolean;
  replyToMailLetter: (itemId: string, replyId: string) => boolean;
  markAllMailReadLater: () => void;
  // Fase 9: Restorasi Pusaka
  unlockHeirloom: (heirloomId: string) => boolean;
  activateHeirloom: (heirloomId: string) => boolean;
  startHeirloomStageCost: (
    heirloomId: string,
    mode: 'MORNING' | 'NIGHT' | 'RETRY_FREE',
    stageIndexOverride?: number
  ) => boolean;
  completeHeirloomStage: (
    heirloomId: string,
    stageIndex: number,
    accuracy: number,
    isFreeRetry: boolean
  ) => { justCompleted: boolean; unlockedFragmentTitles: string[] };
  liftHeirloomCurtain: (heirloomId: string) => void;
  // Fase 9: Malam Lain (Scenario sandbox)
  startScenarioRun: (scenarioId: string) => boolean;
  retryActiveScenarioRun: (scenarioId: string) => boolean;
  finishScenarioRun: () => ScenarioStarResult | null;
  abortScenarioRun: () => void;
  dismissScenarioOutcome: () => void;
  // Fase 9: Hantu Rekor & Penutup Malam
  recordPersonalAndGhostRun: (params: {
    moduleType: MiniGameType;
    variant: string;
    seed: number;
    result: MiniGameResult;
    ghostRunData?: import('../types/game').GhostReplayData | null;
  }) => { isNewBest: boolean; beatGhost: boolean };
  updateGhostSettings: (partial: Partial<import('../types/game').GhostSettings>) => void;
  clearAllGhostData: () => void;
  // Fase 10: Penguasaan 1-5, Teknik & Gas Terus
  equipTechnique: (moduleType: MiniGameType, techniqueId: string | null) => boolean;
  completeGasTerusChallenge: (moduleId: string, succeeded: boolean) => number;
  // Fase 10: Gaya Bengkel, Loadout Alat & Patina
  setWorkshopStyle: (styleId: WorkshopStyleId | null) => void;
  toggleToolMod: (tool: WorkbenchTool, modId: string) => { changed: boolean; reason?: string };
  renameToolLoadout: (tool: WorkbenchTool, name: string) => void;
  // Fase 10: Momen Bersama & Adegan Silang
  triggerEligibleMomenOrCrossScene: () => boolean;
  // Fase 10: Papan Target, Tangga Teknisi & Pengungkapan Fitur
  refreshTargetBoardOffers: () => void;
  acceptTargetOffer: (targetId: string) => boolean;
  dismissTarget: (targetId: string) => void;
  claimTargetReward: (targetId: string) => boolean;
  markFeaturesSeen: (featureIds: string[]) => void;
  setClosingRitualEnabled: (enabled: boolean) => void;
  finishClosingRitual: (watchedFull: boolean) => void;
  setTelemetryOptIn: (enabled: boolean) => void;
  clearTelemetryLogs: () => void;
  exportTelemetryLogsJson: () => string;
  refreshAchievements: () => void;
  triggerEasterEggAction: (eggId: string) => boolean;
  checkPassiveEasterEggs: (extra?: {
    lastQualityScore?: number;
    toolCustomName?: string;
    petCatAtCounter?: boolean;
    drankCoffee?: boolean;
  }) => void;
  addPlayTimeSeconds: (deltaSec: number) => void;
  dismissAchievementToast: () => void;
  dismissMemoryToast: () => void;
  clearFeedback: () => void;
  pushFeedback: (message: string, tone: TransientFeedback['tone'], shake?: boolean) => void;
  // Fase 12: Kasus Misteri ("Berkas Gang")
  acceptMysteryCaseOffer: (caseId: string) => boolean;
  dismissMysteryCase: (caseId: string) => void;
  runMysteryCaseTool: (
    caseId: string,
    tool: CaseToolId,
    schematicSucceeded?: boolean
  ) => { ok: boolean; message: string; bonusHint?: string };
  matchMysteryCaseAudio: (
    caseId: string,
    audioId: CaseAudioHintId
  ) => { matched: boolean; message: string };
  toggleCaseHypothesisPin: (caseId: string, hypId: string) => void;
  toggleCaseHypothesisEliminate: (caseId: string, hypId: string) => void;
  submitMysteryCaseGuess: (
    caseId: string,
    hypId: string
  ) => { isCorrect: boolean; message: string };
  useMysteryCaseTrialPath: (caseId: string) => boolean;
  launchMysteryCaseToWorkbench: (caseId: string) => boolean;
  dismissNightCaseOffer: () => void;
  // Fase 12: Rivalitas & Lomba Servis (Bang Jarot)
  startRivalrySeason: () => boolean;
  recordRivalMatchResult: (params: {
    rounds: RivalRoundComparison[];
    style: RivalStyleProfile;
    isSeasonMatch: boolean;
  }) => RivalMatchRecord;
  triggerJarotArcIfPending: () => boolean;
  // Fase 12: Pameran Gang & Mode Foto
  saveCapturedPhoto: (
    metadata: PhotoMetadata,
    dataUrl: string
  ) => { ok: boolean; message: string; newlyCompletedRequests: string[] };
  deleteSavedPhoto: (photoId: string) => void;
  holdGangExhibition: (
    themeId: string,
    slots: ExhibitionSlotItem[]
  ) => ExhibitionResultEntry | null;
  // Fase 12: Paket Pemanis II & III (Ritual Seduh & Baut Berkembang)
  completeBrewSession: (variant: BrewVariantId, accuracy: number) => void;
  equipBautCostume: (costumeId: string | null) => void;
  triggerBautTrick: () => { performed: boolean; line: string; trickName: string };
  // Fase 13: Tata Ruang Bengkel (Mode Tata)
  syncLayoutUnlockedRooms: () => WorkshopRoomId[];
  buyFurniture: (furnitureId: string) => boolean;
  placeLayoutItem: (item: PlacedFurnitureItem) => { ok: boolean; reason?: string };
  removeLayoutItem: (uid: string) => void;
  rotateLayoutItem: (uid: string) => { ok: boolean; reason?: string };
  undoLayout: () => boolean;
  redoLayout: () => boolean;
  applyLayoutPreset: (presetId: string) => { ok: boolean; placedCount: number; message: string };
  autoArrangeShopLayout: () => { placedCount: number };
  saveLayoutToSlot: (slotIndex: number, name: string) => boolean;
  loadLayoutFromSlot: (slotIndex: number) => boolean;
  importLayoutShareCode: (code: string) => { ok: boolean; message: string };
  // Fase 13: Fase Siang (Keliling Gang)
  visitDayNode: (locationId: DayLocationId) => boolean;
  skipDayPhaseToMorningPrep: () => void;
  reenterDayPhaseFromMorningPrep: () => void;
  completeDayScavengeActivity: (
    locationId: DayLocationId,
    accuracy: number,
    variant: ScavengeVariantId
  ) => { parts: ComponentKey[]; summary: string } | null;
  deliverOrderDuringDay: (
    locationId: DayLocationId,
    orderId: string
  ) => { earnedMoney: number; summary: string } | null;
  completeDayNeighborHelp: (
    locationId: DayLocationId,
    accuracy: number
  ) => { earnedMoney: number; summary: string } | null;
  performDayHangout: (
    locationId: DayLocationId
  ) => { quote: string; rumor: string } | null;
  buyLocalDayComponent: (locationId: DayLocationId, key: ComponentKey) => boolean;
  captureDayPhotoSpot: (
    locationId: DayLocationId,
    previewDataUrl?: string
  ) => { ok: boolean; newlyCompletedRequests: string[]; summary: string };
  searchCaseClueDuringDay: (
    locationId: DayLocationId,
    caseId: string
  ) => { ok: boolean; summary: string };
  markJarotDayChallengeUsed: (locationId: DayLocationId) => boolean;
  resolveDayEventChoice: (
    locationId: DayLocationId,
    eventId: string,
    choiceId: string
  ) => { outcomeText: string } | null;
  // Fase 13: Ujian Sertifikasi Teknisi
  recordExamAttemptResult: (params: {
    examId: ExamTierId;
    moduleAccuracies: number[];
    cleanlinessScores: number[];
    efficiencyScores: number[];
    miniCaseCorrect?: boolean;
    usedFriendlyAssist: boolean;
  }) => {
    finalScore: number;
    grade: ExamGrade;
    passed: boolean;
    teguhComment: string;
  };
  triggerTeguhArcIfPending: () => boolean;
  // Fase 13 (M10): Jam Hantu (Kunjungan 02:00)
  triggerNightGuestVisit: (forcedGuestId?: string) => boolean;
  // Fase 14: Laboratorium Riset & Skema
  unlockResearchNodeById: (nodeId: string) => boolean;
  respecResearch: () => boolean;
  startResearchExperimentAction: (experimentId: string) => ResearchExperimentSpec | null;
  completeResearchExperimentAction: (experimentId: string, accuracy: number) => boolean;
  triggerLarasArcIfPending: () => boolean;
  // Fase 14: Festival Gang & Gotong Royong
  startFestivalAction: (festivalId: FestivalId) => boolean;
  completeFestivalActivityAction: (activityId: string) => boolean;
  concludeActiveFestivalAction: () => boolean;
  // Fase 14: Kelas Malam & Warga Terampil
  runNightClassSessionAction: (params: {
    studentId: ClassStudentId;
    approach: ClassTeachApproach;
    accuracy?: number;
    guidanceChoiceId?: string;
  }) => boolean;
  runStudentExamSimAction: (studentId: ClassStudentId) => {
    score: number;
    passed: boolean;
    summary: string;
  } | null;
}

export type GameStore = GameState & GameActions;

function extractGameState(store: GameStore): GameState {
  return {
    day: store.day,
    phase: store.phase,
    viewMode: store.viewMode,
    nightSubState: store.nightSubState,
    clockMinutes: store.clockMinutes,
    isPaused: store.isPaused,
    weather: store.weather,
    weatherByDay: store.weatherByDay,
    blackoutState: store.blackoutState,
    isWeekendRush: store.isWeekendRush,
    weekendSnackReceived: store.weekendSnackReceived,
    pendingKStoryId: store.pendingKStoryId,
    seenEndings: store.seenEndings,
    runStats: store.runStats,
    money: store.money,
    debt: store.debt,
    reputation: store.reputation,
    focus: store.focus,
    inventory: store.inventory,
    rareParts: store.rareParts,
    marketPriceMultiplier: store.marketPriceMultiplier,
    marketRumor: store.marketRumor,
    ownedUpgrades: store.ownedUpgrades,
    junkBinItems: store.junkBinItems,
    ownedJunkItems: store.ownedJunkItems,
    freeCoffeeUsedTonight: store.freeCoffeeUsedTonight,
    highPowerToolUsedToday: store.highPowerToolUsedToday,
    icChipBoughtToday: store.icChipBoughtToday,
    shoddyReturnQueue: store.shoddyReturnQueue,
    activeOrders: store.activeOrders,
    selectedOrderId: store.selectedOrderId,
    queue: store.queue,
    scheduledArrivals: store.scheduledArrivals,
    customers: store.customers,
    storyFlags: store.storyFlags,
    coffeeBuffDaysRemaining: store.coffeeBuffDaysRemaining,
    hasMiraCassette: store.hasMiraCassette,
    guaranteedRareJunkPending: store.guaranteedRareJunkPending,
    nostalgiaCustomerUnlocked: store.nostalgiaCustomerUnlocked,
    unlockedEvents: store.unlockedEvents,
    journalEntries: store.journalEntries,
    endlessMode: store.endlessMode,
    rentPaidDay7: store.rentPaidDay7,
    rentPaidDay14: store.rentPaidDay14,
    advanceHelpUsed: store.advanceHelpUsed,
    lastResultTier: store.lastResultTier,
    activeStoryNodeId: store.activeStoryNodeId,
    storySceneReturnState: store.storySceneReturnState,
    ending: store.ending,
    settings: store.settings,
    keyBindings: store.keyBindings,
    tutorialProgress: store.tutorialProgress,
    hintsSeen: store.hintsSeen,
    catState: store.catState,
    seed: store.seed,
    dailyStats: store.dailyStats,
    lastHandoverMessage: store.lastHandoverMessage,
    flow: store.flow,
    xp: store.xp,
    level: store.level,
    skillPoints: store.skillPoints,
    perks: store.perks,
    memoriesUnlocked: store.memoriesUnlocked,
    achievements: store.achievements,
    stats: store.stats,
    decorSlots: store.decorSlots,
    ownedDecor: store.ownedDecor,
    unlockedTracks: store.unlockedTracks,
    selectedTrack: store.selectedTrack,
    difficultyPreset: store.difficultyPreset,
    adaptiveDifficulty: store.adaptiveDifficulty,
    consecutiveBotched: store.consecutiveBotched,
    activeNightCardId: store.activeNightCardId,
    lastMorningCardOfferIds: store.lastMorningCardOfferIds,
    dailyHistory: store.dailyHistory,
    weeklyHistory: store.weeklyHistory,
    dailyShiftState: store.dailyShiftState,
    starsWorkshop: store.starsWorkshop,
    unlockedPrestigeItems: store.unlockedPrestigeItems,
    ngPlusCount: store.ngPlusCount,
    microStoriesSeen: store.microStoriesSeen,
    telemetryOptIn: store.telemetryOptIn,
    telemetryLogs: store.telemetryLogs,
    nightChallengeCount: store.nightChallengeCount,
    modulesSeen: store.modulesSeen,
    variantsSeen: store.variantsSeen,
    masteryStars: store.masteryStars,
    masteryStats: store.masteryStats,
    practiceRecords: store.practiceRecords,
    varietyHistory: store.varietyHistory,
    mutatorsEnabled: store.mutatorsEnabled,
    adaptiveModuleDifficulty: store.adaptiveModuleDifficulty,
    moduleConsecutiveResults: store.moduleConsecutiveResults,
    toolSkins: store.toolSkins,
    dailyPracticeXpDate: store.dailyPracticeXpDate,
    dailyPracticeXpEarned: store.dailyPracticeXpEarned,
    moduleTelemetry: store.moduleTelemetry,
    interviewHistory: store.interviewHistory,
    guessStats: store.guessStats,
    marketState: store.marketState,
    vendorMissions: store.vendorMissions,
    vendorAffinity: store.vendorAffinity,
    blueprintsUnlocked: store.blueprintsUnlocked,
    craftedItems: store.craftedItems,
    craftedAlbumIds: store.craftedAlbumIds,
    displayShelf: store.displayShelf,
    displaySoldTonight: store.displaySoldTonight,
    activeCraftBuffIds: store.activeCraftBuffIds,
    giftsGivenHistory: store.giftsGivenHistory,
    activeNightEventId: store.activeNightEventId,
    activeNightEventStage: store.activeNightEventStage,
    activeNightEventOutcomeText: store.activeNightEventOutcomeText,
    nightEventsShownTonight: store.nightEventsShownTonight,
    nightEventHistory: store.nightEventHistory,
    lastNightEventId: store.lastNightEventId,
    neighborhoodWarmth: store.neighborhoodWarmth,
    gangInteractionsToday: store.gangInteractionsToday,
    radioState: store.radioState,
    internState: store.internState,
    seasonsProgress: store.seasonsProgress,
    cosmeticsUnlocked: store.cosmeticsUnlocked,
    equippedCosmetics: store.equippedCosmetics,
    toolLayout: store.toolLayout,
    featureTelemetry: store.featureTelemetry,
    activeCommissions: store.activeCommissions,
    commissionHistory: store.commissionHistory,
    tapesOwned: store.tapesOwned,
    activeTapeId: store.activeTapeId,
    tapeGiftHistory: store.tapeGiftHistory,
    tapeTasteKnown: store.tapeTasteKnown,
    mailbox: store.mailbox,
    lettersAlbum: store.lettersAlbum,
    postcardsCollected: store.postcardsCollected,
    heirlooms: store.heirlooms,
    activeHeirloomIds: store.activeHeirloomIds,
    heirloomVaultIds: store.heirloomVaultIds,
    etalaseHeirloomIds: store.etalaseHeirloomIds,
    heirloomStageDoneMorningDay: store.heirloomStageDoneMorningDay,
    scenarioRecords: store.scenarioRecords,
    unlockedScenarioChapters: store.unlockedScenarioChapters,
    activeScenarioRunId: store.activeScenarioRunId,
    personalRecords: store.personalRecords,
    ghostIndex: store.ghostIndex,
    ghostSettings: store.ghostSettings,
    closingRitualEnabled: store.closingRitualEnabled,
    lastClosingLines: store.lastClosingLines,
    shopTheme: store.shopTheme,
    ambienceScore: store.ambienceScore,
    lastOrderCleanliness: store.lastOrderCleanliness,
    activeTargets: store.activeTargets,
    offeredTargetIds: store.offeredTargetIds,
    completedTargetsTotal: store.completedTargetsTotal,
    ladderPoints: store.ladderPoints,
    featureUnlocksSeen: store.featureUnlocksSeen,
    masteryXp: store.masteryXp,
    equippedTechniques: store.equippedTechniques,
    secretVariantsFound: store.secretVariantsFound,
    momentumStreak: store.momentumStreak,
    workshopStyle: store.workshopStyle,
    workshopStyleRanks: store.workshopStyleRanks,
    toolLoadouts: store.toolLoadouts,
    unlockedToolMods: store.unlockedToolMods,
    momenBersama: store.momenBersama,
    crossScenesSeen: store.crossScenesSeen,
    reactionHistory: store.reactionHistory,
    wargaTetapVisited: store.wargaTetapVisited,
    epilogCache: store.epilogCache,
    priceHistory: store.priceHistory,
    backupSlotsMeta: store.backupSlotsMeta,
    easterEggsFound: store.easterEggsFound,
    activeCases: store.activeCases,
    casesSolved: store.casesSolved,
    detectiveXp: store.detectiveXp,
    detectiveRank: store.detectiveRank,
    lastCaseOfferDay: store.lastCaseOfferDay,
    rivalState: store.rivalState,
    exhibitionState: store.exhibitionState,
    photoAlbum: store.photoAlbum,
    skyEventsSeen: store.skyEventsSeen,
    activeSkyEventId: store.activeSkyEventId,
    lastSkyEventDay: store.lastSkyEventDay,
    brewState: store.brewState,
    bautEvolution: store.bautEvolution,
    dayPhase: store.dayPhase,
    layout: store.layout,
    examState: store.examState,
    nightGuestState: store.nightGuestState,
    researchState: store.researchState,
    festivalState: store.festivalState,
    classState: store.classState,
  };
}

function buildLayoutTransitionPatch(
  s: GameStore,
  nextLayout: WorkshopLayoutState,
  options?: { countEdit?: boolean; pushHistory?: boolean; shareImported?: boolean }
) {
  const baseLayout: WorkshopLayoutState = options?.pushHistory
    ? {
        ...nextLayout,
        historyPast: [
          ...s.layout.historyPast,
          s.layout.placements.map((p) => ({ ...p })),
        ].slice(-LAYOUT_BALANCE.maxHistorySteps),
        historyFuture: [],
      }
    : nextLayout;
  const syn = evaluateLayoutSynergies(baseLayout.placements, s.shopTheme);
  const finalLayout: WorkshopLayoutState = {
    ...baseLayout,
    shareImportCount: options?.shareImported
      ? (baseLayout.shareImportCount ?? 0) + 1
      : baseLayout.shareImportCount,
    activeSynergyIdsSeen: Array.from(
      new Set([
        ...s.layout.activeSynergyIdsSeen,
        ...syn.activeSynergies.map((sy) => sy.ruleId),
      ])
    ),
  };
  return {
    layout: finalLayout,
    ambienceScore: computeLiveAmbience({ ...extractGameState(s), layout: finalLayout }).score,
    featureTelemetry: {
      ...s.featureTelemetry,
      layoutEditsCount:
        (s.featureTelemetry.layoutEditsCount ?? 0) + (options?.countEdit ? 1 : 0),
      layoutSynergiesPeak: Math.max(
        s.featureTelemetry.layoutSynergiesPeak ?? 0,
        syn.activeSynergies.length
      ),
    },
  };
}

function buildEffectiveStatsForState(
  state: Pick<
    GameState,
    | 'day'
    | 'rivalState'
    | 'brewState'
    | 'ownedUpgrades'
    | 'coffeeBuffDaysRemaining'
    | 'perks'
    | 'difficultyPreset'
    | 'equippedTechniques'
    | 'workshopStyle'
    | 'level'
    | 'toolLoadouts'
    | 'researchState'
    | 'classState'
  > & {
    layout?: WorkshopLayoutState;
    shopTheme?: ShopThemeId;
    weather?: WeatherType;
  },
  decorBuffs?: { startingFocusBonus?: number; patienceBonus?: number }
) {
  const jarotTrialTipActive =
    state.rivalState?.trialTechniqueId === 'tech_jarot_saran' &&
    state.day <= state.rivalState.trialTechniqueExpiresDay;
  const activeBrew =
    state.brewState?.activeBuff && state.brewState.activeBuff.remainingNights > 0
      ? state.brewState.activeBuff
      : null;
  const layoutSyn =
    state.layout && state.layout.placements.length > 0
      ? evaluateLayoutSynergies(state.layout.placements, state.shopTheme)
      : null;
  const classBonuses = computeClassPassiveBonuses(state.classState);
  return getEffectiveStats(state.ownedUpgrades, state.coffeeBuffDaysRemaining, {
    perks: state.perks,
    difficultyPreset: state.difficultyPreset,
    equippedTechniques: state.equippedTechniques,
    workshopStyle: state.workshopStyle,
    level: state.level,
    toolLoadouts: state.toolLoadouts,
    decorStartingFocusBonus: decorBuffs?.startingFocusBonus,
    decorPatienceBonus: decorBuffs?.patienceBonus,
    jarotTrialTipActive,
    brewFocusDecayScale: activeBrew?.focusDecayScale,
    brewPatienceBonus: activeBrew?.patienceBonus,
    layoutFocusBonus: layoutSyn?.focusBonus ?? 0,
    layoutPatienceBonus: layoutSyn?.patienceBonus ?? 0,
    layoutFocusRecoveryBonus: layoutSyn?.focusRecoveryBonus ?? 0,
    layoutPartSpeedBonus: layoutSyn?.partSpeedBonus ?? 0,
    layoutRainPatienceBonus: layoutSyn?.rainPatienceBonus ?? 0,
    weather: state.weather,
    researchUnlockedNodeIds: state.researchState?.unlockedNodeIds ?? [],
    classPatienceBonus: classBonuses.patienceBonus,
    classXpBonusRate: classBonuses.xpBonusRate,
  });
}

export const saveFilePersistStorage: PersistStorage<GameState> = {
  getItem: (name): StorageValue<GameState> | null => {
    if (typeof localStorage === 'undefined') return null;
    if (name === STORAGE_KEY) {
      migrateLegacySaveStorageIfNeeded();
    }
    const raw =
      localStorage.getItem(name) ??
      (name === STORAGE_KEY ? localStorage.getItem(LEGACY_STORAGE_KEY) : null);
    if (!raw) return null;
    const parsed = parseAndValidateSave(raw);
    if (!parsed.ok || !parsed.save) {
      if (name === STORAGE_KEY) {
        setCorruptSaveOverwriteBlocked(true);
        quarantineCorruptSavePayload(raw);
      }
      return null;
    }
    if (
      name === STORAGE_KEY &&
      typeof parsed.originalVersion === 'number' &&
      parsed.originalVersion < SAVE_VERSION
    ) {
      recordRollingBackup(parsed.save.state, `Pre-Migrasi v${parsed.originalVersion}`, raw);
    }
    return {
      state: parsed.save.state,
      version: parsed.save.version,
    };
  },
  setItem: (name, value) => {
    if (typeof localStorage === 'undefined') return;
    if (value.state.activeScenarioRunId) return;
    if (name === STORAGE_KEY && isCorruptSaveOverwriteBlocked()) return;
    try {
      localStorage.setItem(name, serializeSave(value.state));
    } catch {
      // Abaikan kegagalan kuota localStorage
    }
  },
  removeItem: (name) => {
    if (typeof localStorage === 'undefined') return;
    localStorage.removeItem(name);
  },
};

function findReadyOrderForQueue(
  activeOrders: readonly RepairOrder[],
  cust: QueueCustomer
): RepairOrder | undefined {
  if (cust.carryOverOrderId) {
    return activeOrders.find(
      (o) => o.orderId === cust.carryOverOrderId && o.status === 'READY'
    );
  }
  return activeOrders.find(
    (o) =>
      o.customerId === cust.customerId &&
      o.deviceId === cust.deviceId &&
      o.status === 'READY'
  );
}

// Ambience live calculation ditangani oleh computeLiveAmbience di AmbienceEngine.ts

let feedbackSeq = 1;
let nightTelemetryAcc = createEmptyTelemetryAccumulator();
let scenarioLiveAcc = {
  ordersCompleted: 0,
  qualitySum: 0,
  botchedCount: 0,
  flawlessCount: 0,
  usedAssist: false,
  revenue: 0,
  startedAtMs: 0,
  realElapsedSeconds: 0,
  lastBlackoutTriggerAtSec: 0,
};

export const useGameStore = create<GameStore>()(
  persist(
    (set, get) => ({
      ...createInitialGameState(),
      selectedTool: 'SCREWDRIVER',
      activeQueueCustomerId: null,
      activeInterview: null,
      lastPayoutPreview: null,
      rentSettledForDay: null,
      feedback: null,
      activeMemoryToast: null,
      newMemoriesTonight: [],
      activeAchievementToast: null,
      lastScenarioOutcome: null,
      closingRitualActive: false,

      hasSavedProgress: () => {
        const s = get();
        return s.phase !== 'TITLE' || s.day > 1 || s.dailyStats.repairsCompleted > 0;
      },

      startNewGame: (preset) => {
        SoundEngine.unlock();
        SoundEngine.setEndingSilence(false);
        SoundEngine.playSwitchClick();
        const chosenPreset = preset ?? get().difficultyPreset ?? 'NORMAL';
        clearLocalStorageSave();
        const fresh = createInitialGameState(Date.now() & 0x7fffffff);
        const forecast = generateDailyMarketPrices(1, fresh.seed);
        const day1Weather = getWeatherForDay(1, fresh.seed, false, {});
        fresh.phase = 'MORNING_PREP';
        fresh.difficultyPreset = chosenPreset;
        fresh.settings = {
          ...fresh.settings,
          assistMode: DIFFICULTY_PRESETS[chosenPreset].defaultAssist,
        };
        fresh.weather = day1Weather;
        fresh.weatherByDay = { 1: day1Weather };
        fresh.isWeekendRush = isWeekendNight(1, false);
        fresh.marketPriceMultiplier = forecast.multipliers;
        fresh.priceHistory = appendPriceHistory(fresh.priceHistory, forecast.multipliers);
        fresh.unlockedToolMods = computeUnlockedToolMods(fresh.unlockedToolMods, fresh.level);
        fresh.marketRumor = forecast.rumor;
        fresh.junkBinItems = generateDailyJunkBin(1, fresh.seed);
        fresh.marketState = generateFleaMarketState({
          day: 1,
          seed: fresh.seed,
          weather: day1Weather,
          isWeekendRush: fresh.isWeekendRush,
          unlockedTracks: fresh.unlockedTracks,
          blueprintsUnlocked: fresh.blueprintsUnlocked,
        });
        set({
          ...fresh,
          selectedTool: 'SCREWDRIVER',
          activeQueueCustomerId: null,
          activeInterview: null,
          lastPayoutPreview: null,
          rentSettledForDay: null,
          feedback: null,
        });
        saveStateToLocalStorage(fresh, { forceOverwrite: true });
      },

      startNewGamePlus: () => {
        SoundEngine.unlock();
        SoundEngine.setEndingSilence(false);
        SoundEngine.playSuccessTing();
        const prev = get();
        const nextSeed = Date.now() & 0x7fffffff;
        const fresh = createInitialGameState(nextSeed);
        const carriedLevel = Math.max(1, Math.floor(prev.level * NG_PLUS_BALANCE.perkCarryRatio));
        const carriedSkillPoints = Math.max(0, carriedLevel - 1);
        const forecast = generateDailyMarketPrices(1, fresh.seed);
        const day1Weather = getWeatherForDay(1, fresh.seed, false, {});

        fresh.phase = 'MORNING_PREP';
        fresh.ngPlusCount = prev.ngPlusCount + 1;
        fresh.difficultyPreset = prev.difficultyPreset;
        fresh.adaptiveDifficulty = prev.adaptiveDifficulty;
        fresh.settings = { ...prev.settings };
        fresh.keyBindings = { ...prev.keyBindings, tools: [...prev.keyBindings.tools] };
        fresh.tutorialProgress = {
          completed: true,
          skipped: false,
          currentStepIndex: 11,
          completedSteps: [...prev.tutorialProgress.completedSteps],
        };
        fresh.level = carriedLevel;
        fresh.skillPoints = carriedSkillPoints;
        fresh.memoriesUnlocked = [...prev.memoriesUnlocked];
        fresh.achievements = [...prev.achievements];
        fresh.decorSlots = { ...prev.decorSlots };
        fresh.ownedDecor = [...prev.ownedDecor];
        const prevUnlockedRooms = getUnlockedWorkshopRooms({
          level: carriedLevel,
          starsWorkshop: prev.starsWorkshop,
          completedHeirloomsCount: 0,
          gangWarmthTotal: 0,
        });
        fresh.layout = {
          ...fresh.layout,
          unlockedRooms: prevUnlockedRooms,
          ownedFurnitureIds: [
            ...(prev.layout?.ownedFurnitureIds ?? fresh.layout.ownedFurnitureIds),
          ],
          placements: sanitizeLayoutPlacements(prev.layout?.placements ?? [], prevUnlockedRooms),
          savedSlots: [...(prev.layout?.savedSlots ?? [null, null, null])],
        };
        fresh.unlockedTracks = [...prev.unlockedTracks];
        fresh.selectedTrack = prev.selectedTrack;
        fresh.seenEndings = [...prev.seenEndings];
        fresh.starsWorkshop = prev.starsWorkshop;
        fresh.unlockedPrestigeItems = [...prev.unlockedPrestigeItems];
        fresh.stats = { ...prev.stats, polarityMistakesTonight: 0 };
        fresh.telemetryOptIn = prev.telemetryOptIn;
        fresh.weather = day1Weather;
        fresh.weatherByDay = { 1: day1Weather };
        fresh.isWeekendRush = isWeekendNight(1, false);
        fresh.marketPriceMultiplier = forecast.multipliers;
        fresh.priceHistory = appendPriceHistory(fresh.priceHistory, forecast.multipliers);
        fresh.unlockedToolMods = computeUnlockedToolMods(fresh.unlockedToolMods, fresh.level);
        fresh.marketRumor = forecast.rumor;
        fresh.junkBinItems = generateDailyJunkBin(1, fresh.seed);
        fresh.marketState = generateFleaMarketState({
          day: 1,
          seed: fresh.seed,
          weather: day1Weather,
          isWeekendRush: fresh.isWeekendRush,
          unlockedTracks: fresh.unlockedTracks,
          blueprintsUnlocked: fresh.blueprintsUnlocked,
        });

        set({
          ...fresh,
          selectedTool: 'SCREWDRIVER',
          activeQueueCustomerId: null,
          activeInterview: null,
          lastPayoutPreview: null,
          rentSettledForDay: null,
          feedback: null,
        });
        get().pushFeedback(
          `New Game+ #${fresh.ngPlusCount} dimulai! Sewa +15%/siklus, album & dekorasi terbawa.`,
          'success'
        );
        saveStateToLocalStorage(extractGameState(get()));
      },

      continueSavedGame: () => {
        SoundEngine.unlock();
        SoundEngine.setEndingSilence(false);
        SoundEngine.playSwitchClick();
        const state = get();
        SoundEngine.updateVolumes(state.settings);
        SoundEngine.setMonoAudio(state.settings.monoAudio);
        const needMarketInit = Object.keys(state.marketPriceMultiplier).length === 0;
        const needJunkInit =
          state.phase === 'MORNING_PREP' &&
          state.junkBinItems.length === 0 &&
          state.ownedJunkItems.length === 0;
        const needWeatherInit = !state.weatherByDay?.[state.day];
        const expectedWeekend = isWeekendNight(state.day, state.endlessMode);

        if (
          state.phase === 'TITLE' ||
          needMarketInit ||
          needJunkInit ||
          needWeatherInit ||
          state.isWeekendRush !== expectedWeekend
        ) {
          const forecast = needMarketInit
            ? generateDailyMarketPrices(state.day, state.seed)
            : { multipliers: state.marketPriceMultiplier, rumor: state.marketRumor };
          const dayWeather =
            state.weatherByDay?.[state.day] ??
            getWeatherForDay(state.day, state.seed, state.endlessMode, state.weatherByDay ?? {});
          set({
            phase: state.phase === 'TITLE' ? 'MORNING_PREP' : state.phase,
            weather: dayWeather,
            weatherByDay: { ...(state.weatherByDay ?? {}), [state.day]: dayWeather },
            isWeekendRush: expectedWeekend,
            marketPriceMultiplier: forecast.multipliers,
            priceHistory:
              Object.keys(state.priceHistory ?? {}).length === 0
                ? appendPriceHistory(state.priceHistory, forecast.multipliers)
                : state.priceHistory,
            unlockedToolMods: computeUnlockedToolMods(
              state.unlockedToolMods ?? [],
              state.level
            ),
            marketRumor: forecast.rumor,
            junkBinItems: needJunkInit
              ? generateDailyJunkBin(state.day, state.seed)
              : state.junkBinItems,
          });
        }
      },

      setViewMode: (viewMode) => {
        SoundEngine.unlock();
        SoundEngine.playSwitchClick();
        set({
          viewMode,
          nightSubState: viewMode === 'WORKBENCH' ? 'WORKBENCH' : 'COUNTER_IDLE',
        });
      },

      toggleViewMode: () => {
        const current = get().viewMode;
        get().setViewMode(current === 'COUNTER' ? 'WORKBENCH' : 'COUNTER');
      },

      togglePause: () => {
        SoundEngine.playSwitchClick();
        set((s) => ({ isPaused: !s.isPaused }));
      },

      setSelectedTool: (tool) => {
        SoundEngine.unlock();
        SoundEngine.playSwitchClick();
        set({ selectedTool: tool });
      },

      selectOrder: (orderId) => {
        SoundEngine.playSwitchClick();
        set((s) => ({
          selectedOrderId: orderId,
          momentumStreak: s.selectedOrderId !== orderId ? 0 : s.momentumStreak,
        }));
      },

      updateSettings: (partial) => {
        set((s) => {
          const nextSettings = { ...s.settings, ...partial };
          SoundEngine.updateVolumes(nextSettings);
          SoundEngine.setMonoAudio(nextSettings.monoAudio);
          return { settings: nextSettings };
        });
      },

      updateKeyBinding: (target, key) => {
        if (!key) return;
        SoundEngine.playSwitchClick();
        set((s) => {
          if (typeof target === 'string') {
            return {
              keyBindings: {
                ...s.keyBindings,
                [target]: key,
              },
            };
          }
          const nextTools: [string, string, string, string, string, string] = [
            ...s.keyBindings.tools,
          ];
          nextTools[target.toolIndex] = key;
          return {
            keyBindings: {
              ...s.keyBindings,
              tools: nextTools,
            },
          };
        });
        saveStateToLocalStorage(extractGameState(get()));
      },

      resetKeyBindings: () => {
        SoundEngine.playSwitchClick();
        set({
          keyBindings: {
            toggleView: DEFAULT_KEYBINDINGS.toggleView,
            pause: DEFAULT_KEYBINDINGS.pause,
            menu: DEFAULT_KEYBINDINGS.menu,
            tools: [...DEFAULT_KEYBINDINGS.tools],
          },
        });
        saveStateToLocalStorage(extractGameState(get()));
      },

      buyComponent: (key) => {
        SoundEngine.unlock();
        const item = COMPONENT_CATALOG[key];
        const state = get();
        if (!item) return false;

        if (key === 'icChip' && state.icChipBoughtToday >= MARKET_BALANCE.icChipDailyLimit) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Batas pembelian IC Chip harian (maks 3/hari) tercapai.', 'warn', true);
          return false;
        }

        const mult = state.marketPriceMultiplier[key] ?? 1;
        const effectivePrice = Math.round(item.price * mult);
        if (state.money < effectivePrice) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Uang kas tidak cukup untuk membeli komponen ini.', 'error', true);
          return false;
        }
        SoundEngine.playSuccessTing();
        set((s) => ({
          money: s.money - effectivePrice,
          icChipBoughtToday:
            key === 'icChip' ? s.icChipBoughtToday + 1 : s.icChipBoughtToday,
          inventory: {
            ...s.inventory,
            [key]: s.inventory[key] + item.packSize,
          },
          dailyStats: {
            ...s.dailyStats,
            expenses: s.dailyStats.expenses + effectivePrice,
          },
        }));
        return true;
      },

      buyUpgrade: (upgradeId) => {
        SoundEngine.unlock();
        const state = get();
        if (state.ownedUpgrades.includes(upgradeId)) return false;
        const blueprint = UPGRADES.find((u) => u.id === upgradeId);
        if (!blueprint) return false;
        if (state.money < blueprint.cost) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Uang kas tidak cukup untuk membeli upgrade ini.', 'error', true);
          return false;
        }

        SoundEngine.playSuccessTing();
        set((s) => {
          const nextOwnedUpgrades = [...s.ownedUpgrades, upgradeId];
          const extraFurnId = LEGACY_UPGRADE_TO_FURNITURE_ID[upgradeId];
          const nextOwnedFurn =
            extraFurnId && !s.layout.ownedFurnitureIds.includes(extraFurnId)
              ? [...s.layout.ownedFurnitureIds, extraFurnId]
              : s.layout.ownedFurnitureIds;
          const nextLayout = {
            ...s.layout,
            ownedFurnitureIds: nextOwnedFurn,
          };
          return {
            money: s.money - blueprint.cost,
            ownedUpgrades: nextOwnedUpgrades,
            layout: nextLayout,
            dailyStats: {
              ...s.dailyStats,
              expenses: s.dailyStats.expenses + blueprint.cost,
            },
          };
        });
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(`Upgrade aktif: ${blueprint.name}!`, 'success');
        get().refreshAchievements();
        return true;
      },

      buyJunkItem: (junkId) => {
        SoundEngine.unlock();
        const state = get();
        const item = state.junkBinItems.find((j) => j.id === junkId);
        if (!item) return false;
        if (state.money < item.price) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Uang kas tidak cukup untuk membeli rongsokan ini.', 'error', true);
          return false;
        }
        SoundEngine.playSuccessTing();
        set((s) => ({
          money: s.money - item.price,
          junkBinItems: s.junkBinItems.filter((j) => j.id !== junkId),
          ownedJunkItems: [...s.ownedJunkItems, item],
          marketState: {
            ...s.marketState,
            listings: s.marketState.listings.map((l) =>
              l.payload.junkItem?.id === junkId ? { ...l, sold: true } : l
            ),
          },
          dailyStats: {
            ...s.dailyStats,
            expenses: s.dailyStats.expenses + item.price,
          },
        }));
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(`${item.name} masuk keranjang bengkel.`, 'info');
        return true;
      },

      ensureFleaMarketToday: () => {
        const state = get();
        if (state.marketState.lastRolledDay === state.day && state.marketState.activeVendorIds.length > 0) {
          return;
        }
        const nextMarket = generateFleaMarketState({
          day: state.day,
          seed: state.seed,
          weather: state.weather,
          isWeekendRush: state.isWeekendRush,
          unlockedTracks: state.unlockedTracks,
          blueprintsUnlocked: state.blueprintsUnlocked,
          existingVendorsMet: state.marketState.vendorsMetIds,
        });
        set({ marketState: nextMarket });
      },

      applyMarketListingBargain: (listingId, finalPrice, discountRate, closedWithoutDeal) => {
        SoundEngine.unlock();
        const state = get();
        const target = state.marketState.listings.find((l) => l.listingId === listingId);
        if (!target || target.sold) return;

        if (!closedWithoutDeal) {
          SoundEngine.playSuccessTing();
        } else {
          SoundEngine.playSwitchClick();
        }

        set((s) => ({
          marketState: {
            ...s.marketState,
            listings: s.marketState.listings.map((l) =>
              l.listingId === listingId
                ? {
                    ...l,
                    currentOfferPrice: closedWithoutDeal ? l.basePrice : finalPrice,
                    negotiatedDiscountRate: closedWithoutDeal ? 0 : discountRate,
                    bargainLocked: true,
                  }
                : l
            ),
          },
          vendorAffinity: closedWithoutDeal
            ? s.vendorAffinity
            : {
                ...s.vendorAffinity,
                [target.vendorId]: (s.vendorAffinity[target.vendorId] ?? 0) + 1,
              },
          featureTelemetry: {
            ...s.featureTelemetry,
            bargainsAttempted: s.featureTelemetry.bargainsAttempted + 1,
            bargainsWon:
              s.featureTelemetry.bargainsWon + (closedWithoutDeal ? 0 : 1),
          },
        }));
      },

      buyFleaMarketListing: (listingId) => {
        SoundEngine.unlock();
        const state = get();
        const listing = state.marketState.listings.find((l) => l.listingId === listingId);
        if (!listing || listing.sold) return { ok: false };

        if (
          listing.kind === 'MYSTERY_BOX' &&
          state.marketState.mysteryBoxesOpenedToday >= FLEA_MARKET_BALANCE.maxMysteryBoxesPerMorning
        ) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Batas 3 Kotak Misterius per sore sudah tercapai.', 'warn', true);
          return { ok: false };
        }

        const price = listing.currentOfferPrice ?? listing.basePrice;
        if (state.money < price) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Uang kas tidak cukup untuk membeli barang pasar loak ini.', 'error', true);
          return { ok: false };
        }

        let mysteryResult: MysteryBoxOutcome | undefined;
        const nextInventory = { ...state.inventory };
        let nextRareParts = state.rareParts;
        let nextOwnedJunk = state.ownedJunkItems;
        let nextJunkItems = state.junkBinItems;
        let nextTracks = state.unlockedTracks;
        let nextBlueprints = state.blueprintsUnlocked;
        let nextBoxesOpened = state.marketState.mysteryBoxesOpenedToday;
        let mysteryOpenedInc = 0;

        if (listing.kind === 'JUNK' && listing.payload.junkItem) {
          const jItem = listing.payload.junkItem;
          nextOwnedJunk = [...nextOwnedJunk, jItem];
          nextJunkItems = nextJunkItems.filter((j) => j.id !== jItem.id);
        } else if (listing.kind === 'PART_PACK' && listing.payload.partKey) {
          const pk = listing.payload.partKey;
          const qty = listing.payload.partCount ?? 1;
          nextInventory[pk] = (nextInventory[pk] ?? 0) + qty;
        } else if (listing.kind === 'CASSETTE' && listing.payload.trackId) {
          const tid = listing.payload.trackId;
          if (!nextTracks.includes(tid)) {
            nextTracks = [...nextTracks, tid];
          }
        } else if (listing.kind === 'BLUEPRINT' && listing.payload.blueprintId) {
          const bid = listing.payload.blueprintId;
          if (!nextBlueprints.includes(bid)) {
            nextBlueprints = [...nextBlueprints, bid];
          }
        } else if (listing.kind === 'MYSTERY_BOX') {
          mysteryResult = openMysteryBox(state.seed, state.day, nextBoxesOpened);
          for (const pk of mysteryResult.parts) {
            nextInventory[pk] = (nextInventory[pk] ?? 0) + 1;
          }
          nextRareParts += mysteryResult.rareCount;
          nextBoxesOpened += 1;
          mysteryOpenedInc = 1;
        }

        SoundEngine.playSuccessTing();
        set((s) => ({
          money: s.money - price,
          inventory: nextInventory,
          rareParts: nextRareParts,
          ownedJunkItems: nextOwnedJunk,
          junkBinItems: nextJunkItems,
          unlockedTracks: nextTracks,
          blueprintsUnlocked: nextBlueprints,
          marketState: {
            ...s.marketState,
            mysteryBoxesOpenedToday: nextBoxesOpened,
            listings: s.marketState.listings.map((l) =>
              l.listingId === listingId ? { ...l, sold: true } : l
            ),
          },
          dailyStats: {
            ...s.dailyStats,
            expenses: s.dailyStats.expenses + price,
          },
          featureTelemetry: {
            ...s.featureTelemetry,
            mysteryBoxesOpened: s.featureTelemetry.mysteryBoxesOpened + mysteryOpenedInc,
          },
        }));

        if (mysteryResult) {
          const partNames = mysteryResult.parts
            .map((k) => COMPONENT_CATALOG[k].shortName)
            .join(', ');
          get().pushFeedback(
            mysteryResult.rareCount > 0
              ? `Kotak Misterius berisi ${partNames} + 1 Komponen Langka (K=100)!`
              : `Kotak Misterius terbuka: dapat ${partNames}.`,
            'success'
          );
          if (state.day >= HEIRLOOM_BALANCE.unlockDay) {
            const ownedIds = Object.keys(get().heirlooms);
            const preferred = pickEligibleHeirloomToUnlock(state.day, ownedIds, 'FLEA_MARKET');
            const fallback =
              !preferred && state.day >= 12
                ? pickEligibleHeirloomToUnlock(state.day, ownedIds)
                : undefined;
            const foundHeirloom = preferred ?? fallback;
            if (foundHeirloom && (mysteryResult.rareCount > 0 || nextBoxesOpened >= 2)) {
              get().unlockHeirloom(foundHeirloom.id);
            }
          }
        } else {
          get().pushFeedback(`Dibeli dari Pasar Loak: ${listing.name}.`, 'success');
        }
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        return { ok: true, mysteryResult };
      },

      acceptOrCompleteVendorMission: (vendorId) => {
        SoundEngine.unlock();
        const state = get();
        const active = state.vendorMissions.find(
          (m) => m.vendorId === vendorId && m.status === 'ACTIVE'
        );

        if (!active) {
          const alreadyDone = state.vendorMissions.some(
            (m) => m.vendorId === vendorId && m.status === 'COMPLETED'
          );
          if (alreadyDone) {
            return { action: 'NONE', message: 'Misi pedagang ini sudah selesai sebelumnya.' };
          }
          const created = rollVendorMission(vendorId, state.day, state.seed);
          if (!created) return { action: 'NONE', message: 'Pedagang tidak ditemukan.' };
          SoundEngine.playSwitchClick();
          set((s) => ({
            vendorMissions: [...s.vendorMissions, created],
          }));
          get().pushFeedback(`Misi baru diterima: ${created.description}`, 'info');
          saveStateToLocalStorage(extractGameState(get()));
          return { action: 'ACCEPTED', message: created.description };
        }

        const ownedCount = state.inventory[active.requestedPart] ?? 0;
        if (ownedCount < active.requestedCount) {
          SoundEngine.playErrorBuzz();
          const needName = COMPONENT_CATALOG[active.requestedPart].shortName;
          const msg = `Butuh ${active.requestedCount}× ${needName} (stok saat ini ${ownedCount}). Misi tanpa tenggat!`;
          get().pushFeedback(msg, 'warn');
          return { action: 'INSUFFICIENT', message: msg };
        }

        SoundEngine.playMemoryUnlock();
        const nextInv = {
          ...state.inventory,
          [active.requestedPart]: ownedCount - active.requestedCount,
        };
        let nextRare = state.rareParts;
        let nextTracks = state.unlockedTracks;
        let nextBlueprints = state.blueprintsUnlocked;
        let nextCosmetics = state.cosmeticsUnlocked;

        if (active.rewardKind === 'RARE_PART') {
          nextRare += 1;
        } else if (active.rewardKind === 'CASSETTE') {
          const track = active.rewardId as MusicTrackId;
          if (!nextTracks.includes(track)) nextTracks = [...nextTracks, track];
        } else if (active.rewardKind === 'BLUEPRINT') {
          if (!nextBlueprints.includes(active.rewardId)) {
            nextBlueprints = [...nextBlueprints, active.rewardId];
          }
        } else if (active.rewardKind === 'COSMETIC') {
          if (!nextCosmetics.includes(active.rewardId)) {
            nextCosmetics = [...nextCosmetics, active.rewardId];
          }
        }

        const vendorName = FLEA_VENDORS_BY_ID[vendorId]?.name ?? 'Pedagang';
        const doneMsg = `Misi ${vendorName} selesai! Hadiah: ${active.rewardLabel}.`;

        set((s) => ({
          inventory: nextInv,
          rareParts: nextRare,
          unlockedTracks: nextTracks,
          blueprintsUnlocked: nextBlueprints,
          cosmeticsUnlocked: nextCosmetics,
          vendorMissions: s.vendorMissions.map((m) =>
            m.missionId === active.missionId ? { ...m, status: 'COMPLETED' } : m
          ),
          vendorAffinity: {
            ...s.vendorAffinity,
            [vendorId]: (s.vendorAffinity[vendorId] ?? 0) + 2,
          },
        }));
        get().pushFeedback(doneMsg, 'success');
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        return { action: 'COMPLETED', message: doneMsg };
      },

      recordVendorRumorRead: (rumorText) => {
        set((s) => ({
          marketState: {
            ...s.marketState,
            rumorsReadToday: s.marketState.rumorsReadToday.includes(rumorText)
              ? s.marketState.rumorsReadToday
              : [...s.marketState.rumorsReadToday, rumorText],
          },
        }));
      },

      disassembleOwnedJunk: (junkId, interactiveSalvage) => {
        SoundEngine.unlock();
        const state = get();
        if (state.phase !== 'NIGHT_SHIFT' || state.queue.length > 0) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback(
            'Bongkar rongsokan hanya bisa dilakukan saat tidak ada pelanggan di konter.',
            'warn',
            true
          );
          return null;
        }
        const item = state.ownedJunkItems.find((j) => j.id === junkId);
        if (!item) return null;

        const baseRes = disassembleJunkItem(
          item,
          state.seed + state.day * 71,
          state.ownedJunkItems.length + state.dailyStats.repairsCompleted
        );
        const guaranteedRare = state.guaranteedRareJunkPending;

        let finalParts = baseRes.parts;
        let rareFound = baseRes.rareFound || guaranteedRare;
        let bonusPartsAdded = 0;

        if (interactiveSalvage && !interactiveSalvage.skipped) {
          const salvageRng = createSeededRng(
            state.seed + state.day * 131 + item.id.length * 17
          );
          const bonusOutcome = computeSalvageLootBonus({
            baseParts: baseRes.parts,
            baseRareFound: rareFound,
            accuracy: interactiveSalvage.accuracy,
            goodPicked: interactiveSalvage.accuracy >= 85 ? 4 : 3,
            totalGood: 4,
            rarePicked: interactiveSalvage.flawless && interactiveSalvage.accuracy >= 96,
            tier: item.tier,
            rng: salvageRng,
          });
          finalParts = bonusOutcome.parts;
          rareFound = bonusOutcome.rareFound;
          bonusPartsAdded = bonusOutcome.bonusPartsAdded;
        }

        const res = {
          parts: finalParts,
          rareFound,
          bonusPartsAdded,
        };

        SoundEngine.playScrewClick();
        SoundEngine.playSuccessTing();

        set((s) => {
          const nextInventory = { ...s.inventory };
          for (const key of res.parts) {
            nextInventory[key] = (nextInventory[key] ?? 0) + 1;
          }
          const nextSeen =
            interactiveSalvage && !s.modulesSeen.includes('TWEEZER_SALVAGE')
              ? [...s.modulesSeen, 'TWEEZER_SALVAGE']
              : s.modulesSeen;
          return {
            clockMinutes: Math.min(
              TIME_BALANCE.nightDurationMinutes,
              s.clockMinutes + JUNK_BIN_BALANCE.disassembleGameMinutes
            ),
            inventory: nextInventory,
            rareParts: s.rareParts + (rareFound ? 1 : 0),
            guaranteedRareJunkPending: guaranteedRare
              ? false
              : s.guaranteedRareJunkPending,
            ownedJunkItems: s.ownedJunkItems.filter((j) => j.id !== junkId),
            modulesSeen: nextSeen,
            stats: {
              ...s.stats,
              junkDisassembledCount: s.stats.junkDisassembledCount + 1,
            },
          };
        });

        const partLabels = res.parts.map((k) => COMPONENT_CATALOG[k].shortName).join(', ');
        get().pushFeedback(
          rareFound
            ? `Dapat${bonusPartsAdded > 0 ? ' +Bonus Pinset' : ''}: ${partLabels} + 1 Komponen Langka (K=100)!`
            : `Berhasil dikanibal${bonusPartsAdded > 0 ? ' (+Bonus Pinset)' : ''}: ${partLabels}.`,
          'success'
        );
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        return res;
      },

      completeCraftProject: (blueprintId, moduleAccuracies) => {
        SoundEngine.unlock();
        const state = get();
        const bp = BLUEPRINTS_BY_ID[blueprintId];
        if (!bp) return null;
        if (!state.blueprintsUnlocked.includes(blueprintId)) return null;

        const consumed = consumeMaterialsForBlueprint(bp, state.inventory, state.rareParts);
        if (!consumed) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Stok komponen tidak cukup untuk menyelesaikan rakitan.', 'error', true);
          return null;
        }

        const uid = `craft_${bp.id}_${Date.now()}_${state.craftedItems.length}`;
        const crafted = evaluateCraftOutcome({
          blueprint: bp,
          moduleAccuracies,
          day: state.day,
          uid,
        });

        SoundEngine.playMemoryUnlock();
        set((s) => ({
          inventory: consumed.nextInventory,
          rareParts: consumed.nextRareParts,
          craftedItems: [...s.craftedItems, crafted],
          craftedAlbumIds: s.craftedAlbumIds.includes(bp.id)
            ? s.craftedAlbumIds
            : [...s.craftedAlbumIds, bp.id],
          featureTelemetry: {
            ...s.featureTelemetry,
            craftedCount: s.featureTelemetry.craftedCount + 1,
          },
        }));
        get().pushFeedback(
          `Rakitan selesai: ${crafted.name} (${crafted.qualityTier} · ${crafted.qualityScore}%)!`,
          'success'
        );
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        return crafted;
      },

      placeCraftOnDisplayShelf: (craftedUid) => {
        SoundEngine.unlock();
        const state = get();
        const target = state.craftedItems.find((it) => it.uid === craftedUid);
        if (!target) return false;
        SoundEngine.playSnapPart(2);
        const nextShelf = placeItemOnDisplayShelf(state.displayShelf, craftedUid);
        set({ displayShelf: nextShelf });
        get().pushFeedback(`${target.name} dipajang di Rak Pajangan Konter.`, 'success');
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      removeCraftFromDisplayShelf: (craftedUid) => {
        SoundEngine.unlock();
        SoundEngine.playSwitchClick();
        set((s) => ({
          displayShelf: removeItemFromDisplayShelf(s.displayShelf, craftedUid),
        }));
        saveStateToLocalStorage(extractGameState(get()));
      },

      applyCraftMod: (craftedUid, mod) => {
        SoundEngine.unlock();
        const state = get();
        const item = state.craftedItems.find((it) => it.uid === craftedUid);
        if (!item) return false;
        if (item.mod === mod) return false;
        if (state.money < CRAFTING_BALANCE.modCost) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Uang kas tidak cukup untuk memasang modifikasi ini.', 'error', true);
          return false;
        }
        SoundEngine.playSnapPart(2);
        const modInfo = CRAFT_MOD_CATALOG[mod];
        set((s) => ({
          money: s.money - CRAFTING_BALANCE.modCost,
          craftedItems: s.craftedItems.map((it) =>
            it.uid === craftedUid ? applyCosmeticModToItem(it, mod) : it
          ),
          dailyStats: {
            ...s.dailyStats,
            expenses: s.dailyStats.expenses + CRAFTING_BALANCE.modCost,
          },
        }));
        get().pushFeedback(`${modInfo.name} dipasang pada ${item.name}!`, 'success');
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      toggleEquipCraftBuff: (blueprintId) => {
        SoundEngine.unlock();
        const state = get();
        const hasItem = state.craftedItems.some((it) => it.blueprintId === blueprintId);
        if (!hasItem) return false;
        const bp = BLUEPRINTS_BY_ID[blueprintId];
        if (!bp?.benchBuff) return false;
        const nextBuffs = toggleCraftBuffSelection(state.activeCraftBuffIds, blueprintId);
        const equippedNow = nextBuffs.includes(blueprintId);
        if (equippedNow) {
          SoundEngine.playSuccessTing();
        } else {
          SoundEngine.playSwitchClick();
        }
        set({ activeCraftBuffIds: nextBuffs });
        get().pushFeedback(
          equippedNow
            ? `Alat bantu aktif: ${bp.benchBuff.label}.`
            : `Alat bantu ${bp.benchBuff.label} dilepas.`,
          'info'
        );
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      giftCraftedItemToCustomer: (craftedUid, queueId) => {
        SoundEngine.unlock();
        const state = get();
        const item = state.craftedItems.find((it) => it.uid === craftedUid);
        const qc = state.queue.find((q) => q.queueId === queueId);
        if (!item || !qc) return null;

        const giftedToday = state.giftsGivenHistory.some(
          (g) => g.day === state.day && g.customerId === qc.customerId
        );
        if (giftedToday) {
          SoundEngine.playSwitchClick();
          get().pushFeedback('Pelanggan ini sudah menerima hadiah rakitan malam ini.', 'info');
          return null;
        }

        const profile = getCustomerProfile(qc.customerId);
        const evalRes = evaluateCraftGiftOutcome({
          craftedItem: item,
          customerId: qc.customerId,
          customerName: profile.name,
          traitLabel: profile.traitLabel,
        });

        const prevCust = state.customers[qc.customerId];
        const nextAffinity = clamp(
          (prevCust?.affinity ?? 0) + evalRes.affinityDelta,
          STORY_BALANCE.minAffinity,
          STORY_BALANCE.maxAffinity
        );

        SoundEngine.playMemoryUnlock();
        const remainingItems = state.craftedItems.filter((it) => it.uid !== craftedUid);
        const stillHasBp = remainingItems.some((it) => it.blueprintId === item.blueprintId);
        const nextActiveBuffs = stillHasBp
          ? state.activeCraftBuffIds
          : state.activeCraftBuffIds.filter((bid) => bid !== item.blueprintId);

        set((s) => ({
          craftedItems: remainingItems,
          displayShelf: removeItemFromDisplayShelf(s.displayShelf, craftedUid),
          activeCraftBuffIds: nextActiveBuffs,
          giftsGivenHistory: [
            ...s.giftsGivenHistory,
            {
              day: s.day,
              customerId: qc.customerId,
              blueprintId: item.blueprintId,
              loved: evalRes.loved,
            },
          ],
          customers: prevCust
            ? {
                ...s.customers,
                [qc.customerId]: {
                  ...prevCust,
                  affinity: nextAffinity,
                },
              }
            : s.customers,
          featureTelemetry: {
            ...s.featureTelemetry,
            giftsGivenCount: s.featureTelemetry.giftsGivenCount + 1,
          },
          mailbox: scheduleMatchingLetterForTrigger(
            s.mailbox,
            LETTERS_CATALOG,
            s,
            'craft_gifted',
            qc.customerId
          ),
        }));

        get().pushFeedback(evalRes.reactionLine, 'success');
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));

        const dialogueLines =
          evalRes.reactionNodeId && STORY_DIALOGUES[evalRes.reactionNodeId]
            ? STORY_DIALOGUES[evalRes.reactionNodeId].lines
            : undefined;
        return {
          ...evalRes,
          dialogueLines,
        };
      },

      syncUnlockedBlueprints: () => {
        set((s) => ({
          blueprintsUnlocked: computeUnlockedBlueprints(s.blueprintsUnlocked, {
            level: s.level,
            memoriesUnlockedCount: s.memoriesUnlocked.length,
            customers: s.customers,
          }),
        }));
      },

      resolveNightEventChoice: (choiceId) => {
        SoundEngine.unlock();
        const state = get();
        if (!state.activeNightEventId) return;
        const resolved = resolveEventChoiceDef(state.activeNightEventId, choiceId);
        if (!resolved) return;

        const { event, choice } = resolved;
        SoundEngine.playSwitchClick();
        if (choice.positive) SoundEngine.playSuccessTing();

        const nextMoney = Math.max(0, state.money + (choice.moneyDelta ?? 0));
        const nextFocus = clamp(
          state.focus + (choice.focusDelta ?? 0),
          FOCUS_BALANCE.minFocus,
          FOCUS_BALANCE.maxFocus
        );
        const nextRep = clamp(state.reputation + (choice.reputationDelta ?? 0), 0, 100);
        const nextFlow = choice.flowDelta
          ? addFlowPartial(state.flow, choice.flowDelta)
          : state.flow;

        const nextInventory = { ...state.inventory };
        if (choice.partKey && choice.partQty) {
          nextInventory[choice.partKey] = Math.max(
            0,
            (nextInventory[choice.partKey] ?? 0) + choice.partQty
          );
        }

        const nextWarmth = { ...state.neighborhoodWarmth };
        if (choice.warmthSpot && choice.warmthDelta) {
          nextWarmth[choice.warmthSpot] = clamp(
            (nextWarmth[choice.warmthSpot] ?? 0) + choice.warmthDelta,
            GANG_WARMTH_BALANCE.minWarmth,
            GANG_WARMTH_BALANCE.maxWarmth
          );
        }

        const nextHistory = state.nightEventHistory.includes(event.id)
          ? state.nightEventHistory
          : [...state.nightEventHistory, event.id];

        set((s) => ({
          money: nextMoney,
          focus: nextFocus,
          reputation: nextRep,
          flow: nextFlow,
          inventory: nextInventory,
          neighborhoodWarmth: nextWarmth,
          activeNightEventStage: 'RESULT',
          activeNightEventOutcomeText: choice.outcomeText,
          nightEventsShownTonight: s.nightEventsShownTonight + 1,
          nightEventHistory: nextHistory,
          lastNightEventId: event.id,
          featureTelemetry: {
            ...s.featureTelemetry,
            nightEventsResolved: s.featureTelemetry.nightEventsResolved + 1,
          },
        }));
        if (choice.positive && state.day >= 7) {
          const eventHeirloom = pickEligibleHeirloomToUnlock(
            state.day,
            Object.keys(get().heirlooms),
            'NIGHT_EVENT'
          );
          if (eventHeirloom) {
            get().unlockHeirloom(eventHeirloom.id);
          }
        }
      },

      dismissNightEvent: () => {
        SoundEngine.playSwitchClick();
        set({
          activeNightEventId: null,
          activeNightEventStage: null,
          activeNightEventOutcomeText: null,
        });
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
      },

      interactNeighborhoodSpot: (spotId) => {
        SoundEngine.unlock();
        const state = get();
        const spot = GANG_SPOTS_BY_ID[spotId];
        if (!spot) return false;
        if (state.gangInteractionsToday.includes(spotId)) {
          SoundEngine.playSwitchClick();
          get().pushFeedback(`Sudah menyapa ${spot.name} hari ini.`, 'info');
          return false;
        }
        if (state.gangInteractionsToday.length >= 3) {
          SoundEngine.playSwitchClick();
          get().pushFeedback('Batas 3 kunjungan tetangga hari ini sudah tercapai.', 'info');
          return false;
        }
        SoundEngine.playSuccessTing();
        set((s) => ({
          neighborhoodWarmth: applySpotWarmth(s.neighborhoodWarmth, spotId, 1),
          gangInteractionsToday: [...s.gangInteractionsToday, spotId],
          focus: clamp(
            s.focus + spot.visitFocusDelta,
            FOCUS_BALANCE.minFocus,
            FOCUS_BALANCE.maxFocus
          ),
        }));
        get().pushFeedback(
          `${spot.visitOutcome} (+1 Kehangatan ${spot.name}, +${spot.visitFocusDelta} Fokus)`,
          'success'
        );
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      toggleRadioActive: () => {
        SoundEngine.unlock();
        const state = get();
        const nextActive = !state.radioState.active;
        if (!nextActive) {
          SoundEngine.playSwitchClick();
          set({
            radioState: {
              ...state.radioState,
              active: false,
            },
          });
          saveStateToLocalStorage(extractGameState(get()));
          return;
        }

        const validStation = isRadioStationAvailable(
          state.radioState.stationId,
          state.weather,
          state.storyFlags
        )
          ? state.radioState.stationId
          : 'GANG_FM';
        const seg = selectNextRadioSegment({
          stationId: validStation,
          day: state.day,
          seed: state.seed,
          weather: state.weather,
          storyFlags: state.storyFlags,
          totalWarmth: getTotalGangWarmth(state.neighborhoodWarmth),
          lastSegmentId: state.radioState.lastSegmentId,
          tickBucket: Math.floor(state.clockMinutes / 20),
          customTapes: state.tapesOwned,
        });
        SoundEngine.playRadioCue(validStation);
        set((s) => ({
          radioState: {
            ...s.radioState,
            active: true,
            stationId: validStation,
            lastSegmentId: seg.id,
            segmentsHeardCount: s.radioState.segmentsHeardCount + 1,
          },
          featureTelemetry: {
            ...s.featureTelemetry,
            radioSegmentsPlayed: s.featureTelemetry.radioSegmentsPlayed + 1,
          },
        }));
        get().pushFeedback(`Radio Gang dinyalakan: ${formatRadioCaption(seg)}`, 'info');
        saveStateToLocalStorage(extractGameState(get()));
      },

      selectRadioStation: (stationId) => {
        SoundEngine.unlock();
        const state = get();
        if (!isRadioStationAvailable(stationId, state.weather, state.storyFlags)) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback(
            'Frekuensi Misterius 87.9 MHz hanya jernih saat badai petir atau setelah dipercaya K.',
            'warn'
          );
          return false;
        }
        const seg = selectNextRadioSegment({
          stationId,
          day: state.day,
          seed: state.seed,
          weather: state.weather,
          storyFlags: state.storyFlags,
          totalWarmth: getTotalGangWarmth(state.neighborhoodWarmth),
          lastSegmentId: state.radioState.lastSegmentId,
          tickBucket: state.radioState.segmentsHeardCount + 1,
          customTapes: state.tapesOwned,
        });
        SoundEngine.playRadioCue(stationId);
        set((s) => ({
          radioState: {
            ...s.radioState,
            active: true,
            stationId,
            lastSegmentId: seg.id,
            segmentsHeardCount: s.radioState.segmentsHeardCount + 1,
          },
          featureTelemetry: {
            ...s.featureTelemetry,
            radioSegmentsPlayed: s.featureTelemetry.radioSegmentsPlayed + 1,
          },
        }));
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      advanceRadioSegment: () => {
        SoundEngine.unlock();
        const state = get();
        const validStation = isRadioStationAvailable(
          state.radioState.stationId,
          state.weather,
          state.storyFlags
        )
          ? state.radioState.stationId
          : 'GANG_FM';
        const seg = selectNextRadioSegment({
          stationId: validStation,
          day: state.day,
          seed: state.seed,
          weather: state.weather,
          storyFlags: state.storyFlags,
          totalWarmth: getTotalGangWarmth(state.neighborhoodWarmth),
          lastSegmentId: state.radioState.lastSegmentId,
          tickBucket: state.radioState.segmentsHeardCount + 1,
          customTapes: state.tapesOwned,
        });
        SoundEngine.playRadioCue(validStation);
        set((s) => ({
          radioState: {
            ...s.radioState,
            active: true,
            stationId: validStation,
            lastSegmentId: seg.id,
            segmentsHeardCount: s.radioState.segmentsHeardCount + 1,
          },
          featureTelemetry: {
            ...s.featureTelemetry,
            radioSegmentsPlayed: s.featureTelemetry.radioSegmentsPlayed + 1,
          },
        }));
      },

      recruitOrResumeIntern: () => {
        SoundEngine.unlock();
        const state = get();
        if (!state.internState.recruited) {
          const check = isInternEligible(state.level, state.neighborhoodWarmth);
          if (!check.eligible) {
            SoundEngine.playErrorBuzz();
            get().pushFeedback(
              'Syarat rekrut Dimas: Level Bengkel >= 4 dan Kehangatan Gang >= 2.',
              'warn',
              true
            );
            return false;
          }
          SoundEngine.playSuccessTing();
          set((s) => ({
            internState: {
              ...s.internState,
              recruited: true,
              dismissed: false,
              activeTask: s.internState.activeTask ?? 'CLEAN_DUST',
            },
          }));
          get().pushFeedback('Dimas bergabung sebagai anak magang sore!', 'success');
          get().refreshAchievements();
          saveStateToLocalStorage(extractGameState(get()));
          return true;
        }

        SoundEngine.playSuccessTing();
        set((s) => ({
          internState: {
            ...s.internState,
            dismissed: false,
            activeTask: s.internState.activeTask ?? 'CLEAN_DUST',
          },
        }));
        get().pushFeedback('Dimas kembali membantu tugas sore bengkel.', 'info');
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      dismissInternSoftly: () => {
        SoundEngine.playSwitchClick();
        set((s) => ({
          internState: {
            ...s.internState,
            dismissed: true,
          },
        }));
        get().pushFeedback(
          'Dimas diistirahatkan sementara. Kamu bisa memanggilnya lagi kapan saja tanpa penalti.',
          'info'
        );
        saveStateToLocalStorage(extractGameState(get()));
      },

      setInternTask: (taskId) => {
        SoundEngine.playSwitchClick();
        set((s) => ({
          internState: {
            ...s.internState,
            activeTask: taskId,
          },
        }));
        const task = INTERN_TASKS[taskId];
        get().pushFeedback(`Tugas sore Dimas diatur ke: ${task.title}.`, 'info');
        saveStateToLocalStorage(extractGameState(get()));
      },

      startSeason: (seasonId) => {
        SoundEngine.unlock();
        const state = get();
        if (
          !isSeasonsModeUnlocked({
            day: state.day,
            endlessMode: state.endlessMode,
            ngPlusCount: state.ngPlusCount,
            seenEndings: state.seenEndings,
          })
        ) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback(
            'Musim Gang terbuka setelah Hari 14, Mode Santai, atau New Game+.',
            'warn'
          );
          return false;
        }
        const def = SEASONS_BY_ID[seasonId];
        if (!def) return false;
        const nextProg = startSeasonRun(state.seasonsProgress, seasonId);
        const seasonWeather = getSeasonWeatherForNight(nextProg) ?? state.weather;
        SoundEngine.playSuccessTing();
        set((s) => ({
          seasonsProgress: nextProg,
          weather: seasonWeather,
          weatherByDay: { ...s.weatherByDay, [s.day]: seasonWeather },
        }));
        get().pushFeedback(
          `Memulai Musim Gang "${def.title}" (Malam 1/7)! Buka toko malam untuk memulai kisah.`,
          'success'
        );
        if (state.day >= 9) {
          const seasonHeirloom = pickEligibleHeirloomToUnlock(
            state.day,
            Object.keys(get().heirlooms),
            'SEASON'
          );
          if (seasonHeirloom) {
            get().unlockHeirloom(seasonHeirloom.id);
          }
        }
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      buyOrEquipCosmetic: (cosmeticId) => {
        SoundEngine.unlock();
        const item = COSMETICS_BY_ID[cosmeticId];
        if (!item) return false;
        const state = get();
        const alreadyUnlocked = state.cosmeticsUnlocked.includes(cosmeticId);
        if (!alreadyUnlocked && state.money < item.price) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Uang kas tidak cukup untuk item gaya ini.', 'error', true);
          return false;
        }

        const catKey =
          item.category === 'HAIR'
            ? 'hair'
            : item.category === 'JACKET'
              ? 'jacket'
              : item.category === 'HAT'
                ? 'hat'
                : 'accessory';

        SoundEngine.playSuccessTing();
        set((s) => ({
          money: alreadyUnlocked ? s.money : s.money - item.price,
          cosmeticsUnlocked: alreadyUnlocked
            ? s.cosmeticsUnlocked
            : [...s.cosmeticsUnlocked, cosmeticId],
          equippedCosmetics: {
            ...s.equippedCosmetics,
            [catKey]: cosmeticId,
          },
          dailyStats: !alreadyUnlocked
            ? {
                ...s.dailyStats,
                expenses: s.dailyStats.expenses + item.price,
              }
            : s.dailyStats,
        }));
        get().pushFeedback(
          alreadyUnlocked
            ? `${item.name} dikenakan.`
            : `Membeli & memakai ${item.name}!`,
          'success'
        );
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      updateCosmeticColor: (field, hex) => {
        SoundEngine.playSwitchClick();
        set((s) => ({
          equippedCosmetics: {
            ...s.equippedCosmetics,
            [field]: hex,
          },
        }));
        saveStateToLocalStorage(extractGameState(get()));
      },

      moveToolLayoutItem: (index, direction) => {
        SoundEngine.playSwitchClick();
        set((s) => ({
          toolLayout: reorderToolLayout(s.toolLayout, index, direction),
        }));
        saveStateToLocalStorage(extractGameState(get()));
      },

      resetToolLayout: () => {
        SoundEngine.playSwitchClick();
        set({
          toolLayout: [
            'SCREWDRIVER',
            'BRUSH',
            'MULTIMETER',
            'SOLDER',
            'DESOLDER_PUMP',
            'CABLE',
          ],
        });
        saveStateToLocalStorage(extractGameState(get()));
      },

      drinkBeverage: (kind) => {
        SoundEngine.unlock();
        const state = get();
        if (state.settings.zenMode) return false;
        const stats = buildEffectiveStatsForState(state);

        if (kind === 'FREE_TUBRUK') {
          if (stats.freeCoffeesPerNight <= 0 || state.freeCoffeeUsedTonight) return false;
          SoundEngine.playSuccessTing();
          set({
            focus: FOCUS_BALANCE.maxFocus,
            freeCoffeeUsedTonight: true,
          });
          get().pushFeedback('Kopi Tubruk gratis diteguk — Fokus pulih 100%!', 'success');
          return true;
        }

        const gangBonuses = computeNeighborhoodBonuses(state.neighborhoodWarmth);
        const rawCost = kind === 'TEA' ? FOCUS_BALANCE.teaCost : FOCUS_BALANCE.coffeeCost;
        const cost = Math.max(
          2000,
          Math.round((rawCost * (1 - gangBonuses.warungDiscountRate)) / 500) * 500
        );
        const baseGain = kind === 'TEA' ? FOCUS_BALANCE.teaRestore : FOCUS_BALANCE.coffeeRestore;
        const gain = Math.round(baseGain * stats.coffeeRestoreMultiplier);
        if (state.money < cost) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Kas tidak cukup untuk menyeduh minuman.', 'error', true);
          return false;
        }

        SoundEngine.playSuccessTing();
        set((s) => ({
          money: s.money - cost,
          focus: clamp(s.focus + gain, FOCUS_BALANCE.minFocus, FOCUS_BALANCE.maxFocus),
          dailyStats: {
            ...s.dailyStats,
            expenses: s.dailyStats.expenses + cost,
          },
        }));
        get().pushFeedback(
          kind === 'TEA' ? `Teh hangat (+${gain} Fokus).` : `Kopi hitam (+${gain} Fokus).`,
          'info'
        );
        get().checkPassiveEasterEggs({ drankCoffee: kind === 'COFFEE' });
        get().refreshAchievements();
        return true;
      },

      openShopNightShift: () => {
        SoundEngine.unlock();
        SoundEngine.playDoorBell();
        nightTelemetryAcc = createEmptyTelemetryAccumulator();
        const state = get();
        const decorBuffs = computeDecorBuffs(state.decorSlots);
        const cardMods = getNightCardModifiers(state.activeNightCardId);
        const stats = buildEffectiveStatsForState(state, {
          startingFocusBonus: decorBuffs.startingFocusBonus,
          patienceBonus: decorBuffs.patienceBonus,
        });
        const craftBuffs = computeEquippedCraftBuffs(
          state.activeCraftBuffIds,
          state.craftedItems
        );
        const gangBonuses = computeNeighborhoodBonuses(state.neighborhoodWarmth);
        const cardPatienceScale = Math.max(
          0.5,
          1 +
            cardMods.patienceMultiplierDelta +
            craftBuffs.patienceBonusRate +
            gangBonuses.extraPatienceRate
        );
        const arrivals = generateDailyArrivals(
          state.day,
          state.seed,
          state.shoddyReturnQueue,
          { state }
        );

        // Pelanggan dengan order titipan READY dijadwalkan menjemput lebih awal malam ini
        const readyCarryOvers = state.activeOrders.filter(
          (o) => o.isCarryOver && o.status === 'READY'
        );
        const carryOverQueue: QueueCustomer[] = readyCarryOvers.map((order, idx) =>
          createQueueCustomer(
            {
              minute: 5 + idx * 10,
              customerId: order.customerId,
              deviceId: order.deviceId,
              spawned: true,
            },
            state.day,
            state.seed,
            90 + idx,
            order,
            stats.customerPatienceMultiplier * cardPatienceScale,
            state.isWeekendRush
          )
        );

        const sariSnack = shouldTriggerWeekendSnack(
          state.isWeekendRush,
          Boolean(state.storyFlags[STORY_FLAGS.SARI_SHOP_THRIVING]),
          state.day,
          state.seed
        );
        const internRun = runInternEveningShift({
          intern: state.internState,
          day: state.day,
          seed: state.seed,
          currentMoney: state.money,
        });
        const nextInvAfterIntern = { ...state.inventory };
        for (const [pk, q] of Object.entries(internRun.bonusParts)) {
          const key = pk as ComponentKey;
          nextInvAfterIntern[key] = (nextInvAfterIntern[key] ?? 0) + (q ?? 0);
        }
        const heirloomFocusBonus = computeHeirloomPassiveFocusBonus(state.heirlooms);
        const morningHeirloomDrain =
          !state.settings.zenMode && state.heirloomStageDoneMorningDay === state.day
            ? HEIRLOOM_BALANCE.morningFocusCost
            : 0;
        const initialFocus = Math.min(
          FOCUS_BALANCE.maxFocus,
          Math.max(
            20,
            FOCUS_BALANCE.startingNightFocus +
              stats.decorStartingFocusBonus +
              stats.layoutFocusBonus +
              craftBuffs.focusStartBonus +
              heirloomFocusBonus +
              internRun.focusBonusApplied +
              (sariSnack ? WEEKEND_BALANCE.sariSnackFocusBonus : 0) -
              morningHeirloomDrain
          )
        );
        const ranInternTask = internRun.nextInternState.tasksCompleted > state.internState.tasksCompleted;
        const arcNodeToTrigger =
          state.day !== 14 || state.endlessMode
            ? pickNextDimasArcNode(internRun.nextInternState)
            : null;
        const nextInternWithArc = arcNodeToTrigger
          ? {
              ...internRun.nextInternState,
              arcStage: Math.min(3, internRun.nextInternState.arcStage + 1) as 0 | 1 | 2 | 3,
            }
          : internRun.nextInternState;

        const rolledSky = rollSkyEventForNight({
          seed: state.seed,
          day: state.day,
          lastSkyEventDay: state.lastSkyEventDay,
          skyEventsSeen: state.skyEventsSeen,
          pendingKStoryId: state.pendingKStoryId,
        });
        const skyMem =
          rolledSky && MEMORIES_BY_ID[rolledSky.memoryId]
            ? MEMORIES_BY_ID[rolledSky.memoryId]
            : null;

        set((s) => {
          const unlockedRecipes = new Set<BrewVariantId>(s.brewState.recipesUnlocked);
          if ((s.customers.char_sari?.affinity ?? 0) >= 3 || s.day % 7 === 0) {
            unlockedRecipes.add('TEH_TUBRUK');
          }
          if (s.level >= 3 || getTotalGangWarmth(s.neighborhoodWarmth) >= 10) {
            unlockedRecipes.add('WEDANG_JAHE');
          }
          const syncedBaut = syncBautEvolutionProgress(s.bautEvolution, s);
          const nextBuff =
            s.brewState.activeBuff && s.brewState.activeBuff.remainingNights > 0
              ? s.brewState.activeBuff
              : null;

          return {
            phase: 'NIGHT_SHIFT',
            viewMode: 'COUNTER',
            nightSubState: 'COUNTER_IDLE',
            clockMinutes: 0,
            isPaused: false,
            brewState: {
              ...s.brewState,
              recipesUnlocked: Array.from(unlockedRecipes),
              activeBuff: nextBuff,
            },
            bautEvolution: syncedBaut,
            activeSkyEventId: rolledSky ? rolledSky.id : null,
            nightGuestState: {
              ...s.nightGuestState,
              activeGuestIdTonight: null,
              activeGuestCueActive: false,
            },
          lastSkyEventDay: rolledSky ? s.day : s.lastSkyEventDay,
          skyEventsSeen:
            rolledSky && !s.skyEventsSeen.includes(rolledSky.id)
              ? [...s.skyEventsSeen, rolledSky.id]
              : s.skyEventsSeen,
          memoriesUnlocked:
            skyMem && !s.memoriesUnlocked.includes(skyMem.id)
              ? [...s.memoriesUnlocked, skyMem.id]
              : s.memoriesUnlocked,
          newMemoriesTonight:
            skyMem && !s.memoriesUnlocked.includes(skyMem.id)
              ? [...s.newMemoriesTonight, skyMem]
              : s.newMemoriesTonight,
          money: Math.max(0, s.money - internRun.wagePaid),
          inventory: nextInvAfterIntern,
          internState: nextInternWithArc,
          displaySoldTonight: 0,
          heirlooms: resetHeirloomNightRetries(s.heirlooms),
          activeNightEventId: null,
          activeNightEventStage: null,
          activeNightEventOutcomeText: null,
          nightEventsShownTonight: 0,
          focus: initialFocus,
          weekendSnackReceived: sariSnack,
          freeCoffeeUsedTonight: false,
          highPowerToolUsedToday: false,
          blackoutState: scheduleBlackoutForNight(
            state.weather,
            state.day,
            state.seed
          ),
          scheduledArrivals: arrivals,
          queue: carryOverQueue.slice(0, TIME_BALANCE.maxQueueSize),
          activeQueueCustomerId: null,
          activeInterview: null,
          lastPayoutPreview: null,
          dailyStats: internRun.wagePaid > 0
            ? {
                ...s.dailyStats,
                expenses: s.dailyStats.expenses + internRun.wagePaid,
              }
            : s.dailyStats,
          featureTelemetry: ranInternTask
            ? {
                ...s.featureTelemetry,
                internTasksRun: s.featureTelemetry.internTasksRun + 1,
              }
            : s.featureTelemetry,
          };
        });

        if (internRun.reportLine) {
          get().pushFeedback(internRun.reportLine, 'info');
        }
        if (sariSnack) {
          get().pushFeedback(
            'Malam Minggu: Bu Sari kirim kue hangat dari seberang! (+20 Fokus)',
            'success'
          );
        }

        const seasonNode = getSeasonStoryNodeForNight(state.seasonsProgress);
        const seasonEventKey = seasonNode
          ? `season_${state.seasonsProgress.activeSeasonId}_d${state.seasonsProgress.seasonDay}`
          : null;

        if (
          state.day === 14 &&
          !state.endlessMode &&
          !state.unlockedEvents.includes('epilogue_d14_seen')
        ) {
          set((s) => ({
            unlockedEvents: [...s.unlockedEvents, 'epilogue_d14_seen'],
          }));
          get().triggerStoryScene('epilogue_d14_sari');
        } else if (arcNodeToTrigger && STORY_DIALOGUES[arcNodeToTrigger]) {
          get().triggerStoryScene(arcNodeToTrigger);
        } else if (
          seasonNode &&
          seasonEventKey &&
          !state.unlockedEvents.includes(seasonEventKey) &&
          STORY_DIALOGUES[seasonNode]
        ) {
          set((s) => ({
            unlockedEvents: [...s.unlockedEvents, seasonEventKey],
          }));
          get().triggerStoryScene(seasonNode);
        }

        saveStateToLocalStorage(extractGameState(get()));
      },

      resolveBlackoutBackupSwitch: () => {
        SoundEngine.unlock();
        SoundEngine.playSwitchClick();
        SoundEngine.playSuccessTing();
        const state = get();
        if (!state.blackoutState.active) return;
        const nextState = applyBlackoutSuccess(state);
        set({
          focus: nextState.focus,
          blackoutState: nextState.blackoutState,
        });
        get().pushFeedback(
          'Aki cadangan menyala! Lampu kembali terang (+10 Fokus).',
          'success'
        );
      },

      tickNightShift: (deltaRealSeconds) => {
        const state = get();
        if (
          state.phase !== 'NIGHT_SHIFT' ||
          state.isPaused ||
          state.nightSubState === 'STORY_SCENE' ||
          state.activeNightEventId !== null
        ) {
          return;
        }
        const clampedDelta = Math.min(deltaRealSeconds, 0.25);

        // Jika blackout aktif: jam game, kesabaran, dan decay Fokus berhenti
        if (state.blackoutState.active) {
          const tickRes = tickBlackoutTimer(
            state.blackoutState,
            clampedDelta,
            state.settings.zenMode
          );
          if (tickRes.timedOut) {
            SoundEngine.playErrorBuzz();
            const timedState = applyBlackoutTimeout(state);
            set({
              focus: timedState.focus,
              blackoutState: timedState.blackoutState,
            });
            get().pushFeedback(
              'Listrik pulih otomatis, tapi gelap mendadak bikin Fokus -15.',
              'warn',
              true
            );
          } else {
            set({ blackoutState: tickRes.nextState });
          }
          return;
        }

        // Cek pemicu blackout terjadwal
        if (shouldTriggerBlackoutNow(state)) {
          SoundEngine.playErrorBuzz();
          const craftBuffs = computeEquippedCraftBuffs(
            state.activeCraftBuffIds,
            state.craftedItems
          );
          const activated = activateBlackout(state.blackoutState);
          set({
            blackoutState: {
              ...activated,
              remainingSeconds:
                activated.remainingSeconds + craftBuffs.blackoutExtraSeconds,
            },
          });
          get().pushFeedback(
            'LISTRIK PADAM! Nyalakan Sakelar Aki Cadangan di pojok kiri bawah!',
            'error',
            true
          );
          return;
        }

        const scenarioSpec = state.activeScenarioRunId
          ? getScenarioById(state.activeScenarioRunId)
          : undefined;
        const scenarioMods = scenarioSpec ? extractScenarioModifiers(scenarioSpec) : null;
        if (scenarioMods) {
          scenarioLiveAcc.realElapsedSeconds += clampedDelta;
          for (const ev of scenarioMods.scheduledEvents) {
            if (
              ev.kind === 'BLACKOUT' &&
              scenarioLiveAcc.realElapsedSeconds - scenarioLiveAcc.lastBlackoutTriggerAtSec >=
                ev.everySeconds
            ) {
              scenarioLiveAcc.lastBlackoutTriggerAtSec = scenarioLiveAcc.realElapsedSeconds;
              SoundEngine.playErrorBuzz();
              const activated = activateBlackout(state.blackoutState);
              set({ blackoutState: activated });
              get().pushFeedback(
                'Pemadaman Skenario! Nyalakan sakelar aki cadangan.',
                'error',
                true
              );
              return;
            }
          }
        }

        const decorBuffs = computeDecorBuffs(state.decorSlots);
        const cardMods = getNightCardModifiers(state.activeNightCardId);
        const stats = buildEffectiveStatsForState(state, {
          startingFocusBonus: decorBuffs.startingFocusBonus,
          patienceBonus: decorBuffs.patienceBonus,
        });

        const counterSpeedScale =
          state.viewMode === 'COUNTER' ? state.settings.gameSpeed ?? 1 : 1;
        const minuteRate =
          getGameMinutesPerRealSecond(state.viewMode, state.settings.zenMode) *
          (scenarioMods?.timeScale ?? 1) *
          counterSpeedScale;
        const nextMinutes = Math.min(
          TIME_BALANCE.nightDurationMinutes,
          state.clockMinutes + clampedDelta * minuteRate
        );

        // Fokus berkurang di Workbench (nonaktif di Zen Mode)
        const nextFocus =
          state.viewMode === 'WORKBENCH' && !state.settings.zenMode
            ? clamp(
                state.focus -
                  clampedDelta *
                    FOCUS_BALANCE.decayPerRealSecond *
                    stats.focusDecayMultiplier *
                    cardMods.focusDecayMultiplier,
                FOCUS_BALANCE.minFocus,
                FOCUS_BALANCE.maxFocus
              )
            : state.focus;

        let nextArrivals = state.scheduledArrivals;
        let nextQueue = state.queue;
        let spawnedAny = false;
        let rejectedFull = false;

        const gangBonuses = computeNeighborhoodBonuses(state.neighborhoodWarmth);
        const ambienceEval = computeLiveAmbience(extractGameState(state));
        let nextReactionHistory = state.reactionHistory ?? [];
        const hasDecorEquipped = Object.values(state.decorSlots ?? {}).some(Boolean);
        const patienceMult =
          stats.customerPatienceMultiplier *
          (1 + gangBonuses.extraPatienceRate + ambienceEval.patienceBonusRate);

        if (nextMinutes < TIME_BALANCE.nightDurationMinutes) {
          nextArrivals = state.scheduledArrivals.map((arr, idx) => {
            if (!arr.spawned && nextMinutes >= arr.minute) {
              if (canEnqueueCustomer(nextQueue)) {
                const qc = createQueueCustomer(
                  arr,
                  state.day,
                  state.seed,
                  idx,
                  undefined,
                  patienceMult,
                  state.isWeekendRush
                );
                if (!qc.storyEventId) {
                  const custTrait = getCustomerProfile(qc.customerId)?.trait;
                  const rx = pickContextualReaction(
                    {
                      shopTheme: state.shopTheme,
                      ambienceScore: ambienceEval.score,
                      weather: state.weather,
                      hasDecorEquipped,
                      hasCatBaut: state.ownedUpgrades.includes('kucing_baut'),
                      hasTapePlaying: Boolean(state.activeTapeId || state.ownedUpgrades.includes('pemutar_lofi')),
                      hasEtalaseHeirloom: (state.etalaseHeirloomIds?.length ?? 0) > 0,
                      hasCraftShelf: state.displayShelf.length > 0,
                      flowLevel: state.flow,
                      activeSeasonId: state.seasonsProgress?.activeSeasonId ?? null,
                      lastResultTier: state.lastResultTier,
                      customerTrait: custTrait,
                      seed: state.seed + state.day * 79 + idx * 17,
                      interactionTick: Math.floor(nextMinutes) + nextQueue.length,
                    },
                    nextReactionHistory
                  );
                  nextReactionHistory = rx.nextHistoryIds;
                  const tplGreeting = composeTemplateText({
                    kind: 'GREETING_COUNTER',
                    customerName: qc.customerName,
                    deviceName: DEVICES[qc.deviceId]?.name ?? qc.deviceId,
                    weather: state.weather,
                    clockMinutes: nextMinutes,
                    shopTheme: state.shopTheme,
                    trait: custTrait,
                    seed: state.seed + state.day * 193 + idx * 31,
                  });
                  qc.greetingLine = `${tplGreeting} "${rx.reaction.text}"`;
                }
                nextQueue = [...nextQueue, qc];
                spawnedAny = true;
              } else {
                rejectedFull = true;
              }
              return { ...arr, spawned: true };
            }
            return arr;
          });
        }

        let nextNightGuestState = state.nightGuestState;
        let ngDoorChime = false;
        if (
          nextMinutes >= NIGHT_GUEST_BALANCE.startClockMinutes &&
          nextMinutes < TIME_BALANCE.nightDurationMinutes &&
          !nextNightGuestState.activeGuestIdTonight &&
          canEnqueueCustomer(nextQueue) &&
          shouldTriggerNightGuestTonight({
            seed: state.seed,
            day: state.day,
            weather: state.weather,
            ambienceScore: ambienceEval.score,
            isWeekend: state.isWeekendRush,
            lastGuestDay: nextNightGuestState.lastGuestDay,
            isSafeMode: isCorruptSaveOverwriteBlocked(),
            isBusyStoryNight: state.pendingKStoryId ? true : undefined,
          })
        ) {
          const prevNgId =
            nextNightGuestState.guestHistory[nextNightGuestState.guestHistory.length - 1]
              ?.guestId ?? null;
          const pickedNg = pickEligibleNightGuest({
            seed: state.seed,
            day: state.day,
            guestsMetIds: nextNightGuestState.guestsMetIds,
            guestArcStages: nextNightGuestState.guestArcStages,
            previousGuestId: prevNgId,
          });
          const ngCopy = getNightGuestDisplayCopy(
            pickedNg,
            Boolean(state.settings.noSupernatural)
          );
          const ngQueueItem: QueueCustomer = {
            queueId: `q_ng_${state.day}_${pickedNg.id}`,
            customerId: pickedNg.id,
            customerName: ngCopy.name,
            deviceId: pickedNg.deviceId,
            patience: 240,
            maxPatience: 240,
            arrivalMinute: Math.round(nextMinutes),
            isStoryCustomer: false,
            isPickup: false,
            requiresSameNight: false,
            greetingLine: ngCopy.greeting,
          };
          nextQueue = [...nextQueue, ngQueueItem];
          nextNightGuestState = {
            ...nextNightGuestState,
            guestsMetIds: nextNightGuestState.guestsMetIds.includes(pickedNg.id)
              ? nextNightGuestState.guestsMetIds
              : [...nextNightGuestState.guestsMetIds, pickedNg.id],
            activeGuestIdTonight: pickedNg.id,
            activeGuestCueActive: true,
            lastGuestDay: state.day,
          };
          ngDoorChime = true;
        }

        const patienceTick = tickPatienceQueue(
          nextQueue,
          clampedDelta * counterSpeedScale,
          state.viewMode,
          state.settings.zenMode,
          state.nightSubState === 'INSPECTION' ? state.activeQueueCustomerId : null
        );

        let nextRep = state.reputation;
        let nextActiveQueueCustomerId = state.activeQueueCustomerId;
        let nextNightSubState = state.nightSubState;

        if (patienceTick.timedOutCount > 0) {
          nextRep = clamp(
            nextRep +
              patienceTick.timedOutCount * TIME_BALANCE.patienceTimeoutReputationPenalty,
            0,
            100
          );
          if (
            nextActiveQueueCustomerId &&
            !patienceTick.nextQueue.some((q) => q.queueId === nextActiveQueueCustomerId)
          ) {
            nextActiveQueueCustomerId = null;
            if (state.viewMode === 'COUNTER') {
              nextNightSubState = 'COUNTER_IDLE';
            }
          }
        }

        if (ngDoorChime) {
          SoundEngine.playNightGuestChime();
        } else if (spawnedAny) {
          SoundEngine.playDoorBell();
        }
        if (state.telemetryOptIn && Math.floor(nextMinutes / 15) !== Math.floor(state.clockMinutes / 15)) {
          nightTelemetryAcc = recordFocusTelemetry(nightTelemetryAcc, nextFocus);
        }
        let nextRadio = state.radioState;
        let nextRadioPlayInc = 0;
        if (
          state.radioState.active &&
          Math.floor(nextMinutes / 20) !== Math.floor(state.clockMinutes / 20)
        ) {
          const validStation = isRadioStationAvailable(
            state.radioState.stationId,
            state.weather,
            state.storyFlags
          )
            ? state.radioState.stationId
            : 'GANG_FM';
          const seg = selectNextRadioSegment({
            stationId: validStation,
            day: state.day,
            seed: state.seed,
            weather: state.weather,
            storyFlags: state.storyFlags,
            totalWarmth: getTotalGangWarmth(state.neighborhoodWarmth),
            lastSegmentId: state.radioState.lastSegmentId,
            tickBucket: Math.floor(nextMinutes / 20),
          });
          nextRadio = {
            ...state.radioState,
            stationId: validStation,
            lastSegmentId: seg.id,
            segmentsHeardCount: state.radioState.segmentsHeardCount + 1,
          };
          nextRadioPlayInc = 1;
        }

        set({
          clockMinutes: nextMinutes,
          focus: nextFocus,
          ambienceScore: ambienceEval.score,
          reactionHistory: nextReactionHistory,
          scheduledArrivals: nextArrivals,
          queue: patienceTick.nextQueue,
          reputation: nextRep,
          activeQueueCustomerId: nextActiveQueueCustomerId,
          nightSubState: nextNightSubState,
          radioState: nextRadio,
          nightGuestState: nextNightGuestState,
          featureTelemetry: nextRadioPlayInc
            ? {
                ...state.featureTelemetry,
                radioSegmentsPlayed:
                  state.featureTelemetry.radioSegmentsPlayed + nextRadioPlayInc,
              }
            : state.featureTelemetry,
        });

        if (patienceTick.timedOutCount > 0) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Pelanggan pergi karena kelamaan menunggu (-1 Reputasi).', 'warn', true);
        } else if (rejectedFull) {
          get().pushFeedback('Antrean penuh (maks 3)! Pelanggan ke-4 pergi.', 'info');
        } else if (
          shouldTriggerNightEventNow({
            clockMinutes: nextMinutes,
            nightSubState: nextNightSubState,
            activeNightEventId: state.activeNightEventId,
            blackoutActive: state.blackoutState.active,
            nightEventsShownTonight: state.nightEventsShownTonight,
            day: state.day,
            seed: state.seed,
          })
        ) {
          const totalWarmth = Object.values(state.neighborhoodWarmth).reduce(
            (sum, v) => sum + v,
            0
          );
          const posBias = Math.min(
            GANG_WARMTH_BALANCE.maxPositiveEventBias + 0.1,
            totalWarmth * 0.005 + ambienceEval.positiveEventChanceBonus
          );
          const ev = pickNextNightEvent({
            day: state.day,
            seed: state.seed,
            weather: state.weather,
            isWeekendRush: state.isWeekendRush,
            nightEventsShownTonight: state.nightEventsShownTonight,
            lastNightEventId: state.lastNightEventId,
            nightEventHistory: state.nightEventHistory,
            positiveBias: posBias,
          });
          SoundEngine.playDoorBell();
          set({
            activeNightEventId: ev.id,
            activeNightEventStage: 'DIALOGUE',
            activeNightEventOutcomeText: null,
          });
        }
      },

      openCustomerInspection: (queueId) => {
        SoundEngine.unlock();
        SoundEngine.playSwitchClick();
        const state = get();
        const customer = state.queue.find((q) => q.queueId === queueId);
        if (!customer) return;

        const readyOrder = findReadyOrderForQueue(state.activeOrders, customer);
        if (readyOrder) {
          const rng = createSeededRng(state.seed + state.day * 33 + state.dailyStats.repairsCompleted);
          const adaptive = evaluateAdaptiveDifficulty(state);
          const cardMods = getNightCardModifiers(state.activeNightCardId);
          const amb = computeLiveAmbience(extractGameState(state));
          const effStats = buildEffectiveStatsForState(state);
          let payout = calculateRepairPayout(readyOrder, rng(), {
            flowLevel: state.flow,
            zenMode: state.settings.zenMode,
            difficultyPreset: state.difficultyPreset,
            extraTipMultiplier:
              adaptive.tipBonus +
              cardMods.tipMultiplierDelta +
              amb.tipBonusRate +
              effStats.styleTipBonusRate,
            servicePayMultiplierDelta: cardMods.servicePayMultiplierDelta,
            completedAtRealMs: Date.now(),
            applyCustomerTraits: true,
          });
          // Hari 1 (mode tutorial aktif): barang tidak bisa Botched
          if (isTutorialPracticeMode(state) && payout.resultTier === 'BOTCHED') {
            payout = {
              ...payout,
              resultTier: 'FUNCTIONAL',
              qualityScore: Math.max(65, payout.qualityScore),
              collectedServicePay: Math.max(readyOrder.basePay, payout.collectedServicePay),
              penaltyRefund: 0,
              netDelta:
                Math.max(readyOrder.basePay, payout.collectedServicePay) +
                payout.tip +
                payout.challengeBonus,
              reputationDelta: 1,
            };
          }
          set({
            activeQueueCustomerId: queueId,
            selectedOrderId: readyOrder.orderId,
            nightSubState: 'HANDOVER',
            lastPayoutPreview: payout,
          });
          return;
        }

        if (customer.commissionBriefId) {
          set({
            activeQueueCustomerId: queueId,
            activeInterview: null,
            nightSubState: 'INSPECTION',
          });
          return;
        }

        const existingSession =
          state.activeInterview && state.activeInterview.queueId === queueId
            ? state.activeInterview
            : {
                queueId,
                deviceId: customer.deviceId,
                customerId: customer.customerId,
                pool: buildInterviewQuestionPool({
                  deviceId: customer.deviceId,
                  customerId: customer.customerId,
                  day: state.day,
                  seed: state.seed,
                  queueId,
                }),
                askedIds: [] as InterviewQuestionId[],
                answers: [] as InterviewAnswerEntry[],
                revealedModules: [] as MiniGameType[],
                revealedParts: [] as ComponentKey[],
              };

        set({
          activeQueueCustomerId: queueId,
          activeInterview: existingSession,
          nightSubState: 'INSPECTION',
        });

        // Bila pelanggan cerita punya dialog pembuka yang belum diputar, jeda ke STORY_SCENE lalu kembali ke INSPECTION
        if (customer.introNodeId && customer.storyEventId) {
          const seenKey = `intro_${customer.storyEventId}`;
          if (
            !state.unlockedEvents.includes(seenKey) &&
            STORY_DIALOGUES[customer.introNodeId]
          ) {
            set((s) => ({
              unlockedEvents: [...s.unlockedEvents, seenKey],
            }));
            get().triggerStoryScene(customer.introNodeId);
          }
        }
      },

      askInterviewQuestion: (queueId, questionId) => {
        SoundEngine.unlock();
        const state = get();
        const session = state.activeInterview;
        if (!session || session.queueId !== queueId) return null;

        const res = resolveInterviewQuestionAnswer(
          session.pool,
          questionId,
          session.askedIds,
          INTERVIEW_BALANCE.maxQuestionsPerOrder
        );
        if (!res.ok || !res.entry) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback(res.reason ?? 'Pertanyaan tidak tersedia.', 'warn');
          return null;
        }

        const entry = res.entry;
        SoundEngine.playSwitchClick();
        const nextAsked = [...session.askedIds, questionId];
        const nextAnswers = [...session.answers, entry];
        const nextMods =
          entry.hintedModuleType && !session.revealedModules.includes(entry.hintedModuleType)
            ? [...session.revealedModules, entry.hintedModuleType]
            : session.revealedModules;
        const nextParts =
          entry.hintedPart && !session.revealedParts.includes(entry.hintedPart)
            ? [...session.revealedParts, entry.hintedPart]
            : session.revealedParts;

        let nextState: GameState = extractGameState(state);
        let detailLines = session.storyDetailLines;
        const hook = MAIN_CAST_INTERVIEW_HOOKS[session.customerId];
        if (hook && entry.flagUnlock && !state.storyFlags[entry.flagUnlock]) {
          const storyNode = resolveDialogue(hook.storyNodeId, STORY_DIALOGUES, nextState);
          if (storyNode) {
            if (storyNode.effects) {
              nextState = applyEffects(storyNode.effects, nextState);
            }
            detailLines = storyNode.lines;
          }
        }

        const timeCost = state.settings.zenMode ? 0 : INTERVIEW_BALANCE.minutesPerQuestion;
        const nextClock = Math.min(TIME_BALANCE.nightDurationMinutes, state.clockMinutes + timeCost);

        set({
          clockMinutes: nextClock,
          storyFlags: nextState.storyFlags,
          customers: nextState.customers,
          guessStats: {
            ...nextState.guessStats,
            interviewsCompleted:
              nextAsked.length === 1
                ? nextState.guessStats.interviewsCompleted + 1
                : nextState.guessStats.interviewsCompleted,
          },
          featureTelemetry: {
            ...nextState.featureTelemetry,
            interviewsStarted:
              nextAsked.length === 1
                ? nextState.featureTelemetry.interviewsStarted + 1
                : nextState.featureTelemetry.interviewsStarted,
          },
          activeInterview: {
            ...session,
            askedIds: nextAsked,
            answers: nextAnswers,
            revealedModules: nextMods,
            revealedParts: nextParts,
            storyDetailLines: detailLines,
          },
        });
        return entry;
      },

      submitInterviewGuess: (queueId, guess) => {
        SoundEngine.unlock();
        const state = get();
        const session = state.activeInterview;
        if (!session || session.queueId !== queueId || session.guessEval) return null;

        const evalRes = evaluateDiagnosticGuess({
          deviceId: session.deviceId,
          guess,
          seed: state.seed,
          day: state.day,
        });

        let xpAwarded = {
          nextXp: state.xp,
          nextLevel: state.level,
          nextSkillPoints: state.skillPoints,
        };
        let nextFlow = state.flow;
        const nextInventory = { ...state.inventory };

        if (evalRes.correct) {
          SoundEngine.playSuccessTing();
          xpAwarded = applyXpAward(state.xp, state.level, state.skillPoints, evalRes.xpBonus);
          nextFlow = addFlowPartial(state.flow, evalRes.flowBonus);
          if (evalRes.freePart) {
            nextInventory[evalRes.freePart] = (nextInventory[evalRes.freePart] ?? 0) + 1;
          }
          get().pushFeedback(
            `Dugaan jeli! +${evalRes.xpBonus} XP · +1 ${
              evalRes.freePart ? COMPONENT_CATALOG[evalRes.freePart].shortName : 'komponen'
            } gratis · Aliran +0,5.`,
            'success'
          );
        } else {
          SoundEngine.playSwitchClick();
          get().pushFeedback('Dugaan meleset tipis — tanpa penalti apa pun.', 'info');
        }

        set({
          xp: xpAwarded.nextXp,
          level: xpAwarded.nextLevel,
          skillPoints: xpAwarded.nextSkillPoints,
          flow: nextFlow,
          inventory: nextInventory,
          researchState: evalRes.correct
            ? awardResearchResources(state.researchState, {
                notesDelta: 1,
                branchHint: 'DIAGNOSTIK',
                seed: state.seed,
                day: state.day,
              }).nextState
            : state.researchState,
          guessStats: {
            ...state.guessStats,
            totalGuesses: state.guessStats.totalGuesses + 1,
            correctGuesses: state.guessStats.correctGuesses + (evalRes.correct ? 1 : 0),
          },
          featureTelemetry: {
            ...state.featureTelemetry,
            guessesCorrect: state.featureTelemetry.guessesCorrect + (evalRes.correct ? 1 : 0),
          },
          activeInterview: {
            ...session,
            guess,
            guessEval: evalRes,
          },
        });
        return evalRes;
      },

      cancelCustomerInteraction: () => {
        SoundEngine.playSwitchClick();
        set({
          activeQueueCustomerId: null,
          nightSubState: 'COUNTER_IDLE',
          lastPayoutPreview: null,
        });
      },

      acceptCustomerOrder: (mode) => {
        SoundEngine.unlock();
        const state = get();
        const qc = state.queue.find((q) => q.queueId === state.activeQueueCustomerId);
        if (!qc) return;

        const orderId = `ord_d${state.day}_${Date.now()}_${Math.floor(Math.random() * 999)}`;
        const isCarryOver = mode === 'CARRY_OVER';
        if (isCarryOver && qc.requiresSameNight) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Pelanggan Malam Minggu ini minta selesai malam ini.', 'warn', true);
          return;
        }
        const hasMiraStoryDiscount =
          qc.storyEventId === 'story_d5_mira_tape' &&
          Boolean(state.storyFlags[STORY_FLAGS.MIRA_DISCOUNT]);
        const effStats = getEffectiveStats(state.ownedUpgrades, state.coffeeBuffDaysRemaining, {
          perks: state.perks,
          difficultyPreset: state.difficultyPreset,
        });
        const isDiscounted = mode === 'NEGO' || hasMiraStoryDiscount;
        const discountRate = hasMiraStoryDiscount
          ? ECONOMY_BALANCE.miraStoryDiscountRate
          : mode === 'NEGO'
            ? Math.max(
                0.05,
                ECONOMY_BALANCE.negotiationDiscountRate - effStats.negotiationDiscountReduction
              )
            : undefined;

        const adaptive = evaluateAdaptiveDifficulty(state);
        const cardMods = getNightCardModifiers(state.activeNightCardId);
        const orderNum = state.stats.totalRepairs + state.activeOrders.length + 1;
        const specialModulesTonight = state.activeOrders
          .filter((o) => o.dueDay === state.day)
          .reduce(
            (sum, o) =>
              sum + o.modules.filter((m) => !CLASSIC_MODULE_TYPES.has(m.type)).length,
            0
          );

        const internBonuses = computeInternActiveBonuses(state.internState);
        const devBaseDust = DEVICES[qc.deviceId]?.initialDust ?? 55;
        const internDustOffset = -Math.round(devBaseDust * internBonuses.dustReductionRate);

        const baseOrder = createOrderFromDevice({
          orderId,
          customerId: qc.customerId,
          customerName: qc.customerName,
          deviceId: qc.deviceId,
          dueDay: isCarryOver ? state.day + 1 : state.day,
          isDiscounted,
          discountRate,
          isCarryOver,
          isWarrantyReturn: qc.isWarrantyReturn,
          isStormPayBonus: state.weather === 'THUNDERSTORM',
          storyEventId: qc.storyEventId,
          initialDustDelta: cardMods.initialDustDelta + internDustOffset,
          varietyContext: {
            seed: state.seed,
            day: state.day,
            orderNumber: orderNum,
            endlessMode: state.endlessMode,
            workshopLevel: state.level,
            modulesSeen: state.modulesSeen,
            variantsSeen: state.variantsSeen,
            varietyHistory: state.varietyHistory,
            adaptiveModuleDifficulty: state.adaptiveModuleDifficulty,
            moduleConsecutiveResults: state.moduleConsecutiveResults,
            specialModulesTonight,
            allowedTypes: new Set(REGISTERED_MINI_GAME_TYPES),
          },
        });

        const rolledChallenge = !qc.isWarrantyReturn
          ? rollOrderChallenge({
              seed: state.seed,
              day: state.day,
              queueId: qc.queueId,
              deviceId: qc.deviceId,
              ownedUpgrades: state.ownedUpgrades,
              inventory: state.inventory,
              isCarryOver,
              spawnChanceBoost: adaptive.challengeChanceBoost,
              orderModules: baseOrder.modules,
            })
          : undefined;

        const rolledMutator = !qc.isWarrantyReturn
          ? rollOrderMutator({
              seed: state.seed,
              day: state.day,
              orderNumber: orderNum,
              tier: baseOrder.tier,
              mutatorsEnabled: state.mutatorsEnabled,
              zenMode: state.settings.zenMode,
              assistMode: state.settings.assistMode,
              difficultyPreset: state.difficultyPreset,
            })
          : undefined;

        const craftBuffs = computeEquippedCraftBuffs(
          state.activeCraftBuffIds,
          state.craftedItems
        );
        const acceptNightGuestSpec = getNightGuestById(qc.customerId);
        const mutatedModules = (rolledMutator
          ? baseOrder.modules.map((m, idx) =>
              idx === 0 ? { ...m, mutator: rolledMutator } : m
            )
          : baseOrder.modules
        ).map((m, idx) => ({
          ...m,
          isDiagnosed: craftBuffs.autoDiagnosisHint && idx === 0 ? true : m.isDiagnosed,
          nightGuestMutator:
            acceptNightGuestSpec && idx === 0
              ? acceptNightGuestSpec.mutatorId
              : m.nightGuestMutator,
        }));

        const nextVarietyHistory = [
          ...state.varietyHistory,
          ...baseOrder.modules.map((m) => m.type),
        ].slice(-18);

        const interviewSession =
          state.activeInterview && state.activeInterview.queueId === qc.queueId
            ? state.activeInterview
            : null;
        const usedInterview = Boolean(interviewSession && interviewSession.askedIds.length > 0);

        const newOrderBase: RepairOrder = {
          ...baseOrder,
          symptomText: acceptNightGuestSpec
            ? getNightGuestDisplayCopy(
                acceptNightGuestSpec,
                Boolean(state.settings.noSupernatural)
              ).greeting
            : baseOrder.symptomText,
          modules: mutatedModules,
          challenge: rolledChallenge,
          mutator: rolledMutator,
          nightGuestId: acceptNightGuestSpec?.id,
          nightGuestMutator: acceptNightGuestSpec?.mutatorId,
          startedAtRealMs: Date.now(),
          usedMultimeter: false,
          tinUsedCount: 0,
          wrongSwapCount: 0,
          interviewCompleted: usedInterview,
          interviewGuess: interviewSession?.guess,
          interviewGuessCorrect: interviewSession?.guessEval?.correct,
          interviewRevealedHints: usedInterview
            ? {
                moduleTypes: [...(interviewSession?.revealedModules ?? [])],
                parts: [...(interviewSession?.revealedParts ?? [])],
              }
            : undefined,
        };
        const activeScSpec = state.activeScenarioRunId
          ? getScenarioById(state.activeScenarioRunId)
          : undefined;
        const newOrder = activeScSpec
          ? applyScenarioRulesToOrder(newOrderBase, activeScSpec)
          : newOrderBase;

        const nextInterviewHistory = usedInterview && interviewSession
          ? [
              ...state.interviewHistory,
              {
                day: state.day,
                queueId: qc.queueId,
                customerId: qc.customerId,
                deviceId: qc.deviceId,
                questionsAsked: [...interviewSession.askedIds],
                guess: interviewSession.guess,
                guessCorrect: interviewSession.guessEval?.correct,
              },
            ]
          : state.interviewHistory;

        const nextGuessStats = !usedInterview
          ? {
              ...state.guessStats,
              quickInspectionsUsed: state.guessStats.quickInspectionsUsed + 1,
            }
          : state.guessStats;

        SoundEngine.playSuccessTing();
        const clearedPendingK =
          qc.customerId === 'char_k' ? null : state.pendingKStoryId;

        if (isCarryOver) {
          // Titip ambil besok: masuk daftar order & pelanggan meninggalkan antrean
          set({
            activeOrders: [...state.activeOrders, newOrder],
            selectedOrderId: orderId,
            pendingKStoryId: clearedPendingK,
            varietyHistory: nextVarietyHistory,
            interviewHistory: nextInterviewHistory,
            guessStats: nextGuessStats,
            activeInterview: null,
            queue: state.queue.filter((q) => q.queueId !== qc.queueId),
            activeQueueCustomerId: null,
            nightSubState: 'COUNTER_IDLE',
          });
          get().pushFeedback(
            `${newOrder.deviceName} dititipkan untuk besok. Kerjakan kapan saja di Meja Kerja.`,
            'info'
          );
          return;
        }

        // Terima sekarang / Nego: pelanggan menunggu di antrean sampai diserahkan atau pindah ke Workbench
        set({
          activeOrders: [...state.activeOrders, newOrder],
          selectedOrderId: orderId,
          pendingKStoryId: clearedPendingK,
          varietyHistory: nextVarietyHistory,
          interviewHistory: nextInterviewHistory,
          guessStats: nextGuessStats,
          activeInterview: null,
          viewMode: 'WORKBENCH',
          nightSubState: 'WORKBENCH',
        });
      },

      rejectCustomerOrder: () => {
        SoundEngine.playSwitchClick();
        const state = get();
        if (!state.activeQueueCustomerId) return;
        const rejected = state.queue.find((q) => q.queueId === state.activeQueueCustomerId);
        const nextPendingK =
          rejected?.customerId === 'char_k' &&
          rejected.storyEventId &&
          state.day < 13
            ? rejected.storyEventId
            : state.pendingKStoryId;

        set({
          pendingKStoryId: nextPendingK,
          queue: state.queue.filter((q) => q.queueId !== state.activeQueueCustomerId),
          activeQueueCustomerId: null,
          activeInterview: null,
          nightSubState: 'COUNTER_IDLE',
        });
        get().pushFeedback('Order ditolak secara halus.', 'info');
      },

      startHandoverForCustomer: (queueId) => {
        get().openCustomerInspection(queueId);
      },

      completeHandover: () => {
        SoundEngine.unlock();
        const state = get();
        const qc = state.queue.find((q) => q.queueId === state.activeQueueCustomerId);
        const order = state.activeOrders.find((o) => o.orderId === state.selectedOrderId);
        if (!order || !state.lastPayoutPreview) return;

        const payout = state.lastPayoutPreview;
        const profile = getCustomerProfile(order.customerId);
        const line = profile.handoverLines[payout.resultTier];
        const challengeResult = evaluateOrderChallenge(
          order,
          payout.serviceAndPartsBill,
          Date.now()
        );
        const challengeSuccess =
          payout.resultTier !== 'BOTCHED' && challengeResult.completed;

        if (payout.resultTier === 'BOTCHED') {
          SoundEngine.playErrorBuzz();
        } else {
          SoundEngine.playSuccessTing();
        }

        const updatedOrders = state.activeOrders.map((o) =>
          o.orderId === order.orderId
            ? {
                ...o,
                status: 'DELIVERED' as const,
                finalQuality: payout.qualityScore,
                resultTier: payout.resultTier,
                challenge: o.challenge
                  ? {
                      ...o.challenge,
                      status: challengeSuccess ? ('COMPLETED' as const) : ('FAILED' as const),
                    }
                  : undefined,
              }
            : o
        );

        const remainingReady = updatedOrders.find((o) => o.status === 'IN_PROGRESS');

        // Peluang 35% pelanggan balik 2 hari kemudian bila hasil SHODDY
        let nextShoddyQueue = state.shoddyReturnQueue;
        if (payout.resultTier === 'SHODDY' && !order.isWarrantyReturn) {
          const returnRng = createSeededRng(
            state.seed + state.day * 251 + state.dailyStats.repairsCompleted * 13
          );
          if (returnRng() < ECONOMY_BALANCE.shoddyReturnChance) {
            nextShoddyQueue = [
              ...nextShoddyQueue,
              {
                customerId: order.customerId,
                deviceId: order.deviceId,
                returnDay: state.day + ECONOMY_BALANCE.shoddyReturnDelayDays,
              },
            ];
          }
        }

        let newlyUnlockedCount = 0;
        let milestoneToast: string | null = null;
        let leveledUpNotice: { nextLevel: number; points: number } | null = null;
        let loyaltyGiftToast: string | null = null;
        let loyaltyMicroNodeId: string | null = null;

        set((s) => {
          const nextFlow = updateFlowLevel(s.flow, payout.resultTier);
          const nextMwStreak =
            payout.resultTier === 'MASTERWORK' ? s.stats.currentMasterworkStreak + 1 : 0;
          const isCloseTimeFast =
            challengeSuccess &&
            order.challenge?.id === 'FAST_90S' &&
            challengeResult.elapsedSeconds !== null &&
            challengeResult.elapsedSeconds >= 87 &&
            challengeResult.elapsedSeconds <= 90;
          const currentBest = s.dailyStats.bestRepair;
          const isNewBest = !currentBest || payout.qualityScore >= currentBest.qualityScore;
          const cardMods = getNightCardModifiers(s.activeNightCardId);
          const mutatorBonus =
            payout.resultTier !== 'BOTCHED'
              ? evaluateMutatorRewardBonus(order, payout.serviceAndPartsBill, Date.now())
              : { tipBonus: 0, xpBonus: 0 };
          const effXpStats = buildEffectiveStatsForState(s);
          const flawlessModulesCount = order.modules.filter(
            (m) => m.resultSummary?.flawless && !m.resultSummary?.skipped
          ).length;
          const flawlessXpBonus = Math.min(4, flawlessModulesCount * 2);
          const gainedXp = Math.round(
            (calculateRepairXp({
              tier: order.tier,
              resultTier: payout.resultTier,
              challengeCompleted: challengeSuccess,
              challengeXpBonus: challengeResult.xpBonus,
              xpMultiplier: (1 + cardMods.xpMultiplierDelta) * effXpStats.styleXpBonusMultiplier,
            }) +
              mutatorBonus.xpBonus +
              flawlessXpBonus) *
              getMomentumMultiplier(s.momentumStreak) *
              (order.wasAutoCompleted ? AUTO_COMPLETE_BALANCE.xpMultiplier : 1)
          );
          const xpAward = applyXpAward(s.xp, s.level, s.skillPoints, gainedXp);
          if (xpAward.leveledUpBy > 0) {
            leveledUpNotice = {
              nextLevel: xpAward.nextLevel,
              points: xpAward.leveledUpBy,
            };
          }
          if (s.telemetryOptIn) {
            const elapsedSec = order.startedAtRealMs
              ? Math.max(0, (Date.now() - order.startedAtRealMs) / 1000)
              : 0;
            nightTelemetryAcc = recordOrderTelemetry(nightTelemetryAcc, {
              resultTier: payout.resultTier,
              moduleCount: order.modules.length,
              elapsedSec,
              overheatCount: order.overheatCount,
              wrongSwapCount: order.wrongSwapCount,
            });
          }

          const effStats = buildEffectiveStatsForState(s);
          const memEval = evaluateMemoryUnlocks({
            order,
            resultTier: payout.resultTier,
            challengeCompleted: challengeSuccess,
            unlockedIds: s.memoriesUnlocked,
            secretChance: effStats.secretMemoryChance,
            seed: s.seed,
            day: s.day,
          });
          newlyUnlockedCount = memEval.newlyUnlocked.length;

          const nextTracks = [...s.unlockedTracks];
          const nextDecor = [...s.ownedDecor];
          const unlockTrack = (id: MusicTrackId) => {
            if (!nextTracks.includes(id)) nextTracks.push(id);
          };
          if (xpAward.nextLevel >= 3) unlockTrack('kopi_tubruk');
          if (xpAward.nextLevel >= 6) unlockTrack('neon_basah');
          if (xpAward.nextLevel >= 9) unlockTrack('jam_3_pagi');
          if (xpAward.nextLevel >= 5 && !nextDecor.includes('decor_trofi_bintang')) {
            nextDecor.push('decor_trofi_bintang');
          }
          for (const rew of memEval.rewardsEarned) {
            if (rew.kind === 'TRACK') {
              unlockTrack(rew.rewardId as MusicTrackId);
            } else if (!nextDecor.includes(rew.rewardId)) {
              nextDecor.push(rew.rewardId);
            }
            milestoneToast = `Hadiah Album (${rew.milestoneCount} Kenangan): ${rew.label}!`;
          }

          const loyaltyRes = evaluateGenericCustomerLoyalty({
            customerId: order.customerId,
            customerState: s.customers[order.customerId],
            resultTier: payout.resultTier,
            microStoriesSeen: s.microStoriesSeen,
          });
          let nextCustomers = s.customers;
          let nextInventory = s.inventory;
          let nextCoffeeBuff = s.coffeeBuffDaysRemaining;
          let nextMicroSeen = s.microStoriesSeen;
          const prevCust = s.customers[order.customerId];
          if (prevCust && !prevCust.isMainCast) {
            const nextFlags = { ...prevCust.flags };
            if (loyaltyRes.giftAt5) {
              nextFlags.loyalty_gift_5 = true;
              loyaltyGiftToast = `${profile.name}: ${loyaltyRes.giftAt5.message}`;
              if (loyaltyRes.giftAt5.kind === 'COFFEE_BUFF') {
                nextCoffeeBuff = Math.max(nextCoffeeBuff, loyaltyRes.giftAt5.amount);
              } else if (loyaltyRes.giftAt5.partKey) {
                const pk = loyaltyRes.giftAt5.partKey;
                nextInventory = {
                  ...nextInventory,
                  [pk]: (nextInventory[pk] ?? 0) + loyaltyRes.giftAt5.amount,
                };
              }
            }
            nextCustomers = {
              ...s.customers,
              [order.customerId]: {
                ...prevCust,
                affinity: loyaltyRes.nextAffinity,
                flags: nextFlags,
              },
            };
          }
          if (!order.storyEventId && loyaltyRes.microStoryEntryNodeId && loyaltyRes.microStoryId) {
            loyaltyMicroNodeId = loyaltyRes.microStoryEntryNodeId;
            if (!nextMicroSeen.includes(loyaltyRes.microStoryId)) {
              nextMicroSeen = [...nextMicroSeen, loyaltyRes.microStoryId];
            }
          }

          let shelfSaleBonus = 0;
          let shelfSoldItemName: string | null = null;
          let nextDisplayShelf = s.displayShelf;
          let nextCraftedItems = s.craftedItems;
          let nextDisplaySoldTonight = s.displaySoldTonight;
          if (payout.resultTier !== 'BOTCHED') {
            const shelfMatch = pickDisplayShelfBuyerMatch({
              shelf: s.displayShelf,
              craftedItems: s.craftedItems,
              customerId: order.customerId,
              traitLabel: profile.traitLabel,
              day: s.day,
              seed: s.seed,
              alreadySoldTonight: s.displaySoldTonight,
            });
            if (shelfMatch) {
              const effCraftStats = buildEffectiveStatsForState(s);
              shelfSaleBonus = Math.round(
                shelfMatch.sellPrice * effCraftStats.craftSellBonusMultiplier
              );
              shelfSoldItemName = shelfMatch.name;
              nextDisplayShelf = removeItemFromDisplayShelf(s.displayShelf, shelfMatch.uid);
              nextCraftedItems = s.craftedItems.filter((it) => it.uid !== shelfMatch.uid);
              nextDisplaySoldTonight += 1;
            }
          }

          let tapeComplimentBonus = 0;
          let tapeComplimentTitle: string | null = null;
          if (
            (s.endlessMode || s.seasonsProgress.activeSeasonId) &&
            s.activeTapeId &&
            !order.storyEventId &&
            payout.resultTier !== 'BOTCHED'
          ) {
            const activeTape = s.tapesOwned.find((t) => t.id === s.activeTapeId);
            const tapeRoll = createSeededRng(
              s.seed + s.day * 43 + s.dailyStats.repairsCompleted
            )();
            if (
              activeTape &&
              tapeRoll < MIXTAPE_BALANCE.endlessComplimentBaseChance
            ) {
              tapeComplimentBonus = MIXTAPE_BALANCE.endlessComplimentTipBonus;
              tapeComplimentTitle = activeTape.title;
            }
          }

          const nextBlueprintsUnlocked = computeUnlockedBlueprints(s.blueprintsUnlocked, {
            level: xpAward.nextLevel,
            memoriesUnlockedCount: memEval.nextUnlockedIds.length,
            customers: nextCustomers,
          });

          const ngSpec = order.nightGuestId ? getNightGuestById(order.nightGuestId) : null;
          let nextNightGuestStateAfter = s.nightGuestState;
          let nextStoryFlagsAfter = s.storyFlags;
          let nextCosmeticsUnlocked = s.cosmeticsUnlocked;
          let nextMailboxAfter =
            payout.resultTier === 'MASTERWORK' || payout.resultTier === 'FUNCTIONAL'
              ? scheduleMatchingLetterForTrigger(
                  s.mailbox,
                  LETTERS_CATALOG,
                  s,
                  payout.resultTier === 'MASTERWORK'
                    ? 'repair_masterwork'
                    : 'repair_good',
                  order.customerId
                )
              : s.mailbox;
          const nextMemIds = [...memEval.nextUnlockedIds];
          const nextNewMemTonight = [...s.newMemoriesTonight, ...memEval.newlyUnlocked];
          let nextLastToastMem =
            memEval.newlyUnlocked[memEval.newlyUnlocked.length - 1] ?? s.activeMemoryToast;
          let nightGuestDialogueMsg: string | null = null;

          if (ngSpec) {
            const ngCopy = getNightGuestDisplayCopy(
              ngSpec,
              Boolean(s.settings.noSupernatural)
            );
            const curStage = s.nightGuestState.guestArcStages[ngSpec.id] ?? 0;
            const nextStage =
              payout.resultTier !== 'BOTCHED'
                ? getNextNightGuestActStage(curStage)
                : curStage;
            const arsipUnlockLimit = payout.resultTier === 'MASTERWORK' ? 2 : 1;
            let arsipAdded = 0;
            const nextArsip = [...s.nightGuestState.arsipSeberangUnlocked];
            if (payout.resultTier !== 'BOTCHED') {
              for (const remId of ngSpec.rewardMemoryIds) {
                if (arsipAdded >= arsipUnlockLimit) break;
                const memObj = MEMORIES_BY_ID[remId];
                if (!memObj) continue;
                if (!nextArsip.includes(remId)) {
                  nextArsip.push(remId);
                }
                if (!nextMemIds.includes(remId)) {
                  nextMemIds.push(remId);
                  nextNewMemTonight.push(memObj);
                  nextLastToastMem = memObj;
                  newlyUnlockedCount += 1;
                  arsipAdded += 1;
                }
              }
              if (
                ngSpec.rewardBlueprintId &&
                !nextBlueprintsUnlocked.includes(ngSpec.rewardBlueprintId)
              ) {
                nextBlueprintsUnlocked.push(ngSpec.rewardBlueprintId);
              }
              if (
                ngSpec.rewardCosmeticId &&
                !nextCosmeticsUnlocked.includes(ngSpec.rewardCosmeticId)
              ) {
                nextCosmeticsUnlocked = [...nextCosmeticsUnlocked, ngSpec.rewardCosmeticId];
              }
              if (
                nextArsip.length >= 3 ||
                nextStage >= 2 ||
                ngSpec.id === 'guest_10'
              ) {
                unlockTrack(NIGHT_GUEST_BALANCE.tapeId);
              }
              if (
                ngSpec.rewardLetterId &&
                LETTERS_BY_ID[ngSpec.rewardLetterId] &&
                !nextMailboxAfter.deliveredLetterIds.includes(ngSpec.rewardLetterId) &&
                !nextMailboxAfter.scheduledDeliveries.some(
                  (d) => d.letterId === ngSpec.rewardLetterId
                )
              ) {
                nextMailboxAfter = {
                  ...nextMailboxAfter,
                  scheduledDeliveries: [
                    ...nextMailboxAfter.scheduledDeliveries,
                    {
                      letterId: ngSpec.rewardLetterId,
                      deliverOnDay: s.day + 1,
                      contextLabel: 'night_guest_serve',
                    },
                  ],
                };
              }
            }

            const twistDone =
              payout.resultTier !== 'BOTCHED' &&
              !order.modules.some((m) => m.resultSummary?.usedAssist || m.resultSummary?.skipped);

            nextStoryFlagsAfter = {
              ...s.storyFlags,
              [STORY_FLAGS.NIGHT_GUEST_SEEN]: true,
            };
            nextNightGuestStateAfter = {
              ...s.nightGuestState,
              guestsMetIds: s.nightGuestState.guestsMetIds.includes(ngSpec.id)
                ? s.nightGuestState.guestsMetIds
                : [...s.nightGuestState.guestsMetIds, ngSpec.id],
              guestArcStages: {
                ...s.nightGuestState.guestArcStages,
                [ngSpec.id]: nextStage,
              },
              activeGuestCueActive: false,
              guestsServedTotal: s.nightGuestState.guestsServedTotal + 1,
              twistsCompletedCount:
                s.nightGuestState.twistsCompletedCount + (twistDone ? 1 : 0),
              arsipSeberangUnlocked: nextArsip,
              guestHistory: [
                ...s.nightGuestState.guestHistory,
                {
                  guestId: ngSpec.id,
                  day: s.day,
                  qualityTier: payout.resultTier,
                },
              ],
            };
            nightGuestDialogueMsg =
              payout.resultTier === 'BOTCHED'
                ? `${ngCopy.name}: "Tidak apa-apa—terima kasih sudah memeriksa barang ini tengah malam."`
                : nextStage === 1
                  ? `${ngCopy.name}: "${ngCopy.act1Text}"`
                  : `${ngCopy.name}: "${ngCopy.act2Text} ${ngCopy.closing}"`;
          }

          const handoverResAward =
            payout.resultTier !== 'BOTCHED'
              ? awardResearchResources(s.researchState, {
                  notesDelta: payout.resultTier === 'MASTERWORK' ? 2 : 1,
                  hoursDelta: 1,
                  rollEureka: payout.resultTier === 'MASTERWORK',
                  seed: s.seed,
                  day: s.day,
                })
              : { nextState: s.researchState, unlockedEureka: null };
          const nextFestivalAfterHandover =
            payout.resultTier !== 'BOTCHED' && s.festivalState?.activeFestivalId
              ? contributeFestivalBoard(
                  s.festivalState,
                  payout.resultTier === 'MASTERWORK' ? 25 : 15,
                  { servedThemedOrder: true }
                )
              : s.festivalState;

          return {
            money: Math.max(
              0,
              s.money +
                payout.netDelta +
                mutatorBonus.tipBonus +
                shelfSaleBonus +
                tapeComplimentBonus
            ),
            reputation: clamp(s.reputation + payout.reputationDelta, 0, 100),
            customers: nextCustomers,
            inventory: nextInventory,
            coffeeBuffDaysRemaining: nextCoffeeBuff,
            microStoriesSeen: nextMicroSeen,
            blueprintsUnlocked: nextBlueprintsUnlocked,
            cosmeticsUnlocked: nextCosmeticsUnlocked,
            storyFlags: nextStoryFlagsAfter,
            nightGuestState: nextNightGuestStateAfter,
            researchState: handoverResAward.nextState,
            festivalState: nextFestivalAfterHandover,
            displayShelf: nextDisplayShelf,
            craftedItems: nextCraftedItems,
            displaySoldTonight: nextDisplaySoldTonight,
            featureTelemetry:
              shelfSaleBonus > 0 || ngSpec
                ? {
                    ...s.featureTelemetry,
                    craftSoldCount: s.featureTelemetry.craftSoldCount + (shelfSaleBonus > 0 ? 1 : 0),
                    nightGuestsServed:
                      (s.featureTelemetry.nightGuestsServed ?? 0) + (ngSpec ? 1 : 0),
                  }
                : s.featureTelemetry,
            mailbox: nextMailboxAfter,
            flow: nextFlow,
            momentumStreak: 0,
            lastOrderCleanliness: clamp(100 - order.dustLevel, 0, 100),
            ambienceScore: computeLiveAmbience({
              ...extractGameState(s),
              flow: nextFlow,
              lastOrderCleanliness: clamp(100 - order.dustLevel, 0, 100),
              displayShelf: nextDisplayShelf,
              memoriesUnlocked: nextMemIds,
              festivalState: nextFestivalAfterHandover,
            }).score,
            unlockedToolMods: computeUnlockedToolMods(s.unlockedToolMods, xpAward.nextLevel),
            xp: xpAward.nextXp,
            level: xpAward.nextLevel,
            skillPoints: xpAward.nextSkillPoints,
            memoriesUnlocked: nextMemIds,
            unlockedTracks: nextTracks,
            ownedDecor: nextDecor,
            activeMemoryToast: nextLastToastMem,
            newMemoriesTonight: nextNewMemTonight,
            consecutiveBotched:
              payout.resultTier === 'BOTCHED' ? s.consecutiveBotched + 1 : 0,
            nightChallengeCount: s.nightChallengeCount + (challengeSuccess ? 1 : 0),
            shoddyReturnQueue: nextShoddyQueue,
            lastResultTier: payout.resultTier,
            activeOrders: updatedOrders,
            selectedOrderId: remainingReady ? remainingReady.orderId : null,
            queue: qc ? s.queue.filter((q) => q.queueId !== qc.queueId) : s.queue,
            activeQueueCustomerId: null,
            nightSubState: 'COUNTER_IDLE',
            lastPayoutPreview: null,
            lastHandoverMessage: nightGuestDialogueMsg
              ? nightGuestDialogueMsg
              : shelfSoldItemName
                ? `${profile.name}: "${line}" (Juga membeli "${shelfSoldItemName}" dari Rak Pajangan!)`
                : tapeComplimentTitle
                  ? `${profile.name}: "${line}" (Suka kaset "${tapeComplimentTitle}" · +Tip Musik!)`
                  : `${profile.name}: "${line}"`,
            dailyStats: {
              ...s.dailyStats,
              revenue:
                s.dailyStats.revenue +
                payout.collectedServicePay +
                payout.challengeBonus -
                payout.penaltyRefund +
                shelfSaleBonus,
              tips: s.dailyStats.tips + payout.tip + tapeComplimentBonus,
              repairsCompleted: s.dailyStats.repairsCompleted + 1,
              challengesCompleted:
                (s.dailyStats.challengesCompleted ?? 0) + (challengeSuccess ? 1 : 0),
              bestRepair: isNewBest
                ? {
                    deviceName: order.deviceName,
                    customerName: order.customerName,
                    qualityScore: payout.qualityScore,
                    tier: payout.resultTier,
                    quote: line,
                  }
                : currentBest,
            },
            runStats: {
              totalRevenue:
                s.runStats.totalRevenue +
                payout.collectedServicePay +
                payout.challengeBonus -
                payout.penaltyRefund,
              totalTips: s.runStats.totalTips + payout.tip,
              masterworkCount:
                s.runStats.masterworkCount + (payout.resultTier === 'MASTERWORK' ? 1 : 0),
              totalRepairs: s.runStats.totalRepairs + 1,
            },
            stats: {
              ...s.stats,
              totalRepairs: s.stats.totalRepairs + 1,
              masterworkCount:
                s.stats.masterworkCount + (payout.resultTier === 'MASTERWORK' ? 1 : 0),
              functionalCount:
                s.stats.functionalCount + (payout.resultTier === 'FUNCTIONAL' ? 1 : 0),
              shoddyCount: s.stats.shoddyCount + (payout.resultTier === 'SHODDY' ? 1 : 0),
              botchedCount: s.stats.botchedCount + (payout.resultTier === 'BOTCHED' ? 1 : 0),
              maxFlowStreak: Math.max(s.stats.maxFlowStreak, nextFlow),
              currentMasterworkStreak: nextMwStreak,
              bestMasterworkStreak: Math.max(s.stats.bestMasterworkStreak, nextMwStreak),
              totalTips: s.stats.totalTips + payout.tip,
              totalRevenue:
                s.stats.totalRevenue +
                payout.collectedServicePay +
                payout.challengeBonus -
                payout.penaltyRefund,
              totalChallengesCompleted:
                s.stats.totalChallengesCompleted + (challengeSuccess ? 1 : 0),
              closeTimeChallengeCount:
                s.stats.closeTimeChallengeCount + (isCloseTimeFast ? 1 : 0),
              memoriesUnlockedCount: nextMemIds.length,
            },
            dailyShiftState: s.dailyShiftState?.active
              ? {
                  ...s.dailyShiftState,
                  repairsCount: (s.dailyShiftState.repairsCount ?? 0) + 1,
                  qualitySum: (s.dailyShiftState.qualitySum ?? 0) + payout.qualityScore,
                  challengesCount:
                    (s.dailyShiftState.challengesCount ?? 0) + (challengeSuccess ? 1 : 0),
                }
              : s.dailyShiftState,
          };
        });
        if (get().activeScenarioRunId) {
          scenarioLiveAcc.ordersCompleted += 1;
          scenarioLiveAcc.qualitySum += payout.qualityScore;
          if (payout.resultTier === 'BOTCHED') {
            scenarioLiveAcc.botchedCount += 1;
          }
          scenarioLiveAcc.revenue += Math.max(0, payout.netDelta);
        }

        if (newlyUnlockedCount > 0) {
          SoundEngine.playMemoryUnlock();
        }
        if (milestoneToast) {
          get().pushFeedback(milestoneToast, 'success');
        } else if (loyaltyGiftToast) {
          get().pushFeedback(loyaltyGiftToast, 'success');
        } else if (leveledUpNotice) {
          const lvInfo = leveledUpNotice as { nextLevel: number; points: number };
          get().pushFeedback(
            `Level Bengkel naik ke Lv.${lvInfo.nextLevel}! (+${lvInfo.points} Poin Keahlian)`,
            'success'
          );
        }

        // Bila order berasal dari kalender cerita, putar dialog serah terima bercabang
        if (order.storyEventId) {
          const calEntry = STORY_CALENDAR.find((e) => e.id === order.storyEventId);
          if (calEntry && STORY_DIALOGUES[calEntry.handoverNodePrefix]) {
            get().triggerStoryScene(calEntry.handoverNodePrefix);
          }
        } else if (loyaltyMicroNodeId && STORY_DIALOGUES[loyaltyMicroNodeId]) {
          get().triggerStoryScene(loyaltyMicroNodeId);
        }

        get().checkPassiveEasterEggs({ lastQualityScore: payout.qualityScore });
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
      },

      triggerStoryScene: (nodeId) => {
        const state = get();
        const resolved = resolveDialogue(nodeId, STORY_DIALOGUES, state);
        if (!resolved) return;

        const returnState =
          state.nightSubState === 'STORY_SCENE' && state.storySceneReturnState
            ? state.storySceneReturnState
            : {
                viewMode: state.viewMode,
                nightSubState: state.nightSubState,
                activeQueueCustomerId: state.activeQueueCustomerId,
              };

        set({
          viewMode: 'COUNTER',
          nightSubState: 'STORY_SCENE',
          activeStoryNodeId: resolved.id,
          storySceneReturnState: returnState,
        });
      },

      advanceStoryNode: (choiceId) => {
        SoundEngine.playSwitchClick();
        const state = get();
        if (!state.activeStoryNodeId) return;
        const current = resolveDialogue(
          state.activeStoryNodeId,
          STORY_DIALOGUES,
          state
        );
        if (!current) {
          const ret = state.storySceneReturnState;
          set({
            viewMode: ret?.viewMode ?? 'COUNTER',
            nightSubState: ret?.nightSubState ?? 'COUNTER_IDLE',
            activeQueueCustomerId: ret?.activeQueueCustomerId ?? null,
            activeStoryNodeId: null,
            storySceneReturnState: null,
          });
          return;
        }

        let updatedState = applyEffects(current.effects, state);
        let nextNodeId = current.next;

        if (choiceId && current.choices) {
          const chosen = current.choices.find((c) => c.id === choiceId);
          if (chosen) {
            updatedState = applyEffects(chosen.effects, updatedState);
            nextNodeId = chosen.next;
          }
        }

        const nextNode = nextNodeId
          ? resolveDialogue(nextNodeId, STORY_DIALOGUES, updatedState)
          : null;

        if (nextNode) {
          set({
            ...updatedState,
            viewMode: 'COUNTER',
            nightSubState: 'STORY_SCENE',
            activeStoryNodeId: nextNode.id,
          });
          saveStateToLocalStorage(extractGameState(get()));
          return;
        }

        // Selesai adegan cerita -> kembalikan state sebelum STORY_SCENE menyela
        const ret = state.storySceneReturnState;
        set({
          ...updatedState,
          viewMode: ret?.viewMode ?? 'COUNTER',
          nightSubState: ret?.nightSubState ?? 'COUNTER_IDLE',
          activeQueueCustomerId: ret?.activeQueueCustomerId ?? null,
          activeStoryNodeId: null,
          storySceneReturnState: null,
        });
        if (
          updatedState.storyFlags[STORY_FLAGS.HENDRA_SULTAN_GIFTED] &&
          !updatedState.heirlooms['heirloom_radio_sultan_1962']
        ) {
          get().unlockHeirloom('heirloom_radio_sultan_1962');
        }
        saveStateToLocalStorage(extractGameState(get()));
      },

      removeScrewOnSelected: () => {
        const state = get();
        const order = state.activeOrders.find((o) => o.orderId === state.selectedOrderId);
        if (!order || order.screwsRemoved >= order.screwsTotal) return;
        SoundEngine.playScrewClick();

        const nextRemoved = Math.min(order.screwsTotal, order.screwsRemoved + 1);
        const justOpened = nextRemoved >= order.screwsTotal;
        const stats = buildEffectiveStatsForState(state);
        let autoMarked = false;

        set((s) => ({
          toolLoadouts: incrementToolUsageCount(s.toolLoadouts, 'SCREWDRIVER', 1),
          activeOrders: s.activeOrders.map((o) => {
            if (o.orderId !== order.orderId) return o;
            let nextModules = o.modules;
            if (justOpened && stats.autoDiagnoseCount > 0) {
              let remaining = stats.autoDiagnoseCount;
              nextModules = o.modules.map((m) => {
                if (!m.isDiagnosed && remaining > 0) {
                  remaining -= 1;
                  autoMarked = true;
                  return { ...m, isDiagnosed: true };
                }
                return m;
              });
            }
            return { ...o, screwsRemoved: nextRemoved, modules: nextModules };
          }),
        }));

        if (autoMarked) {
          get().pushFeedback('Kaca Pembesar LED menandai 1 komponen rusak otomatis!', 'info');
        }
      },

      cleanDustOnSelected: (amount = WORKBENCH_BALANCE.brushCleanPerSwipe) => {
        const state = get();
        const order = state.activeOrders.find((o) => o.orderId === state.selectedOrderId);
        if (!order || order.dustLevel <= 0) return;
        const stats = buildEffectiveStatsForState(state);
        const effectiveAmount = Math.round(amount * stats.brushCleanMultiplier);
        SoundEngine.playBrushSwish();
        set((s) => ({
          toolLoadouts: incrementToolUsageCount(s.toolLoadouts, 'BRUSH', 1),
          activeOrders: s.activeOrders.map((o) =>
            o.orderId === order.orderId
              ? { ...o, dustLevel: Math.max(0, o.dustLevel - effectiveAmount) }
              : o
          ),
        }));
      },

      diagnoseModuleOnSelected: (moduleId) => {
        const state = get();
        const order = state.activeOrders.find((o) => o.orderId === state.selectedOrderId);
        if (!order) return { falseReading: false };
        const effStats = buildEffectiveStatsForState(state);

        const falseReading =
          order.dustLevel > WORKBENCH_BALANCE.dustThresholdFalseReading &&
          Math.random() <
            WORKBENCH_BALANCE.falseReadingChance * effStats.falseReadingMultiplier;

        if (falseReading) {
          SoundEngine.playMultimeterBeep(true);
          get().pushFeedback(
            'Debu tebal bikin pembacaan multimeter goyang! Bersihkan dulu atau ukur ulang.',
            'warn',
            true
          );
          return { falseReading: true };
        }

        SoundEngine.playMultimeterBeep(false);
        set((s) => ({
          toolLoadouts: incrementToolUsageCount(s.toolLoadouts, 'MULTIMETER', 1),
          activeOrders: s.activeOrders.map((o) =>
            o.orderId === order.orderId
              ? {
                  ...o,
                  usedMultimeter: true,
                  modules: o.modules.map((m) =>
                    m.id === moduleId ? { ...m, isDiagnosed: true } : m
                  ),
                }
              : o
          ),
        }));
        return { falseReading: false };
      },

      consumeSolderTin: () => {
        const state = get();
        if (isTutorialPracticeMode(state)) {
          const orderId = state.selectedOrderId;
          if (orderId) {
            set((s) => ({
              activeOrders: s.activeOrders.map((o) =>
                o.orderId === orderId
                  ? { ...o, tinUsedCount: (o.tinUsedCount ?? 0) + 1 }
                  : o
              ),
            }));
          }
          return true;
        }
        if (state.inventory.solderTin <= 0) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Stok Timah Solder habis!', 'error', true);
          return false;
        }
        const orderId = state.selectedOrderId;
        const effStats = buildEffectiveStatsForState(state);
        const tinRng = createSeededRng(
          state.seed + state.day * 71 + (orderId?.length ?? 3) + state.inventory.solderTin * 19
        );
        const savedTin = effStats.tinSaveChance > 0 && tinRng() < effStats.tinSaveChance;
        set((s) => ({
          inventory: savedTin
            ? s.inventory
            : {
                ...s.inventory,
                solderTin: s.inventory.solderTin - 1,
              },
          activeOrders: orderId
            ? s.activeOrders.map((o) =>
                o.orderId === orderId
                  ? {
                      ...o,
                      tinUsedCount: (o.tinUsedCount ?? 0) + (savedTin ? 0 : 1),
                      partsUsed: savedTin ? o.partsUsed : [...o.partsUsed, 'solderTin'],
                    }
                  : o
              )
            : s.activeOrders,
        }));
        return true;
      },

      recordComponentSwapError: () => {
        const orderId = get().selectedOrderId;
        set((s) => ({
          stats: {
            ...s.stats,
            polarityMistakesTonight: s.stats.polarityMistakesTonight + 1,
          },
          activeOrders: orderId
            ? s.activeOrders.map((o) =>
                o.orderId === orderId
                  ? { ...o, wrongSwapCount: (o.wrongSwapCount ?? 0) + 1 }
                  : o
              )
            : s.activeOrders,
        }));
        get().refreshAchievements();
      },

      recordSolderOverheat: () => {
        const orderId = get().selectedOrderId;
        if (!orderId) return;
        SoundEngine.playErrorBuzz();
        set((s) => ({
          activeOrders: s.activeOrders.map((o) =>
            o.orderId === orderId ? { ...o, overheatCount: o.overheatCount + 1 } : o
          ),
        }));
        get().pushFeedback('Overheat! Suhu terlalu tinggi — penalti Q bertambah.', 'error', true);
      },

      completeSolderingModule: (moduleId, accuracyScore, usedTin) => {
        const state = get();
        const order = state.activeOrders.find((o) => o.orderId === state.selectedOrderId);
        if (!order) return;

        const consumeTin = usedTin && !isTutorialPracticeMode(state);
        SoundEngine.playSuccessTing();
        set((s) => ({
          toolLoadouts: incrementToolUsageCount(s.toolLoadouts, 'SOLDER', 1),
          inventory: consumeTin
            ? { ...s.inventory, solderTin: Math.max(0, s.inventory.solderTin - 1) }
            : s.inventory,
          activeOrders: s.activeOrders.map((o) =>
            o.orderId === order.orderId
              ? {
                  ...o,
                  partsUsed: consumeTin ? [...o.partsUsed, 'solderTin'] : o.partsUsed,
                  modules: o.modules.map((m) =>
                    m.id === moduleId
                      ? {
                          ...m,
                          isDiagnosed: true,
                          isCompleted: true,
                          accuracyScore: clamp(Math.round(accuracyScore), 0, 100),
                          partQuality: PART_QUALITY_SCORES.original,
                        }
                      : m
                  ),
                }
              : o
          ),
        }));
      },

      completeComponentSwapModule: (moduleId, accuracyScore, usedPartKey, isScrap, isRare = false) => {
        const state = get();
        const order = state.activeOrders.find((o) => o.orderId === state.selectedOrderId);
        if (!order) return;

        if (isRare) {
          if (state.rareParts <= 0) {
            SoundEngine.playErrorBuzz();
            return;
          }
          SoundEngine.playSuccessTing();
          set((s) => ({
            rareParts: Math.max(0, s.rareParts - 1),
            activeOrders: s.activeOrders.map((o) =>
              o.orderId === order.orderId
                ? {
                    ...o,
                    modules: o.modules.map((m) =>
                      m.id === moduleId
                        ? {
                            ...m,
                            isDiagnosed: true,
                            isCompleted: true,
                            accuracyScore: clamp(Math.round(accuracyScore), 0, 100),
                            partQuality: PART_QUALITY_SCORES.rare,
                            usedPartKey: 'rarePart',
                          }
                        : m
                    ),
                  }
                : o
            ),
          }));
          return;
        }

        const actualKey: ComponentKey = isScrap ? 'scrapPart' : usedPartKey;
        if (state.inventory[actualKey] <= 0) {
          SoundEngine.playErrorBuzz();
          return;
        }

        SoundEngine.playSuccessTing();
        set((s) => ({
          toolLoadouts: incrementToolUsageCount(s.toolLoadouts, 'DESOLDER_PUMP', 1),
          inventory: {
            ...s.inventory,
            [actualKey]: Math.max(0, s.inventory[actualKey] - 1),
          },
          activeOrders: s.activeOrders.map((o) =>
            o.orderId === order.orderId
              ? {
                  ...o,
                  partsUsed: [...o.partsUsed, actualKey],
                  modules: o.modules.map((m) =>
                    m.id === moduleId
                      ? {
                          ...m,
                          isDiagnosed: true,
                          isCompleted: true,
                          accuracyScore: clamp(Math.round(accuracyScore), 0, 100),
                          partQuality: isScrap
                            ? PART_QUALITY_SCORES.scrap
                            : PART_QUALITY_SCORES.original,
                          usedPartKey: actualKey,
                        }
                      : m
                  ),
                }
              : o
          ),
        }));
      },

      completeCircuitRouteModule: (moduleId, accuracyScore, cellsUsed, useScrapFallback) => {
        const state = get();
        const order = state.activeOrders.find((o) => o.orderId === state.selectedOrderId);
        if (!order) return;

        const wireUsed = Math.min(state.inventory.copperWire, Math.max(1, cellsUsed));
        const scrapUsed = useScrapFallback && state.inventory.scrapPart > 0 ? 1 : 0;
        const addedParts: ComponentKey[] = [
          ...Array.from({ length: wireUsed }, () => 'copperWire' as const),
          ...(scrapUsed > 0 ? ['scrapPart' as const] : []),
        ];

        SoundEngine.playSuccessTing();
        set((s) => ({
          toolLoadouts: incrementToolUsageCount(s.toolLoadouts, 'CABLE', 1),
          inventory: {
            ...s.inventory,
            copperWire: Math.max(0, s.inventory.copperWire - wireUsed),
            scrapPart: Math.max(0, s.inventory.scrapPart - scrapUsed),
          },
          activeOrders: s.activeOrders.map((o) =>
            o.orderId === order.orderId
              ? {
                  ...o,
                  partsUsed: [...o.partsUsed, ...addedParts],
                  modules: o.modules.map((m) =>
                    m.id === moduleId
                      ? {
                          ...m,
                          isDiagnosed: true,
                          isCompleted: true,
                          accuracyScore: clamp(Math.round(accuracyScore), 0, 100),
                          partQuality:
                            scrapUsed > 0
                              ? PART_QUALITY_SCORES.scrap
                              : PART_QUALITY_SCORES.original,
                        }
                      : m
                  ),
                }
              : o
          ),
        }));
      },

      completeOscilloscopeModule: (moduleId, accuracyScore) => {
        const state = get();
        const order = state.activeOrders.find((o) => o.orderId === state.selectedOrderId);
        if (!order) return;

        SoundEngine.playSuccessTing();
        set((s) => ({
          highPowerToolUsedToday: true,
          activeOrders: s.activeOrders.map((o) =>
            o.orderId === order.orderId
              ? {
                  ...o,
                  modules: o.modules.map((m) =>
                    m.id === moduleId
                      ? {
                          ...m,
                          isDiagnosed: true,
                          isCompleted: true,
                          accuracyScore: clamp(Math.round(accuracyScore), 0, 100),
                          partQuality: PART_QUALITY_SCORES.original,
                        }
                      : m
                  ),
                }
              : o
          ),
        }));
      },

      completeModuleWithResult: (moduleId, result, options) => {
        const state = get();
        const order = state.activeOrders.find((o) => o.orderId === state.selectedOrderId);
        if (!order) return;
        const targetMod = order.modules.find((m) => m.id === moduleId);
        if (!targetMod) return;

        const cappedAccuracy = result.skipped
          ? clamp(Math.min(60, Math.round(result.accuracy)), 0, 60)
          : clamp(Math.round(result.accuracy), 0, 100);

        if (!options?.preservePartMeta) {
          SoundEngine.playSuccessTing();
        }
        if (state.activeScenarioRunId) {
          if (result.usedAssist) scenarioLiveAcc.usedAssist = true;
          if (result.flawless) scenarioLiveAcc.flawlessCount += 1;
        }

        const seenSet = new Set(state.modulesSeen);
        seenSet.add(targetMod.type);
        const variantSet = new Set(state.variantsSeen);
        if (targetMod.variant) {
          variantSet.add(`${targetMod.type}:${targetMod.variant}`);
        }

        const prevTel = state.moduleTelemetry[targetMod.type] ?? {
          attempts: 0,
          fails: 0,
          skips: 0,
          assistUses: 0,
          totalDurationMs: 0,
          flawlessCount: 0,
        };

        const prevStreak = state.moduleConsecutiveResults[targetMod.type] ?? {
          streakFail: 0,
          streakFlawless: 0,
          offset: 0,
        };
        const isWeak = cappedAccuracy < 65 || result.skipped;
        const nextStreakFail = isWeak ? prevStreak.streakFail + 1 : 0;
        const nextStreakFlawless = result.flawless && !result.skipped ? prevStreak.streakFlawless + 1 : 0;
        let nextOffset = prevStreak.offset;
        if (nextStreakFail >= 2) {
          nextOffset = -1;
        } else if (nextStreakFlawless >= 3) {
          nextOffset = Math.min(1, nextOffset + 1);
        }

        const prevMastery = state.masteryStats[targetMod.type] ?? {
          completions: 0,
          masterworks: 0,
          flawlessCount: 0,
          bestAccuracy: 0,
        };
        const nextMasteryStats = {
          ...state.masteryStats,
          [targetMod.type]: {
            completions: prevMastery.completions + 1,
            masterworks: prevMastery.masterworks + (cappedAccuracy >= 90 ? 1 : 0),
            flawlessCount: prevMastery.flawlessCount + (result.flawless ? 1 : 0),
            bestAccuracy: Math.max(prevMastery.bestAccuracy, cappedAccuracy),
            recentAccuracies: [
              ...(prevMastery.recentAccuracies ?? []),
              cappedAccuracy,
            ].slice(-AUTO_COMPLETE_BALANCE.historySampleSize),
          },
        };
        const nextMasteryStars = computeAllMasteryStars(nextMasteryStats);
        const nextToolSkins = evaluateUnlockedToolSkins(nextMasteryStars);

        // Penguasaan XP 1-5, Teknik aktif, Sorotan Harian, Momentum & Varian Rahasia
        const spotlight = getDailySpotlightModule(formatDateKey());
        const isSpotlight = spotlight.moduleType === targetMod.type;
        const activeTechId = state.equippedTechniques?.[targetMod.type];
        const activeTech = resolveTechniqueById(activeTechId);
        const gainedModXp = computeModuleMasteryXpGain(
          result,
          isSpotlight,
          activeTech?.modifiers.xpMultiplier ?? 1
        );
        const prevModXp = state.masteryXp?.[targetMod.type] ?? 0;
        const nextModXp = prevModXp + gainedModXp;
        const prevModRank = computeModuleMasteryRank(prevModXp);
        const nextModRank = computeModuleMasteryRank(nextModXp);

        const nextSecretVariant = evaluateSecretVariantUnlock(
          targetMod.type,
          nextModXp,
          nextMasteryStats[targetMod.type].flawlessCount,
          state.secretVariantsFound ?? []
        );
        const nextSecretList = nextSecretVariant
          ? [...(state.secretVariantsFound ?? []), nextSecretVariant]
          : state.secretVariantsFound ?? [];

        const momentumEval = evaluateMomentumStep(
          state.momentumStreak ?? 0,
          cappedAccuracy,
          state.settings.zenMode
        );

        set((s) => ({
          modulesSeen: Array.from(seenSet),
          variantsSeen: Array.from(variantSet),
          masteryXp: {
            ...(s.masteryXp ?? {}),
            [targetMod.type]: nextModXp,
          },
          secretVariantsFound: nextSecretList,
          momentumStreak: momentumEval.nextStreak,
          moduleTelemetry: {
            ...s.moduleTelemetry,
            [targetMod.type]: {
              attempts: prevTel.attempts + Math.max(1, result.attempts),
              fails: prevTel.fails + result.mistakes,
              skips: prevTel.skips + (result.skipped ? 1 : 0),
              assistUses: prevTel.assistUses + (result.usedAssist ? 1 : 0),
              totalDurationMs: prevTel.totalDurationMs + Math.max(0, result.durationMs),
              flawlessCount: prevTel.flawlessCount + (result.flawless ? 1 : 0),
            },
          },
          moduleConsecutiveResults: {
            ...s.moduleConsecutiveResults,
            [targetMod.type]: {
              streakFail: nextStreakFail,
              streakFlawless: nextStreakFlawless,
              offset: nextOffset,
            },
          },
          masteryStats: nextMasteryStats,
          masteryStars: nextMasteryStars,
          toolSkins: nextToolSkins,
          activeOrders: s.activeOrders.map((o) =>
            o.orderId === order.orderId
              ? {
                  ...o,
                  modules: o.modules.map((m) =>
                    m.id === moduleId
                      ? {
                          ...m,
                          isDiagnosed: true,
                          isCompleted: true,
                          accuracyScore: options?.preservePartMeta
                            ? m.accuracyScore
                            : cappedAccuracy,
                          partQuality: options?.preservePartMeta
                            ? m.partQuality ?? PART_QUALITY_SCORES.original
                            : options?.partQuality ?? m.partQuality ?? PART_QUALITY_SCORES.original,
                          usedPartKey: options?.preservePartMeta
                            ? m.usedPartKey
                            : options?.usedPartKey ?? m.usedPartKey,
                          resultSummary: {
                            ...result,
                            accuracy: options?.preservePartMeta ? m.accuracyScore : cappedAccuracy,
                          },
                        }
                      : m
                  ),
                }
              : o
          ),
        }));
        if (nextModRank > prevModRank) {
          get().pushFeedback(
            `Penguasaan ${targetMod.type} naik ke Peringkat ${nextModRank}/5!`,
            'success'
          );
        } else if (nextSecretVariant) {
          const secMeta = getSecretVariantForModule(targetMod.type);
          get().pushFeedback(
            `Varian Rahasia terbuka di Ruang Latihan: ${secMeta?.label ?? nextSecretVariant}!`,
            'success'
          );
        }
      },

      runPowerTestOnSelected: () => {
        const state = get();
        const order = state.activeOrders.find((o) => o.orderId === state.selectedOrderId);
        if (!order) return;
        const allModulesDone = order.modules.every((m) => m.isCompleted);
        if (!allModulesDone) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Selesaikan seluruh modul sebelum uji nyala!', 'warn', true);
          return;
        }

        SoundEngine.playSuccessTing();

        // Kasus Misteri ("Berkas Gang"): selesai langsung setelah Uji Nyala di Meja Kerja
        if (order.mysteryCaseId) {
          const spec = MYSTERY_CASES_BY_ID[order.mysteryCaseId];
          const activeCase = state.activeCases.find((c) => c.caseId === order.mysteryCaseId);
          const payout = calculateRepairPayout(order, order.mysteryCaseEfficient ? 0.85 : 0.45, {
            flowLevel: state.flow,
            zenMode: state.settings.zenMode,
            difficultyPreset: state.difficultyPreset,
            servicePayMultiplierDelta: order.mysteryCaseEfficient ? 0.15 : 0,
          });
          const xpEarned = order.mysteryCaseEfficient
            ? MYSTERY_CASE_BALANCE.deductionXpReward
            : MYSTERY_CASE_BALANCE.trialXpReward;
          const xpAward = applyXpAward(state.xp, state.level, state.skillPoints, xpEarned);
          const nextDetectiveXp = state.detectiveXp + xpEarned;
          const nextDetectiveRank = computeDetectiveRank(nextDetectiveXp);
          const caseMem =
            spec?.rewardMemoryId && MEMORIES_BY_ID[spec.rewardMemoryId]
              ? MEMORIES_BY_ID[spec.rewardMemoryId]
              : null;

          set((s) => {
            const nextMemories =
              caseMem && !s.memoriesUnlocked.includes(caseMem.id)
                ? [...s.memoriesUnlocked, caseMem.id]
                : s.memoriesUnlocked;
            const nextBlueprints =
              spec?.rewardBlueprintId && !s.blueprintsUnlocked.includes(spec.rewardBlueprintId)
                ? [...s.blueprintsUnlocked, spec.rewardBlueprintId]
                : s.blueprintsUnlocked;
            const alreadySolved = s.casesSolved.some((r) => r.caseId === order.mysteryCaseId);
            const nextSolved = alreadySolved
              ? s.casesSolved
              : [
                  ...s.casesSolved,
                  {
                    caseId: order.mysteryCaseId!,
                    daySolved: s.day,
                    viaDeduction: Boolean(order.mysteryCaseEfficient),
                    wrongGuesses: activeCase?.wrongGuessCount ?? 0,
                    evidenceUsedCount: activeCase?.collectedEvidenceIds.length ?? 0,
                  },
                ];
            const nextMailbox =
              spec?.letterId
                ? scheduleMatchingLetterForTrigger(
                    s.mailbox,
                    LETTERS_CATALOG,
                    s,
                    'case_solved',
                    spec.customerId
                  )
                : s.mailbox;

            const caseResAward = awardResearchResources(s.researchState, {
              notesDelta: 1,
              hoursDelta: 1,
              rollEureka: Boolean(order.mysteryCaseEfficient),
              branchHint: 'DIAGNOSTIK',
              seed: s.seed,
              day: s.day,
            });

            return {
              money: Math.max(0, s.money + payout.netDelta),
              reputation: clamp(s.reputation + Math.max(0, payout.reputationDelta), 0, 100),
              rareParts: s.rareParts + (spec?.rewardRarePart && order.mysteryCaseEfficient ? 1 : 0),
              xp: xpAward.nextXp,
              level: xpAward.nextLevel,
              skillPoints: xpAward.nextSkillPoints,
              researchState: caseResAward.nextState,
              detectiveXp: nextDetectiveXp,
              detectiveRank: nextDetectiveRank,
              memoriesUnlocked: nextMemories,
              activeMemoryToast:
                caseMem && !s.memoriesUnlocked.includes(caseMem.id)
                  ? caseMem
                  : s.activeMemoryToast,
              newMemoriesTonight:
                caseMem && !s.memoriesUnlocked.includes(caseMem.id)
                  ? [...s.newMemoriesTonight, caseMem]
                  : s.newMemoriesTonight,
              blueprintsUnlocked: nextBlueprints,
              mailbox: nextMailbox,
              activeCases: s.activeCases.filter((c) => c.caseId !== order.mysteryCaseId),
              casesSolved: nextSolved,
              ladderPoints: s.ladderPoints + (order.mysteryCaseEfficient ? 15 : 8),
              featureTelemetry: {
                ...s.featureTelemetry,
                casesSolvedCount: (s.featureTelemetry.casesSolvedCount ?? 0) + 1,
                caseWrongGuessesCount:
                  (s.featureTelemetry.caseWrongGuessesCount ?? 0) +
                  (activeCase?.wrongGuessCount ?? 0),
              },
              dailyStats: {
                ...s.dailyStats,
                revenue: s.dailyStats.revenue + Math.max(0, payout.collectedServicePay),
                tips: s.dailyStats.tips + Math.max(0, payout.tip),
                repairsCompleted: s.dailyStats.repairsCompleted + 1,
              },
              activeOrders: s.activeOrders.filter((o) => o.orderId !== order.orderId),
              selectedOrderId:
                s.activeOrders.find((o) => o.orderId !== order.orderId)?.orderId ?? null,
            };
          });
          get().refreshAchievements();
          saveStateToLocalStorage(extractGameState(get()));
          get().pushFeedback(
            `Kasus "${spec?.title ?? order.deviceName}" tuntas! (+${xpEarned} XP Detektif · ${getDetectiveRankTitle(nextDetectiveRank)})`,
            'success'
          );
          return;
        }

        set((s) => ({
          activeOrders: s.activeOrders.map((o) =>
            o.orderId === order.orderId
              ? { ...o, powerTested: true, status: 'READY' as const }
              : o
          ),
        }));
        saveStateToLocalStorage(extractGameState(get()));

        if (order.isCarryOver) {
          get().pushFeedback(
            `${order.deviceName} siap! Pelanggan akan mengambilnya besok malam.`,
            'success'
          );
        } else {
          get().pushFeedback(
            `${order.deviceName} menyala normal! Kembali ke Konter (TAB) untuk serah terima.`,
            'success'
          );
        }
      },

      autoCompleteSelectedOrder: () => {
        const state = get();
        const order = state.activeOrders.find((o) => o.orderId === state.selectedOrderId);
        if (
          !isOrderAutoCompleteEligible({
            order,
            masteryXp: state.masteryXp,
            autoCompleteEnabled: state.settings.autoCompleteEnabled,
            isScenarioRun: Boolean(state.activeScenarioRunId),
          }) ||
          !order
        ) {
          SoundEngine.playErrorBuzz();
          return false;
        }
        const computedScores: number[] = [];
        const updatedModules = order.modules.map((m) => {
          if (m.isCompleted) {
            computedScores.push(m.accuracyScore);
            return m;
          }
          const acc = computeAutoCompleteModuleAccuracy(m.type, state.masteryStats);
          computedScores.push(acc);
          return {
            ...m,
            isDiagnosed: true,
            isCompleted: true,
            accuracyScore: acc,
            partQuality: m.partQuality ?? PART_QUALITY_SCORES.original,
          };
        });
        const avgAcc = Math.round(
          computedScores.reduce((sum, v) => sum + v, 0) / Math.max(1, computedScores.length)
        );
        SoundEngine.playSuccessTing();
        set((s) => ({
          momentumStreak: 0,
          featureTelemetry: {
            ...s.featureTelemetry,
            autoCompleteUsed: (s.featureTelemetry.autoCompleteUsed ?? 0) + 1,
          },
          activeOrders: s.activeOrders.map((o) =>
            o.orderId === order.orderId
              ? {
                  ...o,
                  screwsRemoved: o.screwsTotal,
                  dustLevel: 0,
                  wasAutoCompleted: true,
                  modules: updatedModules,
                }
              : o
          ),
        }));
        get().pushFeedback(
          `Selesai otomatis (${avgAcc}% akurasi · ½ XP · 0 Momentum). Tekan [R] untuk Uji Nyala.`,
          'info'
        );
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      selectNextActiveOrder: () => {
        const state = get();
        const nextId = findNextPendingOrderId(state.activeOrders, state.selectedOrderId);
        if (!nextId) return false;
        SoundEngine.playSwitchClick();
        set({
          selectedOrderId: nextId,
          viewMode: 'WORKBENCH',
          nightSubState: 'WORKBENCH',
        });
        return true;
      },

      closeShopToLedger: () => {
        SoundEngine.unlock();
        SoundEngine.playSwitchClick();
        const state = get();
        if (state.activeScenarioRunId) {
          get().finishScenarioRun();
          return;
        }
        const electricityCost = calculateDailyElectricity(
          state.ownedUpgrades,
          state.highPowerToolUsedToday
        );

        // Jika jadwal K malam ini terlewat sebelum diterima/selesai, jadwalkan ulang ke badai/hujan lebat berikutnya (maks H13)
        let nextPendingK = state.pendingKStoryId;
        const kArrival = state.scheduledArrivals.find((a) => a.customerId === 'char_k');
        if (kArrival?.storyEventId && state.day < 13) {
          const kOrderHandled = state.activeOrders.some(
            (o) => o.storyEventId === kArrival.storyEventId
          );
          if (!kOrderHandled) {
            nextPendingK = kArrival.storyEventId;
          }
        }

        set((s) => {
          const nextMoney = Math.max(0, s.money - electricityCost);
          let nextDailyShift = s.dailyShiftState;
          let nextHistory = s.dailyHistory;
          let nextWeeklyHistory = s.weeklyHistory;
          let nextLadderFromWeekly = s.ladderPoints;
          let nextWeeklyTelemetry = s.featureTelemetry.weeklyShiftsCompleted ?? 0;
          const nextTelemetryLogs = s.telemetryOptIn
            ? appendTelemetryEntry(
                s.telemetryLogs,
                buildNightTelemetryEntry({
                  day: s.day,
                  endlessMode: s.endlessMode,
                  dailyShiftActive: Boolean(s.dailyShiftState?.active),
                  revenue: s.dailyStats.revenue + s.dailyStats.tips,
                  selectedCardId: s.activeNightCardId,
                  currentFocus: s.focus,
                  acc: nightTelemetryAcc,
                })
              )
            : s.telemetryLogs;

          if (
            s.dailyShiftState?.active &&
            s.dailyShiftState.nightIndex >= DAILY_SHIFT_BALANCE.nightsCount
          ) {
            const repairs = s.dailyShiftState.repairsCount ?? 0;
            const avgQuality =
              repairs > 0 ? Math.round((s.dailyShiftState.qualitySum ?? 0) / repairs) : 0;
            const challengesCompleted = s.dailyShiftState.challengesCount ?? 0;
            const finalScore = computeDailyShiftScore({
              finalMoney: nextMoney,
              avgQuality,
              challengesCompleted,
            });
            const isWeekly = s.dailyShiftState.mode === 'WEEKLY';
            const code = isWeekly
              ? formatWeeklyShiftShareCode(s.dailyShiftState.dateKey, finalScore)
              : formatDailyShiftShareCode(s.dailyShiftState.dateKey, finalScore);
            nextDailyShift = {
              ...s.dailyShiftState,
              score: finalScore,
            };
            if (isWeekly) {
              nextWeeklyHistory = recordWeeklyShiftEntry(s.weeklyHistory, {
                dateKey: s.dailyShiftState.dateKey,
                mode: 'WEEKLY',
                seed: s.seed,
                score: finalScore,
                finalMoney: nextMoney,
                avgQuality,
                challengesCompleted,
                code,
              });
              nextWeeklyTelemetry += 1;
              nextLadderFromWeekly += 10;
            } else {
              nextHistory = recordDailyShiftEntry(s.dailyHistory, {
                dateKey: s.dailyShiftState.dateKey,
                mode: 'DAILY',
                seed: s.seed,
                score: finalScore,
                finalMoney: nextMoney,
                avgQuality,
                challengesCompleted,
                code,
              });
            }
          }

          const chosenClosingLine = selectClosingLine({
            weather: s.weather,
            isWeekendRush: s.isWeekendRush,
            hasHeirloomShowcase:
              s.activeHeirloomIds.length > 0 || s.etalaseHeirloomIds.length > 0,
            repairsCompleted: s.dailyStats.repairsCompleted,
            masterworksToday: nightTelemetryAcc.repairsByTier.MASTERWORK,
            lastClosingLines: s.lastClosingLines,
            seed: s.seed,
            day: s.day,
          });
          const nextClosingHistory = appendClosingLineHistory(
            s.lastClosingLines,
            chosenClosingLine.id
          );

          const nextBrewBuff =
            s.brewState.activeBuff && s.brewState.activeBuff.remainingNights > 1
              ? {
                  ...s.brewState.activeBuff,
                  remainingNights: s.brewState.activeBuff.remainingNights - 1,
                }
              : null;
          const nightBusy = s.dailyStats.repairsCompleted >= 3;
          const updatedBautAfterNight = syncBautEvolutionProgress(
            {
              ...s.bautEvolution,
              busyNights: s.bautEvolution.busyNights + (nightBusy ? 1 : 0),
              calmNights: s.bautEvolution.calmNights + (nightBusy ? 0 : 1),
            },
            s
          );

          return {
            phase: 'DAILY_LEDGER',
            viewMode: 'COUNTER',
            nightSubState: 'COUNTER_IDLE',
            isPaused: false,
            closingRitualActive: s.closingRitualEnabled,
            lastClosingLines: nextClosingHistory,
            money: nextMoney,
            pendingKStoryId: nextPendingK,
            brewState: {
              ...s.brewState,
              activeBuff: nextBrewBuff,
            },
            bautEvolution: updatedBautAfterNight,
            dailyShiftState: nextDailyShift,
            dailyHistory: nextHistory,
            weeklyHistory: nextWeeklyHistory,
            ladderPoints: nextLadderFromWeekly,
            featureTelemetry: {
              ...s.featureTelemetry,
              weeklyShiftsCompleted: nextWeeklyTelemetry,
            },
            telemetryLogs: nextTelemetryLogs,
            blackoutState: {
              active: false,
              triggeredTonight: false,
              scheduledMinute: null,
              remainingSeconds: 0,
              resolved: 'NONE',
            },
            queue: [],
            activeQueueCustomerId: null,
            dailyStats: {
              ...s.dailyStats,
              electricityCost,
            },
          };
        });
        saveStateToLocalStorage(extractGameState(get()));
      },

      payRentNormal: () => {
        SoundEngine.unlock();
        const state = get();
        const rentDue = calculateRentDue(
          state.day,
          state.debt,
          state.endlessMode,
          state.difficultyPreset,
          state.ngPlusCount
        );
        if (rentDue <= 0 || state.money < rentDue) {
          SoundEngine.playErrorBuzz();
          return;
        }
        const earnedStar =
          state.endlessMode && state.day > 14 && state.day % 7 === 0 ? 1 : 0;
        SoundEngine.playSuccessTing();
        set((s) => ({
          money: s.money - rentDue,
          debt: s.day >= 14 ? 0 : s.debt,
          rentPaidDay7: s.day === 7 ? true : s.rentPaidDay7,
          rentPaidDay14: s.day === 14 ? true : s.rentPaidDay14,
          rentSettledForDay: s.day,
          starsWorkshop: s.starsWorkshop + earnedStar,
          dailyStats: {
            ...s.dailyStats,
            expenses: s.dailyStats.expenses + rentDue,
          },
        }));
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(
          earnedStar > 0
            ? 'Sewa mingguan lunas! +1 Bintang Bengkel ★ diraih!'
            : 'Sewa ruko berhasil dilunasi!',
          'success'
        );
      },

      takeLandlordLoan: () => {
        SoundEngine.unlock();
        const state = get();
        const rentDue = calculateRentDue(
          state.day,
          state.debt,
          state.endlessMode,
          state.difficultyPreset,
          state.ngPlusCount
        );
        if (rentDue <= 0 || state.day === 14) return;
        const shortfall = Math.max(0, rentDue - state.money);
        const addedDebt = calculateLandlordLoanDebt(shortfall);

        SoundEngine.playSwitchClick();
        set((s) => ({
          money: 0,
          debt: (s.day > 14 ? 0 : s.debt) + addedDebt,
          rentPaidDay7: s.day === 7 ? true : s.rentPaidDay7,
          rentSettledForDay: s.day,
        }));
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(
          `Pinjaman pemilik ruko disetujui. Utang terbawa: ${addedDebt.toLocaleString('id-ID')}.`,
          'warn'
        );
      },

      acceptCustomerAdvanceHelp: () => {
        SoundEngine.unlock();
        const state = get();
        const rentDue = calculateRentDue(
          state.day,
          state.debt,
          state.endlessMode,
          state.difficultyPreset,
          state.ngPlusCount
        );
        const candidate = findAdvanceHelpCandidate(state.customers, state.advanceHelpUsed);
        if (rentDue <= 0 || !candidate || state.day === 14) return;

        SoundEngine.playSuccessTing();
        set((s) => ({
          money: 0,
          advanceHelpUsed: true,
          rentPaidDay7: s.day === 7 ? true : s.rentPaidDay7,
          rentSettledForDay: s.day,
        }));
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(
          `${candidate.name} membantu membayar kekurangan sewa di muka!`,
          'success'
        );
      },

      failDay14Rent: () => {
        SoundEngine.unlock();
        SoundEngine.playErrorBuzz();
        set({
          rentPaidDay14: false,
          rentSettledForDay: 14,
        });
        get().finishDay14ToEnding();
      },

      finishDay14ToEnding: () => {
        SoundEngine.unlock();
        const state = get();
        const endingId = evaluateEnding(state);
        const fullStateForEpilogue = { ...extractGameState(state), ending: endingId };
        const epilogueSummaryLines = [
          ...composeEpilogue(fullStateForEpilogue),
          ...composeOneSeasonLaterEpilogue(fullStateForEpilogue).cards.map(
            (c) => `${c.name}: ${c.text}`
          ),
        ];
        set((s) => ({
          phase: 'ENDING',
          ending: endingId,
          seenEndings: s.seenEndings.includes(endingId)
            ? s.seenEndings
            : [...s.seenEndings, endingId],
          unlockedTracks: s.unlockedTracks.includes('jam_3_pagi')
            ? s.unlockedTracks
            : [...s.unlockedTracks, 'jam_3_pagi'],
          epilogCache: {
            ...(s.epilogCache ?? {}),
            [endingId]: epilogueSummaryLines,
          },
        }));
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
      },

      enterEndlessMode: () => {
        SoundEngine.unlock();
        SoundEngine.setEndingSilence(false);
        SoundEngine.playSuccessTing();
        set({
          endlessMode: true,
        });
        get().proceedToNextDay();
      },

      proceedToNextDay: () => {
        SoundEngine.unlock();
        SoundEngine.playSwitchClick();
        const state = get();
        const nextDay = state.day + 1;
        const forecast = generateDailyMarketPrices(nextDay, state.seed);
        const nextJunk = generateDailyJunkBin(nextDay, state.seed);
        const nextWeather = getWeatherForDay(
          nextDay,
          state.seed,
          state.endlessMode,
          state.weatherByDay
        );
        const nextWeekend = isWeekendNight(nextDay, state.endlessMode);
        const shiftSetup = state.dailyShiftState?.active
          ? state.dailyShiftState.mode === 'WEEKLY'
            ? buildWeeklyShiftSetup(state.dailyShiftState.dateKey)
            : buildDailyShiftSetup(state.dailyShiftState.dateKey)
          : null;
        const shiftNightIdx = state.dailyShiftState?.active
          ? state.dailyShiftState.nightIndex + 1
          : 0;
        const offers = shiftSetup
          ? (shiftSetup.offeredCardIdsByNight[shiftNightIdx - 1] ??
            drawNightCardOffers(state.seed, nextDay, 3).map((c) => c.id))
          : state.endlessMode
            ? drawNightCardOffers(state.seed, nextDay, 3).map((c) => c.id)
            : [];
        const seasonAdvance = advanceSeasonAfterNight(state.seasonsProgress);
        const festivalAdvance = advanceFestivalForMorning({
          state: state.festivalState,
          nextDay,
          endlessMode: state.endlessMode,
          isDailyShiftOrScenario: Boolean(
            state.dailyShiftState?.active || state.activeScenarioRunId
          ),
        });
        const seasonWeather = getSeasonWeatherForNight(seasonAdvance.nextProgress);
        const effectiveWeather =
          shiftSetup?.weatherSequence[shiftNightIdx - 1] ?? seasonWeather ?? nextWeather;
        const completedSeasonDef = seasonAdvance.completedSeasonId
          ? SEASONS_BY_ID[seasonAdvance.completedSeasonId]
          : null;

        const mailEvalSnapshot: GameState = {
          ...state,
          day: nextDay,
          seasonsProgress: seasonAdvance.nextProgress,
        };
        const mailDelivery = deliverDueLettersForMorning(
          state.mailbox,
          LETTERS_CATALOG,
          mailEvalSnapshot,
          LETTERS_BY_ID
        );
        const nextDayPhase = initializeDayPhaseForDay({
          day: nextDay,
          seed: state.seed,
          nightWeather: effectiveWeather,
          level: state.level,
          ambienceScore: state.ambienceScore,
          ladderPoints: state.ladderPoints,
          prevDayPhase: state.dayPhase,
        });
        const enterDayPhase =
          nextDay >= DAY_PHASE_BALANCE.unlockDay &&
          state.settings.showDaytime !== false &&
          !state.dailyShiftState?.active &&
          !state.activeScenarioRunId;

        set((s) => ({
          day: nextDay,
          phase: enterDayPhase ? 'DAY_PHASE' : 'MORNING_PREP',
          dayPhase: nextDayPhase,
          viewMode: 'COUNTER',
          nightSubState: 'COUNTER_IDLE',
          clockMinutes: 0,
          isPaused: false,
          seasonsProgress: seasonAdvance.nextProgress,
          festivalState: festivalAdvance.nextState,
          storyFlags: festivalAdvance.finishedOutcome
            ? { ...s.storyFlags, [STORY_FLAGS.FESTIVAL_FIRST_HELD]: true }
            : s.storyFlags,
          ownedDecor: (() => {
            let nextD =
              completedSeasonDef && !s.ownedDecor.includes(completedSeasonDef.rewardDecorId)
                ? [...s.ownedDecor, completedSeasonDef.rewardDecorId]
                : s.ownedDecor;
            const fDecor = festivalAdvance.finishedOutcome?.unlockedDecorId;
            if (fDecor && !nextD.includes(fDecor)) nextD = [...nextD, fDecor];
            return nextD;
          })(),
          unlockedTracks: (() => {
            let nextT =
              completedSeasonDef?.rewardTrackId &&
              !s.unlockedTracks.includes(completedSeasonDef.rewardTrackId)
                ? [...s.unlockedTracks, completedSeasonDef.rewardTrackId]
                : s.unlockedTracks;
            const fTrack = festivalAdvance.finishedOutcome?.unlockedTapeTrackId as
              | MusicTrackId
              | undefined;
            if (fTrack && !nextT.includes(fTrack)) nextT = [...nextT, fTrack];
            return nextT;
          })(),
          layout: (() => {
            const fSpec = festivalAdvance.finishedOutcome
              ? FESTIVALS_BY_ID[festivalAdvance.finishedOutcome.festivalId]
              : null;
            if (!fSpec || s.layout.ownedFurnitureIds.includes(fSpec.rewardFurnitureId)) {
              return s.layout;
            }
            return {
              ...s.layout,
              ownedFurnitureIds: [...s.layout.ownedFurnitureIds, fSpec.rewardFurnitureId],
            };
          })(),
          memoriesUnlocked: (() => {
            const fOut = festivalAdvance.finishedOutcome;
            if (!fOut) return s.memoriesUnlocked;
            const addIds = pickNextFestivalMemoryIds(fOut.festivalId, s.memoriesUnlocked, 5);
            return addIds.length > 0 ? [...s.memoriesUnlocked, ...addIds] : s.memoriesUnlocked;
          })(),
          mailbox: mailDelivery.nextMailbox,
          featureTelemetry: {
            ...s.featureTelemetry,
            lettersReceived:
              s.featureTelemetry.lettersReceived + mailDelivery.newlyDelivered.length,
          },
          rareParts:
            completedSeasonDef?.id === 'MATI_LAMPU' ? s.rareParts + 1 : s.rareParts,
          flow: getNextDayStartingFlow(s.flow),
          researchState:
            nextDay >= RESEARCH_BALANCE.unlockDay
              ? awardResearchResources(s.researchState, { hoursDelta: 1 }).nextState
              : s.researchState,
          nightChallengeCount: 0,
          displaySoldTonight: 0,
          heirlooms: resetHeirloomNightRetries(s.heirlooms),
          activeNightEventId: null,
          activeNightEventStage: null,
          activeNightEventOutcomeText: null,
          nightEventsShownTonight: 0,
          gangInteractionsToday: [],
          blueprintsUnlocked: computeUnlockedBlueprints(s.blueprintsUnlocked, {
            level: s.level,
            memoriesUnlockedCount: s.memoriesUnlocked.length,
            customers: s.customers,
          }),
          activeNightCardId: shiftSetup ? offers[0] ?? null : null,
          lastMorningCardOfferIds: offers,
          offeredTargetIds: drawTargetOffers(
            { ...extractGameState(s), day: nextDay },
            6
          ).map((t) => t.id),
          dailyShiftState: s.dailyShiftState?.active
            ? {
                ...s.dailyShiftState,
                nightIndex: s.dailyShiftState.nightIndex + 1,
              }
            : s.dailyShiftState,
          stats: {
            ...s.stats,
            polarityMistakesTonight: 0,
          },
          weather: effectiveWeather,
          weatherByDay: { ...s.weatherByDay, [nextDay]: effectiveWeather },
          isWeekendRush: nextWeekend,
          weekendSnackReceived: false,
          marketPriceMultiplier: forecast.multipliers,
          priceHistory: appendPriceHistory(s.priceHistory, forecast.multipliers),
          unlockedToolMods: computeUnlockedToolMods(s.unlockedToolMods, s.level),
          marketRumor: forecast.rumor,
          junkBinItems: nextJunk,
          marketState: generateFleaMarketState({
            day: nextDay,
            seed: state.seed,
            weather: effectiveWeather,
            isWeekendRush: nextWeekend,
            unlockedTracks: s.unlockedTracks,
            blueprintsUnlocked: s.blueprintsUnlocked,
            existingVendorsMet: s.marketState.vendorsMetIds,
          }),
          freeCoffeeUsedTonight: false,
          highPowerToolUsedToday: false,
          icChipBoughtToday: 0,
          rentSettledForDay: null,
          coffeeBuffDaysRemaining: Math.max(0, s.coffeeBuffDaysRemaining - 1),
          shoddyReturnQueue: s.shoddyReturnQueue.filter((r) => r.returnDay > s.day),
          queue: [],
          scheduledArrivals: [],
          activeQueueCustomerId: null,
          activeInterview: null,
          lastPayoutPreview: null,
          lastHandoverMessage: null,
          newMemoriesTonight: [],
          activeMemoryToast: null,
          catState: {
            ...s.catState,
            linesShownTonight: 0,
          },
          // Order non-titipan yang tidak selesai hangus di pergantian hari; order titipan tetap tersimpan
          activeOrders: s.activeOrders.filter(
            (o) => o.isCarryOver && (o.status === 'IN_PROGRESS' || o.status === 'READY')
          ),
          dailyStats: {
            revenue: 0,
            tips: 0,
            expenses: 0,
            repairsCompleted: 0,
            electricityCost: 0,
            challengesCompleted: 0,
            bestRepair: null,
          },
        }));
        saveStateToLocalStorage(extractGameState(get()));
      },

      saveAndExitToTitle: () => {
        SoundEngine.unlock();
        SoundEngine.playSwitchClick();
        const state = get();
        if (state.phase === 'DAILY_LEDGER') {
          if (state.day === 14 && !state.endlessMode) {
            saveStateToLocalStorage(extractGameState(state));
          } else {
            get().proceedToNextDay();
          }
        }
        set({ phase: 'TITLE' });
      },

      exportSaveJson: () => {
        return serializeSave(extractGameState(get()));
      },

      importSaveJson: (jsonText) => {
        const result = parseAndValidateSave(jsonText);
        if (!result.ok || !result.save) {
          return { ok: false, error: result.error };
        }
        const curr = get();
        if (curr.phase !== 'TITLE' || curr.day > 1 || curr.stats.totalRepairs > 0) {
          recordRollingBackup(extractGameState(curr), 'Sebelum Impor Save');
        }
        const loaded = result.save.state;
        SoundEngine.updateVolumes(loaded.settings);
        SoundEngine.setMonoAudio(loaded.settings.monoAudio);
        set({
          ...loaded,
          activeQueueCustomerId: null,
          activeInterview: null,
          lastPayoutPreview: null,
          feedback: null,
        });
        saveStateToLocalStorage(loaded, { backupReason: `Impor H${loaded.day}`, forceOverwrite: true });
        return { ok: true };
      },

      restoreFromBackupSlot: (slotIndex) => {
        const res = restoreBackupSlot(slotIndex);
        if (!res.ok || !res.state) {
          get().pushFeedback(res.error ?? 'Gagal memulihkan slot backup.', 'error');
          return false;
        }
        const restored = res.state;
        SoundEngine.updateVolumes(restored.settings);
        SoundEngine.setMonoAudio(restored.settings.monoAudio);
        set({
          ...restored,
          activeQueueCustomerId: null,
          activeInterview: null,
          lastPayoutPreview: null,
          feedback: null,
        });
        get().pushFeedback(
          `Save dipulihkan ke Backup #${slotIndex} (Hari ${restored.day}).`,
          'success'
        );
        return true;
      },

      petCat: () => {
        SoundEngine.unlock();
        SoundEngine.playCatPurr();
        const state = get();
        const petRes = petCatBaut(state.catState, state.day);
        const isStoryDialogueActive = state.nightSubState === 'STORY_SCENE';
        const lineRes = tryPickCatObservation(petRes.nextCatState, {
          day: state.day,
          seed: state.seed + state.clockMinutes,
          isStoryDialogueActive,
        });

        set((s) => {
          const nextBaut = syncBautEvolutionProgress(
            {
              ...s.bautEvolution,
              petTotal: s.bautEvolution.petTotal + 1,
            },
            s
          );
          return {
            catState: lineRes.nextCatState,
            bautEvolution: nextBaut,
            focus:
              petRes.focusReward > 0
                ? clamp(s.focus + petRes.focusReward, FOCUS_BALANCE.minFocus, FOCUS_BALANCE.maxFocus)
                : s.focus,
            stats: {
              ...s.stats,
              catPetsTotal: s.stats.catPetsTotal + 1,
            },
          };
        });
        if (petRes.rewarded) {
          get().pushFeedback('Baut mendengkur hangat (+3 Fokus).', 'success');
        }
        get().checkPassiveEasterEggs({ petCatAtCounter: true });
        get().refreshAchievements();
        return { rewarded: petRes.rewarded, line: lineRes.line };
      },

      advanceCatBehavior: (lightningOrThunder = false) => {
        const state = get();
        if (!state.ownedUpgrades.includes('kucing_baut')) return null;

        const nextCat = stepCatState(state.catState, {
          weather: state.weather,
          blackoutActive: state.blackoutState.active,
          lightningOrThunder,
          hasWetCustomer: state.queue.length > 0,
          queueCount: state.queue.length,
          seed: state.seed,
          stepTick: state.clockMinutes + state.day * 37,
          ambienceScore: state.ambienceScore,
        });

        // Komentar nyeleneh jarang (maks 2/malam, tidak saat dialog cerita)
        const shouldSpeak =
          !lightningOrThunder &&
          !state.blackoutState.active &&
          state.nightSubState !== 'STORY_SCENE' &&
          (state.clockMinutes + state.day) % 11 === 0;

        let line: string | null = null;
        let finalCat = nextCat;
        if (shouldSpeak) {
          const picked = tryPickCatObservation(nextCat, {
            day: state.day,
            seed: state.seed + state.clockMinutes,
            isStoryDialogueActive: state.nightSubState === 'STORY_SCENE',
          });
          line = picked.line;
          finalCat = picked.nextCatState;
        }

        set({ catState: finalCat });
        return line;
      },

      syncTutorialProgress: (progress) => {
        set({ tutorialProgress: progress });
      },

      skipTutorial: () => {
        SoundEngine.playSwitchClick();
        set((s) => ({
          tutorialProgress: {
            ...s.tutorialProgress,
            skipped: true,
          },
        }));
        saveStateToLocalStorage(extractGameState(get()));
      },

      replayTutorial: () => {
        SoundEngine.playSwitchClick();
        set({
          tutorialProgress: {
            completed: false,
            skipped: false,
            currentStepIndex: 0,
            completedSteps: [],
          },
        });
        saveStateToLocalStorage(extractGameState(get()));
      },

      markHintSeen: (hintId) => {
        set((s) => ({
          hintsSeen: s.hintsSeen.includes(hintId) ? s.hintsSeen : [...s.hintsSeen, hintId],
        }));
      },

      upgradePerk: (perkId) => {
        SoundEngine.unlock();
        const state = get();
        const res = upgradePerkRank(state.perks, state.skillPoints, perkId);
        if (!res.ok) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback(res.error ?? 'Gagal meningkatkan spesialisasi.', 'warn', true);
          return false;
        }
        SoundEngine.playSuccessTing();
        set({
          perks: res.nextPerks,
          skillPoints: res.nextSkillPoints,
        });
        const bp = PERKS_BY_ID[perkId];
        get().pushFeedback(`${bp?.name ?? perkId} naik ke Rank ${res.newRank}!`, 'success');
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      respecPerks: () => {
        SoundEngine.unlock();
        const state = get();
        if (state.phase !== 'MORNING_PREP') {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Respec gratis tersedia saat Persiapan Pagi.', 'warn');
          return;
        }
        const res = respecAllPerks(state.perks, state.skillPoints);
        if (res.refundedPoints <= 0) return;
        SoundEngine.playSwitchClick();
        set((s) => ({
          perks: res.nextPerks,
          skillPoints: res.nextSkillPoints,
          stats: {
            ...s.stats,
            totalRespecs: s.stats.totalRespecs + 1,
          },
        }));
        get().pushFeedback(
          `Respec gratis selesai! +${res.refundedPoints} Poin Keahlian dikembalikan.`,
          'info'
        );
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
      },

      selectMusicTrack: (trackId) => {
        SoundEngine.unlock();
        const state = get();
        if (!state.ownedUpgrades.includes('pemutar_lofi')) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback(
            'Beli upgrade "Pemutar Kaset Lo-Fi" di Katalog untuk mengganti kaset.',
            'warn'
          );
          return false;
        }
        if (!state.unlockedTracks.includes(trackId)) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Kaset ini belum terbuka.', 'warn');
          return false;
        }
        SoundEngine.playSwitchClick();
        set((s) => ({
          selectedTrack: trackId,
          ambienceScore: computeLiveAmbience({ ...extractGameState(s), selectedTrack: trackId }).score,
        }));
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      buyAndEquipDecor: (itemId) => {
        SoundEngine.unlock();
        const state = get();
        if (state.phase === 'NIGHT_SHIFT' && state.nightSubState !== 'COUNTER_IDLE') {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Selesaikan interaksi aktif sebelum menata dekorasi.', 'warn');
          return false;
        }
        const item = DECOR_BY_ID[itemId];
        if (!item) return false;
        if (state.ownedDecor.includes(itemId)) {
          return get().equipDecorToSlot(item.slot, itemId);
        }
        if (item.cost <= 0 || state.money < item.cost) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Kas tidak cukup untuk membeli dekorasi ini.', 'error', true);
          return false;
        }

        const nextOwned = [...state.ownedDecor, itemId];
        const eq = equipDecorItem(state.decorSlots, nextOwned, itemId, item.slot);
        SoundEngine.playSuccessTing();
        set((s) => {
          const nextSlots = eq.ok ? eq.nextSlots : s.decorSlots;
          const mappedFurnId = LEGACY_DECOR_TO_FURNITURE_ID[itemId];
          const nextOwnedFurn =
            mappedFurnId && !s.layout.ownedFurnitureIds.includes(mappedFurnId)
              ? [...s.layout.ownedFurnitureIds, mappedFurnId]
              : s.layout.ownedFurnitureIds;
          const nextLayout = {
            ...s.layout,
            ownedFurnitureIds: nextOwnedFurn,
          };
          return {
            money: s.money - item.cost,
            ownedDecor: nextOwned,
            decorSlots: nextSlots,
            layout: nextLayout,
            ambienceScore: computeLiveAmbience({
              ...extractGameState(s),
              decorSlots: nextSlots,
              ownedDecor: nextOwned,
              layout: nextLayout,
            }).score,
            dailyStats: {
              ...s.dailyStats,
              expenses: s.dailyStats.expenses + item.cost,
            },
          };
        });
        get().pushFeedback(`Dekorasi dipasang: ${item.name}!`, 'success');
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      equipDecorToSlot: (slot, itemId) => {
        SoundEngine.unlock();
        const state = get();
        if (state.phase === 'NIGHT_SHIFT' && state.nightSubState !== 'COUNTER_IDLE') {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Selesaikan interaksi aktif sebelum menata dekorasi.', 'warn');
          return false;
        }
        const eq = equipDecorItem(state.decorSlots, state.ownedDecor, itemId, slot);
        if (!eq.ok) {
          SoundEngine.playErrorBuzz();
          return false;
        }
        SoundEngine.playSwitchClick();
        set((s) => ({
          decorSlots: eq.nextSlots,
          ambienceScore: computeLiveAmbience({ ...extractGameState(s), decorSlots: eq.nextSlots })
            .score,
        }));
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      setShopTheme: (themeId) => {
        SoundEngine.unlock();
        SoundEngine.playSwitchClick();
        set((s) => ({
          shopTheme: themeId,
          ambienceScore: computeLiveAmbience({ ...extractGameState(s), shopTheme: themeId }).score,
        }));
        const meta = SHOP_THEMES_BY_ID[themeId];
        if (meta) {
          get().pushFeedback(`Tema toko diatur ke "${meta.name}".`, 'success');
        }
        saveStateToLocalStorage(extractGameState(get()));
      },

      buyPrestigeItem: (prestigeId) => {
        SoundEngine.unlock();
        const state = get();
        const item = PRESTIGE_SHOP_ITEMS.find((p) => p.id === prestigeId);
        if (!item) return false;
        if (state.unlockedPrestigeItems.includes(prestigeId)) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Hadiah Bintang Bengkel ini sudah dibuka.', 'info');
          return false;
        }
        if (state.starsWorkshop < item.costStars) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Bintang Bengkel (★) belum mencukupi.', 'warn', true);
          return false;
        }

        SoundEngine.playSuccessTing();
        if (item.kind === 'DECOR') {
          const decorDef = DECOR_BY_ID[item.rewardId];
          const nextOwned = state.ownedDecor.includes(item.rewardId)
            ? state.ownedDecor
            : [...state.ownedDecor, item.rewardId];
          let nextSlots = state.decorSlots;
          if (decorDef && !nextSlots[decorDef.slot]) {
            const eq = equipDecorItem(nextSlots, nextOwned, item.rewardId, decorDef.slot);
            if (eq.ok) nextSlots = eq.nextSlots;
          }
          set((s) => {
            const mappedFurnId = LEGACY_DECOR_TO_FURNITURE_ID[item.rewardId];
            const nextOwnedFurn =
              mappedFurnId && !s.layout.ownedFurnitureIds.includes(mappedFurnId)
                ? [...s.layout.ownedFurnitureIds, mappedFurnId]
                : s.layout.ownedFurnitureIds;
            const nextLayout = {
              ...s.layout,
              ownedFurnitureIds: nextOwnedFurn,
            };
            return {
              starsWorkshop: s.starsWorkshop - item.costStars,
              unlockedPrestigeItems: [...s.unlockedPrestigeItems, prestigeId],
              ownedDecor: nextOwned,
              decorSlots: nextSlots,
              layout: nextLayout,
            };
          });
        } else {
          const trackId = item.rewardId as MusicTrackId;
          set((s) => ({
            starsWorkshop: s.starsWorkshop - item.costStars,
            unlockedPrestigeItems: [...s.unlockedPrestigeItems, prestigeId],
            unlockedTracks: s.unlockedTracks.includes(trackId)
              ? s.unlockedTracks
              : [...s.unlockedTracks, trackId],
            selectedTrack: trackId,
          }));
        }
        get().pushFeedback(`Hadiah Prestise dibuka: ${item.name}!`, 'success');
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      selectNightCard: (cardId) => {
        SoundEngine.unlock();
        const state = get();
        if (state.phase !== 'MORNING_PREP') {
          SoundEngine.playErrorBuzz();
          return;
        }
        const baseJunk = state.junkBinItems.filter((j) => !j.id.startsWith('junk_card_'));
        if (state.activeNightCardId === cardId) {
          SoundEngine.playSwitchClick();
          set({
            activeNightCardId: null,
            junkBinItems: baseJunk,
          });
          saveStateToLocalStorage(extractGameState(get()));
          return;
        }

        const card = NIGHT_CARDS_BY_ID[cardId];
        if (!card) return;
        const mods = getNightCardModifiers(cardId);
        const extraJunk =
          mods.junkExtraItems > 0
            ? generateDailyJunkBin(state.day, state.seed + 777)
                .slice(0, mods.junkExtraItems)
                .map((item, idx) => ({
                  ...item,
                  id: `junk_card_${state.day}_${idx}`,
                }))
            : [];

        SoundEngine.playSwitchClick();
        set({
          activeNightCardId: cardId,
          junkBinItems: [...baseJunk, ...extraJunk],
        });
        get().pushFeedback(`Kartu Malam aktif: ${card.name}`, 'info');
        saveStateToLocalStorage(extractGameState(get()));
      },

      setDifficultyPreset: (preset) => {
        SoundEngine.unlock();
        SoundEngine.playSwitchClick();
        const presetCfg = DIFFICULTY_PRESETS[preset];
        set((s) => ({
          difficultyPreset: preset,
          settings: {
            ...s.settings,
            assistMode: presetCfg.defaultAssist,
          },
        }));
        saveStateToLocalStorage(extractGameState(get()));
      },

      setAdaptiveDifficulty: (enabled) => {
        SoundEngine.unlock();
        SoundEngine.playSwitchClick();
        set({ adaptiveDifficulty: enabled });
        saveStateToLocalStorage(extractGameState(get()));
      },

      setMutatorsEnabled: (enabled) => {
        SoundEngine.unlock();
        SoundEngine.playSwitchClick();
        set({ mutatorsEnabled: enabled });
        saveStateToLocalStorage(extractGameState(get()));
      },

      setAdaptiveModuleDifficulty: (enabled) => {
        SoundEngine.unlock();
        SoundEngine.playSwitchClick();
        set({ adaptiveModuleDifficulty: enabled });
        saveStateToLocalStorage(extractGameState(get()));
      },

      markModuleSeen: (moduleType) => {
        const state = get();
        if (state.modulesSeen.includes(moduleType)) return;
        set({ modulesSeen: [...state.modulesSeen, moduleType] });
      },

      recordPracticeResult: (moduleType, result) => {
        const state = get();
        const todayKey = formatDateKey();
        const xpAwardInfo = computePracticeXpAward(
          result,
          state.dailyPracticeXpDate,
          state.dailyPracticeXpEarned,
          todayKey
        );
        const xpUpdate =
          xpAwardInfo.xpGain > 0
            ? applyXpAward(state.xp, state.level, state.skillPoints, xpAwardInfo.xpGain)
            : {
                nextXp: state.xp,
                nextLevel: state.level,
                nextSkillPoints: state.skillPoints,
                leveledUpBy: 0,
              };

        const prevRec = state.practiceRecords[moduleType];
        const nextBestAcc = prevRec
          ? Math.max(prevRec.bestAccuracy, result.accuracy)
          : result.accuracy;
        const nextBestDur = prevRec
          ? Math.min(prevRec.bestDurationMs, result.durationMs)
          : result.durationMs;

        set((s) => ({
          xp: xpUpdate.nextXp,
          level: xpUpdate.nextLevel,
          skillPoints: xpUpdate.nextSkillPoints,
          dailyPracticeXpDate: xpAwardInfo.nextDateKey,
          dailyPracticeXpEarned: xpAwardInfo.nextEarnedToday,
          practiceRecords: {
            ...s.practiceRecords,
            [moduleType]: {
              bestAccuracy: nextBestAcc,
              bestDurationMs: nextBestDur,
              attempts: (prevRec?.attempts ?? 0) + 1,
            },
          },
        }));
        if (xpAwardInfo.xpGain > 0) {
          get().pushFeedback(`Latihan selesai! +${xpAwardInfo.xpGain} XP Latihan.`, 'success');
        }
        saveStateToLocalStorage(extractGameState(get()));
      },

      startDailyShift: (dateOrWeekKey, mode = 'DAILY') => {
        SoundEngine.unlock();
        SoundEngine.setEndingSilence(false);
        SoundEngine.playSuccessTing();
        const prev = get();
        const isWeekly = mode === 'WEEKLY';
        const key = dateOrWeekKey ?? (isWeekly ? formatWeekKey() : formatDateKey());
        if (
          typeof localStorage !== 'undefined' &&
          !prev.dailyShiftState?.active &&
          (prev.phase !== 'TITLE' || prev.day > 1 || prev.dailyStats.repairsCompleted > 0)
        ) {
          try {
            localStorage.setItem(
              SHIFT_BACKUP_KEY,
              serializeSave(extractGameState(prev))
            );
          } catch {
            // Abaikan error quota penyimpanan backup opsional
          }
        }

        const weeklySetup = isWeekly ? buildWeeklyShiftSetup(key) : null;
        const setup = weeklySetup ?? buildDailyShiftSetup(key);
        const fresh = createInitialGameState(setup.seed);
        const forecast = generateDailyMarketPrices(1, setup.seed);

        fresh.phase = 'MORNING_PREP';
        fresh.money = setup.startingMoney;
        fresh.difficultyPreset = prev.difficultyPreset;
        fresh.adaptiveDifficulty = prev.adaptiveDifficulty;
        fresh.settings = { ...prev.settings };
        fresh.keyBindings = { ...prev.keyBindings, tools: [...prev.keyBindings.tools] };
        fresh.tutorialProgress = {
          completed: true,
          skipped: false,
          currentStepIndex: 11,
          completedSteps: [...prev.tutorialProgress.completedSteps],
        };
        fresh.dailyHistory = [...prev.dailyHistory];
        fresh.weeklyHistory = [...prev.weeklyHistory];
        fresh.easterEggsFound = [...prev.easterEggsFound];
        fresh.ladderPoints = prev.ladderPoints;
        fresh.memoriesUnlocked = [...prev.memoriesUnlocked];
        fresh.achievements = [...prev.achievements];
        fresh.decorSlots = { ...prev.decorSlots };
        fresh.ownedDecor = [...prev.ownedDecor];
        const shiftUnlockedRooms = getUnlockedWorkshopRooms({
          level: fresh.level,
          starsWorkshop: prev.starsWorkshop,
          completedHeirloomsCount: 0,
          gangWarmthTotal: 0,
        });
        fresh.layout = {
          ...fresh.layout,
          unlockedRooms: shiftUnlockedRooms,
          ownedFurnitureIds: [
            ...(prev.layout?.ownedFurnitureIds ?? fresh.layout.ownedFurnitureIds),
          ],
          placements: sanitizeLayoutPlacements(prev.layout?.placements ?? [], shiftUnlockedRooms),
          savedSlots: [...(prev.layout?.savedSlots ?? [null, null, null])],
        };
        fresh.unlockedTracks = [...prev.unlockedTracks];
        fresh.selectedTrack = prev.selectedTrack;
        fresh.seenEndings = [...prev.seenEndings];
        fresh.starsWorkshop = prev.starsWorkshop;
        fresh.unlockedPrestigeItems = [...prev.unlockedPrestigeItems];
        fresh.telemetryOptIn = prev.telemetryOptIn;
        fresh.weather = setup.weatherSequence[0];
        fresh.weatherByDay = {
          1: setup.weatherSequence[0],
          2: setup.weatherSequence[1],
          3: setup.weatherSequence[2],
        };
        fresh.marketPriceMultiplier = forecast.multipliers;
        fresh.priceHistory = appendPriceHistory(fresh.priceHistory, forecast.multipliers);
        fresh.unlockedToolMods = computeUnlockedToolMods(fresh.unlockedToolMods, fresh.level);
        fresh.marketRumor = forecast.rumor;
        fresh.junkBinItems = generateDailyJunkBin(1, setup.seed);
        fresh.lastMorningCardOfferIds = setup.offeredCardIdsByNight[0];
        fresh.activeNightCardId = setup.featuredCardId;
        const weeklyTheme = weeklySetup?.theme ?? null;
        fresh.dailyShiftState = {
          active: true,
          mode,
          dateKey: key,
          nightIndex: 1,
          score: 0,
          repairsCount: 0,
          qualitySum: 0,
          challengesCount: 0,
          weeklyThemeTitle: weeklyTheme?.title,
          weeklyRuleText: weeklyTheme?.ruleText,
        };

        set({
          ...fresh,
          selectedTool: 'SCREWDRIVER',
          activeQueueCustomerId: null,
          activeInterview: null,
          lastPayoutPreview: null,
          rentSettledForDay: null,
          feedback: null,
        });
        saveStateToLocalStorage(fresh);
        get().pushFeedback(`Shift Harian ${key} dimulai! Target: 3 malam beruntun.`, 'info');
      },

      exitDailyShiftToTitle: () => {
        SoundEngine.unlock();
        SoundEngine.playSwitchClick();
        const curr = get();
        let restored: GameState | null = null;
        if (typeof localStorage !== 'undefined') {
          try {
            const raw =
              localStorage.getItem(SHIFT_BACKUP_KEY) ??
              localStorage.getItem(LEGACY_SHIFT_BACKUP_KEY);
            if (raw) {
              const parsed = parseAndValidateSave(raw);
              if (parsed.ok && parsed.save) {
                restored = parsed.save.state;
              }
              localStorage.removeItem(SHIFT_BACKUP_KEY);
            }
          } catch {
            // Abaikan bila backup rusak
          }
        }

        if (restored) {
          const merged: GameState = {
            ...restored,
            phase: 'TITLE',
            dailyHistory: curr.dailyHistory,
            weeklyHistory: curr.weeklyHistory,
            easterEggsFound: Array.from(
              new Set([...restored.easterEggsFound, ...curr.easterEggsFound])
            ),
            ladderPoints: Math.max(restored.ladderPoints, curr.ladderPoints),
            memoriesUnlocked: Array.from(
              new Set([...restored.memoriesUnlocked, ...curr.memoriesUnlocked])
            ),
            achievements: Array.from(
              new Set([...restored.achievements, ...curr.achievements])
            ),
            seenEndings: Array.from(new Set([...restored.seenEndings, ...curr.seenEndings])),
            dailyShiftState: null,
          };
          set({
            ...merged,
            selectedTool: 'SCREWDRIVER',
            activeQueueCustomerId: null,
            lastPayoutPreview: null,
          });
          saveStateToLocalStorage(merged);
          return;
        }

        set({
          dailyShiftState: null,
          phase: 'TITLE',
        });
        saveStateToLocalStorage(extractGameState(get()));
      },

      acceptCommissionBrief: (queueId, briefId, negotiatedBonus) => {
        SoundEngine.unlock();
        const state = get();
        const brief = COMMISSIONS_BY_ID[briefId];
        if (!brief) return false;
        if (state.activeCommissions.length >= COMMISSION_BALANCE.maxActiveCommissions) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Slot Pesanan Khusus sedang penuh (maks 2 aktif).', 'warn', true);
          return false;
        }
        const qc = state.queue.find((q) => q.queueId === queueId);
        const orderId = `comm_${state.day}_${Date.now()}_${state.commissionHistory.length}`;
        const newOrder: CommissionOrder = {
          id: orderId,
          briefId: brief.id,
          customerId: qc?.customerId ?? brief.customerId,
          customerName: qc?.customerName ?? brief.customerName,
          createdDay: state.day,
          dueDay: state.day + brief.deadlineDays,
          agreedPay: brief.basePay + (negotiatedBonus ? brief.negotiableBonus : 0),
          clarificationCount: 0,
          revealedAttrs: [],
          status: 'BRIEFED',
          design: null,
          moduleAccuracies: {},
          stepIndex: 0,
          stars: 0,
          revisionUsed: false,
        };
        SoundEngine.playSuccessTing();
        set((s) => ({
          activeCommissions: [...s.activeCommissions, newOrder],
          queue: s.queue.filter((q) => q.queueId !== queueId),
          activeQueueCustomerId:
            s.activeQueueCustomerId === queueId ? null : s.activeQueueCustomerId,
          nightSubState: 'COUNTER_IDLE',
          lastHandoverMessage: `Pesanan Khusus "${brief.title}" diterima! Rakit di Meja Rancang sebelum Hari ${newOrder.dueDay}.`,
        }));
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      declineCommissionBrief: (queueId) => {
        SoundEngine.unlock();
        SoundEngine.playSwitchClick();
        set((s) => ({
          queue: s.queue.filter((q) => q.queueId !== queueId),
          activeQueueCustomerId:
            s.activeQueueCustomerId === queueId ? null : s.activeQueueCustomerId,
          nightSubState: 'COUNTER_IDLE',
          lastHandoverMessage: 'Pesanan Khusus ditolak dengan ramah tanpa mengurangi reputasi.',
        }));
        saveStateToLocalStorage(extractGameState(get()));
      },

      askCommissionClarification: (commissionId, questionIdx) => {
        SoundEngine.unlock();
        const state = get();
        const order = state.activeCommissions.find((c) => c.id === commissionId);
        if (!order) return false;
        const brief = COMMISSIONS_BY_ID[order.briefId];
        if (!brief) return false;
        const clar = brief.clarifications[questionIdx];
        if (!clar) return false;
        const maxClar =
          COMMISSION_BALANCE.maxClarifications + ((state.perks.obrolan_hangat ?? 0) > 0 ? 1 : 0);
        if (order.clarificationCount >= maxClar) return false;
        if (order.revealedAttrs.includes(clar.revealedAttr)) return false;

        SoundEngine.playSwitchClick();
        set((s) => ({
          activeCommissions: s.activeCommissions.map((c) =>
            c.id === commissionId
              ? {
                  ...c,
                  clarificationCount: c.clarificationCount + 1,
                  revealedAttrs: [...c.revealedAttrs, clar.revealedAttr],
                }
              : c
          ),
        }));
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      startCommissionDesign: (commissionId, design) => {
        SoundEngine.unlock();
        const state = get();
        const order = state.activeCommissions.find((c) => c.id === commissionId);
        if (!order) return false;

        const isFreeRevision = order.revisionUsed && order.status === 'DESIGNING';
        const cost = calculateDesignCost(design);

        if (!isFreeRevision) {
          if (state.money < cost.cashCost) {
            SoundEngine.playErrorBuzz();
            get().pushFeedback('Kas tidak mencukupi untuk membeli bahan casing/pelengkap.', 'error', true);
            return false;
          }
          if (design.qualityTierUsed === 'SCRAP' && state.inventory.scrapPart < 1) {
            SoundEngine.playErrorBuzz();
            get().pushFeedback('Stok komponen loak habis.', 'error', true);
            return false;
          }
          if (design.qualityTierUsed === 'RARE' && state.rareParts < 1) {
            SoundEngine.playErrorBuzz();
            get().pushFeedback('Stok komponen langka habis.', 'error', true);
            return false;
          }
          if (
            design.qualityTierUsed === 'ORIGINAL' &&
            state.inventory[design.coreComponent] < 1
          ) {
            SoundEngine.playErrorBuzz();
            get().pushFeedback('Stok komponen inti yang dipilih kosong.', 'error', true);
            return false;
          }
        }

        SoundEngine.playSwitchClick();
        set((s) => {
          const nextInventory = { ...s.inventory };
          let nextRare = s.rareParts;
          let nextMoney = s.money;
          let nextExpenses = s.dailyStats.expenses;

          if (!isFreeRevision) {
            nextMoney -= cost.cashCost;
            nextExpenses += cost.cashCost;
            if (design.qualityTierUsed === 'SCRAP') {
              nextInventory.scrapPart = Math.max(0, nextInventory.scrapPart - 1);
            } else if (design.qualityTierUsed === 'RARE') {
              nextRare = Math.max(0, nextRare - 1);
            } else {
              nextInventory[design.coreComponent] = Math.max(
                0,
                nextInventory[design.coreComponent] - 1
              );
            }
          }

          return {
            money: nextMoney,
            inventory: nextInventory,
            rareParts: nextRare,
            dailyStats: { ...s.dailyStats, expenses: nextExpenses },
            activeCommissions: s.activeCommissions.map((c) =>
              c.id === commissionId
                ? {
                    ...c,
                    design,
                    status: 'DESIGNING',
                    stepIndex: 0,
                    moduleAccuracies: {},
                  }
                : c
            ),
          };
        });
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      recordCommissionModuleResult: (commissionId, stepIndex, result) => {
        const state = get();
        const order = state.activeCommissions.find((c) => c.id === commissionId);
        if (!order || !order.design) return { done: false, order: null };
        const modType = order.design.selectedModules[stepIndex];
        if (!modType) return { done: false, order };

        const nextAccs = {
          ...order.moduleAccuracies,
          [`${modType}_${stepIndex}`]: Math.round(result.accuracy),
        };
        const nextStep = stepIndex + 1;
        const done = nextStep >= order.design.selectedModules.length;
        let updatedOrder: CommissionOrder = {
          ...order,
          moduleAccuracies: nextAccs,
          stepIndex: nextStep,
        };

        if (done) {
          const brief = COMMISSIONS_BY_ID[order.briefId];
          const jelasBonus = (state.perks.gelombang_jinak ?? 0) * 3;
          const { finalAttrs, avgAccuracy } = evaluateCommissionModulesOutcome(
            order.design,
            nextAccs,
            jelasBonus
          );
          if (brief) {
            const sat = computeCommissionSatisfaction(brief, finalAttrs, avgAccuracy);
            updatedOrder = {
              ...updatedOrder,
              stars: sat.stars,
              status: sat.stars <= 2 ? 'FAILED_SOFT' : 'READY',
              lastFeedbackText: sat.feedbackText,
            };
          } else {
            updatedOrder = {
              ...updatedOrder,
              stars: 4,
              status: 'READY',
            };
          }
        }

        set((s) => ({
          activeCommissions: s.activeCommissions.map((c) =>
            c.id === commissionId ? updatedOrder : c
          ),
        }));
        if (done && updatedOrder.stars >= 4) {
          SoundEngine.playSuccessTing();
        }
        saveStateToLocalStorage(extractGameState(get()));
        return { done, order: updatedOrder };
      },

      deliverCommissionOrder: (commissionId) => {
        SoundEngine.unlock();
        const state = get();
        const order = state.activeCommissions.find((c) => c.id === commissionId);
        if (!order || (order.status !== 'READY' && order.status !== 'FAILED_SOFT')) {
          return null;
        }
        const brief = COMMISSIONS_BY_ID[order.briefId];
        const stars = clamp(order.stars || 3, 1, 5) as 1 | 2 | 3 | 4 | 5;
        const effCommStats = buildEffectiveStatsForState(state);
        const rawPayout = calculateCommissionPayout(order, stars, state.day);
        const bonusAdjustedGross = Math.round(
          rawPayout.grossTotal * effCommStats.commissionPayBonusMultiplier
        );
        const payout = {
          ...rawPayout,
          grossTotal: bonusAdjustedGross,
          baseGross: Math.round(rawPayout.baseGross * effCommStats.commissionPayBonusMultiplier),
        };
        const repDelta = COMMISSION_BALANCE.reputationGainByStars[stars] ?? 0;

        SoundEngine.playSuccessTing();
        set((s) => {
          const nextCustomers = { ...s.customers };
          const targetCust = nextCustomers[order.customerId];
          if (targetCust && targetCust.isMainCast) {
            const affGain = stars >= 4 ? 2 : stars === 3 ? 1 : 0;
            nextCustomers[order.customerId] = {
              ...targetCust,
              affinity: clamp(
                targetCust.affinity + affGain,
                STORY_BALANCE.minAffinity,
                STORY_BALANCE.maxAffinity
              ),
            };
          }
          const nextFlags =
            brief?.completionFlag && stars >= 3
              ? { ...s.storyFlags, [brief.completionFlag]: true }
              : s.storyFlags;

          return {
            money: s.money + payout.grossTotal,
            reputation: clamp(s.reputation + repDelta, 0, 100),
            xp: s.xp + (stars >= 4 ? 18 : 10),
            customers: nextCustomers,
            storyFlags: nextFlags,
            dailyStats: {
              ...s.dailyStats,
              revenue: s.dailyStats.revenue + payout.baseGross,
              tips: s.dailyStats.tips + payout.onTimeBonus + payout.starTip,
            },
            runStats: {
              ...s.runStats,
              totalRevenue: s.runStats.totalRevenue + payout.baseGross,
              totalTips: s.runStats.totalTips + payout.onTimeBonus + payout.starTip,
            },
            activeCommissions: s.activeCommissions.filter((c) => c.id !== commissionId),
            commissionHistory: [
              ...s.commissionHistory,
              {
                id: order.id,
                briefId: order.briefId,
                title: brief?.title ?? order.briefId,
                customerId: order.customerId,
                customerName: order.customerName,
                dayCompleted: s.day,
                stars,
                totalEarned: payout.grossTotal,
                revisionUsed: order.revisionUsed,
              },
            ],
            lastHandoverMessage: `Pesanan Khusus "${brief?.title ?? order.briefId}" (${stars}★) selesai! +${payout.grossTotal.toLocaleString('id-ID')} masuk kas.`,
            featureTelemetry: {
              ...s.featureTelemetry,
              commissionsCompleted: s.featureTelemetry.commissionsCompleted + 1,
              commissionFiveStars:
                s.featureTelemetry.commissionFiveStars + (stars === 5 ? 1 : 0),
            },
            mailbox:
              stars >= 4
                ? scheduleMatchingLetterForTrigger(
                    s.mailbox,
                    LETTERS_CATALOG,
                    s,
                    'commission_good',
                    order.customerId
                  )
                : s.mailbox,
          };
        });
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        return { payout, stars };
      },

      startFreeCommissionRevision: (commissionId) => {
        SoundEngine.unlock();
        const state = get();
        const order = state.activeCommissions.find((c) => c.id === commissionId);
        if (!order) return false;
        const revised = createRevisionOrder(order);
        if (!revised) return false;
        SoundEngine.playSwitchClick();
        set((s) => ({
          activeCommissions: s.activeCommissions.map((c) =>
            c.id === commissionId ? revised : c
          ),
          featureTelemetry: {
            ...s.featureTelemetry,
            commissionRevisionsUsed: s.featureTelemetry.commissionRevisionsUsed + 1,
          },
        }));
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      saveCustomMixtape: (input) => {
        SoundEngine.unlock();
        const state = get();
        const cleanTitle =
          input.title.trim().slice(0, MIXTAPE_BALANCE.maxTitleLength) ||
          `Kaset Malam #${state.tapesOwned.length + 1}`;
        const shareCode = encodeMixtapeCode(input.params);
        const existingIdx = input.id
          ? state.tapesOwned.findIndex((t) => t.id === input.id)
          : -1;

        if (
          existingIdx === -1 &&
          state.tapesOwned.length >= MIXTAPE_BALANCE.maxCustomTapes
        ) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback(
            `Rak kaset sudah penuh (${MIXTAPE_BALANCE.maxCustomTapes} kaset). Hapus salah satu untuk merekam baru.`,
            'warn',
            true
          );
          return null;
        }

        const tapeObj: CustomMixtape =
          existingIdx >= 0
            ? {
                ...state.tapesOwned[existingIdx],
                title: cleanTitle,
                labelColor: input.labelColor,
                stickerId: input.stickerId,
                params: input.params,
                shareCode,
              }
            : {
                id: `tape_${state.day}_${Date.now()}_${state.tapesOwned.length}`,
                title: cleanTitle,
                shareCode,
                createdDay: state.day,
                authorName: 'Teknisi Bengkel',
                labelColor: input.labelColor,
                stickerId: input.stickerId,
                params: input.params,
              };

        SoundEngine.playSuccessTing();
        set((s) => ({
          tapesOwned:
            existingIdx >= 0
              ? s.tapesOwned.map((t, i) => (i === existingIdx ? tapeObj : t))
              : [...s.tapesOwned, tapeObj],
          activeTapeId: tapeObj.id,
          featureTelemetry: {
            ...s.featureTelemetry,
            tapesCreated:
              existingIdx >= 0
                ? s.featureTelemetry.tapesCreated
                : s.featureTelemetry.tapesCreated + 1,
          },
        }));
        get().pushFeedback(`Kaset "${tapeObj.title}" direkam & langsung diputar!`, 'success');
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        return tapeObj;
      },

      selectActiveCustomTape: (tapeId) => {
        SoundEngine.unlock();
        SoundEngine.playSwitchClick();
        const state = get();
        const found = tapeId ? state.tapesOwned.find((t) => t.id === tapeId) : null;
        set({ activeTapeId: found ? found.id : null });
        if (found) {
          get().pushFeedback(`[kaset diputar: ${found.title}]`, 'info');
        } else {
          get().pushFeedback('Kembali ke kaset bawaan pemutar lo-fi.', 'info');
        }
        saveStateToLocalStorage(extractGameState(get()));
      },

      renameCustomMixtape: (tapeId, newTitle) => {
        const clean = newTitle.trim().slice(0, MIXTAPE_BALANCE.maxTitleLength);
        if (!clean) return;
        set((s) => ({
          tapesOwned: s.tapesOwned.map((t) =>
            t.id === tapeId ? { ...t, title: clean } : t
          ),
        }));
        saveStateToLocalStorage(extractGameState(get()));
      },

      deleteCustomMixtape: (tapeId) => {
        SoundEngine.unlock();
        SoundEngine.playSwitchClick();
        set((s) => ({
          tapesOwned: s.tapesOwned.filter((t) => t.id !== tapeId),
          activeTapeId: s.activeTapeId === tapeId ? null : s.activeTapeId,
        }));
        saveStateToLocalStorage(extractGameState(get()));
      },

      importMixtapeFromCode: (rawCode, customTitle) => {
        SoundEngine.unlock();
        const decoded = decodeMixtapeCode(rawCode);
        if (!decoded.ok) {
          SoundEngine.playErrorBuzz();
          return { ok: false, error: decoded.error };
        }
        const state = get();
        if (state.tapesOwned.length >= MIXTAPE_BALANCE.maxCustomTapes) {
          return {
            ok: false,
            error: `Rak kaset penuh (${MIXTAPE_BALANCE.maxCustomTapes}/${MIXTAPE_BALANCE.maxCustomTapes}).`,
          };
        }
        const cleanTitle = (customTitle ?? '').trim().slice(0, MIXTAPE_BALANCE.maxTitleLength) ||
          `Impor Kaset #${state.tapesOwned.length + 1}`;
        const imported: CustomMixtape = {
          id: `tape_imp_${Date.now()}_${state.tapesOwned.length}`,
          title: cleanTitle,
          shareCode: encodeMixtapeCode(decoded.params),
          createdDay: state.day,
          authorName: 'Kode Berbagi',
          labelColor: '#4EF0D0',
          stickerId: 'CASSETTE_HEART',
          params: decoded.params,
        };
        SoundEngine.playSuccessTing();
        set((s) => ({
          tapesOwned: [...s.tapesOwned, imported],
          activeTapeId: imported.id,
        }));
        get().pushFeedback(`Berhasil mengimpor "${imported.title}"!`, 'success');
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        return { ok: true, tape: imported };
      },

      giftTapeToCustomer: (tapeId, queueId) => {
        SoundEngine.unlock();
        const state = get();
        const tape = state.tapesOwned.find((t) => t.id === tapeId);
        const qc = state.queue.find((q) => q.queueId === queueId);
        if (!tape || !qc) return null;

        const alreadySameCustDay = state.tapeGiftHistory.some(
          (g) =>
            g.recipientId === qc.customerId &&
            (g.dayGiven === state.day || g.tapeId === tapeId)
        );
        if (alreadySameCustDay) {
          get().pushFeedback('Pelanggan ini sudah menerima hadiah kaset.', 'info');
          return null;
        }

        const tasteProfile = getTapeTasteProfile(qc.customerId);
        const evalRes = evaluateTapeTasteMatch(tape.params, tasteProfile);
        const dialogMap: Record<string, string> = {
          char_sari: 'tape_gift_sari',
          char_hendra: 'tape_gift_hendra',
          char_mira: 'tape_gift_mira',
          char_raka: 'tape_gift_raka',
          char_k: 'tape_gift_k',
        };
        const dNode = dialogMap[qc.customerId]
          ? STORY_DIALOGUES[dialogMap[qc.customerId]]
          : undefined;

        const reactionLine =
          evalRes.score >= 78
            ? `Cocok sekali dengan seleranya! (Skor ${evalRes.score}% · +${evalRes.affinityGain}♡)`
            : `Diterima dengan senyum hangat (Skor ${evalRes.score}% · +${evalRes.affinityGain}♡)`;

        SoundEngine.playSuccessTing();
        set((s) => {
          const prevCust = s.customers[qc.customerId];
          const nextCustomers = prevCust
            ? {
                ...s.customers,
                [qc.customerId]: {
                  ...prevCust,
                  affinity: clamp(
                    prevCust.affinity + evalRes.affinityGain,
                    STORY_BALANCE.minAffinity,
                    STORY_BALANCE.maxAffinity
                  ),
                },
              }
            : s.customers;

          let nextTapes = s.tapesOwned;
          let nextWarmth = s.neighborhoodWarmth;
          let nextFlags = s.storyFlags;

          if (qc.customerId === 'char_mira') {
            nextTapes = s.tapesOwned.map((t) =>
              t.id === tape.id
                ? {
                    ...t,
                    params: { ...t.params, hasMiraGuitarLayer: true },
                    shareCode: encodeMixtapeCode({
                      ...t.params,
                      hasMiraGuitarLayer: true,
                    }),
                  }
                : t
            );
          } else if (qc.customerId === 'char_hendra') {
            nextFlags = {
              ...s.storyFlags,
              [STORY_FLAGS.HENDRA_CUSTOM_TAPE_RADIO]: true,
            };
          } else if (qc.customerId === 'char_sari') {
            nextWarmth = applySpotWarmth(s.neighborhoodWarmth, 'kedai_sari', 1);
          } else if (qc.customerId === 'char_raka') {
            nextWarmth = applySpotWarmth(s.neighborhoodWarmth, 'menara_raka', 1);
          }

          const knownPrev = s.tapeTasteKnown[qc.customerId] ?? [];
          const knownMerged = Array.from(
            new Set([
              ...knownPrev,
              ...evalRes.matchedTraits,
              ...(evalRes.score >= 65 ? [tasteProfile.hintText] : []),
            ])
          );

          return {
            customers: nextCustomers,
            tapesOwned: nextTapes,
            neighborhoodWarmth: nextWarmth,
            storyFlags: nextFlags,
            tapeTasteKnown: {
              ...s.tapeTasteKnown,
              [qc.customerId]: knownMerged,
            },
            tapeGiftHistory: [
              ...s.tapeGiftHistory,
              {
                id: `tg_${s.day}_${Date.now()}`,
                tapeId: tape.id,
                tapeTitle: tape.title,
                recipientId: qc.customerId,
                recipientName: qc.customerName,
                dayGiven: s.day,
                matchScore: evalRes.score,
                affinityGain: evalRes.affinityGain,
              },
            ],
            featureTelemetry: {
              ...s.featureTelemetry,
              tapeGiftsGiven: s.featureTelemetry.tapeGiftsGiven + 1,
            },
            mailbox: scheduleMatchingLetterForTrigger(
              s.mailbox,
              LETTERS_CATALOG,
              s,
              'tape_gifted',
              qc.customerId
            ),
          };
        });
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        return {
          score: evalRes.score,
          affinityGain: evalRes.affinityGain,
          reactionLine,
          dialogueLines: dNode?.lines ?? [
            `Terima kasih kaset "${tape.title}"-nya! Akan langsung kupasang malam ini.`,
          ],
        };
      },

      openMailLetter: (itemId) => {
        const state = get();
        const item = state.mailbox.items.find((it) => it.id === itemId);
        if (!item) return;
        const wasOpened = item.opened;
        const def = LETTERS_BY_ID[item.letterId];
        set((s) => ({
          mailbox: openMailboxLetter(s.mailbox, itemId),
          lettersAlbum: s.lettersAlbum.includes(item.letterId)
            ? s.lettersAlbum
            : [...s.lettersAlbum, item.letterId],
          postcardsCollected:
            def && !s.postcardsCollected.includes(def.postcardTemplateId)
              ? [...s.postcardsCollected, def.postcardTemplateId]
              : s.postcardsCollected,
          featureTelemetry: wasOpened
            ? s.featureTelemetry
            : {
                ...s.featureTelemetry,
                lettersOpened: s.featureTelemetry.lettersOpened + 1,
              },
        }));
        if (
          item.letterId === 'mail_heirloom_kamera_discovery' &&
          !state.heirlooms['heirloom_kamera_lipat']
        ) {
          get().unlockHeirloom('heirloom_kamera_lipat');
        } else if (
          state.day >= 8 &&
          !state.heirlooms['heirloom_kamera_lipat'] &&
          def?.triggerTag === 'repair_good'
        ) {
          get().unlockHeirloom('heirloom_kamera_lipat');
        }
        saveStateToLocalStorage(extractGameState(get()));
      },

      claimMailAttachment: (itemId) => {
        SoundEngine.unlock();
        const state = get();
        const item = state.mailbox.items.find((it) => it.id === itemId);
        if (!item || item.attachmentClaimed) return false;
        const def = LETTERS_BY_ID[item.letterId];
        if (!def?.attachment) return false;
        const att = def.attachment;

        SoundEngine.playSuccessTing();
        set((s) => {
          const nextInv = { ...s.inventory };
          let nextMoney = s.money;
          let nextCoffeeBuff = s.coffeeBuffDaysRemaining;
          let nextMemories = s.memoriesUnlocked;
          let nextBlueprints = s.blueprintsUnlocked;
          let nextPostcards = s.postcardsCollected;
          let nextTapes = s.tapesOwned;
          let nextActiveTapeId = s.activeTapeId;

          if (att.kind === 'COMPONENT' && att.componentKey) {
            nextInv[att.componentKey] += att.amount ?? 1;
          } else if (att.kind === 'MONEY') {
            nextMoney += att.amount ?? MAILBOX_BALANCE.smallCashGiftMin;
          } else if (att.kind === 'BUFF') {
            nextCoffeeBuff = Math.max(nextCoffeeBuff, att.amount ?? 1);
          } else if (att.kind === 'MEMORY' && att.id) {
            if (!nextMemories.includes(att.id)) {
              nextMemories = [...nextMemories, att.id];
            }
          } else if (att.kind === 'BLUEPRINT' && att.id) {
            if (!nextBlueprints.includes(att.id)) {
              nextBlueprints = [...nextBlueprints, att.id];
            }
          } else if (att.kind === 'STICKER' && att.id) {
            if (!nextPostcards.includes(att.id)) {
              nextPostcards = [...nextPostcards, att.id];
            }
          } else if (att.kind === 'NPC_TAPE' && att.shareCode) {
            const decoded = decodeMixtapeCode(att.shareCode);
            if (decoded.ok) {
              const existing = s.tapesOwned.find((t) => t.shareCode === att.shareCode);
              if (existing) {
                nextActiveTapeId = existing.id;
              } else if (s.tapesOwned.length < MIXTAPE_BALANCE.maxCustomTapes) {
                const npcTape: CustomMixtape = {
                  id: `tape_npc_${def.id}`,
                  title: (att.tapeTitle ?? def.subject).slice(
                    0,
                    MIXTAPE_BALANCE.maxTitleLength
                  ),
                  shareCode: att.shareCode,
                  createdDay: s.day,
                  authorName: def.senderName,
                  isNpcTape: true,
                  labelColor: '#4EF0D0',
                  stickerId: 'CASSETTE_HEART',
                  params: decoded.params,
                };
                nextTapes = [...s.tapesOwned, npcTape];
                nextActiveTapeId = npcTape.id;
              }
            }
          }

          return {
            inventory: nextInv,
            money: nextMoney,
            coffeeBuffDaysRemaining: nextCoffeeBuff,
            memoriesUnlocked: nextMemories,
            blueprintsUnlocked: nextBlueprints,
            postcardsCollected: nextPostcards,
            tapesOwned: nextTapes,
            activeTapeId: nextActiveTapeId,
            mailbox: {
              ...s.mailbox,
              items: s.mailbox.items.map((it) =>
                it.id === itemId ? { ...it, attachmentClaimed: true, opened: true } : it
              ),
              unreadIds: s.mailbox.unreadIds.filter((id) => id !== itemId),
            },
          };
        });
        get().pushFeedback(`Lampiran diterima: ${att.label}`, 'success');
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      replyToMailLetter: (itemId, replyId) => {
        SoundEngine.unlock();
        const state = get();
        const item = state.mailbox.items.find((it) => it.id === itemId);
        if (!item || item.selectedReplyId) return false;
        const def = LETTERS_BY_ID[item.letterId];
        const chosen = def?.replyOptions?.find((r) => r.id === replyId);
        if (!chosen || !def) return false;

        SoundEngine.playSwitchClick();
        set((s) => {
          const prevCust = s.customers[def.senderId];
          const nextCustomers = prevCust
            ? {
                ...s.customers,
                [def.senderId]: {
                  ...prevCust,
                  affinity: clamp(
                    prevCust.affinity + chosen.affinityDelta,
                    STORY_BALANCE.minAffinity,
                    STORY_BALANCE.maxAffinity
                  ),
                },
              }
            : s.customers;
          const nextFlags = chosen.flagToSet
            ? { ...s.storyFlags, [chosen.flagToSet]: true }
            : s.storyFlags;

          return {
            customers: nextCustomers,
            storyFlags: nextFlags,
            mailbox: {
              ...s.mailbox,
              items: s.mailbox.items.map((it) =>
                it.id === itemId
                  ? {
                      ...it,
                      selectedReplyId: chosen.id,
                      replyFollowUpText: chosen.responseLine,
                      opened: true,
                    }
                  : it
              ),
              unreadIds: s.mailbox.unreadIds.filter((id) => id !== itemId),
            },
            featureTelemetry: {
              ...s.featureTelemetry,
              lettersReplied: s.featureTelemetry.lettersReplied + 1,
            },
          };
        });
        get().pushFeedback(`Balasan dikirim kepada ${def.senderName}.`, 'success');
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      markAllMailReadLater: () => {
        SoundEngine.playSwitchClick();
        set((s) => ({
          mailbox: markAllLettersReadCalmly(s.mailbox),
        }));
        saveStateToLocalStorage(extractGameState(get()));
      },

      unlockHeirloom: (heirloomId) => {
        const s = get();
        const res = unlockHeirloomToVault(s, heirloomId);
        if (!res.changed) return false;
        const spec = getHeirloomById(heirloomId);
        SoundEngine.playMemoryUnlock();
        set({
          heirlooms: res.heirlooms,
          heirloomVaultIds: res.heirloomVaultIds,
        });
        if (spec) {
          get().pushFeedback(`Pusaka masuk Gudang: ${spec.name}!`, 'success');
        }
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      activateHeirloom: (heirloomId) => {
        const s = get();
        const res = activateHeirloomFromVault(s, heirloomId);
        if (!res.ok) {
          if (res.reason) get().pushFeedback(res.reason, 'warn');
          return false;
        }
        SoundEngine.playSwitchClick();
        set({
          heirlooms: res.heirlooms,
          heirloomVaultIds: res.heirloomVaultIds,
          activeHeirloomIds: res.activeHeirloomIds,
        });
        const spec = getHeirloomById(heirloomId);
        if (spec) {
          get().pushFeedback(`Mulai restorasi ${spec.name} di Etalase!`, 'info');
        }
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      startHeirloomStageCost: (heirloomId, mode, stageIndexOverride) => {
        const s = get();
        const check = canStartHeirloomStage(s, heirloomId, mode, stageIndexOverride);
        if (!check.ok) {
          if (check.reason) get().pushFeedback(check.reason, 'warn');
          return false;
        }
        const spec = getHeirloomById(heirloomId);
        const prog = s.heirlooms[heirloomId];
        if (!spec || !prog) return false;
        if (mode === 'RETRY_FREE') {
          SoundEngine.playSwitchClick();
          return true;
        }

        const stage = spec.stages[prog.currentStageIndex];
        if (!stage) return false;

        const nextInv = { ...s.inventory };
        for (const [k, qty] of Object.entries(stage.materials)) {
          const key = k as ComponentKey;
          nextInv[key] = Math.max(0, (nextInv[key] ?? 0) - (qty ?? 0));
        }
        const nextRare = Math.max(0, s.rareParts - (stage.rareParts ?? 0));

        SoundEngine.playSwitchClick();
        set((prev) => ({
          inventory: nextInv,
          rareParts: nextRare,
          heirloomStageDoneMorningDay:
            mode === 'MORNING' ? prev.day : prev.heirloomStageDoneMorningDay,
          clockMinutes:
            mode === 'NIGHT'
              ? Math.min(TIME_BALANCE.nightDurationMinutes, prev.clockMinutes + stage.minutesNight)
              : prev.clockMinutes,
        }));
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      completeHeirloomStage: (heirloomId, stageIndex, accuracy, isFreeRetry) => {
        const s = get();
        const prog = s.heirlooms[heirloomId];
        const spec = getHeirloomById(heirloomId);
        if (!prog || !spec) {
          return { justCompleted: false, unlockedFragmentTitles: [] };
        }
        const effHeirloomStats = buildEffectiveStatsForState(s);
        const adjustedAccuracy = clamp(
          Math.round(accuracy + effHeirloomStats.heirloomStageBonus),
          0,
          100
        );
        const outcome = recordHeirloomStageOutcome(
          prog,
          stageIndex,
          adjustedAccuracy,
          s.day,
          isFreeRetry
        );
        const xpAwarded = isFreeRetry ? 0 : 12;
        const levelRes = applyXpAward(s.level, s.xp, s.skillPoints, xpAwarded);

        set((prev) => ({
          heirlooms: {
            ...prev.heirlooms,
            [heirloomId]: outcome.nextProgress,
          },
          activeHeirloomIds: outcome.justCompleted
            ? prev.activeHeirloomIds.filter((id) => id !== heirloomId)
            : prev.activeHeirloomIds,
          etalaseHeirloomIds:
            outcome.justCompleted && !prev.etalaseHeirloomIds.includes(heirloomId)
              ? [...prev.etalaseHeirloomIds, heirloomId]
              : prev.etalaseHeirloomIds,
          xp: levelRes.nextXp,
          level: levelRes.nextLevel,
          skillPoints: levelRes.nextSkillPoints,
          featureTelemetry: {
            ...prev.featureTelemetry,
            heirloomStagesDone: prev.featureTelemetry.heirloomStagesDone + (isFreeRetry ? 0 : 1),
            heirloomsCompleted:
              prev.featureTelemetry.heirloomsCompleted + (outcome.justCompleted ? 1 : 0),
          },
        }));

        if (outcome.newlyUnlockedFragmentTitles.length > 0) {
          get().pushFeedback(
            `Fragmen Asal-Usul terbuka: "${outcome.newlyUnlockedFragmentTitles[0]}"`,
            'info'
          );
        }
        if (outcome.justCompleted) {
          SoundEngine.playSuccessTing();
          get().pushFeedback(
            `${spec.name} selesai direstorasi! Buka tirai di Etalase!`,
            'success'
          );
        }
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        return {
          justCompleted: outcome.justCompleted,
          unlockedFragmentTitles: outcome.newlyUnlockedFragmentTitles,
        };
      },

      liftHeirloomCurtain: (heirloomId) => {
        const s = get();
        const prog = s.heirlooms[heirloomId];
        const spec = getHeirloomById(heirloomId);
        if (!prog || !spec || prog.status !== 'COMPLETED' || prog.curtainLifted) return;
        SoundEngine.playMemoryUnlock();

        set((prev) => {
          const nextWarmth = { ...prev.neighborhoodWarmth };
          if (spec.completionReward.gangSpot) {
            const spot = spec.completionReward.gangSpot;
            nextWarmth[spot] = Math.min(5, (nextWarmth[spot] ?? 0) + 1);
          }
          const nextDecor =
            spec.completionReward.decorId &&
            !prev.ownedDecor.includes(spec.completionReward.decorId)
              ? [...prev.ownedDecor, spec.completionReward.decorId]
              : prev.ownedDecor;
          const nextTracks =
            spec.completionReward.trackId &&
            !prev.unlockedTracks.includes(spec.completionReward.trackId)
              ? [...prev.unlockedTracks, spec.completionReward.trackId]
              : prev.unlockedTracks;
          const skinMeta = spec.completionReward.skinId
            ? TOOL_SKIN_CATALOG.find((sk) => sk.id === spec.completionReward.skinId)
            : undefined;
          const nextToolSkins = skinMeta
            ? { ...prev.toolSkins, [skinMeta.tool]: skinMeta.id }
            : prev.toolSkins;
          const nextEtalase = prev.etalaseHeirloomIds.includes(heirloomId)
            ? prev.etalaseHeirloomIds
            : [...prev.etalaseHeirloomIds, heirloomId];
          const doneMailMap: Record<string, string> = {
            heirloom_radio_sultan_1962: 'mail_heirloom_done_radio_sultan',
            heirloom_mesin_jahit_antik: 'mail_heirloom_done_mesin_jahit',
            heirloom_proyektor_8mm: 'mail_heirloom_done_proyektor',
            heirloom_gramofon_kayu: 'mail_heirloom_done_gramofon',
            heirloom_kamera_lipat: 'mail_heirloom_done_kamera',
            heirloom_jam_berlonceng: 'mail_heirloom_done_jam',
          };
          const thankLetterId = doneMailMap[heirloomId];
          const alreadyScheduledOrDelivered =
            !thankLetterId ||
            prev.mailbox.deliveredLetterIds.includes(thankLetterId) ||
            prev.mailbox.scheduledDeliveries.some((d) => d.letterId === thankLetterId);
          const nextMailbox =
            alreadyScheduledOrDelivered || !thankLetterId
              ? prev.mailbox
              : {
                  ...prev.mailbox,
                  scheduledDeliveries: [
                    ...prev.mailbox.scheduledDeliveries,
                    {
                      letterId: thankLetterId,
                      deliverOnDay: prev.day + 1,
                      contextLabel: spec.name,
                    },
                  ],
                };

          return {
            heirlooms: {
              ...prev.heirlooms,
              [heirloomId]: {
                ...prog,
                curtainLifted: true,
              },
            },
            etalaseHeirloomIds: nextEtalase,
            neighborhoodWarmth: nextWarmth,
            ownedDecor: nextDecor,
            unlockedTracks: nextTracks,
            toolSkins: nextToolSkins,
            mailbox: nextMailbox,
          };
        });
        get().pushFeedback(
          `Tirai ${spec.name} dibuka (${prog.grade ?? 'BAGUS'} · Kemilau ${prog.lusterScore}%)!`,
          'success'
        );
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
      },

      setTelemetryOptIn: (enabled) => {
        SoundEngine.unlock();
        SoundEngine.playSwitchClick();
        set({ telemetryOptIn: enabled });
        saveStateToLocalStorage(extractGameState(get()));
      },

      clearTelemetryLogs: () => {
        SoundEngine.unlock();
        SoundEngine.playSwitchClick();
        set({ telemetryLogs: [] });
        saveStateToLocalStorage(extractGameState(get()));
      },

      exportTelemetryLogsJson: () => {
        const s = get();
        return serializeTelemetryLogs(
          s.telemetryLogs,
          s.featureTelemetry,
          {
            workshopStyle: s.workshopStyle,
            ambienceScore: s.ambienceScore,
            ladderPoints: s.ladderPoints,
            targetsCompleted: s.completedTargetsTotal,
            maxRankFiveModules: Object.values(s.masteryXp ?? {}).filter((v) => (v ?? 0) >= 560)
              .length,
            gameSpeed: s.settings.gameSpeed ?? 1,
            weeklyShiftsCount: s.weeklyHistory.length,
            easterEggsCount: s.easterEggsFound.length,
          },
          s.moduleTelemetry,
          {
            casesSolvedCount: s.casesSolved.length,
            detectiveRank: s.detectiveRank,
            rivalMatchesPlayed: s.rivalState.matchesPlayed,
            rivalMatchesWon: s.rivalState.matchesWon,
            rivalSeasonTitle: s.rivalState.seasonTitle,
            exhibitionsHeld: s.exhibitionState.exhibitionsHeld,
            photosTaken: s.photoAlbum.length,
            skyEventsSeenCount: s.skyEventsSeen.length,
            brewsCompleted: s.brewState.brewsCompletedTotal,
            bautPersonality: s.bautEvolution.personality,
          },
          {
            dayActivitiesDone: s.featureTelemetry.daySlotsTotalUsed ?? 0,
            dayVisitedCount: s.dayPhase.visitedLocationIds.length,
            furniturePlacedCount: s.layout.placements.length,
            activeSynergiesCount: s.layout.activeSynergyIdsSeen.length,
            examsPassedCount: Object.values(s.examState.records).filter(
              (r) => r && r.passedDay !== null
            ).length,
            highestExamTitle: s.examState.highestTitle,
            nightGuestsServedCount: s.nightGuestState.guestsServedTotal,
            arsipSeberangCount: s.nightGuestState.arsipSeberangUnlocked.length,
          },
          {
            researchNodesUnlockedCount: s.researchState.unlockedNodeIds.length,
            eurekaCount: s.researchState.eurekaUnlockedIds.length,
            schemasCount: s.researchState.unlockedSchemaIds.length,
            experimentsCompletedCount: s.researchState.experimentsCompleted.length,
            festivalsHeldCount: s.festivalState.festivalsHeldCount,
            tuguLandmarkStage: s.festivalState.landmarkStage,
            nightClassSessionsTotal: s.classState.sessionsHeldTotal,
            skilledCitizensCount: s.classState.skilledCitizensCount,
            dimasAssistantRank: s.classState.dimasAssistantRank,
          }
        );
      },

      triggerEasterEggAction: (eggId) => {
        const curr = get();
        const awarded = tryTriggerActionEasterEgg(curr.easterEggsFound, eggId);
        if (awarded.newlyFoundIds.length === 0) return false;
        SoundEngine.unlock();
        SoundEngine.playMemoryUnlock();
        set((s) => ({
          easterEggsFound: awarded.nextFoundIds,
          ladderPoints: s.ladderPoints + awarded.ladderBonusAdded,
          featureTelemetry: {
            ...s.featureTelemetry,
            easterEggsDiscovered:
              (s.featureTelemetry.easterEggsDiscovered ?? 0) + awarded.newlyFoundIds.length,
          },
        }));
        if (awarded.notificationText) {
          get().pushFeedback(awarded.notificationText, 'success');
        }
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      checkPassiveEasterEggs: (extra) => {
        const curr = get();
        const evaluated = evaluatePassiveEasterEggs(extractGameState(curr), extra);
        if (evaluated.newlyFoundIds.length === 0) return;
        SoundEngine.playMemoryUnlock();
        set((s) => ({
          easterEggsFound: evaluated.nextFoundIds,
          ladderPoints: s.ladderPoints + evaluated.ladderBonusAdded,
          featureTelemetry: {
            ...s.featureTelemetry,
            easterEggsDiscovered:
              (s.featureTelemetry.easterEggsDiscovered ?? 0) + evaluated.newlyFoundIds.length,
          },
        }));
        if (evaluated.notificationText) {
          get().pushFeedback(evaluated.notificationText, 'success');
        }
      },

      refreshAchievements: () => {
        const preCurr = get();
        const eggPreEval = evaluatePassiveEasterEggs(extractGameState(preCurr));
        if (eggPreEval.newlyFoundIds.length > 0) {
          set((s) => ({
            easterEggsFound: eggPreEval.nextFoundIds,
            ladderPoints: s.ladderPoints + eggPreEval.ladderBonusAdded,
            featureTelemetry: {
              ...s.featureTelemetry,
              easterEggsDiscovered:
                (s.featureTelemetry.easterEggsDiscovered ?? 0) + eggPreEval.newlyFoundIds.length,
            },
          }));
          if (eggPreEval.notificationText) {
            get().pushFeedback(eggPreEval.notificationText, 'success');
          }
        }
        const curr = get();
        const snapshot = extractGameState(curr);
        const syncedTargets = syncTargetsCompletion(curr.activeTargets, snapshot);
        const newlyCompleted = syncedTargets.filter(
          (t, idx) => t.completed && !curr.activeTargets[idx]?.completed
        );
        const res = evaluateAchievements(snapshot);
        if (newlyCompleted.length > 0 || res.newlyUnlocked.length > 0) {
          set({
            activeTargets: syncedTargets,
            achievements: res.nextUnlockedIds,
            activeAchievementToast:
              res.newlyUnlocked[0] ?? curr.activeAchievementToast,
          });
          if (newlyCompleted.length > 0 && res.newlyUnlocked.length === 0) {
            get().pushFeedback(
              `Target "${newlyCompleted[0].label}" tercapai! Klaim hadiah di Buku Teknisi (B).`,
              'success'
            );
          }
        }
      },

      addPlayTimeSeconds: (deltaSec) => {
        if (deltaSec <= 0) return;
        set((s) => ({
          stats: {
            ...s.stats,
            playTimeSeconds: s.stats.playTimeSeconds + Math.round(deltaSec),
          },
          featureTelemetry: s.activeTapeId
            ? {
                ...s.featureTelemetry,
                tapeMinutesPlayed:
                  Math.round((s.featureTelemetry.tapeMinutesPlayed + deltaSec / 60) * 100) /
                  100,
              }
            : s.featureTelemetry,
        }));
      },

      dismissAchievementToast: () => set({ activeAchievementToast: null }),

      startScenarioRun: (scenarioId) => {
        const spec = getScenarioById(scenarioId);
        if (!spec) return false;
        SoundEngine.unlock();
        SoundEngine.playSuccessTing();
        const prev = get();

        if (
          typeof localStorage !== 'undefined' &&
          !prev.activeScenarioRunId &&
          !prev.dailyShiftState?.active &&
          (prev.phase !== 'TITLE' || prev.day > 1 || prev.dailyStats.repairsCompleted > 0)
        ) {
          try {
            localStorage.setItem(
              SCENARIO_BACKUP_KEY,
              serializeSave(extractGameState(prev))
            );
          } catch {
            // Abaikan error quota opsional
          }
        }

        const sandbox = buildScenarioSandboxState(spec, {
          settings: prev.settings,
          keyBindings: prev.keyBindings,
          scenarioRecords: prev.scenarioRecords,
          unlockedScenarioChapters: prev.unlockedScenarioChapters,
          achievements: prev.achievements,
          personalRecords: prev.personalRecords,
          ghostIndex: prev.ghostIndex,
          ghostSettings: prev.ghostSettings,
        });

        scenarioLiveAcc = {
          ordersCompleted: 0,
          qualitySum: 0,
          botchedCount: 0,
          flawlessCount: 0,
          usedAssist: false,
          revenue: 0,
          startedAtMs: Date.now(),
          realElapsedSeconds: 0,
          lastBlackoutTriggerAtSec: 0,
        };

        set({
          ...sandbox,
          selectedTool: 'SCREWDRIVER',
          activeQueueCustomerId: null,
          activeInterview: null,
          lastPayoutPreview: null,
          rentSettledForDay: null,
          feedback: null,
          lastScenarioOutcome: null,
      closingRitualActive: false,
        });
        get().pushFeedback(`Malam Lain dimulai: ${spec.title}`, 'info');
        return true;
      },

      retryActiveScenarioRun: (scenarioId) => {
        return get().startScenarioRun(scenarioId);
      },

      finishScenarioRun: () => {
        const curr = get();
        const scId = curr.activeScenarioRunId;
        if (!scId) return null;
        const spec = getScenarioById(scId);
        if (!spec) {
          get().abortScenarioRun();
          return null;
        }

        const ordersCompleted = scenarioLiveAcc.ordersCompleted;
        const avgQuality =
          ordersCompleted > 0
            ? Math.round(scenarioLiveAcc.qualitySum / ordersCompleted)
            : 0;
        const result = evaluateScenarioStars(spec, {
          ordersCompleted,
          avgQuality,
          revenue: scenarioLiveAcc.revenue,
          botchedCount: scenarioLiveAcc.botchedCount,
          usedAssist: scenarioLiveAcc.usedAssist,
          flawlessCount: scenarioLiveAcc.flawlessCount,
        });
        const durationMs = Math.max(1000, Date.now() - (scenarioLiveAcc.startedAtMs || Date.now()));

        const prevRec = curr.scenarioRecords[scId];
        const nextRecord: import('../types/game').ScenarioRecordEntry = {
          scenarioId: scId,
          stars: Math.max(prevRec?.stars ?? 0, result.stars),
          bestScore: Math.max(prevRec?.bestScore ?? 0, result.score),
          bestDurationMs:
            prevRec && prevRec.bestDurationMs > 0
              ? Math.min(prevRec.bestDurationMs, durationMs)
              : durationMs,
          attempts: (prevRec?.attempts ?? 0) + 1,
        };

        const nextRecords = {
          ...curr.scenarioRecords,
          [scId]: nextRecord,
        };
        const prevChapters = curr.unlockedScenarioChapters;
        const nextChapters = computeUpdatedUnlockedChapters(
          SCENARIOS_CATALOG,
          nextRecords,
          prevChapters
        );
        const newlyUnlockedChapter =
          nextChapters.find((c) => !prevChapters.includes(c)) ?? null;

        let restored: GameState | null = null;
        if (typeof localStorage !== 'undefined') {
          try {
            const raw =
              localStorage.getItem(SCENARIO_BACKUP_KEY) ??
              localStorage.getItem(LEGACY_SCENARIO_BACKUP_KEY);
            if (raw) {
              const parsed = parseAndValidateSave(raw);
              if (parsed.ok && parsed.save) {
                restored = parsed.save.state;
              }
              localStorage.removeItem(SCENARIO_BACKUP_KEY);
            }
          } catch {
            // Abaikan bila backup tidak terbaca
          }
        }

        const baseTarget = restored ?? createInitialGameState(curr.seed);
        const chMeta = SCENARIO_CHAPTER_META[spec.chapter];
        const nextBlueprints =
          result.stars >= 1 && !baseTarget.blueprintsUnlocked.includes(chMeta.rewardBlueprintId)
            ? [...baseTarget.blueprintsUnlocked, chMeta.rewardBlueprintId]
            : baseTarget.blueprintsUnlocked;
        const nextCosmetics =
          result.stars >= 1 &&
          spec.rewardStickerId &&
          !baseTarget.cosmeticsUnlocked.includes(spec.rewardStickerId)
            ? [...baseTarget.cosmeticsUnlocked, spec.rewardStickerId]
            : baseTarget.cosmeticsUnlocked;
        const mergedToolSkins = { ...baseTarget.toolSkins };
        if (result.stars >= 1 && spec.rewardSkinId) {
          const skMeta = TOOL_SKIN_CATALOG.find((sk) => sk.id === spec.rewardSkinId);
          if (skMeta) mergedToolSkins[skMeta.tool] = skMeta.id;
        }

        const merged: GameState = {
          ...baseTarget,
          activeScenarioRunId: null,
          scenarioRecords: nextRecords,
          unlockedScenarioChapters: nextChapters,
          blueprintsUnlocked: nextBlueprints,
          cosmeticsUnlocked: nextCosmetics,
          toolSkins: mergedToolSkins,
          personalRecords: curr.personalRecords,
          ghostIndex: curr.ghostIndex,
          dailyHistory: curr.dailyHistory,
          weeklyHistory: curr.weeklyHistory,
          easterEggsFound: Array.from(
            new Set([...baseTarget.easterEggsFound, ...curr.easterEggsFound])
          ),
          ladderPoints: Math.max(baseTarget.ladderPoints, curr.ladderPoints),
          achievements: Array.from(new Set([...baseTarget.achievements, ...curr.achievements])),
          featureTelemetry: {
            ...baseTarget.featureTelemetry,
            scenariosPlayed: baseTarget.featureTelemetry.scenariosPlayed + 1,
          },
        };

        set({
          ...merged,
          selectedTool: 'SCREWDRIVER',
          activeQueueCustomerId: null,
          lastPayoutPreview: null,
          lastScenarioOutcome: {
            scenarioId: scId,
            result,
            durationMs,
            newlyUnlockedChapter,
          },
        });
        saveStateToLocalStorage(merged);
        get().refreshAchievements();
        return result;
      },

      abortScenarioRun: () => {
        const curr = get();
        if (!curr.activeScenarioRunId) return;
        let restored: GameState | null = null;
        if (typeof localStorage !== 'undefined') {
          try {
            const raw =
              localStorage.getItem(SCENARIO_BACKUP_KEY) ??
              localStorage.getItem(LEGACY_SCENARIO_BACKUP_KEY);
            if (raw) {
              const parsed = parseAndValidateSave(raw);
              if (parsed.ok && parsed.save) {
                restored = parsed.save.state;
              }
              localStorage.removeItem(SCENARIO_BACKUP_KEY);
            }
          } catch {
            // Abaikan
          }
        }
        const baseRestore = restored ?? createInitialGameState(curr.seed);
        const merged: GameState = {
          ...baseRestore,
          activeScenarioRunId: null,
          scenarioRecords: curr.scenarioRecords,
          unlockedScenarioChapters: curr.unlockedScenarioChapters,
          dailyHistory: curr.dailyHistory,
          weeklyHistory: curr.weeklyHistory,
          easterEggsFound: Array.from(
            new Set([...baseRestore.easterEggsFound, ...curr.easterEggsFound])
          ),
          ladderPoints: Math.max(baseRestore.ladderPoints, curr.ladderPoints),
        };
        set({
          ...merged,
          selectedTool: 'SCREWDRIVER',
          activeQueueCustomerId: null,
          lastPayoutPreview: null,
          lastScenarioOutcome: null,
      closingRitualActive: false,
        });
        saveStateToLocalStorage(merged);
      },

      dismissScenarioOutcome: () => set({ lastScenarioOutcome: null }),

      recordPersonalAndGhostRun: ({ moduleType, variant, seed, result, ghostRunData }) => {
        const s = get();
        const recKey = `${moduleType}:${variant || 'CLASSIC'}`;
        const prev = s.personalRecords[recKey];
        const nextAcc = Math.round(clamp(result.accuracy, 0, 100));
        const dur = Math.max(200, Math.round(result.durationMs));
        const isFirst = !prev;
        const beatPrevRecord =
          Boolean(prev) &&
          (nextAcc > prev.bestAccuracy ||
            (nextAcc === prev.bestAccuracy && dur < prev.bestDurationMs));

        const nextPersonal = {
          bestAccuracy: prev ? Math.max(prev.bestAccuracy, nextAcc) : nextAcc,
          bestDurationMs: prev ? Math.min(prev.bestDurationMs, dur) : dur,
          attempts: (prev?.attempts ?? 0) + 1,
          accuracyHistory: [...(prev?.accuracyHistory ?? []), nextAcc].slice(-10),
        };

        let isNewBest = isFirst || beatPrevRecord;
        let beatGhost = false;
        let nextGhostIndex = s.ghostIndex;

        if (ghostRunData && !result.skipped && nextAcc >= 65) {
          const gKey = buildGhostRecordKey(moduleType, variant || 'CLASSIC', seed);
          const hadPrevGhost = Boolean(s.ghostIndex[gKey]?.hasGhostBlob);
          const saveRes = saveGhostRunToStorage({
            baseKey: gKey,
            runData: ghostRunData,
          });
          if (saveRes.ok) {
            beatGhost = hadPrevGhost && saveRes.isNewBest;
            isNewBest = isNewBest || saveRes.isNewBest;
            nextGhostIndex = {
              ...s.ghostIndex,
              [gKey]: {
                key: gKey,
                moduleType,
                variant: variant || 'CLASSIC',
                seed,
                bestAccuracy: Math.max(s.ghostIndex[gKey]?.bestAccuracy ?? 0, nextAcc),
                bestDurationMs: s.ghostIndex[gKey]
                  ? Math.min(s.ghostIndex[gKey].bestDurationMs, dur)
                  : dur,
                hasGhostBlob: true,
                updatedAt: Date.now(),
              },
            };
          } else if (saveRes.error) {
            get().pushFeedback(saveRes.error, 'warn');
          }
        }

        set((curr) => ({
          personalRecords: {
            ...curr.personalRecords,
            [recKey]: nextPersonal,
          },
          ghostIndex: nextGhostIndex,
          featureTelemetry: {
            ...curr.featureTelemetry,
            ghostRacesWon: curr.featureTelemetry.ghostRacesWon + (beatGhost ? 1 : 0),
          },
        }));
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        return { isNewBest, beatGhost };
      },

      updateGhostSettings: (partial) => {
        SoundEngine.playSwitchClick();
        set((s) => ({
          ghostSettings: {
            ...s.ghostSettings,
            ...partial,
          },
        }));
        saveStateToLocalStorage(extractGameState(get()));
      },

      clearAllGhostData: () => {
        SoundEngine.playSwitchClick();
        clearGhostVault();
        set({ ghostIndex: {} });
        get().pushFeedback('Rekaman hantu rekor dibersihkan.', 'info');
        saveStateToLocalStorage(extractGameState(get()));
      },

      refreshTargetBoardOffers: () => {
        const s = get();
        const snap = extractGameState(s);
        const synced = syncTargetsCompletion(s.activeTargets, snap);
        const validOffers = (s.offeredTargetIds ?? []).filter((id) => Boolean(getTargetTemplateById(id)));
        const nextOffers =
          validOffers.length >= 3
            ? validOffers
            : drawTargetOffers(snap, 6).map((t) => t.id);
        set({ activeTargets: synced, offeredTargetIds: nextOffers });
      },

      acceptTargetOffer: (targetId) => {
        const tpl = getTargetTemplateById(targetId);
        if (!tpl) return false;
        const s = get();
        const openCount = s.activeTargets.filter((t) => !t.claimed).length;
        if (openCount >= 3) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Maksimal 3 target aktif sekaligus. Klaim atau lepas satu dulu.', 'warn');
          return false;
        }
        if (s.activeTargets.some((t) => t.id === targetId && !t.claimed)) {
          return false;
        }
        const item = createActiveTargetItem(tpl, extractGameState(s));
        SoundEngine.playSwitchClick();
        set((curr) => ({
          activeTargets: [...curr.activeTargets.filter((t) => !t.claimed), item],
        }));
        get().pushFeedback(`Target dipilih: ${tpl.label}`, 'info');
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      dismissTarget: (targetId) => {
        SoundEngine.playSwitchClick();
        set((curr) => ({
          activeTargets: curr.activeTargets.filter((t) => t.id !== targetId),
        }));
        get().pushFeedback('Target dilepas dengan tenang (tanpa penalti).', 'info');
        saveStateToLocalStorage(extractGameState(get()));
      },

      claimTargetReward: (targetId) => {
        const s = get();
        const snap = extractGameState(s);
        const synced = syncTargetsCompletion(s.activeTargets, snap);
        const target = synced.find((t) => t.id === targetId);
        if (!target || !target.completed || target.claimed) return false;

        const nextLadderPoints = s.ladderPoints + target.rewardLadderPoints;
        const rankInfo = getCurrentLadderRank(nextLadderPoints);
        const prevRankInfo = getCurrentLadderRank(s.ladderPoints);
        const xpAward = applyXpAward(s.xp, s.level, s.skillPoints, target.rewardXp);
        const unlockedCosm = new Set([
          ...s.cosmeticsUnlocked,
          ...getUnlockedLadderCosmetics(nextLadderPoints),
        ]);
        const nextInv = { ...s.inventory };
        if (target.rewardComponent) {
          nextInv[target.rewardComponent] = (nextInv[target.rewardComponent] ?? 0) + 1;
        }

        const remainingActive = synced.filter((t) => t.id !== targetId && !t.claimed);
        const nextOffers = drawTargetOffers(
          { ...snap, activeTargets: remainingActive, offeredTargetIds: [] },
          6
        ).map((t) => t.id);

        SoundEngine.playSuccessTing();
        set({
          activeTargets: remainingActive,
          offeredTargetIds: nextOffers,
          completedTargetsTotal: s.completedTargetsTotal + 1,
          ladderPoints: nextLadderPoints,
          xp: xpAward.nextXp,
          level: xpAward.nextLevel,
          skillPoints: xpAward.nextSkillPoints,
          inventory: nextInv,
          cosmeticsUnlocked: Array.from(unlockedCosm),
          featureTelemetry: {
            ...s.featureTelemetry,
            targetsCompleted: (s.featureTelemetry.targetsCompleted ?? 0) + 1,
          },
        });

        const msg =
          rankInfo.current.id !== prevRankInfo.current.id
            ? `Target selesai! Gelar naik menjadi ${rankInfo.current.title} (+${target.rewardLadderPoints} Poin Tangga)!`
            : `Hadiah Target "${target.label}" diambil (+${target.rewardXp} XP, +${target.rewardLadderPoints} Poin Tangga).`;
        get().pushFeedback(msg, 'success');
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      triggerEligibleMomenOrCrossScene: () => {
        const s = get();
        const offer = pickEligibleMomenOrCrossScene(extractGameState(s));
        if (!offer) return false;
        SoundEngine.playDoorBell();
        if (offer.kind === 'MOMEN_BERSAMA') {
          set((curr) => ({
            momenBersama: {
              ...(curr.momenBersama ?? { triggeredIds: [], choices: {} }),
              triggeredIds: Array.from(
                new Set([...(curr.momenBersama?.triggeredIds ?? []), offer.sceneId])
              ),
            },
          }));
        } else {
          set((curr) => ({
            crossScenesSeen: Array.from(
              new Set([...(curr.crossScenesSeen ?? []), offer.sceneId])
            ),
          }));
        }
        get().triggerStoryScene(offer.entryNodeId);
        return true;
      },

      markFeaturesSeen: (featureIds) => {
        if (featureIds.length === 0) return;
        const s = get();
        const validNew = featureIds.filter(
          (id) =>
            !s.featureUnlocksSeen.includes(id) &&
            Boolean(FEATURE_UNLOCK_BY_ID[id as keyof typeof FEATURE_UNLOCK_BY_ID])
        );
        if (validNew.length === 0) return;
        set({
          featureUnlocksSeen: [...s.featureUnlocksSeen, ...validNew],
        });
        saveStateToLocalStorage(extractGameState(get()));
      },

      equipTechnique: (moduleType, techniqueId) => {
        const s = get();
        if (techniqueId === null) {
          SoundEngine.playSwitchClick();
          const nextMap = { ...(s.equippedTechniques ?? {}) };
          delete nextMap[moduleType];
          set({ equippedTechniques: nextMap });
          get().pushFeedback('Teknik dilepas kembali ke mode standar.', 'info');
          saveStateToLocalStorage(extractGameState(get()));
          return true;
        }
        const modXp = s.masteryXp?.[moduleType] ?? 0;
        if (!isTechniqueUnlockedForModule(techniqueId, moduleType, modXp, s.heirlooms)) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Peringkat penguasaan modul atau syarat Pusaka belum mencukupi untuk teknik ini.', 'warn');
          return false;
        }
        const tech = resolveTechniqueById(techniqueId);
        SoundEngine.playSwitchClick();
        set((curr) => ({
          equippedTechniques: {
            ...(curr.equippedTechniques ?? {}),
            [moduleType]: techniqueId,
          },
        }));
        get().pushFeedback(`Teknik "${tech?.name ?? techniqueId}" dipasang!`, 'success');
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      setWorkshopStyle: (styleId) => {
        SoundEngine.playSwitchClick();
        const styleDef = getWorkshopStyleById(styleId);
        set((s) => ({
          workshopStyle: styleId,
          workshopStyleRanks:
            styleId && !(styleId in (s.workshopStyleRanks ?? {}))
              ? { ...(s.workshopStyleRanks ?? {}), [styleId]: 1 }
              : s.workshopStyleRanks,
        }));
        get().pushFeedback(
          styleDef
            ? `Gaya Bengkel aktif: ${styleDef.name}`
            : 'Gaya Bengkel dikembalikan ke Standar.',
          'info'
        );
        saveStateToLocalStorage(extractGameState(get()));
      },

      toggleToolMod: (tool, modId) => {
        const s = get();
        const unlocked = computeUnlockedToolMods(s.unlockedToolMods ?? [], s.level);
        const res = toggleToolModInLoadout(s.toolLoadouts ?? {}, tool, modId, unlocked);
        if (!res.changed) {
          SoundEngine.playErrorBuzz();
          if (res.reason) get().pushFeedback(res.reason, 'warn');
          return { changed: false, reason: res.reason };
        }
        SoundEngine.playSwitchClick();
        set({
          toolLoadouts: res.nextLoadouts,
          unlockedToolMods: unlocked,
        });
        saveStateToLocalStorage(extractGameState(get()));
        return { changed: true };
      },

      renameToolLoadout: (tool, name) => {
        SoundEngine.playSwitchClick();
        set((s) => ({
          toolLoadouts: renameToolInLoadout(s.toolLoadouts ?? {}, tool, name),
        }));
        get().checkPassiveEasterEggs({ toolCustomName: name });
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
      },

      completeGasTerusChallenge: (moduleId, succeeded) => {
        const s = get();
        const order = s.activeOrders.find((o) => o.orderId === s.selectedOrderId);
        const mod = order?.modules.find((m) => m.id === moduleId);
        if (!order || !mod) return mod?.accuracyScore ?? 0;
        const outcome = computeGasTerusOutcome(mod.accuracyScore, succeeded);
        const xpAward =
          outcome.bonusXp > 0
            ? applyXpAward(s.xp, s.level, s.skillPoints, outcome.bonusXp)
            : {
                nextXp: s.xp,
                nextLevel: s.level,
                nextSkillPoints: s.skillPoints,
                leveledUpBy: 0,
              };
        if (succeeded) {
          SoundEngine.playSuccessTing();
        } else {
          SoundEngine.playSwitchClick();
        }
        set((curr) => ({
          xp: xpAward.nextXp,
          level: xpAward.nextLevel,
          skillPoints: xpAward.nextSkillPoints,
          featureTelemetry: {
            ...curr.featureTelemetry,
            gasTerusAttempts: (curr.featureTelemetry.gasTerusAttempts ?? 0) + 1,
            gasTerusSuccess:
              (curr.featureTelemetry.gasTerusSuccess ?? 0) + (succeeded ? 1 : 0),
          },
          activeOrders: curr.activeOrders.map((o) =>
            o.orderId === order.orderId
              ? {
                  ...o,
                  modules: o.modules.map((m) =>
                    m.id === moduleId
                      ? {
                          ...m,
                          accuracyScore: outcome.finalAccuracy,
                          resultSummary: m.resultSummary
                            ? { ...m.resultSummary, accuracy: outcome.finalAccuracy }
                            : m.resultSummary,
                        }
                      : m
                  ),
                }
              : o
          ),
        }));
        saveStateToLocalStorage(extractGameState(get()));
        return outcome.finalAccuracy;
      },

      setClosingRitualEnabled: (enabled) => {
        SoundEngine.playSwitchClick();
        set({ closingRitualEnabled: enabled });
        saveStateToLocalStorage(extractGameState(get()));
      },

      finishClosingRitual: (watchedFull) => {
        set((s) => ({
          closingRitualActive: false,
          featureTelemetry: {
            ...s.featureTelemetry,
            closingRitualsWatched:
              s.featureTelemetry.closingRitualsWatched + (watchedFull ? 1 : 0),
          },
        }));
        if (watchedFull) {
          get().refreshAchievements();
        }
        saveStateToLocalStorage(extractGameState(get()));
      },

      dismissMemoryToast: () => set({ activeMemoryToast: null }),

      clearFeedback: () => set({ feedback: null }),

      pushFeedback: (message, tone, shake = false) => {
        const nextId = feedbackSeq++;
        set({ feedback: { id: nextId, message, tone, shake } });
      },

      acceptMysteryCaseOffer: (caseId) => {
        const state = get();
        const spec = MYSTERY_CASES_BY_ID[caseId];
        if (!spec) return false;
        if (state.activeCases.some((c) => c.caseId === caseId)) return false;
        if (state.activeCases.length >= MYSTERY_CASE_BALANCE.maxActiveCases) return false;
        const nextCase = createActiveMysteryCase(spec, state.day);
        SoundEngine.playSwitchClick();
        set((s) => ({
          activeCases: [...s.activeCases, nextCase],
          lastCaseOfferDay: s.day,
        }));
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(`Berkas baru diterima: "${spec.title}".`, 'info');
        return true;
      },

      dismissMysteryCase: (caseId) => {
        const spec = MYSTERY_CASES_BY_ID[caseId];
        SoundEngine.playSwitchClick();
        set((s) => ({
          activeCases: s.activeCases.filter((c) => c.caseId !== caseId),
          activeOrders: s.activeOrders.filter((o) => o.mysteryCaseId !== caseId),
        }));
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(
          `Kasus "${spec?.title ?? caseId}" dikembalikan dengan sopan (nol penalti).`,
          'info'
        );
      },

      runMysteryCaseTool: (caseId, tool, schematicSucceeded) => {
        const state = get();
        const spec = MYSTERY_CASES_BY_ID[caseId];
        const active = state.activeCases.find((c) => c.caseId === caseId);
        if (!spec || !active) {
          return { ok: false, message: 'Kasus aktif tidak ditemukan.' };
        }

        const schKey =
          spec.evidencePool.find((e) => e.tool === 'SCHEMATIC')?.requiresSchematicModule ??
          'PROBE_HUNT';
        const schRank = computeModuleMasteryRank(state.masteryXp[schKey] ?? 0);

        const res = investigateCaseWithTool({
          spec,
          active,
          tool,
          seed: state.seed + state.day * 19,
          perks: state.perks,
          schematicMasteryRank: schRank,
          schematicSucceeded,
        });

        if (res.newEvidence.length === 0) {
          return { ok: false, message: res.feedbackText };
        }

        const audioClue = res.newEvidence.find((e) => e.audioClueId)?.audioClueId;
        if (audioClue) {
          SoundEngine.playCaseAcousticClue(audioClue);
        } else {
          SoundEngine.playSuccessTing();
        }

        const timeCost =
          state.phase === 'NIGHT_SHIFT' && !state.settings.zenMode ? res.minutesSpent : 0;

        set((s) => ({
          clockMinutes: Math.min(TIME_BALANCE.nightDurationMinutes, s.clockMinutes + timeCost),
          activeCases: s.activeCases.map((c) => (c.caseId === caseId ? res.nextCase : c)),
        }));
        saveStateToLocalStorage(extractGameState(get()));
        return {
          ok: true,
          message: res.feedbackText,
          bonusHint: res.bonusPerkHintText,
        };
      },

      matchMysteryCaseAudio: (caseId, audioId) => {
        const state = get();
        const spec = MYSTERY_CASES_BY_ID[caseId];
        const active = state.activeCases.find((c) => c.caseId === caseId);
        if (!spec || !active) {
          return { matched: false, message: 'Kasus tidak ditemukan.' };
        }
        SoundEngine.playCaseAcousticClue(audioId);
        const res = matchCaseAudioClue(active, spec, audioId);
        set((s) => ({
          activeCases: s.activeCases.map((c) => (c.caseId === caseId ? res.nextCase : c)),
        }));
        saveStateToLocalStorage(extractGameState(get()));
        return { matched: res.matched, message: res.feedbackText };
      },

      toggleCaseHypothesisPin: (caseId, hypId) => {
        SoundEngine.playSwitchClick();
        set((s) => ({
          activeCases: s.activeCases.map((c) =>
            c.caseId === caseId ? togglePinHypothesis(c, hypId) : c
          ),
        }));
      },

      toggleCaseHypothesisEliminate: (caseId, hypId) => {
        SoundEngine.playSwitchClick();
        set((s) => ({
          activeCases: s.activeCases.map((c) =>
            c.caseId === caseId ? toggleEliminateHypothesis(c, hypId) : c
          ),
        }));
      },

      submitMysteryCaseGuess: (caseId, hypId) => {
        const state = get();
        const spec = MYSTERY_CASES_BY_ID[caseId];
        const active = state.activeCases.find((c) => c.caseId === caseId);
        if (!spec || !active) {
          return { isCorrect: false, message: 'Kasus tidak ditemukan.' };
        }
        const res = submitCaseDeduction(active, spec, hypId);
        if (res.isCorrect) {
          SoundEngine.playSuccessTing();
        } else {
          SoundEngine.playErrorBuzz();
        }
        set((s) => ({
          activeCases: s.activeCases.map((c) => (c.caseId === caseId ? res.nextCase : c)),
        }));
        saveStateToLocalStorage(extractGameState(get()));
        return { isCorrect: res.isCorrect, message: res.message };
      },

      useMysteryCaseTrialPath: (caseId) => {
        const state = get();
        const active = state.activeCases.find((c) => c.caseId === caseId);
        if (!active) return false;
        SoundEngine.playSwitchClick();
        const nextCase = activateTrialAndErrorFallback(active);
        set((s) => ({
          activeCases: s.activeCases.map((c) => (c.caseId === caseId ? nextCase : c)),
        }));
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      launchMysteryCaseToWorkbench: (caseId) => {
        const state = get();
        const spec = MYSTERY_CASES_BY_ID[caseId];
        const active = state.activeCases.find((c) => c.caseId === caseId);
        if (!spec || !active) return false;

        const existing = state.activeOrders.find((o) => o.mysteryCaseId === caseId);
        if (existing) {
          set({
            selectedOrderId: existing.orderId,
            viewMode: 'WORKBENCH',
            nightSubState: 'WORKBENCH',
          });
          return true;
        }

        const isEfficient = active.status === 'SOLVED_DEDUCTION';
        const baseOrder = createOrderFromDevice({
          orderId: `case_${spec.id}_${state.day}`,
          customerId: spec.customerId,
          customerName: spec.customerName,
          deviceId: spec.deviceId,
          dueDay: state.day,
          varietyContext: {
            seed: state.seed + spec.id.length * 37,
            day: state.day,
            orderNumber: 90,
            endlessMode: state.endlessMode,
            workshopLevel: state.level,
            modulesSeen: state.modulesSeen,
          },
        });
        const targetMod =
          baseOrder.modules.find((m) => m.type === spec.recommendedModule) ??
          baseOrder.modules[0];

        const order: RepairOrder = isEfficient
          ? {
              ...baseOrder,
              orderId: `case_${spec.id}_${state.day}`,
              basePay: Math.round(baseOrder.basePay * 1.15),
              symptomText: `[Jalur Efisien Kasus] ${spec.title}`,
              mysteryCaseId: spec.id,
              mysteryCaseEfficient: true,
              modules: [
                {
                  ...targetMod,
                  id: `case_mod_${spec.recommendedModule.toLowerCase()}`,
                  type: spec.recommendedModule,
                  label: `Perbaikan Inti (${spec.hypotheses.find((h) => h.id === spec.correctHypothesisId)?.shortTag ?? 'Deduksi'})`,
                  requiredPart: spec.recommendedPart,
                  isDiagnosed: true,
                  partQuality: PART_QUALITY_SCORES.original,
                  usedPartKey: spec.recommendedPart,
                },
              ],
            }
          : {
              ...baseOrder,
              orderId: `case_${spec.id}_${state.day}`,
              symptomText: `[Jalur Trial & Error] ${spec.title}`,
              mysteryCaseId: spec.id,
              mysteryCaseEfficient: false,
            };

        SoundEngine.playSwitchClick();
        set((s) => ({
          activeOrders: [...s.activeOrders, order],
          selectedOrderId: order.orderId,
          viewMode: 'WORKBENCH',
          nightSubState: 'WORKBENCH',
        }));
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(
          isEfficient
            ? `Jalur Efisien dibuka! Komponen ${spec.recommendedPart} tersedia gratis di Meja Kerja.`
            : `Perangkat kasus dibuka di Meja Kerja lewat Jalur Trial & Error.`,
          'info'
        );
        return true;
      },

      dismissNightCaseOffer: () => {
        SoundEngine.playSwitchClick();
        set((s) => ({
          lastCaseOfferDay: s.day,
        }));
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback('Penawaran kasus dilewati dengan ramah (nol penalti).', 'info');
      },

      startRivalrySeason: () => {
        const state = get();
        if (state.rivalState.seasonActive) return false;
        SoundEngine.playSwitchClick();
        set((s) => ({
          rivalState: {
            ...s.rivalState,
            introduced: true,
            seasonActive: true,
            seasonMatchesPlayed: 0,
            seasonWins: 0,
          },
        }));
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(
          'Musim Rivalitas 5 lomba melawan Bang Jarot dimulai — selesaikan kapan saja.',
          'info'
        );
        return true;
      },

      recordRivalMatchResult: ({ rounds, style, isSeasonMatch }) => {
        const state = get();
        const evalRes = evaluateRivalMatchOutcome({
          stateBefore: state.rivalState,
          rounds,
          style,
          day: state.day,
          seed: state.seed,
          isSeasonMatch,
        });
        const xpAward = applyXpAward(
          state.xp,
          state.level,
          state.skillPoints,
          evalRes.xpGain
        );
        const unlockedMem =
          evalRes.memoryUnlockedId && MEMORIES_BY_ID[evalRes.memoryUnlockedId]
            ? MEMORIES_BY_ID[evalRes.memoryUnlockedId]
            : null;

        if (evalRes.record.overallWinner === 'PLAYER') {
          SoundEngine.playSuccessTing();
        } else {
          SoundEngine.playSwitchClick();
        }

        set((s) => {
          const nextMemories =
            unlockedMem && !s.memoriesUnlocked.includes(unlockedMem.id)
              ? [...s.memoriesUnlocked, unlockedMem.id]
              : s.memoriesUnlocked;
          const nextCosmetics =
            evalRes.stickerUnlockedId &&
            !s.cosmeticsUnlocked.includes(evalRes.stickerUnlockedId)
              ? [...s.cosmeticsUnlocked, evalRes.stickerUnlockedId]
              : s.cosmeticsUnlocked;
          const didWin = evalRes.record.overallWinner === 'PLAYER';
          const nextWarmth = applySpotWarmth(s.neighborhoodWarmth, 'bengkel_jarot', 1);
          const nextMailbox = scheduleMatchingLetterForTrigger(
            s.mailbox,
            LETTERS_CATALOG,
            s,
            'rival_match',
            'char_jarot'
          );

          return {
            rivalState: evalRes.nextRivalState,
            neighborhoodWarmth: nextWarmth,
            mailbox: nextMailbox,
            xp: xpAward.nextXp,
            level: xpAward.nextLevel,
            skillPoints: xpAward.nextSkillPoints,
            memoriesUnlocked: nextMemories,
            activeMemoryToast:
              unlockedMem && !s.memoriesUnlocked.includes(unlockedMem.id)
                ? unlockedMem
                : s.activeMemoryToast,
            newMemoriesTonight:
              unlockedMem && !s.memoriesUnlocked.includes(unlockedMem.id)
                ? [...s.newMemoriesTonight, unlockedMem]
                : s.newMemoriesTonight,
            cosmeticsUnlocked: nextCosmetics,
            ladderPoints: s.ladderPoints + (didWin ? 12 : 6),
            featureTelemetry: {
              ...s.featureTelemetry,
              rivalMatchesPlayed: (s.featureTelemetry.rivalMatchesPlayed ?? 0) + 1,
              rivalMatchesWon:
                (s.featureTelemetry.rivalMatchesWon ?? 0) + (didWin ? 1 : 0),
            },
          };
        });
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(evalRes.record.rewardLabel, 'success');
        return evalRes.record;
      },

      triggerJarotArcIfPending: () => {
        const s = get();
        const nodeId = pickNextJarotArcNode({
          matchesPlayed: s.rivalState.matchesPlayed,
          matchesWon: s.rivalState.matchesWon,
          seasonCompletedCount: s.rivalState.seasonCompletedCount,
          storyFlags: s.storyFlags,
        });
        if (!nodeId) return false;
        SoundEngine.playDoorBell();
        get().triggerStoryScene(nodeId);
        return true;
      },

      saveCapturedPhoto: (metadata, dataUrl) => {
        const state = get();
        const featuredIds = getFeaturedPhotoIdSet(state.photoAlbum);
        const blobRes = savePhotoBlob({
          photoId: metadata.id,
          dataUrl,
          featuredIds,
        });
        if (!blobRes.ok) {
          SoundEngine.playErrorBuzz();
          const errMsg =
            blobRes.error ??
            'Penyimpanan foto hampir penuh — hapus foto lama terlebih dahulu.';
          get().pushFeedback(errMsg, 'warn');
          return {
            ok: false,
            message: errMsg,
            newlyCompletedRequests: [],
          };
        }

        const evictedSet = new Set(blobRes.evictedIds);
        const reqEval = evaluatePhotoRequests(
          metadata,
          state.exhibitionState.completedPhotoRequests,
          state
        );
        const xpAward = applyXpAward(
          state.xp,
          state.level,
          state.skillPoints,
          4 + reqEval.xpGain
        );

        SoundEngine.playSuccessTing();
        set((s) => ({
          photoAlbum: [
            metadata,
            ...s.photoAlbum.filter((p) => !evictedSet.has(p.id) && p.id !== metadata.id),
          ].slice(0, 60),
          exhibitionState: {
            ...s.exhibitionState,
            completedPhotoRequests: Array.from(
              new Set([
                ...s.exhibitionState.completedPhotoRequests,
                ...reqEval.newlyCompletedIds,
              ])
            ),
          },
          xp: xpAward.nextXp,
          level: xpAward.nextLevel,
          skillPoints: xpAward.nextSkillPoints,
          featureTelemetry: {
            ...s.featureTelemetry,
            photosTaken: (s.featureTelemetry.photosTaken ?? 0) + 1,
          },
        }));
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));

        const reqMsg =
          reqEval.newlyCompletedIds.length > 0
            ? ` Foto tersimpan & ${reqEval.newlyCompletedIds.length} Permintaan Foto terpenuhi (+${4 + reqEval.xpGain} XP)!`
            : ' Foto tersimpan ke Album Bengkel.';
        get().pushFeedback(reqMsg.trim(), 'success');
        return {
          ok: true,
          message: reqMsg.trim(),
          newlyCompletedRequests: reqEval.newlyCompletedIds,
        };
      },

      deleteSavedPhoto: (photoId) => {
        SoundEngine.playSwitchClick();
        set((s) => ({
          photoAlbum: s.photoAlbum.filter((p) => p.id !== photoId),
        }));
        saveStateToLocalStorage(extractGameState(get()));
      },

      holdGangExhibition: (themeId, slots) => {
        if (slots.length === 0) return null;
        const stateSnapshot = extractGameState(get());
        const out = evaluateExhibitionShow({
          state: stateSnapshot,
          themeId,
          slots,
        });
        const featuredPhotoIds = new Set(
          slots.filter((s) => s.kind === 'PHOTO').map((s) => s.refId)
        );
        const xpAward = applyXpAward(
          stateSnapshot.xp,
          stateSnapshot.level,
          stateSnapshot.skillPoints,
          out.xpGain
        );
        const unlockMem =
          out.memoryUnlockedId && MEMORIES_BY_ID[out.memoryUnlockedId]
            ? MEMORIES_BY_ID[out.memoryUnlockedId]
            : null;

        SoundEngine.playSuccessTing();
        set((s) => {
          let nextWarmth = s.neighborhoodWarmth;
          for (const spotId of out.warmthSpots) {
            nextWarmth = applySpotWarmth(nextWarmth, spotId, 1);
          }
          const nextRibbons = s.exhibitionState.ribbonsEarned.includes(out.entry.ribbonId)
            ? s.exhibitionState.ribbonsEarned
            : [...s.exhibitionState.ribbonsEarned, out.entry.ribbonId];
          const nextCosmetics =
            out.cosmeticUnlockedId &&
            !s.cosmeticsUnlocked.includes(out.cosmeticUnlockedId)
              ? [...s.cosmeticsUnlocked, out.cosmeticUnlockedId]
              : s.cosmeticsUnlocked;
          const nextMemories =
            unlockMem && !s.memoriesUnlocked.includes(unlockMem.id)
              ? [...s.memoriesUnlocked, unlockMem.id]
              : s.memoriesUnlocked;

          return {
            exhibitionState: {
              ...s.exhibitionState,
              lastHeldDay: s.day,
              exhibitionsHeld: s.exhibitionState.exhibitionsHeld + 1,
              ribbonsEarned: nextRibbons,
              history: [out.entry, ...s.exhibitionState.history].slice(0, 20),
              pendingFreeShow: false,
            },
            photoAlbum: s.photoAlbum.map((p) =>
              featuredPhotoIds.has(p.id) ? { ...p, featuredInExhibition: true } : p
            ),
            neighborhoodWarmth: nextWarmth,
            ambienceScore: clamp(s.ambienceScore + out.ambienceTempBonus, 0, 100),
            xp: xpAward.nextXp,
            level: xpAward.nextLevel,
            skillPoints: xpAward.nextSkillPoints,
            ladderPoints: s.ladderPoints + out.ladderPointsGain,
            cosmeticsUnlocked: nextCosmetics,
            memoriesUnlocked: nextMemories,
            activeMemoryToast:
              unlockMem && !s.memoriesUnlocked.includes(unlockMem.id)
                ? unlockMem
                : s.activeMemoryToast,
            newMemoriesTonight:
              unlockMem && !s.memoriesUnlocked.includes(unlockMem.id)
                ? [...s.newMemoriesTonight, unlockMem]
                : s.newMemoriesTonight,
            featureTelemetry: {
              ...s.featureTelemetry,
              exhibitionsHeld: (s.featureTelemetry.exhibitionsHeld ?? 0) + 1,
            },
          };
        });
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(`Pameran Gang selesai: ${out.rewardSummary}`, 'success');
        return out.entry;
      },

      completeBrewSession: (variant, accuracy) => {
        const state = get();
        const buff = buildBrewBuffEffect(
          variant,
          accuracy,
          state.perks?.seduhan_cermat ?? 0
        );
        const grade = gradeBrewAccuracy(accuracy);
        const xpGain = grade === 'JUARA' ? 12 : grade === 'MANTAP' ? 8 : 5;
        const xpAward = applyXpAward(state.xp, state.level, state.skillPoints, xpGain);
        const prevModStat = state.masteryStats.BREW ?? {
          completions: 0,
          masterworks: 0,
          flawlessCount: 0,
          bestAccuracy: 0,
        };

        SoundEngine.playSuccessTing();
        set((s) => {
          const nextJuara =
            grade === 'JUARA' && !s.brewState.juaraVariants.includes(variant)
              ? [...s.brewState.juaraVariants, variant]
              : s.brewState.juaraVariants;
          const nextBrewState = {
            ...s.brewState,
            activeBuff: buff,
            brewsCompletedTotal: s.brewState.brewsCompletedTotal + 1,
            juaraVariants: nextJuara,
          };
          const draft = { ...s, brewState: nextBrewState };
          const nextAmb = computeLiveAmbience(draft).score;
          const nextBaut = syncBautEvolutionProgress(s.bautEvolution, {
            ...draft,
            ambienceScore: nextAmb,
          });
          return {
            brewState: nextBrewState,
            ambienceScore: nextAmb,
            bautEvolution: nextBaut,
            xp: xpAward.nextXp,
            level: xpAward.nextLevel,
            skillPoints: xpAward.nextSkillPoints,
            masteryStats: {
              ...s.masteryStats,
              BREW: {
                completions: prevModStat.completions + 1,
                masterworks: (prevModStat.masterworks ?? 0) + (accuracy >= 90 ? 1 : 0),
                flawlessCount: prevModStat.flawlessCount + (accuracy >= 92 ? 1 : 0),
                bestAccuracy: Math.max(prevModStat.bestAccuracy, accuracy),
              },
            },
            masteryXp: {
              ...s.masteryXp,
              BREW: (s.masteryXp.BREW ?? 0) + xpGain,
            },
            featureTelemetry: {
              ...s.featureTelemetry,
              brewsCompleted: (s.featureTelemetry.brewsCompleted ?? 0) + 1,
            },
          };
        });
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(
          `Ritual Seduh selesai (${grade})! Buff aktif 1 malam (+${buff.ambienceBonus} Suasana).`,
          'success'
        );
      },

      equipBautCostume: (costumeId) => {
        const state = get();
        if (costumeId && !state.bautEvolution.unlockedCostumes.includes(costumeId)) {
          return;
        }
        SoundEngine.playSwitchClick();
        set((s) => ({
          bautEvolution: {
            ...s.bautEvolution,
            equippedCostume: costumeId,
          },
        }));
        saveStateToLocalStorage(extractGameState(get()));
      },

      triggerBautTrick: () => {
        const state = get();
        const res = performBautTrick(state.bautEvolution, state.day, state.seed);
        if (!res.performed) {
          get().pushFeedback(res.line, 'info');
          return { performed: false, line: res.line, trickName: '' };
        }
        SoundEngine.playCatPurr();
        set((s) => ({
          bautEvolution: res.nextBaut,
          focus: clamp(
            s.focus + res.focusReward,
            FOCUS_BALANCE.minFocus,
            FOCUS_BALANCE.maxFocus
          ),
        }));
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(
          `Trik "${res.trickName}": ${res.line} (+${res.focusReward} Fokus)`,
          'success'
        );
        return { performed: true, line: res.line, trickName: res.trickName };
      },

      syncLayoutUnlockedRooms: () => {
        const state = get();
        const completedHeirloomsCount = Object.values(state.heirlooms).filter(
          (h) => h.status === 'COMPLETED'
        ).length;
        const unlockedRooms = getUnlockedWorkshopRooms({
          level: state.level,
          starsWorkshop: state.starsWorkshop,
          completedHeirloomsCount,
          gangWarmthTotal: getTotalGangWarmth(state.neighborhoodWarmth),
        });
        const extraOwned = new Set(state.layout.ownedFurnitureIds);
        if (completedHeirloomsCount > 0 || state.etalaseHeirloomIds.length > 0) {
          extraOwned.add('furn_etalase_pusaka');
        }
        if (state.craftedItems.length > 0 || state.exhibitionState.exhibitionsHeld > 0) {
          extraOwned.add('furn_papan_pameran_modular');
        }
        for (const decId of state.ownedDecor) {
          const fid = LEGACY_DECOR_TO_FURNITURE_ID[decId];
          if (fid) extraOwned.add(fid);
        }
        for (const upgId of state.ownedUpgrades) {
          const fid = LEGACY_UPGRADE_TO_FURNITURE_ID[upgId];
          if (fid) extraOwned.add(fid);
        }
        const nextOwnedArr = Array.from(extraOwned);
        const sameRooms =
          unlockedRooms.length === state.layout.unlockedRooms.length &&
          unlockedRooms.every((r, idx) => state.layout.unlockedRooms[idx] === r);
        const sameOwned = nextOwnedArr.length === state.layout.ownedFurnitureIds.length;
        if (!sameRooms || !sameOwned) {
          set((s) => ({
            layout: {
              ...s.layout,
              unlockedRooms,
              ownedFurnitureIds: nextOwnedArr,
            },
          }));
        }
        return unlockedRooms;
      },

      buyFurniture: (furnitureId) => {
        SoundEngine.unlock();
        const state = get();
        const spec = FURNITURE_BY_ID[furnitureId];
        if (!spec) return false;
        if (state.layout.ownedFurnitureIds.includes(furnitureId)) {
          return true;
        }
        if (spec.starsCost && spec.starsCost > 0) {
          if (state.starsWorkshop < spec.starsCost) {
            SoundEngine.playErrorBuzz();
            get().pushFeedback(`Butuh ${spec.starsCost} Bintang Bengkel (★).`, 'warn', true);
            return false;
          }
        } else if (spec.cost > 0) {
          if (state.money < spec.cost) {
            SoundEngine.playErrorBuzz();
            get().pushFeedback('Kas tidak cukup untuk membeli furnitur ini.', 'error', true);
            return false;
          }
        } else {
          SoundEngine.playErrorBuzz();
          get().pushFeedback(
            spec.unlockHint || 'Furnitur terbuka lewat progres tertentu.',
            'info'
          );
          return false;
        }

        SoundEngine.playSuccessTing();
        set((s) => {
          const nextOwnedFurn = [...s.layout.ownedFurnitureIds, furnitureId];
          const nextOwnedDecor =
            spec.legacyDecorId && !s.ownedDecor.includes(spec.legacyDecorId)
              ? [...s.ownedDecor, spec.legacyDecorId]
              : s.ownedDecor;
          const nextLayout = {
            ...s.layout,
            ownedFurnitureIds: nextOwnedFurn,
          };
          const spentMoney = spec.starsCost && spec.starsCost > 0 ? 0 : spec.cost;
          const spentStars = spec.starsCost && spec.starsCost > 0 ? spec.starsCost : 0;
          const patch = buildLayoutTransitionPatch(s, nextLayout);
          return {
            ...patch,
            money: s.money - spentMoney,
            starsWorkshop: s.starsWorkshop - spentStars,
            ownedDecor: nextOwnedDecor,
            dailyStats: {
              ...s.dailyStats,
              expenses: s.dailyStats.expenses + spentMoney,
            },
          };
        });
        get().pushFeedback(`Furnitur dibeli: ${spec.name}!`, 'success');
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      placeLayoutItem: (item) => {
        SoundEngine.unlock();
        const state = get();
        if (state.phase === 'NIGHT_SHIFT' && state.nightSubState !== 'COUNTER_IDLE') {
          SoundEngine.playErrorBuzz();
          return { ok: false, reason: 'Selesaikan dulu interaksi di konter sebelum menata ulang.' };
        }
        if (!state.layout.ownedFurnitureIds.includes(item.furnitureId)) {
          SoundEngine.playErrorBuzz();
          return { ok: false, reason: 'Furnitur belum dimiliki.' };
        }
        const unlockedRooms = get().syncLayoutUnlockedRooms();
        const res = placeFurnitureInLayout({
          layout: state.layout,
          item,
          unlockedRooms,
        });
        if (!res.ok) {
          SoundEngine.playErrorBuzz();
          return { ok: false, reason: res.reason };
        }
        SoundEngine.playSwitchClick();
        set((s) => buildLayoutTransitionPatch(s, res.nextLayout, { countEdit: true }));
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        return { ok: true };
      },

      removeLayoutItem: (uid) => {
        const state = get();
        if (state.phase === 'NIGHT_SHIFT' && state.nightSubState !== 'COUNTER_IDLE') {
          SoundEngine.playErrorBuzz();
          return;
        }
        const nextLayout = removeFurnitureFromLayout(state.layout, uid);
        SoundEngine.playSwitchClick();
        set((s) => buildLayoutTransitionPatch(s, nextLayout, { countEdit: true }));
        saveStateToLocalStorage(extractGameState(get()));
      },

      rotateLayoutItem: (uid) => {
        const state = get();
        if (state.phase === 'NIGHT_SHIFT' && state.nightSubState !== 'COUNTER_IDLE') {
          SoundEngine.playErrorBuzz();
          return { ok: false, reason: 'Selesaikan interaksi konter terlebih dahulu.' };
        }
        const unlockedRooms = get().syncLayoutUnlockedRooms();
        const res = rotateFurnitureInLayout({
          layout: state.layout,
          uid,
          unlockedRooms,
        });
        if (!res.ok) {
          SoundEngine.playErrorBuzz();
          return { ok: false, reason: res.reason };
        }
        SoundEngine.playSwitchClick();
        set((s) => buildLayoutTransitionPatch(s, res.nextLayout, { countEdit: true }));
        saveStateToLocalStorage(extractGameState(get()));
        return { ok: true };
      },

      undoLayout: () => {
        const state = get();
        if (state.layout.historyPast.length === 0) return false;
        const unlockedRooms = get().syncLayoutUnlockedRooms();
        const nextLayout = undoLayoutEdit({ ...state.layout, unlockedRooms });
        SoundEngine.playSwitchClick();
        set((s) => buildLayoutTransitionPatch(s, nextLayout));
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      redoLayout: () => {
        const state = get();
        if (state.layout.historyFuture.length === 0) return false;
        const unlockedRooms = get().syncLayoutUnlockedRooms();
        const nextLayout = redoLayoutEdit({ ...state.layout, unlockedRooms });
        SoundEngine.playSwitchClick();
        set((s) => buildLayoutTransitionPatch(s, nextLayout));
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      applyLayoutPreset: (presetId) => {
        const state = get();
        if (state.phase === 'NIGHT_SHIFT' && state.nightSubState !== 'COUNTER_IDLE') {
          SoundEngine.playErrorBuzz();
          return { ok: false, placedCount: 0, message: 'Konter sedang sibuk.' };
        }
        const unlockedRooms = get().syncLayoutUnlockedRooms();
        const currentOwned = get().layout.ownedFurnitureIds;
        const placements = applyPresetToOwnedLayout({
          presetId,
          ownedFurnitureIds: currentOwned,
          unlockedRooms,
        });
        SoundEngine.playSuccessTing();
        set((s) =>
          buildLayoutTransitionPatch(
            s,
            { ...s.layout, unlockedRooms, placements },
            { countEdit: true, pushHistory: true }
          )
        );
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        return {
          ok: true,
          placedCount: placements.length,
          message: `Preset diterapkan (${placements.length} furnitur terpasang sesuai milikmu).`,
        };
      },

      autoArrangeShopLayout: () => {
        const state = get();
        if (state.phase === 'NIGHT_SHIFT' && state.nightSubState !== 'COUNTER_IDLE') {
          SoundEngine.playErrorBuzz();
          return { placedCount: state.layout.placements.length };
        }
        const unlockedRooms = get().syncLayoutUnlockedRooms();
        const owned = get().layout.ownedFurnitureIds;
        const placements = autoArrangeLayout(owned, unlockedRooms);
        SoundEngine.playSuccessTing();
        set((s) =>
          buildLayoutTransitionPatch(
            s,
            { ...s.layout, unlockedRooms, placements },
            { countEdit: true, pushHistory: true }
          )
        );
        get().pushFeedback(
          `Susun Otomatis selesai: ${placements.length} furnitur tertata rapi tanpa halangan jalur.`,
          'success'
        );
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        return { placedCount: placements.length };
      },

      saveLayoutToSlot: (slotIndex, name) => {
        if (slotIndex < 0 || slotIndex >= LAYOUT_BALANCE.maxSavedSlots) return false;
        const state = get();
        const cleanName = name.trim().slice(0, 24) || `Denah ${slotIndex + 1}`;
        const nextSlots = [...state.layout.savedSlots];
        nextSlots[slotIndex] = {
          name: cleanName,
          placements: state.layout.placements.map((p) => ({ ...p })),
        };
        SoundEngine.playSuccessTing();
        set((s) => ({
          layout: {
            ...s.layout,
            savedSlots: nextSlots,
          },
        }));
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(`Denah tersimpan ke Slot ${slotIndex + 1} (${cleanName}).`, 'success');
        return true;
      },

      loadLayoutFromSlot: (slotIndex) => {
        if (slotIndex < 0 || slotIndex >= LAYOUT_BALANCE.maxSavedSlots) return false;
        const state = get();
        const slot = state.layout.savedSlots[slotIndex];
        if (!slot) return false;
        const unlockedRooms = get().syncLayoutUnlockedRooms();
        const ownedSet = new Set(get().layout.ownedFurnitureIds);
        const filtered = sanitizeLayoutPlacements(
          slot.placements.filter((p) => ownedSet.has(p.furnitureId)),
          unlockedRooms
        );
        SoundEngine.playSwitchClick();
        set((s) =>
          buildLayoutTransitionPatch(
            s,
            { ...s.layout, unlockedRooms, placements: filtered },
            { pushHistory: true }
          )
        );
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(`Slot ${slotIndex + 1} (${slot.name}) dimuat.`, 'info');
        return true;
      },

      importLayoutShareCode: (code) => {
        const decoded = decodeLayoutCode(code);
        if (!decoded.ok || !decoded.placements) {
          SoundEngine.playErrorBuzz();
          return { ok: false, message: decoded.error ?? 'Kode denah tidak valid.' };
        }
        const unlockedRooms = get().syncLayoutUnlockedRooms();
        const ownedSet = new Set(get().layout.ownedFurnitureIds);
        const ownedOnly = decoded.placements.filter((p) => ownedSet.has(p.furnitureId));
        const sanitized = sanitizeLayoutPlacements(ownedOnly, unlockedRooms);
        const skippedCount = decoded.placements.length - sanitized.length;

        SoundEngine.playSuccessTing();
        set((s) =>
          buildLayoutTransitionPatch(
            s,
            { ...s.layout, unlockedRooms, placements: sanitized },
            { countEdit: true, pushHistory: true, shareImported: true }
          )
        );
        saveStateToLocalStorage(extractGameState(get()));
        const msg =
          skippedCount > 0
            ? `Kode denah diimpor (${sanitized.length} dipasang, ${skippedCount} belum dimiliki/ruang belum terbuka).`
            : `Kode denah berhasil diimpor (${sanitized.length} furnitur dipasang)!`;
        get().pushFeedback(msg, 'success');
        return { ok: true, message: msg };
      },

      visitDayNode: (locationId) => {
        SoundEngine.unlock();
        const state = get();
        if (state.phase !== 'DAY_PHASE') return false;
        const seasonActive = Boolean(state.seasonsProgress.activeSeasonId);
        const res = visitDayLocation(state.dayPhase, locationId, {
          seasonActive,
          endlessMode: state.endlessMode,
        });
        if (!res.ok) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback(res.reason ?? 'Lokasi tidak dapat dikunjungi saat ini.', 'warn');
          return false;
        }
        const rolledEv = rollDayEventForLocation({
          dayPhase: res.nextDayPhase,
          locationId,
          seed: state.seed,
          totalWarmth: getTotalGangWarmth(state.neighborhoodWarmth),
          seasonActive: seasonActive || state.endlessMode,
        });
        const finalDayPhase = rolledEv
          ? {
              ...res.nextDayPhase,
              eventsTriggeredTodayByLocation: {
                ...res.nextDayPhase.eventsTriggeredTodayByLocation,
                [locationId]: rolledEv.id,
              },
            }
          : res.nextDayPhase;
        SoundEngine.playSwitchClick();
        set({ dayPhase: finalDayPhase });
        return true;
      },

      skipDayPhaseToMorningPrep: () => {
        SoundEngine.unlock();
        SoundEngine.playSwitchClick();
        set((s) => {
          const summary =
            s.dayPhase.slotsUsed > 0 || s.dayPhase.visitedLocationIds.length > 0
              ? buildDaySummaryLog(s.dayPhase)
              : s.dayPhase.lastCompletedDayLog;
          return {
            phase: 'MORNING_PREP',
            dayPhase: {
              ...s.dayPhase,
              lastCompletedDayLog: summary,
            },
          };
        });
        saveStateToLocalStorage(extractGameState(get()));
      },

      reenterDayPhaseFromMorningPrep: () => {
        SoundEngine.unlock();
        const state = get();
        if (
          state.phase !== 'MORNING_PREP' ||
          state.day < DAY_PHASE_BALANCE.unlockDay ||
          state.settings.showDaytime === false ||
          state.dailyShiftState?.active ||
          state.activeScenarioRunId
        ) {
          return;
        }
        SoundEngine.playSwitchClick();
        set({ phase: 'DAY_PHASE' });
      },

      completeDayScavengeActivity: (locationId, accuracy, variant) => {
        const state = get();
        if (state.phase !== 'DAY_PHASE' || !canSpendDaySlot(state.dayPhase)) {
          return null;
        }
        const loot = rollScavengeLoot({
          day: state.day,
          seed: state.seed + state.dayPhase.slotsUsed * 31,
          accuracy,
          variant,
        });
        const slotRes = consumeDaySlot(state.dayPhase, {
          locationId,
          activity: 'SCAVENGE',
          summary: loot.summaryText,
        });
        if (!slotRes.ok) return null;

        const modXpGain = computeModuleMasteryXpGain(
          { accuracy, flawless: accuracy >= 92, skipped: false },
          false,
          1
        );
        const xpAward = applyXpAward(state.xp, state.level, state.skillPoints, accuracy >= 85 ? 9 : 6);
        const prevScvStat = state.masteryStats.SCAVENGE ?? {
          completions: 0,
          masterworks: 0,
          flawlessCount: 0,
          bestAccuracy: 0,
        };
        SoundEngine.playSuccessTing();
        set((s) => {
          const nextInv = { ...s.inventory };
          for (const k of loot.parts) {
            nextInv[k] = (nextInv[k] ?? 0) + 1;
          }
          const nextTel = s.featureTelemetry;
          const prevCount = nextTel.dayActivitiesByType?.SCAVENGE ?? 0;
          return {
            dayPhase: slotRes.nextDayPhase,
            inventory: nextInv,
            xp: xpAward.nextXp,
            level: xpAward.nextLevel,
            skillPoints: xpAward.nextSkillPoints,
            modulesSeen: s.modulesSeen.includes('SCAVENGE')
              ? s.modulesSeen
              : [...s.modulesSeen, 'SCAVENGE'],
            masteryStats: {
              ...s.masteryStats,
              SCAVENGE: {
                completions: prevScvStat.completions + 1,
                masterworks: (prevScvStat.masterworks ?? 0) + (accuracy >= 90 ? 1 : 0),
                flawlessCount: prevScvStat.flawlessCount + (accuracy >= 92 ? 1 : 0),
                bestAccuracy: Math.max(prevScvStat.bestAccuracy, accuracy),
              },
            },
            masteryXp: {
              ...s.masteryXp,
              SCAVENGE: (s.masteryXp.SCAVENGE ?? 0) + modXpGain,
            },
            featureTelemetry: {
              ...nextTel,
              daySlotsTotalUsed: (nextTel.daySlotsTotalUsed ?? 0) + 1,
              dayActivitiesByType: {
                ...(nextTel.dayActivitiesByType ?? {}),
                SCAVENGE: prevCount + 1,
              },
            },
          };
        });
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(loot.summaryText, 'success');
        return { parts: loot.parts, summary: loot.summaryText };
      },

      deliverOrderDuringDay: (locationId, orderId) => {
        const state = get();
        if (state.phase !== 'DAY_PHASE' || !canSpendDaySlot(state.dayPhase)) {
          return null;
        }
        const order = state.activeOrders.find(
          (o) => o.orderId === orderId && o.status === 'READY'
        );
        if (!order) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Barang Titip status READY belum tersedia untuk diantar.', 'warn');
          return null;
        }
        const reward = computeDayDeliveryReward(
          order,
          state.dayPhase.dayEarningsCapRemaining,
          state.day,
          state.seed
        );
        const totalEarned = reward.basePay + reward.tip;
        const summary = `Mengantar ${order.deviceName} milik ${order.customerName} (+${totalEarned.toLocaleString('id-ID')}).`;
        const slotRes = consumeDaySlot(state.dayPhase, {
          locationId,
          activity: 'DELIVER_ORDER',
          summary,
          moneyEarned: reward.tip,
        });
        if (!slotRes.ok) return null;

        const xpAward = applyXpAward(state.xp, state.level, state.skillPoints, reward.xpGain);
        const spot = DAY_LOCATION_TO_GANG_SPOT[locationId];
        SoundEngine.playSuccessTing();
        set((s) => {
          const prevCust = s.customers[order.customerId];
          const nextWarmth = applySpotWarmth(s.neighborhoodWarmth, spot, 1);
          const nextVisitedCust = s.dayPhase.preVisitedCustomerIdsTonight.includes(order.customerId)
            ? s.dayPhase.preVisitedCustomerIdsTonight
            : [...s.dayPhase.preVisitedCustomerIdsTonight, order.customerId];
          const nextDeliveriesToday = [...slotRes.nextDayPhase.deliveriesDoneToday, order.orderId];
          const prevCount = s.featureTelemetry.dayActivitiesByType?.DELIVER_ORDER ?? 0;

          return {
            money: s.money + totalEarned,
            xp: xpAward.nextXp,
            level: xpAward.nextLevel,
            skillPoints: xpAward.nextSkillPoints,
            reputation: s.reputation + (reward.isQualityGood ? 1 : 0),
            activeOrders: s.activeOrders.filter((o) => o.orderId !== order.orderId),
            selectedOrderId:
              s.selectedOrderId === order.orderId ? null : s.selectedOrderId,
            storyFlags: {
              ...s.storyFlags,
              [STORY_FLAGS.DAY_FIRST_DELIVERY]: true,
            },
            neighborhoodWarmth: nextWarmth,
            customers: prevCust
              ? {
                  ...s.customers,
                  [order.customerId]: {
                    ...prevCust,
                    affinity: prevCust.affinity + 1,
                  },
                }
              : s.customers,
            dayPhase: {
              ...slotRes.nextDayPhase,
              deliveriesDoneToday: nextDeliveriesToday,
              preVisitedCustomerIdsTonight: nextVisitedCust,
            },
            runStats: {
              ...s.runStats,
              totalRevenue: s.runStats.totalRevenue + reward.basePay,
              totalTips: s.runStats.totalTips + reward.tip,
            },
            featureTelemetry: {
              ...s.featureTelemetry,
              daySlotsTotalUsed: (s.featureTelemetry.daySlotsTotalUsed ?? 0) + 1,
              dayActivitiesByType: {
                ...(s.featureTelemetry.dayActivitiesByType ?? {}),
                DELIVER_ORDER: prevCount + 1,
              },
            },
          };
        });
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(`${summary} Antrean malam berkurang 1!`, 'success');
        return { earnedMoney: totalEarned, summary };
      },

      completeDayNeighborHelp: (locationId, accuracy) => {
        const state = get();
        if (state.phase !== 'DAY_PHASE' || !canSpendDaySlot(state.dayPhase)) {
          return null;
        }
        const reward = computeDayNeighborHelpReward(
          accuracy,
          state.dayPhase.dayEarningsCapRemaining
        );
        const summary = `Membantu servis ringan warga di gang (${accuracy}% · +Rp${reward.pay.toLocaleString('id-ID')}).`;
        const slotRes = consumeDaySlot(state.dayPhase, {
          locationId,
          activity: 'HELP_NEIGHBOR',
          summary,
          moneyEarned: reward.pay,
        });
        if (!slotRes.ok) return null;

        const xpAward = applyXpAward(state.xp, state.level, state.skillPoints, reward.xpGain);
        const spot = DAY_LOCATION_TO_GANG_SPOT[locationId];
        SoundEngine.playSuccessTing();
        set((s) => {
          const prevCount = s.featureTelemetry.dayActivitiesByType?.HELP_NEIGHBOR ?? 0;
          return {
            money: s.money + reward.pay,
            xp: xpAward.nextXp,
            level: xpAward.nextLevel,
            skillPoints: xpAward.nextSkillPoints,
            neighborhoodWarmth: applySpotWarmth(s.neighborhoodWarmth, spot, 1),
            dayPhase: slotRes.nextDayPhase,
            featureTelemetry: {
              ...s.featureTelemetry,
              daySlotsTotalUsed: (s.featureTelemetry.daySlotsTotalUsed ?? 0) + 1,
              dayActivitiesByType: {
                ...(s.featureTelemetry.dayActivitiesByType ?? {}),
                HELP_NEIGHBOR: prevCount + 1,
              },
            },
          };
        });
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(summary, 'success');
        return { earnedMoney: reward.pay, summary };
      },

      performDayHangout: (locationId) => {
        const state = get();
        if (state.phase !== 'DAY_PHASE' || !canSpendDaySlot(state.dayPhase)) {
          return null;
        }
        const outcome = buildDayHangoutOutcome(locationId, state.day, state.seed);
        const summary = `Ngopi & ngobrol di gang: +1 Kehangatan & +${outcome.focusBonus} Fokus awal.`;
        const slotRes = consumeDaySlot(state.dayPhase, {
          locationId,
          activity: 'HANGOUT',
          summary,
        });
        if (!slotRes.ok) return null;

        const xpAward = applyXpAward(state.xp, state.level, state.skillPoints, 5);
        SoundEngine.playSuccessTing();
        set((s) => {
          const cust = outcome.targetCustomerId ? s.customers[outcome.targetCustomerId] : undefined;
          const prevCount = s.featureTelemetry.dayActivitiesByType?.HANGOUT ?? 0;
          return {
            focus: clamp(
              s.focus + outcome.focusBonus,
              FOCUS_BALANCE.minFocus,
              FOCUS_BALANCE.maxFocus
            ),
            xp: xpAward.nextXp,
            level: xpAward.nextLevel,
            skillPoints: xpAward.nextSkillPoints,
            marketRumor: outcome.rumor,
            neighborhoodWarmth: applySpotWarmth(s.neighborhoodWarmth, outcome.warmthSpot, 1),
            customers:
              cust && outcome.targetCustomerId
                ? {
                    ...s.customers,
                    [outcome.targetCustomerId]: {
                      ...cust,
                      affinity: cust.affinity + 1,
                    },
                  }
                : s.customers,
            dayPhase: slotRes.nextDayPhase,
            featureTelemetry: {
              ...s.featureTelemetry,
              daySlotsTotalUsed: (s.featureTelemetry.daySlotsTotalUsed ?? 0) + 1,
              dayActivitiesByType: {
                ...(s.featureTelemetry.dayActivitiesByType ?? {}),
                HANGOUT: prevCount + 1,
              },
            },
          };
        });
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(outcome.rumor, 'info');
        return { quote: outcome.quote, rumor: outcome.rumor };
      },

      buyLocalDayComponent: (locationId, key) => {
        const state = get();
        if (state.phase !== 'DAY_PHASE' || !canSpendDaySlot(state.dayPhase)) {
          return false;
        }
        const availQty = state.dayPhase.localStockOffers[key] ?? 0;
        if (availQty <= 0) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Stok lokal komponen ini sudah habis hari ini.', 'warn');
          return false;
        }
        const price = computeLocalShopPrice(key, state.marketPriceMultiplier);
        if (state.money < price) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Kas tidak cukup untuk membeli stok lokal ini.', 'error', true);
          return false;
        }
        const item = COMPONENT_CATALOG[key];
        const summary = `Belanja lokal ${item.shortName} (+${item.packSize} unit) hemat -18%.`;
        const slotRes = consumeDaySlot(state.dayPhase, {
          locationId,
          activity: 'LOCAL_SHOP',
          summary,
        });
        if (!slotRes.ok) return false;

        SoundEngine.playSuccessTing();
        set((s) => {
          const prevCount = s.featureTelemetry.dayActivitiesByType?.LOCAL_SHOP ?? 0;
          return {
            money: s.money - price,
            inventory: {
              ...s.inventory,
              [key]: s.inventory[key] + item.packSize,
            },
            dayPhase: {
              ...slotRes.nextDayPhase,
              localStockOffers: {
                ...slotRes.nextDayPhase.localStockOffers,
                [key]: Math.max(0, availQty - 1),
              },
            },
            featureTelemetry: {
              ...s.featureTelemetry,
              daySlotsTotalUsed: (s.featureTelemetry.daySlotsTotalUsed ?? 0) + 1,
              dayActivitiesByType: {
                ...(s.featureTelemetry.dayActivitiesByType ?? {}),
                LOCAL_SHOP: prevCount + 1,
              },
            },
          };
        });
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(summary, 'success');
        return true;
      },

      captureDayPhotoSpot: (locationId, previewDataUrl) => {
        const state = get();
        if (state.phase !== 'DAY_PHASE' || !canSpendDaySlot(state.dayPhase)) {
          return { ok: false, newlyCompletedRequests: [], summary: 'Slot siang sudah habis.' };
        }
        const built = buildDayPhotoPayload({
          locationId,
          day: state.day,
          weather: state.dayPhase.weather,
          shopTheme: state.shopTheme,
          hasCatBaut: state.ownedUpgrades.includes('kucing_baut'),
        });
        const dataUrl =
          previewDataUrl ||
          'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="64" height="36"><rect width="64" height="36" fill="%2319223B"/><rect x="8" y="8" width="48" height="20" fill="%23F5A623"/></svg>';
        const saveRes = get().saveCapturedPhoto(built.metadata, dataUrl);
        if (!saveRes.ok) {
          return { ok: false, newlyCompletedRequests: [], summary: saveRes.message };
        }
        const curr = get();
        const slotRes = consumeDaySlot(curr.dayPhase, {
          locationId,
          activity: 'PHOTO_SPOT',
          summary: built.ariaNote,
        });
        if (!slotRes.ok) {
          return { ok: false, newlyCompletedRequests: saveRes.newlyCompletedRequests, summary: built.ariaNote };
        }
        const spot = DAY_LOCATION_TO_GANG_SPOT[locationId];
        set((s) => {
          const prevCount = s.featureTelemetry.dayActivitiesByType?.PHOTO_SPOT ?? 0;
          return {
            dayPhase: slotRes.nextDayPhase,
            neighborhoodWarmth: applySpotWarmth(s.neighborhoodWarmth, spot, 1),
            featureTelemetry: {
              ...s.featureTelemetry,
              daySlotsTotalUsed: (s.featureTelemetry.daySlotsTotalUsed ?? 0) + 1,
              dayActivitiesByType: {
                ...(s.featureTelemetry.dayActivitiesByType ?? {}),
                PHOTO_SPOT: prevCount + 1,
              },
            },
          };
        });
        saveStateToLocalStorage(extractGameState(get()));
        return {
          ok: true,
          newlyCompletedRequests: saveRes.newlyCompletedRequests,
          summary: built.ariaNote,
        };
      },

      searchCaseClueDuringDay: (locationId, caseId) => {
        const state = get();
        if (state.phase !== 'DAY_PHASE' || !canSpendDaySlot(state.dayPhase)) {
          return { ok: false, summary: 'Slot siang sudah habis.' };
        }
        let toolRes = get().runMysteryCaseTool(caseId, 'HISTORY');
        if (!toolRes.ok) {
          toolRes = get().runMysteryCaseTool(caseId, 'INTERVIEW');
        }
        if (!toolRes.ok) {
          toolRes = get().runMysteryCaseTool(caseId, 'ISOLATION_TEST');
        }
        if (!toolRes.ok) {
          return {
            ok: false,
            summary: 'Semua petunjuk lapangan untuk kasus ini sudah tercatat di Papan Bukti!',
          };
        }
        const curr = get();
        const summary = `Petunjuk kasus ditemukan di siang hari: ${toolRes.message}`;
        const slotRes = consumeDaySlot(curr.dayPhase, {
          locationId,
          activity: 'CASE_CLUE',
          summary,
        });
        if (!slotRes.ok) return { ok: false, summary };
        set((s) => {
          const prevCount = s.featureTelemetry.dayActivitiesByType?.CASE_CLUE ?? 0;
          return {
            dayPhase: slotRes.nextDayPhase,
            featureTelemetry: {
              ...s.featureTelemetry,
              daySlotsTotalUsed: (s.featureTelemetry.daySlotsTotalUsed ?? 0) + 1,
              dayActivitiesByType: {
                ...(s.featureTelemetry.dayActivitiesByType ?? {}),
                CASE_CLUE: prevCount + 1,
              },
            },
          };
        });
        saveStateToLocalStorage(extractGameState(get()));
        return { ok: true, summary };
      },

      markJarotDayChallengeUsed: (locationId) => {
        const state = get();
        if (state.phase !== 'DAY_PHASE' || !canSpendDaySlot(state.dayPhase)) {
          return false;
        }
        const slotRes = consumeDaySlot(state.dayPhase, {
          locationId,
          activity: 'CHALLENGE_JAROT',
          summary: 'Mampir beradu cepat ringan di Bengkel Kilat Bang Jarot.',
        });
        if (!slotRes.ok) return false;
        set((s) => {
          const prevCount = s.featureTelemetry.dayActivitiesByType?.CHALLENGE_JAROT ?? 0;
          return {
            dayPhase: slotRes.nextDayPhase,
            featureTelemetry: {
              ...s.featureTelemetry,
              daySlotsTotalUsed: (s.featureTelemetry.daySlotsTotalUsed ?? 0) + 1,
              dayActivitiesByType: {
                ...(s.featureTelemetry.dayActivitiesByType ?? {}),
                CHALLENGE_JAROT: prevCount + 1,
              },
            },
          };
        });
        saveStateToLocalStorage(extractGameState(get()));
        return true;
      },

      resolveDayEventChoice: (locationId, eventId, choiceId) => {
        const state = get();
        if (state.phase !== 'DAY_PHASE') return null;
        const currentToken = state.dayPhase.eventsTriggeredTodayByLocation[locationId];
        if (currentToken !== eventId) return null;
        const ev = DAY_EVENTS_BY_ID[eventId];
        const choice = ev?.choices.find((c) => c.id === choiceId);
        if (!ev || !choice) return null;

        const rawMoneyDelta = choice.moneyDelta ?? 0;
        const appliedMoneyDelta =
          rawMoneyDelta > 0
            ? Math.min(state.dayPhase.dayEarningsCapRemaining, rawMoneyDelta)
            : -Math.min(state.money, Math.abs(rawMoneyDelta));
        const unlockedMem =
          choice.memoryId && MEMORIES_BY_ID[choice.memoryId]
            ? MEMORIES_BY_ID[choice.memoryId]
            : null;

        SoundEngine.playSuccessTing();
        set((s) => {
          const nextWarmth =
            choice.warmthSpot && choice.warmthDelta
              ? applySpotWarmth(s.neighborhoodWarmth, choice.warmthSpot, choice.warmthDelta)
              : s.neighborhoodWarmth;
          const nextInv = choice.partReward
            ? {
                ...s.inventory,
                [choice.partReward]: (s.inventory[choice.partReward] ?? 0) + 1,
              }
            : s.inventory;
          const nextFocus = choice.focusBonus
            ? clamp(
                s.focus + choice.focusBonus,
                FOCUS_BALANCE.minFocus,
                FOCUS_BALANCE.maxFocus
              )
            : s.focus;
          const nextMemories =
            unlockedMem && !s.memoriesUnlocked.includes(unlockedMem.id)
              ? [...s.memoriesUnlocked, unlockedMem.id]
              : s.memoriesUnlocked;

          return {
            money: Math.max(0, s.money + appliedMoneyDelta),
            inventory: nextInv,
            focus: nextFocus,
            neighborhoodWarmth: nextWarmth,
            marketRumor: choice.rumorText ?? s.marketRumor,
            memoriesUnlocked: nextMemories,
            activeMemoryToast:
              unlockedMem && !s.memoriesUnlocked.includes(unlockedMem.id)
                ? unlockedMem
                : s.activeMemoryToast,
            newMemoriesTonight:
              unlockedMem && !s.memoriesUnlocked.includes(unlockedMem.id)
                ? [...s.newMemoriesTonight, unlockedMem]
                : s.newMemoriesTonight,
            dayPhase: {
              ...s.dayPhase,
              dayEarningsCapRemaining:
                appliedMoneyDelta > 0
                  ? Math.max(0, s.dayPhase.dayEarningsCapRemaining - appliedMoneyDelta)
                  : s.dayPhase.dayEarningsCapRemaining,
              eventsTriggeredTodayByLocation: {
                ...s.dayPhase.eventsTriggeredTodayByLocation,
                [locationId]: `RESOLVED:${eventId}`,
              },
              dayEventsSeenHistory: s.dayPhase.dayEventsSeenHistory.includes(eventId)
                ? s.dayPhase.dayEventsSeenHistory
                : [...s.dayPhase.dayEventsSeenHistory, eventId],
            },
          };
        });
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(choice.outcomeText, 'success');
        return { outcomeText: choice.outcomeText };
      },

      recordExamAttemptResult: (params) => {
        const state = get();
        const spec = EXAM_BY_ID[params.examId];
        const evaluated = computeExamScore({
          moduleAccuracies: params.moduleAccuracies,
          cleanlinessScores: params.cleanlinessScores,
          efficiencyScores: params.efficiencyScores,
          includesMiniCase: spec.includesMiniCase,
          miniCaseCorrect: params.miniCaseCorrect,
          usedFriendlyAssist: params.usedFriendlyAssist,
        });
        const prevRec = state.examState.records[params.examId];
        const firstPass = evaluated.passed && (!prevRec || prevRec.bestGrade === 'BELUM_LULUS');
        const xpGain = firstPass ? 28 : evaluated.passed ? 8 : 4;
        const xpAward = applyXpAward(state.xp, state.level, state.skillPoints, xpGain);
        const pickedComment = pickTeguhExamComment({
          grade: evaluated.grade,
          usedFriendlyAssist: params.usedFriendlyAssist,
          seed:
            state.seed +
            state.day * 97 +
            (state.examState.records[params.examId]?.attempts ?? 0) * 19 +
            evaluated.finalScore,
          seenIds: state.examState.teguhCommentsSeen,
        });

        if (evaluated.passed) {
          SoundEngine.playMemoryUnlock();
        } else {
          SoundEngine.playSwitchClick();
        }

        set((s) => {
          const prevBest = s.examState.records[params.examId]?.bestScore ?? 0;
          const prevBestGrade = s.examState.records[params.examId]?.bestGrade ?? 'BELUM_LULUS';
          const gradeRank: Record<ExamGrade, number> = {
            BELUM_LULUS: 0,
            LULUS: 1,
            CUM_LAUDE: 2,
            SEMPURNA: 3,
          };
          const bestScore = Math.max(prevBest, evaluated.finalScore);
          const bestGrade =
            gradeRank[evaluated.grade] >= gradeRank[prevBestGrade]
              ? evaluated.grade
              : prevBestGrade;

          const nextCerts =
            evaluated.passed && !s.examState.unlockedCertificates.includes(params.examId)
              ? [...s.examState.unlockedCertificates, params.examId]
              : s.examState.unlockedCertificates;

          const extraSlotCount = nextCerts.reduce(
            (sum, eid) => sum + (EXAM_BY_ID[eid]?.grantsExtraTechniqueSlot ? 1 : 0),
            0
          );

          const certFurnId = spec.rewardCertificateFurnitureId;
          const nextOwnedFurn =
            evaluated.passed && !s.layout.ownedFurnitureIds.includes(certFurnId)
              ? [...s.layout.ownedFurnitureIds, certFurnId]
              : s.layout.ownedFurnitureIds;

          const nextBlueprints =
            evaluated.passed &&
            spec.rewardBlueprintId &&
            !s.blueprintsUnlocked.includes(spec.rewardBlueprintId)
              ? [...s.blueprintsUnlocked, spec.rewardBlueprintId]
              : s.blueprintsUnlocked;

          const nextToolSkins = { ...s.toolSkins };
          if (evaluated.passed && spec.rewardToolSkinId) {
            const skinMeta = TOOL_SKIN_CATALOG.find((sk) => sk.id === spec.rewardToolSkinId);
            if (skinMeta) {
              nextToolSkins[skinMeta.tool] = skinMeta.id;
            }
          }

          const nextMailbox = evaluated.passed
            ? scheduleMatchingLetterForTrigger(
                s.mailbox,
                LETTERS_CATALOG,
                s,
                `exam_pass_${params.examId.toLowerCase()}`,
                'char_teguh'
              )
            : s.mailbox;

          const nextHighestTitle = evaluated.passed
            ? compareTechnicianTitles(s.examState.highestTitle, spec.grantedTitle)
            : s.examState.highestTitle;

          const nextCommentsSeen = s.examState.teguhCommentsSeen.includes(pickedComment.id)
            ? s.examState.teguhCommentsSeen
            : [...s.examState.teguhCommentsSeen, pickedComment.id];

          const nextArcStage: 0 | 1 | 2 =
            nextCerts.length >= 3 ? 2 : nextCerts.length >= 1 ? 1 : 0;

          const examResAward = evaluated.passed
            ? awardResearchResources(s.researchState, {
                notesDelta: 2,
                hoursDelta: 2,
                rollEureka: true,
                branchHint: 'PRESISI',
                seed: s.seed,
                day: s.day,
              })
            : { nextState: s.researchState, unlockedEureka: null };

          return {
            xp: xpAward.nextXp,
            level: xpAward.nextLevel,
            skillPoints: xpAward.nextSkillPoints,
            researchState: examResAward.nextState,
            blueprintsUnlocked: nextBlueprints,
            toolSkins: nextToolSkins,
            mailbox: nextMailbox,
            layout: {
              ...s.layout,
              ownedFurnitureIds: nextOwnedFurn,
            },
            storyFlags: {
              ...s.storyFlags,
              [STORY_FLAGS.TEGUH_MET]: true,
            },
            examState: {
              ...s.examState,
              teguhMet: true,
              teguhArcStage: Math.max(s.examState.teguhArcStage, nextArcStage) as 0 | 1 | 2,
              teguhAffinity: s.examState.teguhAffinity + (evaluated.passed ? 1 : 0),
              highestTitle: nextHighestTitle,
              unlockedCertificates: nextCerts,
              extraTechniqueSlotFromExam: extraSlotCount,
              teguhCommentsSeen: nextCommentsSeen,
              records: {
                ...s.examState.records,
                [params.examId]: {
                  examId: params.examId,
                  bestScore,
                  bestGrade,
                  attempts: (s.examState.records[params.examId]?.attempts ?? 0) + 1,
                  passedDay:
                    s.examState.records[params.examId]?.passedDay ??
                    (evaluated.passed ? s.day : null),
                  friendlyAssistUsed: params.usedFriendlyAssist,
                },
              },
            },
            featureTelemetry: {
              ...s.featureTelemetry,
              examAttemptsTotal: (s.featureTelemetry.examAttemptsTotal ?? 0) + 1,
              examPassesTotal:
                (s.featureTelemetry.examPassesTotal ?? 0) + (evaluated.passed ? 1 : 0),
            },
          };
        });
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(
          evaluated.passed
            ? `Selamat! Lulus ${spec.name} (${evaluated.grade} · ${evaluated.finalScore}/100)!`
            : `Skor Ujian ${evaluated.finalScore}/100 — boleh latihan dan ulang kapan saja gratis!`,
          evaluated.passed ? 'success' : 'info'
        );
        return {
          finalScore: evaluated.finalScore,
          grade: evaluated.grade,
          passed: evaluated.passed,
          teguhComment: pickedComment.text,
        };
      },

      triggerTeguhArcIfPending: () => {
        const s = get();
        const nodeId = pickNextTeguhArcNode(s.examState, s.storyFlags);
        if (!nodeId) return false;
        SoundEngine.playDoorBell();
        get().triggerStoryScene(nodeId);
        return true;
      },

      triggerNightGuestVisit: (forcedGuestId) => {
        const state = get();
        if (!canEnqueueCustomer(state.queue)) return false;
        const prevNgId =
          state.nightGuestState.guestHistory[state.nightGuestState.guestHistory.length - 1]
            ?.guestId ?? null;
        const spec = forcedGuestId
          ? getNightGuestById(forcedGuestId)
          : pickEligibleNightGuest({
              seed: state.seed,
              day: state.day,
              guestsMetIds: state.nightGuestState.guestsMetIds,
              guestArcStages: state.nightGuestState.guestArcStages,
              previousGuestId: prevNgId,
            });
        if (!spec) return false;
        const copy = getNightGuestDisplayCopy(spec, Boolean(state.settings.noSupernatural));
        const ngQueueItem: QueueCustomer = {
          queueId: `q_ng_${state.day}_${spec.id}`,
          customerId: spec.id,
          customerName: copy.name,
          deviceId: spec.deviceId,
          patience: 240,
          maxPatience: 240,
          arrivalMinute: Math.round(state.clockMinutes),
          isStoryCustomer: false,
          isPickup: false,
          requiresSameNight: false,
          greetingLine: copy.greeting,
        };
        SoundEngine.playNightGuestChime();
        set({
          queue: [...state.queue, ngQueueItem],
          nightGuestState: {
            ...state.nightGuestState,
            guestsMetIds: state.nightGuestState.guestsMetIds.includes(spec.id)
              ? state.nightGuestState.guestsMetIds
              : [...state.nightGuestState.guestsMetIds, spec.id],
            activeGuestIdTonight: spec.id,
            activeGuestCueActive: true,
            lastGuestDay: state.day,
          },
        });
        return true;
      },

      unlockResearchNodeById: (nodeId) => {
        const state = get();
        const res = unlockResearchNode(state.researchState, nodeId, state.day);
        if (!res.unlocked) {
          SoundEngine.playErrorBuzz();
          if (res.reason) get().pushFeedback(res.reason, 'warn');
          return false;
        }
        const node = RESEARCH_NODES_BY_ID[nodeId];
        SoundEngine.playSuccessTing();
        set({ researchState: res.nextState });
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        const extras: string[] = [];
        if (res.unlockedSchema) extras.push(`Skema ${res.unlockedSchema.code}`);
        if (res.unlockedEureka) extras.push(`Eureka: "${res.unlockedEureka.title}"`);
        get().pushFeedback(
          `Riset terbuka: ${node?.name ?? nodeId}${extras.length > 0 ? ` · ${extras.join(' · ')}` : ''}`,
          'success'
        );
        return true;
      },

      respecResearch: () => {
        const state = get();
        const res = respecResearchTree(state.researchState, state.day);
        if (!res.respecced) {
          SoundEngine.playErrorBuzz();
          if (res.reason) get().pushFeedback(res.reason, 'warn');
          return false;
        }
        SoundEngine.playSwitchClick();
        set({ researchState: res.nextState });
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(
          `Riset Ulang gratis berhasil: +${res.refundedNotes} Catatan & +${res.refundedHours} Jam dikembalikan.`,
          'info'
        );
        return true;
      },

      startResearchExperimentAction: (experimentId) => {
        const state = get();
        const expSpec = RESEARCH_EXPERIMENTS_BY_ID[experimentId];
        if (!expSpec) return null;
        const res = startResearchExperiment(state.researchState, experimentId);
        if (!res.started) return null;
        SoundEngine.playSwitchClick();
        set({ researchState: res.nextState });
        return res.experiment;
      },

      completeResearchExperimentAction: (experimentId, accuracy) => {
        const state = get();
        const res = completeResearchExperiment(
          state.researchState,
          experimentId,
          accuracy,
          state.seed,
          state.day
        );
        if (!res.completed) return false;
        SoundEngine.playSuccessTing();
        set({ researchState: res.nextState });
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(
          `Eksperimen selesai! +${res.notesEarned} Catatan · +${res.hoursEarned} Jam Riset${
            res.unlockedEureka ? ` · Eureka: "${res.unlockedEureka.title}"` : ''
          }.`,
          'success'
        );
        return true;
      },

      triggerLarasArcIfPending: () => {
        const state = get();
        const nodeId = pickNextLarasArcNode(state.researchState, state.storyFlags);
        if (!nodeId) return false;
        const stage = nodeId === 'laras_arc_3' ? 3 : nodeId === 'laras_arc_2' ? 2 : 1;
        SoundEngine.playDoorBell();
        set((s) => ({
          researchState: {
            ...s.researchState,
            larasMet: true,
            larasArcStage: Math.max(s.researchState.larasArcStage, stage) as 0 | 1 | 2 | 3,
            larasAffinity: s.researchState.larasAffinity + 1,
            notes: s.researchState.notes + 1,
          },
        }));
        get().triggerStoryScene(nodeId);
        return true;
      },

      startFestivalAction: (festivalId) => {
        const state = get();
        if (state.festivalState.activeFestivalId) return false;
        const spec = FESTIVALS_BY_ID[festivalId];
        if (!spec) return false;
        const nextFest = startFestival(state.festivalState, festivalId, state.day);
        SoundEngine.playDoorBell();
        set((s) => ({
          festivalState: nextFest,
          ambienceScore: computeLiveAmbience({
            ...extractGameState(s),
            festivalState: nextFest,
          }).score,
        }));
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(`Festival dimulai: ${spec.name}! Tugu Gang ikut menyambut.`, 'success');
        return true;
      },

      completeFestivalActivityAction: (activityId) => {
        const state = get();
        const festId = state.festivalState.activeFestivalId;
        const res = completeFestivalActivity(state.festivalState, activityId);
        if (!res.completed || !festId) return false;
        SoundEngine.playSuccessTing();
        set((s) => {
          const newMemIds = pickNextFestivalMemoryIds(festId, s.memoriesUnlocked, 1);
          const newMemObjs = newMemIds
            .map((id) => MEMORIES_BY_ID[id])
            .filter((m): m is NonNullable<typeof m> => Boolean(m));
          return {
            festivalState: res.nextState,
            ladderPoints: s.ladderPoints + 4,
            xp: applyXpAward(s.xp, s.level, s.skillPoints, 6).nextXp,
            memoriesUnlocked:
              newMemIds.length > 0 ? [...s.memoriesUnlocked, ...newMemIds] : s.memoriesUnlocked,
            newMemoriesTonight:
              newMemObjs.length > 0
                ? [...s.newMemoriesTonight, ...newMemObjs]
                : s.newMemoriesTonight,
            activeMemoryToast: newMemObjs[0] ?? s.activeMemoryToast,
            ambienceScore: computeLiveAmbience({
              ...extractGameState(s),
              festivalState: res.nextState,
              memoriesUnlocked:
                newMemIds.length > 0 ? [...s.memoriesUnlocked, ...newMemIds] : s.memoriesUnlocked,
            }).score,
          };
        });
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(
          `Gotong royong +${res.pointsAdded} poin (${res.nextState.communityBoardProgress}/${res.nextState.communityBoardTarget})!`,
          'success'
        );
        return true;
      },

      concludeActiveFestivalAction: () => {
        const state = get();
        const outcome = finishFestivalAndBuildOutcome(state.festivalState, state.day);
        if (!outcome) return false;
        const spec = FESTIVALS_BY_ID[outcome.festivalId];
        SoundEngine.playSuccessTing();
        set((s) => {
          const remainingMems = pickNextFestivalMemoryIds(
            outcome.festivalId,
            s.memoriesUnlocked,
            5
          );
          const nextMemIds =
            remainingMems.length > 0
              ? [...s.memoriesUnlocked, ...remainingMems]
              : s.memoriesUnlocked;
          const nextDecor = s.ownedDecor.includes(outcome.unlockedDecorId)
            ? s.ownedDecor
            : [...s.ownedDecor, outcome.unlockedDecorId];
          const trackId = outcome.unlockedTapeTrackId as MusicTrackId;
          const nextTracks = s.unlockedTracks.includes(trackId)
            ? s.unlockedTracks
            : [...s.unlockedTracks, trackId];
          const nextOwnedFurn =
            spec?.rewardFurnitureId && !s.layout.ownedFurnitureIds.includes(spec.rewardFurnitureId)
              ? [...s.layout.ownedFurnitureIds, spec.rewardFurnitureId]
              : s.layout.ownedFurnitureIds;
          const firstUnlockedMem = remainingMems[0] ? MEMORIES_BY_ID[remainingMems[0]] : undefined;
          return {
            festivalState: outcome.nextState,
            storyFlags: {
              ...s.storyFlags,
              [STORY_FLAGS.FESTIVAL_FIRST_HELD]: true,
            },
            ownedDecor: nextDecor,
            unlockedTracks: nextTracks,
            layout: {
              ...s.layout,
              ownedFurnitureIds: nextOwnedFurn,
            },
            memoriesUnlocked: nextMemIds,
            activeMemoryToast: firstUnlockedMem ?? s.activeMemoryToast,
            ladderPoints: s.ladderPoints + 12,
            ambienceScore: computeLiveAmbience({
              ...extractGameState(s),
              festivalState: outcome.nextState,
              ownedDecor: nextDecor,
              memoriesUnlocked: nextMemIds,
            }).score,
          };
        });
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(
          `${outcome.festivalName} selesai (${outcome.boardPercent}%)! Tugu Lampu Gang kini Tahap ${outcome.landmarkStageAfter}/6 & hadiah terbuka.`,
          'success'
        );
        return true;
      },

      runNightClassSessionAction: (params) => {
        const state = get();
        const outcome = runNightClassSession(state.classState, {
          studentId: params.studentId,
          approach: params.approach,
          day: state.day,
          accuracy: params.accuracy,
          guidanceChoiceId: params.guidanceChoiceId,
        });
        if (!outcome) {
          SoundEngine.playErrorBuzz();
          get().pushFeedback('Kelas Malam sudah berlangsung 1 sesi hari ini — istirahat dulu ya.', 'info');
          return false;
        }
        SoundEngine.playSuccessTing();
        set((s) => {
          const xpAward = applyXpAward(s.xp, s.level, s.skillPoints, outcome.xpGain);
          const nextFlags = outcome.storyFlagUnlocked
            ? {
                ...s.storyFlags,
                [STORY_FLAGS[outcome.storyFlagUnlocked as keyof typeof STORY_FLAGS]]: true,
              }
            : s.storyFlags;
          const nextFurn =
            outcome.rewardFurnitureId &&
            !s.layout.ownedFurnitureIds.includes(outcome.rewardFurnitureId)
              ? [...s.layout.ownedFurnitureIds, outcome.rewardFurnitureId]
              : s.layout.ownedFurnitureIds;
          const nextWarmth = applySpotWarmth(
            s.neighborhoodWarmth,
            params.studentId === 'stud_bayu' ? 'pos_ronda' : 'kios_fotokopi',
            outcome.gangWarmthGain
          );
          const nextFestival =
            s.festivalState.activeFestivalId && outcome.projectUnlockedId
              ? contributeFestivalBoard(s.festivalState, 12)
              : s.festivalState;
          const nextResearch = awardResearchResources(s.researchState, {
            notesDelta: outcome.newlyGraduated ? 2 : 1,
            branchHint: 'KOMUNITAS',
            seed: s.seed,
            day: s.day,
          }).nextState;

          return {
            classState: outcome.nextState,
            xp: xpAward.nextXp,
            level: xpAward.nextLevel,
            skillPoints: xpAward.nextSkillPoints,
            storyFlags: nextFlags,
            neighborhoodWarmth: nextWarmth,
            festivalState: nextFestival,
            researchState: nextResearch,
            ladderPoints: s.ladderPoints + (outcome.newlyGraduated ? 15 : 5),
            layout: {
              ...s.layout,
              ownedFurnitureIds: nextFurn,
            },
          };
        });
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(outcome.feedbackText, 'success');
        return true;
      },

      runStudentExamSimAction: (studentId) => {
        const state = get();
        const res = runStudentExamSimulation(state.classState, studentId, state.seed, state.day);
        if (res.passed) {
          SoundEngine.playSuccessTing();
        } else {
          SoundEngine.playSwitchClick();
        }
        set((s) => ({
          classState: res.nextState,
          ladderPoints: s.ladderPoints + (res.passed ? 8 : 3),
        }));
        get().refreshAchievements();
        saveStateToLocalStorage(extractGameState(get()));
        get().pushFeedback(res.summary, res.passed ? 'success' : 'info');
        return {
          score: res.score,
          passed: res.passed,
          summary: res.summary,
        };
      },
    }),
    {
      name: STORAGE_KEY,
      version: SAVE_VERSION,
      storage: saveFilePersistStorage,
      partialize: (state) => extractGameState(state),
    }
  )
);
