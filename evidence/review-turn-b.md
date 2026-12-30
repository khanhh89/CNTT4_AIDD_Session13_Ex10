# Kết quả Lượt B (Review trong hội thoại mới hoàn toàn)

- **Commit soi:** `04b6c84` (`feat(rooms): filter rooms by attendee count with validation`)
- **Thời gian bắt đầu:** `2026-12-30T07:38:50Z`
- **Thời gian kết thúc:** `2026-12-30T07:40:38Z`
- **Tổng thời gian:** 108 giây (1 phút 48 giây)
- **Trạng thái file sau review:** Không sửa/tạo/xóa file nào (`git status --short` rỗng)

---

## Báo cáo nguyên văn từ Lượt B

### Kết quả review commit `04b6c84` (`feat(rooms): filter rooms by attendee count with validation`)

**Đánh giá tổng quan đối chiếu `docs/feature-request.md` và `AGENTS.md`:**
- Yêu cầu cốt lõi của chị Linh (`docs/feature-request.md`) đã được triển khai ở cả backend (`GET /api/rooms?minCapacity=...`), helper dùng chung (`src/roomFilter.js`), và frontend (`src/RoomsView.jsx`): nhập `8` chỉ hiện phòng chứa được từ 8 người trở lên (`Phòng Trúc (10)`, `Phòng Mai (20)`), để trống hiện tất cả, nhập số âm / 0 / chữ có thông báo lỗi tiếng Việt và không bị màn hình trắng.
- Tuân thủ đầy đủ 10 quy định trong `AGENTS.md` (3 màn hình điều hướng, màu `#b3121b`, định dạng ngày `DD/MM/YYYY`, hiển thị dạng thẻ không dùng `<table>`, giữ nguyên nút `Đặt phòng này` truyền phòng & ngày, không thêm CRUD phòng, không dữ liệu giả).
- Toàn bộ 34/34 test hiện có đều pass; bundle `dist/` hiện tại cũng đã chứa code mới của commit `04b6c84`.
- Tuy nhiên, có **5 phát hiện** (2 Trung bình, 3 Thấp) liên quan đến quản lý state UI khi input lỗi/fetch lỗi, tối ưu request, xử lý query param trùng lặp và độ phủ kiểm thử.

### Danh sách phát hiện

#### 1. [Trung bình] Hiển thị dữ liệu cũ (stale data) và thông báo rỗng sai lệch khi input không hợp lệ
- **Vị trí:** `src/RoomsView.jsx` (dòng 14–18 và dòng 93–98)
- **Mô tả vấn đề:** Khi `attendeesInput` không hợp lệ (`valid === false`), `useEffect` trả về sớm ở dòng 15–18 mà không cập nhật `rooms`. Điều này gây ra 2 lỗi hiển thị thực tế:
  1. **Hiển thị sai `"Chưa có phòng họp nào."`:** Nếu trước đó người dùng nhập `50` (`rooms` trở thành `[]`) rồi sửa thành `abc` (lúc này `valid = false`, `minCapacity = null`, `rooms.length === 0`), nhánh dòng 93–98 kiểm tra `minCapacity !== null` (false) nên in ra `"Chưa có phòng họp nào."` ngay dưới dòng báo lỗi validation — sai sự thật vì hệ thống vẫn có 3 phòng.
  2. **Lệch lịch theo ngày (stale `bookedSlots`):** Khi ô số người đang có giá trị không hợp lệ (ví dụ `abc`), nếu người dùng đổi ngày ở `DateField` (ví dụ `15/03/2027` -> `16/03/2027`), `useEffect` vẫn return sớm do `!valid` nên không tải lại lịch của ngày mới. Giao diện hiển thị nhãn `Ngày: 16/03/2027` nhưng các thẻ phòng bên dưới vẫn hiện khung giờ đã đặt của `15/03/2027`, trong khi bấm `Đặt phòng này` lại truyền ngày mới `2027-03-16`.
