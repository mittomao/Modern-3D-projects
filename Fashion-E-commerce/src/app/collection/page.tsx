import { Suspense } from 'react';
import type { Metadata } from 'next';
import { CollectionCatalogClient } from '@/components/CollectionCatalogClient';
import { getAllProducts } from '@/lib/catalog';

export const revalidate = 60;

export const metadata: Metadata = {
  title: 'Collection — Autumn / Winter 26',
  description:
    'Browse the complete VELA Autumn / Winter 26 wardrobe: Italian virgin wool outerwear, bias-cut silk dresses, cashmere knitwear, and sculpted leather goods.',
};

export default async function CollectionPage() {
  const products = await getAllProducts();

  return (
    <main className="bg-[#F6F5F1]">
      <Suspense fallback={null}>
        <CollectionCatalogClient products={products} />
      </Suspense>
    </main>
  );
}
