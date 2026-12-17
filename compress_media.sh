#!/usr/bin/env bash
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT_DIR="${SCRIPT_DIR}/debug_media"

print_help() {
  cat <<'EOF'
Cách dùng: ./compress_media.sh [TÙY CHỌN] <file> [...]

Nén nhẹ ảnh/video vào thư mục debug_media/ để gửi vào chat mà không chạm trần 24 MB.
File gốc được giữ nguyên.

Các chế độ:
  1) Nén ảnh (giảm rộng tối đa 1280px, xuất JPG):
     ./compress_media.sh <ảnh>

  2) Nén video (cạnh dài tối đa 720px, 24fps, có thể cắt đoạn):
     ./compress_media.sh <video> [start_sec] [duration_sec]

  3) Trích 1 frame ảnh JPG tại giây cụ thể:
     ./compress_media.sh --at <sec> <video>

  4) Trích nhiều frame ảnh JPG mỗi N giây (mặc định 2s):
     ./compress_media.sh --frames <video> [interval_sec]

  5) Xem hướng dẫn:
     ./compress_media.sh -h | --help

Ví dụ:
  ./compress_media.sh screenshot.png
  ./compress_media.sh mau2.mp4 0 5
  ./compress_media.sh --at 3.5 mau2.mp4
  ./compress_media.sh --frames mau2.mp4 2
EOF
}

if ! command -v ffmpeg >/dev/null 2>&1; then
  echo "Lỗi: Không tìm thấy ffmpeg. Hãy cài đặt bằng: brew install ffmpeg" >&2
  exit 1
fi

if [[ $# -eq 0 ]]; then
  print_help
  exit 0
fi

case "${1}" in
  -h|--help)
    print_help
    exit 0
    ;;
esac

require_file() {
  local f="$1"
  if [[ ! -f "$f" ]]; then
    echo "Lỗi: Không tìm thấy file: $f" >&2
    exit 1
  fi
}

file_size_h() {
  du -h "$1" | awk '{print $1}'
}

mkdir -p "$OUT_DIR"

if [[ "${1}" == "--at" ]]; then
  if [[ $# -lt 3 ]]; then
    echo "Lỗi: Thiếu tham số. Dùng: ./compress_media.sh --at <sec> <video>" >&2
    exit 1
  fi
  TIMESTAMP="$2"
  INPUT="$3"
  require_file "$INPUT"

  BASENAME="$(basename "$INPUT")"
  NAME="${BASENAME%.*}"
  OUT_FILE="${OUT_DIR}/${NAME}_at_${TIMESTAMP}s.jpg"

  ffmpeg -hide_banner -loglevel error -y \
    -ss "$TIMESTAMP" -i "$INPUT" \
    -frames:v 1 -vf "scale='min(1280,iw)':-2" -q:v 5 \
    "$OUT_FILE"

  echo "Gốc: $(file_size_h "$INPUT") -> Nén: $(file_size_h "$OUT_FILE")"
  echo "Output: $OUT_FILE"
  exit 0
fi

if [[ "${1}" == "--frames" ]]; then
  if [[ $# -lt 2 ]]; then
    echo "Lỗi: Thiếu tham số. Dùng: ./compress_media.sh --frames <video> [interval_sec]" >&2
    exit 1
  fi
  INPUT="$2"
  INTERVAL="${3:-2}"
  require_file "$INPUT"

  BASENAME="$(basename "$INPUT")"
  NAME="${BASENAME%.*}"
  FRAMES_DIR="${OUT_DIR}/${NAME}_frames"
  mkdir -p "$FRAMES_DIR"

  ffmpeg -hide_banner -loglevel error -y \
    -i "$INPUT" \
    -vf "fps=1/${INTERVAL},scale='min(1280,iw)':-2" -q:v 5 \
    "${FRAMES_DIR}/frame_%03d.jpg"

  echo "Gốc: $(file_size_h "$INPUT") -> Thư mục frames: $(du -sh "$FRAMES_DIR" | awk '{print $1}')"
  echo "Output: ${FRAMES_DIR}/frame_*.jpg"
  exit 0
fi

INPUT="$1"
require_file "$INPUT"

BASENAME="$(basename "$INPUT")"
NAME="${BASENAME%.*}"
EXT="${BASENAME##*.}"
EXT_LOWER="$(printf '%s' "$EXT" | tr '[:upper:]' '[:lower:]')"

case "$EXT_LOWER" in
  png|jpg|jpeg|webp|heic|bmp)
    OUT_FILE="${OUT_DIR}/${NAME}_small.jpg"
    ffmpeg -hide_banner -loglevel error -y \
      -i "$INPUT" \
      -vf "scale='min(1280,iw)':-2" -q:v 5 \
      "$OUT_FILE"
    echo "Gốc: $(file_size_h "$INPUT") -> Nén: $(file_size_h "$OUT_FILE")"
    echo "Output: $OUT_FILE"
    ;;
  mp4|mov|mkv|avi|webm)
    START_SEC="${2:-}"
    DUR_SEC="${3:-}"
    TRIM_ARGS=()
    SUFFIX=""
    if [[ -n "$START_SEC" ]]; then
      TRIM_ARGS+=(-ss "$START_SEC")
      if [[ -n "$DUR_SEC" ]]; then
        TRIM_ARGS+=(-t "$DUR_SEC")
        SUFFIX="_${START_SEC}s_${DUR_SEC}s"
      else
        SUFFIX="_from_${START_SEC}s"
      fi
    fi

    OUT_FILE="${OUT_DIR}/${NAME}${SUFFIX}_small.mp4"
    ffmpeg -hide_banner -loglevel error -y \
      "${TRIM_ARGS[@]}" -i "$INPUT" \
      -vf "scale='if(gte(iw,ih),min(720,iw),-2)':'if(gte(iw,ih),-2,min(720,ih))'" \
      -c:v libx264 -crf 30 -preset fast -pix_fmt yuv420p -r 24 \
      -c:a aac -b:a 64k -ac 1 -movflags +faststart \
      "$OUT_FILE"

    echo "Gốc: $(file_size_h "$INPUT") -> Nén: $(file_size_h "$OUT_FILE")"
    echo "Output: $OUT_FILE"
    ;;
  *)
    echo "Lỗi: Định dạng .$EXT_LOWER chưa được hỗ trợ." >&2
    exit 1
    ;;
esac
