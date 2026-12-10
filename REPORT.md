# NewHire Navigator — nghiên cứu và prototype Forge/Rovo

**Tác giả:** Manus AI  
**Kiểm tra nguồn:** 10/12/2026

## Codegeist 2026: hạn nộp và tiêu chí

Thông tin bạn đưa phù hợp với trang Devpost: giải thưởng tiền mặt tổng cộng 120.000 USD; sáu dự án nhận 1.500 USD mỗi dự án ở hạng mục **Best Agents – Rovo/Assignable agents**. App có thể đủ điều kiện với module Forge `rovo:agent`. Hạn chính thức là 22/12/2026 lúc 12:00 trưa Pacific, tức 23/12/2026 lúc 03:00 tại Việt Nam. Thể lệ ghi rõ không cần mua hoặc trả phí để dự thi và cho phép đăng ký Atlassian Cloud Developer License miễn phí. [1]

Năm tiêu chí vòng chấm thứ hai có trọng số bằng nhau, 20% mỗi tiêu chí: technological implementation, design, potential impact, innovation/idea và presentation. Vòng đầu còn có bước đạt/không đạt về độ khả thi, phù hợp chủ đề và việc áp dụng API/SDK yêu cầu. Video demo phải dưới 5 phút, công khai trên YouTube; bài nộp phải có installation link và hướng dẫn để ban giám khảo chạy app. [1]

## Forge và manifest cần dùng

Forge CLI mới nhất nên được cài từ `npm install -g @forge/cli@latest`. Tài liệu tutorial Rovo hiện yêu cầu CLI từ 10.3.0; template Agent/Actions có từ 10.8.0. Có thể tạo scaffold bằng `forge create --template rovo-agent-rovo`. Mỗi app có ID do CLI cấp. Manifest phải khai báo `app`, `modules` và `permissions`; Function nối handler Node.js với các module gọi nó. Tài liệu runtime tháng 12/2026 hỗ trợ Node.js 22, 24 và 26, đồng thời khuyến nghị `nodejs26.x`. [2] [3] [16]

Jira global page có thể khai báo trang con bằng `pages`; prototype dùng mục này để mở màn hình chat từ Apps. [18]

Trong `manifest.yml`, `rovo:agent` định nghĩa agent với tên, prompt, conversation starters và danh sách action. Module thực thi công cụ có tên `action:` trong manifest, không phải `rovo:action:`; action trỏ đến Forge Function, có `actionVerb`, description và các input đã khai báo. Handler nhận payload và context; input chat nằm trong payload. Function có thể trả string hoặc JSON để agent diễn giải. Action có giới hạn payload 5 MB. [4] [5]

Do sản phẩm cần đọc hai sản phẩm Atlassian, manifest cần khai báo multi-app compatibility. Forge yêu cầu chọn một sản phẩm bắt buộc và sản phẩm kia tùy chọn, hiện giới hạn trên cùng một site. Prototype đặt Jira là bắt buộc và Confluence là tùy chọn. App-based Rovo agent không tự động xem dữ liệu ở sản phẩm khác nếu app chưa khai báo tương thích. Khi bật sharing để giám khảo cài, chọn cả Jira và Confluence và ghi rõ hướng dẫn cài/kết nối cả hai. [4] [6]

## REST, scopes và Rovo search

Forge Function dùng `@forge/api` để gọi Jira/Confluence. Prototype dùng `api.asUser()` để mỗi nhân viên chỉ nhận dữ liệu mà tài khoản của họ vốn được phép xem. Jira search dùng enhanced endpoint `/rest/api/3/search/jql` với JQL và chọn các trường `summary`, `description`, `updated`. Scope classic `read:jira-work` là lựa chọn đơn giản nhưng rộng hơn granular scopes. Quyền Browse Projects và issue security vẫn giới hạn kết quả. [8] [9]

Confluence CQL search lấy trang phù hợp, rồi đọc body storage. Mẫu khai báo hai scopes granular: `read:content-details:confluence` cho tìm kiếm và `read:page:confluence` để đọc nội dung trang. Confluence REST không trả Markdown trực tiếp: body thường là storage XHTML hoặc ADF. Mô tả Jira rich text là ADF JSON. Prototype chỉ chuyển văn bản cơ bản, nên bảng, macro và định dạng phức tạp có thể bị lược bỏ. [7] [10] [17]

Rovo agent có thể gọi action Forge để tìm nội dung theo từng câu hỏi. Forge có Teamwork Graph API, nhưng API này ở giai đoạn Preview; ứng dụng mới dùng curated queries hoặc persisted Cypher queries, còn raw Cypher không khả dụng cho app mới. Đây là API đồ thị quan hệ chứ không phải một endpoint RAG/vector-store dùng ngay cho mọi corpus. Với prototype ngắn hạn, REST tìm trực tiếp rồi trả vài đoạn trích kèm URL là đường ít thành phần hơn. [11]

