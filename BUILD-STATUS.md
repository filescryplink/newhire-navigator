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

## KẸT — cần Lee (chưa làm được)
- `forge whoami --non-interactive` → **"Not logged in."**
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
