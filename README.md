# Test thuật toán

App luyện thuật toán bằng Java, chạy trên máy của bạn: viết code ngay trên trình duyệt, bấm chạy là được chấm bằng test case.

Link GitHub: https://github.com/Minh-aireak/Algorithm-practice

## Cần cài trước

- [Node.js](https://nodejs.org) 18 trở lên
- [JDK](https://adoptium.net) 21 trở lên (app tìm ở `JAVA_HOME`, `~/.jdks/temurin-21`, rồi đến `PATH`)

Kiểm tra bằng `node -v` và `javac -version`. Không cần `npm install`.

## Cách chạy

**1. Tải về:** mở link GitHub ở trên, bấm **Code** → **Download ZIP** rồi giải nén. Hoặc dùng Git:

```bash
git clone https://github.com/Minh-aireak/Algorithm-practice.git
cd Algorithm-practice
```

**2. Khởi động:**

- **Windows:** nháy đúp `start.bat`, trình duyệt tự mở.
- **macOS / Linux:** chạy `node server.cjs`, rồi mở http://127.0.0.1:4567

Giữ cửa sổ dòng lệnh mở trong lúc làm bài, đóng lại là tắt app. Không mở trực tiếp file `index.html` vì app cần server để chấm bài.

## Có gì trong app

- **Luyện tập:** 37 bài code theo 12 dạng và 10 câu tư duy logic. Tự chọn bài, có gợi ý, xem đáp án và giải thích bất cứ lúc nào.
- **Thi thử:** đề ngẫu nhiên, có tính giờ. Đáp án chỉ mở sau khi nộp.

12 dạng: số học, mảng 1 chiều, chuỗi, HashMap / HashSet, sắp xếp, tìm kiếm, hai con trỏ / cửa sổ trượt, stack / linked list, đệ quy / quay lui, quy hoạch động cơ bản, mảng 2 chiều, in hình.

Bài làm và tiến độ được lưu trong trình duyệt.

## Sửa hoặc thêm bài

- Đề và test case: `tools/build.cjs`
- Đáp án mẫu và giải thích: `tools/solutions.md`

Sửa xong thì tạo lại dữ liệu và kiểm tra:

```bash
node tools/build.cjs
node tools/verify.cjs
```

## Lưu ý

App biên dịch và chạy code Java ngay trên máy, không có sandbox: chỉ dán vào code bạn hiểu.
