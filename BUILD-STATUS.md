# NewHire Navigator — Build/Deploy Status (10/12/2026)

## Đã xong
- Forge CLI: **16.1.0** (cài `npm install -g @forge/cli@latest`, >= 10.8.0 yêu cầu cho template rovo-agent).
- Thư mục làm việc: `~/workspace/devpost/newhire-navigator/` — copy từ prototype Manus
  `~/workspace/manus/outputs/2026-12-10-codegeist-newhire/prototype/`.
- Offline kiểm chứng lại: `npm test` **PASS** (query builders, parsing, citation links, Harness² 3 kiến trúc đều PASS),
  `npm run build` **PASS** (Vite build 1.55s, `src/frontend/build/` đã có).
- Không gọi Forge LLM, không dùng API AI ngoài, không bật tính năng phát sinh phí.

## Quirk môi trường (đã xử lý)
- Forge CLI mặc định ghi config vào `~/.config/@forge/cli-nodejs/` và bị lỗi
  `EPERM: operation not permitted, chown ...config.json.tmp-...` — chown bị chặn trong VM này
  dù chạy với quyền root.
- Workaround đã kiểm chứng: dùng `XDG_CONFIG_HOME=/tmp/forge-config`
  (config ghi được bình thường), rồi `forge settings set usage-analytics false --non-interactive`
  để bỏ qua prompt analytics (không render được ở non-TTY).
- Mọi lệnh forge sau này trong VM này phải chạy với `XDG_CONFIG_HOME=/tmp/forge-config`.
  Lưu ý: /tmp là ephemeral — nếu VM restart thì tạo lại thư mục và set lại analytics.

## ĐÃ DEPLOY + INSTALL LIVE — 10/12/2026 ~11:30 VN
- Token Forge mới (tên "Forge", đủ 16 scope) Lee gửi 11:27 VN → `forge login` OK, `forge developer-spaces list` hiện space "NewHire Navigator".
- **App thật đã tạo:** `forge create --template rovo-agent-rovo` → app ID `ari:cloud:ecosystem::app/df004bcf-f28a-4ffe-83f7-f91196cd0510`, tên newhire-navigator, trong Developer Space 1d6f9172-f290-4677-8817-e8e03a90b7f0.
- Prototype Manus chép vào app mới, app ID thật ghi vào `manifest.yml`. Sửa 1 lỗi lint: tạo `src/index.js` re-export `src/backend/index.js` (handler index.uiResolver / index.getEvidence cần file này).
- `npm test` PASS, `npm run build` PASS, `forge lint` No issues found.
- `forge deploy -e development` → **Deployed, version 2.0.0**, Runs on Atlassian eligible.
- `forge install` → **Jira (required) + Confluence, site breathsbale.atlassian.net, development, Installation ID 13d77a57-8350-4238-b9e1-1d5a36bafc8e, Status Up-to-date.**
- App link: https://breathsbale.atlassian.net/jira/apps/df004bcf-f28a-4ffe-83f7-f91196cd0510/a84aa0bb-f2ba-44ed-a50f-c1520b06d044
- Console: https://developer.atlassian.com/console/myapps/df004bcf-f28a-4ffe-83f7-f91196cd0510/monitoring/installations
- **RETEST v3.4.0/3.5.0 10/12 14:54 VN — link ĐÃ MỞ ĐƯỢC tab mới (router.open chạy):** cả 3 tiêu đề nguồn đều mở tab mới, không còn bấm chết. Nhưng đích đến vẫn lỗi: link Confluence thiếu `/wiki` nên 404 (địa chỉ ra `.../spaces/EH/pages/...` thay vì `.../wiki/spaces/EH/pages/...`); link Jira đúng địa chỉ `/browse/ENG-1`, `/browse/ENG-2` nhưng Jira chặn lại trang onboarding lần đầu ("What kind of work do you do?") vì tài khoản Lee chưa hoàn tất thiết lập Jira lần đầu. Đã sửa link Confluence (base + `/wiki`), test pass, deploy **v3.6.0** dev + production. Đang đẩy code lên GitHub. **Bước chỉ Lee làm được:** mở Jira lần đầu và hoàn tất onboarding (chọn loại công việc) 1 lần — xong là link Jira mở thẳng issue.

