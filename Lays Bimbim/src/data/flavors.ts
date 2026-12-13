export interface Flavor {
  id: string;
  index: string;
  name: string;
  shortName: string;
  tagline: string;
  description: string;
  price: number;
  weight: string;
  heatLevel: number; // 0 to 5
  crunchRating: string;
  primaryColor: string;
  secondaryColor: string;
  foilHighlight: string;
  bgDark: string;
  bgLight: string;
  cardBg: string;
  accentText: string;
  badgeText: string;
}

export const FLAVORS: Flavor[] = [
  {
    id: 'flamin-hot',
    index: '01',
    name: "FLAMIN' HOT",
    shortName: "Flamin' Hot",
    tagline: 'Ignite the crunch.',
    description:
      'Paper-thin golden potatoes dusted with fiery cayenne, chili pepper, and a bold tangy finish.',
    price: 2.49,
    weight: '184g / 6.5 oz',
    heatLevel: 5,
    crunchRating: '9.8',
    primaryColor: '#C8102E',
    secondaryColor: '#6B0715',
    foilHighlight: '#FF4B3E',
    bgDark: '#4D0711',
    bgLight: '#1A0205',
    cardBg: '#C8102E',
    accentText: '#FFD200',
    badgeText: 'MAX HEAT',
  },
  {
    id: 'classic',
    index: '02',
    name: 'CLASSIC',
    shortName: 'Classic',
    tagline: 'Pure golden perfection.',
    description:
      'Farm-grown potatoes, kettle-sliced thin, cooked in pure sunflower oil, and kissed with sea salt.',
    price: 2.49,
    weight: '184g / 6.5 oz',
    heatLevel: 0,
    crunchRating: '9.6',
    primaryColor: '#E8B800',
    secondaryColor: '#9E7300',
    foilHighlight: '#FFE854',
    bgDark: '#423000',
    bgLight: '#1C1400',
    cardBg: '#F4C400',
    accentText: '#111111',
    badgeText: 'ORIGINAL',
  },
  {
    id: 'sour-cream-onion',
    index: '03',
    name: 'SOUR CREAM & ONION',
    shortName: 'Sour Cream & Onion',
    tagline: 'Creamy, zesty, timeless.',
    description:
      'Cool cultured sour cream balanced with garden-fresh green onion and savory herb notes.',
    price: 2.49,
    weight: '184g / 6.5 oz',
    heatLevel: 0,
    crunchRating: '9.4',
    primaryColor: '#1B8A4B',
    secondaryColor: '#0A4723',
    foilHighlight: '#3BD179',
    bgDark: '#0A3B1E',
    bgLight: '#041A0D',
    cardBg: '#1F9652',
    accentText: '#E9FFE8',
    badgeText: 'FAN FAVORITE',
  },
  {
    id: 'barbecue',
    index: '04',
    name: 'BARBECUE',
    shortName: 'Barbecue',
    tagline: 'Smoky sweet backyard heat.',
    description:
      'Hickory smoke, brown sugar molasses, and tangy tomato spice layered onto every crisp ridge.',
    price: 2.49,
    weight: '184g / 6.5 oz',
    heatLevel: 2,
    crunchRating: '9.5',
    primaryColor: '#B83214',
    secondaryColor: '#5C1405',
    foilHighlight: '#F05932',
    bgDark: '#3D1006',
    bgLight: '#170602',
    cardBg: '#C83B1B',
    accentText: '#FFE4B5',
    badgeText: 'SMOKY',
  },
  {
    id: 'salt-vinegar',
    index: '05',
    name: 'SALT & VINEGAR',
    shortName: 'Salt & Vinegar',
    tagline: 'Sharp, electric tang.',
    description:
      'Crisp malt vinegar zing paired with flaky sea salt for a mouth-watering editorial bite.',
    price: 2.49,
    weight: '184g / 6.5 oz',
    heatLevel: 1,
    crunchRating: '9.9',
    primaryColor: '#0077C8',
    secondaryColor: '#003B6B',
    foilHighlight: '#35A7FF',
    bgDark: '#002F57',
    bgLight: '#001529',
    cardBg: '#0082D9',
    accentText: '#E0F4FF',
    badgeText: 'EXTRA TANG',
  },
  {
    id: 'cheddar-sour-cream',
    index: '06',
    name: 'CHEDDAR & SOUR CREAM',
    shortName: 'Cheddar & Sour Cream',
    tagline: 'Rich aged cheddar melt.',
    description:
      'Sharp aged Vermont-style cheddar folded into velvety sour cream over ruffled golden chips.',
    price: 2.49,
    weight: '184g / 6.5 oz',
    heatLevel: 0,
    crunchRating: '9.7',
    primaryColor: '#D96B00',
    secondaryColor: '#733200',
    foilHighlight: '#FF9824',
    bgDark: '#4A2200',
    bgLight: '#1E0D00',
    cardBg: '#E37409',
    accentText: '#FFF3D6',
    badgeText: 'CHEDDAR',
  },
  {
    id: 'all-dressed',
    index: '07',
    name: 'ALL DRESSED',
    shortName: 'All Dressed',
    tagline: 'Every bold note in one.',
    description:
      'Sweet barbecue, tangy vinegar, savory onion, and sour cream colliding in one cult-classic bag.',
    price: 2.49,
    weight: '184g / 6.5 oz',
    heatLevel: 2,
    crunchRating: '9.8',
    primaryColor: '#6D2891',
    secondaryColor: '#360F4D',
    foilHighlight: '#A44CD6',
    bgDark: '#36114B',
    bgLight: '#160621',
    cardBg: '#7A2FA1',
    accentText: '#F6E5FF',
    badgeText: 'CULT CLASSIC',
  },
  {
    id: 'honey-bbq',
    index: '08',
    name: 'HONEY BBQ',
    shortName: 'Honey BBQ',
    tagline: 'Golden wildflower glaze.',
    description:
      'Smooth wildflower honey sweetness balanced with toasted garlic and mild smokehouse spice.',
    price: 2.49,
    weight: '184g / 6.5 oz',
    heatLevel: 1,
    crunchRating: '9.3',
    primaryColor: '#C97B18',
    secondaryColor: '#693B04',
    foilHighlight: '#F7A93B',
    bgDark: '#472804',
    bgLight: '#1D1001',
    cardBg: '#D4841C',
    accentText: '#FFF4DE',
    badgeText: 'SWEET HEAT',
  },
];

