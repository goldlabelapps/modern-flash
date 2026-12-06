import bikerImg from './assets/characters/biker.svg';
import chixImg from './assets/characters/chix.svg';
import hippyImg from './assets/characters/hippy.svg';
import mummaImg from './assets/characters/mumma.svg';
import punkImg from './assets/characters/punk.svg';
import rockerImg from './assets/characters/rocker.svg';

export interface ThreeDDiceCardItem {
  id: string;
  title: string;
  subheader: string;
  image: string;
  bgHex: string;
}

export const THREE_D_DICE_CARDS: readonly ThreeDDiceCardItem[] = [
  {
    id: 'biker',
    title: 'Biker',
    subheader: 'Leather. Chrome. Open Road.',
    image: bikerImg,
    bgHex: '#0F172A',
  },
  {
    id: 'chix',
    title: 'Chix',
    subheader: 'Sharp. Bold. Unstoppable.',
    image: chixImg,
    bgHex: '#1E1B4B',
  },
  {
    id: 'hippy',
    title: 'Hippy',
    subheader: 'Peace. Groove. Free Spirit.',
    image: hippyImg,
    bgHex: '#064E3B',
  },
  {
    id: 'mumma',
    title: 'Mumma',
    subheader: 'Heart. Warmth. Backbone.',
    image: mummaImg,
    bgHex: '#3B0764',
  },
  {
    id: 'punk',
    title: 'Punk',
    subheader: 'Loud. Raw. Defiant.',
    image: punkImg,
    bgHex: '#450A0A',
  },
  {
    id: 'rocker',
    title: 'Rocker',
    subheader: 'Riffs. Volume. Encore.',
    image: rockerImg,
    bgHex: '#111827',
  },
];
