---
description: Commercial International B2C E-commerce, Next.js App Router, Supabase PostgreSQL/RLS, Stripe Payment, and Auto-Cutout Admin CMS standards for Phase 1+.
---

# International B2C E-commerce & Supabase Standards (Phase 1+)

## 1. Global Commerce, Currency & Compliance Conventions
- **Currency & Pricing:** Store all monetary values in integer **minor units (`cents`)** (e.g., `68000` for `€680.00`) paired with ISO 4217 currency code (`EUR` primary; extensible to `USD`, `GBP`). Never use floating-point arithmetic for cart totals or discounts. Format consistently via a shared `formatCurrency(cents: number, currency: CurrencyCode)` utility using `Intl.NumberFormat`.
- **International Addresses & Shipping:** Support global shipping address fields (`country`, `state_province`, `city`, `postal_code`, `line1`, `line2`) with zone-based rates (EU, US/Canada, UK, APAC) and **DHL Express / FedEx** tracking integration.
- **Payments & Tax:** Integrate **Stripe** (Payment Element / Checkout supporting Cards, **Apple Pay**, **Google Pay**, **Klarna/SEPA**) and **Stripe Tax** for automatic EU VAT / US Sales Tax calculation. Always verify webhook signatures server-side via `stripe.webhooks.constructEvent` using the raw request body before marking an order `PAID`.
- **Privacy & Editorial Tone:** Include GDPR-compliant cookie consent for EU/UK visitors. Maintain refined Milan/Paris luxury-editorial English copy (no noisy discount popups, countdown timers, or marketplace clutter).

## 2. Supabase Database, Security & Inventory Integrity
- **Row Level Security (RLS):** Enable RLS on EVERY table in PostgreSQL (`products`, `product_variants`, `looks`, `look_items`, `rail_items`, `profiles`, `orders`, `order_items`, `vouchers`).
  - Public read allowed only for active catalog tables (`is_active = true`).
  - Orders readable only by owning `auth.uid()` or via a signed guest order-tracking token.
  - Admin mutations restricted strictly to authenticated users with `role = 'admin'` in `profiles` (verified server-side, never trusted from client claims).
- **Atomic Stock Deduction:** Never decrement `product_variants.stock_qty` via naive read-then-write from the client. Use a PostgreSQL RPC function / SQL transaction with `WHERE stock_qty >= qty` to prevent overselling during concurrent checkouts.
- **Real-Time Out-of-Stock UI:** On both `"IN THIS LOOK"` and `"THE RAIL"`, variants with `stock_qty === 0` must render as disabled/struck-through sizes and block `ADD` / `ADD TO BAG`.

## 3. Atelier Admin CMS & Auto-Cutout Asset Pipeline
- **Upload-to-Cutout Flow:** When an Admin uploads a white-background studio photo for a Lookbook model or garment:
  1. Server Route Handler processes the image with `sharp` (border flood-fill alpha matting + soft 2-pass edge feathering + tight bounding-box trim with uniform padding).
  2. Export as **WebP with Alpha** (`webp({ quality: 90, alphaQuality: 95 })`) — 60–75% smaller than PNG while retaining crisp transparency for Three.js textures.
  3. Upload directly to **Supabase Storage** (`atelier-assets/looks/` or `atelier-assets/garments/`) and store the public CDN URL on the database record.
- **Visual Merchandising:** Admin must be able to reorder the 7 `rail_items` and assign `look_items` per `look` directly from `/admin` without code deployments.

## 4. Next.js App Router Architecture
- Use **Server Components** + ISR (`revalidate`) for catalog pages (`/`, `/collection`, `/product/[slug]`, `/lookbook/[slug]`) with full OpenGraph metadata and structured JSON-LD (`Product` & `Offer` schema) for global SEO.
- Keep all interactive client state (Cart, CartDrawer, 3D bag queue) in a dedicated Client Boundary (`CartProvider` / Zustand store) synced with `localStorage` for guests and Supabase for signed-in customers.
- Never expose `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, or shipping API tokens to `NEXT_PUBLIC_*` environment variables.
