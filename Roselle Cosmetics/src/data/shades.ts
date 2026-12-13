export type LipFinish = 'Velvet' | 'Satin' | 'Gloss';

export interface LipShade {
  id: string;
  code: string;
  name: string;
  subtitle: string;
  collection: string;
  finish: LipFinish;
  hex: string;
  highlightHex: string;
  shadowHex: string;
  caseHex: string;
  caseHighlightHex: string;
  price: number;
  discountPercent: number;
  museName: string;
  museRole: string;
  museQuote: string;
  museImageUrl: string;
  lipImageUrl: string;
  badge?: string;
}

export const SHADE_FINISHES: readonly LipFinish[] = ['Velvet', 'Satin', 'Gloss'] as const;

export const FINISH_DESCRIPTIONS: Record<LipFinish, string> = {
  Velvet: 'Soft-focus matte with plush cashmere comfort',
  Satin: 'Luminous silk-touch pigment with supple hydration',
  Gloss: 'Mirror-glazed cushion shine with sheer-to-rich build',
};

export const STAMP_PHOTO_URL =
  'https://images.pexels.com/photos/33469107/pexels-photo-33469107.jpeg?auto=compress&cs=tinysrgb&w=900';

export const VELVET_STAGE_PHOTO_URL =
  'https://images.pexels.com/photos/7290642/pexels-photo-7290642.jpeg?auto=compress&cs=tinysrgb&w=1200';

