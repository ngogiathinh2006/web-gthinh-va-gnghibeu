# Anh và Em

Web đếm ngày yêu nhau. Thiết kế cho điện thoại, có nhật ký chung, ảnh chung đổi được và một cái cây lớn lên theo số ngày bên nhau.

## Các file

| File | Dùng để |
|---|---|
| `index.html` | Giao diện và phần code chính. Phần **CONFIG** ở đầu thẻ `<script>` là chỗ duy nhất cần sửa |
| `js/cay3d.js` | Cây 3D (WebGL2, không dùng thư viện ngoài) |
| `js/hanh-trinh.js` | Trang "Hành trình": xem lại từ ngày đầu |
| `js/cung-luc.js` | Phòng "Chạm nhau" và "Vẽ chung" |
| `js/thoai.js` | Ghi và nghe lời nhắn thoại |
| `sw.js` | Giữ sẵn web trong máy: mở là hiện ngay, mất mạng vẫn xem được, tự thu nhỏ ảnh |
| `vendor/` | Thư viện Supabase, để sẵn trong web cho nhanh |
| `assets/cover.jpg` | Ảnh mặc định, hiện khi chưa ai đổi ảnh |
| `icons/`, `manifest.webmanifest` | Biểu tượng khi bấm "Thêm vào màn hình chính" |
| `supabase-setup.sql` | Đoạn lệnh tạo toàn bộ bảng và kho ảnh, dùng khi cài mới từ đầu |
| `supabase-nang-cap.sql` | Chỉ thêm bảng `extras` của bản 2. Dùng khi web đã chạy sẵn, không đụng dữ liệu cũ |

## Đưa lên mạng (tóm tắt)

1. **Supabase**: tạo project, vào *SQL Editor* rồi dán và chạy `supabase-setup.sql`.
2. Vào *Project Settings → API*, chép **Project URL** và khoá **anon public** vào `CONFIG` trong `index.html`.
3. **GitHub**: tạo repo, tải toàn bộ thư mục này lên, rồi bật *Settings → Pages → Deploy from branch → main / root*.
4. Mở link `https://<tên-github>.github.io/<tên-repo>/` trên hai điện thoại và chọn "Thêm vào màn hình chính".

Nếu để trống `SUPABASE_URL`, web chạy ở chế độ xem thử: dữ liệu chỉ lưu trên máy đang mở.

## Sửa nhanh

- Đổi ngày bắt đầu, sinh nhật hoặc dòng chữ dưới số ngày: sửa `START_DATE`, `BIRTHDAYS`, `SINCE_TEXT` trong `CONFIG`.
- Đổi màu: sửa các biến `--tint`, `--accent`, `--bloom` ở đầu thẻ `<style>`. Có hai bộ màu, một cho giao diện sáng và một cho giao diện tối.
- Cách đếm ngày: ngày 16/05/2025 tính là ngày 0, nên ngày 17/05/2025 là "1 ngày". Muốn tính ngày đầu là ngày 1 thì cộng thêm 1 vào `days` trong hàm `renderHome`.

## Bản 2 có gì thêm

- **Hôm nay**: câu hỏi mỗi ngày (trả lời xong mới thấy câu của người kia), tâm trạng, tưới cây nhanh, trang nhật ký ngày này tháng trước hoặc năm trước.
- **Nhật ký**: tìm không cần gõ dấu, lọc, thích, trả lời, xem theo lịch.
- **Cùng nhau**: nhìn lại theo tháng, album, tạo ảnh nền, chọn giúp ăn gì hoặc đi đâu, hộp thời gian, danh sách muốn làm.
- **Cây**: bầu trời đổi theo giờ thật, mỗi việc đã làm cùng nhau thành một quả.

Tất cả dữ liệu mới nằm trong một bảng `extras`, phân loại bằng cột `kind`. Nếu chưa chạy `supabase-nang-cap.sql`, web vẫn chạy như cũ và chỉ ẩn các phần cần bảng này.

Thêm câu hỏi: thêm dòng vào cuối `QUESTIONS` trong `index.html`. Câu hỏi đã trả lời được lưu kèm câu trả lời nên không bị đổi.

"Hộp thời gian" và "trả lời xong mới thấy" chỉ ẩn trên giao diện. Ai mở thẳng cơ sở dữ liệu vẫn đọc được.

## Bản 3 có gì thêm

- Nút dấu cộng ở giữa thanh dưới để tạo nhanh, kéo bảng xuống để đóng, màu lấy theo ảnh chung (Cài đặt, Màu chủ đạo, Theo ảnh).
- Khoảnh khắc, vẽ cho nhau, "Mới từ em", lịch hẹn, trò "Hiểu nhau cỡ nào", bản đồ những nơi đã đến, nhìn lại cả năm.
- Thấy người kia đang mở web và "gõ nhẹ" (dùng Supabase Realtime, không lưu gì).
- Không cần chạy thêm SQL: các mục mới nằm trong bảng `extras`, kiểu `pick`, phân biệt bằng `data.list`.
- `assets/vietnam.json`: hình bản đồ 63 tỉnh thành (trước tháng 7/2025) từ svg-maps.com, giấy phép CC BY 4.0.

## Bản 4 có gì thêm

- **Cây 3D**: kéo để xoay, chạm vào hoa, quả, thẻ để đọc lại, xem toàn màn hình và kéo thanh ngày để thấy cây lớn dần. Tắt được trong Cài đặt, khi đó web dùng cây phẳng như trước.
- **Hành trình**: ảnh, nhật ký, nét vẽ, nơi đã đến xếp theo ngày từ 16/5/2025, tự chạy được.
- **Cùng lúc**: khi cả hai cùng mở web thì chạm nhau trên màn hình hoặc vẽ chung một bức. Chỉ bức vẽ bấm lưu mới được cất lại.
- **Lời nhắn thoại**: tối đa 30 giây. Lần đầu máy sẽ hỏi quyền dùng micro.
- **Thả tim** cho khoảnh khắc, bức vẽ, lời thoại. Chạm hai lần vào ảnh cũng được.
- **Nhanh hơn**: chỉ vẽ lại phần thay đổi, bấm là thấy ngay rồi mới gửi đi (gửi lỗi thì trả lại như cũ), nhật ký chỉ dựng những trang đang xem.
- Có bản mới thì web tự báo, bấm "Cập nhật" là xong.
- Không cần chạy thêm SQL: lời thoại và tim nằm trong bảng `extras`, kiểu `pick`, `data.list` là `voice` và `heart`.
