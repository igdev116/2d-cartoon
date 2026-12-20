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

Kiến trúc **Shared Core + Flat Multi-Project (`projects/{N}-{slug-khong-dau}`)** tái sử dụng 100% engine đồ họa (`src/`) và hệ thống âm thanh 100% Python (`audio/`), thao tác file cấp 1 cực nhanh (không cần `input/` hay `output/`).

## Cấu Trúc Thư Mục Phẳng (`projects/{N}-{slug}/`)
```text
projects/{N}-{slug}/
├── final_video.mp4     # Video thành phẩm (ngay cấp 1, KHÔNG sub đáy, giữ Bottom Hook y=1070!)
├── voice.mp3           # File giọng đọc (user thả thẳng ngay cấp 1!)
├── script.md           # CHỈ chứa kịch bản lời thoại thuần (không chứa title/caption)
├── title.txt           # CHỈ chứa gói đăng bài thuần (click vào Cmd+A copy phát một!)
├── audio/              # cue_sheet.py
├── build/              # voice_tight.wav, bgm_raw.wav, audio_preview.wav, final_audio.wav
├── data/               # scenes.json, timestamps.json, beat_sheet.md
├── qa/                 # qa_sheet_01.jpg, qa_sheet_02.jpg, motion_preview.mp4 (~1 MB @ 8fps)
└── scenes/             # camera.js, timeline.js, director.js, props_custom.js, cutaway_stages.js (tùy chọn), qa_points.json
```

## Luật Tiết Kiệm Token & Runtime (Bắt Buộc)
1. **KHÔNG mở đọc code tập cũ** khi làm tập mới; chỉ tra cứu `projects/index.json` và các file ngắn trong `./references/`.
2. **Đọc đúng file ở đúng bước** — không đọc trước toàn bộ `references/` hay mở source lớn trong `src/`/`audio/`.
3. **Media Budget (`AGENTS.md`):** KHÔNG BAO GIỜ đọc trực tiếp ảnh > 500 KB, `.mp4` gốc, `.wav`, `.mp3`. Chỉ đọc ảnh QA từ `render_qa.mjs` (`< 500 KB`) và bản nháp siêu nhẹ `qa/motion_preview.mp4` từ `render_preview.mjs` (`< 1.8 MB`, `360x640 @ 8fps`).
4. **KHÔNG Subtitle Đáy — Giữ Bottom Kinetic Hook (`y = 1070`):** Toàn kênh tắt `drawSubtitle`; chỉ giữ Bottom Kinetic Hook gọn nhẹ ở vùng đất đáy sâu (`y = 1070` mặc định, `37–50px`, bóng mờ nhẹ không đè hình) và **bắt buộc đồng bộ `start` theo `getWordTime(seg, keyword)`** (CẤM bật sớm trước lời thoại!).
5. **macOS Runtime:** Whisper chạy `-ng -mc 0`; Audio chạy `.venv_audio/bin/python -m audio.build_audio --project projects/{N}-{slug}`.

---

## Bước 0 — Khởi Tạo & Chống Trùng Chủ Đề
1. Chỉ đọc `projects/index.json` để tránh trùng chủ đề.
2. Xác định `N = max(project.id) + 1` và tạo slug tiếng Việt không dấu ngắn gọn (VD: `19-ruou-de-hem-nuoi-heo`).

---

## Bước 1 — Ý Tưởng, Script & Title Đăng Bài → HARD GATE 1 (DỪNG CHỜ DUYỆT)
1. Đọc [story_dna.md](./references/story_dna.md) và [brand_caption.md](./references/brand_caption.md).
2. Đề xuất **1 ý tưởng xuất sắc nhất** (kèm 2 ý tưởng dự phòng 1 dòng).
3. Viết hoàn chỉnh:
   - **Script lời thoại chuẩn** (**ưu tiên vùng ngọt `190–225 từ` / `~52–58 giây`, trần tối đa `245 từ` / `<= 65 giây`** khi mạch truyện cần đất thở; `15–19` câu kể chuyện tự nhiên, dồn sâu `1–2` cú twist/gag đinh, kiểm kỹ dấu phẩy tránh TTS đọc vấp) kèm **1 dòng gợi ý giọng đọc TTS** (`3.8–4.1 từ/giây`).
   - **Gói đăng bài `#OngBaMinh`** trong **đúng 1 code block `text` duy nhất** (KHÔNG ghi nhãn mục).
