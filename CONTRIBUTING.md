# Contributing to Beige White Dimmer

Cảm ơn bạn đã quan tâm đóng góp cho **Beige White Dimmer** — dự án mã nguồn mở miễn phí mãi mãi (MIT)!

## Cách đóng góp nhanh
1. **Báo lỗi hiển thị trên trang web cụ thể:** Dùng template [Site Compatibility](.github/ISSUE_TEMPLATE/site_compatibility.yml).
2. **Báo lỗi kỹ thuật (bug):** Dùng template [Bug Report](.github/ISSUE_TEMPLATE/bug_report.yml).
3. **Đề xuất tính năng mới:** Dùng template [Feature Request](.github/ISSUE_TEMPLATE/feature_request.yml).
4. **Gửi Pull Request (PR):**
   - Fork repo và tạo nhánh mới từ `master`.
   - Kiểm thử trực tiếp trên `test_page.html` và ít nhất 1 trang sáng + 1 trang tối (Dark Mode).
   - Giữ extension **100% offline**, không thêm script bên thứ ba, không thu thập dữ liệu.
   - Đảm bảo đường cong màu luôn đơn điệu tăng khi chỉnh `ini_parser.js`.

## English Summary
- Fork the repository and branch off `master`.
- Keep changes 100% local/offline with zero external requests or telemetry.
- Test on `test_page.html`, a light page, and a dark-mode page before opening a PR.
- If modifying `ini_parser.js`, preserve the strictly monotonic tone curve guarantee.