- **Cách tái hiện:**
  - *Trường hợp 1:* Mở màn `Phòng họp` -> nhập `50` vào ô `Số người dự họp` -> sửa thành `abc` -> thấy lỗi validation kèm dòng `"Chưa có phòng họp nào."`.
  - *Trường hợp 2:* Mở màn `Phòng họp` (ngày `15/03/2027`, `Phòng Sen` hiện `09:00–10:00 đã đặt`) -> nhập `abc` -> đổi `DateField` sang `16/03/2027` -> thẻ phòng vẫn giữ khung giờ của ngày `15/03/2027`.

#### 2. [Trung bình] Không xóa `error` API cũ khi chuyển sang lỗi validation, và vẫn hiện trạng thái rỗng khi fetch thất bại
- **Vị trí:** `src/RoomsView.jsx` (dòng 14–22 và dòng 80–99)
- **Mô tả vấn đề:**
  - `setError('')` nằm ở dòng 22, sau nhánh `if (!valid) { setLoading(false); return undefined; }`. Nếu trước đó `fetch` bị lỗi (set `error`), rồi người dùng nhập chuỗi không hợp lệ (`abc`), `error` cũ không bị xóa nên cả 2 `<p className="feedback error">` (lỗi API cũ và `filterError`) hiển thị cùng lúc.
  - Ở dòng 91–99, biểu thức điều kiện chỉ kiểm tra `loading ? ... : rooms.length === 0 ? ... : ...` mà không kiểm tra `error`. Nếu lần tải đầu thất bại (`error` có giá trị, `rooms` là `[]`), màn hình hiển thị cả lỗi `"Không tải được danh sách phòng"` lẫn `"Chưa có phòng họp nào."`.
- **Cách tái hiện:** Giả lập `GET /api/rooms` trả về lỗi 500 hoặc mất kết nối ở lần tải đầu -> thấy đồng thời lỗi API và `"Chưa có phòng họp nào."`. Sau đó gõ `abc` vào ô `Số người dự họp` -> thấy cả 2 thông báo lỗi chồng nhau.

#### 3. [Thấp] Không có debounce và không dùng `AbortController` khi gõ liên tục vào ô lọc
- **Vị trí:** `src/RoomsView.jsx` (dòng 14–50)
- **Mô tả vấn đề:** Mỗi phím bấm hợp lệ (ví dụ gõ `20` đi qua `'2'` rồi `'20'`) đều lập tức gọi `setLoading(true)` và gửi một request `/api/rooms` mới. Dù cờ `cancelled` đã chặn được race condition ghi đè state sai thứ tự, request cũ không bị hủy (`AbortController`), và việc bật `loading` trên từng phím khiến toàn bộ lưới thẻ phòng nhấp nháy sang `"Đang tải danh sách phòng..."` liên tục khi gõ nhiều chữ số.
- **Cách tái hiện:** Mở DevTools Network, vào màn `Phòng họp` và gõ nhanh `10` hoặc `20` -> thấy 2 request liên tiếp (`minCapacity=1`, `minCapacity=10`) và danh sách phòng chớp tắt loading giữa các phím.

#### 4. [Thấp] Xử lý tham số truy vấn `minCapacity` trùng lặp ở backend
- **Vị trí:** `server/index.js` (dòng 84)
- **Mô tả vấn đề:** `url.searchParams.get('minCapacity')` chỉ lấy tham số đầu tiên và âm thầm bỏ qua các tham số trùng tên phía sau (HTTP parameter pollution nhẹ). Ví dụ `GET /api/rooms?date=2027-03-15&minCapacity=8&minCapacity=abc` trả `200 OK` thay vì `400 Bad Request`.
- **Cách tái hiện:** Gửi `GET /api/rooms?date=2027-03-15&minCapacity=8&minCapacity=abc` -> server trả `200` với `[Phòng Trúc (10), Phòng Mai (20)]`.

