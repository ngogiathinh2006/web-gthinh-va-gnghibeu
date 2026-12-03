# Anh và Em

Web đếm ngày yêu nhau. Thiết kế cho điện thoại, có nhật ký chung, ảnh chung đổi được và một cái cây lớn lên theo số ngày bên nhau.

## Các file

| File | Dùng để |
|---|---|
| `index.html` | Toàn bộ giao diện và code. Phần **CONFIG** ở đầu thẻ `<script>` là chỗ duy nhất cần sửa |
| `assets/cover.jpg` | Ảnh mặc định, hiện khi chưa ai đổi ảnh |
| `icons/`, `manifest.webmanifest` | Biểu tượng khi bấm "Thêm vào màn hình chính" |
| `supabase-setup.sql` | Đoạn lệnh tạo các bảng (nhật ký, ảnh chung, lượt tưới cây, lời nhắn) và kho ảnh trên Supabase |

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
