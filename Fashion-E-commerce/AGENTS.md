---
description: Master project context, design system, locked commercial architecture (International B2C, Next.js + Supabase), and engineering standards for VELA Interactive 3D Fashion E-commerce.
---

# AGENTS.md — VELA Interactive 3D Fashion E-commerce

## 1. Project Identity & Locked Commercial Direction
- **Brand:** **VELA** — Editorial Minimalist Luxury Fashion Flagship.
- **Business Model:** **B2C Flagship DTC Storefront** for a single independent luxury fashion brand.
- **Target Market:** **International / Global** (`€ EUR` primary + `$ USD` / `£ GBP` multi-currency, **Stripe** with Card / Apple Pay / Google Pay / Klarna, **PayPal**, **Stripe Tax**, international addresses, **DHL Express / FedEx** shipping).
- **Target Production Stack:** **Next.js App Router** + React 19 + TypeScript + Tailwind CSS v4 + **Supabase** (PostgreSQL, Auth, Storage, RLS).
- **MVP Commercial Priority (Phase 1–2):** Real End-to-End Purchasing + **Atelier Admin CMS with Auto-Cutout PNG/WebP pipeline** (defer AI Size Advisor / Virtual Try-On to Phase 3).
- **Full Roadmap:** Always consult `docs/COMMERCIAL_ROADMAP.md` before starting a new phase.

---

## 2. Current Workspace State (Phase 1 — Next.js 15 App Router + Supabase Schema Complete)
The repository has migrated to **Next.js 15 App Router** + React 19 + TypeScript + Tailwind CSS v4 + Three.js / React Three Fiber v9 + GLSL Cloth Shaders + Framer Motion + GSAP + Lenis + Supabase SSR:
- **App Router Pages (`src/app/`):**
  - `/` (`page.tsx`) — Flagship Home (Hero, Lookbook 3D, The Rail 3D, Atelier Story, Selected Archive) via ISR (`revalidate = 60`).
  - `/collection` (`collection/page.tsx`) — Full catalog with URL category filter & price sorting.
  - `/product/[slug]` (`product/[slug]/page.tsx`) — Luxury PDP with real-time variant stock, EU/US/UK Size Guide, and JSON-LD `Product` schema.
  - `/lookbook/[slug]` (`lookbook/[slug]/page.tsx`) — Shareable deep-link Lookbook with dynamic OpenGraph metadata.
  - `/checkout` (`checkout/page.tsx`) & `/order/[code]` (`order/[code]/page.tsx`) — Distraction-free 58/42 International Checkout and Order Tracking Timeline.
- **Data, Currency & Supabase (`src/lib/` & `supabase/`):**
  - `supabase/migrations/0001_initial_schema.sql` + `supabase/seed.sql` — 9 PostgreSQL tables (integer `cents`), RLS on every table, and atomic `decrement_variant_stock` RPC.
  - `src/lib/catalog.ts` — Server-side catalog loader reading from Supabase when `.env.local` is set, with zero-blocker fallback to local typed catalog.
  - `src/lib/currency.ts` + `src/context/CurrencyContext.tsx` + `src/context/CartContext.tsx` — Integer minor-unit `cents` (`EUR`/`USD`/`GBP`) & persistent `localStorage` cart + global 3D bag queue.
- **3D WebGL Engine (`src/shaders/clothShader.ts`, `Lookbook3DStage.tsx`, `TheRail3DStage.tsx`, `VelaBag3D.tsx`):** Loaded via `next/dynamic(..., { ssr: false })` with 14 local transparent PNG cutouts in `public/assets/`.

---

## 3. Editorial Minimalist Luxury Design System (Non-Negotiable)
- **Palette:**
  - Background canvas: Warm Cream `#F6F5F1` (never pure sterile `#FFFFFF` for page backgrounds).
  - Primary ink: Charcoal `#181818`.
  - Hairline borders: `#E5E2DC`.
  - Secondary/muted text: `#6E6A63` and `#8C8275`.
- **Typography:**
  - Display / Brand / Section Titles: `Cormorant Garamond` (`font-serif`), generous letter-spacing on logo (`tracking-[0.36em]`).
  - UI / Prices / Sizes / Buttons: `Inter` (`font-sans`), crisp uppercase tracked micro-labels (`text-[10px] tracking-[0.22em]`).
- **Aesthetic Rules:**
  - Generous whitespace, hairline 1px borders, avoid heavy drop shadows or noisy neon gradients.
  - All garments & lookbook models MUST be **transparent PNG/WebP cutouts** floating directly on `#F6F5F1` (never rectangular photo boxes with visible edges).

---

## 4. Engineering & Workflow Guardrails
1. **No placeholder/TODO code:** Every file written must be complete, type-safe, and verified with `npm run build` (`tsc -b && vite build` or `next build`).
2. **Respect 3D & International Commerce Rules:** Follow `.agents/rules/3d-webgl-and-motion.md` for all Three.js/GSAP/Framer Motion work and `.agents/rules/international-ecommerce-supabase.md` for all Phase 1+ Next.js/Supabase/Checkout/Admin work.
3. **Preserve 60fps & GPU Hygiene:** Always dispose Three.js geometries, materials, and textures on unmount; never run DOM layout reads (`getBoundingClientRect`) inside `useFrame` or `gsap.ticker`; use `dynamic(..., { ssr: false })` for WebGL stages once migrated to Next.js.
4. **Windows PowerShell 5.1 Environment:** When running shell commands, use PowerShell syntax (`;` instead of `&&`, PowerShell cmdlets instead of POSIX flags).
