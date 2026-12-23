#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

# 1. 到處都能播的 MP4：H.264 + yuv420p（ProRes 10-bit 轉 8-bit 4:2:0）+ AAC + faststart
ffmpeg -y -i input.mov -c:v libx264 -pix_fmt yuv420p -c:a aac -movflags +faststart web.mp4

# 2. 不重新編碼快速剪輯 4–9 秒（實際從關鍵影格 3 秒開始，附 edit list 註記）
ffmpeg -y -ss 4 -to 9 -i input.mp4 -c copy clip.mp4

# 3. 逐格精準剪輯 4–9 秒（重新編碼，150 格）
ffmpeg -y -ss 4 -to 9 -i input.mp4 -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac exact.mp4

# 4. 用 CRF 壓小，聲音原封不動
ffmpeg -y -i input.mp4 -c:v libx264 -crf 28 -c:a copy small.mp4

# 5. 縮成高 480、寬自動取偶數（-2）
ffmpeg -y -i input.mp4 -vf scale=-2:480 -c:v libx264 -c:a copy 480p.mp4

# 6. 抽出音訊，原封不動
ffmpeg -y -i input.mp4 -vn -c:a copy audio.m4a

# 7. 移除音訊，畫面原封不動
ffmpeg -y -i input.mp4 -an -c:v copy silent.mp4

# 8. 調色盤 GIF：第 4 秒起 4 秒、每秒 12 格、寬 480、palettegen + paletteuse
ffmpeg -y -ss 4 -t 4 -i input.mp4 \
  -vf "fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse" \
  -loop 0 clip.gif

# 9. concat demuxer 串接，不重新編碼
printf "file '%s'\n" part1.mp4 part2.mp4 part3.mp4 > list.txt
ffmpeg -y -f concat -safe 0 -i list.txt -c copy joined.mp4

# 10. 兩倍速，聲音 atempo=2（音調不變）
ffmpeg -y -i input.mp4 -filter_complex "[0:v]setpts=PTS/2[v];[0:a]atempo=2[a]" \
  -map "[v]" -map "[a]" -c:v libx264 -c:a aac fast.mp4
