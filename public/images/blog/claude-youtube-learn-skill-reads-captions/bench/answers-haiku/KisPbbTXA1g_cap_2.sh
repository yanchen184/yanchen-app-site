#!/usr/bin/env bash
# 依 SKILL.md（ffmpeg 最常用 10 個指令）產生的處理腳本，只使用 ffmpeg。
# 需要的輸入：input.mov、input.mp4、part1.mp4、part2.mp4、part3.mp4
set -euo pipefail

# 1. web.mp4：ProRes -> 瀏覽器可播的 H.264 (yuv420p) + AAC，faststart 讓檔案可邊下載邊播
ffmpeg -y -i input.mov \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 192k \
  -movflags +faststart \
  web.mp4

# 2. clip.mp4：input.mp4 第 4 到第 9 秒，不重新編碼（起點對齊關鍵影格，實際可能從第 3 秒開始）
ffmpeg -y -ss 4 -to 9 -i input.mp4 \
  -c copy \
  clip.mp4

# 3. exact.mp4：input.mp4 第 4 到第 9 秒，逐格精準（重新編碼），正好 150 格
ffmpeg -y -ss 4 -to 9 -i input.mp4 \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -frames:v 150 \
  -c:a aac -b:a 192k \
  exact.mp4

# 4. small.mp4：提高 CRF 重新壓縮畫面明顯變小，聲音原封不動（-c:a copy）
ffmpeg -y -i input.mp4 \
  -c:v libx264 -preset medium -crf 28 -pix_fmt yuv420p \
  -c:a copy \
  -movflags +faststart \
  small.mp4

# 5. 480p.mp4：高度 480、寬度依比例自動算（-2 取偶數，例如 854）
ffmpeg -y -i input.mp4 \
  -vf "scale=-2:480" \
  -c:v libx264 -preset medium -crf 23 -pix_fmt yuv420p \
  -c:a copy \
  480p.mp4

# 6. audio.m4a：取出 input.mp4 的聲音，原封不動（逐位元複製 AAC）
ffmpeg -y -i input.mp4 \
  -vn -c:a copy \
  audio.m4a

# 7. silent.mp4：去掉聲音，畫面原封不動（-c:v copy）
ffmpeg -y -i input.mp4 \
  -an -c:v copy \
  silent.mp4

# 8. clip.gif：第 4 秒起共 4 秒、寬 480、每秒 12 格；用 palettegen/paletteuse 自訂色盤，避免雜點與偏色
ffmpeg -y -ss 4 -t 4 -i input.mp4 \
  -filter_complex "[0:v]fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=sierra2_4a" \
  -loop 0 \
  -an \
  clip.gif

# 9. joined.mp4：part1、part2、part3 依序串接，不重新編碼（concat demuxer）
printf "file '%s'\n" part1.mp4 part2.mp4 part3.mp4 > list.txt
ffmpeg -y -f concat -safe 0 -i list.txt \
  -c copy \
  joined.mp4

# 10. fast.mp4：兩倍速，聲音也兩倍速但音調不變（atempo 不改變音調）
ffmpeg -y -i input.mp4 \
  -filter_complex "[0:v]setpts=PTS/2[v];[0:a]atempo=2[a]" \
  -map "[v]" -map "[a]" \
  -c:v libx264 -preset medium -crf 23 -pix_fmt yuv420p \
  -c:a aac -b:a 192k \
  fast.mp4
