import { SpriteDefinition } from '../SpriteFactory';
import { COUNTER_SPRITES } from './counterSprites';
import { FOUNDATION_SPRITES } from './foundationSprites';

export const ALL_SPRITES: readonly SpriteDefinition[] = [
  ...FOUNDATION_SPRITES,
  ...COUNTER_SPRITES,
];

export { COUNTER_SPRITES, FOUNDATION_SPRITES };
