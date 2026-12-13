import { useRef, useState } from 'react';
import { ROSELLE_SHADES, getDiscountedPrice } from '../data/shades';
import {
  useProductReveal,
  useScrollReveal,
  useSectionTransition,
} from '../lib/smoothScroll';
import { Pedestal3D } from '../components/3d/Pedestal3D';
import { PostageStamp3D } from '../components/3d/PostageStamp3D';

export function DisplayAndStamp() {
  const sectionRef = useRef<HTMLElement>(null);
  const [stampShade, setStampShade] = useState(ROSELLE_SHADES[0]);
  const [pedestalActiveId, setPedestalActiveId] = useState(ROSELLE_SHADES[3].id);

  useScrollReveal(sectionRef);
  useProductReveal(sectionRef);
  useSectionTransition(sectionRef);

  const activePedestalShade =
    ROSELLE_SHADES.find((s) => s.id === pedestalActiveId) ?? ROSELLE_SHADES[0];

  return (
    <section
      ref={sectionRef}
      id="atelier-finale"
      className="relative overflow-hidden bg-blush-silk px-5 py-16 text-espresso-900 sm:px-8 md:py-24"
    >
      <div data-section-stage className="mx-auto max-w-6xl space-y-24">
        {/* Part 1: 3D Postage Stamp "Seal it with a kiss" + Two 3D Lipsticks */}
        <div
          data-reveal
          className="grid items-center gap-8 rounded-[2.25rem] border border-espresso-900/12 bg-white/65 p-6 shadow-[0_24px_60px_rgba(38,9,16,0.08)] backdrop-blur-sm sm:p-10 lg:grid-cols-12"
        >
          <div className="lg:col-span-5">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-crimson-500">
              3D Parisian Keepsake
            </p>
            <h2 className="mt-2 font-editorial text-4xl font-semibold tracking-tight text-espresso-900 sm:text-5xl">
              Seal it with a{' '}
              <span className="italic font-normal text-crimson-500">kiss</span>
            </h2>
            <p className="mt-3 max-w-md text-sm leading-relaxed text-espresso-700">
              Choose a signature shade below to stamp your 3D couture postcard
              alongside two floating Roselle lipsticks.
            </p>

            <div className="mt-6 flex flex-wrap gap-2.5">
              {ROSELLE_SHADES.slice(0, 5).map((shade) => {
                const active = shade.id === stampShade.id;
                return (
                  <button
                    key={shade.id}
                    type="button"
                    onClick={() => setStampShade(shade)}
                    className={`flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-medium transition ${
                      active
                        ? 'border-espresso-900 bg-espresso-900 text-ivory-100'
                        : 'border-espresso-900/20 bg-white/80 text-espresso-900 hover:border-crimson-500'
                    }`}
                  >
                    <span
                      className="h-3.5 w-3.5 rounded-full border border-white/30"
                      style={{ backgroundColor: shade.hex }}
                    />
                    <span>{shade.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-7">
            <PostageStamp3D shade={stampShade} />
          </div>
        </div>

        {/* Part 2: 3D 7-Tier Cream-Ivory Display Pedestal */}
        <div className="relative">
          {/* Overhead Studio Spotlight Cone */}
          <div className="pointer-events-none absolute -top-10 left-1/2 h-72 w-[75%] -translate-x-1/2 bg-[radial-gradient(ellipse_at_top,rgba(245,226,184,0.22)_0%,transparent_72%)] blur-xl" />

          <div className="relative text-center">
            <p className="text-[11px] font-semibold uppercase tracking-[0.3em] text-crimson-500">
              3D Architectural Display
            </p>
            <h3 className="mt-2 font-editorial text-4xl font-semibold tracking-tight text-espresso-900 sm:text-6xl">
              Top 7 Roselle Shades{' '}
              <span className="italic font-normal text-crimson-500">
                for Winter
              </span>
            </h3>
            <p className="mt-2 text-xs text-espresso-700 sm:text-sm">
              Click any 3D lipstick or pedestal to spotlight and uncap it.
            </p>
          </div>

          <div data-wipe-reveal className="mt-6">
            <Pedestal3D
              shades={ROSELLE_SHADES}
              activeId={pedestalActiveId}
              onSelect={setPedestalActiveId}
            />
          </div>

          {/* Active Pedestal Shade Readout */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
            <div className="inline-flex items-center gap-3 rounded-full border border-champagne-200/45 bg-velvet-950/75 px-5 py-2 backdrop-blur-md">
              <span
                className="h-3.5 w-3.5 rounded-full border border-white/40"
                style={{ backgroundColor: activePedestalShade.hex }}
              />
              <span className="font-editorial text-xl font-semibold text-ivory-100">
                {activePedestalShade.name}
              </span>
              <span className="text-xs text-champagne-200">
                {activePedestalShade.finish} • ${getDiscountedPrice(activePedestalShade)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
