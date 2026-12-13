import { useState } from 'react';
import { CartProvider } from './context/CartContext';
import { SmoothScrollProvider } from './components/SmoothScrollProvider';
import { Preloader } from './components/Preloader';
import { Navbar } from './components/Navbar';
import { CartDrawer } from './components/CartDrawer';
import { HeroCarousel } from './sections/HeroCarousel';
import { BagScrollytelling } from './sections/BagScrollytelling';
import { GrabABag } from './sections/GrabABag';
import { BuildThreePack } from './sections/BuildThreePack';
import { PickYourCrunch } from './sections/PickYourCrunch';
import { FaqSection } from './sections/FaqSection';
import { FooterSection } from './sections/FooterSection';

export function App() {
  const [introDone, setIntroDone] = useState(false);

  return (
    <CartProvider>
      <SmoothScrollProvider ready={introDone}>
        {!introDone && <Preloader onComplete={() => setIntroDone(true)} />}
        <Navbar />
        <CartDrawer />

        <main>
          <HeroCarousel />
          <BagScrollytelling />
          <GrabABag />
          <BuildThreePack />
          <PickYourCrunch />
          <FaqSection />
          <FooterSection />
        </main>
      </SmoothScrollProvider>
    </CartProvider>
  );
}

export default App;
