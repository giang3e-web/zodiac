# Tarot & 12 cung Hoàng đạo

Website nội dung bằng tiếng Việt về **78 lá bài Tarot** và **12 cung Hoàng đạo**. Toàn bộ là HTML, CSS và JavaScript tĩnh: không cần cài đặt, không cần máy chủ, không dùng thư viện, phông chữ lưu kèm trong repo.

> Tarot và chiêm tinh là công cụ để suy ngẫm và tự vấn, không phải lời tiên đoán chắc chắn.

## Nội dung

- **7 ngôn ngữ**: trải bài, 78 trang lá bài và 12 trang cung có đủ Việt, Anh, Hàn, Nhật, Trung (giản thể), Ả Rập, Pháp. Hướng dẫn đọc bài và độ hợp chỉ có tiếng Việt.
- **78 lá Tarot** (bộ Rider‑Waite‑Smith), mỗi lá một trang: tên Việt và Anh, nhóm, nguyên tố, tương ứng chiêm tinh (cung, hành tinh, decan), từ khóa, ý nghĩa xuôi, ý nghĩa ngược, tình yêu, công việc và tiền bạc, lời khuyên.
  - 22 lá Ẩn Chính có thêm mô tả hình ảnh trên lá bài và vị trí của lá trong hành trình của Chàng Khờ.
  - 56 lá Ẩn Phụ có thêm phần giới thiệu chất (Gậy, Cốc, Kiếm, Tiền) và ý nghĩa của hạng (Át đến 10, Tiểu Đồng, Hiệp Sĩ, Hoàng Hậu, Vua).
- **Danh sách 78 lá** có ô tìm kiếm không cần gõ dấu, lọc theo nhóm, và nút rút ngẫu nhiên một lá.
- **Trải bài** (trang chủ): 11 kiểu trải bài, rút bài hoặc nhập lá từ bộ bài thật, luận giải chi tiết theo vị trí, tổng kết và nhật ký lưu trong trình duyệt. Có 7 ngôn ngữ: Việt, Anh, Hàn, Nhật, Trung (giản thể), Ả Rập, Pháp; mở thẳng một ngôn ngữ bằng `?lang=en`.
- **Hướng dẫn đọc bài**: cấu trúc bộ bài, bốn chất và bốn nguyên tố, ý nghĩa các con số, lá ngược, các cách trải bài, các bước đọc một lượt bài.
- **12 cung Hoàng đạo**, mỗi cung một trang: ngày, biểu tượng, nguyên tố, tính chất, hành tinh cai quản (cổ điển và hiện đại), cung đối diện, tổng quan, điểm mạnh, điểm cần lưu ý, tình yêu, công việc và lĩnh vực phù hợp, lời khuyên, ba decan kèm ngày và lá bài, các lá Tarot tương ứng, các cung hợp nhất và khó hợp nhất.
- **Tìm cung theo ngày sinh** (trang chủ và trang 12 cung).
- **Độ hợp giữa hai cung**: chọn hai cung để xem điểm và giải thích, kèm bảng điểm 12 × 12.

## Cách xem

**Trên máy tính:** tải repo về (nút *Code → Download ZIP* trên GitHub hoặc `git clone`), giải nén rồi mở `index.html` bằng trình duyệt. Mọi liên kết đều là đường dẫn tương đối nên chạy được ngay khi mở file.

**Bằng một máy chủ tĩnh** (tùy chọn):

```bash
python3 -m http.server 8000
# rồi mở http://localhost:8000
```

**Trên GitHub Pages:** vào *Settings → Pages*, ở mục *Build and deployment* chọn *Deploy from a branch*, chọn nhánh `main` và thư mục `/ (root)`, rồi bấm *Save*. Sau một hai phút trang sẽ có tại `https://<tên-tài-khoản>.github.io/zodiac/`. File `.nojekyll` đã có sẵn để GitHub phục vụ trang nguyên trạng.

## Sửa nội dung

Nội dung nằm trong thư mục `data/`; các trang HTML được tạo ra từ đó.

| File | Nội dung |
| --- | --- |
| `data/majors.js` | 22 lá Ẩn Chính: tên, tương ứng chiêm tinh, từ khóa, ý nghĩa xuôi và ngược |
| `data/minors.js` | 56 lá Ẩn Phụ và bốn chất |
| `data/card-extra.js` | Tình yêu, công việc, lời khuyên cho 78 lá; hình ảnh và hành trình của 22 lá Ẩn Chính; ý nghĩa các hạng; giới thiệu các chất |
| `data/zodiac.js` | 12 cung: ngày, nguyên tố, tính chất, hành tinh, đặc điểm |
| `data/sign-content.js` | Bài viết chi tiết cho từng cung, giới thiệu nguyên tố và tính chất |

Sau khi sửa, tạo lại các trang và kiểm tra (cần Node.js 18 trở lên):

```bash
node scripts/build.mjs   # tạo lại index.html, tarot/, cung-hoang-dao/
node scripts/check.mjs   # kiểm tra liên kết, thẻ HTML, dữ liệu và chức năng tìm cung
```

Đừng sửa trực tiếp các file trong `tarot/` và `cung-hoang-dao/`, vì lần tạo lại sau sẽ ghi đè chúng.

## Cấu trúc

```
index.html                 Trang chủ
trai-bai/index.html        Chuyển hướng về trang chủ (giữ liên kết cũ)
templates/trai-bai.tmpl    Khung HTML của ứng dụng trải bài
assets/reading.js, reading.css  Mã và giao diện ứng dụng trải bài
en/, ko/, ja/, zh/, ar/, fr/  Bản dịch trang 78 lá và 12 cung (do build.mjs tạo ra)
data/i18n/                 Nội dung dịch của các trang đó
assets/lang/               Chữ của 7 ngôn ngữ (chi-tiet.js do build.mjs tạo ra)
assets/fonts/              Yeseva One, Be Vietnam Pro (giấy phép OFL)
tarot/index.html           Danh sách 78 lá
tarot/huong-dan.html       Hướng dẫn đọc bài
tarot/<lá-bài>.html        78 trang lá bài
cung-hoang-dao/index.html  Danh sách 12 cung
cung-hoang-dao/<cung>.html 12 trang cung
cung-hoang-dao/tuong-hop.html  Độ hợp giữa các cung
assets/style.css, site.js, favicon.svg
data/                      Nội dung gốc
scripts/                   Bộ tạo trang và bộ kiểm tra
```

## Quy ước

- Tương ứng chiêm tinh của lá bài theo hệ Golden Dawn. Lá của ba hành tinh hiện đại (Thiên Vương: Chàng Khờ, Hải Vương: Người Treo Ngược, Diêm Vương: Phán Xét) theo quy ước phổ biến về sau.
- Lá triều đình gắn với cung theo quy ước đơn giản hóa: Hoàng Hậu với cung Khởi xướng, Vua với cung Kiên định, Hiệp Sĩ với cung Linh hoạt cùng nguyên tố. Át và Tiểu Đồng là gốc của nguyên tố, không gắn với cung.
- Ngày của các cung là mốc phổ biến; ranh giới thực tế có thể lệch một ngày tùy năm.
- Độ hợp = điểm góc chiếu giữa hai cung (tam hợp 90, trùng tụ 80, lục hợp 75, xung chiếu 60, bán lục hợp 50, vuông góc 40, lệch góc 35), cộng 5 nếu chung hành tinh cai quản, cộng 5 nếu cùng tính chất.
- Hình lá bài là biểu tượng tự vẽ bằng SVG, không dùng tranh của bộ bài nào. Toàn bộ nội dung được viết riêng cho website này.
