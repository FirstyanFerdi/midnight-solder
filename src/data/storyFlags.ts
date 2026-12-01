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
} as const;

export type StoryFlag = (typeof STORY_FLAGS)[keyof typeof STORY_FLAGS];

export const ALL_STORY_FLAGS: ReadonlySet<string> = new Set<string>(
  Object.values(STORY_FLAGS)
);

export function isRegisteredStoryFlag(flag: string): flag is StoryFlag {
  return ALL_STORY_FLAGS.has(flag);
}
