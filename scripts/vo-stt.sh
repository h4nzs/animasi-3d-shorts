#!/usr/bin/env bash
# Transkripsi VO lokal (offline) dengan whisper.cpp — mendukung Bahasa Indonesia & Inggris.
# Butuh: ffmpeg, whisper-cli, model ggml (lihat docs/03-voiceover-google-tts.md).
#
# Pemakaian:
#   scripts/vo-stt.sh <audio> [--lang auto|id|en] [--model small|base] [--out-dir DIR]
#
# Default: --lang auto, --model small (akurat, ~3 mnt untuk VO 24 dtk di 4 core),
#          --out-dir out/vo-stt.
set -euo pipefail

if [ $# -lt 1 ]; then
  sed -n '2,11p' "$0"
  exit 1
fi

AUDIO="$1"; shift
LANG_CODE="auto"
MODEL_NAME="small"
OUT_DIR="out/vo-stt"

while [ $# -gt 0 ]; do
  case "$1" in
    --lang) LANG_CODE="$2"; shift 2 ;;
    --model) MODEL_NAME="$2"; shift 2 ;;
    --out-dir) OUT_DIR="$2"; shift 2 ;;
    *) echo "Argumen tidak dikenal: $1" >&2; exit 1 ;;
  esac
done

if [ ! -f "$AUDIO" ]; then
  echo "File audio tidak ditemukan: $AUDIO" >&2
  exit 1
fi

WHISPER_BIN="${WHISPER_BIN:-$(command -v whisper-cli || true)}"
if [ -z "$WHISPER_BIN" ]; then
  WHISPER_BIN="$HOME/.local/share/whisper.cpp/src/build/bin/whisper-cli"
fi
if [ ! -x "$WHISPER_BIN" ]; then
  echo "whisper-cli tidak ditemukan. Jalankan setup di docs/03-voiceover-google-tts.md." >&2
  exit 1
fi

MODEL_DIR="${WHISPER_MODEL_DIR:-$HOME/.local/share/whisper.cpp/models}"
case "$MODEL_NAME" in
  small) MODEL_FILE="$MODEL_DIR/ggml-small-q5_1.bin" ;;
  base) MODEL_FILE="$MODEL_DIR/ggml-base-q5_1.bin" ;;
  *) MODEL_FILE="$MODEL_DIR/ggml-${MODEL_NAME}.bin" ;;
esac
if [ ! -f "$MODEL_FILE" ]; then
  echo "Model tidak ditemukan: $MODEL_FILE" >&2
  exit 1
fi

case "$LANG_CODE" in
  auto|id|en) ;;
  *) echo "--lang harus auto, id, atau en (diterima: $LANG_CODE)" >&2; exit 1 ;;
esac

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
if [ "${OUT_DIR#/}" = "$OUT_DIR" ]; then
  OUT_DIR="$PROJECT_DIR/$OUT_DIR"
fi
mkdir -p "$OUT_DIR"

STEM="$(basename "${AUDIO%.*}")"
RAW_BASE="$OUT_DIR/$STEM.raw"
TMP_DIR="$(mktemp -d "${TMPDIR:-/tmp}/vo-stt.XXXXXX")"
trap 'rm -rf "$TMP_DIR"' EXIT

ffmpeg -v error -y -i "$AUDIO" -ar 16000 -ac 1 -c:a pcm_s16le "$TMP_DIR/vo16.wav"

echo "Transkripsi '$AUDIO' (lang=$LANG_CODE, model=$MODEL_NAME)..."
"$WHISPER_BIN" \
  -m "$MODEL_FILE" \
  -f "$TMP_DIR/vo16.wav" \
  -l "$LANG_CODE" \
  -ml 1 \
  -t 4 \
  -oj -of "$RAW_BASE" \
  > "$OUT_DIR/$STEM.log" 2>&1

node "$SCRIPT_DIR/format-vo-stt.mjs" "$RAW_BASE.json" "$OUT_DIR/$STEM.txt" "$OUT_DIR/$STEM.words.json"
rm -f "$RAW_BASE.json"
echo "Selesai:"
echo "  $OUT_DIR/$STEM.txt        (timestamp per kata)"
echo "  $OUT_DIR/$STEM.words.json (daftar kata + offset ms)"
echo "  $OUT_DIR/$STEM.log        (log whisper)"
