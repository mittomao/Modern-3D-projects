import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import { LookbookSection } from '@/components/LookbookSection';
import { getLookBySlug, getLooks } from '@/lib/catalog';

export const revalidate = 60;

interface LookbookPageProps {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: LookbookPageProps): Promise<Metadata> {
  const { slug } = await params;
  const look = await getLookBySlug(slug);
  if (!look) return { title: 'Lookbook' };

  return {
    title: `Look ${look.number} — ${look.title}`,
    description: look.subtitle,
    openGraph: {
      title: `VELA Look ${look.number} — ${look.title}`,
      description: look.subtitle,
      images: [{ url: look.image, alt: `Look ${look.number} — ${look.title}` }],
    },
  };
}

export default async function LookbookSlugPage({ params }: LookbookPageProps) {
  const { slug } = await params;
  const [look, allLooks] = await Promise.all([getLookBySlug(slug), getLooks()]);

  if (!look) {
    notFound();
  }

  return (
    <main className="bg-[#F6F5F1]">
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-4 border-b border-[#E5E2DC] flex items-center justify-between text-[10px] tracking-[0.22em] uppercase text-[#6E6A63]">
        <Link
          href="/"
          className="inline-flex items-center gap-2 hover:text-[#181818] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 stroke-[1.5]" />
          <span>BACK TO FLAGSHIP</span>
        </Link>
        <span>
          {look.season} · LOOK {look.number}
        </span>
      </div>

      <LookbookSection looks={allLooks} initialLookSlug={look.slug} />
    </main>
  );
}
