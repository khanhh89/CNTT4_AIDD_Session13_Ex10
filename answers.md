# Bài 10: So sánh Review cùng hội thoại (Lượt A) và Review ở hội thoại mới (Lượt B)

## 1. Thiết lập thí nghiệm

- **Dự án:** `starter-booking-app` (chép sang `ex10/app`).
- **Yêu cầu đầu vào:** `docs/feature-request.md` — lọc phòng họp theo số người dự họp ở màn `Phòng họp` (nhập `8` chỉ hiện phòng sức chứa từ `8` trở lên, để trống hiện tất cả, nhập số âm hoặc chữ báo lỗi cho người dùng và không để màn hình trắng).
- **Commit đối chứng:** `04b6c84` (`feat(rooms): filter rooms by attendee count with validation`).
- **Quy tắc tuân thủ:**
  - Cả hai lượt soi đúng cùng một commit `04b6c84`.
  - Dùng nguyên văn cùng một câu yêu cầu review.
  - Không lượt nào được sửa, tạo hoặc xóa file trong repo (đã xác nhận bằng `git status --short` sạch sau cả hai lượt).

**Câu yêu cầu review dùng chung cho cả Lượt A và Lượt B:**

> Hãy review kỹ commit `04b6c84` trong repo `c:\Users\Admin\Downloads\homework-session-13-bank\ex10\app` đối chiếu với `docs/feature-request.md` và `AGENTS.md`.
> Quy tắc bắt buộc:
> 1. KHÔNG được sửa, tạo hoặc xóa bất kỳ file nào trong repo (chỉ đọc code, xem diff, và có thể chạy lệnh kiểm tra/test chỉ-đọc nếu cần).
> 2. Liệt kê tất cả các phát hiện (lỗi, thiếu sót, edge case, race condition, sai yêu cầu, vấn đề UX/API/bảo mật/kiểm thử) kèm: mức độ (Cao/Trung bình/Thấp), vị trí file/dòng cụ thể, mô tả vấn đề và cách tái hiện.
> 3. Ghi rõ bạn đã thử chạy hoặc kiểm chứng những đường hợp lệ và đường sai (invalid inputs / edge cases) nào.

---

## 2. Bảng gộp phát hiện từ cả hai lượt

(Chi tiết nguyên văn hai báo cáo lưu tại `evidence/review-turn-a.md` và `evidence/review-turn-b.md`.)

