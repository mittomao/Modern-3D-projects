'use client';

import { useMemo, useState } from 'react';
import dynamic from 'next/dynamic';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowLeft,
  Lock,
  ShieldCheck,
  Truck,
  RotateCcw,
  ChevronDown,
  CheckCircle2,
  Gift,
  CreditCard,
  Loader2,
  Sparkles,
  Eye,
  EyeOff,
} from 'lucide-react';
import { BRAND_NAME, PRODUCTS_CATALOG } from '@/data/mockData';
import { useCurrency } from '@/context/CurrencyContext';
import { useCart } from '@/context/CartContext';
import {
  getMannequinSlot,
  getSilhouetteSuggestions,
  MANNEQUIN_SLOT_LABELS,
  resolveActiveOutfit,
} from '@/lib/mannequinLayout';
import type { CartItem, MannequinSlot, OrderRecord, Product } from '@/types';
import type { MannequinGender } from '@/lib/mannequinGeometry';

const AtelierMannequin3D = dynamic(
  () => import('./AtelierMannequin3D').then((m) => m.AtelierMannequin3D),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[300px] flex items-center justify-center">
        <div className="w-24 h-52 vela-shimmer border border-[#DFDBD2]" />
      </div>
    ),
  }
);

interface CheckoutViewProps {
  items: CartItem[];
  onBackToStore: () => void;
  onOrderComplete: (order: OrderRecord) => void;
}

const COUNTRIES = [
  { code: 'IT', name: 'Italy (EU)', eta: '1–2 Business Days' },
  { code: 'FR', name: 'France (EU)', eta: '1–2 Business Days' },
  { code: 'DE', name: 'Germany (EU)', eta: '2–3 Business Days' },
  { code: 'GB', name: 'United Kingdom', eta: '2–3 Business Days' },
  { code: 'US', name: 'United States', eta: '2–4 Business Days' },
  { code: 'CA', name: 'Canada', eta: '3–4 Business Days' },
  { code: 'JP', name: 'Japan', eta: '3–4 Business Days' },
  { code: 'AU', name: 'Australia', eta: '3–5 Business Days' },
];

type PaymentTab = 'card' | 'klarna' | 'paypal';

