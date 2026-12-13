import { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion, useMotionValue } from 'framer-motion';
import { ROSELLE_SHADES, SHADE_FINISHES, type LipFinish } from '../data/shades';
import { LIPSTICK_STORY_STEPS } from '../data/storySteps';
import { Lazy3DCanvas } from '../components/3d/Lazy3DCanvas';
import { Lipstick3D, LipstickStudioLights } from '../components/3d/Lipstick3D';

gsap.registerPlugin(ScrollTrigger);

export function LipstickScrolly() {
  const sectionRef = useRef<HTMLElement>(null);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [finishOverride, setFinishOverride] = useState<LipFinish | null>(null);

  // MotionValues updated directly by GSAP ScrollTrigger (zero React re-renders)
  const capLiftMotion = useMotionValue(0);
  const bulletLiftMotion = useMotionValue(0.05);
  const spinMotion = useMotionValue(-0.35);
  const tiltMotion = useMotionValue(-0.22);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el) return;

    const animState = {
      capLift: 0,
      bulletLift: 0.05,
      spin: -0.35,
      tilt: -0.22,
    };

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: el,
          start: 'top top',
          end: '+=2400',
          pin: true,
          scrub: 0.9,
          anticipatePin: 1,
          onUpdate: (self) => {
            capLiftMotion.set(animState.capLift);
            bulletLiftMotion.set(animState.bulletLift);
            spinMotion.set(animState.spin);
            tiltMotion.set(animState.tilt);

            const totalSteps = LIPSTICK_STORY_STEPS.length;
            const nextIndex = Math.min(
              totalSteps - 1,
              Math.max(0, Math.floor(self.progress * totalSteps))
            );
            setActiveStepIndex((prev) => (prev === nextIndex ? prev : nextIndex));
          },
        },
      });

      // Phase 1 (0 -> 25%): Dressed in Gold — tilt upright & rotate
      tl.to(animState, {
        tilt: 0.06,
        spin: 1.25,
        capLift: 0.08,
        duration: 1,
        ease: 'power2.inOut',
      })
        // Phase 2 (25% -> 50%): One Twist — cap pops open & rotates 180°
        .to(animState, {
          capLift: 1,
          spin: 3.4,
          tilt: -0.06,
          duration: 1,
          ease: 'power2.inOut',
        })
        // Phase 3 (50% -> 75%): Cherry Kiss — bullet extends & tilts macro
        .to(animState, {
          bulletLift: 0.95,
          spin: 5.5,
          tilt: -0.16,
          duration: 1,
          ease: 'power2.inOut',
        })
        // Phase 4 (75% -> 100%): Pick Your Finish — heroic upright finish showcase
        .to(animState, {
          bulletLift: 0.96,
          spin: 6.7,
          tilt: 0.04,
          duration: 1,
          ease: 'power2.inOut',
        });
    }, sectionRef);

    return () => ctx.revert();
  }, [bulletLiftMotion, capLiftMotion, spinMotion, tiltMotion]);

  const activeStep = LIPSTICK_STORY_STEPS[activeStepIndex];

  const activeShade = useMemo(() => {
    if (activeStep.id === 'pick-your-finish' && finishOverride) {
      return (
        ROSELLE_SHADES.find((s) => s.finish === finishOverride) ??
        ROSELLE_SHADES[0]
      );
    }
    return (
      ROSELLE_SHADES.find((s) => s.id === activeStep.shadeId) ?? ROSELLE_SHADES[0]
    );
  }, [activeStep.id, activeStep.shadeId, finishOverride]);

  return (
    <section
      ref={sectionRef}
      id="scrollytelling"
      className="relative flex min-h-screen items-center bg-velvet-radial"
    >
      {/* GSAP-Pinned Full-Viewport Dual-Column Stage */}
      <div className="mx-auto grid w-full max-w-6xl items-center gap-6 px-5 sm:px-8 lg:grid-cols-12 lg:gap-12">
        {/* Left: 3D Lipstick */}
        <div className="relative flex h-[38vh] flex-col items-center justify-center lg:col-span-5 lg:h-[75vh]">
          <motion.div
            className="pointer-events-none absolute h-56 w-56 rounded-full blur-3xl gpu-layer lg:h-80 lg:w-80"
            animate={{ backgroundColor: activeShade.hex }}
            transition={{ duration: 0.45 }}
            style={{ opacity: 0.36 }}
          />

          <div className="relative z-10 h-full w-full">
            <Lazy3DCanvas
              camera={{ position: [0, 0.2, 6.2], fov: 38 }}
              dpr={[1, 2]}
            >
              <LipstickStudioLights />
              <Suspense fallback={null}>
                <Lipstick3D
                  shade={activeShade}
                  capLiftMotion={capLiftMotion}
                  bulletLiftMotion={bulletLiftMotion}
                  spinMotion={spinMotion}
                  tiltMotion={tiltMotion}
                  targetScale={1.08}
                  floatSpeed={1.1}
                />
              </Suspense>
            </Lazy3DCanvas>
          </div>
        </div>

        {/* Right: Single-Chapter Crossfading Giant Editorial Typography */}
        <div className="flex flex-col justify-center lg:col-span-7">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeStep.id}
              initial={{ opacity: 0, y: 24, filter: 'blur(6px)' }}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              exit={{ opacity: 0, y: -20, filter: 'blur(6px)' }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            >
              <span className="text-xs uppercase tracking-[0.3em] text-champagne-200/90">
                {activeStep.eyebrow} — {activeStep.highlightNote}
              </span>

              <h3 className="mt-3 font-editorial text-5xl font-semibold uppercase leading-[0.9] tracking-tight text-ivory-100 sm:text-7xl lg:text-8xl xl:text-9xl">
                {activeStep.title}
                <br />
                <span className="italic font-normal text-blush-200">
                  {activeStep.italicAccent}
                </span>
              </h3>

              <p className="mt-5 max-w-lg text-sm leading-relaxed text-ivory-100/85 sm:text-base">
                {activeStep.description}
              </p>

              {activeStep.id === 'pick-your-finish' ? (
                <div className="mt-6 flex flex-wrap gap-2.5">
                  {SHADE_FINISHES.map((finish) => {
                    const active = activeShade.finish === finish;
                    return (
                      <button
                        key={finish}
                        type="button"
                        onClick={() => setFinishOverride(finish)}
                        className={`rounded-full px-5 py-2 text-xs font-semibold uppercase tracking-[0.18em] transition ${
                          active
                            ? 'bg-ivory-100 text-velvet-950 shadow-lg'
                            : 'border border-white/30 bg-white/10 text-ivory-100 hover:border-champagne-200'
                        }`}
                      >
                        {finish}
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="mt-6 inline-flex w-fit items-center gap-3 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs text-ivory-100 backdrop-blur-sm">
                  <span
                    className="h-3.5 w-3.5 rounded-full border border-white/40"
                    style={{ backgroundColor: activeShade.hex }}
                  />
                  <span>
                    {activeShade.name} ({activeShade.finish})
                  </span>
                </div>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Progress Stepper */}
          <div className="mt-8 flex items-center gap-2">
            {LIPSTICK_STORY_STEPS.map((step, idx) => (
              <span
                key={step.id}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  idx === activeStepIndex
                    ? 'w-10 bg-ivory-100'
                    : 'w-2 bg-white/25'
                }`}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
