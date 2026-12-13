# VELA — Commercial Development Roadmap (International B2C Flagship)

> Tài liệu lộ trình chuẩn của dự án thương mại **VELA**. Mọi phiên làm việc kế tiếp cần bám sát các quyết định kiến trúc và thứ tự giai đoạn bên dưới.

## 1. Định hướng kinh doanh & Công nghệ đã chốt
| Hạng mục | Quyết định đã chốt |
| :--- | :--- |
| **Mô hình** | Flagship DTC Storefront (**B2C**) cho 1 thương hiệu thời trang cao cấp độc lập (**VELA**) |
| **Thị trường** | **Quốc tế (Global)** — tiền tệ chính `€ EUR` (lưu `cents` nguyên, mở rộng `$ USD` / `£ GBP`) |
| **Thanh toán** | **Stripe** (Card, Apple Pay, Google Pay, Klarna/SEPA) + **PayPal** + **Stripe Tax (EU VAT / Sales Tax)** |
| **Vận chuyển** | Địa chỉ quốc tế (Country, State/Province, City, Postal Code), vận chuyển **DHL Express / FedEx** theo vùng |
| **Frontend** | Di chuyển lên **Next.js App Router** + React 19 + TypeScript + Tailwind CSS v4 |
| **3D & Motion** | Giữ nguyên engine **Three.js + React Three Fiber v9 + GLSL Cloth Shader + Framer Motion + GSAP + Lenis** |
| **Backend & DB** | Tự chủ hoàn toàn với **Supabase** (PostgreSQL + Auth + Storage + Row Level Security) |
| **Ưu tiên MVP** | **Mua hàng thật End-to-End + Atelier Admin CMS có Auto-Cutout PNG/WebP** (AI Size/Try-On ở Phase 3) |

---

## 2. Trạng thái hiện tại (Phase 0 — ✅ Hoàn thành)
- Bản demo tương tác Vite + React 19 đã hoàn thiện 100%:
  - Lookbook 3D Runway (`src/components/Lookbook3DStage.tsx`) + Panel `IN THIS LOOK` (`src/components/LookbookSection.tsx`).
  - The Rail 3D Vải mềm (`src/components/TheRail3DStage.tsx`) với 7 móc gỗ cố định, cô lập hover từng món, mờ thanh treo & móc khi Focus.
  - Túi giấy VELA 3D (`src/components/VelaBag3D.tsx` + `src/components/AnimatedShoppingBag.tsx`) với áo rơi thật giữa 2 thành túi, giấy lụa gói hàng, quỹ đạo GSAP Bezier 3D và nhãn `+1 · SIZE`.
  - 14 ảnh PNG tách nền trong suốt lưu tại `public/assets/looks/` và `public/assets/garments/`.

---

## 3. Lộ trình triển khai các giai đoạn tiếp theo

### Phase 1 — Next.js App Router, Supabase Schema & Core Storefront (✅ Hoàn thành)
- [x] Khởi tạo cấu trúc Next.js 15 App Router và di chuyển nguyên vẹn 3D Engine (bọc `next/dynamic(..., { ssr: false })` cho `Lookbook3DStage`, `TheRail3DStage`, `VelaBag3D`).
- [x] Thiết lập Supabase Migrations (`supabase/migrations/0001_initial_schema.sql`), RLS cho mọi bảng, Atomic Stock RPC (`decrement_variant_stock`) & `supabase/seed.sql`.
- [x] Xây dựng các trang cốt lõi chuẩn SEO: `/`, `/product/[slug]` (JSON-LD Product/Offer + tồn kho theo size), `/collection`, `/lookbook/[slug]` (OpenGraph), `/checkout`, `/order/[code]`.
- [x] Đồng bộ Cart bền vững (`localStorage` hydration-safe qua `CartContext`) + hỗ trợ size hết hàng (Out-of-Stock UI) trên Lookbook, The Rail & PDP.
- [x] Chuẩn hóa định dạng giá quốc tế theo số nguyên `cents` (`formatCurrency` cho `EUR / USD / GBP`) và bảng quy đổi size quốc tế (EU / US / UK).

### Phase 2 — Global Checkout, Stripe Payments & Atelier Admin CMS (Tuần 4–6)
- [ ] Tích hợp thanh toán **Stripe** (Card, Apple Pay, Google Pay, Klarna) + **Stripe Tax** & Webhook xác thực chữ ký (`stripe.webhooks.constructEvent`).
- [ ] Xử lý atomic stock deduction (trừ tồn kho an toàn bằng PostgreSQL RPC/Transaction khi đơn thành công).
- [ ] Tích hợp vùng vận chuyển quốc tế **DHL Express / FedEx** (Complimentary Express Shipping trên ngưỡng đơn cao cấp) + mã tracking.
- [ ] Gửi email xác nhận đơn hàng & thông báo giao hàng chuẩn editorial qua **Resend**.
- [ ] Xây dựng **Atelier Admin CMS (`/admin`)**:
  - Quản lý Sản phẩm, SKU/Tồn kho, Đơn hàng, Voucher.
  - **Auto-Cutout Pipeline:** Upload ảnh nền trắng → Server chạy `sharp` tách nền alpha biên mềm → xuất **WebP Alpha** lên Supabase Storage.
  - **Visual Lookbook & The Rail Manager:** Chọn & sắp xếp thứ tự đồ treo trên The Rail và ghép đồ vào từng Look.

### Phase 3 — Tăng trưởng chuyển đổi & Luxury Experience (Tuần 7–9)
- [ ] Ưu đãi combo tự động khi bấm `COMPLETE THIS LOOK` (`ADD ALL`).
- [ ] Trang tài khoản khách hàng, lịch sử đơn hàng & **My Virtual Rail** (Wishlist dạng thanh treo cá nhân).
- [ ] Đa tiền tệ (`EUR / USD / GBP`) & đa ngôn ngữ (`EN / FR / IT / JP`).
- [ ] **Smart Size Recommender** & *(tùy chọn)* AI Virtual Try-On.

### Phase 4 — Performance, Compliance & Global Go-Live (Tuần 10–12)
- [ ] Tối ưu bundle code-splitting, chuyển toàn bộ texture 3D sang WebP/AVIF Alpha trên Edge CDN toàn cầu.
- [ ] Fallback 2D tự động cho thiết bị cấu hình thấp / tắt WebGL.
- [ ] Tuân thủ **GDPR / Cookie Consent** (EU/UK), gắn **PostHog / GA4** theo dõi phễu tương tác 3D & **Sentry** giám sát lỗi.
- [ ] Viết Playwright E2E test luồng mua hàng hoàn chỉnh & deploy Production trên Vercel Edge + Supabase.
