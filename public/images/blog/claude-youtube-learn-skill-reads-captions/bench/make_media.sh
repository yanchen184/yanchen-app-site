#!/usr/bin/env bash
# 產生 FFmpeg 任務用的測試素材。用法：bash make_media.sh <out_dir>
set -euo pipefail
mkdir -p "$1" && cd "$1"
V="testsrc2=size=1920x1080:rate=30:duration=12"
A="sine=frequency=440:sample_rate=48000:duration=12"
ffmpeg -y -v error -f lavfi -i "$V" -f lavfi -i "$A" -c:v prores_ks -profile:v 3 -pix_fmt yuv422p10le -c:a pcm_s16le input.mov
ffmpeg -y -v error -f lavfi -i "$V" -f lavfi -i "$A" -vf noise=alls=8:allf=t -c:v libx264 -crf 18 -pix_fmt yuv420p -g 90 -keyint_min 90 -sc_threshold 0 -c:a aac -b:a 128k input.mp4
for i in 1 2 3; do
  ffmpeg -y -v error -ss $(( (i-1)*3 )) -t 3 -i input.mp4 -c:v libx264 -crf 20 -c:a aac "part$i.mp4"
done
