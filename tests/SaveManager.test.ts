import { afterEach, describe, expect, it, vi } from 'vitest';
import { ECONOMY_BALANCE, SAVE_VERSION, STORAGE_KEY } from '../src/data/balance';
import {
  clearLocalStorageSave,
  computeSaveChecksum,
  createInitialGameState,
  getQuarantinedCorruptSave,
  inspectStoredSaveStatus,
  isCorruptSaveOverwriteBlocked,
  listBackupSlots,
  parseAndValidateSave,
  recordRollingBackup,
  restoreBackupSlot,
  saveStateToLocalStorage,
  serializeSave,
  setCorruptSaveOverwriteBlocked,
} from '../src/engine/SaveManager';
import { saveFilePersistStorage } from '../src/store/useGameStore';

describe('SaveManager', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });
  it('serializes and parses a valid v3 save file cleanly', () => {
    const initial = createInitialGameState(12345);
    initial.day = 8;
    initial.money = 915000;
    initial.phase = 'NIGHT_SHIFT';
    initial.rareParts = 2;
    initial.ownedUpgrades = ['kucing_baut'];
    initial.storyFlags = { Raka_Trusted: true, Sari_ShopThriving: true };
    initial.coffeeBuffDaysRemaining = 2;
    initial.rentPaidDay7 = true;

    const json = serializeSave(initial);
    const result = parseAndValidateSave(json);

    expect(result.ok).toBe(true);
    expect(result.save?.version).toBe(SAVE_VERSION);
    expect(result.save?.state.day).toBe(8);
    expect(result.save?.state.money).toBe(915000);
    expect(result.save?.state.storyFlags.Raka_Trusted).toBe(true);
    expect(result.save?.state.coffeeBuffDaysRemaining).toBe(2);
    expect(result.save?.state.rentPaidDay7).toBe(true);
  });

  it('migrates a v1 save file through v2 to v3 with safe defaults', () => {
    const v1Payload = JSON.stringify({
      version: 1,
      savedAt: '2026-12-01T00:00:00Z',
      state: {
        day: 3,
        phase: 'MORNING_PREP',
        viewMode: 'COUNTER',
        nightSubState: 'COUNTER_IDLE',
        clockMinutes: 0,
        isPaused: false,
        weather: 'DRIZZLE',
        money: 480000,
        debt: 0,
        reputation: 64,
        inventory: {
          solderTin: 8,
          resistor: 2,
          capacitor: 1,
          copperWire: 0,
          icChip: 0,
          batteryBelt: 1,
          scrapPart: 2,
        },
        activeOrders: [],
        selectedOrderId: null,
        queue: [],
        scheduledArrivals: [],
        customers: {},
        settings: {
          zenMode: true,
          volumeMusic: 0.4,
          volumeAmbience: 0.5,
          volumeSfx: 0.6,
          reduceMotion: false,
          highContrast: false,
        },
        seed: 777,
        dailyStats: {
          revenue: 0,
          tips: 0,
          expenses: 0,
          repairsCompleted: 0,
          electricityCost: 0,
        },
        lastHandoverMessage: null,
      },
    });

    const result = parseAndValidateSave(v1Payload);
    expect(result.ok).toBe(true);
    expect(result.save?.version).toBe(SAVE_VERSION);
    expect(result.save?.state.day).toBe(3);
    expect(result.save?.state.money).toBe(480000);
    expect(result.save?.state.reputation).toBe(64);
    expect(result.save?.state.settings.zenMode).toBe(true);
    expect(result.save?.state.settings.qualityLevel).toBe('MEDIUM');
    expect(result.save?.state.focus).toBe(ECONOMY_BALANCE.startingFocus);
    expect(result.save?.state.rareParts).toBe(0);
    expect(result.save?.state.storyFlags).toEqual({});
    expect(result.save?.state.endlessMode).toBe(false);
    expect(result.save?.state.blackoutState.active).toBe(false);
    expect(result.save?.state.seenEndings).toEqual([]);
    expect(result.save?.state.keyBindings.toggleView).toBe('Tab');
    expect(result.save?.state.catState.state).toBe('SLEEP');
    expect(result.save?.state.customers.char_sari?.isMainCast).toBe(true);
    expect(result.save?.state.customers.cust_darma).toBeDefined();
  });

  it('migrates a v2 save file to v4 without losing v2 upgrades or stock', () => {
    const v2Payload = JSON.stringify({
      version: 2,
      savedAt: '2026-12-01T04:00:00Z',
      state: {
        day: 5,
        phase: 'DAILY_LEDGER',
        viewMode: 'COUNTER',
        nightSubState: 'COUNTER_IDLE',
        clockMinutes: 360,
        isPaused: false,
        weather: 'DRIZZLE',
        money: 720000,
        debt: 0,
        reputation: 68,
        focus: 72,
        inventory: {
          solderTin: 12,
          resistor: 4,
          capacitor: 3,
          copperWire: 10,
          icChip: 2,
          batteryBelt: 2,
          scrapPart: 3,
        },
        rareParts: 1,
        marketPriceMultiplier: { resistor: 1.1 },
        marketRumor: 'Rumor pasar',
        ownedUpgrades: ['solder_digital', 'kucing_baut'],
        junkBinItems: [],
        ownedJunkItems: [],
        freeCoffeeUsedTonight: false,
        highPowerToolUsedToday: true,
        icChipBoughtToday: 1,
        shoddyReturnQueue: [],
        activeOrders: [],
        selectedOrderId: null,
        queue: [],
        scheduledArrivals: [],
        customers: {},
        settings: {
          zenMode: false,
          volumeMusic: 0.35,
          volumeAmbience: 0.55,
          volumeSfx: 0.7,
          reduceMotion: false,
          highContrast: false,
        },
        seed: 888,
        dailyStats: {
          revenue: 180000,
          tips: 25000,
          expenses: 40000,
          repairsCompleted: 3,
          electricityCost: 30000,
        },
        lastHandoverMessage: null,
      },
    });

    const result = parseAndValidateSave(v2Payload);
    expect(result.ok).toBe(true);
    expect(result.save?.version).toBe(SAVE_VERSION);
    expect(result.save?.state.day).toBe(5);
    expect(result.save?.state.money).toBe(720000);
    expect(result.save?.state.rareParts).toBe(1);
    expect(result.save?.state.ownedUpgrades).toEqual(['solder_digital', 'kucing_baut']);
    expect(result.save?.state.storyFlags).toEqual({});
    expect(result.save?.state.coffeeBuffDaysRemaining).toBe(0);
    expect(result.save?.state.rentPaidDay7).toBe(false);
    expect(result.save?.state.runStats.totalRepairs).toBe(0);
    expect(result.save?.state.customers.char_k?.isMainCast).toBe(true);
  });

  it('migrates a v3 save file to v4 cleanly', () => {
    const {
      weatherByDay: _wb,
      blackoutState: _bs,
      isWeekendRush: _wr,
      weekendSnackReceived: _ws,
      pendingKStoryId: _pk,
      seenEndings: _se,
      runStats: _rs,
      ...v3Base
    } = createInitialGameState(444);
    v3Base.day = 10;
    v3Base.storyFlags = { Sari_Aware: true };
    const v3Payload = JSON.stringify({
      version: 3,
      savedAt: '2026-12-01T10:00:00Z',
      state: v3Base,
    });
    const res = parseAndValidateSave(v3Payload);
    expect(res.ok).toBe(true);
    expect(res.save?.version).toBe(SAVE_VERSION);
    expect(res.save?.state.storyFlags.Sari_Aware).toBe(true);
    expect(res.save?.state.weatherByDay[10]).toBe('DRIZZLE');
    expect(res.save?.state.pendingKStoryId).toBeNull();
  });

  it('migrates a v4 save file to v5 preserving progress and filling accessibility/cat/tutorial defaults', () => {
    const v5Template = createInitialGameState(999);
    const {
      keyBindings: _kb,
      tutorialProgress: _tp,
      hintsSeen: _hs,
      catState: _cs,
      ...v4Rest
    } = v5Template;

    const v4State = {
      ...v4Rest,
      day: 12,
      money: 1_550_000,
      weather: 'THUNDERSTORM' as const,
      isWeekendRush: true,
      settings: {
        zenMode: false,
        volumeMusic: 0.4,
        volumeAmbience: 0.6,
        volumeSfx: 0.8,
        reduceMotion: true,
        highContrast: true,
      },
    };

    const res = parseAndValidateSave(
      JSON.stringify({
        version: 4,
        savedAt: '2026-12-01T15:00:00Z',
        state: v4State,
      })
    );

    expect(res.ok).toBe(true);
    expect(res.save?.version).toBe(SAVE_VERSION);
    expect(res.save?.state.day).toBe(12);
    expect(res.save?.state.money).toBe(1_550_000);
    expect(res.save?.state.isWeekendRush).toBe(true);
    expect(res.save?.state.settings.reduceMotion).toBe(true);
    expect(res.save?.state.settings.colorMode).toBe('HIGH_CONTRAST');
    expect(res.save?.state.settings.qualityLevel).toBe('MEDIUM');
    expect(res.save?.state.settings.fontMode).toBe('PIXEL');
    expect(res.save?.state.keyBindings.tools).toEqual(['1', '2', '3', '4', '5', '6']);
    expect(res.save?.state.tutorialProgress.completed).toBe(false);
    expect(res.save?.state.hintsSeen).toEqual([]);
    expect(res.save?.state.catState.lastPetNight).toBe(0);
  });

  it('migrates a v5 save file to v6 preserving v5 fields and filling v6 replayability defaults', () => {
    const v6Template = createInitialGameState(1010);
    const {
      flow: _fl,
      xp: _xp,
      level: _lv,
      skillPoints: _sp,
      perks: _pk,
      memoriesUnlocked: _mu,
      achievements: _ac,
      stats: _st,
      decorSlots: _ds,
      ownedDecor: _od,
      unlockedTracks: _ut,
      selectedTrack: _st2,
      difficultyPreset: _dp,
      adaptiveDifficulty: _ad,
      consecutiveBotched: _cb,
      activeNightCardId: _anc,
      lastMorningCardOfferIds: _lmc,
      dailyHistory: _dh,
      dailyShiftState: _dss,
      starsWorkshop: _sw,
      unlockedPrestigeItems: _upi,
      ngPlusCount: _ng,
      microStoriesSeen: _mss,
      telemetryOptIn: _toi,
      telemetryLogs: _tl,
      nightChallengeCount: _ncc,
      ...v5Rest
    } = v6Template;

    const v5State = {
      ...v5Rest,
      day: 11,
      money: 1_240_000,
      runStats: {
        totalRevenue: 980_000,
        totalTips: 120_000,
        masterworkCount: 9,
        totalRepairs: 22,
      },
    };

    const res = parseAndValidateSave(
      JSON.stringify({
        version: 5,
        savedAt: '2026-12-02T00:00:00Z',
        state: v5State,
      })
    );

    expect(res.ok).toBe(true);
    expect(res.save?.version).toBe(SAVE_VERSION);
    expect(res.save?.state.day).toBe(11);
    expect(res.save?.state.level).toBe(1);
    expect(res.save?.state.flow).toBe(0);
    expect(res.save?.state.difficultyPreset).toBe('NORMAL');
    expect(res.save?.state.adaptiveDifficulty).toBe(true);
    expect(res.save?.state.unlockedTracks).toEqual(['hujan_pertama']);
    expect(res.save?.state.stats.totalRepairs).toBe(22);
    expect(res.save?.state.stats.masterworkCount).toBe(9);
  });

  it('rejects malformed JSON strings', () => {
    const result = parseAndValidateSave('{broken json');
    expect(result.ok).toBe(false);
    expect(result.error).toBeTruthy();
  });

  it('rejects saves missing required fields or with invalid phase', () => {
    const badPhase = JSON.stringify({
      version: 3,
      savedAt: '2026-12-01T00:00:00Z',
      state: {
        ...createInitialGameState(),
        phase: 'UNKNOWN_PHASE',
      },
    });
    const res1 = parseAndValidateSave(badPhase);
    expect(res1.ok).toBe(false);

    const missingInventory = JSON.stringify({
      version: 3,
      savedAt: '2026-12-01T00:00:00Z',
      state: {
        day: 1,
        money: 100000,
        reputation: 50,
        clockMinutes: 0,
        phase: 'MORNING_PREP',
      },
    });
    const res2 = parseAndValidateSave(missingInventory);
    expect(res2.ok).toBe(false);
  });

  it('rejects saves from a future version', () => {
    const future = JSON.stringify({
      version: SAVE_VERSION + 5,
      savedAt: '2026-12-01T00:00:00Z',
      state: createInitialGameState(),
    });
    const res = parseAndValidateSave(future);
    expect(res.ok).toBe(false);
  });

  it('migrates a v6 save cleanly to v7 with Phase 6 defaults', () => {
    const template = createInitialGameState(7777);
    const {
      modulesSeen: _ms,
      variantsSeen: _vs,
      masteryStars: _mst,
      masteryStats: _mstat,
      practiceRecords: _pr,
      varietyHistory: _vh,
      mutatorsEnabled: _me,
      adaptiveModuleDifficulty: _amd,
      moduleConsecutiveResults: _mcr,
      toolSkins: _ts,
      dailyPracticeXpDate: _dpd,
      dailyPracticeXpEarned: _dpe,
      moduleTelemetry: _mt,
      ...v6State
    } = template;

    const res = parseAndValidateSave(
      JSON.stringify({
        version: 6,
        savedAt: '2026-12-02T00:00:00Z',
        state: {
          ...v6State,
          day: 9,
          money: 640_000,
        },
      })
    );

    expect(res.ok).toBe(true);
    expect(res.save?.version).toBe(SAVE_VERSION);
    expect(res.save?.state.day).toBe(9);
    expect(res.save?.state.modulesSeen).toEqual([]);
    expect(res.save?.state.variantsSeen).toEqual([]);
    expect(res.save?.state.masteryStars).toEqual({});
    expect(res.save?.state.practiceRecords).toEqual({});
    expect(res.save?.state.varietyHistory).toEqual([]);
    expect(res.save?.state.mutatorsEnabled).toBe(true);
    expect(res.save?.state.adaptiveModuleDifficulty).toBe(true);
    expect(res.save?.state.moduleTelemetry).toEqual({});
  });

  it('migrates a v7 save cleanly to v8 with Phase 7 world, crafting, and radio defaults', () => {
    const template = createInitialGameState(8888);
    const {
      interviewHistory: _ih,
      guessStats: _gs,
      marketState: _ms,
      vendorMissions: _vm,
      vendorAffinity: _va,
      blueprintsUnlocked: _bu,
      craftedItems: _ci,
      craftedAlbumIds: _cai,
      displayShelf: _ds,
      displaySoldTonight: _dst,
      activeCraftBuffIds: _acb,
      giftsGivenHistory: _ggh,
      activeNightEventId: _anei,
      activeNightEventStage: _anes,
      activeNightEventOutcomeText: _aneot,
      nightEventsShownTonight: _nest,
      nightEventHistory: _neh,
      lastNightEventId: _lnei,
      neighborhoodWarmth: _nw,
      gangInteractionsToday: _git,
      radioState: _rs,
      internState: _is,
      seasonsProgress: _sp,
      cosmeticsUnlocked: _cu,
      equippedCosmetics: _ec,
      toolLayout: _tl,
      featureTelemetry: _ft,
      ...v7State
    } = template;

    const res = parseAndValidateSave(
      JSON.stringify({
        version: 7,
        savedAt: '2026-12-07T10:00:00Z',
        state: {
          ...v7State,
          day: 11,
          money: 980_000,
          modulesSeen: ['SOLDERING', 'REFLOW'],
        },
      })
    );

    expect(res.ok).toBe(true);
    expect(res.save?.version).toBe(SAVE_VERSION);
    expect(res.save?.state.day).toBe(11);
    expect(res.save?.state.money).toBe(980_000);
    expect(res.save?.state.modulesSeen).toEqual(['SOLDERING', 'REFLOW']);
    expect(res.save?.state.blueprintsUnlocked).toEqual([
      'bp_radio_kristal',
      'bp_lampu_kaleng',
      'bp_speaker_kardus',
    ]);
    expect(res.save?.state.neighborhoodWarmth.kedai_sari).toBe(1);
    expect(res.save?.state.internState.name).toBe('Dimas');
    expect(res.save?.state.toolLayout).toHaveLength(6);
    expect(res.save?.state.guessStats.correctGuesses).toBe(0);
    expect(res.save?.state.featureTelemetry.craftedCount).toBe(0);
  });

  it('supports chained migration directly from legacy v1 save up to v9', () => {
    const v1Minimal = {
      day: 3,
      phase: 'NIGHT_SHIFT',
      viewMode: 'COUNTER',
      nightSubState: 'COUNTER_IDLE',
      clockMinutes: 60,
      isPaused: false,
      weather: 'DRIZZLE',
      money: 412_000,
      debt: 0,
      reputation: 58,
      inventory: {
        solderTin: 9,
        resistor: 2,
        capacitor: 2,
        copperWire: 4,
        icChip: 1,
        batteryBelt: 2,
        scrapPart: 1,
      },
      activeOrders: [],
      selectedOrderId: null,
      queue: [],
      scheduledArrivals: [],
      seed: 1999,
      settings: {
        zenMode: true,
        volumeMusic: 0.4,
        volumeAmbience: 0.5,
        volumeSfx: 0.6,
        reduceMotion: true,
        highContrast: false,
      },
    };

    const res = parseAndValidateSave(
      JSON.stringify({
        version: 1,
        savedAt: '2026-11-01T00:00:00Z',
        state: v1Minimal,
      })
    );

    expect(res.ok).toBe(true);
    expect(res.save?.version).toBe(SAVE_VERSION);
    expect(res.save?.state.money).toBe(412_000);
    expect(res.save?.state.settings.zenMode).toBe(true);
    expect(res.save?.state.customers.char_sari.isMainCast).toBe(true);
    expect(res.save?.state.cosmeticsUnlocked.length).toBeGreaterThanOrEqual(4);
    expect(res.save?.state.radioState.stationId).toBe('GANG_FM');
    expect(res.save?.state.activeCommissions).toEqual([]);
    expect(res.save?.state.tapesOwned).toEqual([]);
    expect(res.save?.state.activeTapeId).toBeNull();
    expect(res.save?.state.mailbox.items).toEqual([]);
    expect(res.save?.state.featureTelemetry.commissionsCompleted).toBe(0);
  });

  it('migrates v8 save to v9 cleanly while preserving existing fields and setting Fase 8 defaults', () => {
    const template = createInitialGameState(9191);
    const {
      activeCommissions: _ac,
      commissionHistory: _ch,
      tapesOwned: _to,
      activeTapeId: _ati,
      tapeGiftHistory: _tgh,
      tapeTasteKnown: _ttk,
      mailbox: _mb,
      lettersAlbum: _la,
      postcardsCollected: _pc,
      ...v8State
    } = template;

    const res = parseAndValidateSave(
      JSON.stringify({
        version: 8,
        savedAt: '2026-12-08T10:00:00Z',
        state: {
          ...v8State,
          day: 12,
          money: 1_125_000,
          blueprintsUnlocked: ['bp_radio_kristal'],
        },
      })
    );

    expect(res.ok).toBe(true);
    expect(res.save?.version).toBe(SAVE_VERSION);
    expect(res.save?.state.day).toBe(12);
    expect(res.save?.state.money).toBe(1_125_000);
    expect(res.save?.state.blueprintsUnlocked).toEqual(['bp_radio_kristal']);
    expect(res.save?.state.activeCommissions).toEqual([]);
    expect(res.save?.state.commissionHistory).toEqual([]);
    expect(res.save?.state.tapesOwned).toEqual([]);
    expect(res.save?.state.activeTapeId).toBeNull();
    expect(res.save?.state.mailbox).toEqual({
      items: [],
      unreadIds: [],
      scheduledDeliveries: [],
      deliveredLetterIds: [],
    });
    expect(res.save?.state.lettersAlbum).toEqual([]);
    expect(res.save?.state.postcardsCollected).toEqual([]);
    expect(res.save?.state.featureTelemetry.tapesCreated).toBe(0);
    expect(res.save?.state.featureTelemetry.lettersReceived).toBe(0);
  });

  it('migrates save v9 -> v10 with default Fase 9 fields intact', () => {
    const base = createInitialGameState();
    const {
      heirlooms: _h,
      activeHeirloomIds: _ah,
      heirloomVaultIds: _hv,
      etalaseHeirloomIds: _eh,
      heirloomStageDoneMorningDay: _hd,
      scenarioRecords: _sr,
      unlockedScenarioChapters: _uc,
      activeScenarioRunId: _as,
      personalRecords: _pr,
      ghostIndex: _gi,
      ghostSettings: _gs,
      closingRitualEnabled: _cr,
      lastClosingLines: _lc,
      ...v9State
    } = base;
    const raw = JSON.stringify({
      version: 9,
      savedAt: '2026-12-09T00:00:00.000Z',
      state: v9State,
    });
    const res = parseAndValidateSave(raw);
    expect(res.ok).toBe(true);
    expect(res.save?.version).toBe(SAVE_VERSION);
    expect(res.save?.state.heirlooms).toEqual({});
    expect(res.save?.state.activeHeirloomIds).toEqual([]);
    expect(res.save?.state.unlockedScenarioChapters).toEqual([1]);
    expect(res.save?.state.ghostSettings).toEqual({
      enabled: true,
      showTrail: true,
      mode: 'BEST',
    });
    expect(res.save?.state.closingRitualEnabled).toBe(true);
    expect(res.save?.state.lastClosingLines).toEqual([]);
    expect(res.save?.state.featureTelemetry.heirloomStagesDone).toBe(0);
    expect(res.save?.state.featureTelemetry.closingRitualsWatched).toBe(0);
  });

  it('chains save v1 -> v10 cleanly without dropping defaults', () => {
    const raw = JSON.stringify({
      version: 1,
      savedAt: '2026-01-01T00:00:00.000Z',
      state: {
        day: 4,
        money: 150000,
        reputation: 65,
        clockMinutes: 0,
        phase: 'MORNING_PREP',
        inventory: {
          solderTin: 5,
          resistor: 2,
          capacitor: 2,
          copperWire: 1,
          icChip: 0,
          batteryBelt: 1,
          scrapPart: 2,
        },
      },
    });
    const res = parseAndValidateSave(raw);
    expect(res.ok).toBe(true);
    expect(res.save?.version).toBe(SAVE_VERSION);
    expect(res.save?.state.day).toBe(4);
    expect(res.save?.state.money).toBe(150000);
    expect(res.save?.state.unlockedScenarioChapters).toEqual([1]);
    expect(res.save?.state.ghostIndex).toEqual({});
    expect(res.save?.state.shopTheme).toBe('AMBER_KLASIK');
    expect(res.save?.state.activeTargets).toEqual([]);
    expect(res.save?.state.ladderPoints).toBe(0);
    expect(res.save?.state.momenBersama.triggeredIds).toEqual([]);
  });

  it('migrates save v10 -> v11 with safe Fase 10 defaults', () => {
    const base = createInitialGameState(9011);
    const {
      shopTheme: _st,
      ambienceScore: _as,
      lastOrderCleanliness: _lc,
      activeTargets: _at,
      offeredTargetIds: _ot,
      completedTargetsTotal: _ct,
      ladderPoints: _lp,
      featureUnlocksSeen: _fu,
      masteryXp: _mx,
      equippedTechniques: _et,
      secretVariantsFound: _sv,
      momentumStreak: _ms,
      workshopStyle: _ws,
      workshopStyleRanks: _wr,
      toolLoadouts: _tl,
      unlockedToolMods: _um,
      momenBersama: _mb,
      crossScenesSeen: _cs,
      reactionHistory: _rh,
      wargaTetapVisited: _wt,
      epilogCache: _ec,
      priceHistory: _ph,
      backupSlotsMeta: _bm,
      ...v10State
    } = base;
    const raw = JSON.stringify({
      version: 10,
      savedAt: '2026-12-10T00:00:00.000Z',
      state: v10State,
    });
    const res = parseAndValidateSave(raw);
    expect(res.ok).toBe(true);
    expect(res.save?.version).toBe(SAVE_VERSION);
    expect(res.save?.state.shopTheme).toBe('AMBER_KLASIK');
    expect(res.save?.state.ambienceScore).toBe(38);
    expect(res.save?.state.ladderPoints).toBe(0);
    expect(res.save?.state.workshopStyle).toBeNull();
    expect(res.save?.state.settings.gameSpeed).toBe(1);
    expect(res.save?.state.settings.autoCompleteEnabled).toBe(false);
  });

  it('validates integrity checksums, maintains 3 rolling backup slots, detects corrupt save in Safe Mode, and restores 1-click', () => {
    const mem: Record<string, string> = {};
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => mem[k] ?? null,
      setItem: (k: string, v: string) => {
        mem[k] = v;
      },
      removeItem: (k: string) => {
        delete mem[k];
      },
    });

    // Save 4 phase changes -> max 3 rolling slots preserved (newest first)
    for (const [day, phase] of [
      [1, 'MORNING_PREP'],
      [1, 'NIGHT_SHIFT'],
      [1, 'DAILY_LEDGER'],
      [2, 'MORNING_PREP'],
    ] as const) {
      const s = createInitialGameState(333);
      s.day = day;
      s.phase = phase;
      s.money = 300_000 + day * 50_000;
      saveStateToLocalStorage(s);
    }

    const slots = listBackupSlots();
    expect(slots).toHaveLength(3);
    expect(slots[0].day).toBe(2);
    expect(slots[0].phase).toBe('MORNING_PREP');

    // Tampered checksum rejected cleanly
    const goodJson = serializeSave(createInitialGameState(444));
    const parsedGood = JSON.parse(goodJson) as { state: { money: number }; checksum: string };
    expect(parsedGood.checksum).toBe(computeSaveChecksum(JSON.stringify(parsedGood.state)));
    parsedGood.state.money = 999_999_999;
    const tampered = parseAndValidateSave(JSON.stringify(parsedGood));
    expect(tampered.ok).toBe(false);
    expect(tampered.checksumMismatch).toBe(true);

    // Corrupt primary save -> inspectStoredSaveStatus triggers Safe Mode without wiping backups
    mem[STORAGE_KEY] = '{BROKEN_JSON_SAVE';
    const safeCheck = inspectStoredSaveStatus();
    expect(safeCheck.status).toBe('CORRUPT');
    expect(safeCheck.backupSlots).toHaveLength(3);

    // Pre-migration explicit backup + 1-click restore from rolling slot #2
    recordRollingBackup(createInitialGameState(444), 'Manual Pre-Test');
    const restored = restoreBackupSlot(1);
    expect(restored.ok).toBe(true);
    expect(inspectStoredSaveStatus().status).toBe('OK');
  });

  it('prevents Zustand persist setItem from overwriting corrupt save while Safe Mode is unresolved and records Pre-Migrasi backup on old STORAGE_KEY saves', () => {
    setCorruptSaveOverwriteBlocked(false);
    const mem: Record<string, string> = {};
    vi.stubGlobal('localStorage', {
      getItem: (k: string) => mem[k] ?? null,
      setItem: (k: string, v: string) => {
        mem[k] = v;
      },
      removeItem: (k: string) => {
        delete mem[k];
      },
    });

    // 1. Seed backup valid + primary save rusak di STORAGE_KEY
    const goodState = createInitialGameState(555);
    goodState.day = 6;
    goodState.money = 610_000;
    recordRollingBackup(goodState, 'H6 · MORNING_PREP');
    const corruptPayload = '{"version":11,"state":"CORRUPT"}';
    mem[STORAGE_KEY] = corruptPayload;

    // Zustand rehydrate getItem gagal validasi -> wajib memblokir overwrite & mengkarantina
    const loaded = saveFilePersistStorage.getItem(STORAGE_KEY);
    expect(loaded).toBeNull();
    expect(isCorruptSaveOverwriteBlocked()).toBe(true);
    expect(getQuarantinedCorruptSave()).toBe(corruptPayload);

    // Simulasi mutasi setting atau autosave saat Safe Mode terbuka -> STORAGE_KEY tidak boleh tertimpa!
    const dummyFresh = createInitialGameState(111);
    saveFilePersistStorage.setItem(STORAGE_KEY, { state: dummyFresh, version: SAVE_VERSION });
    expect(saveStateToLocalStorage(dummyFresh)).toBe(false);
    expect(mem[STORAGE_KEY]).toBe(corruptPayload);

    // Restore dari slot backup #1 -> guard terbuka kembali dan karantina dibersihkan
    const res = restoreBackupSlot(1);
    expect(res.ok).toBe(true);
    expect(isCorruptSaveOverwriteBlocked()).toBe(false);
    expect(getQuarantinedCorruptSave()).toBeNull();
    expect(inspectStoredSaveStatus().status).toBe('OK');

    // 2. Uji backup Pre-Migrasi otomatis ketika STORAGE_KEY berisi save versi lama (v10)
    clearLocalStorageSave();
    delete mem['midnight_solder_backup_slots_v1'];
    const base10 = createInitialGameState(778);
    base10.day = 4;
    const {
      shopTheme: _st,
      ambienceScore: _as,
      lastOrderCleanliness: _lc,
      activeTargets: _at,
      offeredTargetIds: _ot,
      completedTargetsTotal: _ct,
      ladderPoints: _lp,
      featureUnlocksSeen: _fu,
      masteryXp: _mx,
      equippedTechniques: _et,
      secretVariantsFound: _sv,
      momentumStreak: _ms,
      workshopStyle: _ws,
      workshopStyleRanks: _wr,
      toolLoadouts: _tl,
      unlockedToolMods: _um,
      momenBersama: _mb,
      crossScenesSeen: _cs,
      reactionHistory: _rh,
      wargaTetapVisited: _wt,
      epilogCache: _ec,
      priceHistory: _ph,
      backupSlotsMeta: _bm,
      ...v10Body
    } = base10;
    const v10Json = JSON.stringify({
      version: 10,
      savedAt: '2026-12-10T00:00:00.000Z',
      state: v10Body,
    });
    mem[STORAGE_KEY] = v10Json;

    const migratedItem = saveFilePersistStorage.getItem(STORAGE_KEY);
    expect(migratedItem && 'state' in migratedItem).toBe(true);
    if (migratedItem && 'state' in migratedItem) {
      expect(migratedItem.version).toBe(SAVE_VERSION);
      expect(migratedItem.state.day).toBe(4);
      expect(migratedItem.state.weeklyHistory).toEqual([]);
      expect(migratedItem.state.easterEggsFound).toEqual([]);
    }
    const backupSlotsAfterMigrate = listBackupSlots();
    expect(backupSlotsAfterMigrate[0]?.reason).toBe('Pre-Migrasi v10');
    expect(backupSlotsAfterMigrate[0]?.payloadJson).toBe(v10Json);
    setCorruptSaveOverwriteBlocked(false);
  });

  it('migrates save v12 -> v13 cleanly preserving Fase 11 data and populating Fase 12 defaults', () => {
    const base = createInitialGameState(12013);
    const {
      activeCases: _ac,
      casesSolved: _cs,
      detectiveXp: _dx,
      detectiveRank: _dr,
      lastCaseOfferDay: _lc,
      rivalState: _rs,
      exhibitionState: _es,
      photoAlbum: _pa,
      skyEventsSeen: _se,
      activeSkyEventId: _as,
      lastSkyEventDay: _ls,
      brewState: _bs,
      bautEvolution: _be,
      ...v12Body
    } = base;

    const raw = JSON.stringify({
      version: 12,
      savedAt: '2026-12-16T20:00:00.000Z',
      state: {
        ...v12Body,
        day: 11,
        easterEggsFound: ['egg_neon_pulse'],
        weeklyHistory: [],
      },
    });
    const res = parseAndValidateSave(raw);
    expect(res.ok).toBe(true);
    expect(res.save?.version).toBe(SAVE_VERSION);
    expect(res.save?.state.day).toBe(11);
    expect(res.save?.state.easterEggsFound).toEqual(['egg_neon_pulse']);
    expect(res.save?.state.neighborhoodWarmth.bengkel_jarot).toBe(0);
    expect(res.save?.state.activeCases).toEqual([]);
    expect(res.save?.state.detectiveRank).toBe(1);
    expect(res.save?.state.rivalState.seasonTitle).toBe('NONE');
    expect(res.save?.state.exhibitionState.exhibitionsHeld).toBe(0);
    expect(res.save?.state.photoAlbum).toEqual([]);
    expect(res.save?.state.brewState.recipesUnlocked).toEqual(['KOPI_TUBRUK']);
    expect(res.save?.state.bautEvolution.personality).toBe('PEMALAS');
  });

  it('migrates save v13 -> v14 cleanly populating Fase 13 defaults without data loss', () => {
    const base = createInitialGameState(13014);
    const {
      dayPhase: _dp,
      layout: _ly,
      examState: _ex,
      nightGuestState: _ng,
      ...v13Body
    } = base;

    const raw = JSON.stringify({
      version: 13,
      savedAt: '2026-12-17T20:00:00.000Z',
      state: {
        ...v13Body,
        day: 12,
        level: 4,
        ownedDecor: ['decor_bantal_baut', 'decor_monstera_jendela'],
        decorSlots: { FLOOR: 'decor_bantal_baut', WINDOW: 'decor_monstera_jendela' },
        ownedUpgrades: ['kucing_baut'],
      },
    });
    const res = parseAndValidateSave(raw);
    expect(res.ok).toBe(true);
    expect(res.save?.version).toBe(SAVE_VERSION);
    expect(res.save?.state.day).toBe(12);
    expect(res.save?.state.dayPhase.slotsMax).toBe(4);
    expect(res.save?.state.layout.unlockedRooms).toEqual(['RUANG_DEPAN', 'RUANG_BELAKANG']);
    expect(res.save?.state.layout.ownedFurnitureIds).toContain('furn_bantal_baut');
    expect(res.save?.state.layout.ownedFurnitureIds).toContain('furn_monstera_jendela');
    expect(res.save?.state.layout.ownedFurnitureIds).toContain('furn_kasur_baut');
    expect(res.save?.state.layout.placements.length).toBeGreaterThanOrEqual(3);
    expect(res.save?.state.examState.records).toEqual({});
    expect(res.save?.state.nightGuestState.guestsMetIds).toEqual([]);

    // Verifikasi tata letak rusak / bertumpuk dibersihkan otomatis tanpa kehilangan ownedFurnitureIds
    const corruptedLayoutSave = JSON.stringify({
      version: 14,
      savedAt: '2026-12-18T00:00:00.000Z',
      state: {
        ...base,
        ownedDecor: ['decor_poster_hujan'],
        layout: {
          ...base.layout,
          ownedFurnitureIds: ['furn_poster_hujan', 'furn_meja_aux_solder'],
          placements: [
            { uid: 'bad_1', furnitureId: 'furn_poster_hujan', roomId: 'RUANG_DEPAN', x: 99, y: 99, rotation: 0 },
            { uid: 'bad_2', furnitureId: 'furn_meja_aux_solder', roomId: 'RUANG_DEPAN', x: 0, y: 5, rotation: 0 },
          ],
        },
      },
    });
    const cleanedRes = parseAndValidateSave(corruptedLayoutSave);
    expect(cleanedRes.ok).toBe(true);
    expect(cleanedRes.save?.state.layout.ownedFurnitureIds).toContain('furn_poster_hujan');
    expect(cleanedRes.save?.state.layout.ownedFurnitureIds).toContain('furn_meja_aux_solder');
    expect(cleanedRes.save?.state.layout.placements).toEqual([]);
  });

  it('migrates save v14 -> v15 cleanly populating Fase 14 defaults and clamping UI preferences', () => {
    const base = createInitialGameState(14015);
    const {
      researchState: _rs,
      festivalState: _fs,
      classState: _cs,
      ...v14Body
    } = base;

    const raw = JSON.stringify({
      version: 14,
      savedAt: '2026-12-18T21:00:00.000Z',
      state: {
        ...v14Body,
        day: 10,
        money: 950_000,
        settings: {
          ...v14Body.settings,
          uiDensity: 'INVALID_DENSITY',
          uiScale: 3.5,
          hudPins: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
        },
      },
    });
    const res = parseAndValidateSave(raw);
    expect(res.ok).toBe(true);
    expect(SAVE_VERSION).toBe(15);
    expect(res.save?.version).toBe(15);
    expect(res.save?.state.day).toBe(10);
    expect(res.save?.state.money).toBe(950_000);
    expect(res.save?.state.settings.uiDensity).toBe('STANDAR');
    expect(res.save?.state.settings.uiScale).toBe(1.5);
    expect(res.save?.state.settings.hudPins).toHaveLength(6);
    expect(res.save?.state.researchState.unlockedNodeIds).toEqual([]);
    expect(res.save?.state.researchState.larasArcStage).toBe(0);
    expect(res.save?.state.festivalState.landmarkStage).toBe(0);
    expect(res.save?.state.festivalState.scheduledNextDay).toBe(7);
    expect(Object.keys(res.save?.state.classState.students ?? {})).toEqual([
      'stud_dimas',
      'stud_sinta',
      'stud_bayu',
      'stud_nisa',
    ]);
  });
});
