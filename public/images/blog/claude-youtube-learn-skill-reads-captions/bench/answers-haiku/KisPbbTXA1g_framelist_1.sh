#!/usr/bin/env bash
# 依 SKILL.md 的 10 個 ffmpeg 指令產出各檔案。只使用 ffmpeg 與 printf。
set -euo pipefail

# 1. web.mp4：ProRes -> H.264 / yuv420p / AAC，索引放到檔頭（邊下載邊播）
ffmpeg -y -i input.mov \
  -c:v libx264 \
  -pix_fmt yuv420p \
  -c:a aac \
  -movflags +faststart \
  web.mp4

# 2. clip.mp4：第 4 到第 9 秒，不重新編碼（起點會落在 3 秒的關鍵影格）
ffmpeg -y -ss 4 -to 9 -i input.mp4 \
  -c copy \
  clip.mp4

# 3. exact.mp4：第 4 到第 9 秒，逐格精準（重新編碼，共 150 格）
ffmpeg -y -ss 4 -to 9 -i input.mp4 \
  -c:v libx264 -crf 18 \
  -c:a aac \
  exact.mp4

# 4. small.mp4：CRF 28 壓縮畫面，聲音直接複製（-c:a copy）
ffmpeg -y -i input.mp4 \
  -c:v libx264 -crf 28 \
  -c:a copy \
  small.mp4

# 5. 480p.mp4：高 480，寬自動且為偶數（-2），聲音直接複製
ffmpeg -y -i input.mp4 \
  -vf scale=-2:480 \
  -c:a copy \
  480p.mp4

# 6. audio.m4a：取出聲音，位元不變
ffmpeg -y -i input.mp4 \
  -vn \
  -c:a copy \
  audio.m4a

# 7. silent.mp4：去掉聲音，畫面位元不變
ffmpeg -y -i input.mp4 \
  -an \
  -c:v copy \
  silent.mp4

# 8. clip.gif：第 4 秒起 4 秒，寬 480、每秒 12 格，使用這段影片自己的調色盤
ffmpeg -y -ss 4 -t 4 -i input.mp4 \
  -filter_complex "[0:v]fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer" \
  clip.gif

# 9. joined.mp4：part1、part2、part3 依序串接，不重新編碼
printf "file '%s'\n" part1.mp4 part2.mp4 part3.mp4 > list.txt
ffmpeg -y -f concat -safe 0 -i list.txt \
  -c copy \
  joined.mp4

# 10. fast.mp4：兩倍速，聲音同步兩倍速且音調不變
ffmpeg -y -i input.mp4 \
  -vf setpts=PTS/2 \
  -af atempo=2 \
  -c:v libx264 \
  -c:a aac \
  fast.mp4