export const HERO_FLAVORS = FLAVORS.slice(0, 7);

export interface StoryChapter {
  number: string;
  eyebrow: string;
  title: string;
  italicAccent: string;
  body: string;
  metricLabel: string;
  metricStart: number;
  metricEnd: number;
  metricUnit: string;
}

export const STORY_CHAPTERS: StoryChapter[] = [
  {
    number: '01',
    eyebrow: 'NITROGEN-SEALED FOIL',
    title: 'BUILT TO',
    italicAccent: 'Protect',
    body: 'Every bag is flushed with food-grade nitrogen to cushion the fragile golden slices and lock out humidity until the exact second you tear it open.',
    metricLabel: 'CUSHION PRESSURE',
    metricStart: 12.0,
    metricEnd: 18.4,
    metricUnit: 'kPa',
  },
  {
    number: '02',
    eyebrow: 'SINGLE-ORIGIN HARVEST',
    title: 'IT STARTS',
    italicAccent: 'in the Soil',
    body: 'Every chip begins as a whole russet-style potato, harvested at peak starch density from family farms and washed in cold spring water within 24 hours.',
    metricLabel: 'HARVEST WINDOW',
    metricStart: 18.4,
    metricEnd: 24.0,
    metricUnit: 'HRS',
  },
  {
    number: '03',
    eyebrow: 'PRECISION BLADE',
    title: 'CUT',
    italicAccent: 'Paper-Thin',
    body: 'Sliced to 1.35 millimeters—thin enough to blister into translucent gold in seconds, yet sturdy enough to carry maximum seasoning.',
    metricLabel: 'SLICE GAUGE',
    metricStart: 24.0,
    metricEnd: 1.35,
    metricUnit: 'MM',
  },
  {
    number: '04',
    eyebrow: 'THE SIGNATURE BURST',
    title: "FLAMIN'",
    italicAccent: 'Hot',
    body: 'Hot out of the kettle, tumbled in our signature crimson spice cloud, and sealed at peak crunch. Tear open 60+ grams of pure kinetic flavor.',
    metricLabel: 'CHIPS PER BAG',
    metricStart: 1.35,
    metricEnd: 60.4,
    metricUnit: 'CHIPS',
  },
];

export interface FaqItem {
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    question: 'Should I buy these or just read about them?',
    answer:
      'Both. Every bag in our 8-flavor lineup is crafted for maximum acoustic crunch and visual drama. Build a 3-Pack to save $1.49 and taste the contrast yourself.',
  },
  {
    question: 'Which flavor should I try first?',
    answer:
      "Start with Flamin' Hot if you crave high-voltage cayenne heat, or All Dressed if you want sweet barbecue, tangy vinegar, and savory onion in a single bite.",
  },
  {
    question: 'How do I keep an open bag crunchy?',
    answer:
      'Press out excess air, fold the top crimp down twice, and seal with a clip. Storing in a cool, dry pantry preserves that fresh-kettle snap for up to 5 days.',
  },
  {
    question: 'Where can I find allergen information?',
    answer:
      'Classic, Barbecue, and Salt & Vinegar are naturally dairy-free. Sour Cream & Onion and Cheddar & Sour Cream contain milk ingredients. Full panels are printed on the back of every 3D bag.',
  },
  {
    question: 'Is this an official Lay’s website?',
    answer:
      'This is an independent Awwwards-style 3D editorial concept project built with React Three Fiber, GSAP ScrollTrigger, Lenis, and Framer Motion.',
  },
];

export const THREE_PACK_PRICE = 5.98;
export const THREE_PACK_SAVINGS = 1.49;
