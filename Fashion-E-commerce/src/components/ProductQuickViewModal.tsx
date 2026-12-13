'use client';

import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Ruler, Check, ShieldCheck, Globe } from 'lucide-react';
import { SIZES, type Product, type Size } from '../types';
import { useCurrency } from '../context/CurrencyContext';
import { MagneticButton } from './MagneticButton';

interface ProductQuickViewModalProps {
  product: Product | null;
  onClose: () => void;
  onAddToBag: (
    product: Product,
    size: Size,
    origin: { x: number; y: number },
    source: 'collection'
  ) => void;
}

const SIZE_CHART_CM = [
  { size: 'XS', eu: '34', us: '2', uk: '6', chest: '82–86', waist: '64–68', hip: '88–92' },
  { size: 'S', eu: '36', us: '4', uk: '8', chest: '86–90', waist: '68–72', hip: '92–96' },
  { size: 'M', eu: '38', us: '6', uk: '10', chest: '90–94', waist: '72–76', hip: '96–100' },
  { size: 'L', eu: '40', us: '8', uk: '12', chest: '94–100', waist: '76–82', hip: '100–106' },
];

const SIZE_CHART_IN = [
  { size: 'XS', eu: '34', us: '2', uk: '6', chest: '32–34', waist: '25–27', hip: '34.5–36' },
  { size: 'S', eu: '36', us: '4', uk: '8', chest: '34–35.5', waist: '27–28.5', hip: '36–38' },
  { size: 'M', eu: '38', us: '6', uk: '10', chest: '35.5–37', waist: '28.5–30', hip: '38–39.5' },
  { size: 'L', eu: '40', us: '8', uk: '12', chest: '37–39.5', waist: '30–32', hip: '39.5–41.5' },
];

