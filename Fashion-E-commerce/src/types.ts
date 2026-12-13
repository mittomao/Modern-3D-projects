export type Size = 'XS' | 'S' | 'M' | 'L';

export const SIZES: Size[] = ['XS', 'S', 'M', 'L'];

export type CurrencyCode = 'EUR' | 'USD' | 'GBP';

export type MannequinSlot = 'bottom' | 'base_top' | 'dress' | 'outerwear' | 'accessory';

export interface ProductVariant {
  id: string;
  sku: string;
  size: Size;
  stockQty: number;
  priceOverrideCents?: number | null;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  /** Integer minor units in EUR cents (e.g., 68000 = €680.00). */
  priceCents: number;
  /** Convenience whole-EUR alias kept for readability. */
  price: number;
  currency?: CurrencyCode;
  color: string;
  material: string;
  description: string;
  image: string;
  isTransparentCutout?: boolean;
  railLength?: 'short' | 'medium' | 'long';
  mannequinSlot?: MannequinSlot;
  variants: ProductVariant[];
}

export interface Look {
  id: string;
  slug: string;
  number: string;
  title: string;
  subtitle: string;
  season: string;
  image: string;
  items: Product[];
}

export interface CartItem {
  key: string; // `${product.id}-${size}`
  product: Product;
  size: Size;
  quantity: number;
}

export interface FlyingItem {
  id: string;
  product: Product;
  size: Size;
  startX: number;
  startY: number;
  bagTargetX?: number;
  source: 'lookbook' | 'rail' | 'collection';
}

export interface OrderRecord {
  orderCode: string;
  createdAt: string;
  email: string;
  customerName: string;
  countryName: string;
  city: string;
  eta: string;
  currency: CurrencyCode;
  subtotalCents: number;
  discountCents: number;
  shippingCents: number;
  totalCents: number;
  giftNote?: string;
  status: 'PAID' | 'PACKING' | 'SHIPPED' | 'DELIVERED';
  items: {
    name: string;
    size: Size;
    quantity: number;
    unitPriceCents: number;
    image: string;
  }[];
}
