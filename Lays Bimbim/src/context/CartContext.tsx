import { createContext, useContext, useState, type ReactNode } from 'react';
import { FLAVORS, THREE_PACK_PRICE, THREE_PACK_SAVINGS, type Flavor } from '../data/flavors';

export interface CartItem {
  id: string;
  type: 'single' | 'three-pack';
  title: string;
  flavors: Flavor[];
  unitPrice: number;
  savings?: number;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  totalCount: number;
  subtotal: number;
  totalSavings: number;
  openCart: () => void;
  closeCart: () => void;
  addSingleBag: (flavor: Flavor) => void;
  addThreePack: (flavors: Flavor[]) => void;
  updateQuantity: (id: string, delta: number) => void;
  removeItem: (id: string) => void;
  clearCart: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([
    {
      id: `single-${FLAVORS[0].id}`,
      type: 'single',
      title: FLAVORS[0].name,
      flavors: [FLAVORS[0]],
      unitPrice: FLAVORS[0].price,
      quantity: 1,
    },
  ]);
  const [isOpen, setIsOpen] = useState(false);

  const openCart = () => setIsOpen(true);
  const closeCart = () => setIsOpen(false);

  const addSingleBag = (flavor: Flavor) => {
    const key = `single-${flavor.id}`;
    setItems((prev) => {
      const existing = prev.find((i) => i.id === key);
      if (existing) {
        return prev.map((i) => (i.id === key ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [
        ...prev,
        {
          id: key,
          type: 'single',
          title: flavor.name,
          flavors: [flavor],
          unitPrice: flavor.price,
          quantity: 1,
        },
      ];
    });
    setIsOpen(true);
  };

  const addThreePack = (flavors: Flavor[]) => {
    if (flavors.length !== 3) return;
    const ids = flavors.map((f) => f.id).join('+');
    const key = `pack-${ids}`;
    setItems((prev) => {
      const existing = prev.find((i) => i.id === key);
      if (existing) {
        return prev.map((i) => (i.id === key ? { ...i, quantity: i.quantity + 1 } : i));
      }
      return [
        ...prev,
        {
          id: key,
          type: 'three-pack',
          title: 'CUSTOM 3-PACK BUNDLE',
          flavors,
          unitPrice: THREE_PACK_PRICE,
          savings: THREE_PACK_SAVINGS,
          quantity: 1,
        },
      ];
    });
    setIsOpen(true);
  };

  const updateQuantity = (id: string, delta: number) => {
    setItems((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: Math.max(0, item.quantity + delta) } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const clearCart = () => setItems([]);

  const totalCount = items.reduce((sum, item) => sum + item.quantity * (item.type === 'three-pack' ? 3 : 1), 0);
  const subtotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const totalSavings = items.reduce((sum, item) => sum + (item.savings ?? 0) * item.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        isOpen,
        totalCount,
        subtotal,
        totalSavings,
        openCart,
        closeCart,
        addSingleBag,
        addThreePack,
        updateQuantity,
        removeItem,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used within CartProvider');
  return ctx;
}
