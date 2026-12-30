<h1 align="center">Beige White Dimmer</h1>

> **Làm dịu nền trắng chói bằng màu be ấm, giữ nguyên màu da & độ sắc nét chữ — miễn phí mãi mãi, mã nguồn mở (MIT), chạy hoàn toàn cục bộ trên trình duyệt.**

![Version](https://img.shields.io/badge/version-1.2.0-8b6f47?style=flat-square)
![Manifest](https://img.shields.io/badge/Chrome-Manifest%20V3-4285F4?style=flat-square)
![License](https://img.shields.io/badge/license-MIT%20(Free%20Forever)-2e7d32?style=flat-square)
![Privacy](https://img.shields.io/badge/tracking-0%25%20Offline-5d4037?style=flat-square)
![Browsers](https://img.shields.io/badge/browsers-Chrome%20%7C%20Edge%20%7C%20Brave%20%7C%20C%E1%BB%91c%20C%E1%BB%91c-6b5c49?style=flat-square)

**Beige White Dimmer** là tiện ích mở rộng (Chrome Extension) miễn phí 100%, không quảng cáo, không thu phí ẩn, không thu thập bất kỳ dữ liệu nào. Khác với các tiện ích phủ lớp màu vàng thông thường (vốn làm mờ chữ đen, bệt giao diện tối và khiến ảnh người bị tái xám), Beige White Dimmer sử dụng **bộ lọc SVG tăng tốc GPU ở mức điểm ảnh** để **chỉ hạ độ chói vùng trắng thật sự**.

---

## Điểm nổi bật (v1.2.0)

- **Miễn phí mãi mãi & Mã nguồn mở (MIT):** Dùng tự do cho cá nhân, học tập và công việc. Toàn bộ mã nguồn công khai để bạn tự kiểm tra hoặc tùy biến.
- **100% cục bộ & Riêng tư tuyệt đối:** Không gửi dữ liệu ra ngoài, không analytics, không kết nối máy chủ bên thứ ba.
- **Chỉ làm dịu vùng trắng — giữ nguyên Dark Mode & chữ đen:** Vùng tối hơn ngưỡng cấu hình được giữ nguyên 100%, chữ đen không bị xám, trang Dark Mode không bị ám màu.
- **Đường cong đơn điệu tăng (chống gập sáng):** Thuật toán tự nới mềm ngưỡng thực tế khi bạn hạ thấp *Trần sáng trắng*, đảm bảo thẻ trắng (`#FFFFFF`) luôn sáng rõ hơn nền xám nhạt (`#F5F5F5`) và không bị đảo sáng.
- **Bảo vệ màu da & ảnh màu tươi (`min(R,G,B)`):** Đo độ trắng thuần qua kênh nhỏ nhất `min(R,G,B)` nên khuôn mặt người, ảnh sản phẩm và icon màu bão hòa giữ nguyên sắc độ tự nhiên.
- **Tương phản viền 1px tinh tế:** Bộ lọc `feConvolveMatrix` 3×3 nhẹ (`edgeMode="duplicate"`, `preserveAlpha="true"`) giúp đường viền ô nhập liệu, dropdown và khung card rõ nét hơn mà không làm gắt chữ (tắt hẳn khi kéo về `0%`).
- **Chế độ Kindle (Giấy E-Ink):** Hạ độ rực màu gắt (`saturate 0.22`) kết hợp nền giấy ấm để đọc bài dài, tài liệu hoặc sách điện tử cực kỳ êm mắt.
- **3 chế độ chọn nhanh + xem trước trực tiếp 5 ô màu:** Có sẵn ô màu **100% · 90% · 80% · 30% · Da** cập nhật theo thời gian thực ngay trong popup.
- **Hướng dẫn tích hợp ngay trong giao diện:** Có nút **`?`** mở bảng hướng dẫn nhanh và nút **`(i)`** cạnh từng thanh trượt/công tắc giải thích dễ hiểu bằng tiếng Việt.
- **Nguồn cấu hình chuẩn `config.ini`:** Chỉnh sửa tập trung, dễ sao lưu, có nút *Reload từ INI* và *Xuất chuỗi INI* ngay trong popup.
- **Bật/tắt nhanh bằng phím tắt:** Nhấn **`Alt + Shift + W`** ở bất kỳ trang web nào.
- **Kiểm soát linh hoạt theo từng trang web:** Có thể bỏ qua riêng từng domain hoặc bật chế độ tương thích ngược `html { filter }` cho những trang có bố cục đặc biệt.

---

## 3 chế độ nhanh có sẵn

| Chế độ | Màu tint | Độ dim | Trần sáng | Ngưỡng phủ | Viền 1px | Bảo vệ da | Kindle E-Ink | Phù hợp nhất |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :--- |
| **Dịu chuẩn** | `#f5e6c8` | `80%` | `0.94` | `80%` | `25%` | Bật | Tắt | Làm việc hàng ngày, lướt web ban ngày |
| **Đọc sâu** | `#e8dcc0` | `88%` | `0.78` | `72%` | `32%` | Bật | Tắt | Buổi tối, phòng ít sáng, giảm chói mạnh |
| **Kindle Giấy** | `#ebe4d5` | `78%` | `0.88` | `76%` | `45%` | Bật | Bật | Đọc báo dài, tài liệu PDF/web, truyện chữ |

> Sau khi chọn nhanh một chế độ, bạn vẫn có thể kéo tinh chỉnh tự do mọi thanh trượt bên dưới.

---

## Hướng dẫn cài đặt (2 phút, không cần biết lập trình)

Tiện ích chạy được trên **Google Chrome, Microsoft Edge, Brave, Cốc Cốc** và mọi trình duyệt nhân Chromium.

### Cách 1: Tải bản đóng gói sẵn (Khuyên dùng)
1. Vào mục [**Releases**](https://github.com/HugoNguyenAn/Beige-White-Dimmer/releases/latest) và tải file **`Beige-White-Dimmer-v1.2.0.zip`**.
2. Giải nén vào một thư mục cố định trên máy (ví dụ: `D:\Extensions\Beige-White-Dimmer`). **Không xóa thư mục này** sau khi cài.
3. Mở trang quản lý tiện ích của trình duyệt:
   - Chrome: `chrome://extensions`
   - Edge: `edge://extensions`
   - Brave: `brave://extensions`
   - Cốc Cốc: `coccoc://extensions`
4. Bật công tắc **Developer mode** (*Chế độ nhà phát triển*) ở góc trên bên phải.
5. Bấm **Load unpacked** (*Tải tiện ích đã giải nén*) và chọn đúng thư mục vừa giải nén.
6. Ghim biểu tượng **Beige White Dimmer** lên thanh công cụ để dùng nhanh!

### Cách 2: Cài qua Git (cho người dùng kỹ thuật)
```bash
git clone https://github.com/HugoNguyenAn/Beige-White-Dimmer.git
```
Sau đó mở `chrome://extensions` → bật **Developer mode** → **Load unpacked** → chọn thư mục `Beige-White-Dimmer`.

### Mẹo cho người dùng Windows
Trong thư mục giải nén có sẵn file `load_to_profile1.bat` hỗ trợ copy đường dẫn vào clipboard và mở nhanh thư mục tiện ích + `chrome://extensions` + trang thử nghiệm `test_page.html`.

### Cách cập nhật phiên bản mới
1. Tải file `.zip` phiên bản mới và giải nén **ghi đè** vào đúng thư mục cũ.
2. Vào `chrome://extensions`, bấm nút **Reload (↻)** trên thẻ **Beige White Dimmer** (không cần gỡ rồi nạp lại).

---

## Hướng dẫn sử dụng các điều khiển trong Popup

| Điều khiển | Tác dụng dễ hiểu |
| :--- | :--- |
| **Công tắc trên cùng (`Alt+Shift+W`)** | Bật/tắt nhanh hiệu ứng trên toàn trình duyệt. Khi tắt, biểu tượng hiện chữ `OFF`. |
| **Nút `?`** | Mở/đóng bảng hướng dẫn nhanh bằng tiếng Việt. |
| **Nút `i`** | Mở/đóng giải thích ngắn gọn ngay dưới từng mục. |
| **Bảo vệ màu da & màu tươi** | Bật (khuyên dùng): chỉ làm dịu vùng trắng thuần `min(R,G,B)`, giữ nguyên mặt người & ảnh màu. Tắt: nhuộm be đều từng kênh màu. |
| **Chế độ Kindle (Giấy E-Ink)** | Giảm độ rực màu gắt trên trang web để dịu mắt giống màn hình máy đọc sách. |
| **Màu tint (Nền be)** | Màu đích mà vùng trắng sẽ ngả sang. Có 6 ô màu chọn nhanh: Warm Beige (`#f5e6c8`), Cream (`#efe2c6`), Sand (`#e8dcc0`), Deep Dim Beige (`#d9ceb2`), Warm Paper (`#dfdacd`), Eye Guard Green (`#cce8cf`). |
| **Độ dim (Mức độ phủ)** | Mức độ pha màu be vào vùng trắng (`0–100%`). |
| **Trần sáng trắng** | Giới hạn độ chói tối đa của màu trắng tinh (`0.50–1.00`). Giá trị càng thấp càng dịu ban đêm. |
| **Tương phản viền 1px** | Đẩy nhẹ độ rõ của viền mảnh ô nhập liệu và khung card (`0%` = tắt, mặc định `25%`). |
| **Ngưỡng bắt đầu phủ** | Vùng tối hơn ngưỡng này giữ nguyên 100%. Khi hạ *Trần sáng* thấp, popup sẽ hiển thị `(nới XX%)` để báo ngưỡng thực tế đã tự hạ mềm chống mất khối card. |
| **Độ trong suốt** | Làm mờ bớt toàn bộ hiệu ứng (`100%` = tạm ẩn để so sánh nhanh với trang gốc). |
| **Độ dốc nén (Gamma)** | `< 1.0`: phủ đều từ xám sáng; `> 1.0`: tập trung nén vùng trắng gắt nhất. |
| **Chế độ áp GPU Filter** | `Overlay backdrop-filter` (mặc định, giữ nguyên bố cục) hoặc `Fallback html { filter }` (dùng khi trang có lỗi hiển thị hiếm gặp). |
| **Bỏ qua domain này** | Tắt hiệu ứng riêng cho trang web đang mở. |
| **Fallback domain** | Ép trang web đang mở dùng chế độ `html { filter }` để tương thích tốt hơn. |
| **Reload từ INI / Xuất chuỗi INI** | Đọc lại cấu hình gốc từ `config.ini` hoặc xuất cấu hình đang chỉnh ra định dạng INI để lưu trữ. |

---

## Cấu hình nâng cao qua `config.ini`

File `config.ini` là **nguồn cấu hình chuẩn (single source of truth)**. Bạn có thể sửa trực tiếp bằng Notepad/VS Code, lưu lại, rồi bấm **Reload từ INI** trong popup (hoặc bấm Reload trên `chrome://extensions`).

```ini
[general]
enabled = true
tint_color = #f5e6c8
dim_intensity = 80
brightness_cap = 0.94
transparency = 0
white_threshold = 80
curve_gamma = 1.0
edge_contrast = 25
preserve_skin = true
kindle_mode = false
render_mode = backdrop
auto_fallback = true
table_steps = 100

[sites]
excluded =
force_root_filter =
```

> Lưu ý: Bạn có thể mở sẵn file `test_page.html` kèm theo tiện ích để tự kiểm tra trực quan hiệu ứng trên vùng trắng, xám nhạt, chữ đen, dark mode, viền 1px và màu da người.

---

## Quyền truy cập & Quyền riêng tư

Xem chi tiết tại [PRIVACY.md](PRIVACY.md). Tóm tắt:
- **`storage`**: chỉ lưu cài đặt cá nhân ngay trên máy bạn (`chrome.storage.local`).
- **`activeTab` / `tabs`**: hiển thị tên miền đang mở, bật/tắt theo domain và đồng bộ ngay lập tức khi kéo thanh trượt hoặc nhấn `Alt+Shift+W`.
- **`<all_urls>`**: áp bộ lọc SVG GPU ngay từ lúc tải trang (`document_start`) để tránh chớp trắng.
- **Không gửi bất kỳ dữ liệu nào lên mạng.**

---

## Lịch sử phiên bản (Changelog)

### v1.2.0
- Đường cong nén đơn điệu tăng (tự động nới mềm `effectiveThreshold`, khóa clamp chống gập sáng/đảo sáng).
- Mặt nạ bảo vệ màu da & màu tươi theo độ trắng thuần `min(R,G,B)`.
- Bổ sung bộ lọc viền 1px nhẹ bằng `feConvolveMatrix` 3×3 (`edgeMode="duplicate"`, `preserveAlpha="true"`, tự lược bỏ khi `edge_contrast = 0`).
- Chế độ đọc sách **Kindle (Giấy E-Ink)** (`feColorMatrix saturate 0.22`).
- Giao diện popup mới: nút hướng dẫn `(?)`, chú giải `(i)` cho mọi điều khiển, 3 chip chế độ nhanh, 2 công tắc mới, ô xem trước trực tiếp thứ 5 (**Da**), hiển thị ngưỡng thực tế đã nới mềm.

### v1.1.0
- Kiến trúc GPU SVG `feComponentTransfer` + `backdrop-filter` / fallback `html { filter }`.
- Đọc & đồng bộ cấu hình từ file `config.ini`, hỗ trợ loại trừ & fallback theo domain.

---

## English Overview

**Beige White Dimmer** is a **100% free, forever open-source (MIT)** Chrome Extension (Manifest V3) that reduces harsh white glare with a warm beige tint **at the GPU pixel level** — without muddying dark text, breaking dark mode, or washing out human skin tones.

- **Strictly monotonic tone curve** with automatic threshold relaxation so pure white cards always remain brighter than light gray surfaces.
- **Skin & saturated color protection** via a `min(R,G,B)` pure-whiteness mask.
- **Subtle 1px edge micro-contrast** via a 3×3 `feConvolveMatrix` (disabled automatically at `0%`).
- **Kindle E-Ink reading mode** (`saturate 0.22`) for long-form reading.
- **3 quick presets** (*Standard Dim*, *Deep Reading*, *Kindle Paper*), **live 5-swatch preview** (including skin tone), inline help tooltips, canonical `config.ini`, and `Alt+Shift+W` toggle.
- **Zero tracking, 100% offline/local.** Works on Chrome, Edge, Brave, and Cốc Cốc.

Install by downloading **`Beige-White-Dimmer-v1.2.0.zip`** from [**Releases**](https://github.com/HugoNguyenAn/Beige-White-Dimmer/releases/latest), extracting it, opening `chrome://extensions`, enabling **Developer mode**, and clicking **Load unpacked**.

---

## Đóng góp & Báo lỗi

Rất hoan nghênh mọi góp ý, báo lỗi hiển thị trên website cụ thể hoặc Pull Request!
- Báo lỗi / đề xuất tính năng: [GitHub Issues](https://github.com/HugoNguyenAn/Beige-White-Dimmer/issues)
- Giấy phép: [MIT License](LICENSE) — **Miễn phí mãi mãi, mã nguồn mở (Free Forever & Open Source).**
