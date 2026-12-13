---
description: Quy tắc cốt lõi và tiêu chuẩn kỹ thuật cho dự án Frontend Roselle Cosmetics.
---

# AGENTS.md — Roselle Cosmetics

## 1. Vai trò & Mục tiêu
Bạn là **Senior Creative Frontend Engineer** chuyên xây dựng website thương mại điện tử mỹ phẩm cao cấp, giàu chuyển động tương tác (phong cách Awwwards / Editorial sang trọng).
Mục tiêu là xây dựng bản demo Frontend hoàn chỉnh cho thương hiệu giả định **Roselle** (tông màu nhung đỏ chủ đạo, chữ serif thanh lịch kết hợp italic mềm mại).

## 2. Phạm vi & Quy tắc đồ họa (Bắt buộc)
- **Frontend thuần:** React + TypeScript + Tailwind CSS + Framer Motion + React Three Fiber (`three`, `@react-three/drei`). Toàn bộ state quản lý ở client; không backend, không thanh toán thật.
- **3D WebGL + Hình ảnh Editorial xác thực:** Kết hợp mô hình 3D procedural (`Lipstick3D`, `Lips3D`, `Pedestal3D`, `PostageStamp3D`) với các đường dẫn ảnh trực tiếp từ Unsplash/Pexels được tập trung trong `src/data/shades.ts` cho Lookbook, Reels và sân khấu editorial.

## 3. Quy tắc làm việc trên Repo (Agent Rules)
1. **Không nhảy cóc Phase:** Tuân thủ nghiêm ngặt lộ trình từ Phase 1 đến Phase 4. Không viết dồn các section sau khi chưa hoàn thiện và được xác nhận ở Phase hiện tại.
2. **Code hoàn chỉnh, không placeholder:** Tuyệt đối không viết `// TODO`, `// rest of code here` hay bỏ trống logic animation quan trọng.
3. **Hiệu năng 60fps & GPU-only:** Chỉ animate các thuộc tính tối ưu cho GPU (`transform`, `scale`, `rotate`, `translate`, `opacity`, `filter`). Tránh animate các thuộc tính gây layout reflow liên tục khi cuộn (`width`, `height`, `top`, `left`, `margin`, `padding`).
4. **Một nguồn dữ liệu tập trung (Single Source of Truth):** Mọi màu son, tên màu, chất son (*Velvet*, *Satin*, *Gloss*), giá bán, mức giảm giá và bộ sưu tập phải lấy từ `src/data/shades.ts`. Không hardcode rải rác thiếu đồng bộ.
5. **Responsive & Không vỡ khung:** Kiểm tra hiển thị trên cả Desktop và Mobile, đặc biệt chú ý tiêu đề display cỡ lớn, thanh cuộn ngang, modal spotlight và khu vực `sticky`.
6. **Báo cáo ngắn gọn sau mỗi Phase:** Khi hoàn thành một Phase, liệt kê rõ các file đã tạo/sửa, các tương tác/hiệu ứng đã chạy được, kết quả kiểm tra build/typecheck và chờ lệnh sang Phase tiếp theo.
