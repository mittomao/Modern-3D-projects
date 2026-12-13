import { useState } from 'react';
import { useSmoothScroll } from './lib/smoothScroll';
import { Navbar } from './components/ui/Navbar';
import { ChapterRail } from './components/ui/ChapterRail';
import { PageSheet } from './components/ui/PageSheet';
import { Ambient3DCanvas } from './components/3d/Ambient3DCanvas';
import { VelvetCurtainIntro } from './sections/VelvetCurtainIntro';
import { HeroCarousel } from './sections/HeroCarousel';
import { LipstickScrolly } from './sections/LipstickScrolly';
import { WornByMuses } from './sections/WornByMuses';
import { FeelTheVelvet } from './sections/FeelTheVelvet';
import { PickYourPout } from './sections/PickYourPout';
import { OnTheLipsSpotlight } from './sections/OnTheLipsSpotlight';
import { FindYourMatch } from './sections/FindYourMatch';
import { DisplayAndStamp } from './sections/DisplayAndStamp';
import { GiantFooter } from './sections/GiantFooter';

export default function App() {
  useSmoothScroll();
  const [introKey, setIntroKey] = useState(0);

  return (
    <div className="relative min-h-screen bg-velvet-950 text-ivory-100">
      <Ambient3DCanvas />
      <VelvetCurtainIntro key={introKey} />

      <div className="relative z-10">
        <Navbar onReplayIntro={() => setIntroKey((prev) => prev + 1)} />
        <ChapterRail />

        <main>
          <PageSheet zIndex={1} isFirst>
            <HeroCarousel />
          </PageSheet>
          <PageSheet zIndex={2}>
            <LipstickScrolly />
          </PageSheet>
          <PageSheet zIndex={3}>
            <WornByMuses />
          </PageSheet>
          <PageSheet zIndex={4}>
            <FeelTheVelvet />
          </PageSheet>
          <PageSheet zIndex={5}>
            <PickYourPout />
          </PageSheet>
          <PageSheet zIndex={6}>
            <OnTheLipsSpotlight />
          </PageSheet>
          <PageSheet zIndex={7}>
            <FindYourMatch />
          </PageSheet>
          <PageSheet zIndex={8}>
            <DisplayAndStamp />
          </PageSheet>
        </main>

        <PageSheet zIndex={9}>
          <GiantFooter />
        </PageSheet>
      </div>
    </div>
  );
}
