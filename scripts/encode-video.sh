#!/usr/bin/env bash
# Encodes a hero video whole (PRD §10, J21): every frame from first to last at
# the source's rate, no audio. The page loops it, so the end jumps to the start.
# Writes <out>.mp4 (H.264), <out>.webm (VP9) and <out>-poster.jpg (first frame).
#
# Usage: bash scripts/encode-video.sh <input.mp4> <out> <width>
#   bash scripts/encode-video.sh assets-src/hero/hero-original.mp4 public/video/hero-desktop 1920
#   bash scripts/encode-video.sh assets-src/hero/hero-mobile-original.mp4 public/video/hero-mobile 720
# Then `pnpm images` makes the posters' AVIF and WebP from the JPGs.
#
# Needs a Mac with Apple silicon and the Command Line Tools (swiftc). ffmpeg
# only makes the WebM; the small one that Playwright installs is enough, and
# since it reads nothing but JPEGs, the Swift part hands it the frames.
set -euo pipefail
IN="$1"; OUT="$2"; WIDTH="$3"
FFMPEG="${FFMPEG:-$HOME/Library/Caches/ms-playwright/ffmpeg-1013/ffmpeg-mac}"
TMP=$(mktemp -d); trap 'rm -rf "$TMP"' EXIT

swiftc -O "$(dirname "$0")/encode-video.swift" -o "$TMP/encode-video"
RATE=$("$TMP/encode-video" "$IN" "$TMP/video" "$WIDTH" "$TMP/frames.mjpeg")

# JPEG is full-range BT.601; the video is limited-range BT.709, and says so.
for PASS in 1 2; do
  "$FFMPEG" -v error -y -f image2pipe -c:v mjpeg -framerate "$RATE" -i "$TMP/frames.mjpeg" \
    -vf "scale=in_color_matrix=bt601:in_range=pc:out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p" \
    -color_range tv -colorspace bt709 -color_primaries bt709 -color_trc bt709 \
    -c:v libvpx-vp9 -crf 30 -b:v 0 -deadline good -cpu-used 1 -row-mt 1 -g 1000 \
    -pass "$PASS" -passlogfile "$TMP/pass" "$TMP/video.webm"
done

for END in .mp4 .webm -poster.jpg; do cp "$TMP/video$END" "$OUT$END"; done
ls -l "$OUT".{mp4,webm} "$OUT-poster.jpg"
