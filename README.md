# Modern 3D Projects

Bộ sưu tập các dự án web thương mại điện tử và trải nghiệm thương hiệu hiện đại kết hợp **đồ họa 3D tương tác (WebGL / Three.js)**, **scrollytelling** và **hiệu ứng chuyển động cao cấp** theo phong cách Editorial.

---

## Danh sách dự án

| Thư mục | Tên dự án | Mô tả | Công nghệ chính |
| --- | --- | --- | --- |
| [`Fashion-E-commerce`](./Fashion-E-commerce) | **VELA — Interactive 3D Fashion E-commerce** | Cửa hàng thời trang cao cấp phong cách tối giản, tích hợp sân khấu 3D (Lookbook 3D, The Rail 3D, GLSL Cloth Shaders), đa tiền tệ (`EUR`/`USD`/`GBP`) và Supabase. | Next.js 15, React 19, TypeScript, Three.js / R3F, GLSL, GSAP, Framer Motion, Lenis, Tailwind CSS v4, Supabase |
| [`Lays Bimbim`](./Lays%20Bimbim) | **LAY'S — Editorial 3D Crunch Experience** | Trải nghiệm thương hiệu snack Lay's với mô hình túi snack & lát khoai tây 3D, scrollytelling, 8 hương vị và tùy chọn phối combo 3 gói. | React 19, Vite 6, TypeScript, Three.js / R3F, GSAP, Framer Motion, Lenis, Tailwind CSS v4 |
| [`Roselle Cosmetics`](./Roselle%20Cosmetics) | **Roselle — Velvet Couture Lipsticks** | Website mỹ phẩm cao cấp với các mô hình 3D procedural (`Lipstick3D`, `Lips3D`, `Pedestal3D`, `PostageStamp3D`) và lookbook phong cách editorial. | React 19, Vite 6, TypeScript, Three.js / R3F, GSAP, Framer Motion, Lenis, Tailwind CSS v4 |

---

## Cấu trúc tổng thể

```text
Modern 3D projects/
├── Fashion-E-commerce/   # Next.js 15 + Supabase + 3D Fashion Storefront (VELA)
├── Lays Bimbim/          # Vite + React + 3D Editorial Snack Experience (LAY'S)
├── Roselle Cosmetics/    # Vite + React + 3D Luxury Cosmetics Demo (Roselle)
└── README.md
```

---

## Hướng dẫn chạy từng dự án

Yêu cầu: **Node.js** (khuyến nghị bản LTS trở lên). Mỗi thư mục là một dự án độc lập với `package.json` riêng.

### 1. Fashion-E-commerce (VELA)

```bash
cd "Fashion-E-commerce"
npm install
npm run dev
```

Mặc định chạy tại `http://localhost:3800`. Tham khảo `.env.example` nếu muốn kết nối Supabase.

### 2. Lays Bimbim (LAY'S)

```bash
cd "Lays Bimbim"
npm install
npm run dev
```

### 3. Roselle Cosmetics (Roselle)

```bash
cd "Roselle Cosmetics"
npm install
npm run dev
```

---

## Các lệnh thường dùng

Tùy theo từng dự án, bạn có thể chạy:

- `npm run dev`: Khởi chạy server phát triển.
- `npm run build`: Đóng gói bản production.
- `npm run typecheck`: Kiểm tra kiểu dữ liệu TypeScript (có trong `Fashion-E-commerce` và `Roselle Cosmetics`).
- `npm run preview`: Xem trước bản build Vite (có trong `Lays Bimbim` và `Roselle Cosmetics`).
