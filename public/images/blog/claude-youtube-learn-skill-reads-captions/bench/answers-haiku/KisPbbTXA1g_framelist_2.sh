#!/usr/bin/env bash
# 依 SKILL.md 的 ffmpeg 指令，依序產出 10 個檔案。
# 只使用 ffmpeg（清單檔用 printf 產生）。-y 讓重跑時直接覆寫舊檔。
set -euo pipefail

cd "$(dirname "$0")"

# 1. web.mp4：H.264 / yuv420p / AAC，索引放檔頭（+faststart）可邊下載邊播
ffmpeg -y -i input.mov \
  -c:v libx264 \
  -pix_fmt yuv420p \
  -c:a aac \
  -movflags +faststart \
  web.mp4

# 2. clip.mp4：第 4–9 秒，不重新編碼（-c copy 只能從關鍵影格開始，實際從約第 3 秒起）
ffmpeg -y -ss 4 -to 9 -i input.mp4 \
  -c copy \
  clip.mp4

# 3. exact.mp4：第 4–9 秒精準剪到影格，重新編碼，固定 150 格
ffmpeg -y -ss 4 -to 9 -i input.mp4 \
  -c:v libx264 -crf 18 -pix_fmt yuv420p \
  -frames:v 150 \
  -c:a aac \
  exact.mp4

# 4. small.mp4：CRF 28 壓縮影像，聲音逐位元複製
ffmpeg -y -i input.mp4 \
  -c:v libx264 -crf 28 -pix_fmt yuv420p \
  -c:a copy \
  small.mp4

# 5. 480p.mp4：高 480、寬自動取偶數（-2）維持比例，聲音複製
ffmpeg -y -i input.mp4 \
  -vf scale=-2:480 \
  -c:v libx264 -crf 23 -pix_fmt yuv420p \
  -c:a copy \
  480p.mp4

# 6. audio.m4a：取出聲音，原封不動
ffmpeg -y -i input.mp4 \
  -vn \
  -c:a copy \
  audio.m4a

# 7. silent.mp4：去掉聲音，畫面原封不動
ffmpeg -y -i input.mp4 \
  -an \
  -c:v copy \
  silent.mp4

# 8. clip.gif：第 4 秒起 4 秒，寬 480、每秒 12 格，使用自訂調色盤（palettegen/paletteuse）
ffmpeg -y -ss 4 -t 4 -i input.mp4 \
  -filter_complex "[0:v]fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse" \
  clip.gif

# 9. joined.mp4：part1 → part2 → part3 依序串接，不重新編碼
printf "file '%s'\n" part1.mp4 part2.mp4 part3.mp4 > list.txt
ffmpeg -y -f concat -safe 0 -i list.txt \
  -c copy \
  joined.mp4

# 10. fast.mp4：影像兩倍速（setpts），聲音兩倍速且音調不變（atempo）
#     setpts 必須重新編碼影像，所以這裡不用 -c copy
ffmpeg -y -i input.mp4 \
  -filter:v setpts=PTS/2 \
  -filter:a atempo=2 \
  -c:v libx264 -crf 23 -pix_fmt yuv420p \
  -c:a aac \
  fast.mp4

echo "完成。"
