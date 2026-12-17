---
description: Tự động nén ảnh/video hoặc trích frame nhẹ qua compress_media.sh trước khi đọc vào ngữ cảnh để tránh vượt ngưỡng 24 MB media.
---

# Media Inspection Rules

Để tránh lỗi `request inline media budget exceeded: request media exceeds limit 25165824` (giới hạn 24 MB cộng dồn trong hội thoại), **KHÔNG BAO GIỜ** dùng tool đọc trực tiếp các file media gốc hoặc dung lượng lớn (`*.mp4`, `*.mov`, `*.mkv`, `*.avi`, `*.webm`, `*.wav`, `*.mp3`, `*.pdf`, hoặc ảnh > 500 KB).

## Quy trình tự động khi người dùng nhắc tới ảnh hoặc video

Khi người dùng đề cập tên hoặc đường dẫn file ảnh/video trong chat, tự động chạy `/Users/minhhunghuynh/Documents/2d-cartoon/compress_media.sh` trước, sau đó chỉ đọc file đã nén trong `debug_media/`:

1. **Lỗi bố cục/chữ/UI tại một thời điểm trong video**:
   - Chạy `./compress_media.sh --at <sec> <video>` và chỉ đọc file `debug_media/<name>_at_<sec>s.jpg`.
2. **Cần quét nhiều mốc thời gian trong video**:
   - Chạy `./compress_media.sh --frames <video> [interval_sec]` và chỉ chọn đọc 1–3 frame liên quan nhất trong `debug_media/<name>_frames/`.
3. **Lỗi chuyển động, animation, hoặc lệch nhịp audio/video**:
   - Chạy `./compress_media.sh <video> [start_sec] [duration_sec]` (nên cắt ngắn đúng vài giây quanh đoạn lỗi) và đọc `debug_media/<name>_..._small.mp4`.
4. **File ảnh gốc (> 500 KB hoặc ảnh PNG chụp màn hình)**:
   - Chạy `./compress_media.sh <image>` và đọc `debug_media/<name>_small.jpg`.

## Kiểm tra kỹ thuật không cần nạp media

- Luôn ưu tiên dùng `ffprobe`, `ffmpeg`, hoặc script Python để kiểm tra thời lượng, độ phân giải, FPS, độ lớn âm lượng/im lặng thay vì nạp file media vào hội thoại.
- Chỉ đọc số lượng frame hoặc clip tối thiểu cần thiết để chẩn đoán lỗi.
