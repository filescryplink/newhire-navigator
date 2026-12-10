# NewHire Navigator — Forge reference prototype

Prototype tham khảo cho Codegeist 2026. Bản này khai báo Rovo agent và action Forge đọc dữ liệu Jira/Confluence theo quyền người dùng, cùng Custom UI React để trình bày evidence. Demo offline dùng fixture tự tạo, không cần tài khoản Atlassian. Bản này chưa được deploy hoặc đăng ký trên Devpost và không chứa secret.

## Cấu trúc

```text
manifest.yml                 # Forge modules, app compatibility, permissions
src/backend/index.js         # Forge resolver + Jira/Confluence REST calls
src/backend/evidence.js      # Query, parsing, citations
src/backend/demo-server.js   # API fixture offline
src/backend/demo-data.json   # Dữ liệu ví dụ hư cấu
src/frontend/                # Custom UI React/Vite
 tests/                      # Unit checks + Harness² comparison runner
 docs/harness2.md             # Cùng test case/criteria cho ba kiến trúc
```

## Chạy prototype offline

Yêu cầu Node.js 20 trở lên và npm. Trong thư mục này, chạy:

```bash
npm install
npm --prefix src/frontend install
npm test
npm run demo
```

Mở địa chỉ Vite hiện trong terminal, thường là `http://127.0.0.1:5173`. Hỏi **“Quy trình release ra sao?”** để thấy hai nguồn mẫu kèm liên kết giả lập. Tất cả fixture dùng `example.atlassian.net` và được tạo cho demo; chúng không phải trang hay ticket có thật.

`npm test` kiểm tra chuyển nội dung XHTML/ADF, tạo truy vấn, URL dẫn nguồn và chạy ba mô phỏng tìm kiếm trên cùng một câu hỏi. Kết quả chỉ kiểm tra luồng evidence offline. Nó không thay cho thử live Rovo hay Forge.

## Tạo app và cài vào site thử nghiệm

Các bước này cần người dùng tự đăng nhập Atlassian/Forge và có quyền site admin. Chưa có tài khoản nào được đăng nhập trong quá trình chuẩn bị prototype.

1. Cài bản Node.js LTS được Forge CLI hỗ trợ. Cài CLI: `npm install -g @forge/cli@latest`. Dùng CLI ít nhất **10.8.0** để có template Agent/Actions Rovo.
2. Tự xác thực bằng `forge login`, rồi tạo scaffold: `forge create --template rovo-agent-rovo`. Giữ `app.id` do CLI tạo.
3. Chép `manifest.yml`, thư mục `src/` và `tests/` của prototype vào app vừa tạo. Giữ ID app hợp lệ trong manifest. Thêm các dependencies ở hai `package.json` tương ứng; sau đó chạy `npm install` và `npm --prefix src/frontend install`.
4. Trong root app, chạy `npm test`, `npm run build` và `forge lint`. Sửa các cảnh báo schema theo phiên bản CLI hiện hành trước khi deploy.
5. Chạy `forge deploy -e development`, rồi `forge install -e development`. Chọn site sandbox và Jira làm sản phẩm bắt buộc; kết nối Confluence như sản phẩm tùy chọn trong cùng site. App compatibility trong manifest cần có cả hai vì action đọc qua hai REST APIs.
6. Rovo cần được kích hoạt trên site. Mở Chat trong Jira, vào Browse Agents, enable **NewHire Navigator**, rồi thử một câu hỏi. Mỗi người chỉ nhận dữ liệu họ vốn có quyền xem trong Jira/Confluence.
7. Debug bằng `forge tunnel -e development`. Sau khi sửa, build và deploy lại; khi scopes thay đổi, nâng cấp cài đặt với `forge install --upgrade -e development` nếu CLI yêu cầu.

## Tạo installation link cho ban giám khảo

Codegeist yêu cầu link cài đặt mà giám khảo có thể dùng trong test environment. Khi app đã thử xong:

1. Deploy app lên môi trường production bằng `forge deploy -e production`.
2. Trong Atlassian Developer Console, mở app → **Distribution** → **Edit**. Chọn **Sharing** để admin ngoài tổ chức của app owner cũng cài được. Không chọn chỉ chia sẻ nội bộ nếu giám khảo thuộc tổ chức khác.
3. Chọn Jira và Confluence trong các sản phẩm cài đặt. Với app tương thích nhiều sản phẩm, nói rõ trong hướng dẫn cho giám khảo rằng cần cài/kết nối cả hai.
4. Sao chép installation link. Kiểm tra link trên site thử sạch trước khi nộp. Người cài phải là site admin.
5. Giữ app không có license và chưa submit lên Marketplace nếu định dùng installation link. App có license trong manifest hoặc đã gửi Marketplace không chia sẻ được bằng installation link.

Việc chọn app compatibility nhiều sản phẩm cần quyết định sớm; Forge hiện yêu cầu một sản phẩm chính và cho phép sản phẩm còn lại tùy chọn, giới hạn cùng một site. App dùng mô hình này không hỗ trợ listing Marketplace miễn phí; prototype chỉ định dùng link chia sẻ cho cuộc thi, không gửi Marketplace.

## Điều kiện giữ chi phí bằng 0

Codegeist không thu phí tham gia và quy định Developer License miễn phí. Forge có free monthly usage allowance; phần dùng vượt hạn mức mới bị tính phí. Không gọi Forge LLM trong prototype và không dùng API mô hình bên ngoài. Rovo AI usage lại tiêu thụ credit của tổ chức Atlassian nơi người dùng chạy agent; nếu credit hết và pay-as-you-go bật thì tổ chức có thể bị tính phí. Hãy kiểm tra site có Rovo/credits trước khi quay demo và để admin giới hạn hoặc tắt pay-as-you-go. Không bật chức năng nào có thể tạo hóa đơn nếu mục tiêu là không chi tiền.

## Phạm vi

Forge Function lấy tối đa bốn kết quả mỗi sản phẩm, loại bỏ HTML/ADF thô thành trích đoạn và trả URL nguồn. Trên Rovo, agent dùng action này để soạn câu trả lời; Custom UI dùng làm trang trình bày và xem thử. Không vector store, không cache nội dung, không mô hình AI ngoài. Confluence REST trả storage XHTML/ADF chứ không có Markdown body trực tiếp; Jira rich text là ADF. Parser chỉ giữ văn bản cơ bản, có thể bỏ mất bảng, macro và định dạng.

Nguồn tài liệu hiện hành và các cảnh báo quyền, credits, rate limit cùng checklist nộp bài nằm trong `REPORT.md`. So sánh ba kiến trúc theo Harness² nằm trong `docs/harness2.md`.
