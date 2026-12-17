---
name: create-video
description: >-
  End-to-end production workflow for creating new 2D animated explainer videos
  (720x1280 @ 30fps Canvas2D + 100% Python SoundFont/DSP/Pedalboard audio) for
  the "Ông Bà Mình" (#OngBaMinh) channel inside `projects/{N}`. Use whenever the
  user invokes `/create-video` or asks to create, pitch, script, animate, or
  render a new episode in this workspace.
---

# Quy Trình Sản Xuất Video 2D — Kênh "Ông Bà Mình" (`#OngBaMinh`)

Kiến trúc **Shared Core + Multi-Project (`projects/{N}`)** giúp tái sử dụng 100% engine đồ họa (`src/`) và hệ thống âm thanh 100% Python (`audio/`), tiết kiệm 60–70% token và cấm lặp lại mọi lỗi từng gặp.

## Luật Tiết Kiệm Token & Progressive Disclosure (Bắt Buộc)
1. **KHÔNG mở đọc code trong `projects/1, 2...` cũ** khi làm tập mới; chỉ tra cứu `projects/index.json` và các file ngắn trong `./references/`.
2. **Đọc đúng file ở đúng bước** — không đọc trước toàn bộ `references/` hay mở source lớn trong `src/`/`audio/`.
3. **Media Budget (`AGENTS.md`):** KHÔNG BAO GIỜ đọc trực tiếp ảnh > 500 KB, `.mp4`, `.wav`, `.mp3`. Mọi ảnh QA xuất từ `render_qa.mjs` đã nén `< 500 KB` (nếu chụp lẻ phải nén qua `./compress_media.sh` trước).
4. **macOS Runtime Rules:**
   - Whisper: `scripts/build_timestamps.mjs` tự dò `whisper-cli` và luôn chạy cờ `-ng -mc 0` (tránh crash Metal & vòng lặp hallucination).
   - Audio: luôn dùng `.venv_audio/bin/python -m audio.build_audio --project projects/{N}`.
   - Chrome Playwright (`render_qa.mjs`, `render_full.mjs`): cần quyền truy cập `127.0.0.1` (chạy ngoài sandbox nếu sandbox chặn loopback).

---

## Bước 0 — Khởi Tạo & Chống Trùng Chủ Đề
1. Chỉ đọc `projects/index.json` để kiểm tra các tập đã sản xuất.
2. Xác định `N = max(project.id) + 1` (nếu user đã chỉ định chủ đề sau `/create-video [chủ đề]` thì bám sát chủ đề đó; nếu không thì tự đề xuất chủ đề mới không trùng `projects` và danh sách đã dùng trong `projects/index.json`).

---

## Bước 1 — Ý Tưởng, Script & Gói Đăng Bài → HARD GATE 1 (DỪNG CHỜ DUYỆT)
1. Đọc [story_dna.md](./references/story_dna.md) và [brand_caption.md](./references/brand_caption.md).
2. Đề xuất **1 ý tưởng xuất sắc nhất** (kèm 2 ý tưởng dự phòng ngắn 1 dòng).
3. Viết hoàn chỉnh:
   - **Script lời thoại chuẩn** (~62–68 giây, ~230–265 từ, tách đúng 16–22 câu rõ nhịp TTS, không lỗi chính tả) đặt trong code block copy sạch, kèm **1 dòng gợi ý giọng đọc TTS** (vùng miền phù hợp câu chuyện & tốc độ chuẩn `~3.6–4.0 từ/giây`) ngay bên dưới.
   - **Gói đăng bài `#OngBaMinh`** đặt gọn trong **đúng 1 code block `text` duy nhất để copy phát một** (gộp liền mạch 5 ý: câu mở đầu, mô tả 2–3 câu, câu hỏi tương tác, disclaimer + nguồn, `#OngBaMinh` + 4 hashtag — **KHÔNG ghi các nhãn `Tiêu đề:`, `Mô tả:`, `Câu hỏi tương tác:`, `Disclaimer:`, `Hashtag:`**).
4. Tạo thư mục `projects/{N}/` (`input/`, `build/`, `data/`, `scenes/`, `audio/`, `qa/`, `output/`):
   - Lưu `projects/{N}/data/script.md`
   - Lưu `projects/{N}/data/scenes.json` (`[{ "sceneKey": "...", "text": "..." }, ...]`)
   - Thêm entry `{"id": N, "slug": "...", "title": "...", "topic": "...", "status": "draft", "path": "projects/{N}"}` vào `projects/index.json`.
5. **DỪNG LẠI HOÀN TOÀN.** Báo user bỏ file giọng đọc vào `projects/{N}/input/voice.mp3` (hoặc chỉnh sửa script / chọn ý tưởng dự phòng nếu muốn) rồi xác nhận tiếp tục.
   *(Nếu user chọn ý tưởng dự phòng hoặc đổi chủ đề ở Gate 1, **ghi đè trực tiếp vào chính `projects/{N}`** và cập nhật lại entry `id: N` trong `projects/index.json` — tuyệt đối không tăng lên `N+1` gây rác thư mục rỗng.)*

---

## Bước 2 — Đồng Bộ Voice & Code Phần Riêng Tập `{N}`
1. Chạy `node scripts/build_timestamps.mjs --project projects/{N}` để tự động cắt khoảng lặng `> 0.18s`, chạy `whisper-cli -ng -mc 0`, và sinh `projects/{N}/data/timestamps.json`.
2. Đọc đúng 1 lần [core_api_summary.md](./references/core_api_summary.md) và [anti_bugs.md](./references/anti_bugs.md).
   - **Chỉ khi tập mới cần vẽ đạo cụ / sinh vật / nhân vật phụ / HUD hoàn toàn mới** chưa có trong `src/assets/`: mở xem đúng 1 lần [style_bible.jpg](./resources/style_bible.jpg) (`241 KB`) và (nếu có nhân vật phụ hoặc pose mới) [character_sheet.jpg](./resources/character_sheet.jpg) (`183 KB`) để giữ tuyệt đối tỷ lệ nét vẽ, độ bầu bĩnh và màu sắc đồng nhất.
3. Không sửa Shared Core (`src/`, `audio/` trừ khi nâng cấp chung có chủ đích). Chỉ tạo/viết các file riêng của tập `{N}`:
   - `projects/{N}/scenes/camera.js` (dùng `evaluateTrack` từ `../../../src/engine/camera_core.js`)
   - `projects/{N}/scenes/timeline.js` (kế thừa `BaseTimeline` từ `../../../src/engine/timeline_core.js`, định nghĩa `buildTitleBeats`)
   - `projects/{N}/scenes/props_custom.js` *(tùy chọn — chỉ tạo nếu có đạo cụ/HUD riêng)*
   - `projects/{N}/scenes/director.js` (import từ `../../../src/...` và `./camera.js`)
   - `projects/{N}/scenes/qa_points.json` (tối đa 16 mốc chia 2 sheets; **bắt buộc dành 3–4 frame liên tiếp dạng mini-burst cách nhau `0.15s–0.25s`** cho 1 hành động vật lý chính để soi độ giật ease-out, hoặc 1 cú pan camera dài để soi mượt không hard-cut)
   - `projects/{N}/audio/cue_sheet.py` (import `SfxCue, find_word_time` từ `audio.cue_sheet`, khai báo `BGM_CONFIG` với `key`/`mood`/`seed` riêng + đầy đủ SFX 3 cấp + Comedy Tape-Stop/Dropout)

---

## Bước 3 — QA 0-Token + Contact Sheet Nén Nhẹ → HARD GATE 2 (DỪNG DUYỆT)
1. **Chạy QA 0-token trước:**
   `.venv_audio/bin/python scripts/qa_lint.py --project projects/{N}`
   Sửa sạch 100% lỗi/cảnh báo script báo (timestamps, subtitle, hard-cut camera, thiếu SFX, broken imports).
2. **Sinh & đo đạc Audio 100% Python:**
   `.venv_audio/bin/python -m audio.build_audio --project projects/{N}`
   Kiểm tra báo cáo terminal: `Voice ~ -14.0 LUFS`, `BGM Under Voice -15..-17 dB`, `Master Peak <= -1.5 dBFS`, có đủ mốc `Tape-Stop / Dropout`.
3. **Xuất tối đa 2 Contact Sheet đã nén `< 500 KB`:**
   `node scripts/render_qa.mjs --project projects/{N}`
4. Mở đọc `projects/{N}/qa/qa_sheet_01.jpg` & `qa_sheet_02.jpg`, đối chiếu nhanh từng ô với [anti_bugs.md](./references/anti_bugs.md). Nếu có lỗi hình/Z-order/title, sửa kiểu phẫu thuật đúng hàm lỗi rồi chạy lại `render_qa.mjs`.
5. **DỪNG LẠI** gửi link clickable tới Contact Sheets và `projects/{N}/output/audio_preview.wav` cho người dùng duyệt trước khi render full.

---

## Bước 4 — Render Final Master
1. Khi người dùng duyệt:
   `node scripts/render_full.mjs --project projects/{N}`
   (Pipe 30fps PNG thẳng vào FFmpeg ghép cùng `projects/{N}/output/final_audio.wav` → `projects/{N}/output/final_video.mp4`).
   *(Mẹo: nếu sau đó chỉ chỉnh âm thanh, chạy `.venv_audio/bin/python -m audio.build_audio --project projects/{N} --mux` mất `< 1s`, không cần render lại hình.)*
2. Kiểm tra file thành phẩm bằng `ffprobe` (độ phân giải `720x1280`, `30fps`, `48kHz stereo`).
3. Cập nhật `"status": "done"` trong `projects/index.json` và báo cáo gọn kèm link file.
