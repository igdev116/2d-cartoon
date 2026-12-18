---
name: create-video
description: >-
  End-to-end production workflow for creating new 2D animated explainer videos
  (720x1280 @ 30fps Canvas2D + 100% Python SoundFont/DSP/Pedalboard audio) for
  the "Ông Bà Mình" (#OngBaMinh) channel inside `projects/{N}-{slug}`. Use whenever the
  user invokes `/create-video` or asks to create, pitch, script, animate, or
  render a new episode in this workspace.
---

# Quy Trình Sản Xuất Video 2D — Kênh "Ông Bà Mình" (`#OngBaMinh`)

Kiến trúc **Shared Core + Flat Multi-Project (`projects/{N}-{slug-khong-dau}`)** giúp tái sử dụng 100% engine đồ họa (`src/`) và hệ thống âm thanh 100% Python (`audio/`), thao tác file cấp 1 cực nhanh (không cần `input/` hay `output/`).

## Cấu Trúc Thư Mục Phẳng Chuẩn Cho Mỗi Tập (`projects/{N}-{slug}/`)
```text
projects/{N}-{slug}/
├── final_video.mp4     # Video thành phẩm (ngay cấp 1, KHÔNG sub đáy, giữ Top Hook/Title!)
├── voice.mp3           # File giọng đọc (user thả thẳng ngay cấp 1!)
├── script.md           # CHỈ chứa kịch bản lời thoại thuần (không chứa title/caption)
├── title.txt           # CHỈ chứa gói đăng bài thuần (click vào Cmd+A copy phát một!)
├── audio/              # cue_sheet.py
├── build/              # voice_tight.wav, bgm_raw.wav, audio_preview.wav, final_audio.wav
├── data/               # scenes.json, timestamps.json, beat_sheet.md
├── qa/                 # qa_sheet_01.jpg, qa_sheet_02.jpg
└── scenes/             # camera.js, timeline.js, director.js, props_custom.js, qa_points.json
```

## Luật Tiết Kiệm Token & Progressive Disclosure (Bắt Buộc)
1. **KHÔNG mở đọc code trong các tập cũ** khi làm tập mới; chỉ tra cứu `projects/index.json` và các file ngắn trong `./references/`.
2. **Đọc đúng file ở đúng bước** — không đọc trước toàn bộ `references/` hay mở source lớn trong `src/`/`audio/`.
3. **Media Budget (`AGENTS.md`):** KHÔNG BAO GIỜ đọc trực tiếp ảnh > 500 KB, `.mp4`, `.wav`, `.mp3`. Mọi ảnh QA xuất từ `render_qa.mjs` đã nén `< 500 KB`.
4. **Không gắn Subtitle đáy (No Bottom Subtitles):** Từ nay **KHÔNG render phụ đề đáy (`drawSubtitle` đã tắt mặc định trong `typography.js`)** — chỉ giữ **Top Kinetic Title / Hook** to, nổi khối, bật/tắt gọn bằng `EASE_POP_IN`/`EASE_POP_OUT`.
5. **macOS Runtime Rules:** Whisper chạy `-ng -mc 0`; Audio chạy `.venv_audio/bin/python -m audio.build_audio --project projects/{N}-{slug}`.

---

## Bước 0 — Khởi Tạo & Chống Trùng Chủ Đề
1. Chỉ đọc `projects/index.json` để kiểm tra các tập đã sản xuất.
2. Xác định `N = max(project.id) + 1` và tạo slug tiếng Việt không dấu ngắn gọn (VD: `11-dua-hau-tet-mot-trai`).

---

## Bước 1 — Ý Tưởng, Script & Title Đăng Bài → HARD GATE 1 (DỪNG CHỜ DUYỆT)
1. Đọc [story_dna.md](./references/story_dna.md) và [brand_caption.md](./references/brand_caption.md).
2. Đề xuất **1 ý tưởng xuất sắc nhất** (kèm 2 ý tưởng dự phòng ngắn 1 dòng).
3. Viết hoàn chỉnh:
   - **Script lời thoại chuẩn** (**khóa cứng khung ngọt `210–255 từ`, `~58–70 giây`**, tách `16–20` câu rõ nhịp TTS, không lỗi chính tả) đặt trong code block copy sạch, kèm **1 dòng gợi ý giọng đọc TTS** (`3.6–4.0 từ/giây`) ngay bên dưới.
   - **Gói đăng bài `#OngBaMinh`** đặt gọn trong **đúng 1 code block `text` duy nhất** (KHÔNG ghi nhãn mục `Tiêu đề:`, `Mô tả:`, `Hashtag:`...).
4. Tạo thư mục `projects/{N}-{slug}/` (`audio/`, `build/`, `data/`, `qa/`, `scenes/` — **KHÔNG tạo `input/` hay `output/`**):
   - Lưu **`projects/{N}-{slug}/script.md`** *(CHỈ chứa các dòng thoại thuần — KHÔNG chứa title/gói đăng bài)*
   - Lưu **`projects/{N}-{slug}/title.txt`** *(CHỈ chứa văn bản thuần gói đăng bài `#OngBaMinh` để `Cmd+A` copy ngay)*
   - Lưu `projects/{N}-{slug}/data/scenes.json` (`[{ "sceneKey": "...", "text": "..." }, ...]`)
   - Thêm entry `{"id": N, "slug": "...", "title": "...", "topic": "...", "status": "draft", "path": "projects/{N}-{slug}"}` vào `projects/index.json`.
5. **DỪNG LẠI HOÀN TOÀN.** Báo user bỏ file giọng đọc thẳng vào `projects/{N}-{slug}/voice.mp3` (cùng cấp `script.md` & `title.txt`) rồi xác nhận tiếp tục. *(Nếu đổi ý tưởng ở Gate 1, đổi tên/ghi đè trực tiếp chính `id: N` — không tăng lên `N+1`.)*

---

## Bước 2 — Đồng Bộ Voice & Code Phần Riêng Tập `{N}`
1. Chạy `node scripts/build_timestamps.mjs --project projects/{N}-{slug}` (giữ nguyên 100% khoảng nghỉ tự nhiên của `voice.mp3`, KHÔNG gọt khoảng lặng).
2. Đọc đúng 1 lần [core_api_summary.md](./references/core_api_summary.md) và [anti_bugs.md](./references/anti_bugs.md).
   - Chỉ khi tập mới có đạo cụ/nhân vật phụ mới chưa có trong `src/assets/`: mở xem đúng 1 lần [style_bible.jpg](./resources/style_bible.jpg) (`241 KB`) và [character_sheet.jpg](./resources/character_sheet.jpg) (`183 KB`).
3. **Lập `Action Beat Sheet` kèm `Asset Surface Plan` (BẮT BUỘC TRƯỚC KHI CODE):**
   - Tạo `projects/{N}-{slug}/data/beat_sheet.md` gồm:
     - **Phần đầu (3 dòng `Asset Surface Plan`):** *(a) Công trình chính & hàm texture từ `src/assets/textures.js`*; *(b) Bề ngang gom gọn `1100–1500px`*; *(c) Thang cảm xúc (`slump` → `hold_nose`/`think` → `panic`, mỗi pose cao trào `panic`/`cheer` `<= 2` lần)*.
     - **Bảng Action Beats (~22–32 dòng tách theo động từ):** hành động vật lý đinh kéo dài tối thiểu `0.9s–1.2s`, gồm 6 cột:
       `| Mốc giây | Vế thoại & Động từ | Camera Move (Hold→Snap 0.4s / Zoom) | Quá trình chuyển đổi | Đạo cụ cầm tay & World State | Top Title (<= 3.5s) & Hero SFX |`
   - **Kiểm tra nhanh bảng:**
     - (a) Không có đoạn `> 4.5s` khóa camera; mọi cú pan/zoom tách thành **`Hold → Snap (0.35s–0.65s)`** (cấm trôi `> 1.1s`); tối thiểu **4 pha Close-up thật (`zoom >= 1.45x`)**; `>= 2–3` mốc `Tape-Stop / Dropout`.
     - (b) **State Continuity:** Đánh dấu rõ trạng thái vật thể sau mỗi beat.
     - (c) **Prop-driven Storytelling:** Chỉ dùng `infographics.js` khi có số liệu/đo lường/chứng nhận thật sự; gag hài ưu tiên đạo cụ cầm tay & không đóng mộc lặp chữ Top Title.
     - (d) Không render subtitle đáy; Top Kinetic Title mỗi beat `<= 3.5s` (tuyệt đối `<= 4.2s`).
4. Chỉ viết các file riêng của tập trong `projects/{N}-{slug}/` (`scenes/camera.js` dùng keyframe 5 phần tử `[t, x, y, zoom, easeName]` với `"hold"`/`"snap"`/`"whip"`, `scenes/timeline.js`, `scenes/props_custom.js`, `scenes/director.js`, `scenes/qa_points.json`, `audio/cue_sheet.py`).

---

## Bước 3 — QA 0-Token + Contact Sheet Nén Nhẹ → HARD GATE 2 (DỪNG DUYỆT)
1. **Chạy QA 0-token trước:**
   `.venv_audio/bin/python scripts/qa_lint.py --project projects/{N}-{slug}`
   Sửa sạch 100% `[ERROR]` (khóa camera `> 4.5s`, pan/zoom chậm `> 1.1s`, thiếu 4 Close-up `>= 1.45x`, Title treo `> 4.2s`, broken imports, thiếu SFX).
2. **Sinh & đo đạc Audio 100% Python:**
   `.venv_audio/bin/python -m audio.build_audio --project projects/{N}-{slug}`
   *(Xuất `build/audio_preview.wav` & `build/final_audio.wav`; kiểm tra `Voice ~ -14.0 LUFS`, `BGM -15..-17 dB`, `Peak <= -1.5 dBFS`.)*
3. **Xuất tối đa 2 Contact Sheet đã nén `< 500 KB/sheet`:**
   `node scripts/render_qa.mjs --project projects/{N}-{slug}`
4. Mở đọc `qa_sheet_01.jpg` & `qa_sheet_02.jpg`, **đối chiếu 4 tiêu chí bắt buộc**:
   1. *Tỷ lệ khung & Động từ:* Wide `>= 32%` chiều cao, Close-up `55%–70%`; không sót động từ; không có subtitle đáy; không cắt mép chữ Top Title/nhãn ngang.
   2. *Vật liệu & Chống lặp chữ:* Đầy đủ texture từ `textures.js`; không lặp chữ Title↔Stamp.
   3. *Rigging, Nhịp Snap & State Continuity:* Không tay cao su; mini-burst xác nhận đường cong `Hold → Snap` sắc nét; trạng thái nhất quán.
   4. *Đa dạng cảm xúc:* `panic` / `cheer` không lặp quá 2 lần.
5. **DỪNG LẠI** gửi link clickable tới Contact Sheets và `projects/{N}-{slug}/build/audio_preview.wav` cho người dùng duyệt trước khi render full.

---

## Bước 4 — Render Final Master
1. Khi người dùng duyệt:
   `node scripts/render_full.mjs --project projects/{N}-{slug}`
   *(Xuất thẳng ra **`projects/{N}-{slug}/final_video.mp4`** ngay cấp 1!)*
2. Kiểm tra file thành phẩm bằng `ffprobe` (`720x1280`, `30fps`, `48kHz stereo`).
3. Cập nhật `"status": "done"` trong `projects/index.json` và báo cáo gọn kèm link tới `final_video.mp4` & `title.txt`.