## KẸT — cần Lee (chưa làm được)
- **10/12 10:38 VN — Lee gửi token thô, `forge login` OK:** Logged in as Ba Le (breaths.bale@gmail.com), Account ID 712020:11b4f248-85a1-4e21-b828-34b55afd79de. Token này KHÔNG lưu vào file/memory, chỉ dùng 1 lần qua stdin.
- **Token Forge mới ĐÃ TẠO 10/12 11:06 VN:** tên "Forge", hết hạn 10/12/2027, đủ 16 scope Forge, đang hiện trên màn hình Chrome của Lee để Lee copy. Chưa gửi cho Ella — chờ Lee gửi token thô vào chat rồi dùng 1 lần qua stdin để `forge create`.
- **Token Lee gửi 10:38 VN:** login Forge OK (Logged in as Ba Le), nhưng `forge developer-spaces list` và `forge create --developer-space-id 1d6f9172-f290-4677-8817-e8e03a90b7f0` đều lỗi "You need a token with the right authorisation scopes".
- **Developer Space đã tạo 10/12 ~10:57 VN:** "NewHire Navigator", ID 1d6f9172-f290-4677-8817-e8e03a90b7f0, URL https://developer.atlassian.com/console/developer-space/1d6f9172-f290-4677-8817-e8e03a90b7f0, chưa có app nào. Console không có form tạo app Forge trong trình duyệt, chỉ có CLI hoặc Studio.
- **Rovo — cần kiểm chứng lại:** đội trình duyệt báo Studio nói "You don't have Rovo in your organization yet" và tài liệu Rovo nói không bật được Rovo cho org đăng ký bằng gmail.com. Mâu thuẫn với lần kiểm tra 09:50 VN trên site breathsbale.atlassian.net thấy Rovo đã bật (beta ON, 0 credits). Chưa kết luận, cần thử live sau khi có app.
- `forge whoami --non-interactive` trước khi login → **"Not logged in."**
- `forge login` chỉ có 2 cách:
  1. Interactive: mở trình duyệt, đăng nhập Atlassian bằng Google breaths.bale@gmail.com
     (cần Lee xác nhận trên máy của Lee), hoặc
  2. Non-interactive: `forge login --email breaths.bale@gmail.com --read-token --non-interactive`
     — cần **Atlassian API token** tạo tại id.atlassian.com (Manage account → Security → API tokens).
     Token này Lee tạo rồi đưa qua Secure Vault, KHÔNG gửi token thô qua chat.
- **10/12 10:16 VN — ĐÃ KIỂM CHỨNG: cách 1 KHÔNG TỒN TẠI trong Forge CLI 16.1.0.**
  `forge login --email breaths.bale@gmail.com` không mở trình duyệt và không in URL xác thực nào.
  Nó chỉ hỏi nhập Forge CLI scoped token rồi lỗi `Prompts can not be meaningfully rendered
  in non-TTY environments`. `forge login --help` chỉ có `--email`, `--read-token`, `--non-interactive`
  — không có luồng OAuth/browser. URL duy nhất CLI in ra là trang tạo token:
  https://go.atlassian.com/forge-cli-api-token
  Session Chrome đã đăng nhập sẵn của Lee (developer.atlassian.com/console/myapps) KHÔNG giúp
  được CLI, vì CLI không đọc cookie trình duyệt. Cách duy nhất còn lại: Lee tạo Forge scoped
  token rồi đưa qua Secure Vault (token đã lưu trước đó gửi dạng Authorization thô nên gọi
  REST API bị 401, nhưng Forge login dùng token qua stdin nên cần thử lại với token đúng scope
  Forge — hoặc Lee chạy `forge login` trên máy của Lee rồi báo lại).
- Vì chưa login nên **chưa tạo được app**: `forge create --template rovo-agent-rovo`,
  `forge lint`, `forge deploy`, `forge install` đều cần login trước.
- App ID trong `manifest.yml` vẫn là placeholder:
  `ari:cloud:ecosystem::app/REPLACE-WITH-FORGE-REGISTERED-APP-ID`
- Installation link: chưa có.
- Site đích: https://breathsbale.atlassian.net (Jira + Confluence + Rovo đã bật).

## Bước tiếp theo (khi Lee xong login)
1. `export XDG_CONFIG_HOME=/tmp/forge-config`
2. `forge login` (Lee xác nhận trên trình duyệt) hoặc login bằng API token qua Secure Vault.
3. Trong `~/workspace/devpost/newhire-navigator/`: thay app ID thật vào `manifest.yml`
   (hoặc dùng `forge create --template rovo-agent-rovo` rồi chép manifest/src/tests vào app mới).
4. `forge lint` → `forge deploy -e development` → `forge install -e development`
   (chọn site breathsbale.atlassian.net, Jira bắt buộc + Confluence tùy chọn).
5. Kiểm tra Rovo agent hiện trong Browse Agents, thử câu hỏi mẫu.
6. Sau đó: deploy production, bật Sharing, lấy installation link, quay video demo, nộp Devpost
   trước 23/12/2026 03:00 VN.
