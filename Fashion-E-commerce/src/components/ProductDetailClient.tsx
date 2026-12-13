'use client';

import { useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Check, Globe, Ruler, ShieldCheck } from 'lucide-react';
import { useCurrency } from '@/context/CurrencyContext';
import { useCart } from '@/context/CartContext';
import { SIZES, type Product, type Size } from '@/types';
import { PerspectiveTilt } from '@/components/PerspectiveTilt';
import { MagneticButton } from '@/components/MagneticButton';

interface ProductDetailClientProps {
  product: Product;
  related: Product[];
}

const SIZE_CHART = {
  CM: [
    { size: 'XS', eu: '34', us: '2', uk: '6', chest: '82–86', waist: '64–68' },
    { size: 'S', eu: '36', us: '4', uk: '8', chest: '86–90', waist: '68–72' },
    { size: 'M', eu: '38', us: '6', uk: '10', chest: '90–94', waist: '72–76' },
    { size: 'L', eu: '40', us: '8', uk: '12', chest: '94–100', waist: '76–82' },
  ],
  IN: [
    { size: 'XS', eu: '34', us: '2', uk: '6', chest: '32–34', waist: '25–27' },
    { size: 'S', eu: '36', us: '4', uk: '8', chest: '34–35.5', waist: '27–28.5' },
    { size: 'M', eu: '38', us: '6', uk: '10', chest: '35.5–37', waist: '28.5–30' },
    { size: 'L', eu: '40', us: '8', uk: '12', chest: '37–39.5', waist: '30–32' },
  ],
};

function getStock(product: Product, size: Size): number {
  const variant = product.variants?.find((v) => v.size === size);
  return variant ? variant.stockQty : 5;
}

