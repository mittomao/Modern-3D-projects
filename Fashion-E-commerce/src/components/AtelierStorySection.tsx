'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PerspectiveTilt } from './PerspectiveTilt';
import { EditorialReveal } from './EditorialReveal';
import { EditorialImage } from './EditorialImage';

interface MaterialStory {
  id: string;
  number: string;
  title: string;
  origin: string;
  weight: string;
  summary: string;
  image: string;
}

const MATERIALS: MaterialStory[] = [
  {
    id: 'wool',
    number: '01',
    title: 'Double-Faced Virgin Wool',
    origin: 'Biella, Italy',
    weight: '540 GSM · Hand-Finished Seams',
    summary:
      'Two fine layers of pure virgin wool woven seamlessly together and hand-split along every edge, allowing our coats to remain entirely unlined while holding architectural volume.',
    image: '/assets/garments/coat-camel.png',
  },
  {
    id: 'silk',
    number: '02',
    title: 'Mulberry Bias-Cut Silk',
    origin: 'Como, Italy',
    weight: '22 Momme · Matte Sandwashed',
    summary:
      'Cut strictly at a 45-degree angle to the grain, our heavy mulberry silk glides with liquid fluidity and carries a soft, light-diffusing matte finish rather than high gloss.',
    image: '/assets/garments/dress-burgundy.png',
  },
  {
    id: 'cashmere',
    number: '03',
    title: '12-Gauge Mongolian Cashmere',
    origin: 'Inner Mongolia · Knitted in Umbria',
    weight: '2-Ply Long-Staple Fibre',
    summary:
      'Spun exclusively from Grade-A undercoat fibres and washed in alpine mineral water for an airy, cloud-like hand feel that softens further with every season worn.',
    image: '/assets/garments/knit-bone.png',
  },
  {
    id: 'leather',
    number: '04',
    title: 'Full-Grain Italian Calfskin',
    origin: 'Tuscany, Italy',
    weight: 'Vegetable-Tanned · Aniline Finish',
    summary:
      'Naturally tumbled without synthetic coatings so the grain develops a subtle, luminous patina over years of daily use. Lined with tonal brushed suede.',
    image: '/assets/garments/tote-espresso.png',
  },
];

export function AtelierStorySection() {
  const [activeId, setActiveId] = useState<string>(MATERIALS[0].id);
  const active = MATERIALS.find((m) => m.id === activeId) ?? MATERIALS[0];

  return (
    <section
      id="atelier"
      className="py-20 md:py-28 border-b border-[#E5E2DC] bg-[#F6F5F1]"
    >
      <div className="max-w-[1440px] mx-auto px-5 md:px-10">
        <EditorialReveal className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-14">
          <div>
            <p className="text-[10px] tracking-[0.26em] text-[#6E6A63] uppercase">
              ATELIER CRAFTSMANSHIP
            </p>
            <h2 className="font-serif text-3xl md:text-5xl font-normal text-[#181818] mt-2">
              Tactile Provenance
            </h2>
          </div>
          <p className="text-xs text-[#6E6A63] max-w-sm leading-relaxed">
            Every VELA silhouette begins at heritage family mills across Northern Italy and Belgium,
            selected for natural drape, longevity, and quiet restraint.
          </p>
        </EditorialReveal>

        <EditorialReveal delay={0.08} className="grid grid-cols-1 lg:grid-cols-[1.1fr_0.9fr] gap-10 lg:gap-16 items-center">
          {/* Left Interactive Material Index */}
          <div className="divide-y divide-[#E5E2DC] border-t border-b border-[#E5E2DC]">
            {MATERIALS.map((mat) => {
              const isActive = mat.id === active.id;
              return (
                <button
                  key={mat.id}
                  type="button"
                  onClick={() => setActiveId(mat.id)}
                  onMouseEnter={() => setActiveId(mat.id)}
                  className="w-full text-left py-6 transition-colors cursor-pointer group"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <div className="flex items-baseline gap-4 md:gap-6">
                      <span
                        className={`text-[10px] tracking-[0.22em] font-medium transition-colors ${
                          isActive ? 'text-[#181818]' : 'text-[#8C8275]'
                        }`}
                      >
                        {mat.number}
                      </span>
                      <h3
                        className={`font-serif text-2xl md:text-[28px] font-normal transition-colors ${
                          isActive
                            ? 'text-[#181818]'
                            : 'text-[#8C8275] group-hover:text-[#181818]'
                        }`}
                      >
                        {mat.title}
                      </h3>
                    </div>
                    <span className="hidden sm:inline text-[10px] tracking-[0.18em] uppercase text-[#8C8275]">
                      {mat.origin}
                    </span>
                  </div>

                  <AnimatePresence initial={false}>
                    {isActive && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <div className="pl-9 md:pl-12 pt-3 pr-2">
                          <p className="text-[10px] tracking-[0.2em] uppercase text-[#8C8275] mb-2">
                            {mat.origin} · {mat.weight}
                          </p>
                          <p className="text-xs md:text-[13px] text-[#6E6A63] leading-relaxed max-w-lg">
                            {mat.summary}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </button>
              );
            })}
          </div>

          {/* Right Floating Cutout Showcase */}
          <div className="relative flex flex-col items-center justify-center min-h-[380px] md:min-h-[460px] bg-[#EFECE6]/55 border border-[#E5E2DC] p-8">
            <AnimatePresence mode="wait">
              <motion.div
                key={active.id}
                initial={{ opacity: 0, y: 14, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -12, scale: 0.96 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="w-full max-w-[290px] aspect-[3/4] flex items-center justify-center"
              >
                <PerspectiveTilt maxTilt={5} lift={6} className="w-full h-full">
                  <EditorialImage
                    src={active.image}
                    alt={active.title}
                    className="w-full h-full garment-cutout"
                  />
                </PerspectiveTilt>
              </motion.div>
            </AnimatePresence>

            <div className="mt-4 text-center">
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#8C8275]">
                {active.origin}
              </p>
              <p className="text-[11px] text-[#181818] mt-1">{active.weight}</p>
            </div>
          </div>
        </EditorialReveal>
      </div>
    </section>
  );
}
