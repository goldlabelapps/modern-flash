import { InfoDice } from './InfoDice';

export { InfoDice } from './InfoDice';
export { InfoDiceLogo } from './InfoDiceLogo';
export type { InfoDiceLogoProps } from './InfoDiceLogo';
export {
  DieStage as InfoDieStage,
  DIE_FACE_CARDS as INFO_DIE_FACE_CARDS,
} from './DieStage';
export {
  INFO_DICE_CARDS,
  DEFAULT_INFO_DICE_CONFIG,
  configToCards,
} from './characters';
export type { InfoDiceCardItem } from './characters';
export type {
  DieStageHandle as InfoDieStageHandle,
  DieStageProps as InfoDieStageProps,
} from './DieStage';
export type {
  InfoDiceConfig,
  InfoDiceFaceConfig,
  InfoDiceMode,
  InfoDiceProps,
  InfoDiceState,
} from './types';
export default InfoDice;