export function ProductDetailClient({ product, related }: ProductDetailClientProps) {
  const { formatCents } = useCurrency();
  const { addToBag } = useCart();

  const initialSize =
    getStock(product, 'M') > 0
      ? 'M'
      : SIZES.find((s) => getStock(product, s) > 0) ?? 'M';

  const [selectedSize, setSelectedSize] = useState<Size>(initialSize);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [unit, setUnit] = useState<'CM' | 'IN'>('CM');
  const [added, setAdded] = useState(false);
  const imageRef = useRef<HTMLDivElement | null>(null);

  const stock = getStock(product, selectedSize);

  const handleAdd = () => {
    if (stock <= 0) return;
    const rect = imageRef.current?.getBoundingClientRect();
    addToBag(
      product,
      selectedSize,
      {
        x: rect ? rect.left + rect.width / 2 : window.innerWidth * 0.35,
        y: rect ? rect.top + rect.height / 2 : window.innerHeight * 0.45,
      },
      'collection'
    );
    setAdded(true);
    window.setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-10 md:py-14">
      {/* Breadcrumb */}
      <div className="mb-8 flex items-center justify-between text-[10px] tracking-[0.22em] uppercase text-[#6E6A63]">
        <Link
          href="/collection"
          className="inline-flex items-center gap-2 hover:text-[#181818] transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5 stroke-[1.5]" />
          <span>BACK TO COLLECTION</span>
        </Link>
        <span>
          {product.category} / {product.color}
        </span>
      </div>

      {/* Main Split PDP */}
      <div className="grid grid-cols-1 lg:grid-cols-[56%_44%] gap-10 lg:gap-16 items-start">
        {/* Left Studio Cutout Stage */}
        <div
          ref={imageRef}
          className="h-[460px] sm:h-[580px] lg:h-[660px] bg-[#EFECE6]/60 border border-[#E5E2DC] p-10 md:p-16 flex items-center justify-center"
        >
          <PerspectiveTilt maxTilt={4.5} lift={8} className="w-full h-full">
            <div className="w-full h-full flex items-center justify-center">
              <img
                src={product.image}
                alt={product.name}
                className="max-h-full max-w-full w-auto h-auto garment-cutout"
              />
            </div>
          </PerspectiveTilt>
        </div>

        {/* Right Editorial Spec & Purchase Column */}
        <div className="lg:sticky lg:top-28">
          <p className="text-[10px] tracking-[0.26em] uppercase text-[#6E6A63]">
            AW26 ATELIER · {product.category}
          </p>
          <h1 className="font-serif text-4xl md:text-5xl font-normal text-[#181818] leading-tight mt-2">
            {product.name}
          </h1>
          <p className="text-xl text-[#181818] mt-3">
            {formatCents(product.priceCents)}
          </p>
          <p className="text-[10px] tracking-[0.16em] uppercase text-[#8C8275] mt-1">
            VAT & IMPORT DUTIES INCLUDED (DDP)
          </p>

          <p className="text-xs md:text-sm text-[#6E6A63] leading-relaxed mt-6">
            {product.description}
          </p>

          {/* Size Selection with Real-Time Inventory State */}
          <div className="mt-8 pt-6 border-t border-[#E5E2DC]">
            <div className="flex items-center justify-between mb-3">
              <span className="text-[10px] tracking-[0.22em] uppercase text-[#181818] font-medium">
                SELECT SIZE · {stock <= 0 ? 'SOLD OUT' : stock <= 3 ? `ONLY ${stock} LEFT` : 'IN STOCK'}
              </span>
              <button
                type="button"
                onClick={() => setShowSizeGuide((v) => !v)}
                className="inline-flex items-center gap-1.5 text-[10px] tracking-[0.2em] uppercase text-[#6E6A63] hover:text-[#181818] border-b border-[#E5E2DC] hover:border-[#181818] pb-0.5 transition-colors cursor-pointer"
              >
                <Ruler className="w-3 h-3 stroke-[1.5]" />
                <span>{showSizeGuide ? 'HIDE SIZE GUIDE' : 'SIZE GUIDE (EU/US/UK)'}</span>
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2">
              {SIZES.map((size) => {
                const qty = getStock(product, size);
                const soldOut = qty <= 0;
                const active = selectedSize === size && !soldOut;
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={soldOut}
                    onClick={() => setSelectedSize(size)}
                    className={`h-11 text-xs tracking-[0.14em] font-medium border transition-colors ${
                      soldOut
                        ? 'border-[#E5E2DC]/60 text-[#C2BCB2] line-through cursor-not-allowed'
                        : active
                          ? 'bg-[#181818] text-[#F6F5F1] border-[#181818] cursor-pointer'
                          : 'border-[#E5E2DC] text-[#6E6A63] hover:border-[#181818] hover:text-[#181818] cursor-pointer'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>

            {showSizeGuide && (
              <div className="mt-5 p-4 border border-[#E5E2DC] bg-[#EFECE6]/45">
                <div className="flex items-center justify-between mb-3">
                  <span className="text-[9px] tracking-[0.2em] uppercase text-[#6E6A63]">
                    INTERNATIONAL MEASUREMENTS
                  </span>
                  <div className="inline-flex border border-[#E5E2DC]">
                    {(['CM', 'IN'] as const).map((u) => (
                      <button
                        key={u}
                        type="button"
                        onClick={() => setUnit(u)}
                        className={`px-2.5 py-0.5 text-[9px] tracking-[0.14em] cursor-pointer ${
                          unit === u ? 'bg-[#181818] text-[#F6F5F1]' : 'text-[#6E6A63]'
                        }`}
                      >
                        {u}
                      </button>
                    ))}
                  </div>
                </div>
                <table className="w-full text-[11px] text-left">
                  <thead>
                    <tr className="border-b border-[#E5E2DC] text-[9px] tracking-[0.16em] text-[#8C8275]">
                      <th className="py-1.5 font-medium">SIZE</th>
                      <th className="py-1.5 font-medium">EU</th>
                      <th className="py-1.5 font-medium">US</th>
                      <th className="py-1.5 font-medium">UK</th>
                      <th className="py-1.5 font-medium">CHEST</th>
                      <th className="py-1.5 font-medium">WAIST</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E5E2DC]/60">
                    {SIZE_CHART[unit].map((r) => (
                      <tr key={r.size}>
                        <td className="py-1.5 font-medium">{r.size}</td>
                        <td className="py-1.5 text-[#6E6A63]">{r.eu}</td>
                        <td className="py-1.5 text-[#6E6A63]">{r.us}</td>
                        <td className="py-1.5 text-[#6E6A63]">{r.uk}</td>
                        <td className="py-1.5 text-[#6E6A63]">{r.chest}</td>
                        <td className="py-1.5 text-[#6E6A63]">{r.waist}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <MagneticButton
              type="button"
              strength={4}
              disabled={stock <= 0}
              onClick={handleAdd}
              className="mt-5 w-full h-13 bg-[#181818] text-[#F6F5F1] hover:bg-[#2F2D2A] disabled:bg-[#C8C3BA] disabled:cursor-not-allowed text-[11px] tracking-[0.24em] font-medium uppercase inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              {stock <= 0 ? (
                <span>SOLD OUT</span>
              ) : added ? (
                <>
                  <Check className="w-4 h-4 stroke-[2]" />
                  <span>ADDED TO BAG</span>
                </>
              ) : (
                <span>ADD TO BAG · {formatCents(product.priceCents)}</span>
              )}
            </MagneticButton>
          </div>

          {/* Composition & Shipping Details */}
          <div className="mt-8 pt-6 border-t border-[#E5E2DC] space-y-3 text-xs text-[#6E6A63]">
            <p>
              <span className="text-[#181818] font-medium">Composition:</span> {product.material}
            </p>
            <p>
              <span className="text-[#181818] font-medium">Colour:</span> {product.color}
            </p>
            <p>
              <span className="text-[#181818] font-medium">Atelier Care:</span> Specialist dry
              clean only. Delivered in complimentary VELA linen garment cover.
            </p>
            <div className="pt-4 flex flex-wrap gap-5 text-[10px] tracking-[0.14em] uppercase text-[#8C8275]">
              <span className="inline-flex items-center gap-1.5">
                <Globe className="w-3.5 h-3.5 stroke-[1.5] text-[#181818]" />
                DHL Express Worldwide DDP
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 stroke-[1.5] text-[#181818]" />
                30-Day Complimentary Returns
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Styled With Recommendations */}
      {related.length > 0 && (
        <section className="mt-24 pt-12 border-t border-[#E5E2DC]">
          <p className="text-[10px] tracking-[0.26em] uppercase text-[#6E6A63]">
            COMPLETE THE WARDROBE
          </p>
          <h2 className="font-serif text-3xl text-[#181818] font-normal mt-2 mb-8">
            Styled With
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {related.map((item) => (
              <Link
                key={item.id}
                href={`/product/${item.slug}`}
                className="group flex flex-col"
              >
                <div className="h-[320px] bg-[#EFECE6]/55 border border-[#E5E2DC]/80 p-6 flex items-center justify-center overflow-hidden">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="max-h-full max-w-full w-auto h-auto garment-cutout transition-transform duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="mt-3.5 flex items-baseline justify-between gap-3">
                  <span className="text-sm font-medium text-[#181818] group-hover:underline underline-offset-4">
                    {item.name}
                  </span>
                  <span className="text-xs text-[#6E6A63] shrink-0">
                    {formatCents(item.priceCents)}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
