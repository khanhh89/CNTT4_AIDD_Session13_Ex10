# Biên bản review

Phạm vi review: Commit `04b6c84` (`feat(rooms): filter rooms by attendee count with validation`) — các file `src/roomFilter.js`, `server/index.js`, `src/RoomsView.jsx`, `src/styles.css`, `tests/room-filter.test.js` đối chiếu với `docs/feature-request.md` và `AGENTS.md`.
Ngày review: 30/12/2026

| # | Phát hiện | Mức agent xếp | Đã kiểm bằng cách nào | Phân loại | Quyết định và lý do |
|---|---|---|---|---|---|
| 1 | Nhập `50` (không có phòng) rồi sửa thành `abc`/`-5` hiện sai `"Chưa có phòng họp nào."` dưới lỗi validation (`src/RoomsView.jsx:15-18, 90-98`) | Trung bình (A & B) | Đọc luồng state `RoomsView.jsx`, truy vết `rooms=[]`, `valid=false`, `minCapacity=null` | đã xác nhận | Sửa ngay: ẩn danh sách/empty state cũ khi đang có `filterError`, hiện hướng dẫn nhập lại |
| 2 | Đổi ngày khi ô số người đang không hợp lệ giữ nguyên `bookedSlots` ngày cũ nhưng nút `Đặt phòng này` truyền ngày mới (`src/RoomsView.jsx:14-18, 120-124`) | Trung bình (A & B) | Đọc `useEffect` (return sớm khi `!valid`) và `onBookRoom(String(room.id), date)` | đã xác nhận | Sửa ngay: không hiển thị thẻ phòng cũ khi input đang không hợp lệ |
| 3 | Không xóa `error` API cũ khi chuyển sang lỗi validation (`src/RoomsView.jsx:15-22, 79-88`) | Thấp (A) / Trung bình (B) | Đọc thứ tự `if (!valid)` trước `setError('')` và 2 khối render alert | đã xác nhận | Sửa ngay: gọi `setError('')` trong nhánh `!valid` và không render `error` khi đang có `filterError` |
| 4 | Khi fetch API lỗi ở lần tải đầu (`error` có giá trị, `rooms=[]`), vẫn hiện thêm `"Chưa có phòng họp nào."` (`src/RoomsView.jsx:90-98`) | Trung bình (chỉ B) | Đọc biểu thức ternary dòng 90–98 thiếu điều kiện kiểm tra `error` | đã xác nhận | Sửa ngay: trả `null` cho vùng danh sách khi `error` đang hiển thị |
| 5 | Không dùng `AbortController` và ẩn toàn bộ `.card-grid` khi `loading` trên mỗi phím bấm hợp lệ (`src/RoomsView.jsx:14-50, 90-91`) | Thấp (A & B) | Đọc `useEffect` và nhánh `loading ? ...` | đã xác nhận | Sửa ngay: thêm `AbortController` hủy request cũ và thêm `hasLoaded` để chỉ ẩn lưới ở lần tải đầu |
| 6 | Trùng query param `?minCapacity=8&minCapacity=abc` trả `200` thay vì `400` (`server/index.js:84`) | Thấp (chỉ B) | Đọc `url.searchParams.get('minCapacity')` và gửi request HTTP kiểm chứng | đã xác nhận | Sửa ngay: dùng `getAll('minCapacity')`, trả `400` nếu có hơn 1 giá trị |
| 7 | Thiếu `aria-describedby` nối input với lỗi và dư `aria-label` trùng `<label htmlFor>` (`src/RoomsView.jsx:63-83`) | Thấp (A & B) | Đọc JSX phần `<label>`, `<input>` và `<p role="alert">` | đã xác nhận | Sửa ngay: thêm `id="room-capacity-error"`, `aria-describedby`, bỏ `aria-label` thừa |
| 8 | Thiếu test biên bằng (`6`, `10`, `20`, `21`), ca không kèm `date`, ca vượt `MAX_SAFE_INTEGER` qua HTTP và ca trùng tham số (`tests/room-filter.test.js`) | Thấp (A & B) | Đọc toàn bộ `tests/room-filter.test.js` và chạy `npm test` | đã xác nhận | Sửa ngay: bổ sung test API cho các ca biên và ca lỗi, nâng tổng số test lên 36/36 pass |

Phân loại: đã xác nhận / đúng nhưng đã biết / tùy bối cảnh / chưa kiểm / sai.
