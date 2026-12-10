import type { InfoDiceCardItem } from '../InfoDice/characters';

import fullSpectrumCloudsImg from './assets/products/D620004.webp';
import nebulaMistImg from './assets/products/nebula-mist-thc-mouth-spray-10ml-1000mg-trio-upright.webp';
import gelatoImg from './assets/products/D620038.webp';
import bottleRocketzImg from './assets/products/bottle-rocketz-cola-bottle-thc-gummies-1.webp';
import cherryPieImg from './assets/products/budbuddies-cherry-pie-flower-main.webp';
import liquidHighImg from './assets/products/D629912.webp';

export interface BudBuddiesProductCard extends InfoDiceCardItem {
  ctaUrl: string;
  ctaLabel: string;
}

export const BUDBUDDIES_PRODUCTS: readonly BudBuddiesProductCard[] = [
  {
    id: 'full-spectrum-clouds',
    title: 'Full Spectrum Clouds: Ultra Smooth Pulls (Mellow High)',
    wLabel: 'Vape',
    question: 'Full Spectrum Clouds: Ultra Smooth Pulls (Mellow High)',
    product: 'BudBuddies',
    subheader: 'Ultra Smooth Pulls (Mellow High)',
    body: 'Fruit-first vape with ultra-smooth pulls for long, easy nights in.',
    image: fullSpectrumCloudsImg,
    bgHex: '#2D1936',
    ctaUrl: 'https://budbuddies.cc/product/fullspectrum-clouds/bud/listingslab/',
    ctaLabel: 'Buy now',
  },
  {
    id: 'nebula-mist',
    title: 'Nebula Mist THC Mouth Spray (10ml, 1000mg)',
    wLabel: 'Spray',
    question: 'Nebula Mist THC Mouth Spray (10ml, 1000mg)',
    product: 'BudBuddies',
    subheader: '10ml · 1000mg Full-Spectrum RSO',
    body: 'Full-spectrum RSO spray · ~70 sprays · ~15mg per spray · zero faff dosing.',
    image: nebulaMistImg,
    bgHex: '#2D1936',
    ctaUrl: 'https://budbuddies.cc/product/nebula-mist/bud/listingslab/',
    ctaLabel: 'Buy now',
  },
  {
    id: 'gelato',
    title: 'Gelato: Premium Strain, Sweet, Fruity & Potent',
    wLabel: 'Flower',
    question: 'Gelato: Premium Strain, Sweet, Fruity & Potent',
    product: 'BudBuddies',
    subheader: "UK's 2nd Favourite",
    body: "UK's 2nd Favourite. Sweet, fruity and potent premium strain.",
    image: gelatoImg,
    bgHex: '#2D1936',
    ctaUrl: 'https://budbuddies.cc/product/gelato-2/bud/listingslab/',
    ctaLabel: 'Buy now',
  },
  {
    id: 'bottle-rocketz',
    title: 'Bottle Rocketz: Cola & Cherry Bottle THC Gummies',
    wLabel: 'Gummies',
    question: 'Bottle Rocketz: Cola & Cherry Bottle THC Gummies (5 x 90mg, 450mg)',
    product: 'BudBuddies',
    subheader: '5 x 90mg · 450mg Total',
    body: 'Classic cherry-cola bottle sweets with a heavier BudBuddies dose, 5 glossy gummies, 90mg each, 450mg total.',
    image: bottleRocketzImg,
    bgHex: '#2D1936',
    ctaUrl: 'https://budbuddies.cc/product/bottle-rocketz/bud/listingslab/',
    ctaLabel: 'Buy now',
  },
  {
    id: 'cherry-pie',
    title: 'Cherry Pie: Cali Cherry Royalty',
    wLabel: 'Flower',
    question: 'Cherry Pie: Cali Cherry Royalty, Dark Berry Glaze, Sweet Spice Finish',
    product: 'BudBuddies',
    subheader: 'Granddaddy Purple x F1 Durban',
    body: 'A California heritage hybrid with Granddaddy Purple x F1 Durban roots, known for sweet-sour cherry aromatics, dark berry depth, warm pastry notes and a distinctive earthy-spiced finish.',
    image: cherryPieImg,
    bgHex: '#2D1936',
    ctaUrl: 'https://budbuddies.cc/product/cherry-pie/bud/listingslab/',
    ctaLabel: 'Buy now',
  },
  {
    id: 'liquid-high',
    title: 'Liquid High RSO: Big Calm, Tiny Drops',
    wLabel: 'RSO Oil',
    question: 'Liquid High RSO: Big Calm, Tiny Drops',
    product: 'BudBuddies',
    subheader: 'RSO Oil 900mg (1ml)',
    body: 'RSO Oil 900mg (1ml). Big calm in tiny drops.',
    image: liquidHighImg,
    bgHex: '#2D1936',
    ctaUrl: 'https://budbuddies.cc/product/liquid-high/bud/listingslab/',
    ctaLabel: 'Buy now',
  },
];