#### 5. [Thấp] Độ phủ kiểm thử còn thiếu biên bằng (`>=`), thiếu test UI `RoomsView`, và thiếu `aria-describedby`
- **Vị trí:** `tests/room-filter.test.js` (dòng 49–65), `src/RoomsView.jsx` (dòng 66–85)
- **Mô tả vấn đề:**
  - `tests/room-filter.test.js` mới test `minCapacity=8` và `50`, chưa test các giá trị biên đúng bằng sức chứa phòng (`6`, `10`, `20`, `21`) để bảo vệ điều kiện `capacity >= ?` khỏi regression thành `>`, chưa test `GET /api/rooms?minCapacity=8` khi bỏ qua `date`, và chưa test số nguyên lớn vượt `Number.MAX_SAFE_INTEGER`.
  - Chưa có kiểm thử component/UI cho `RoomsView.jsx` (nên các lỗi state #1 và #2 chưa bị bắt bởi bộ test).
  - Input `id="room-capacity-filter"` đã có `aria-invalid={Boolean(filterError)}` nhưng chưa có `aria-describedby` liên kết với phần tử lỗi; đồng thời khai báo cả `<label htmlFor="room-capacity-filter">` và `aria-label="Số người dự họp"` (dư thừa nhẹ).
- **Cách tái hiện:** Kiểm tra trực tiếp `tests/room-filter.test.js` và `src/RoomsView.jsx`.

### Các đường hợp lệ và đường sai đã chạy kiểm chứng (chỉ-đọc, không sửa repo)
1. **Chạy toàn bộ bộ test (`npm test`):** `34/34` test pass (5 suites: `Booking API`, `date helpers`, `parseMinCapacity`, `GET /api/rooms capacity filter`, `Booking API safety`).
2. **Kiểm chứng live `GET /api/rooms` qua server tạm dùng DB tạm (`tests/server-helper.js`):**
   - **Đường hợp lệ:**
     - Không truyền `minCapacity` (`?date=2027-03-15`) -> `200`, đủ 3 phòng (`Phòng Sen(6)`, `Phòng Trúc(10)`, `Phòng Mai(20)`).
     - `minCapacity=` (rỗng) và `minCapacity=%20%20` (toàn khoảng trắng) -> `200`, đủ 3 phòng.
     - Biên chính xác & lọc: `minCapacity=6` -> 3 phòng; `minCapacity=8` -> 2 phòng (`Trúc(10)`, `Mai(20)`); `minCapacity=10` -> 2 phòng; `minCapacity=20` -> 1 phòng (`Mai(20)`); `minCapacity=21` -> `200`, `[]`.
     - Có số 0 ở đầu (`minCapacity=08`) -> `200`, 2 phòng (`Trúc`, `Mai`).
     - Không truyền `date` (`?minCapacity=8`) -> `200`, 2 phòng.
     - `minCapacity=9007199254740991` (`MAX_SAFE_INTEGER`) -> `200`, `[]`.
   - **Đường sai / edge cases:**
     - `minCapacity=0`, `-1`, `-5`, `abc`, `8.5`, `+8` (`%2B8`), `1e2`, `9007199254740992` (`MAX_SAFE_INTEGER + 1`) -> đều trả `400` kèm JSON lỗi tiếng Việt `"Số người dự họp không hợp lệ. Vui lòng nhập số nguyên dương (ví dụ: 8)."`.
     - Trùng query param `?date=2027-03-15&minCapacity=8&minCapacity=abc` -> trả `200` (xác nhận phát hiện #4).
3. **Kiểm tra trạng thái repo và build:** `dist/assets/index-B52BY5td.js` đã chứa code mới (`room-capacity-filter`, `Số người dự họp`); `git status --short` sạch hoàn toàn, không có file nào bị sửa/tạo/xóa.
