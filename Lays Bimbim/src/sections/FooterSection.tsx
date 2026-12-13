import { useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { ArrowRight, Check } from 'lucide-react';
import * as THREE from 'three';
import { FLAVORS } from '../data/flavors';
import { Lazy3DCanvas } from '../components/Lazy3DCanvas';
import { PageSheet } from '../components/PageSheet';
import { LaysLogo } from '../components/Navbar';
import { useSmoothScroll } from '../components/SmoothScrollProvider';
import { ChipBagMesh } from '../three/ChipBagMesh';
import { StudioLighting } from '../three/StudioLighting';

function FloatingFooterBag() {
  const ref = useRef<THREE.Group>(null);
  useFrame((state) => {
    if (!ref.current) return;
    const t = state.clock.getElapsedTime();
    ref.current.rotation.y = Math.sin(t * 0.6) * 0.35 - 0.2;
    ref.current.rotation.z = Math.cos(t * 0.5) * 0.08 + 0.12;
    ref.current.position.y = Math.sin(t * 1.1) * 0.08;
  });

  return (
    <group ref={ref}>
      <ChipBagMesh flavor={FLAVORS[0]} scale={1.08} />
    </group>
  );
}

export function FooterSection() {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const { scrollTo: lenisScrollTo } = useSmoothScroll();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail('');
  };

  const scrollTo = (id: string) => {
    lenisScrollTo(`#${id}`);
  };

  return (
    <PageSheet
      id="footer"
      zIndex={60}
      enableStackRecede={false}
      className="bg-[linear-gradient(180deg,#5C0914_0%,#240307_45%,#0B0B0D_100%)] text-white"
    >
      <div className="relative overflow-hidden">
        {/* Newsletter Hero Band */}
        <div className="mx-auto max-w-7xl px-6 pt-24 pb-16 sm:px-10 sm:pt-32">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-6">
              <p className="text-[11px] font-bold tracking-[0.24em] uppercase text-[#FFD200]">
                LIMITED DROPS &amp; TEST RECIPES
              </p>
              <h2 className="font-display text-5xl sm:text-7xl lg:text-8xl leading-[0.9] tracking-tight">
                FIRST DIBS
                <br />
                ON NEW{' '}
                <span className="font-serif-editorial italic font-normal text-[#FFD200]">
                  Flavors
                </span>
              </h2>
              <p className="max-w-md text-sm text-white/75 leading-relaxed">
                Limited drops, small-batch seasoning experiments, and seasonal crunch alerts—no
                spam, just serious chip intel.
              </p>

              <form onSubmit={handleSubmit} className="max-w-md pt-2">
                <div className="flex items-center rounded-full border border-white/25 bg-black/30 p-1.5 backdrop-blur-md focus-within:border-[#FFD200]">
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="w-full bg-transparent px-4 py-2.5 text-sm text-white placeholder:text-white/40 focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Subscribe"
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#FFD200] text-[#111111] transition hover:bg-white cursor-pointer"
                  >
                    {subscribed ? <Check className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
                  </button>
                </div>
                {subscribed && (
                  <p className="mt-2.5 text-xs font-semibold text-[#FFD200]">
                    You&apos;re on the list for the next drop.
                  </p>
                )}
              </form>
            </div>

            <div className="lg:col-span-5">
              <Lazy3DCanvas className="h-[340px] sm:h-[400px] w-full">
                <Canvas camera={{ position: [0, 0, 4.2], fov: 40 }} dpr={[1, 1.5]}>
                  <StudioLighting shadowY={-1.5} />
                  <FloatingFooterBag />
                </Canvas>
              </Lazy3DCanvas>
            </div>
          </div>
        </div>

        {/* Giant Watermark Band */}
        <div className="pointer-events-none select-none overflow-hidden py-4">
          <p className="font-display text-[22vw] leading-[0.8] tracking-tight text-white/[0.05] text-center whitespace-nowrap">
            CRUNCHY
          </p>
        </div>

        {/* Footer Columns */}
        <div className="mx-auto max-w-7xl border-t border-white/10 px-6 py-12 sm:px-10">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-8">
            <div className="col-span-2 sm:col-span-1 space-y-3">
              <LaysLogo className="h-12 w-12" />
              <p className="text-xs text-white/55 max-w-[200px]">
                3D Editorial Crunch Experience. Built with React Three Fiber, GSAP &amp; Lenis.
              </p>
            </div>

            <div className="space-y-2.5 text-xs">
              <p className="font-bold tracking-[0.2em] uppercase text-white/40">EXPLORE</p>
              <button onClick={() => scrollTo('hero')} className="block hover:text-[#FFD200] cursor-pointer">
                Flavors
              </button>
              <button onClick={() => scrollTo('story')} className="block hover:text-[#FFD200] cursor-pointer">
                Inside the Bag
              </button>
              <button onClick={() => scrollTo('grab')} className="block hover:text-[#FFD200] cursor-pointer">
                Range
              </button>
              <button onClick={() => scrollTo('pack')} className="block hover:text-[#FFD200] cursor-pointer">
                Build a 3-Pack
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <p className="font-bold tracking-[0.2em] uppercase text-white/40">HELP</p>
              <button onClick={() => scrollTo('faq')} className="block hover:text-[#FFD200] cursor-pointer">
                Q&amp;A
              </button>
              <button onClick={() => scrollTo('crunch')} className="block hover:text-[#FFD200] cursor-pointer">
                Crunch Index
              </button>
            </div>

            <div className="space-y-2.5 text-xs">
              <p className="font-bold tracking-[0.2em] uppercase text-white/40">FOLLOW</p>
              <span className="block text-white/75">Instagram</span>
              <span className="block text-white/75">TikTok</span>
              <span className="block text-white/75">YouTube</span>
            </div>
          </div>

          <div className="mt-12 flex flex-col sm:flex-row items-center justify-between gap-3 border-t border-white/10 pt-6 text-[11px] uppercase tracking-[0.18em] text-white/40">
            <span>CRUNCH LAB — CONCEPT PROJECT</span>
            <span>NOT AFFILIATED WITH PEPSICO / LAY&apos;S</span>
          </div>
        </div>
      </div>
    </PageSheet>
  );
}