4. Tạo `projects/{N}-{slug}/` (`audio/`, `build/`, `data/`, `qa/`, `scenes/`) chứa `script.md`, `title.txt`, `data/scenes.json` và thêm entry `status: "draft"` vào `projects/index.json`.
5. **DỪNG LẠI HOÀN TOÀN.** Báo user thả `voice.mp3` vào `projects/{N}-{slug}/voice.mp3` rồi xác nhận tiếp tục.

---

## Bước 2 — Đồng Bộ Voice & Code Phần Riêng Tập `{N}`
1. Chạy `node scripts/build_timestamps.mjs --project projects/{N}-{slug}` (giữ 100% khoảng nghỉ gốc).
2. Đọc đúng 1 lần [core_api_summary.md](./references/core_api_summary.md) và [anti_bugs.md](./references/anti_bugs.md).
   - Chỉ đọc thêm [pack_mangrove.md](./references/pack_mangrove.md) khi tập có bối cảnh ao / sông / cống / rừng đước.
   - Chỉ khi cần vẽ đạo cụ/nhân vật phụ mới: xem đúng 1 lần [style_bible.jpg](./resources/style_bible.jpg) *(chỉ tham khảo nét vẽ, bảng màu & độ bầu bĩnh — bỏ qua bố cục chữ cũ trong ảnh)* và [character_sheet.jpg](./resources/character_sheet.jpg).
3. **Lập `Action Beat Sheet` (BẮT BUỘC TRƯỚC KHI CODE) tại `projects/{N}-{slug}/data/beat_sheet.md`:**
   - **Phần đầu (`Multi-Stage Map + Mandatory Script Cast Manifest + Scientific Simulation & Visual Gag Plan`):**
     - *(a) Multi-Stage Architecture:* Main Outdoor 3-Zone Stage (không bám 1 tâm > 55%) **+ ưu tiên `2–3` Dedicated Cutaway Stages đắt giá nhất/tập** (*Indoor Kitchen / Counter Table*, *Macro Mechanism Cutaway* `1.5x–1.9x`, *Dedicated Sepia Flashback* dùng `applySepiaFlashback`, *Neighbor Fence / Barrier Gate* — tránh đẻ bối cảnh chỉ lướt `1–2s`).
     - *(b) Mandatory Script Cast:* Liệt kê **100% nhân vật phụ được thoại gọi tên** (hàng xóm, lính Tây, ông cố, người lạ...) — cấm bỏ sót.
     - *(c) Scientific Simulation, Visual Metaphor Gags & State Continuity:* Chuyển pha vật lý thật, gag sáng tạo theo 4 nguyên lý tổng quát, lửa cháy bên trong cửa lò, bán/dịch tả → chuồng trống thật, `drawCycleDiagram` (`r = 148`, `labelFontSize = 21`) đầu Hồi 5 & kết Seamless Loop khớp `00:00`.
   - **Bảng Action Beats (~18–26 dòng theo động từ):** ghi rõ cặp **`Ông (Action/Expr/lookAt) ↔ Bà (Reaction/Expr/lookAt)`**, Camera `Hold → Snap/Whip (0.48s–0.72s)`, Đạo cụ/World State, Bottom Hook (`getWordTime`, `y = 1070`) & Hero SFX.
4. Viết các file riêng trong `projects/{N}-{slug}/` (`scenes/camera.js`, `scenes/timeline.js`, `scenes/props_custom.js`, `scenes/cutaway_stages.js` *(tùy chọn)*, `scenes/director.js`, `scenes/qa_points.json`, `audio/cue_sheet.py`).

---

