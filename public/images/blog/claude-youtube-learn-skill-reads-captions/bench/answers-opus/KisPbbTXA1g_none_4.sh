#!/usr/bin/env bash
set -euo pipefail

# 1. web.mp4：H.264 High + yuv420p（8-bit，所有瀏覽器都支援）+ AAC，moov 移到檔頭以便邊下邊播
ffmpeg -y -i input.mov \
  -c:v libx264 -profile:v high -level 4.0 -pix_fmt yuv420p -preset medium -crf 20 \
  -c:a aac -b:a 160k -ac 2 \
  -movflags +faststart \
  web.mp4

# 2. clip.mp4：第 4～9 秒，串流複製不重編碼（起點會對齊到前一個關鍵影格）
ffmpeg -y -ss 4 -i input.mp4 -t 5 -map 0 -c copy -avoid_negative_ts make_zero clip.mp4

# 3. exact.mp4：第 4～9 秒，重新編碼，影格精準（5 秒 x 30fps = 150 格）
ffmpeg -y -ss 4 -i input.mp4 -t 5 \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -frames:v 150 \
  -c:a aac -b:a 160k \
  -movflags +faststart \
  exact.mp4

# 4. small.mp4：畫面以較高 CRF 重壓，聲音直接複製
ffmpeg -y -i input.mp4 -map 0:v:0 -map 0:a:0 \
  -c:v libx264 -preset slow -crf 30 -pix_fmt yuv420p \
  -c:a copy \
  -movflags +faststart \
  small.mp4

# 5. 480p.mp4：高 480、寬依比例（-2 確保為偶數）
ffmpeg -y -i input.mp4 -map 0:v:0 -map 0:a:0 \
  -vf "scale=-2:480" \
  -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p \
  -c:a copy \
  -movflags +faststart \
  480p.mp4

# 6. audio.m4a：只取音訊，原封不動
ffmpeg -y -i input.mp4 -map 0:a:0 -vn -c:a copy audio.m4a

# 7. silent.mp4：去掉音訊，畫面原封不動
ffmpeg -y -i input.mp4 -map 0:v:0 -an -c:v copy silent.mp4

# 8. clip.gif：第 4 秒起 4 秒、寬 480、12fps，用 palettegen/paletteuse 產生專屬色盤
ffmpeg -y -ss 4 -t 4 -i input.mp4 \
  -filter_complex "[0:v]fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=sierra2_4a" \
  -loop 0 \
  clip.gif

# 9. joined.mp4：concat demuxer 串接，不重編碼
printf "file '%s'\n" part1.mp4 part2.mp4 part3.mp4 > list.txt
ffmpeg -y -f concat -safe 0 -i list.txt -map 0 -c copy joined.mp4

# 10. fast.mp4：畫面 2 倍速，聲音用 atempo 2 倍速（保持音調）
ffmpeg -y -i input.mp4 \
  -filter_complex "[0:v]setpts=PTS/2[v];[0:a]atempo=2.0[a]" \
  -map "[v]" -map "[a]" \
  -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p \
  -c:a aac -b:a 160k \
  -movflags +faststart \
  fast.mp4