Các giới hạn thực tế gồm 5 MB payload cho action, 25 giây cho user-led function và tối đa 55 giây cho action/Rovo agentConnector. Jira và Confluence còn có rate limit riêng. Prototype giới hạn bốn kết quả mỗi sản phẩm; bản thật cần xử lý 429, `Retry-After`, phân trang và không gửi toàn bộ nội dung trang cho agent. [5] [12]

## Ba kiến trúc và lựa chọn

Đã chạy cả ba mô phỏng riêng trên cùng câu hỏi **“Quy trình release ra sao?”** và cùng fixture gồm một trang Confluence cùng một Jira issue. Cùng tiêu chí kiểm tra là đúng nguồn liên quan, URL nguồn trực tiếp và câu trả lời nhắc đúng quy trình. `npm test` cho kết quả PASS cả ba phương án: mỗi phương án trả 2/2 nguồn và 2/2 URL. Đây là kiểm tra offline luồng truy xuất, không đo chất lượng Rovo/LLM thực hoặc độ trễ production. Thời gian và điểm rubric dưới đây là ước lượng thiết kế, không phải kết quả giám khảo; chi tiết cue/lesson/evidence ở `docs/harness2.md`.

| Kiến trúc | Khó học Forge | Thời gian demo | Rủi ro | Implementation | Design | Impact | Innovation | Presentation | Điểm ước lượng |
|---|---:|---:|---|---:|---:|---:|---:|---:|---:|
| A. Rovo agent + action đọc Jira/Confluence theo câu hỏi | 3/5 | 2–4 ngày | Trung bình | 4 | 4 | 4 | 4 | 4 | 4.0/5 |
| B. Custom UI + Forge Function + mô hình AI ngoài | 2/5 | 3–5 ngày | Cao | 3 | 5 | 4 | 3 | 4 | 3.8/5 |
| C. Rovo/Teamwork Graph với dữ liệu lập chỉ mục | 1/5 | 5–8 ngày | Cao | 3 | 3 | 4 | 5 | 3 | 3.6/5 |

**Giữ kiến trúc A.** Nó dùng đúng Rovo Agent để nhắm giải bonus, có thể truy vấn dữ liệu cập nhật theo quyền người hỏi và không cần dịch vụ AI bên ngoài hay vector database. Custom UI đi kèm chỉ làm trang giới thiệu và demo evidence; Rovo vẫn là giao diện trả lời chính. Bản sau nên thêm lựa chọn team/role và lộ trình 3–5 bước để tạo khác biệt ở design và impact.

## Prototype và cài đặt

Prototype nằm trong ZIP đi kèm báo cáo. Mã nguồn có manifest Forge, Function gọi Jira/Confluence REST, Rovo action/agent, Custom UI React [19], dữ liệu fixture và bộ harness. `npm test` kiểm thử parser, query builder, link nguồn và ba mô phỏng; `npm run build` biên dịch Custom UI. `npm run demo` chạy màn hình chat cục bộ không cần Atlassian login. Tôi đã chạy các kiểm tra này thành công.

Chưa đăng nhập, chưa deploy và chưa chạy `forge lint`, vì Forge CLI yêu cầu xác thực Atlassian ngay cả với lệnh lint trong môi trường này. `manifest.yml` cố ý có app ID placeholder; thay bằng ID do Forge CLI tạo, chạy `forge lint`, rồi mới deploy. Hướng dẫn từng bước và cách lấy installation link nằm trong `README.md` ở gói prototype.

Để đưa installation link cho giám khảo, deploy lên production, mở Developer Console → Distribution, chọn **Sharing** cho người cài ngoài tổ chức và chọn Jira cùng Confluence. Người cài cần là site admin. Không đặt license trong manifest và không gửi app lên Marketplace trước nếu cần dùng installation link; các app có license hoặc đã submit Marketplace không chia sẻ được bằng link này. [13] [14]

## Rủi ro và cách giảm

