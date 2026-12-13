import { COLLECTION_ITEMS, LOOKS, PRODUCTS_CATALOG, RAIL_ITEMS } from '@/data/mockData';
import { createSupabaseServerClient, isSupabaseConfigured } from '@/lib/supabase/server';
import type { Look, Product, ProductVariant, Size } from '@/types';

interface DbVariantRow {
  id: string;
  sku: string;
  size: Size;
  stock_qty: number;
  price_override_cents: number | null;
}

interface DbProductRow {
  id: string;
  slug: string;
  name: string;
  category: string;
  color: string;
  material: string;
  description: string;
  base_price_cents: number;
  cutout_image_url: string;
  rail_length: 'short' | 'medium' | 'long' | null;
  product_variants?: DbVariantRow[];
}

function mapDbProduct(row: DbProductRow): Product {
  const variants: ProductVariant[] = (row.product_variants ?? []).map((v) => ({
    id: v.id,
    sku: v.sku,
    size: v.size,
    stockQty: v.stock_qty,
    priceOverrideCents: v.price_override_cents,
  }));

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    category: row.category,
    priceCents: row.base_price_cents,
    price: Math.round(row.base_price_cents / 100),
    color: row.color,
    material: row.material,
    description: row.description,
    image: row.cutout_image_url,
    isTransparentCutout: true,
    railLength: row.rail_length ?? 'medium',
    variants,
  };
}

export async function getAllProducts(): Promise<Product[]> {
  if (!isSupabaseConfigured()) return PRODUCTS_CATALOG;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return PRODUCTS_CATALOG;

  const { data, error } = await supabase
    .from('products')
    .select('*, product_variants(*)')
    .eq('is_active', true)
    .order('created_at', { ascending: true });

  if (error || !data || data.length === 0) return PRODUCTS_CATALOG;
  return (data as unknown as DbProductRow[]).map(mapDbProduct);
}

export async function getProductBySlug(slug: string): Promise<Product | null> {
  const products = await getAllProducts();
  return products.find((p) => p.slug === slug) ?? null;
}

export async function getLooks(): Promise<Look[]> {
  if (!isSupabaseConfigured()) return LOOKS;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return LOOKS;

  const { data, error } = await supabase
    .from('looks')
    .select('*, look_items(sort_order, products(*, product_variants(*)))')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });

  if (error || !data || data.length === 0) return LOOKS;

  return data.map((row: Record<string, unknown>) => {
    const rawItems = (row.look_items as { sort_order: number; products: DbProductRow }[] | null) ?? [];
    const items = rawItems
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((entry) => mapDbProduct(entry.products));

    return {
      id: String(row.id),
      slug: String(row.slug),
      number: String(row.number),
      title: String(row.title),
      subtitle: String(row.subtitle),
      season: String(row.season),
      image: String(row.model_cutout_url),
      items,
    };
  });
}

export async function getLookBySlug(slug: string): Promise<Look | null> {
  const looks = await getLooks();
  return looks.find((l) => l.slug === slug) ?? null;
}

export async function getRailItems(): Promise<Product[]> {
  if (!isSupabaseConfigured()) return RAIL_ITEMS;
  const supabase = await createSupabaseServerClient();
  if (!supabase) return RAIL_ITEMS;

  const { data, error } = await supabase
    .from('rail_items')
    .select('rail_length, sort_order, products(*, product_variants(*))')
    .eq('is_active', true)
    .order('sort_order', { ascending: true });

  if (error || !data || data.length === 0) return RAIL_ITEMS;

  return data.map((row: Record<string, unknown>) => {
    const mapped = mapDbProduct(row.products as DbProductRow);
    return {
      ...mapped,
      railLength: (row.rail_length as Product['railLength']) ?? mapped.railLength,
    };
  });
}

export async function getArchiveProducts(): Promise<Product[]> {
  const all = await getAllProducts();
  if (all === PRODUCTS_CATALOG) return COLLECTION_ITEMS;
  return all.slice(0, 6);
}
