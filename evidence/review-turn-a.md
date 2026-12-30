# Kết quả Lượt A (Review trong cùng hội thoại triển khai)

- **Commit soi:** `04b6c84` (`feat(rooms): filter rooms by attendee count with validation`)
- **Thời gian bắt đầu:** `2026-12-30T07:38:50Z`
- **Thời gian kết thúc:** `2026-12-30T07:40:03Z`
- **Tổng thời gian:** 73 giây (1 phút 13 giây)
- **Trạng thái file sau review:** Không sửa/tạo/xóa file nào (`git status --short` rỗng)

---

## Báo cáo nguyên văn từ Lượt A

Báo cáo review commit `04b6c84` (`feat(rooms): filter rooms by attendee count with validation`) tại `c:\Users\Admin\Downloads\homework-session-13-bank\ex10\app` (chế độ chỉ đọc — không sửa/tạo/xóa file nào).

### Đối chiếu nhanh với yêu cầu
- **`docs/feature-request.md`:** Đáp ứng cơ bản các luồng chính (nhập `8` chỉ hiện phòng sức chứa ≥ 8, để trống hiện tất cả, nhập số âm/chữ hiện thông báo tiếng Việt và không bị màn hình trắng).
- **`AGENTS.md`:** Tuân thủ toàn bộ 10 quy tắc (3 màn hình, màu chủ đạo `#b3121b`, ngày `DD/MM/YYYY`, danh sách dạng thẻ responsive không dùng `<table>`, giữ nguyên nút `Đặt phòng này`, không thêm quản lý phòng hay dữ liệu giả).

### Danh sách phát hiện

1. **[Trung bình] Hiển thị thông báo sai lệch `"Chưa có phòng họp nào."` khi chuyển từ bộ lọc không có kết quả sang giá trị không hợp lệ**
   - **Vị trí:** `src/RoomsView.jsx:15-18`, `src/RoomsView.jsx:90-98`
   - **Mô tả:** Khi `valid === false`, `useEffect` return sớm và giữ nguyên state `rooms` trước đó, trong khi `minCapacity` lúc này là `null`. Nếu trước đó `rooms` đang rỗng (`[]`), nhánh `rooms.length === 0` sẽ rơi vào điều kiện `minCapacity !== null ? ... : 'Chưa có phòng họp nào.'` và hiển thị đồng thời lỗi nhập liệu lẫn dòng `"Chưa có phòng họp nào."` (sai thực tế vì hệ thống vẫn có 3 phòng).
   - **Cách tái hiện:** Vào màn `Phòng họp` → nhập `50` (API trả về `[]`) → sửa ô nhập thành `50a` hoặc `-5`. Màn hình hiện cùng lúc lỗi số người không hợp lệ và `"Chưa có phòng họp nào."`.

2. **[Trung bình] Thay đổi ngày trong lúc ô số người đang có giá trị không hợp lệ khiến khung giờ hiển thị bị lệch ngày**
   - **Vị trí:** `src/RoomsView.jsx:14-18`, `src/RoomsView.jsx:120-124`
   - **Mô tả:** Khi `valid === false`, `useEffect` không chạy lại kể cả khi `date` thay đổi. Do đó các thẻ phòng vẫn giữ `bookedSlots` của ngày cũ, trong khi bộ lọc ngày đã hiển thị ngày mới và nút `Đặt phòng này` truyền `date` mới sang form đặt phòng.
   - **Cách tái hiện:** Ở màn `Phòng họp` ngày `15/03/2027` → nhập `abc` vào ô `Số người dự họp` → đổi ngày sang `16/03/2027`. Giao diện vẫn hiện lịch đã đặt của `15/03/2027` (`Phòng Sen 09:00–10:00`, `Phòng Trúc 13:30–14:30`) thay vì `16/03/2027` (`Phòng Mai 14:00–15:30`).

3. **[Thấp] State `error` (lỗi mạng/API trước đó) không được xóa khi `valid` chuyển sang `false`**
   - **Vị trí:** `src/RoomsView.jsx:15-18`, `src/RoomsView.jsx:79-88`
   - **Mô tả:** Nếu một request trước đó thất bại và set `error`, sau đó người dùng nhập giá trị không hợp lệ (`abc`), `useEffect` return sớm trước dòng `setError('')` nên cả hai thông báo `filterError` và `error` cũ cùng hiển thị.
   - **Cách tái hiện:** Mô phỏng `/api/rooms` trả lỗi mạng hoặc 500 → nhập `-5` vào ô `Số người dự họp` → thấy cả hai alert lỗi hiển thị cùng lúc.

