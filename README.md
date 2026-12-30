# Thiệp cưới Hồng Sơn & Lan Anh

Online invitation with a guest list, attendance confirmations and wishes. Local look at the pages in `dist/` (without the server parts):

```sh
./start.sh
```

Open http://localhost:4173/ for the cover, or http://localhost:4173/?open=1 for the opened invitation.

| File | What it is |
| --- | --- |
| `dist/index.html` | The page and its cover |
| `dist/invitation-data.js` | Names, dates, schedule, photos |
| `dist/invitation-app.js`, `dist/invitation.css` | The invitation's sections and their styles |
| `dist/local-runtime.js`, `dist/cover-*.{js,css}` | Our cover design |
| `dist/show/` | The photo show at `/show/` (see below) |
| other `dist/*.js`, `dist/*.css` | One feature each: map and film, album, gift box, calendar, music, fireworks, wishes, confirmations |
| `dist/vendor/` | React, Leaflet, three.js |
| `api/`, `backend/` | Guest list, confirmations and wishes on Vercel |

The invitation sets no cookies and has no analytics or third-party scripts. The only outside address it loads from is `tile.openstreetmap.org` (map pictures). This is enforced by the Content-Security-Policy in `dist/index.html` and, for every page, in `vercel.json`; a new outside address must be added to both.

## Background music

Background music is `dist/music/mashup-le-duong-mot-doi.mp3` (Mashup Lễ Đường x Một Đời – Mobuds ft Wenne; the earlier `mot-doi.mp3` is kept but no longer referenced), and referenced by an HTML `<audio autoplay loop>` element. `dist/music-player.js` provides a compact music toggle; the ring rotates while playing. Audible autoplay is attempted on page load, with a user-gesture fallback when blocked by the browser. No YouTube player is used.

Fireworks run on January 22–23, 2027 (Asia/Ho_Chi_Minh). For review they also run every day in `testRange` (currently 2026-12-04 → 2027-01-21) in `dist/celebration.js`; set `testRange` to `null` before going live.

`.gitignore` excludes the original photos, old music and QA screenshots. Asset paths in `dist/` begin with `/`; see Deploy below for sub-path hosting.

## Photo show (`/show/`)

A film of the wedding photos in a 3D flower garden: a wall of roses carries the couple's names; wind lifts the petals away and the couple's photo stands behind them; it breaks into fragments from their joined hands and the camera flies through, down a corridor of rose arches and silk where smaller prints turn on both sides. The other photos come together there out of whirling fragments, turn into one another and fly apart, and at the end all of them circle the last one. No fragment ever cuts or covers a face. The page plays it with the song and repeats until stopped. The button under the album (`dist/show/link.js`) opens it; its way back returns to the guest's own invitation at the album.

Space pauses, the arrow keys or a presentation remote change picture, F is full screen, M is the sound. `/show/?auto` starts by itself, for playback software; without permission to play sound it starts muted.

| File | What it is |
| --- | --- |
| `phim-ngang.mp4`, `bia-ngang.jpg` | The film and its cover for landscape screens, 1080p |
| `phim-doc.mp4`, `bia-doc.jpg` | The same film framed again for phones held upright |
| `show.js`, `show.css` | Player: picks the framing, buttons, keys, touch |

The films are generated from the original photos by the git-ignored `private/man-led/` (see its `README.md`), which also writes the 4K file for the LED wall. That file plays from a computer at the venue and is not published. When a film changes, raise its `?v=` number in `index.html`.

## Deploy (GitHub Pages)

Pushing to `main` runs `.github/workflows/pages.yml`: tests, then `scripts/build-pages.py` packages the Git-tracked files in `dist/` and prefixes root asset paths with the Pages base path (`/my-wedding/`). It also writes `404.html` as a fallback for unknown paths. Repository Settings → Pages → Source must be **GitHub Actions**.

Local check of the packaged site: `python3 scripts/build-pages.py --base /my-wedding --output /tmp/site`.

## Mobile

`dist/mobile.css` adjusts phone typography, 44px touch targets, input font size, safe-area spacing and scrollable gift dialogs with larger QR codes. Floating controls and fireworks are hidden while a modal is open. Fireworks use fewer particles below 600px. Verified browser viewports: 360×800, 390×844, 430×932 and 844×390; physical iOS/Android devices still need a final smoke check for platform-specific audio and downloads.

The cover opens with a 1.2s CSS hinge animation and a short fade for reduced-motion preferences. Opening does not navigate or recreate the MP3 player. `/?open=1` opens the invitation directly.

## Link preview (Facebook / Messenger / Zalo)