## Bước 3 — QA 0-Token + Tự Xem Motion Preview & Phản Biện Khó Tính → HARD GATE 2 (DỪNG DUYỆT)
1. **Chạy QA 0-token:** `.venv_audio/bin/python scripts/qa_lint.py --project projects/{N}-{slug}` — sửa sạch 100% `[ERROR]`.
2. **Sinh & đo đạc Audio Python:** `.venv_audio/bin/python -m audio.build_audio --project projects/{N}-{slug}` (`Voice ~ -14.0 LUFS`, `BGM -15..-17 dB`, `Peak <= -1.5 dBFS`).
3. **Xuất Contact Sheets + Motion Preview siêu nhẹ (`< 1.8 MB`):**
   - `node scripts/render_qa.mjs --project projects/{N}-{slug}` (2 tờ `< 500 KB`, có `>= 2` cụm Motion Mini-Burst).
   - `node scripts/render_preview.mjs --project projects/{N}-{slug}` (xuất `qa/motion_preview.mp4` `360x640 @ 8fps` có burn-in timestamp để **tự xem nguyên video chuyển động**!).
4. **Vòng Tự Phản Biện Khó Tính (Adversarial Critic Pass — BẮT BUỘC TRƯỚC GATE 2):**
   - Đọc `qa/motion_preview.mp4` (xem chuyển động toàn tập) VÀ `qa_sheet_01.jpg` / `qa_sheet_02.jpg`, đóng vai người xem ngoài khó tính để **soi và sửa dứt điểm ngay từ bản V1** theo 6 tiêu chí bắt buộc *(nếu còn bất kỳ lỗi nào → sửa code, re-render preview/QA và kiểm tra lại trước khi gửi user)*:
     1. *Chuyển động thật & Chống đóng băng (`motion_preview.mp4`):* Có đoạn nào nhân vật đứng tượng `> 1.5s`, đồ vật tự bay không ai cầm, tay duỗi cao su, hoặc thành quả hiện sẵn trước khi hoàn tất thao tác (chưa chuyển pha)?
     2. *Khớp Động Từ Thoại & Tỷ Lệ Đời Thực:* Thoại nói *"ngồi"* có ngồi trên ghế/xổm thật? *"kéo bạt"* có tấm bạt lớn căng phủ thật? Cảnh bếp/bàn screen-space Bà/Ông có tỷ lệ chuẩn (`scale ~ 2.1–2.4`) đứng SAU mặt bàn thay vì bé như búp bê?
     3. *Kiến Trúc Chạm Đất, Thực Vật Vùng Miền & Thời Tiết:* Mọi nhà/chòi/hải đăng/hộp lọc đều có chân/móng/bãi đá chạm `GROUND_Y` (không bay)? Cây cối đúng vùng miền (không cây thông Noel ở biển/đồng bằng)? Mặt trời không viền đen, mây bão là **1 khối liền opaque** (không chồng vòng tròn `rgba`)?
     4. *Multi-Stage, Bottom Hook & Chống Đè Hình:* Đã có Main Outdoor + `2–3` Cutaways, không subtitle đáy, Bottom Hook `<= 28` ký tự ở `y = 1070` khớp `getWordTime`? Không chữ tràn khung badge, không tay/thuyền/khói dính tangent?
     5. *Mandatory Script Cast & State Continuity:* Đủ 100% nhân vật phụ lời thoại nhắc tới, không bị cắt mép? Chuồng/ô phơi thật sự trống/tan sạch sau twist? Ban ngày tắt sạch `Zzz` đêm?
     6. *Tương Tác Đôi, Hồi 5 & Seamless Loop:* 100% khung 2 người có cặp Action–Reaction + `lookAt` + `>= 4` cú Close-up (`>= 1.42x`); `drawCycleDiagram` (`r = 148`) rõ ở Hồi 5; kết ấm áp khớp mượt `00:00`?
5. **DỪNG LẠI** gửi link clickable tới Contact Sheets (`qa_sheet_01.jpg`, `qa_sheet_02.jpg`), `qa/motion_preview.mp4` và `build/audio_preview.wav` cho người dùng duyệt trước khi render full.

---

## Bước 4 — Render Final Master
1. Khi người dùng duyệt: `node scripts/render_full.mjs --project projects/{N}-{slug}` (xuất thẳng `projects/{N}-{slug}/final_video.mp4` cấp 1).
2. Kiểm tra `ffprobe` (`720x1280`, `30fps`, `48kHz stereo`).
3. Cập nhật `"status": "done"` trong `projects/index.json` và báo cáo gọn kèm link tới `final_video.mp4` & `title.txt`.