export function ProductQuickViewModal({
  product,
  onClose,
  onAddToBag,
}: ProductQuickViewModalProps) {
  const { formatPrice } = useCurrency();
  const [selectedSize, setSelectedSize] = useState<Size>('M');
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [unit, setUnit] = useState<'CM' | 'IN'>('CM');
  const [added, setAdded] = useState(false);
  const imgBoxRef = useRef<HTMLDivElement | null>(null);

  const handleAdd = () => {
    if (!product) return;
    const rect = imgBoxRef.current?.getBoundingClientRect();
    onAddToBag(
      product,
      selectedSize,
      {
        x: rect ? rect.left + rect.width / 2 : window.innerWidth / 2,
        y: rect ? rect.top + rect.height / 2 : window.innerHeight / 2,
      },
      'collection'
    );
    setAdded(true);
    window.setTimeout(() => {
      setAdded(false);
      onClose();
    }, 650);
  };

  const rows = unit === 'CM' ? SIZE_CHART_CM : SIZE_CHART_IN;

  return (
    <AnimatePresence>
      {product && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-50 bg-[#181818]/40 backdrop-blur-xs"
          />

          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 md:p-8 pointer-events-none">
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 14, scale: 0.97 }}
              transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
              className="pointer-events-auto relative w-full max-w-[920px] max-h-[90vh] overflow-y-auto bg-[#F6F5F1] border border-[#E5E2DC] grid grid-cols-1 md:grid-cols-2"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={onClose}
                aria-label="Close product view"
                className="absolute top-4 right-4 z-10 w-9 h-9 flex items-center justify-center text-[#6E6A63] hover:text-[#181818] cursor-pointer"
              >
                <X className="w-4 h-4 stroke-[1.5]" />
              </button>

              {/* Left Studio Cutout Image */}
              <div
                ref={imgBoxRef}
                className="bg-[#EFECE6]/70 p-8 md:p-12 flex items-center justify-center min-h-[320px] md:min-h-[520px] border-b md:border-b-0 md:border-r border-[#E5E2DC]"
              >
                <img
                  src={product.image}
                  alt={product.name}
                  className="max-h-[380px] w-auto garment-cutout"
                />
              </div>

              {/* Right Details / Size Guide */}
              <div className="p-6 md:p-9 flex flex-col justify-between">
                <div>
                  <p className="text-[10px] tracking-[0.24em] text-[#6E6A63] uppercase">
                    {product.category} · {product.color}
                  </p>
                  <h2 className="font-serif text-3xl text-[#181818] font-normal leading-tight mt-2">
                    {product.name}
                  </h2>
                  <p className="text-lg text-[#181818] mt-2">
                    {formatPrice(product.price)}
                  </p>

                  {/* View Toggle: Details vs International Size Guide */}
                  <div className="flex items-center gap-6 mt-5 pb-3 border-b border-[#E5E2DC]">
                    <button
                      type="button"
                      onClick={() => setShowSizeGuide(false)}
                      className={`text-[10px] tracking-[0.22em] uppercase pb-1 border-b transition-colors cursor-pointer ${
                        !showSizeGuide
                          ? 'text-[#181818] border-[#181818] font-medium'
                          : 'text-[#8C8275] border-transparent hover:text-[#181818]'
                      }`}
                    >
                      DETAILS
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSizeGuide(true)}
                      className={`inline-flex items-center gap-1.5 text-[10px] tracking-[0.22em] uppercase pb-1 border-b transition-colors cursor-pointer ${
                        showSizeGuide
                          ? 'text-[#181818] border-[#181818] font-medium'
                          : 'text-[#8C8275] border-transparent hover:text-[#181818]'
                      }`}
                    >
                      <Ruler className="w-3 h-3 stroke-[1.5]" />
                      <span>SIZE GUIDE (EU / US / UK)</span>
                    </button>
                  </div>

                  {!showSizeGuide ? (
                    <div className="mt-5 space-y-4">
                      <p className="text-xs text-[#6E6A63] leading-relaxed">
                        {product.description}
                      </p>
                      <div className="text-[11px] text-[#6E6A63] space-y-1.5 pt-2 border-t border-[#E5E2DC]/70">
                        <p>
                          <span className="text-[#181818] font-medium">Composition:</span>{' '}
                          {product.material}
                        </p>
                        <p>
                          <span className="text-[#181818] font-medium">Origin:</span> Hand-finished
                          in Milan, Italy
                        </p>
                        <p>
                          <span className="text-[#181818] font-medium">Care:</span> Specialist dry
                          clean only. Store in complimentary linen garment cover.
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-4">
                      <div className="flex items-center justify-between mb-3">
                        <span className="text-[10px] tracking-[0.16em] uppercase text-[#6E6A63]">
                          INTERNATIONAL CONVERSION
                        </span>
                        <div className="inline-flex border border-[#E5E2DC]">
                          {(['CM', 'IN'] as const).map((u) => (
                            <button
                              key={u}
                              type="button"
                              onClick={() => setUnit(u)}
                              className={`px-2.5 py-0.5 text-[10px] tracking-[0.14em] cursor-pointer ${
                                unit === u
                                  ? 'bg-[#181818] text-[#F6F5F1]'
                                  : 'text-[#6E6A63] hover:text-[#181818]'
                              }`}
                            >
                              {u}
                            </button>
                          ))}
                        </div>
                      </div>
                      <table className="w-full text-[11px] text-left border-collapse">
                        <thead>
                          <tr className="border-b border-[#E5E2DC] text-[9px] tracking-[0.16em] text-[#8C8275] uppercase">
                            <th className="py-2 font-medium">SIZE</th>
                            <th className="py-2 font-medium">EU</th>
                            <th className="py-2 font-medium">US</th>
                            <th className="py-2 font-medium">UK</th>
                            <th className="py-2 font-medium">CHEST</th>
                            <th className="py-2 font-medium">WAIST</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#E5E2DC]/60 text-[#181818]">
                          {rows.map((r) => (
                            <tr
                              key={r.size}
                              className={selectedSize === r.size ? 'bg-[#181818]/[0.04]' : ''}
                            >
                              <td className="py-2 font-medium">{r.size}</td>
                              <td className="py-2 text-[#6E6A63]">{r.eu}</td>
                              <td className="py-2 text-[#6E6A63]">{r.us}</td>
                              <td className="py-2 text-[#6E6A63]">{r.uk}</td>
                              <td className="py-2 text-[#6E6A63]">{r.chest}</td>
                              <td className="py-2 text-[#6E6A63]">{r.waist}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Size Selector & Add CTA */}
                <div className="mt-7 pt-5 border-t border-[#E5E2DC]">
                  <div className="flex items-center justify-between mb-2.5">
                    <span className="text-[10px] tracking-[0.2em] uppercase text-[#6E6A63]">
                      SELECT SIZE
                    </span>
                    <span className="text-[10px] text-[#8C8275]">Fits true to size</span>
                  </div>
                  <div className="grid grid-cols-4 gap-2 mb-4">
                    {SIZES.map((size) => {
                      const active = selectedSize === size;
                      return (
                        <button
                          key={size}
                          type="button"
                          onClick={() => setSelectedSize(size)}
                          className={`h-9 text-[11px] tracking-[0.14em] font-medium border transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#181818] text-[#F6F5F1] border-[#181818]'
                              : 'border-[#E5E2DC] text-[#6E6A63] hover:border-[#181818] hover:text-[#181818]'
                          }`}
                        >
                          {size}
                        </button>
                      );
                    })}
                  </div>

                  <MagneticButton
                    type="button"
                    strength={4}
                    onClick={handleAdd}
                    className="w-full h-12 bg-[#181818] text-[#F6F5F1] hover:bg-[#2F2D2A] text-[10px] tracking-[0.24em] font-medium uppercase inline-flex items-center justify-center gap-2 transition-colors cursor-pointer"
                  >
                    {added ? (
                      <>
                        <Check className="w-3.5 h-3.5 stroke-[2]" />
                        <span>ADDED TO BAG</span>
                      </>
                    ) : (
                      <span>ADD TO BAG · {formatPrice(product.price)}</span>
                    )}
                  </MagneticButton>

                  <div className="mt-4 flex items-center justify-between text-[10px] text-[#8C8275]">
                    <span className="inline-flex items-center gap-1.5">
                      <Globe className="w-3 h-3 stroke-[1.5]" />
                      DHL Express DDP Worldwide
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <ShieldCheck className="w-3 h-3 stroke-[1.5]" />
                      30-Day Complimentary Returns
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </>
      )}
    </AnimatePresence>
  );
}
