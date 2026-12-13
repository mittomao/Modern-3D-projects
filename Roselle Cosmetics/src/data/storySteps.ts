export interface StoryStep {
  id: string;
  eyebrow: string;
  title: string;
  italicAccent: string;
  description: string;
  shadeId: string;
  highlightNote: string;
}

export const LIPSTICK_STORY_STEPS: StoryStep[] = [
  {
    id: 'dressed-in-gold',
    eyebrow: '01 / Architecture',
    title: 'Dressed in',
    italicAccent: 'Gold',
    description:
      'Sculpted in brushed champagne brass with a weighted magnetic closure. Every Roselle case rests cool in the palm like an heirloom jewel.',
    shadeId: 'crimson-velvet',
    highlightNote: 'Weighted Magnetic Case',
  },
  {
    id: 'one-twist',
    eyebrow: '02 / Precision',
    title: 'One',
    italicAccent: 'Twist',
    description:
      'A whisper-smooth metallic collar glides upward with zero friction, revealing the engraved Roselle crest and bespoke angled bullet.',
    shadeId: 'crimson-velvet',
    highlightNote: 'Precision Brass Collar',
  },
  {
    id: 'cherry-kiss',
    eyebrow: '03 / Pigment',
    title: 'Cherry',
    italicAccent: 'Kiss',
    description:
      'Micro-milled Parisian pigments saturate in a single effortless pass—delivering cushiony fullness without feathering or drag.',
    shadeId: 'cherry-kiss',
    highlightNote: 'Single-Stroke Saturation',
  },
  {
    id: 'pick-your-finish',
    eyebrow: '04 / Texture',
    title: 'Pick Your',
    italicAccent: 'Finish',
    description:
      'From plush cashmere Velvet to luminous Satin and mirror-glazed Gloss, each formula adapts to your mood from dusk until dawn.',
    shadeId: 'rosewood-satin',
    highlightNote: 'Velvet • Satin • Gloss',
  },
];
