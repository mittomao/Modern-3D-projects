import type { CartItem, MannequinSlot, Product } from '@/types';
import { MANNEQUIN_LANDMARKS } from './mannequinModelLoader';

export const MANNEQUIN_SLOT_ORDER: MannequinSlot[] = [
  'bottom',
  'base_top',
  'dress',
  'outerwear',
  'accessory',
];

export const MANNEQUIN_SLOT_LABELS: Record<MannequinSlot, string> = {
  bottom: 'Bottom',
  base_top: 'Base Layer',
  dress: 'Dress',
  outerwear: 'Outerwear',
  accessory: 'Accessory',
};

export interface SlotTransform {
  x: number;
  /** World Y coordinate of the top anchor edge of the garment plane */
  topY: number;
  z: number;
  targetH: number;
  minW: number;
  maxW: number;
  curveDepth: number;
  rotZ?: number;
}

/**
 * Automatically infers which styling layer slot a garment belongs to
 * so newly added catalog items work out-of-the-box without manual setup.
 */
export function getMannequinSlot(product: Product): MannequinSlot {
  if (product.mannequinSlot) return product.mannequinSlot;

  const cat = product.category.toLowerCase();
  const slug = product.slug.toLowerCase();
  const name = product.name.toLowerCase();

  if (
    cat.includes('leather goods') ||
    cat.includes('accessor') ||
    slug.includes('tote') ||
    slug.includes('bag')
  ) {
    return 'accessory';
  }

  if (
    slug.includes('trouser') ||
    slug.includes('pant') ||
    slug.includes('skirt') ||
    name.includes('trouser') ||
    name.includes('skirt')
  ) {
    return 'bottom';
  }

  if (cat.includes('dress') || slug.includes('dress') || slug.includes('gown')) {
    return 'dress';
  }

  if (
    cat.includes('outerwear') ||
    slug.includes('coat') ||
    slug.includes('trench') ||
    slug.includes('blazer') ||
    slug.includes('jacket') ||
    slug.includes('blouson') ||
    slug.includes('cape') ||
    slug.includes('cardigan')
  ) {
    return 'outerwear';
  }

  return 'base_top';
}

/**
 * Calibrated 3D layer transforms snapped directly to the baked MakeHuman GLB landmarks.
 * Uses subtle Curved Cloth Wrap (`curveDepth`) so sleeves and sides hug the 3D body.
 */
export function getSlotTransform(
  product: Product,
  slot: MannequinSlot,
  gender: 'female' | 'male' = 'female'
): SlotTransform {
  const len = product.railLength ?? 'medium';
  const lm = MANNEQUIN_LANDMARKS[gender];
  const baseZ = lm.chestFrontZ;
  const widthScale = gender === 'male' ? 1.15 : 1.04;

  switch (slot) {
    case 'bottom':
      return {
        x: 0,
        topY: lm.waistY + 0.02,
        z: baseZ - 0.015,
        targetH: len === 'long' ? 1.78 : 1.28,
        minW: 0.60 * widthScale,
        maxW: 0.92 * widthScale,
        curveDepth: 0.065,
      };
    case 'base_top':
      return {
        x: 0,
        topY: lm.collarY,
        z: baseZ + 0.005,
        targetH: len === 'medium' ? 1.12 : 0.98,
        minW: 0.74 * widthScale,
        maxW: 1.06 * widthScale,
        curveDepth: 0.095,
      };
    case 'dress':
      return {
        x: 0,
        topY: lm.collarY,
        z: baseZ + 0.010,
        targetH: len === 'long' ? 2.00 : 1.64,
        minW: 0.66 * widthScale,
        maxW: 0.98 * widthScale,
        curveDepth: 0.09,
      };
    case 'outerwear':
      return {
        x: 0,
        topY: lm.collarY + 0.01,
        z: baseZ + 0.020,
        targetH: len === 'long' ? 1.90 : len === 'medium' ? 1.38 : 1.06,
        minW: 0.88 * widthScale,
        maxW: 1.30 * widthScale,
        curveDepth: 0.105,
      };
    case 'accessory':
      return {
        x: gender === 'male' ? 0.54 : 0.43,
        topY: 0.10,
        z: baseZ + 0.030,
        targetH: 0.64,
        minW: 0.40,
        maxW: 0.58,
        curveDepth: 0.025,
        rotZ: -0.02,
      };
  }
}

export interface ResolvedOutfitLayer {
  slot: MannequinSlot;
  product: Product;
  isPreview?: boolean;
}

/**
 * Resolves ONLY the garments explicitly selected by the user to wear on the 3D Mannequin.
 * - Starts empty (no auto-fill) so customers with multiple items of the same category
 *   deliberately pick which piece to style per slot.
 * - Picking a second item in the same slot cleanly swaps out the previous item.
 * - Supports hovering a "Complete the Silhouette" suggestion for temporary live preview.
 */
export function resolveActiveOutfit(
  items: CartItem[],
  selectedBySlot: Partial<Record<MannequinSlot, string | null>> = {},
  previewProduct: Product | null = null
): ResolvedOutfitLayer[] {
  const itemById = new Map<string, Product>();
  for (const item of items) {
    itemById.set(item.product.id, item.product);
  }

  const activeBySlot = new Map<MannequinSlot, { product: Product; isPreview?: boolean }>();

  for (const slot of MANNEQUIN_SLOT_ORDER) {
    const selectedId = selectedBySlot[slot];
    if (!selectedId) continue;
    const found = itemById.get(selectedId);
    if (found) {
      activeBySlot.set(slot, { product: found });
    }
  }

  // Apply temporary preview product (e.g. hovering a "Complete the Silhouette" card)
  if (previewProduct) {
    const pSlot = getMannequinSlot(previewProduct);
    activeBySlot.set(pSlot, { product: previewProduct, isPreview: true });
  }

  return MANNEQUIN_SLOT_ORDER.filter((slot) => activeBySlot.has(slot)).map((slot) => ({
    slot,
    ...activeBySlot.get(slot)!,
  }));
}

/**
 * Recommends up to 2 complementary catalog pieces to complete missing silhouette layers
 * (e.g. suggests a tailored trouser + cashmere knit when the customer only has an overcoat).
 */
export function getSilhouetteSuggestions(
  items: CartItem[],
  catalog: Product[],
  maxSuggestions = 2
): Product[] {
  if (items.length === 0) return [];

  const inCartIds = new Set(items.map((i) => i.product.id));
  const presentSlots = new Set(items.map((i) => getMannequinSlot(i.product)));

  const priorityMissing: MannequinSlot[] = [];

  if (presentSlots.has('dress')) {
    if (!presentSlots.has('outerwear')) priorityMissing.push('outerwear');
    if (!presentSlots.has('accessory')) priorityMissing.push('accessory');
  } else {
    if (!presentSlots.has('bottom')) priorityMissing.push('bottom');
    if (!presentSlots.has('base_top')) priorityMissing.push('base_top');
    if (!presentSlots.has('outerwear')) priorityMissing.push('outerwear');
    if (!presentSlots.has('accessory')) priorityMissing.push('accessory');
  }

  const suggestions: Product[] = [];
  for (const targetSlot of priorityMissing) {
    if (suggestions.length >= maxSuggestions) break;
    const match = catalog.find(
      (p) => !inCartIds.has(p.id) && getMannequinSlot(p) === targetSlot
    );
    if (match) suggestions.push(match);
  }

  return suggestions;
}
