'use client';

import { useRouter } from 'next/navigation';
import { CheckoutView } from '@/components/CheckoutView';
import { useCart } from '@/context/CartContext';
import type { OrderRecord } from '@/types';

export default function CheckoutPage() {
  const router = useRouter();
  const { cartItems, clearCart, saveOrderRecord } = useCart();

  const handleOrderComplete = (order: OrderRecord) => {
    saveOrderRecord(order);
    clearCart();
    router.push(`/order/${order.orderCode}`);
  };

  return (
    <CheckoutView
      items={cartItems}
      onBackToStore={() => router.push('/')}
      onOrderComplete={handleOrderComplete}
    />
  );
}
