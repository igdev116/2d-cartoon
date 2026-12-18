# Ông Bà Mình (`#OngBaMinh`) — Deterministic 2D Animation & Python Audio Studio

Engine dựng video hoạt hình giải thích 2D (`720×1280 @ 30fps`, HTML5 Canvas2D + Playwright + FFmpeg) kết hợp hệ thống âm thanh **100% Python offline** (FluidSynth SoundFont + Physical Modeling Foley DSP + Spotify Pedalboard) và bộ Antigravity Skill `/create-video`.

---

## 1. Yêu Cầu Hệ Thống

- **Node.js** `>= 20` & **Google Chrome** (hoặc Chromium; có thể chỉ định qua biến môi trường `CHROME_PATH`)
- **Python** `3.12+` (khuyến nghị dùng `uv` hoặc `venv`)
- **CLI Tools:** `ffmpeg`, `fluidsynth`, `whisper-cli` (`whisper-cpp`)

Trên macOS (Homebrew):
```bash
brew install ffmpeg fluid-synth whisper-cpp uv
```

---

## 2. Cài Đặt Nhanh Sau Khi Clone

### Bước 1 — Cài dependencies Node & Python
```bash
npm install

# Tạo môi trường Python 3.12 cho Audio Studio
uv venv --python 3.12 .venv_audio
uv pip install --python .venv_audio/bin/python -r requirements.txt
# (hoặc dùng python3.12 -m venv .venv_audio && .venv_audio/bin/pip install -r requirements.txt)
```

### Bước 2 — Tải 2 file nhị phân nặng (không lưu trong Git)
```bash
# 1. SoundFont General MIDI (~31 MB) cho BGM & Cartoon Musical SFX
mkdir -p assets/soundfonts
curl -fL "https://github.com/mrbumpy409/GeneralUser-GS/raw/main/GeneralUser-GS.sf2" \
  -o assets/soundfonts/GeneralUser_GS.sf2

# 2. Whisper.cpp model tiếng Việt (~547 MB) để cắt chữ & đồng bộ timestamps
mkdir -p tools/models
curl -fL "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-large-v3-turbo-q5_0.bin" \
  -o tools/models/ggml-large-v3-turbo-q5_0.bin
```

---

## 3. Lệnh Chạy Cho Từng Tập (`projects/{N}`)

Bỏ file giọng đọc vào `projects/{N}/input/voice.mp3`, sau đó chạy theo pipeline:

```bash
# 1. Chuyển voice 48kHz (giữ 100% nhịp gốc tự nhiên) + chạy Whisper CPU -> projects/{N}/data/timestamps.json
node scripts/build_timestamps.mjs --project projects/{N}

# 2. Kiểm lỗi tĩnh 0-token (timestamps, subtitle, camera hard-cut, imports, SFX)
.venv_audio/bin/python scripts/qa_lint.py --project projects/{N}

# 3. Sinh & master âm thanh 100% Python (Voice -14 LUFS + BGM Auto-Duck + SFX 3 cấp)
.venv_audio/bin/python -m audio.build_audio --project projects/{N}

# 4. Xuất tối đa 2 Contact Sheets nén < 500 KB để duyệt nhanh
node scripts/render_qa.mjs --project projects/{N}

# 5. Render video master 720x1280 @ 30fps ghép sẵn audio -> projects/{N}/output/final_video.mp4
node scripts/render_full.mjs --project projects/{N}

# (Tùy chọn) Chỉ sửa audio & ghép lại vào video < 1 giây, không cần render lại hình:
.venv_audio/bin/python -m audio.build_audio --project projects/{N} --mux
```

---

## 4. Dùng Skill `/create-video` & Đóng Gói

- Mở thư mục này trong **Antigravity** và gõ `/create-video [chủ đề tùy chọn]` để chạy quy trình 5 bước hoàn chỉnh từ ý tưởng → script + gói đăng bài copy phát một → đồng bộ voice → animation + audio → QA duyệt → render full.
- Đóng gói riêng bộ skill để chia sẻ: `yarn zip` → tạo `dist/create-video-skill.zip`.
- Đóng gói toàn bộ workspace sạch (không kèm media/model nặng): `yarn zip:workspace` → tạo `dist/ong-ba-minh-workspace.zip`.

Chi tiết cấu trúc từng module xem tại [PROJECT_STRUCTURE.md](./PROJECT_STRUCTURE.md).
