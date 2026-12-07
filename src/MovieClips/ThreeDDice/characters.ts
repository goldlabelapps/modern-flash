import bikerImg from './assets/characters/biker.svg';
import chixImg from './assets/characters/chix.svg';
import hippyImg from './assets/characters/hippy.svg';
import mummaImg from './assets/characters/mumma.svg';
import punkImg from './assets/characters/punk.svg';
import rockerImg from './assets/characters/rocker.svg';

export interface ThreeDDiceCardItem {
  id: string;
  title: string;
  wLabel: string;
  question: string;
  product: string;
  subheader: string;
  body: string;
  image: string;
  bgHex: string;
}

export const THREE_D_DICE_CARDS: readonly ThreeDDiceCardItem[] = [
  {
    id: 'biker',
    title: 'Biker',
    wLabel: 'What',
    question: 'What is Modern Flash?',
    product: 'Modern Flash',
    subheader: 'A vector SVG Flash engine for React, Next.js, and WordPress.',
    body: 'Modern Flash revives the classic Flash stage and MovieClip model using open web standards. Animations run as crisp, resolution-independent SVG driven by GSAP timelines and Web Audio synthesis.',
    image: bikerImg,
    bgHex: '#0F172A',
  },
  {
    id: 'chix',
    title: 'Chix',
    wLabel: 'How',
    question: 'How does it work?',
    product: 'Modern Flash',
    subheader: 'GSAP ActionScript timelines compiled into standalone SWF modules.',
    body: 'Each MovieClip pairs vector SVG geometry with GSAP spring physics and synthesised sound effects. Vite compiles movies into isolated .swf.js bundles that mount inside a Shadow DOM <flash-player> tag.',
    image: chixImg,
    bgHex: '#1E1B4B',
  },
  {
    id: 'hippy',
    title: 'Hippy',
    wLabel: 'Where',
    question: 'Where does it run?',
    product: 'Modern Flash',
    subheader: 'Anywhere modern browsers run, with zero host CSS leakage.',
    body: 'Drop it into React and Next.js as an ESM package, embed <flash-player> across plain HTML, Astro, Vue, or Svelte, or load it directly inside WordPress via the mwp-flash plugin.',
    image: hippyImg,
    bgHex: '#064E3B',
  },
  {
    id: 'mumma',
    title: 'Mumma',
    wLabel: 'Who',
    question: 'Who is it for?',
    product: 'Modern Flash',
    subheader: 'Engineers and builders tired of sluggish, scrolling pages.',
    body: 'Built by Goldlabel° under the MIT licence for front-end developers, creative technologists, and WordPress teams who want deterministic, 60fps interactive stages without proprietary plugins.',
    image: mummaImg,
    bgHex: '#3B0764',
  },
  {
    id: 'punk',
    title: 'Punk',
    wLabel: 'Why',
    question: 'Why does it exist?',
    product: 'Modern Flash',
    subheader: 'To kill passive doom-scrolling and bloated raster video.',
    body: 'Classic Flash gave the web edge-to-edge stages, snappy timelines, and tactile feedback. Modern Flash brings that zero-scroll craft back in lightweight, accessible, open-source code.',
    image: punkImg,
    bgHex: '#450A0A',
  },
  {
    id: 'rocker',
    title: 'Rocker',
    wLabel: 'When',
    question: 'When do you use it?',
    product: 'Modern Flash',
    subheader: 'Whenever a static hero or scrolling feed falls short.',
    body: 'Use it for interactive product explainers, brand idents, playable UI demos, and prompt-driven motion scenes. Override headlines, links, and themes dynamically at runtime without recompiling.',
    image: rockerImg,
    bgHex: '#111827',
  },
];
