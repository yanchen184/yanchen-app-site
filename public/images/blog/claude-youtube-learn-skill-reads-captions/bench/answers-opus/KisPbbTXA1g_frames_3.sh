#!/usr/bin/env bash
set -euo pipefail

# 1. 到處都能播的 MP4：H.264 + yuv420p + AAC + 索引放檔頭
ffmpeg -y -i input.mov \
  -c:v libx264 \
  -pix_fmt yuv420p \
  -c:a aac \
  -movflags +faststart \
  web.mp4

# 2. 不重新編碼剪 4–9 秒（會從之前最近的關鍵影格開始）
ffmpeg -y -ss 4 -to 9 -i input.mp4 \
  -c copy \
  clip.mp4

# 3. 精準剪到影格：重新編碼，正好 150 格
ffmpeg -y -ss 4 -to 9 -i input.mp4 \
  -c:v libx264 -crf 18 \
  -pix_fmt yuv420p \
  -c:a aac \
  exact.mp4

# 4. 用 CRF 縮小檔案，聲音照搬
ffmpeg -y -i input.mp4 \
  -c:v libx264 -crf 28 \
  -c:a copy \
  small.mp4

# 5. 縮成高 480，寬度依比例並取偶數
ffmpeg -y -i input.mp4 \
  -vf scale=-2:480 \
  -c:a copy \
  480p.mp4

# 6. 抽出音訊，原封不動
ffmpeg -y -i input.mp4 \
  -vn \
  -c:a copy \
  audio.m4a

# 7. 移除音訊，畫面原封不動
ffmpeg -y -i input.mp4 \
  -an \
  -c:v copy \
  silent.mp4

# 8. 用專屬調色盤做 GIF
ffmpeg -y -ss 4 -t 4 -i input.mp4 \
  -vf "fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse" \
  clip.gif

# 9. concat demuxer 串接，不重新編碼
printf "file '%s'\n" part1.mp4 part2.mp4 part3.mp4 > list.txt
ffmpeg -y -f concat -safe 0 -i list.txt \
  -c copy \
  joined.mp4

# 10. 兩倍速，聲音同步加速且不升調
ffmpeg -y -i input.mp4 \
  -vf setpts=PTS/2 \
  -af atempo=2 \
  fast.mp4
