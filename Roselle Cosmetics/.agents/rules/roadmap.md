---
description: Lộ trình 4 Phase và đặc tả 8 phân cảnh tương tác của Roselle Cosmetics.
---

# Lộ trình & Đặc tả Phân cảnh — Roselle Cosmetics

## A. 8 Phân cảnh & Tính năng mục tiêu
1. **Mở màn & Hero Carousel:** Màn nhung đỏ mở ra, logo **Roselle** xuất hiện; dải thỏi son ngang trong đó thỏi son ở trung tâm phóng to, **nắp son bật bay lên**, hiển thị mức giảm giá (ví dụ `30%`) và giá; chuyển đổi mượt giữa các item.
2. **Scrollytelling vặn son theo thanh cuộn:** Cột trái giữ cố định (`sticky`) thỏi son SVG lớn, cột phải là các khối nội dung (*Dressed in Gold*, *One Twist*, *Cherry Kiss*, *Pick Your Finish*...); cuộn trang điều khiển nắp son mở ra, lõi son trồi lên, xoay nhẹ và chuyển màu theo từng bước.
3. **Carousel nghiêng "WORN BY muses":** Các thẻ minh họa ngang hơi nghiêng nhẹ, khi hover thẳng lại, phóng to nhẹ và làm rõ tên nàng thơ bên dưới.
4. **Sân khấu "Feel the velvet" & Parallax:** Khung trung tâm bo góc lớn minh họa chất son nhung, xung quanh có các thẻ nhỏ dịch chuyển nhẹ theo chuột.
5. **Kệ trưng bày "PICK YOUR pout":** Dải thẻ sản phẩm ngang; khi chọn thẻ nào, thỏi son SVG bên trong **mở nắp bay lên** và hiện thông tin/giá.
6. **Trình chiếu "ON THE lips" (Spotlight):** Dải thẻ dọc kiểu Reels/Story; bấm vào thẻ bất kỳ mở lớp phủ làm tối nền, đưa thẻ đang chọn ra giữa phóng to và làm mờ/thu nhỏ các thẻ hai bên.
7. **Thử màu trực tiếp "FIND YOUR match":** Bên trái là SVG đôi môi đa lớp có độ bóng/khối; bên phải là bộ lọc chất son (*Velvet*, *Satin*, *Gloss*) và bảng chấm màu (*swatch*). Chọn màu nào, màu đôi môi SVG chuyển tiếp mượt sang màu đó.
8. **Bục trưng bày, Tem thư & Footer khổng lồ:** Bục trưng bày nhiều tầng với các thỏi son đặt trên từng bậc; thẻ tem thư *"Seal it with a kiss"* kèm thỏi son nghiêng; cuối trang là Footer chữ **Roselle** cỡ lớn tràn chiều ngang.

---

## B. Lộ trình 4 Phase (Thực hiện tuần tự)
- **Phase 1 — Nền tảng & Bộ SVG cốt lõi:**
  - Khởi tạo dự án (Vite + React + TypeScript + Tailwind CSS + Framer Motion).
  - Thiết lập design tokens (màu đỏ nhung, font serif + italic), dữ liệu tập trung `src/data/shades.ts`.
  - Xây dựng bộ component SVG tái sử dụng: `LipstickSVG` (nắp/thân/lõi tách lớp), `LipsSwatchSVG` (đổi màu & chất son trực tiếp), `PostageStampSVG`, `PedestalSVG`.
- **Phase 2 — Mở màn, Hero Carousel & Scrollytelling:**
  - Hiệu ứng mở màn nhung đỏ & logo Roselle.
  - Hero Carousel bật nắp thỏi son trung tâm, badge giảm giá & giá.
  - Section Scrollytelling đồng bộ thanh cuộn với chuyển động nắp/lõi/màu son.
- **Phase 3 — Lookbook "WORN BY muses", "Feel the velvet", "PICK YOUR pout" & Spotlight "ON THE lips":**
  - Carousel nghiêng hover thẳng lại.
  - Sân khấu nhung đỏ + parallax theo chuột.
  - Kệ trưng bày chọn thẻ mở nắp son.
  - Trình chiếu dọc + chế độ xem tập trung Spotlight.
- **Phase 4 — Thử màu "FIND YOUR match", Bục trưng bày, Tem thư, Footer & Tối ưu 60fps:**
  - Bảng thử màu môi trực tiếp + bộ lọc chất son (*Velvet*, *Satin*, *Gloss*).
  - Bục trưng bày đa tầng, tem thư *"Seal it with a kiss"*, footer chữ **Roselle** khổng lồ.
  - Rà soát hiệu năng 60fps, kiểm tra responsive Desktop/Mobile và build hoàn chỉnh.
