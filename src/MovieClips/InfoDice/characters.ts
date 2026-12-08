import defaultConfig from './infodice.config.json';
import type { InfoDiceConfig, InfoDiceFaceConfig } from './types';

export interface InfoDiceCardItem {
  id: string;
  title: string;
  wLabel: string;
  question: string;
  product: string;
  subheader: string;
  body: string;
  image?: string;
  bgHex: string;
}

export const DEFAULT_INFO_DICE_CONFIG: InfoDiceConfig = {
  appName: defaultConfig.appName,
  faces: defaultConfig.faces as InfoDiceFaceConfig[],
};

export function configToCards(config: InfoDiceConfig): readonly InfoDiceCardItem[] {
  return config.faces.map((face) => ({
    id: face.id,
    title: face.title,
    wLabel: face.chipLabel,
    question: face.title,
    product: config.appName,
    subheader: face.subtitle,
    body: face.body,
    image: face.icon,
    bgHex: config.backgroundColor ?? '#3858E9',
  }));
}

export const INFO_DICE_CARDS: readonly InfoDiceCardItem[] = configToCards(
  DEFAULT_INFO_DICE_CONFIG,
);
