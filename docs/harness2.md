# Harness² — so sánh ba kiến trúc

## Đầu vào và tiêu chí cố định

**Câu hỏi:** “Quy trình release ra sao?”

**Fixture chung:** một trang Confluence nói release candidate được cắt từ `main` sau khi CI xanh, service owner duyệt production, rollout theo giai đoạn và theo dõi lỗi 30 phút; một Jira issue nhắc CI, dashboard triển khai, staged rollout và cửa sổ theo dõi 30 phút. Dữ liệu giả nằm trong `src/backend/demo-data.json`.

Cả ba phương án được chạy riêng trong `tests/architecture-harness.js` với cùng câu hỏi, corpus và ba kiểm tra: trả về đúng hai nguồn liên quan, mỗi nguồn có URL trực tiếp, câu trả lời nhắc quy trình release. **Kết quả đo được:** cả ba mô phỏng PASS; mỗi mô phỏng trả 2/2 nguồn và 2/2 URL. Đây là kiểm tra offline cho đường evidence, không phải benchmark Rovo/LLM, độ trễ thực hoặc Forge live.

## Ba phương án

### A. Rovo agent + Forge action truy xuất trực tiếp

**Cue:** người mới hỏi câu trên trong Rovo; action tìm Jira/Confluence theo cụm từ và trả về đoạn trích cùng URL. Agent chỉ tổng hợp dữ kiện đó và nêu một bước học tiếp.

**Bằng chứng kiểm thử:** mô phỏng A trả đúng hai fixture release và hai link. Cấu trúc Forge `rovo:agent` + `action` khớp hướng dẫn Atlassian; cross-product app cần khai báo Jira/Confluence tương thích.

**Lesson:** đây là đường ngắn nhất để có Rovo agent thật, nguồn trực tiếp và kiểm tra quyền người dùng. Cần xác nhận site có Rovo bật và credits trước khi demo.

### B. Custom UI + Forge Function + mô hình ngoài

**Cue:** cùng câu hỏi và corpus; Custom UI gọi Forge Function, Function gửi trích đoạn cho mô hình ngoài, rồi UI hiện câu trả lời và link.

**Bằng chứng kiểm thử:** mô phỏng B cũng trả 2/2 nguồn và 2/2 link. Giao diện tự chủ hơn nhưng chưa kiểm tra mô hình ngoài. Khi dùng thật phải quản lý API key, quyền chuyển dữ liệu và chi phí.

**Lesson:** không ưu tiên vì thêm nhà cung cấp, secret và billing dù bản mock chạy được.

### C. Rovo/Teamwork Graph với nội dung lập chỉ mục

**Cue:** cùng câu hỏi; nguồn được đưa vào index trước, sau đó search/retrieval trả về đoạn liên quan cho agent.

**Bằng chứng kiểm thử:** mô phỏng C dùng một in-memory index giả và trả 2/2 nguồn cùng link. Atlassian có Teamwork Graph API, nhưng truy vấn mới cần curated query hoặc persisted Cypher query; Graph API ở Preview và cần scopes theo object. Mô phỏng này không chứng minh Rovo search hay Teamwork Graph index tự động.

**Lesson:** hợp giai đoạn mở rộng khi có corpus lớn và yêu cầu quan hệ ngữ nghĩa. Với prototype ngắn hạn, phải đăng ký query và xác minh quyền/freshness trước.

## So sánh cùng thang

`Dễ học Forge`: 5 = ít khái niệm mới. Điểm Codegeist bên dưới ước lượng theo rubric năm tiêu chí 20% mỗi tiêu chí, không phải điểm giám khảo. Thời gian giả định một người mới làm và một vòng demo; rủi ro là đánh giá tương đối từ số thành phần/tài khoản/quyền cần thiết.

| Phương án | Dễ học Forge | Thời gian dựng demo | Rủi ro | Implementation | Design | Impact | Innovation | Presentation | Tổng ước lượng |
|---|---:|---:|---|---:|---:|---:|---:|---:|---:|
| A. Rovo agent + action trực tiếp | 3/5 | 2–4 ngày | Trung bình | 4 | 4 | 4 | 4 | 4 | 4.0/5 |
| B. UI + Forge + mô hình ngoài | 2/5 | 3–5 ngày | Cao | 3 | 5 | 4 | 3 | 4 | 3.8/5 |
| C. Teamwork Graph/index | 1/5 | 5–8 ngày | Cao | 3 | 3 | 4 | 5 | 3 | 3.6/5 |

Các số thời gian và điểm là ước lượng trước khi có site thử. Kết quả thực thi chung là PASS cho ba luồng mô phỏng; phần này không giả lập chất lượng trả lời của model.

## Quyết định và bài học Harness²

Giữ **A**. Nó đạt cùng kiểm tra evidence như hai mô phỏng còn lại, đồng thời có lợi thế rõ nhất cho giải Best Agents – Rovo/Assignable agents và tránh dịch vụ AI ngoài. Chọn một action đọc tối đa bốn kết quả Jira và bốn kết quả Confluence, trả nội dung ngắn và URL; không lập vector store.

**Cue:** mỗi câu hỏi sản phẩm phải gọi action trước khi trả lời team-specific. **Lesson:** tách retrieval ra khỏi prose; `asUser()` giữ quyền người đang hỏi, và nguồn được trả kèm claim. **Evidence:** `npm test` và `npm run demo` đã chạy thành công; 3/3 mô phỏng tìm cùng hai nguồn release và đủ hai URL. Live Forge/Rovo, multi-app install, latency, và quyền admin chưa được thử vì không đăng nhập hoặc deploy.
