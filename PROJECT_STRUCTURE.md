# Cấu Trúc Dự Án Sản Xuất Video 2D — Shared Core + Multi-Project + Skill `/create-video`

Kiến trúc **Shared Engine + Multi-Project (`projects/{N}`)** kết hợp bộ Skill Antigravity chuẩn tại `.agents/skills/create-video/`.

---

## 1. Cây Thư Mục Hiện Tại

```text
2d/
├── .agents/skills/create-video/         # [SKILL ANTIGRAVITY — Kích hoạt bằng /create-video]
│   ├── SKILL.md                         # Quy trình 5 bước, 2 Hard Gates & luật tiết kiệm token (80 dòng)
│   ├── references/
│   │   ├── story_dna.md                 # Công thức 5 hồi & dàn nhân vật kênh #OngBaMinh
│   │   ├── brand_caption.md             # Khuôn mẫu gói đăng bài 5 phần & hashtag #OngBaMinh
│   │   ├── anti_bugs.md                 # 7 nhóm luật cứng đúc kết từ toàn bộ feedback thực chiến
│   │   └── core_api_summary.md          # Tra cứu nhanh chữ ký hàm src/ & audio/ (< 55 dòng)
│   └── resources/
│       └── style_bible.jpg              # 1 tấm ảnh chuẩn gu thẩm mỹ & HUD duy nhất (~177 KB)
│
├── src/                                 # [SHARED VIDEO CORE — Dùng chung cho mọi tập]
│   ├── renderer.html                    # Host Canvas 720x1280 + nạp font Baloo2-Bold.ttf
│   ├── main.js                          # Dynamic import từ ../{project}/scenes/(timeline|director).js
│   ├── theme/palette.js                 # Kích thước chuẩn, Safe Zone, bảng màu Ngày/Đêm
│   ├── engine/
│   │   ├── math.js                      # clamp, lerp, easeOutExpo/Quart/Back, dampedSettle, mulberry32
│   │   ├── camera_core.js               # evaluateTrack(tracks, time) & applyCamera()
│   │   ├── timeline_core.js             # BaseTimeline, buildSubtitleChunks(), getWordTime()
│   │   └── typography.js                # Top Kinetic Title & Subtitle viền đen dày
│   └── assets/                          # Thư viện vector dùng chung (world, nature, characters, creatures, overlays)
│
├── audio/                               # [SHARED AUDIO CORE — 100% Python Offline Studio]
│   ├── config.py                        # 48kHz, GeneralUser_GS.sf2, shared build/sfx_cache/, resolve_project_paths()
│   ├── cue_sheet.py                     # Shared helpers: SfxCue, find_word_time()
│   ├── bgm_engine.py                    # MIDI BGM 118 BPM chia đoạn -> FluidSynth -> Tape-Stop & Dropout
│   ├── midi_sfx.py                      # 9 Cartoon Musical SFX qua MIDI + FluidSynth (cache dùng chung)
│   ├── foley_dsp.py                     # 16 Foley vật lý (Minnaert water, Karplus-Strong, muỗi 3D Doppler...)
│   ├── mixer.py                         # 3-Bus Mastering bằng Spotify Pedalboard (hỗ trợ voice_splices theo tập)
│   └── build_audio.py                   # CLI nhận `--project projects/{N}` (+ `--mux` ghép lossless)
│
├── scripts/                             # [SHARED RUNNERS — Đều nhận `--project projects/{N}`]
│   ├── build_timestamps.mjs             # voice.mp3 -> FFmpeg silenceremove -> whisper-cli -ng -mc 0 -> timestamps.json
│   ├── qa_lint.py                       # Kiểm lỗi tự động 0-token (timestamps, subtitle, camera, imports, SFX)
│   ├── render_qa.mjs                    # Xuất tối đa 2 Contact Sheets đã nén < 500KB vào projects/{N}/qa/
│   └── render_full.mjs                  # Render full 30fps PNG pipe + ghép thẳng final_audio.wav -> final_video.mp4
│
├── projects/                            # [NƠI CHỨA TỪNG TẬP VIDEO — 1, 2, 3...]
│   ├── index.json                       # Sổ cái quản lý các tập đã làm + 15 chủ đề tham khảo
│   └── 1/                               # Tập 1 — Xổ vuông miền Tây (đã di chuyển & kiểm chứng xanh)
│       ├── input/voice.mp3
│       ├── build/                       # voice_tight.wav, bgm_raw.mid/wav
│       ├── data/                        # script.md, scenes.json, timestamps.json
│       ├── scenes/                      # director.js, camera.js, timeline.js, qa_points.json
│       ├── audio/cue_sheet.py           # Khai báo 51 cues SFX, 4 Twist events & VOICE_SPLICES riêng tập 1
│       ├── qa/                          # qa_sheet_01.jpg (238KB), qa_sheet_02.jpg (242KB)
│       └── output/                      # audio_preview.wav, final_audio.wav, final_video.mp4
│
├── assets/                              # Font Baloo2-Bold.ttf + SoundFont GeneralUser_GS.sf2
├── tools/models/                        # ggml-large-v3-turbo-q5_0.bin (Whisper.cpp CPU)
├── build/sfx_cache/                     # Cache MIDI SFX FluidSynth dùng chung cho mọi tập
├── example-videos/ & example-videos-stories.txt  # 15 video mẫu & Story Bible
├── titles.txt                           # Mẫu tiêu đề/caption chuẩn kênh #OngBaMinh
├── compress_media.sh & AGENTS.md        # Tiện ích & luật nén ảnh < 500KB trước khi AI đọc
├── _archive/                            # Lưu trữ an toàn các file legacy v1/v2 đã dọn khỏi core
└── .venv_audio/ & node_modules/         # Môi trường Python 3.12 & Playwright-core
```

---

## 2. Lệnh Chạy Chuẩn Cho Mọi Tập (`projects/{N}`)

```bash
# 1. Cắt khoảng lặng voice + chạy Whisper -> sinh projects/{N}/data/timestamps.json
node scripts/build_timestamps.mjs --project projects/{N}

# 2. Kiểm lỗi tĩnh 0-token (timestamps, subtitle, camera hard-cut, broken imports, SFX)
.venv_audio/bin/python scripts/qa_lint.py --project projects/{N}

# 3. Sinh audio 100% Python (Voice -14 LUFS + BGM Auto-Duck + SFX 3 cấp + Tape-Stop)
.venv_audio/bin/python -m audio.build_audio --project projects/{N}

# 4. Xuất tối đa 2 Contact Sheet nén sẵn < 500 KB để duyệt
node scripts/render_qa.mjs --project projects/{N}

# 5. Render full 30fps + ghép thẳng final_audio.wav -> projects/{N}/output/final_video.mp4
node scripts/render_full.mjs --project projects/{N}

# (Tùy chọn) Nếu chỉ chỉnh lại audio sau khi render xong video (< 1 giây, không render lại hình):
.venv_audio/bin/python -m audio.build_audio --project projects/{N} --mux
```
