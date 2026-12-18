export const STORY_FLAGS = {
  HENDRA_LEGAL: 'Hendra_Legal',
  HENDRA_OLD_FREQ: 'Hendra_OldFreq',
  MIRA_DISCOUNT: 'Mira_Discount',
  MIRA_CROSSOVER_HEARD: 'Mira_CrossoverHeard',
  RAKA_TRUSTED: 'Raka_Trusted',
  SARI_SHOP_THRIVING: 'Sari_ShopThriving',
  SARI_AWARE: 'Sari_Aware',
  SARI_ALLIANCE: 'SariAlliance',
  K_RESPECTED: 'K_Respected',
  K_COPIED_DATA: 'K_CopiedData',
  K_TRUSTED_HIGH: 'K_TrustedHigh',
  SARI_EXTRA_INTERVIEW: 'Sari_ExtraInterview',
  HENDRA_EXTRA_INTERVIEW: 'Hendra_ExtraInterview',
  MIRA_EXTRA_INTERVIEW: 'Mira_ExtraInterview',
  RAKA_EXTRA_INTERVIEW: 'Raka_ExtraInterview',
  K_EXTRA_INTERVIEW: 'K_ExtraInterview',
  DIMAS_ARC_1_SEEN: 'Dimas_Arc1Seen',
  DIMAS_ARC_2_SEEN: 'Dimas_Arc2Seen',
  DIMAS_ARC_3_SEEN: 'Dimas_Arc3Seen',
  SEASON_PASAR_MALAM_DONE: 'Season_PasarMalamDone',
  SEASON_MATI_LAMPU_DONE: 'Season_MatiLampuDone',
  SEASON_HUJAN_ABADI_DONE: 'Season_HujanAbadiDone',
  COMM_SARI_1: 'Comm_Sari_1',
  COMM_SARI_2: 'Comm_Sari_2',
  COMM_HENDRA_1: 'Comm_Hendra_1',
  COMM_HENDRA_2: 'Comm_Hendra_2',
  COMM_MIRA_1: 'Comm_Mira_1',
  COMM_MIRA_2: 'Comm_Mira_2',
  COMM_RAKA_1: 'Comm_Raka_1',
  COMM_RAKA_2: 'Comm_Raka_2',
  COMM_K_1: 'Comm_K_1',
  COMM_K_2: 'Comm_K_2',
  HENDRA_CUSTOM_TAPE_RADIO: 'Hendra_CustomTapeRadio',
  HENDRA_SULTAN_GIFTED: 'Hendra_SultanGifted',
  // Momen Bersama (15 adegan after-hours)
  MOMEN_SARI_1: 'Momen_Sari_1',
  MOMEN_SARI_2: 'Momen_Sari_2',
  MOMEN_SARI_3: 'Momen_Sari_3',
  MOMEN_HENDRA_1: 'Momen_Hendra_1',
  MOMEN_HENDRA_2: 'Momen_Hendra_2',
  MOMEN_HENDRA_3: 'Momen_Hendra_3',
  MOMEN_MIRA_1: 'Momen_Mira_1',
  MOMEN_MIRA_2: 'Momen_Mira_2',
  MOMEN_MIRA_3: 'Momen_Mira_3',
  MOMEN_RAKA_1: 'Momen_Raka_1',
  MOMEN_RAKA_2: 'Momen_Raka_2',
  MOMEN_RAKA_3: 'Momen_Raka_3',
  MOMEN_K_1: 'Momen_K_1',
  MOMEN_K_2: 'Momen_K_2',
  MOMEN_K_3: 'Momen_K_3',
  // 6 Adegan Silang (Crossover)
  CROSS_SARI_HENDRA: 'Cross_Sari_Hendra',
  CROSS_MIRA_RAKA: 'Cross_Mira_Raka',
  CROSS_HENDRA_K: 'Cross_Hendra_K',
  CROSS_SARI_MIRA: 'Cross_Sari_Mira',
  CROSS_RAKA_K: 'Cross_Raka_K',
  CROSS_GANG_ENSEMBLE: 'Cross_Gang_Ensemble',
  // Fase 12: Bang Jarot (Rival Ramah) & Kasus Misteri
  JAROT_MET: 'Jarot_Met',
  JAROT_ARC_1_DONE: 'Jarot_Arc1Done',
  JAROT_ARC_2_DONE: 'Jarot_Arc2Done',
  JAROT_ARC_3_DONE: 'Jarot_Arc3Done',
  JAROT_RIVAL_RESPECT: 'Jarot_RivalRespect',
  CASE_COLD_UNLOCKED: 'Case_ColdUnlocked',
  // Fase 13: Pak Haji Teguh, Keliling Gang & Jam Hantu
  TEGUH_MET: 'Teguh_Met',
  TEGUH_ARC_1_DONE: 'Teguh_Arc1Done',
  TEGUH_ARC_2_DONE: 'Teguh_Arc2Done',
  DAY_FIRST_DELIVERY: 'Day_FirstDelivery',
  NIGHT_GUEST_SEEN: 'NightGuest_Seen',
} as const;

export type StoryFlag = (typeof STORY_FLAGS)[keyof typeof STORY_FLAGS];

export const ALL_STORY_FLAGS: ReadonlySet<string> = new Set<string>(
  Object.values(STORY_FLAGS)
);

export function isRegisteredStoryFlag(flag: string): flag is StoryFlag {
  return ALL_STORY_FLAGS.has(flag);
}
