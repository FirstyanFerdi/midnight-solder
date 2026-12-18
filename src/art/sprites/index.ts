import { SpriteDefinition } from '../SpriteFactory';
import { CAT_BAUT_SPRITE } from './catSprites';
import {
  MAIN_CHARACTER_SPRITES,
  MAIN_PORTRAIT_SPRITES,
} from './characterSprites';
import {
  JAROT_CHARACTER_SPRITES,
  JAROT_PORTRAIT_SPRITES,
} from './jarotSprites';
import {
  TEGUH_CHARACTER_SPRITES,
  TEGUH_PORTRAIT_SPRITES,
} from './teguhAndNightSprites';
import { COUNTER_SPRITES } from './counterSprites';
import { CRAFT_SPRITES } from './craftSprites';
import { DECOR_SPRITES } from './decorSprites';
import { DEVICE_SPRITES } from './deviceSprites';
import { FOUNDATION_SPRITES } from './foundationSprites';
import { GENERIC_CHARACTER_SPRITES } from './genericCustomerSprites';
import { WORKBENCH_SPRITES } from './workbenchSprites';

export const ALL_SPRITES: readonly SpriteDefinition[] = [
  ...FOUNDATION_SPRITES,
  ...COUNTER_SPRITES,
  ...CRAFT_SPRITES,
  ...WORKBENCH_SPRITES,
  ...DECOR_SPRITES,
  CAT_BAUT_SPRITE,
  ...MAIN_CHARACTER_SPRITES,
  ...MAIN_PORTRAIT_SPRITES,
  ...JAROT_CHARACTER_SPRITES,
  ...JAROT_PORTRAIT_SPRITES,
  ...TEGUH_CHARACTER_SPRITES,
  ...TEGUH_PORTRAIT_SPRITES,
  ...GENERIC_CHARACTER_SPRITES,
  ...DEVICE_SPRITES,
];

export {
  CAT_BAUT_SPRITE,
  COUNTER_SPRITES,
  CRAFT_SPRITES,
  DECOR_SPRITES,
  DEVICE_SPRITES,
  FOUNDATION_SPRITES,
  GENERIC_CHARACTER_SPRITES,
  MAIN_CHARACTER_SPRITES,
  MAIN_PORTRAIT_SPRITES,
  JAROT_CHARACTER_SPRITES,
  JAROT_PORTRAIT_SPRITES,
  TEGUH_CHARACTER_SPRITES,
  TEGUH_PORTRAIT_SPRITES,
  WORKBENCH_SPRITES,
};
