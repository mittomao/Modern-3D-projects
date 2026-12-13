---
description: Tiêu chuẩn thiết kế Awwwards 3D Editorial, hệ thống chuyển động GSAP + Lenis + Framer Motion và kiến trúc React Three Fiber tái sử dụng cho nhiều dự án web.
---

# Editorial 3D & Interactive Motion Web Standard

## 1. Core Tech Stack
- **Frontend Core:** React 19 + TypeScript (strict) + Vite + Tailwind CSS v4.
- **3D WebGL:** `three` + `@react-three/fiber` + `@react-three/drei`.
  - Ưu tiên hình khối **3D procedural** (`LatheGeometry`, `CylinderGeometry`, `TubeGeometry`, `ExtrudeGeometry`, `RoundedBox`) và vật liệu PBR (`meshPhysicalMaterial` với `roughness`, `metalness`, `clearcoat`, `vertexColors`).
  - Ánh sáng studio bằng `<Environment resolution={256} frames={1}>` kết hợp `<Lightformer>` hình học (tránh tải file `.hdr` nặng), kèm `<ContactShadows>`, `<Sparkles>`, `<OrbitControls>`, `<Text>` (SDF 3D text), `<Html>`.
- **Scroll & Motion:**
  - **Lenis + GSAP (`ScrollTrigger`):** Phụ trách cuộn mượt toàn trang, pinning (`pin: true`), timeline `scrub`, parallax theo thanh cuộn, velocity tracking và hiệu ứng xuất hiện khi cuộn tới.
  - **Framer Motion:** Phụ trách UI state transitions (`AnimatePresence`), phản hồi tương tác (`whileHover`, `whileTap`), `MotionValue` cho tương tác chuột (`Tilt3D` `preserve-3d`) và vòng lặp `useAnimationFrame`.

---

## 2. Design System & Visual Rhythm
- **Typography:**
  - Kết hợp **Editorial Display Serif** (tận dụng *italic* để tạo nhịp nhấn cảm xúc trong tiêu đề) và **Geometric Sans-Serif** cho UI/nhãn/mô tả.
  - Luôn dùng `tabular-nums` cho giá bán, chỉ số carousel (`01/10`) và bộ đếm loading.
- **Nhịp điệu màu sắc (Editorial Contrast Rhythm):**
  - Tránh phủ 100% chiều dài trang bằng một màu bão hòa gắt (dễ gây mỏi mắt và làm chìm sản phẩm).
  - Luân phiên nhịp nhàng giữa **Nền sáng ấm dịu mắt** (Porcelain / Alabaster với chữ tối độ tương phản cao chuẩn WCAG) cho khu vực đọc nội dung, thẻ sản phẩm, thử nghiệm tương tác và **Nền tối trầm sang trọng** (Muted Deep Tone) cho sân khấu 3D chính, trình chiếu media và Footer.
- **Editorial Page-Stacking (`PageSheet`):**
  - Các phân cảnh xếp chồng như lật trang tạp chí: tăng dần `z-index`, bo góc trên lớn (`rounded-t-[2rem] sm:rounded-t-[2.75rem]`), viền sáng mảnh và bóng đổ hướng lên (`-mt-8`).
  - Dùng `ScrollTrigger` (`scrub`) làm trang trước thu nhẹ vào trong (`scale: 1 → 0.94`, `opacity: 1 → 0.45`) khi trang mới trượt đè lên.
  - Bổ sung thanh tiến trình cuộn `2px` ở mép trên cùng (`scaleX` theo `ScrollTrigger`) và `ChapterRail` cố định bên cạnh phải.

---

## 3. WebGL & 3D Engineering Rules
- **Viewport-Aware Canvas (`Lazy3DCanvas`):**
  - Bọc mọi `<Canvas>` theo section bằng `IntersectionObserver` (`rootMargin: '450px 0px'`) để chỉ mount **2–3 WebGL context** gần khung nhìn cùng lúc, ngăn lỗi vượt giới hạn context của trình duyệt.
- **An toàn khi nạp ảnh lên không gian 3D (`Safe3DImage`):**
  - Khi dùng `<Image>` của `@react-three/drei` với URL ngoài, luôn bọc trong `ErrorBoundary` và `<Suspense>` để lỗi mạng không làm sập cả `<Canvas>`.
- **Hạn chế chồng chéo `<Html>` trong 3D:**
  - Với nhãn chữ nằm trên các thẻ 3D xếp lớp hoặc nghiêng, ưu tiên dùng **`<Text>` (SDF 3D)** của Drei để thẻ phía trước tự nhiên che khuất thẻ phía sau thay vì `<Html>` dễ bị xuyên lớp.
- **Tránh cắt mép trên khi vật thể mở/bay:**
  - Đặt chiều cao tường minh cho khung chứa `<Canvas>` (tránh dùng `flex-1` không có `h-[...]`), và tính dư khoảng trống camera cho trạng thái mở nắp/bay nổi.

---

## 4. Animation & Conflict-Prevention Rules (60fps GPU-Only)
- **Chỉ animate thuộc tính GPU:** `transform` (`x`, `y`, `scale`, `rotate`), `opacity`, `filter`, `clipPath`. Tuyệt đối tránh animate thuộc tính gây layout reflow khi cuộn (`width`, `height`, `top`, `left`, `margin`, `padding`).
- **Đồng bộ Lenis & GSAP Ticker:**
  - Tắt `scroll-behavior: smooth` trong CSS khi dùng Lenis.
  - Gắn `lenis.on('scroll', ScrollTrigger.update)` và chạy `lenis.raf(time * 1000)` trong `gsap.ticker` với `gsap.ticker.lagSmoothing(0)`.
  - Gọi `ScrollTrigger.refresh()` sau khi mount các section có `pin: true`.
- **Tách biệt tầng GSAP và Framer Motion:**
  - Không bao giờ gắn `gsap.from(...)` hoặc `clearProps: 'transform,opacity'` trực tiếp lên phần tử `<motion.*>` đang dùng `animate={{ x, scale, opacity }}`. Luôn bọc ngoài bằng thẻ `<div>` thuần để GSAP animate wrapper, giữ nguyên inline transforms của Framer Motion bên trong.
- **Cleanup chuẩn React 19 StrictMode:** Mọi `gsap` / `ScrollTrigger` phải bọc trong `gsap.context(() => ..., ref)` và gọi `ctx.revert()` trong `return`.

---

## 5. Interactive Showcase & UI Patterns
- **Non-Overlapping Carousel Controls:** Gom nút mũi tên `< 01/10 >` thành một cụm pill thống nhất, đặt ở vùng thoáng (dưới sân khấu hoặc ở góc header), tuyệt đối không đặt đè lên sản phẩm hoặc vật thể 3D.
- **Scrollytelling 3D (`pin: true` + `scrub`):** GSAP timeline cập nhật thẳng vào `MotionValue` để `useFrame` đọc ở 60fps với **0 React re-render** trong suốt quá trình cuộn, kết hợp crossfade từng chương chữ Display cỡ lớn.
- **Travelling Sine-Wave & Curved 3D Carousels:** Kết hợp `useAnimationFrame` + `useTransform` tạo quỹ đạo sóng sin (`y = sin(...)`, `rotate = cos(...)`) tự tạm dừng khi hover, hoặc `perspective: 1400px` với `rotateY` uốn cong + `Tilt3D` (`preserve-3d`).
- **Code Hygiene:** Dữ liệu tập trung tại một nguồn duy nhất (Single Source of Truth), code hoàn chỉnh không placeholder `// TODO`, luôn kiểm tra `tsc --noEmit` và `vite build` sau khi chỉnh sửa.
