# Minimalism Đỏ Đậm — local clone

Run from this directory:

```sh
./start.sh
```

Open http://localhost:4173/ . The entry screen and opened invitation retain the original compiled CSS, SVG, animations and responsive behavior. Images and music used by this invitation have local copies. The original compiled application is preserved; this is a mirrored demo, not an editable React source project.

The calendar and directions links require Internet. The map uses a public embed because the original API key is domain restricted. Original backend requests and trackers are blocked by CSP. Demo bank details and wedding content are unchanged. AI, production RSVP collection and server-side guestbook persistence require a separate backend.

`dist/local-runtime.js` adapts maps for localhost. `dist/index.html` is the cover; `dist/opened.html` is the opened invitation.

Downloaded assets include unused files from other templates; these are retained as a download cache. No source-site credentials or backend access are included.

## Background music

Background music is `dist/music/mashup-le-duong-mot-doi.mp3` (Mashup Lễ Đường x Một Đời – Mobuds ft Wenne; the earlier `mot-doi.mp3` is kept but no longer referenced), and referenced by an HTML `<audio autoplay loop>` element. `dist/music-player.js` provides a compact music toggle; the ring rotates while playing. Audible autoplay is attempted on page load, with a user-gesture fallback when blocked by the browser. No YouTube player is used.

Fireworks run on January 22–23, 2027 (Asia/Ho_Chi_Minh). For review they also run every day in `testRange` (currently 2026-12-04 → 2027-01-21) in `dist/celebration.js`; set `testRange` to `null` before going live.

`.gitignore` excludes unused downloaded photos, other template illustrations, old music and QA screenshots. Keep the new MP3, selected invitation images and runtime files when pushing. Asset paths in `dist/` begin with `/`; see Deploy below for sub-path hosting.

## Deploy (GitHub Pages)

Pushing to `main` runs `.github/workflows/pages.yml`: tests, then `scripts/build-pages.py` packages the Git-tracked files in `dist/` and prefixes root asset paths with the Pages base path (`/my-wedding/`). It also writes `404.html` as a fallback for unknown paths. An inline script at the top of each page sets the template's internal route (`/vi/mau-thiep/minimalism-do-dam/demo`) for the Next.js router during start-up, then restores the short URL the guest opened (including query strings) and keeps later router URL writes short. Repository Settings → Pages → Source must be **GitHub Actions**.

Local check of the packaged site: `python3 scripts/build-pages.py --base /my-wedding --output /tmp/site`.

## Mobile

`dist/mobile.css` adjusts phone typography, 44px touch targets, input font size, safe-area spacing and scrollable gift dialogs with larger QR codes. Floating controls and fireworks are hidden while a modal is open. Fireworks use fewer particles below 600px. Verified browser viewports: 360×800, 390×844, 430×932 and 844×390; physical iOS/Android devices still need a final smoke check for platform-specific audio and downloads.

Welcome now opens through the original client-side envelope state, with a 1.2s CSS hinge animation and a short fade for reduced-motion preferences. Opening does not navigate or recreate the MP3 player. `opened.html?open=1` remains available as a direct link.

## Link preview (Facebook / Messenger / Zalo)

Preview tags live in the three HTML files (`og:*`, `twitter:*`); `__SITE_URL__` is filled with the Pages URL at build time. Apps cache previews per URL, and Facebook follows `og:url`. `og:url` is therefore `__SITE_URL__/?v=4`: share `https://sonlhepuit.github.io/my-wedding/?v=4`. If a preview change does not show up, bump `v` in `og:url` (both the `<meta>` tag and the `\"og:url\"` entry in the page data) and share the new link, or use Facebook's Sharing Debugger (Scrape Again).


## Link mời có tên khách

Thêm `?to=` vào địa chỉ thiệp, ví dụ `/?to=B%C3%A1c%20Minh%20c%C3%B9ng%20gia%20%C4%91%C3%ACnh`. Khi không có tên, màn welcome hiện “Quý khách”. Câu mời: “tới dự tiệc mừng lễ thành hôn”. Tên khách chỉ hiển thị ở màn welcome, được chèn bằng textContent và giới hạn 120 ký tự.

Mở `/guest-links.html` (hoặc `/my-wedding/guest-links.html` trên GitHub Pages) để tạo link hàng loạt: nhập địa chỉ thiệp đã deploy, mỗi dòng một tên, rồi sao chép từng link hoặc tải CSV. Công cụ bỏ dòng trống và tên trùng. Danh sách không lưu vào database hoặc localStorage; cần tải CSV trước khi đóng trang. Tên nằm trong query string, nên người nhận chuyển tiếp link sẽ giữ tên mời. Trang tạo link là trang tĩnh công khai, không có đăng nhập.