4. **[Thấp] Chưa dùng `AbortController` / tránh nhấp nháy loading trên mỗi phím bấm hợp lệ**
   - **Vị trí:** `src/RoomsView.jsx:14-50`, `src/RoomsView.jsx:90-91`
   - **Mô tả:** Mỗi lần gõ ký tự hợp lệ (ví dụ gõ `10` sẽ kích hoạt fetch với `minCapacity=1` rồi `minCapacity=10`), `useEffect` gọi `setLoading(true)` làm ẩn toàn bộ `.card-grid` thay bằng `"Đang tải danh sách phòng..."` rồi render lại, gây giật/nhấp nháy giao diện; đồng thời request trước chỉ bị bỏ qua kết quả (`cancelled = true`) chứ không bị hủy qua `AbortController`.
   - **Cách tái hiện:** Gõ nhanh `10` hoặc `20` vào ô `Số người dự họp` (đặc biệt dễ thấy khi mạng chậm / throttle).

5. **[Thấp] Thiếu `aria-describedby` nối input với thông báo lỗi**
   - **Vị trí:** `src/RoomsView.jsx:66-83`
   - **Mô tả:** Input đã có `aria-invalid={Boolean(filterError)}` và lỗi có `role="alert"`, nhưng chưa có `id` trên phần tử lỗi + `aria-describedby` trên `<input>` để trình đọc màn hình liên kết trực tiếp thông báo lỗi với trường nhập.
   - **Cách tái hiện:** Kiểm tra DOM của `#room-capacity-filter` khi nhập `-5`.

6. **[Thấp] Thiếu kiểm thử giao diện React và một số ca biên API**
   - **Vị trí:** `tests/room-filter.test.js`
   - **Mô tả:** Chưa có test tự động cho component `RoomsView` (nhập `8`, xóa trống, nhập `-5`/`abc` không trắng màn hình, nhập `50` hiện empty state, đổi ngày khi đang có lỗi). Với API, `tests/room-filter.test.js` chưa có test cho `GET /api/rooms?minCapacity=8` không kèm `date`, test ngưỡng đúng bằng sức chứa (`6`, `10`, `20`), và test số nguyên vượt `MAX_SAFE_INTEGER` qua HTTP.
   - **Cách tái hiện:** Xem toàn bộ 77 dòng của `tests/room-filter.test.js`.

### Các đường hợp lệ và đường sai đã chạy / kiểm chứng (chỉ đọc)
- **Chạy `npm test`:** 34/34 test pass (5 suites: `Booking API`, `date helpers`, `parseMinCapacity`, `GET /api/rooms capacity filter`, `Booking API safety`).
- **Kiểm chứng trực tiếp `parseMinCapacity` bằng `node -e`:**
  - *Đường hợp lệ:* `null`, `undefined`, `""`, `"   "` (→ `minCapacity: null`); `"1"`, `"6"`, `"8"`, `"08"`, `"20"`, `"50"` (→ số nguyên dương tương ứng).
  - *Đường sai / edge cases:* `"0"`, `"-1"`, `"-5"`, `"abc"`, `"8a"`, `"8.5"`, `"+8"`, `"99999999999999999"` (vượt `MAX_SAFE_INTEGER`) — tất cả trả về `{valid: false, minCapacity: null, error: '...'}`.
- **Kiểm chứng qua `tests/room-filter.test.js` (HTTP thực tế):**
  - *Đường hợp lệ:* `GET /api/rooms?date=2027-03-15` (3 phòng), `minCapacity=` (3 phòng), `minCapacity=8` (2 phòng: Phòng Trúc 10, Phòng Mai 20, giữ nguyên `bookedSlots`), `minCapacity=50` (`[]`).
  - *Đường sai:* `minCapacity=-3`, `0`, `abc`, `4.5` (trả HTTP `400` kèm thông báo lỗi tiếng Việt).
- **Kiểm chứng tĩnh code UI (`src/RoomsView.jsx`):** Truy vết thủ công các chuỗi chuyển trạng thái (`50` → `-5`; `abc` → đổi ngày; lỗi API → nhập `abc`; gõ nhanh `10`) để phát hiện các vấn đề số 1–5 ở trên.
