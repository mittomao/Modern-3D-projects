'use client';

import { use, useEffect, useState } from 'react';
import Link from 'next/link';
import { CheckCircle2, Package, Truck, Sparkles, ArrowLeft } from 'lucide-react';
import { useCart } from '@/context/CartContext';
import { useCurrency } from '@/context/CurrencyContext';
import type { OrderRecord } from '@/types';

const STEPS = [
  { key: 'PAID', label: 'Order Confirmed', icon: CheckCircle2 },
  { key: 'PACKING', label: 'Milan Atelier Preparation', icon: Sparkles },
  { key: 'SHIPPED', label: 'DHL Express DDP Dispatched', icon: Truck },
  { key: 'DELIVERED', label: 'Delivered', icon: Package },
] as const;

export default function OrderTrackingPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = use(params);
  const { getOrderRecord } = useCart();
  const { formatCents } = useCurrency();
  const [order, setOrder] = useState<OrderRecord | null>(null);

  useEffect(() => {
    setOrder(getOrderRecord(code));
  }, [code, getOrderRecord]);

  const activeStepIndex = order
    ? Math.max(
        0,
        STEPS.findIndex((s) => s.key === order.status)
      )
    : 0;

  return (
    <main className="min-h-[75vh] bg-[#F6F5F1] py-14 md:py-20">
      <div className="max-w-[920px] mx-auto px-5 md:px-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-[10px] tracking-[0.22em] uppercase text-[#6E6A63] hover:text-[#181818] transition-colors mb-8"
        >
          <ArrowLeft className="w-3.5 h-3.5 stroke-[1.5]" />
          <span>RETURN TO FLAGSHIP</span>
        </Link>

        <div className="border border-[#E5E2DC] bg-[#F6F5F1] p-7 md:p-12">
          <p className="text-[10px] tracking-[0.26em] uppercase text-[#6E6A63]">
            ATELIER ORDER TRACKING
          </p>
          <h1 className="font-serif text-3xl md:text-5xl font-normal text-[#181818] mt-2">
            Order {code}
          </h1>
          <p className="text-xs text-[#6E6A63] mt-3 max-w-lg leading-relaxed">
            {order
              ? `Thank you, ${order.customerName}. Your pieces are being prepared in our Milan atelier for insured DHL Express (DDP) delivery to ${order.city}.`
              : 'Your order reference is registered with our Milan atelier. Status updates will appear here as your parcel progresses.'}
          </p>

          {/* Editorial 4-Step Progress Timeline */}
          <div className="mt-10 pt-8 border-t border-[#E5E2DC] grid grid-cols-2 md:grid-cols-4 gap-6">
            {STEPS.map((step, i) => {
              const Icon = step.icon;
              const done = i <= activeStepIndex;
              return (
                <div key={step.key} className="flex flex-col gap-2">
                  <div
                    className={`w-8 h-8 border flex items-center justify-center ${
                      done
                        ? 'border-[#181818] bg-[#181818] text-[#F6F5F1]'
                        : 'border-[#E5E2DC] text-[#A8A298]'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 stroke-[1.5]" />
                  </div>
                  <p
                    className={`text-[10px] tracking-[0.18em] uppercase mt-1 ${
                      done ? 'text-[#181818] font-medium' : 'text-[#8C8275]'
                    }`}
                  >
                    {step.label}
                  </p>
                </div>
              );
            })}
          </div>

          {order && (
            <>
              {/* Line Items */}
              <div className="mt-10 pt-8 border-t border-[#E5E2DC]">
                <p className="text-[10px] tracking-[0.22em] uppercase text-[#6E6A63] mb-4">
                  ORDERED PIECES ({order.items.reduce((s, i) => s + i.quantity, 0)})
                </p>
                <ul className="divide-y divide-[#E5E2DC]">
                  {order.items.map((item, idx) => (
                    <li key={`${item.name}-${idx}`} className="py-4 flex items-center gap-4">
                      <div className="w-14 h-18 bg-[#EFECE6]/60 border border-[#E5E2DC] p-1 flex items-center justify-center shrink-0">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="max-h-full max-w-full w-auto h-auto garment-cutout"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-[#181818]">{item.name}</p>
                        <p className="text-[11px] text-[#6E6A63] mt-0.5">
                          Size {item.size} · Qty {item.quantity}
                        </p>
                      </div>
                      <span className="text-xs text-[#181818]">
                        {formatCents(item.unitPriceCents * item.quantity)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Totals & Gift Note */}
              <div className="mt-6 pt-6 border-t border-[#E5E2DC] grid grid-cols-1 md:grid-cols-2 gap-6 text-xs">
                <div>
                  <p className="text-[9px] tracking-[0.22em] uppercase text-[#8C8275]">
                    DELIVERY DESTINATION
                  </p>
                  <p className="text-[#181818] mt-1">
                    {order.city}, {order.countryName} · {order.eta}
                  </p>
                  {order.giftNote && (
                    <div className="mt-4">
                      <p className="text-[9px] tracking-[0.22em] uppercase text-[#8C8275]">
                        HANDWRITTEN ATELIER CARD
                      </p>
                      <p className="font-serif italic text-sm text-[#181818] mt-1">
                        &ldquo;{order.giftNote}&rdquo;
                      </p>
                    </div>
                  )}
                </div>

                <div className="md:text-right space-y-1.5">
                  <p className="text-[#6E6A63]">
                    Subtotal: <span className="text-[#181818]">{formatCents(order.subtotalCents)}</span>
                  </p>
                  {order.discountCents > 0 && (
                    <p className="text-[#181818]">
                      Privilege Discount: −{formatCents(order.discountCents)}
                    </p>
                  )}
                  <p className="text-[#6E6A63]">
                    DHL Express DDP:{' '}
                    <span className="text-[#181818]">
                      {order.shippingCents === 0 ? 'Complimentary' : formatCents(order.shippingCents)}
                    </span>
                  </p>
                  <p className="font-serif text-2xl text-[#181818] pt-2">
                    Total: {formatCents(order.totalCents)}
                  </p>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </main>
  );
}
