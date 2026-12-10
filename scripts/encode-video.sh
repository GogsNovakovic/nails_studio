#!/usr/bin/env bash
# Turns an AI video into a seamless loop (crossfades the last 0.8 s into the start) and exports WebM + MP4 without audio.
# Usage:   bash scripts/encode-video.sh <input.mp4> <output-without-extension> <width>
# Example:  bash scripts/encode-video.sh assets-src/hero/hero-original.mp4 public/video/hero-desktop 1920
set -euo pipefail
IN="$1"; OUT="$2"; W="${3:-1920}"; FADE=0.8
DUR=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$IN")
OFFSET=$(python3 -c "print(round($DUR - 2*$FADE, 3))")
ffmpeg -v error -y -i "$IN" -filter_complex \
  "[0:v]fps=30,scale=${W}:-2,split[a][b];[a]trim=${FADE}:${DUR},setpts=PTS-STARTPTS[main];[b]trim=0:${FADE},setpts=PTS-STARTPTS[head];[main][head]xfade=transition=fade:duration=${FADE}:offset=${OFFSET},format=yuv420p[v]" \
  -map "[v]" -an -c:v libx264 -crf 24 -preset slow -movflags +faststart "${OUT}.mp4"
ffmpeg -v error -y -i "${OUT}.mp4" -c:v libvpx-vp9 -b:v 0 -crf 36 -row-mt 1 -an "${OUT}.webm"
ffmpeg -v error -y -i "${OUT}.mp4" -frames:v 1 -q:v 3 "${OUT}-poster.jpg"
ls -la "${OUT}".*  "${OUT}-poster.jpg"
