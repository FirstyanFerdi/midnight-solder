import { SpriteDefinition } from '../SpriteFactory';
import {
  MAIN_CHARACTER_SPRITES,
  MAIN_PORTRAIT_SPRITES,
} from './characterSprites';
import { COUNTER_SPRITES } from './counterSprites';
import { FOUNDATION_SPRITES } from './foundationSprites';
import { GENERIC_CHARACTER_SPRITES } from './genericCustomerSprites';

export const ALL_SPRITES: readonly SpriteDefinition[] = [
  ...FOUNDATION_SPRITES,
  ...COUNTER_SPRITES,
  ...MAIN_CHARACTER_SPRITES,
  ...MAIN_PORTRAIT_SPRITES,
  ...GENERIC_CHARACTER_SPRITES,
];

export {
  COUNTER_SPRITES,
  FOUNDATION_SPRITES,
  GENERIC_CHARACTER_SPRITES,
  MAIN_CHARACTER_SPRITES,
  MAIN_PORTRAIT_SPRITES,
};