export const ROSELLE_SHADES: LipShade[] = [
  {
    id: 'crimson-velvet',
    code: 'N° 01',
    name: 'Crimson Velvet',
    subtitle: 'Signature Couture Red',
    collection: 'Maison Velvet',
    finish: 'Velvet',
    hex: '#9E1B32',
    highlightHex: '#CF425A',
    shadowHex: '#590A18',
    caseHex: '#7A0A1E',
    caseHighlightHex: '#B01835',
    price: 38,
    discountPercent: 30,
    museName: 'Camille Laurent',
    museRole: 'Parisian Opera Soloist',
    museQuote: 'One stroke feels like an evening curtain rising.',
    museImageUrl:
      'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?auto=format&fit=crop&w=900&q=85',
    lipImageUrl:
      'https://images.pexels.com/photos/7290642/pexels-photo-7290642.jpeg?auto=compress&cs=tinysrgb&w=900',
    badge: 'Bestseller',
  },
  {
    id: 'cherry-kiss',
    code: 'N° 02',
    name: 'Cherry Kiss',
    subtitle: 'Lacquered Rouge Glaze',
    collection: 'Laque de Rose',
    finish: 'Gloss',
    hex: '#E61C64',
    highlightHex: '#FF6EA1',
    shadowHex: '#8C0938',
    caseHex: '#D81B60',
    caseHighlightHex: '#F55C94',
    price: 34,
    discountPercent: 30,
    museName: 'Maya Lin',
    museRole: 'Editorial Film Director',
    museQuote: 'Glass-like brilliance without a whisper of weight.',
    museImageUrl:
      'https://images.unsplash.com/photo-1581244159991-e7ea0633ff00?auto=format&fit=crop&w=900&q=85',
    lipImageUrl:
      'https://images.pexels.com/photos/29736899/pexels-photo-29736899/free-photo-of-close-up-of-red-lips-making-a-fish-face.jpeg?auto=compress&cs=tinysrgb&w=900',
    badge: 'Iconic',
  },
  {
    id: 'rosewood-satin',
    code: 'N° 03',
    name: 'Rosewood Satin',
    subtitle: 'Warm Cashmere Mauve',
    collection: 'Atelier Silk',
    finish: 'Satin',
    hex: '#E83A56',
    highlightHex: '#FF7D92',
    shadowHex: '#94182D',
    caseHex: '#D62445',
    caseHighlightHex: '#F55D78',
    price: 36,
    discountPercent: 15,
    museName: 'Elena Rostova',
    museRole: 'Principal Choreographer',
    museQuote: 'Effortless warmth from morning rehearsal to midnight.',
    museImageUrl:
      'https://images.unsplash.com/photo-1520529277867-dbf8c5e0b340?auto=format&fit=crop&w=900&q=85',
    lipImageUrl:
      'https://images.unsplash.com/photo-1631214499500-2e34edcaccfe?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'noir-bordeaux',
    code: 'N° 04',
    name: 'Noir Bordeaux',
    subtitle: 'Deep Cellar Berry',
    collection: 'Maison Velvet',
    finish: 'Velvet',
    hex: '#6B0F36',
    highlightHex: '#9E2457',
    shadowHex: '#38051B',
    caseHex: '#590B2C',
    caseHighlightHex: '#8C1D4B',
    price: 40,
    discountPercent: 20,
    museName: 'Sora Takahashi',
    museRole: 'Contemporary Sculptor',
    museQuote: 'Dramatic depth softened into pure velvet.',
    museImageUrl:
      'https://images.pexels.com/photos/35274739/pexels-photo-35274739/free-photo-of-artistic-portrait-with-creative-makeup.jpeg?auto=compress&cs=tinysrgb&w=900',
    lipImageUrl:
      'https://images.pexels.com/photos/7810603/pexels-photo-7810603.jpeg?auto=compress&cs=tinysrgb&w=900',
    badge: 'Limited',
  },
  {
    id: 'champagne-petal',
    code: 'N° 05',
    name: 'Champagne Petal',
    subtitle: 'Blushed Tea Rose',
    collection: 'Atelier Silk',
    finish: 'Satin',
    hex: '#E888B5',
    highlightHex: '#FFC2DF',
    shadowHex: '#A64D77',
    caseHex: '#DE82AE',
    caseHighlightHex: '#F5B3D3',
    price: 36,
    discountPercent: 10,
    museName: 'Isabelle Vance',
    museRole: 'Architectural Critic',
    museQuote: 'A poetic neutral that catches candlelight.',
    museImageUrl:
      'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?auto=format&fit=crop&w=900&q=85',
    lipImageUrl:
      'https://images.pexels.com/photos/33469107/pexels-photo-33469107.jpeg?auto=compress&cs=tinysrgb&w=900',
  },
  {
    id: 'glazed-amarena',
    code: 'N° 06',
    name: 'Glazed Amarena',
    subtitle: 'Syrup Plum Lacquer',
    collection: 'Laque de Rose',
    finish: 'Gloss',
    hex: '#D4177A',
    highlightHex: '#FF5CB0',
    shadowHex: '#7A0843',
    caseHex: '#C2136E',
    caseHighlightHex: '#ED4CA0',
    price: 35,
    discountPercent: 20,
    museName: 'Nadia Kovač',
    museRole: 'Cellist & Composer',
    museQuote: 'Rich as crushed berries, bright as stage lights.',
    museImageUrl:
      'https://images.unsplash.com/photo-1581244159991-e7ea0633ff00?auto=format&fit=crop&w=900&q=85',
    lipImageUrl:
      'https://images.pexels.com/photos/29736899/pexels-photo-29736899/free-photo-of-close-up-of-red-lips-making-a-fish-face.jpeg?auto=compress&cs=tinysrgb&w=900',
  },
  {
    id: 'vintage-garnet',
    code: 'N° 07',
    name: 'Vintage Garnet',
    subtitle: 'Heirloom Brick Ruby',
    collection: 'Maison Velvet',
    finish: 'Velvet',
    hex: '#C25BA8',
    highlightHex: '#EB96D6',
    shadowHex: '#752962',
    caseHex: '#B8529E',
    caseHighlightHex: '#DE87C8',
    price: 42,
    discountPercent: 25,
    museName: 'Claire Moreau',
    museRole: 'Rare Book Archivist',
    museQuote: 'Timeless pigment inspired by gilded bindings.',
    museImageUrl:
      'https://images.unsplash.com/photo-1520529277867-dbf8c5e0b340?auto=format&fit=crop&w=900&q=85',
    lipImageUrl:
      'https://images.pexels.com/photos/7290642/pexels-photo-7290642.jpeg?auto=compress&cs=tinysrgb&w=900',
  },
  {
    id: 'terracotta-rose',
    code: 'N° 08',
    name: 'Terracotta Rose',
    subtitle: 'Sunlit Sienna Petal',
    collection: 'Maison Velvet',
    finish: 'Velvet',
    hex: '#C94B43',
    highlightHex: '#F07D75',
    shadowHex: '#78221C',
    caseHex: '#AD3932',
    caseHighlightHex: '#D9645D',
    price: 38,
    discountPercent: 15,
    museName: 'Sofia Alvarez',
    museRole: 'Botanical Illustrator',
    museQuote: 'Earthy, warm, and impossibly soft on the lips.',
    museImageUrl:
      'https://images.pexels.com/photos/35274739/pexels-photo-35274739/free-photo-of-artistic-portrait-with-creative-makeup.jpeg?auto=compress&cs=tinysrgb&w=900',
    lipImageUrl:
      'https://images.unsplash.com/photo-1631214499500-2e34edcaccfe?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'ruby-syrup',
    code: 'N° 09',
    name: 'Ruby Syrup',
    subtitle: 'Crystal Scarlet Tint',
    collection: 'Laque de Rose',
    finish: 'Gloss',
    hex: '#E8536B',
    highlightHex: '#FF94A6',
    shadowHex: '#942236',
    caseHex: '#D4425B',
    caseHighlightHex: '#F2798E',
    price: 34,
    discountPercent: 25,
    museName: 'Aria Kim',
    museRole: 'Avant-Garde Milliner',
    museQuote: 'Playful luminosity in a single sculpted swipe.',
    museImageUrl:
      'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?auto=format&fit=crop&w=900&q=85',
    lipImageUrl:
      'https://images.pexels.com/photos/7810603/pexels-photo-7810603.jpeg?auto=compress&cs=tinysrgb&w=900',
  },
  {
    id: 'hot-flamingo',
    code: 'N° 10',
    name: 'Hot Flamingo',
    subtitle: 'Electric Neon Coral',
    collection: 'Laque de Rose',
    finish: 'Gloss',
    hex: '#F2296F',
    highlightHex: '#FF7AA8',
    shadowHex: '#9C0E40',
    caseHex: '#E01E63',
    caseHighlightHex: '#FF669B',
    price: 36,
    discountPercent: 30,
    museName: 'Lina Moreau',
    museRole: 'Parisian Fashion Stylist',
    museQuote: 'Unapologetic radiance that lights up every room.',
    museImageUrl:
      'https://images.unsplash.com/photo-1581244159991-e7ea0633ff00?auto=format&fit=crop&w=900&q=85',
    lipImageUrl:
      'https://images.pexels.com/photos/29736899/pexels-photo-29736899/free-photo-of-close-up-of-red-lips-making-a-fish-face.jpeg?auto=compress&cs=tinysrgb&w=900',
    badge: 'Trending',
  },
  {
    id: 'coral-crush',
    code: 'N° 11',
    name: 'Coral Crush',
    subtitle: 'Sun-Kissed Apricot Rouge',
    collection: 'Atelier Silk',
    finish: 'Satin',
    hex: '#F05B56',
    highlightHex: '#FF9894',
    shadowHex: '#A12723',
    caseHex: '#E34B46',
    caseHighlightHex: '#FF8580',
    price: 34,
    discountPercent: 30,
    museName: 'Chloe Bernard',
    museRole: 'Art Gallery Curator',
    museQuote: 'Effortless summer warmth suspended in pure silk.',
    museImageUrl:
      'https://images.unsplash.com/photo-1520529277867-dbf8c5e0b340?auto=format&fit=crop&w=900&q=85',
    lipImageUrl:
      'https://images.unsplash.com/photo-1631214499500-2e34edcaccfe?auto=format&fit=crop&w=900&q=85',
  },
  {
    id: 'berry-noir',
    code: 'N° 12',
    name: 'Berry Noir',
    subtitle: 'Midnight Mulberry Stain',
    collection: 'Maison Velvet',
    finish: 'Velvet',
    hex: '#780D3E',
    highlightHex: '#B02564',
    shadowHex: '#3D031D',
    caseHex: '#630831',
    caseHighlightHex: '#9E1B56',
    price: 40,
    discountPercent: 30,
    museName: 'Yuki Sato',
    museRole: 'Avant-Garde Pianist',
    museQuote: 'Velvet midnight depth with a whisper of plum.',
    museImageUrl:
      'https://images.pexels.com/photos/35274739/pexels-photo-35274739/free-photo-of-artistic-portrait-with-creative-makeup.jpeg?auto=compress&cs=tinysrgb&w=900',
    lipImageUrl:
      'https://images.pexels.com/photos/7290642/pexels-photo-7290642.jpeg?auto=compress&cs=tinysrgb&w=900',
    badge: 'Runway',
  },
  {
    id: 'rose-petal',
    code: 'N° 13',
    name: 'Rose Petal',
    subtitle: 'Soft Cashmere Blossom',
    collection: 'Atelier Silk',
    finish: 'Satin',
    hex: '#E68CB2',
    highlightHex: '#FFC4DC',
    shadowHex: '#A14D71',
    caseHex: '#DB7DA5',
    caseHighlightHex: '#F7B0CE',
    price: 26,
    discountPercent: 30,
    museName: 'Margot Delacroix',
    museRole: 'Couture Textile Designer',
    museQuote: 'Delicate as silk organza against bare skin.',
    museImageUrl:
      'https://images.unsplash.com/photo-1616683693504-3ea7e9ad6fec?auto=format&fit=crop&w=900&q=85',
    lipImageUrl:
      'https://images.pexels.com/photos/33469107/pexels-photo-33469107.jpeg?auto=compress&cs=tinysrgb&w=900',
  },
  {
    id: 'scarlet-silk',
    code: 'N° 14',
    name: 'Scarlet Silk',
    subtitle: 'Classic Opera Vermilion',
    collection: 'Maison Velvet',
    finish: 'Velvet',
    hex: '#B81428',
    highlightHex: '#EA4458',
    shadowHex: '#6B0713',
    caseHex: '#9E0F21',
    caseHighlightHex: '#D43145',
    price: 38,
    discountPercent: 25,
    museName: 'Amélie Garnier',
    museRole: 'Ballet Principal',
    museQuote: 'Bold Parisian scarlet that never fades under spotlights.',
    museImageUrl:
      'https://images.unsplash.com/photo-1581244159991-e7ea0633ff00?auto=format&fit=crop&w=900&q=85',
    lipImageUrl:
      'https://images.pexels.com/photos/7810603/pexels-photo-7810603.jpeg?auto=compress&cs=tinysrgb&w=900',
  },
  {
    id: 'fig-glaze',
    code: 'N° 15',
    name: 'Fig Glaze',
    subtitle: 'Spiced Honey Plum',
    collection: 'Laque de Rose',
    finish: 'Gloss',
    hex: '#9E2B4B',
    highlightHex: '#D95B7E',
    shadowHex: '#591125',
    caseHex: '#87213E',
    caseHighlightHex: '#C4496C',
    price: 35,
    discountPercent: 20,
    museName: 'Zara Kouri',
    museRole: 'Editorial Photographer',
    museQuote: 'Luminous spiced fig with a mirror-gloss finish.',
    museImageUrl:
      'https://images.unsplash.com/photo-1520529277867-dbf8c5e0b340?auto=format&fit=crop&w=900&q=85',
    lipImageUrl:
      'https://images.pexels.com/photos/29736899/pexels-photo-29736899/free-photo-of-close-up-of-red-lips-making-a-fish-face.jpeg?auto=compress&cs=tinysrgb&w=900',
  },
];

export function getDiscountedPrice(shade: LipShade): number {
  if (shade.discountPercent <= 0) return shade.price;
  return Math.round(shade.price * (1 - shade.discountPercent / 100));
}
