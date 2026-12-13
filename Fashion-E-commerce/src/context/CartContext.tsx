'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import type { BagToast } from '@/components/AnimatedShoppingBag';
import type { InBagDropItem } from '@/components/VelaBag3D';
import type { CartItem, FlyingItem, OrderRecord, Product, Size } from '@/types';

const CART_STORAGE_KEY = 'vela-cart-v1';
const ORDERS_STORAGE_KEY = 'vela-orders-v1';

interface CartContextValue {
  cartItems: CartItem[];
  totalBagCount: number;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  quickViewProduct: Product | null;
  // 3D Bag queue state
  isBagVisible: boolean;
  flyingItems: FlyingItem[];
  inBagDrops: InBagDropItem[];
  bagToasts: BagToast[];
  bagAnchorX: number | null;
  bagBounceKey: number;
  headerPulseKey: number;
  // Actions
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  openQuickView: (product: Product) => void;
  closeQuickView: () => void;
  addToBag: (
    product: Product,
    size: Size,
    origin: { x: number; y: number },
    source: 'lookbook' | 'rail' | 'collection',
    bagTargetX?: number
  ) => void;
  handleReachBagMouth: (item: FlyingItem) => void;
  handleGarmentLanded: (id: string) => void;
  updateQuantity: (key: string, delta: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  hideBag: () => void;
  saveOrderRecord: (order: OrderRecord) => void;
  getOrderRecord: (orderCode: string) => OrderRecord | null;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [hydrated, setHydrated] = useState(false);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);

  // 2-Phase 3D Add-to-Bag state
  const [isBagVisible, setIsBagVisible] = useState(false);
  const [flyingItems, setFlyingItems] = useState<FlyingItem[]>([]);
  const [inBagDrops, setInBagDrops] = useState<InBagDropItem[]>([]);
  const [bagToasts, setBagToasts] = useState<BagToast[]>([]);
  const [bagAnchorX, setBagAnchorX] = useState<number | null>(null);
  const [bagBounceKey, setBagBounceKey] = useState(0);
  const [headerPulseKey, setHeaderPulseKey] = useState(0);

  const pendingItemsRef = useRef<Map<string, FlyingItem>>(new Map());
  const hideBagTimeoutRef = useRef<number | null>(null);

  // Hydrate persistent cart from localStorage after mount (SSR-safe)
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CART_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as CartItem[];
        if (Array.isArray(parsed)) setCartItems(parsed);
      }
    } catch {
      // Ignore malformed storage
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cartItems));
    } catch {
      // Ignore storage quota errors
    }
  }, [cartItems, hydrated]);

  useEffect(() => {
    return () => {
      if (hideBagTimeoutRef.current) {
        window.clearTimeout(hideBagTimeoutRef.current);
      }
    };
  }, []);

  const totalBagCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleReachBagMouth = useCallback((item: FlyingItem) => {
    setFlyingItems((prev) => prev.filter((f) => f.id !== item.id));
    setInBagDrops((prev) => [...prev, { id: item.id, image: item.product.image }]);
  }, []);

  const addToBag = useCallback(
    (
      product: Product,
      size: Size,
      origin: { x: number; y: number },
      source: 'lookbook' | 'rail' | 'collection',
      bagTargetX?: number
    ) => {
      if (hideBagTimeoutRef.current) {
        window.clearTimeout(hideBagTimeoutRef.current);
        hideBagTimeoutRef.current = null;
      }

      setBagAnchorX(bagTargetX ?? null);
      setIsBagVisible(true);

      const newItem: FlyingItem = {
        id: `${product.id}-${size}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        product,
        size,
        startX: origin.x,
        startY: origin.y,
        bagTargetX,
        source,
      };

      pendingItemsRef.current.set(newItem.id, newItem);
      setFlyingItems((prev) => [...prev, newItem]);

      if (source === 'rail') {
        window.setTimeout(() => {
          handleReachBagMouth(newItem);
        }, 210);
      }
    },
    [handleReachBagMouth]
  );

  const handleGarmentLanded = useCallback((id: string) => {
    const landed = pendingItemsRef.current.get(id);
    pendingItemsRef.current.delete(id);

    window.setTimeout(() => {
      setInBagDrops((prev) => prev.filter((d) => d.id !== id));
    }, 180);

    if (landed) {
      const itemKey = `${landed.product.id}-${landed.size}`;
      setCartItems((prev) => {
        const existing = prev.find((i) => i.key === itemKey);
        if (existing) {
          return prev.map((i) =>
            i.key === itemKey ? { ...i, quantity: i.quantity + 1 } : i
          );
        }
        return [
          ...prev,
          { key: itemKey, product: landed.product, size: landed.size, quantity: 1 },
        ];
      });

      const toastId = `toast-${id}`;
      setBagToasts((prev) => [...prev, { id: toastId, size: landed.size }]);
      window.setTimeout(() => {
        setBagToasts((prev) => prev.filter((t) => t.id !== toastId));
      }, 1000);
    }

    setBagBounceKey((k) => k + 1);
    setHeaderPulseKey((k) => k + 1);

    if (hideBagTimeoutRef.current) {
      window.clearTimeout(hideBagTimeoutRef.current);
    }
    hideBagTimeoutRef.current = window.setTimeout(() => {
      setIsBagVisible(false);
    }, 1300);
  }, []);

  const updateQuantity = useCallback((key: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }, []);

  const removeItem = useCallback((key: string) => {
    setCartItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setCartItems([]);
  }, []);

  const hideBag = useCallback(() => {
    setIsBagVisible(false);
  }, []);

  const saveOrderRecord = useCallback((order: OrderRecord) => {
    try {
      const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
      const map: Record<string, OrderRecord> = raw ? JSON.parse(raw) : {};
      map[order.orderCode] = order;
      window.localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(map));
    } catch {
      // Ignore
    }
  }, []);

  const getOrderRecord = useCallback((orderCode: string): OrderRecord | null => {
    try {
      const raw = window.localStorage.getItem(ORDERS_STORAGE_KEY);
      if (!raw) return null;
      const map: Record<string, OrderRecord> = JSON.parse(raw);
      return map[orderCode] ?? null;
    } catch {
      return null;
    }
  }, []);

  return (
    <CartContext.Provider
      value={{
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
        openCart: () => setIsCartOpen(true),
        closeCart: () => setIsCartOpen(false),
        openSearch: () => setIsSearchOpen(true),
        closeSearch: () => setIsSearchOpen(false),
        openQuickView: (product) => setQuickViewProduct(product),
        closeQuickView: () => setQuickViewProduct(null),
        addToBag,
        handleReachBagMouth,
        handleGarmentLanded,
        updateQuantity,
        removeItem,
        clearCart,
        hideBag,
        saveOrderRecord,
        getOrderRecord,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}
