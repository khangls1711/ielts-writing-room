# IELTS Writing Room

Website làm đề IELTS Writing như thi thật: chia đôi màn hình (đề bên trái, ô viết bên phải), đồng hồ đếm ngược, đếm từ, tô sáng đề, gợi ý dàn ý & từ vựng, tự lưu bài, nộp bài.

- `index.html` — danh sách 24 đề (Task 1 & Task 2, Đề 1–6, Trên lớp / Về nhà)
- `de.html?id=t2-1-lop` — trang làm một đề
- `data/de.json` — nội dung đề (sửa đề ở đây), `img/` — hình đề Task 1
- `de-mau.html` — bản mẫu đầu tiên (2 task trong 1 bài)
- Tạo Google Doc khi nộp bài: triển khai `apps-script/Code.gs` thành Web app, rồi dán link `/exec` vào `SUBMIT_URL` trong `de.html`.