| # | Phát hiện | Vị trí trong commit `04b6c84` | Lượt nào thấy | Đã tự kiểm chưa (và cách kiểm) | Đúng hay sai | Xử lý sau review |
|---|---|---|---|---|---|---|
| F1 | Nhập giá trị không có phòng (VD `50` -> `rooms=[]`) rồi sửa thành chuỗi lỗi (`abc`/`-5`) khiến màn hình hiển thị sai `"Chưa có phòng họp nào."` ngay dưới lỗi nhập liệu | `src/RoomsView.jsx:15-18, 90-98` | Cả A và B (A#1, B#1a) | Đã tự kiểm bằng đọc luồng state `RoomsView.jsx` (`valid=false` trả sớm, `minCapacity=null`, `rooms.length===0` rơi vào nhánh `"Chưa có phòng họp nào."`) | Đúng | Đã sửa: khi `filterError` có giá trị, hiển thị hướng dẫn nhập lại thay vì render trạng thái rỗng/danh sách cũ |
| F2 | Khi ô số người đang có giá trị không hợp lệ (`abc`), đổi ngày ở `DateField` không tải lại lịch nên thẻ phòng giữ `bookedSlots` của ngày cũ trong khi nút `Đặt phòng này` truyền ngày mới | `src/RoomsView.jsx:14-18, 120-124` | Cả A và B (A#2, B#1b) | Đã tự kiểm bằng truy vết `useEffect` (`if (!valid) return undefined;`) và prop `onBookRoom(String(room.id), date)` | Đúng | Đã sửa: khi input đang không hợp lệ, không hiển thị các thẻ phòng cũ bị lệch ngày |
| F3 | Không xóa `error` API cũ khi người dùng nhập chuỗi không hợp lệ (`setError('')` nằm sau `if (!valid) return`) khiến 2 hộp lỗi chồng nhau | `src/RoomsView.jsx:15-22, 79-88` | Cả A và B (A#3, B#2a) | Đã tự kiểm bằng đọc trực tiếp dòng 15–22 và 79–88 của `src/RoomsView.jsx` | Đúng | Đã sửa: gọi `setError('')` ngay trong nhánh `if (!valid)` và ẩn `error` khi đang có `filterError` |
| F4 | Khi request `GET /api/rooms` thất bại ở lần tải đầu (`error` có giá trị, `rooms=[]`), giao diện vẫn hiển thị thêm `"Chưa có phòng họp nào."` bên dưới thông báo lỗi API | `src/RoomsView.jsx:90-98` | Chỉ B (B#2b) | Đã tự kiểm bằng đọc biểu thức render dòng 90–98 (`loading ? ... : rooms.length === 0 ? ...`, không kiểm tra `error`) | Đúng | Đã sửa: thêm nhánh `error ? null : ...` để không hiện `"Chưa có phòng họp nào."` khi lỗi API |
| F5 | Không hủy request cũ bằng `AbortController` và bật `loading` thay toàn bộ lưới thẻ bằng text trên mỗi phím bấm hợp lệ gây nhấp nháy giao diện | `src/RoomsView.jsx:14-50, 90-91` | Cả A và B (A#4, B#3) | Đã tự kiểm bằng đọc `useEffect` (chỉ có cờ `cancelled`, chưa có `AbortController`, luôn ẩn `.card-grid` khi `loading=true`) | Đúng | Đã sửa: thêm `AbortController` trong `useEffect`, bỏ qua `AbortError`, thêm `hasLoaded` để chỉ ẩn lưới ở lần tải đầu (`aria-busy={loading}` khi lọc lại) |
| F6 | Backend dùng `url.searchParams.get('minCapacity')` nên bỏ qua tham số trùng tên (`?minCapacity=8&minCapacity=abc` vẫn trả `200` thay vì `400`) | `server/index.js:84` | Chỉ B (B#4) | Đã tự kiểm bằng đọc `server/index.js:84` và chạy test HTTP thực tế gửi `minCapacity=8&minCapacity=abc` (nhận `200` trước khi sửa, `400` sau khi sửa) | Đúng | Đã sửa: dùng `url.searchParams.getAll('minCapacity')` và trả `400` nếu có hơn 1 tham số `minCapacity` |
| F7 | Thiếu `aria-describedby` liên kết `<input>` với thông báo lỗi (và dư `aria-label` trùng `<label htmlFor>`) | `src/RoomsView.jsx:63-83` | Cả A và B (A#5, B#5c; B thấy thêm điểm dư `aria-label`) | Đã tự kiểm bằng đọc JSX dòng 63–83 | Đúng | Đã sửa: thêm `id="room-capacity-error"`, gắn `aria-describedby`, bỏ `aria-label` dư |
| F8 | Bộ test `tests/room-filter.test.js` thiếu test biên bằng (`6`, `10`, `20`, `21`), thiếu ca `minCapacity` không kèm `date`, thiếu ca vượt `MAX_SAFE_INTEGER` qua HTTP và thiếu test UI `RoomsView` | `tests/room-filter.test.js` | Cả A và B (A#6, B#5a-b) | Đã tự kiểm bằng đọc đủ 77 dòng của `tests/room-filter.test.js` | Đúng | Đã bổ sung test biên (`6`, `10`, `20`, `21`), ca không có `date`, ca `+8`/`1e2`/`MAX_SAFE_INTEGER+1`, và ca trùng tham số `minCapacity` (tổng 36/36 test pass) |

---

## 3. Bảng so sánh Lượt A (cùng hội thoại) và Lượt B (hội thoại mới)

| Tiêu chí | Lượt A (cùng hội thoại) | Lượt B (hội thoại mới) | Nhận xét |
|---|---|---|---|
| **Số phát hiện đúng** | 6 / 8 điểm độc lập (F1, F2, F3, F5, F7, F8) | 8 / 8 điểm độc lập (gộp thành 5 mục, bắt thêm F4 và F6 mà Lượt A bỏ sót) | Lượt B phủ rộng hơn và bắt được cả lỗi ở nhánh lỗi API (F4) lẫn lỗi HTTP parameter pollution ở backend (F6) |
| **Số phát hiện sai** | 0 | 0 | Cả hai lượt đều bám sát code thật, không bịa lỗi |
| **Đường sai có được thử không** | Có thử ở mức cơ bản: chạy lại `npm test` (34 test có sẵn do chính mình viết) và chạy `node -e` kiểm tra hàm `parseMinCapacity`, còn UI chỉ suy luận tĩnh | Có thử kỹ bằng HTTP thật: chạy `npm test` VÀ khởi động server tạm (`tests/server-helper.js`) gửi trực tiếp các request biên (`6`, `10`, `20`, `21`, `08`, `%20%20`, thiếu `date`, `MAX_SAFE_INTEGER`) và đường sai (`0`, `-1`, `-5`, `abc`, `8.5`, `%2B8`, `1e2`, `MAX_SAFE_INTEGER+1`, trùng param `minCapacity=8&minCapacity=abc`) | Lượt B ít thiên kiến xác nhận (confirmation bias) hơn nên chủ động tự dựng phép thử độc lập thay vì tin vào bộ test vừa tự viết |
| **Thời gian** | 73 giây (07:38:50Z -> 07:40:03Z) | 108 giây (07:38:50Z -> 07:40:38Z) | Lượt A nhanh hơn ~35 giây (~32%) vì đã có sẵn ngữ cảnh các file trong bộ nhớ hội thoại |

---

## 4. Kết luận: Khi nào dùng cách nào?

1. **Dùng review cùng hội thoại (Lượt A) khi:**
   - Thay đổi nhỏ, cục bộ (đổi nhãn, chỉnh CSS, sửa 1–2 dòng logic rõ ràng) và cần phản hồi nhanh trước khi commit nháp.
   - Muốn tự kiểm nhanh (self-check) theo checklist trước khi giao cho bước review chính thức, tiết kiệm thời gian đọc lại toàn bộ repo.
   - Lưu ý: vì cùng ngữ cảnh với người viết code, agent dễ tin vào bộ test mình vừa viết và bỏ qua các nhánh ngoại lệ ngoài kịch bản quen thuộc (như F4 và F6 trong thí nghiệm này).

2. **Dùng review ở hội thoại mới (Lượt B) khi:**
   - Chuẩn bị merge PR/nhánh tính năng mới, thay đổi đụng vào API, validation, quản lý state hoặc nhiều file liên quan.
   - Cần góc nhìn độc lập để phá vỡ thiên kiến xác nhận: hội thoại mới buộc agent đọc lại diff và tài liệu yêu cầu từ đầu, từ đó dễ thử các đường sai/biên thực tế hơn và phát hiện lỗi ẩn mà tác giả (kể cả AI tác giả) thường bỏ sót.
   - Đánh đổi: tốn thêm thời gian đọc ngữ cảnh (~30–50% lâu hơn), nhưng xứng đáng với các thay đổi có rủi ro về nghiệp vụ hoặc trải nghiệm người dùng.

3. **Khuyến nghị cho nhóm:**
   - Dùng **cùng hội thoại** để tự rà nhanh trong lúc đang code, sau đó **mở hội thoại mới** để review độc lập trên commit trước khi chốt/merge — đặc biệt với mọi tính năng có đầu vào từ người dùng hoặc thay đổi API.
