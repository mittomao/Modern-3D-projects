import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ProductDetailClient } from '@/components/ProductDetailClient';
import { getAllProducts, getProductBySlug } from '@/lib/catalog';

export const revalidate = 60;

interface ProductPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: ProductPageProps): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: 'Product Not Found' };

  return {
    title: product.name,
    description: `${product.description} ${product.material}.`,
    openGraph: {
      title: `${product.name} · VELA`,
      description: product.description,
      images: [{ url: product.image, alt: product.name }],
    },
  };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const { slug } = await params;
  const [product, allProducts] = await Promise.all([
    getProductBySlug(slug),
    getAllProducts(),
  ]);

  if (!product) {
    notFound();
  }

  const related = allProducts.filter((p) => p.slug !== product.slug).slice(0, 3);
  const hasStock = product.variants.some((v) => v.stockQty > 0);

  // Structured JSON-LD Product & Offer schema for Google Shopping / Rich Results
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    description: product.description,
    image: product.image,
    material: product.material,
    color: product.color,
    brand: {
      '@type': 'Brand',
      name: 'VELA',
    },
    offers: {
      '@type': 'Offer',
      priceCurrency: 'EUR',
      price: (product.priceCents / 100).toFixed(2),
      availability: hasStock
        ? 'https://schema.org/InStock'
        : 'https://schema.org/OutOfStock',
    },
  };

  return (
    <main className="bg-[#F6F5F1]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ProductDetailClient product={product} related={related} />
    </main>
  );
}