`scripts/build-pages.py` emits exactly one server-rendered Open Graph / Twitter block at the start of `<head>`, before scripts. `og:url` and canonical use the same clean absolute URL; guest pages keep their individual names and URLs.

The build copies the existing 1200×630 JPEG to `og-invitation-v5.jpg` and uses this stable absolute URL, including image type, dimensions and alt text. No Facebook App ID is needed solely for previews. Meta may cache failed scrapes; use Facebook Sharing Debugger → Scrape Again when diagnosing Messenger. A successful HTTP crawler simulation does not prove Messenger has refreshed its cache.

## Danh sách khách và link cố định

`dist/guests.json` là dữ liệu công khai của lời mời. Cấu trúc:

```json
{"version":1,"invitationUrl":"https://sonlhepuit.github.io/my-wedding/","guests":[{"id":"63e8b9f1-ff6c-4a01-9d93-94da537a7b02","name":"Bác Minh cùng gia đình","sent":false}]}
```

Link mới: `/invite/<id>/`. Bước build sinh HTML riêng cho từng ID với title, Open Graph và canonical riêng, giúp preview chia sẻ có tên người nhận. Link chỉ có query `?guest=<id>` vẫn tra tên khi mở thiệp nhưng không có preview riêng trên Pages. Thiệp đọc tên từ JSON đã deploy. Giữ nguyên ID khi sửa tên hoặc cập nhật file; xóa ID sẽ khiến link hiện “Quý khách”. Link cũ `?to=<tên>` vẫn hoạt động. UUID không phải cơ chế xác thực; không lưu thông tin nhạy cảm trong JSON công khai.

`guest-links.html` quản lý bằng bảng 25/50/100 hàng, tìm kiếm không dấu, lọc trạng thái đã gửi, sửa tên, xóa/hoàn tác, xuất CSV và nhập/xuất JSON. Thay đổi tự lưu bản nháp trong localStorage trên trình duyệt hiện tại. Đây không phải lưu trên server hay đồng bộ giữa các máy.

Thêm khách → tải JSON → thay `dist/guests.json` → commit/push và chờ Pages deploy → kiểm tra link rồi gửi. Trạng thái từng dòng cho biết ID/tên đã có trong JSON trên web hay chưa. Nhập JSON gộp theo ID; sửa tên giữ nguyên link. Không tạo lại UUID của khách đã gửi thiệp.

Khi chưa có bản nháp, công cụ khởi tạo từ JSON đã deploy. Khi đã có bản nháp, công cụ giữ bản nháp; nhập JSON để cập nhật/gộp khách từ file. Trang và JSON đều công khai. Để ghi trực tiếp từ web và dùng chung nhiều máy, cần backend/API có xác thực; MongoDB có thể thay nguồn dữ liệu sau này nhưng không đặt URI/mật khẩu MongoDB trong frontend.

## Guest list (MongoDB + Vercel)

The guest list is stored in MongoDB and managed at https://lehongson-wedding.vercel.app/guest-links.html (Vercel app in `api/`, `backend/`, `scripts/build-vercel.py`; settings in `.env.example`). It is not kept in this public repository: `dist/guests.json` was removed, and a local backup lives in the git-ignored `private/` folder. GitHub Pages publishes no guest names: its `404.html` redirects old `/invite/<uuid>/` links to the same path on Vercel, and `guest-links.html` redirects to the Vercel manager (`CLOUD_URL` in `scripts/build-pages.py`).

## Xác nhận tham dự

Form "Xác nhận tham dự" gửi tới `POST /api/rsvp`, lưu trong collection `rsvps`: đến hay không, số người, và bên dự tiệc (khách có link mời lấy theo danh sách khách). Mỗi link mời, hoặc mỗi trình duyệt nếu vào từ trang chủ, chỉ có một câu trả lời; gửi lại là ghi đè. Tab "Tham dự" của `guest-links.html` cộng tổng số người theo từng bên và liệt kê khách chưa trả lời. Nếu không lưu được, thiệp cho khách gửi cùng nội dung qua SMS/Zalo.

## Lời chúc

Mục "Gửi lời chúc" ở cuối thiệp (`dist/wedding-wishes.js`) gửi tới `POST /api/wish`, lưu trong collection `wishes`. Khách mở từ `/invite/<id>/` không phải nhập tên: server lấy tên theo ID. Khách vào từ trang chủ có thể nhập tên hoặc để trống (ẩn danh). Lời chúc không hiển thị công khai; xem, tìm, tải CSV và xóa trong tab "Lời chúc" của `guest-links.html`. Bản GitHub Pages ẩn mục này vì không có server.
