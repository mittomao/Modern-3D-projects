import { HeroSection } from '@/components/HeroSection';
import { LookbookSection } from '@/components/LookbookSection';
import { TheRailSection } from '@/components/TheRailSection';
import { AtelierStorySection } from '@/components/AtelierStorySection';
import { getAllProducts, getLooks, getRailItems } from '@/lib/catalog';

export const revalidate = 60;

export default async function HomePage() {
  const [looks, railItems, catalogItems] = await Promise.all([
    getLooks(),
    getRailItems(),
    getAllProducts(),
  ]);

  return (
    <main>
      <HeroSection />
      <LookbookSection looks={looks} />
      <TheRailSection railItems={railItems} catalogItems={catalogItems} />
      <AtelierStorySection />
    </main>
  );
}