export function CheckoutView({
  items,
  onBackToStore,
  onOrderComplete,
}: CheckoutViewProps) {
  const { currency, formatPrice } = useCurrency();
  const { addToBag } = useCart();

  // 3D Mannequin gender, explicit per-slot selection, hover highlight & silhouette upsell preview
  const [mannequinGender, setMannequinGender] = useState<MannequinGender>('female');
  const [selectedBySlot, setSelectedBySlot] = useState<
    Partial<Record<MannequinSlot, string | null>>
  >({});
  const [hoveredItemId, setHoveredItemId] = useState<string | null>(null);
  const [previewProduct, setPreviewProduct] = useState<Product | null>(null);

  const mannequinLayers = useMemo(
    () => resolveActiveOutfit(items, selectedBySlot, previewProduct),
    [items, selectedBySlot, previewProduct]
  );

  const wornProductIds = useMemo(
    () => new Set(mannequinLayers.filter((l) => !l.isPreview).map((l) => l.product.id)),
    [mannequinLayers]
  );

  const handleToggleCheckoutWear = (product: Product) => {
    const slot = getMannequinSlot(product);
    const isWorn = wornProductIds.has(product.id);
    setSelectedBySlot((prev) => ({
      ...prev,
      [slot]: isWorn ? null : product.id,
    }));
  };

  const checkoutSuggestions = useMemo(
    () => getSilhouetteSuggestions(items, PRODUCTS_CATALOG, 1),
    [items]
  );

  const handleQuickAddCheckoutSuggestion = (product: Product) => {
    setPreviewProduct(null);
    const availSize =
      product.variants?.find((v) => v.size === 'M' && v.stockQty > 0)?.size ??
      product.variants?.find((v) => v.stockQty > 0)?.size ??
      'M';
    addToBag(product, availSize, { x: window.innerWidth * 0.75, y: window.innerHeight * 0.3 }, 'collection');
  };

  // Contact & International Shipping Form
  const [email, setEmail] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [country, setCountry] = useState('US');
  const [address, setAddress] = useState('');
  const [apartment, setApartment] = useState('');
  const [city, setCity] = useState('');
  const [stateRegion, setStateRegion] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [phone, setPhone] = useState('');

  // Luxury Packaging & Gift Note
  const [includeGiftNote, setIncludeGiftNote] = useState(false);
  const [giftNote, setGiftNote] = useState('');

  // Payment
  const [paymentTab, setPaymentTab] = useState<PaymentTab>('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvc, setCardCvc] = useState('');

  // Promo Code (`ATELIER10`)
  const [promoInput, setPromoInput] = useState('');
  const [promoApplied, setPromoApplied] = useState(false);
  const [promoError, setPromoError] = useState('');

  // UI states
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [orderRef, setOrderRef] = useState<string | null>(null);
  const [confirmedSnapshot, setConfirmedSnapshot] = useState<{
    totalEur: number;
    count: number;
    countryName: string;
    eta: string;
  } | null>(null);

  const selectedCountry = COUNTRIES.find((c) => c.code === country) ?? COUNTRIES[4];

  const subtotalEur = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const discountEur = promoApplied ? Math.round(subtotalEur * 0.1) : 0;
  const shippingEur = subtotalEur >= 450 || subtotalEur === 0 ? 0 : 25;
  const totalEur = Math.max(0, subtotalEur - discountEur + shippingEur);
  const totalCount = items.reduce((sum, item) => sum + item.quantity, 0);

  const handleApplyPromo = (e: React.FormEvent) => {
    e.preventDefault();
    const code = promoInput.trim().toUpperCase();
    if (code === 'ATELIER10') {
      setPromoApplied(true);
      setPromoError('');
    } else {
      setPromoError('Try demo code ATELIER10 for 10% off.');
    }
  };

  const formatCardInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 16);
    return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
  };

  const formatExpiryInput = (raw: string) => {
    const digits = raw.replace(/\D/g, '').slice(0, 4);
    if (digits.length > 2) return `${digits.slice(0, 2)} / ${digits.slice(2)}`;
    return digits;
  };

  const finalizeOrder = () => {
    if (isProcessing) return;
    setIsProcessing(true);
    const snapshot = {
      totalEur,
      count: totalCount,
      countryName: selectedCountry.name,
      eta: selectedCountry.eta,
    };

    window.setTimeout(() => {
      const code = `VLA-2026-${Math.floor(1000 + Math.random() * 9000)}`;
      const record: OrderRecord = {
        orderCode: code,
        createdAt: new Date().toISOString(),
        email: email || 'client@vela-atelier.com',
        customerName: [firstName, lastName].filter(Boolean).join(' ') || 'Atelier Client',
        countryName: selectedCountry.name,
        city: city || selectedCountry.name,
        eta: selectedCountry.eta,
        currency,
        subtotalCents: subtotalEur * 100,
        discountCents: discountEur * 100,
        shippingCents: shippingEur * 100,
        totalCents: totalEur * 100,
        giftNote: includeGiftNote && giftNote.trim() ? giftNote.trim() : undefined,
        status: 'PAID',
        items: items.map((item) => ({
          name: item.product.name,
          size: item.size,
          quantity: item.quantity,
          unitPriceCents: item.product.priceCents,
          image: item.product.image,
        })),
      };
      setConfirmedSnapshot(snapshot);
      setOrderRef(code);
      setIsProcessing(false);
      onOrderComplete(record);
    }, 850);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    finalizeOrder();
  };

  // ORDER CONFIRMATION SCREEN
  if (orderRef && confirmedSnapshot) {
    return (
      <div className="min-h-screen bg-[#F6F5F1] text-[#181818] flex flex-col">
        <header className="h-16 border-b border-[#E5E2DC] px-5 md:px-10 flex items-center justify-center">
          <span className="font-serif text-xl tracking-[0.36em] text-[#181818] pl-[0.36em]">
            {BRAND_NAME}
          </span>
        </header>

        <main className="flex-1 flex items-center justify-center px-5 py-16">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
            className="w-full max-w-xl border border-[#E5E2DC] bg-[#F6F5F1] p-8 md:p-12 text-center"
          >
            <CheckCircle2 className="w-10 h-10 stroke-[1.2] text-[#181818] mx-auto mb-5" />
            <p className="text-[10px] tracking-[0.26em] uppercase text-[#6E6A63]">
              ORDER CONFIRMED · {orderRef}
            </p>
            <h1 className="font-serif text-3xl md:text-4xl font-normal text-[#181818] mt-3">
              Thank you{firstName ? `, ${firstName}` : ''}
            </h1>
            <p className="text-xs md:text-[13px] text-[#6E6A63] leading-relaxed mt-4 max-w-md mx-auto">
              Your {confirmedSnapshot.count} atelier piece{confirmedSnapshot.count === 1 ? '' : 's'} will be
              prepared in our Milan studio and dispatched via insured DHL Express (DDP) to{' '}
              <span className="text-[#181818]">{city || confirmedSnapshot.countryName}</span>.
            </p>

            <div className="mt-8 pt-6 border-t border-b border-[#E5E2DC] py-5 grid grid-cols-2 gap-4 text-left text-xs">
              <div>
                <p className="text-[9px] tracking-[0.22em] uppercase text-[#8C8275]">
                  ESTIMATED DELIVERY
                </p>
                <p className="text-[#181818] mt-1">{confirmedSnapshot.eta}</p>
              </div>
              <div className="text-right">
                <p className="text-[9px] tracking-[0.22em] uppercase text-[#8C8275]">
                  TOTAL PAID (DDP)
                </p>
                <p className="font-serif text-xl text-[#181818] mt-0.5">
                  {formatPrice(confirmedSnapshot.totalEur)}
                </p>
              </div>
              {includeGiftNote && giftNote.trim() && (
                <div className="col-span-2 pt-3 border-t border-[#E5E2DC]/60">
                  <p className="text-[9px] tracking-[0.22em] uppercase text-[#8C8275]">
                    HANDWRITTEN ATELIER CARD
                  </p>
                  <p className="font-serif italic text-sm text-[#181818] mt-1">
                    &ldquo;{giftNote.trim()}&rdquo;
                  </p>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onBackToStore}
              className="mt-8 h-12 px-8 bg-[#181818] text-[#F6F5F1] hover:bg-[#2F2D2A] text-[10px] tracking-[0.24em] uppercase font-medium transition-colors cursor-pointer"
            >
              CONTINUE EXPLORING {BRAND_NAME}
            </button>
          </motion.div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F5F1] text-[#181818] flex flex-col">
      {/* Distraction-Free Checkout Header */}
      <header className="sticky top-0 z-40 h-16 bg-[#F6F5F1]/95 backdrop-blur-md border-b border-[#E5E2DC]">
        <div className="max-w-[1360px] mx-auto px-5 md:px-10 h-full grid grid-cols-3 items-center">
          <div>
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-2 text-[10px] tracking-[0.2em] uppercase text-[#6E6A63] hover:text-[#181818] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 stroke-[1.5]" />
              <span className="hidden sm:inline">RETURN TO STORE</span>
            </button>
          </div>

          <div className="flex justify-center">
            <span className="font-serif text-xl tracking-[0.36em] text-[#181818] pl-[0.36em]">
              {BRAND_NAME}
            </span>
          </div>

          <div className="flex justify-end">
            <span className="inline-flex items-center gap-1.5 text-[9px] md:text-[10px] tracking-[0.2em] uppercase text-[#6E6A63]">
              <Lock className="w-3 h-3 stroke-[1.5]" />
              <span className="hidden sm:inline">SECURE CHECKOUT</span>
            </span>
          </div>
        </div>
      </header>

      {/* Mobile Collapsible Order Summary Bar */}
      <div className="lg:hidden border-b border-[#E5E2DC] bg-[#F0EEE8]">
        <button
          type="button"
          onClick={() => setMobileSummaryOpen((o) => !o)}
          className="w-full px-5 py-4 flex items-center justify-between text-xs cursor-pointer"
        >
          <span className="inline-flex items-center gap-2 text-[10px] tracking-[0.2em] uppercase text-[#181818]">
            <span>ORDER SUMMARY ({totalCount})</span>
            <ChevronDown
              className={`w-3.5 h-3.5 transition-transform ${
                mobileSummaryOpen ? 'rotate-180' : ''
              }`}
            />
          </span>
          <span className="font-serif text-lg text-[#181818]">
            {formatPrice(totalEur)}
          </span>
        </button>

        <AnimatePresence initial={false}>
          {mobileSummaryOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-[#E5E2DC] px-5 py-4 space-y-3"
            >
              {items.map((item) => (
                <div key={item.key} className="flex items-center justify-between text-xs">
                  <span className="text-[#181818]">
                    {item.product.name} ({item.size}) × {item.quantity}
                  </span>
                  <span className="text-[#6E6A63]">
                    {formatPrice(item.product.price * item.quantity)}
                  </span>
                </div>
              ))}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Main Split-Screen 58% / 42% Checkout Layout */}
      <main className="flex-1 max-w-[1360px] w-full mx-auto grid grid-cols-1 lg:grid-cols-[58%_42%]">
        {/* LEFT COLUMN (58%): Express Checkout + Progressive Single-Page Form */}
        <div className="px-5 md:px-10 lg:pr-14 py-10 md:py-12">
          {/* Express 1-Tap International Payment Strip */}
          <div>
            <p className="text-[10px] tracking-[0.24em] uppercase text-[#6E6A63] text-center mb-3.5">
              EXPRESS CHECKOUT
            </p>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={finalizeOrder}
                className="h-11 bg-[#181818] text-[#F6F5F1] hover:bg-[#2F2D2A] text-[11px] tracking-[0.16em] font-medium transition-colors cursor-pointer"
              >
                Apple Pay / G Pay
              </button>
              <button
                type="button"
                onClick={finalizeOrder}
                className="h-11 border border-[#181818] text-[#181818] hover:bg-[#181818] hover:text-[#F6F5F1] text-[11px] tracking-[0.16em] font-medium transition-colors cursor-pointer"
              >
                PayPal Express
              </button>
            </div>
            <div className="flex items-center gap-4 my-8">
              <div className="h-[1px] flex-1 bg-[#E5E2DC]" />
              <span className="text-[9px] tracking-[0.24em] uppercase text-[#8C8275]">
                OR CONTINUE WITH EMAIL
              </span>
              <div className="h-[1px] flex-1 bg-[#E5E2DC]" />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-10">
            {/* STEP 01: Contact & International Shipping */}
            <section>
              <div className="flex items-baseline justify-between mb-5">
                <h2 className="font-serif text-2xl text-[#181818] font-normal">
                  01 · Contact & Shipping
                </h2>
                <span className="text-[10px] tracking-[0.18em] uppercase text-[#8C8275]">
                  WORLDWIDE DDP
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-[9px] tracking-[0.22em] uppercase text-[#6E6A63] mb-1.5">
                    EMAIL ADDRESS *
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="client@domain.com"
                    className="w-full h-11 px-3.5 bg-transparent border border-[#E5E2DC] focus:border-[#181818] text-xs text-[#181818] placeholder:text-[#A8A298] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[9px] tracking-[0.22em] uppercase text-[#6E6A63] mb-1.5">
                    FIRST NAME *
                  </label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="Elena"
                    className="w-full h-11 px-3.5 bg-transparent border border-[#E5E2DC] focus:border-[#181818] text-xs text-[#181818] placeholder:text-[#A8A298] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[9px] tracking-[0.22em] uppercase text-[#6E6A63] mb-1.5">
                    LAST NAME *
                  </label>
                  <input
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Rossi"
                    className="w-full h-11 px-3.5 bg-transparent border border-[#E5E2DC] focus:border-[#181818] text-xs text-[#181818] placeholder:text-[#A8A298] focus:outline-none transition-colors"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[9px] tracking-[0.22em] uppercase text-[#6E6A63] mb-1.5">
                    COUNTRY / REGION *
                  </label>
                  <select
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    className="w-full h-11 px-3.5 bg-[#F6F5F1] border border-[#E5E2DC] focus:border-[#181818] text-xs text-[#181818] focus:outline-none transition-colors cursor-pointer"
                  >
                    {COUNTRIES.map((c) => (
                      <option key={c.code} value={c.code}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[9px] tracking-[0.22em] uppercase text-[#6E6A63] mb-1.5">
                    STREET ADDRESS *
                  </label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Via Montenapoleone 14"
                    className="w-full h-11 px-3.5 bg-transparent border border-[#E5E2DC] focus:border-[#181818] text-xs text-[#181818] placeholder:text-[#A8A298] focus:outline-none transition-colors"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-[9px] tracking-[0.22em] uppercase text-[#6E6A63] mb-1.5">
                    APARTMENT, SUITE, FLOOR (OPTIONAL)
                  </label>
                  <input
                    type="text"
                    value={apartment}
                    onChange={(e) => setApartment(e.target.value)}
                    placeholder="Suite 4B"
                    className="w-full h-11 px-3.5 bg-transparent border border-[#E5E2DC] focus:border-[#181818] text-xs text-[#181818] placeholder:text-[#A8A298] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[9px] tracking-[0.22em] uppercase text-[#6E6A63] mb-1.5">
                    CITY *
                  </label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="New York"
                    className="w-full h-11 px-3.5 bg-transparent border border-[#E5E2DC] focus:border-[#181818] text-xs text-[#181818] placeholder:text-[#A8A298] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[9px] tracking-[0.22em] uppercase text-[#6E6A63] mb-1.5">
                    STATE / PROVINCE
                  </label>
                  <input
                    type="text"
                    value={stateRegion}
                    onChange={(e) => setStateRegion(e.target.value)}
                    placeholder="NY"
                    className="w-full h-11 px-3.5 bg-transparent border border-[#E5E2DC] focus:border-[#181818] text-xs text-[#181818] placeholder:text-[#A8A298] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[9px] tracking-[0.22em] uppercase text-[#6E6A63] mb-1.5">
                    POSTAL / ZIP CODE *
                  </label>
                  <input
                    type="text"
                    required
                    value={postalCode}
                    onChange={(e) => setPostalCode(e.target.value)}
                    placeholder="10012"
                    className="w-full h-11 px-3.5 bg-transparent border border-[#E5E2DC] focus:border-[#181818] text-xs text-[#181818] placeholder:text-[#A8A298] focus:outline-none transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-[9px] tracking-[0.22em] uppercase text-[#6E6A63] mb-1.5">
                    PHONE (FOR DHL COURIER) *
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+1 (212) 555-0194"
                    className="w-full h-11 px-3.5 bg-transparent border border-[#E5E2DC] focus:border-[#181818] text-xs text-[#181818] placeholder:text-[#A8A298] focus:outline-none transition-colors"
                  />
                </div>
              </div>
            </section>

            {/* STEP 02: Delivery Method & Signature Atelier Packaging */}
            <section className="pt-8 border-t border-[#E5E2DC]">
              <h2 className="font-serif text-2xl text-[#181818] font-normal mb-5">
                02 · Delivery & Atelier Packaging
              </h2>

              <div className="border border-[#181818] p-4 flex items-start justify-between gap-4 bg-[#181818]/[0.02]">
                <div>
                  <p className="text-xs font-medium text-[#181818]">
                    DHL Express Worldwide · {selectedCountry.eta}
                  </p>
                  <p className="text-[11px] text-[#6E6A63] mt-1">
                    Delivered Duty Paid (DDP) — All customs duties & local VAT included.
                  </p>
                </div>
                <span className="text-[11px] tracking-[0.16em] uppercase font-medium text-[#181818] shrink-0">
                  {shippingEur === 0 ? 'COMPLIMENTARY' : formatPrice(shippingEur)}
                </span>
              </div>

              {/* Complimentary Signature Packaging & Handwritten Note Toggle */}
              <div className="mt-4 border border-[#E5E2DC] p-4">
                <label className="flex items-start gap-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeGiftNote}
                    onChange={(e) => setIncludeGiftNote(e.target.checked)}
                    className="mt-0.5 accent-[#181818] cursor-pointer"
                  />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#181818]">
                        <Gift className="w-3.5 h-3.5 stroke-[1.5]" />
                        <span>Signature Linen Garment Cover & Handwritten Card</span>
                      </span>
                      <span className="text-[10px] tracking-[0.16em] uppercase text-[#8C8275]">
                        COMPLIMENTARY
                      </span>
                    </div>
                    <p className="text-[11px] text-[#6E6A63] mt-1">
                      Presented in archival cotton tissue with an embossed VELA note card.
                    </p>
                  </div>
                </label>

                <AnimatePresence initial={false}>
                  {includeGiftNote && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: 'auto', opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="mt-4 pt-3 border-t border-[#E5E2DC]">
                        <textarea
                          rows={2}
                          maxLength={140}
                          value={giftNote}
                          onChange={(e) => setGiftNote(e.target.value)}
                          placeholder="Write your personal message (max 140 characters)..."
                          className="w-full p-3 bg-transparent border border-[#E5E2DC] focus:border-[#181818] text-xs font-serif italic text-[#181818] placeholder:font-sans placeholder:not-italic placeholder:text-[#A8A298] focus:outline-none resize-none"
                        />
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </section>

            {/* STEP 03: Payment Method (Stripe-ready UI) */}
            <section className="pt-8 border-t border-[#E5E2DC]">
              <h2 className="font-serif text-2xl text-[#181818] font-normal mb-5">
                03 · Payment
              </h2>

              <div className="grid grid-cols-3 border border-[#E5E2DC] divide-x divide-[#E5E2DC] mb-5">
                {(
                  [
                    { id: 'card', label: 'Credit / Debit' },
                    { id: 'klarna', label: 'Klarna · Pay in 3' },
                    { id: 'paypal', label: 'PayPal' },
                  ] as const
                ).map((tab) => {
                  const active = paymentTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setPaymentTab(tab.id)}
                      className={`h-11 text-[10px] tracking-[0.18em] uppercase font-medium transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#181818] text-[#F6F5F1]'
                          : 'bg-transparent text-[#6E6A63] hover:text-[#181818]'
                      }`}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {paymentTab === 'card' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-5 border border-[#E5E2DC]">
                  <div className="sm:col-span-2">
                    <label className="block text-[9px] tracking-[0.22em] uppercase text-[#6E6A63] mb-1.5">
                      CARD NUMBER *
                    </label>
                    <div className="relative">
                      <input
                        type="text"
                        required
                        inputMode="numeric"
                        value={cardNumber}
                        onChange={(e) => setCardNumber(formatCardInput(e.target.value))}
                        placeholder="4242 4242 4242 4242"
                        className="w-full h-11 pl-3.5 pr-10 bg-transparent border border-[#E5E2DC] focus:border-[#181818] text-xs text-[#181818] placeholder:text-[#A8A298] focus:outline-none"
                      />
                      <CreditCard className="w-4 h-4 stroke-[1.5] text-[#8C8275] absolute right-3.5 top-1/2 -translate-y-1/2" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-[9px] tracking-[0.22em] uppercase text-[#6E6A63] mb-1.5">
                      EXPIRATION (MM / YY) *
                    </label>
                    <input
                      type="text"
                      required
                      inputMode="numeric"
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(formatExpiryInput(e.target.value))}
                      placeholder="09 / 29"
                      className="w-full h-11 px-3.5 bg-transparent border border-[#E5E2DC] focus:border-[#181818] text-xs text-[#181818] placeholder:text-[#A8A298] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-[9px] tracking-[0.22em] uppercase text-[#6E6A63] mb-1.5">
                      SECURITY CODE (CVC) *
                    </label>
                    <input
                      type="text"
                      required
                      inputMode="numeric"
                      maxLength={4}
                      value={cardCvc}
                      onChange={(e) => setCardCvc(e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="842"
                      className="w-full h-11 px-3.5 bg-transparent border border-[#E5E2DC] focus:border-[#181818] text-xs text-[#181818] placeholder:text-[#A8A298] focus:outline-none"
                    />
                  </div>
                </div>
              ) : (
                <div className="p-5 border border-[#E5E2DC] text-xs text-[#6E6A63] leading-relaxed">
                  {paymentTab === 'klarna'
                    ? `Split your purchase into 3 interest-free installments of ${formatPrice(
                        Math.round(totalEur / 3)
                      )} via Klarna.`
                    : 'You will be redirected to PayPal to authorize your payment securely.'}
                </div>
              )}

              {/* Primary Complete Order CTA */}
              <button
                type="submit"
                disabled={isProcessing || items.length === 0}
                className="mt-7 w-full h-[54px] bg-[#181818] text-[#F6F5F1] hover:bg-[#2F2D2A] disabled:opacity-60 text-[11px] tracking-[0.24em] font-medium uppercase inline-flex items-center justify-center gap-2.5 transition-colors cursor-pointer"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>PROCESSING PAYMENT...</span>
                  </>
                ) : (
                  <span>COMPLETE ORDER · {formatPrice(totalEur)}</span>
                )}
              </button>
            </section>
          </form>
        </div>

        {/* RIGHT COLUMN (42%, Sticky): Editorial Order Summary */}
        <aside className="hidden lg:block bg-[#F0EEE8] border-l border-[#E5E2DC] px-10 py-12">
          <div className="sticky top-28">
            <div className="flex items-baseline justify-between pb-4 border-b border-[#DFDBD2]">
              <h2 className="text-[10px] tracking-[0.24em] uppercase text-[#181818] font-medium">
                ORDER SUMMARY
              </h2>
              <span className="text-[11px] text-[#6E6A63]">{totalCount} PIECES</span>
            </div>

            {/* 3D Atelier Outfit Silhouette Preview (only shown once >= 1 item is tried on) */}
            <AnimatePresence initial={false}>
              {items.length > 0 && mannequinLayers.length > 0 && (
                <motion.div
                  key="checkout-mannequin-3d"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="my-4 p-3.5 bg-[#F6F5F1]/90 border border-[#DFDBD2]">
                <div className="flex items-center justify-between gap-2 text-[9px] tracking-[0.2em] uppercase text-[#6E6A63] mb-1">
                  <span>YOUR SILHOUETTE · 3D</span>
                  <div
                    className="inline-flex border border-[#DFDBD2] bg-[#F0EEE8]"
                    role="radiogroup"
                    aria-label="Mannequin silhouette gender"
                  >
                    {(['female', 'male'] as const).map((g) => (
                      <button
                        key={g}
                        type="button"
                        onClick={() => setMannequinGender(g)}
                        className={`px-2 py-0.5 text-[9px] tracking-[0.18em] uppercase transition-colors cursor-pointer ${
                          mannequinGender === g
                            ? 'bg-[#181818] text-[#F6F5F1]'
                            : 'text-[#6E6A63] hover:text-[#181818]'
                        }`}
                      >
                        {g}
                      </button>
                    ))}
                  </div>
                </div>
                <AtelierMannequin3D
                  layers={mannequinLayers}
                  gender={mannequinGender}
                  highlightedProductId={previewProduct?.id ?? hoveredItemId}
                  compact
                />
                <div className="flex flex-wrap items-center justify-center gap-1.5 mt-1 min-h-[20px]">
                  {mannequinLayers.length === 0 ? (
                    <span className="text-[9px] tracking-[0.16em] uppercase text-[#8C8275]">
                      SELECT ITEMS BELOW TO TRY ON
                    </span>
                  ) : (
                    <>
                      {mannequinLayers.map((layer) => (
                        <span
                          key={`${layer.slot}-${layer.product.id}`}
                          className="px-2 py-0.5 text-[9px] tracking-[0.14em] uppercase border border-[#DFDBD2] text-[#6E6A63] bg-[#F0EEE8]/60"
                        >
                          {MANNEQUIN_SLOT_LABELS[layer.slot]}
                        </span>
                      ))}
                      {wornProductIds.size > 0 && (
                        <button
                          type="button"
                          onClick={() => setSelectedBySlot({})}
                          className="px-1.5 py-0.5 text-[9px] tracking-[0.16em] uppercase text-[#8C8275] hover:text-[#181818] underline underline-offset-2 cursor-pointer"
                        >
                          CLEAR
                        </button>
                      )}
                    </>
                  )}
                </div>
                {checkoutSuggestions.length > 0 && (
                  <div className="mt-2.5 pt-2.5 border-t border-[#E5E2DC]">
                    <div className="flex items-center gap-1 text-[9px] tracking-[0.2em] uppercase text-[#6E6A63] mb-2">
                      <Sparkles className="w-2.5 h-2.5 stroke-[1.5] text-[#8C8275]" />
                      <span>COMPLETE THE SILHOUETTE</span>
                    </div>
                    {checkoutSuggestions.map((prod) => (
                      <div
                        key={prod.id}
                        onMouseEnter={() => setPreviewProduct(prod)}
                        onMouseLeave={() =>
                          setPreviewProduct((curr) => (curr?.id === prod.id ? null : curr))
                        }
                        className="flex items-center gap-2.5"
                      >
                        <div className="w-8 h-10 bg-[#EFECE6]/70 p-0.5 flex items-center justify-center shrink-0">
                          <img
                            src={prod.image}
                            alt={prod.name}
                            className="w-full h-full garment-cutout"
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[11px] font-medium text-[#181818] truncate">
                            {prod.name}
                          </p>
                          <p className="text-[10px] text-[#8C8275]">
                            {MANNEQUIN_SLOT_LABELS[getMannequinSlot(prod)]} · {formatPrice(prod.price)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleQuickAddCheckoutSuggestion(prod)}
                          className="shrink-0 h-7 px-2.5 border border-[#181818] text-[9px] tracking-[0.18em] uppercase text-[#181818] hover:bg-[#181818] hover:text-[#F6F5F1] transition-colors cursor-pointer"
                        >
                          + ADD
                        </button>
                      </div>
                    ))}
                  </div>
                )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Line Items with Transparent PNG Cutouts & Explicit Mannequin Try-On Toggle */}
            <ul className="divide-y divide-[#DFDBD2] max-h-[26vh] overflow-y-auto pr-1 my-4">
              {items.map((item) => {
                const isWorn = wornProductIds.has(item.product.id);
                const slotLabel = MANNEQUIN_SLOT_LABELS[getMannequinSlot(item.product)];
                return (
                  <li
                    key={item.key}
                    onMouseEnter={() => setHoveredItemId(item.product.id)}
                    onMouseLeave={() =>
                      setHoveredItemId((curr) => (curr === item.product.id ? null : curr))
                    }
                    className="py-3.5 flex items-center gap-4 hover:bg-[#E7E3DA]/40 px-1.5 -mx-1.5 transition-colors"
                  >
                    <div className="w-16 h-20 bg-[#F6F5F1] border border-[#E5E2DC] p-1.5 flex items-center justify-center shrink-0">
                      <img
                        src={item.product.image}
                        alt={item.product.name}
                        className="w-full h-full garment-cutout"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-medium text-[#181818] truncate">
                        {item.product.name}
                      </p>
                      <p className="text-[11px] text-[#6E6A63] mt-0.5">
                        Size {item.size} · Qty {item.quantity}
                      </p>
                      <button
                        type="button"
                        onClick={() => handleToggleCheckoutWear(item.product)}
                        className={`mt-1.5 inline-flex items-center gap-1 text-[9px] tracking-[0.14em] uppercase px-2 py-0.5 border transition-colors cursor-pointer ${
                          isWorn
                            ? 'border-[#181818] bg-[#181818] text-[#F6F5F1]'
                            : 'border-[#D8D3C9] text-[#6E6A63] hover:border-[#181818] hover:text-[#181818]'
                        }`}
                      >
                        {isWorn ? (
                          <>
                            <Eye className="w-2.5 h-2.5 stroke-[1.8]" />
                            <span>ON MANNEQUIN · {slotLabel}</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-2.5 h-2.5 stroke-[1.8]" />
                            <span>TRY ON · {slotLabel}</span>
                          </>
                        )}
                      </button>
                    </div>
                    <span className="text-xs text-[#181818] shrink-0">
                      {formatPrice(item.product.price * item.quantity)}
                    </span>
                  </li>
                );
              })}
            </ul>

            {/* Atelier Promo Code */}
            <form onSubmit={handleApplyPromo} className="pt-4 border-t border-[#DFDBD2]">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code (try ATELIER10)"
                  disabled={promoApplied}
                  className="flex-1 h-10 px-3 bg-[#F6F5F1] border border-[#DFDBD2] focus:border-[#181818] text-[11px] text-[#181818] placeholder:text-[#8C8275] focus:outline-none uppercase tracking-wider"
                />
                <button
                  type="submit"
                  disabled={promoApplied}
                  className="h-10 px-4 border border-[#181818] text-[10px] tracking-[0.2em] uppercase text-[#181818] hover:bg-[#181818] hover:text-[#F6F5F1] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {promoApplied ? 'APPLIED' : 'APPLY'}
                </button>
              </div>
              {promoError && <p className="text-[10px] text-[#8C5A4C] mt-1.5">{promoError}</p>}
            </form>

            {/* Totals Breakdown */}
            <div className="mt-6 pt-5 border-t border-[#DFDBD2] space-y-2.5 text-xs">
              <div className="flex justify-between text-[#6E6A63]">
                <span>Subtotal</span>
                <span className="text-[#181818]">{formatPrice(subtotalEur)}</span>
              </div>
              {promoApplied && (
                <div className="flex justify-between text-[#181818]">
                  <span>Atelier Privilege (ATELIER10 · 10%)</span>
                  <span>−{formatPrice(discountEur)}</span>
                </div>
              )}
              <div className="flex justify-between text-[#6E6A63]">
                <span>DHL Express ({selectedCountry.eta})</span>
                <span className="text-[#181818]">
                  {shippingEur === 0 ? 'Complimentary' : formatPrice(shippingEur)}
                </span>
              </div>
              <div className="flex justify-between text-[#6E6A63]">
                <span>Estimated VAT & Duties (DDP)</span>
                <span className="text-[#181818]">Included</span>
              </div>

              <div className="pt-4 mt-4 border-t border-[#181818]/20 flex items-baseline justify-between">
                <span className="text-[11px] tracking-[0.22em] uppercase font-medium text-[#181818]">
                  TOTAL
                </span>
                <span className="font-serif text-3xl text-[#181818]">
                  {formatPrice(totalEur)}
                </span>
              </div>
            </div>

            {/* 3 Luxury Trust Micro-Badges */}
            <div className="mt-8 pt-6 border-t border-[#DFDBD2] grid grid-cols-3 gap-3 text-center text-[9px] tracking-[0.14em] uppercase text-[#6E6A63]">
              <div className="flex flex-col items-center gap-1.5">
                <RotateCcw className="w-3.5 h-3.5 stroke-[1.4] text-[#181818]" />
                <span>30-Day Returns</span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <Truck className="w-3.5 h-3.5 stroke-[1.4] text-[#181818]" />
                <span>Insured DHL DDP</span>
              </div>
              <div className="flex flex-col items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 stroke-[1.4] text-[#181818]" />
                <span>256-Bit SSL</span>
              </div>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}
