import { motion } from 'framer-motion';
import { Plus } from 'lucide-react';
import { FLAVORS, type Flavor } from '../data/flavors';
import { useCart } from '../context/CartContext';
import { PageSheet } from '../components/PageSheet';

export function MiniBagGraphic({ flavor, className = '' }: { flavor: Flavor; className?: string }) {
  return (
    <div
      style={{
        background: `linear-gradient(150deg, ${flavor.foilHighlight}, ${flavor.primaryColor} 58%, ${flavor.secondaryColor})`,
      }}
      className={`relative flex flex-col items-center justify-between rounded-xl border border-white/30 p-3 shadow-[0_14px_28px_rgba(0,0,0,0.28)] select-none ${className}`}
    >
      {/* Top & bottom crimp */}
      <div className="h-1 w-full rounded-full bg-black/20" />
      <div className="my-2 flex h-11 w-11 items-center justify-center rounded-full bg-[#FFD200] shadow">
        <span className="font-serif-editorial italic font-black text-[11px] text-[#D61F26]">
          Lay&apos;s
        </span>
      </div>
      <div className="text-center">
        <p className="font-display text-xs leading-none tracking-wide text-white uppercase">
          {flavor.shortName}
        </p>
      </div>
      <div className="h-1 w-full rounded-full bg-black/20" />
    </div>
  );
}

export function GrabABag() {
  const { addSingleBag } = useCart();

  return (
    <PageSheet id="grab" zIndex={20} className="bg-[#EDEAE4] text-[#111111]">
      <div className="mx-auto max-w-7xl px-6 py-24 sm:px-10 sm:py-32">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div>
            <p className="text-[11px] font-bold tracking-[0.22em] uppercase text-black/50">
              THE FULL LINEUP
            </p>
            <h2 className="mt-2 font-display text-6xl sm:text-7xl lg:text-8xl leading-[0.9] tracking-tight">
              GRAB A{' '}
              <span className="font-serif-editorial italic font-normal text-[#D61F26]">Bag</span>
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-black/70">
            Eight bold recipes, nitrogen-sealed at peak crunch. Pick a single bag or mix them into
            a custom 3-pack below.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {FLAVORS.map((flavor) => (
            <motion.article
              key={flavor.id}
              whileHover={{ y: -6 }}
              transition={{ type: 'spring', stiffness: 320, damping: 24 }}
              style={{ backgroundColor: flavor.cardBg }}
              className="group relative flex flex-col justify-between overflow-hidden rounded-3xl p-6 text-white shadow-lg"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full bg-black/25 px-3 py-1 text-[10px] font-bold tracking-[0.18em] uppercase">
                  {flavor.badgeText}
                </span>
                <span className="text-xs font-bold tabular-nums opacity-80">{flavor.index}</span>
              </div>

              <div className="my-7 flex justify-center">
                <MiniBagGraphic
                  flavor={flavor}
                  className="h-44 w-32 -rotate-3 transition-transform duration-300 group-hover:rotate-2 group-hover:scale-105"
                />
              </div>

              <div>
                <h3 className="font-display text-2xl leading-none tracking-wide">
                  {flavor.name}
                </h3>
                <p className="mt-1.5 text-xs text-white/80 line-clamp-2">{flavor.tagline}</p>

                <div className="mt-5 flex items-center justify-between border-t border-white/20 pt-4">
                  <div>
                    <span className="block text-[10px] uppercase tracking-[0.16em] text-white/70">
                      {flavor.weight}
                    </span>
                    <span className="font-bold text-base tabular-nums">
                      ${flavor.price.toFixed(2)}
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => addSingleBag(flavor)}
                    className="flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-[11px] font-extrabold tracking-[0.14em] uppercase text-[#111111] transition hover:bg-[#FFD200] cursor-pointer"
                  >
                    <Plus className="h-3.5 w-3.5" />
                    <span>ADD</span>
                  </button>
                </div>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </PageSheet>
  );
}
