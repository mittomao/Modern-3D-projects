import type { Metadata } from 'next';
import { Cormorant_Garamond, Inter } from 'next/font/google';
import { StorefrontProviders } from '@/components/StorefrontProviders';
import './globals.css';

const cormorant = Cormorant_Garamond({
  subsets: ['latin'],
  weight: ['400', '500', '600'],
  style: ['normal', 'italic'],
  variable: '--font-cormorant',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata: Metadata = {
  title: {
    default: 'VELA — Autumn / Winter Atelier Flagship',
    template: '%s · VELA',
  },
  description:
    'Editorial minimalist luxury fashion flagship. Explore our 3D Lookbook Runway, interactive cloth showroom rail, and Italian atelier tailoring with worldwide DHL Express DDP shipping.',
  openGraph: {
    title: 'VELA — Autumn / Winter Atelier Flagship',
    description:
      'Editorial minimalist luxury fashion flagship crafted across Milan and Antwerp ateliers.',
    type: 'website',
    locale: 'en_US',
    siteName: 'VELA',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${cormorant.variable} ${inter.variable}`}
    >
      <body className="bg-[#F6F5F1] text-[#181818] antialiased selection:bg-[#181818] selection:text-[#F6F5F1]">
        <StorefrontProviders>{children}</StorefrontProviders>
      </body>
    </html>
  );
}
