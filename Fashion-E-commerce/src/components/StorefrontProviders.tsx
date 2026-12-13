'use client';

import { useEffect, type ReactNode } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { CurrencyProvider } from '@/context/CurrencyContext';
import { CartProvider, useCart } from '@/context/CartContext';
import { Header } from '@/components/Header';
import { FooterSection } from '@/components/FooterSection';
import { AnimatedShoppingBag } from '@/components/AnimatedShoppingBag';
import { CartDrawer } from '@/components/CartDrawer';
import { SearchOverlay } from '@/components/SearchOverlay';
import { ProductQuickViewModal } from '@/components/ProductQuickViewModal';
import { LuxuryCursor } from '@/components/LuxuryCursor';
import { useSmoothScroll } from '@/hooks/useSmoothScroll';

function StorefrontShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const {
    cartItems,
    totalBagCount,
    isCartOpen,
    isSearchOpen,
    quickViewProduct,
    isBagVisible,
    flyingItems,
    inBagDrops,
    bagToasts,
    bagAnchorX,
    bagBounceKey,
    headerPulseKey,
    openCart,
    closeCart,
    openSearch,
    closeSearch,
    openQuickView,
    closeQuickView,
    addToBag,
    handleReachBagMouth,
    handleGarmentLanded,
    updateQuantity,
    removeItem,
    hideBag,
  } = useCart();

  const isDistractionFree = pathname.startsWith('/checkout');

  // Pause Lenis only when modal overlays are open (keep smooth scroll active on /checkout!)
  useSmoothScroll(isCartOpen || isSearchOpen || Boolean(quickViewProduct));

  // Global Cmd/Ctrl + K shortcut to open Search Overlay
  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k' && !isDistractionFree) {
        e.preventDefault();
        if (isSearchOpen) closeSearch();
        else openSearch();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isDistractionFree, isSearchOpen, openSearch, closeSearch]);

  const handleProceedToCheckout = () => {
    closeCart();
    hideBag();
    router.push('/checkout');
  };

  return (
    <div className="min-h-screen bg-[#F6F5F1] text-[#181818] flex flex-col">
      {!isDistractionFree && (
        <Header
          bagCount={totalBagCount}
          bagPulseKey={headerPulseKey}
          onOpenCart={openCart}
          onOpenSearch={openSearch}
        />
      )}

      <div className="flex-1">{children}</div>

      {!isDistractionFree && <FooterSection />}

      <AnimatedShoppingBag
        isVisible={isBagVisible}
        flyingItems={flyingItems}
        inBagDrops={inBagDrops}
        bounceKey={bagBounceKey}
        bagCount={totalBagCount}
        bagAnchorX={bagAnchorX}
        toasts={bagToasts}
        onReachBagMouth={handleReachBagMouth}
        onGarmentLanded={handleGarmentLanded}
      />

      <CartDrawer
        isOpen={isCartOpen}
        items={cartItems}
        onClose={closeCart}
        onUpdateQuantity={updateQuantity}
        onRemoveItem={removeItem}
        onProceedToCheckout={handleProceedToCheckout}
      />

      <SearchOverlay
        isOpen={isSearchOpen}
        onClose={closeSearch}
        onSelectProduct={openQuickView}
      />

      <ProductQuickViewModal
        product={quickViewProduct}
        onClose={closeQuickView}
        onAddToBag={addToBag}
      />

      {!isDistractionFree && <LuxuryCursor />}
    </div>
  );
}

export function StorefrontProviders({ children }: { children: ReactNode }) {
  return (
    <CurrencyProvider>
      <CartProvider>
        <StorefrontShell>{children}</StorefrontShell>
      </CartProvider>
    </CurrencyProvider>
  );
}