- **Site không bật Rovo:** Rovo cần được kích hoạt trước khi agent dùng được. Kiểm tra site thử ngay từ đầu và xác nhận agent hiện trong Browse Agents sau khi cài. [3]
- **Không có credit hoặc phát sinh hóa đơn:** Forge có monthly free usage allowance, nhưng phần vượt hạn mức bị tính phí; Forge LLM không có free allowance. Rovo AI credit là một khoản riêng do tổ chức khách hàng chi trả từ pool của họ. Credit Rovo chỉ được bao gồm trong subscription Atlassian đủ điều kiện; pay-as-you-go bật mặc định sau khi triển khai billing. Không gọi Forge LLM/AI ngoài trong prototype, dùng site có credit sẵn, và yêu cầu admin tắt pay-as-you-go/đặt spending cap trước demo nếu cam kết không phát sinh phí. [1] [14] [15]
- **Lộ dữ liệu quá quyền:** dùng `asUser()`, giữ scopes chỉ đọc, không lưu nội dung và chỉ trả trích đoạn ngắn. Scope không thay thế quyền Jira/Confluence của người dùng. [7] [8] [10]
- **Agent trả lời sai hoặc bịa:** prompt bắt buộc gọi action cho câu hỏi về quy trình, chỉ trả lời từ evidence, trích link cạnh từng claim và nói rõ khi không có nguồn. Nội dung sản phẩm vẫn là đầu vào không đáng tin; không cho phép action ghi/sửa.
- **Kết quả search thiếu hoặc bị chặn:** kiểm tra quyền Browse Projects, issue security, quyền space/page, xử lý lỗi 401/403, phân trang và retry có backoff khi gặp 429. [7] [8] [12]
- **Cảnh báo dependency:** `npm audit` hiện báo hai lỗ hổng mức moderate trong `glob`/`minimatch` gián tiếp qua `@forge/manifest`; lần kiểm tra này không báo mức high hoặc critical. Cập nhật cây dependency theo bản vá tương thích trước khi dùng app thật.
- **Giám khảo không cài được:** tạo link production với Sharing, test bằng site sạch và tài khoản site admin; hướng dẫn kết nối cả hai sản phẩm. Không dựa vào Sharing within organization nếu người cài ngoài tổ chức. [6] [13]
- **Không đạt điểm presentation hoặc implementation:** quay video end-to-end dưới 5 phút trên Forge thật; thể hiện câu hỏi, nguồn Jira và Confluence, mở link chứng cứ và lộ trình học. Đừng quay mock offline như thể là ứng dụng live. [1]

## Checklist nộp bài

- [ ] Tạo app mới trên Forge trong thời hạn Hackathon và xác nhận `manifest.yml` hợp lệ.
- [ ] Agent Rovo chạy trên site; action trả kết quả Jira/Confluence theo đúng quyền người dùng.
- [ ] Chọn hạng mục chính phù hợp, ví dụ Apps for Business Teams; đánh dấu bonus **Best Agents – Rovo/Assignable agents**.
- [ ] Deploy production, bật Sharing, tạo và thử installation link trên site sạch; site admin có thể cài cả Jira và Confluence.
- [ ] Đưa link cài đặt cùng hướng dẫn đầy đủ cho giám khảo; cấu hình Rovo và credit không tạo chi phí ngoài ý muốn.
- [ ] Quay video end-to-end dưới 5 phút, upload YouTube ở chế độ công khai và dùng tài liệu/âm thanh có quyền sử dụng.
- [ ] Điền mô tả vấn đề, đối tượng người dùng, giải pháp, cách app đáp ứng yêu cầu công nghệ, category/bonus và mọi trường bắt buộc trên Devpost.
- [ ] Nộp trước **23/12/2026 03:00 giờ Việt Nam**. [1]

## References

[1]: https://codegeist2026.devpost.com/rules "Codegeist 2026 Official Rules"
[2]: https://developer.atlassian.com/platform/forge/getting-started/ "Getting started with Forge"
[3]: https://developer.atlassian.com/platform/forge/build-a-hello-world-rovo-agent/ "Build a Rovo Agent hello world app"
[4]: https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-agent/ "Rovo Agent manifest module"
[5]: https://developer.atlassian.com/platform/forge/manifest-reference/modules/rovo-action/ "Action manifest module"
[6]: https://developer.atlassian.com/platform/forge/app-compatibility/ "Forge app compatibility"
[7]: https://developer.atlassian.com/platform/forge/apis-reference/fetch-api-product.requestconfluence/ "Forge requestConfluence API"
[8]: https://developer.atlassian.com/platform/forge/apis-reference/fetch-api-product.requestjira/ "Forge requestJira API"
[9]: https://developer.atlassian.com/cloud/jira/platform/rest/v3/api-group-issue-search/ "Jira Cloud REST API v3 issue search"
[10]: https://developer.atlassian.com/platform/forge/manifest-reference/scopes-product-confluence/ "Confluence scopes for Forge apps"
[11]: https://developer.atlassian.com/platform/forge/call-the-teamwork-graph-api/ "Call the Teamwork Graph API from Forge"
[12]: https://developer.atlassian.com/platform/forge/limits-invocation/ "Forge invocation limits"
[13]: https://developer.atlassian.com/platform/forge/distribute-your-apps/ "Distribute Forge apps"
[14]: https://developer.atlassian.com/platform/forge/forge-platform-pricing/ "Forge platform pricing"
[15]: https://support.atlassian.com/rovo/docs/rovo-usage-limits/ "How Rovo credits work"
[16]: https://developer.atlassian.com/platform/forge/function-reference/nodejs-runtime/ "Forge Node.js runtime reference"
[17]: https://developer.atlassian.com/cloud/confluence/rest/v1/api-group-content/ "Confluence Cloud REST API content search"
[18]: https://developer.atlassian.com/platform/forge/manifest-reference/modules/jira-global-page/ "Jira global page"
[19]: https://developer.atlassian.com/platform/forge/custom-ui/ "Custom UI"
