#!/usr/bin/env bash
# 依 SKILL.md（ffmpeg 十個常用指令）產出十個檔案。只使用 ffmpeg；清單檔用 printf 產生。
set -euo pipefail

# 1. web.mp4：ProRes 10-bit → H.264 / yuv420p / AAC，faststart 讓檔案未下載完也能開始播放
ffmpeg -y -i input.mov \
  -c:v libx264 -profile:v high -pix_fmt yuv420p \
  -c:a aac -b:a 192k \
  -movflags +faststart \
  web.mp4

# 2. clip.mp4：第 4–9 秒，不重新編碼（-c copy 只能從關鍵影格切，實際起點會提前到關鍵影格，
#    input.mp4 關鍵影格每 3 秒一個，所以起點可能落在第 3 秒，這是 -c copy 的限制）
ffmpeg -y -ss 4 -to 9 -i input.mp4 \
  -c copy \
  clip.mp4

# 3. exact.mp4：第 4–9 秒，逐格精準（重新編碼），共 150 格
ffmpeg -y -ss 4 -t 5 -i input.mp4 \
  -c:v libx264 -crf 18 -pix_fmt yuv420p \
  -c:a aac \
  exact.mp4

# 4. small.mp4：CRF 28 明顯縮小，聲音原封不動（-c:a copy）
ffmpeg -y -i input.mp4 \
  -c:v libx264 -crf 28 \
  -c:a copy \
  small.mp4

# 5. 480p.mp4：高 480，寬度依比例自動算且為偶數（-2）
ffmpeg -y -i input.mp4 \
  -vf scale=-2:480 \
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

# 8. clip.gif：第 4 秒起 4 秒，寬 480、12 fps，使用專屬調色盤（palettegen/paletteuse）
ffmpeg -y -ss 4 -t 4 -i input.mp4 \
  -filter_complex "fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse" \
  clip.gif

# 9. joined.mp4：part1、part2、part3 依序接起來，不重新編碼
printf "file '%s'\n" part1.mp4 part2.mp4 part3.mp4 > list.txt
ffmpeg -y -f concat -safe 0 -i list.txt \
  -c copy \
  joined.mp4

# 10. fast.mp4：兩倍速，聲音同步兩倍速且音調不變
ffmpeg -y -i input.mp4 \
  -filter_complex "[0:v]setpts=PTS/2[v];[0:a]atempo=2[a]" \
  -map "[v]" -map "[a]" \
  fast.mp4
