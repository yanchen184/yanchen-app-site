#!/usr/bin/env bash
set -euo pipefail

# 1. web.mp4: H.264 8-bit yuv420p + AAC, moov atom 移到檔頭 (faststart) 以便邊下載邊播
ffmpeg -y -i input.mov \
  -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p -profile:v high -level:v 4.0 \
  -c:a aac -b:a 192k -ac 2 \
  -movflags +faststart \
  web.mp4

# 2. clip.mp4: 第 4~9 秒，不重新編碼（串流複製，起點會對齊到關鍵影格）
ffmpeg -y -ss 4 -i input.mp4 -t 5 -map 0 -c copy -avoid_negative_ts make_zero clip.mp4

# 3. exact.mp4: 第 4~9 秒，重新編碼以精準切格（5 秒 x 30fps = 150 格）
ffmpeg -y -ss 4 -i input.mp4 -t 5 \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -frames:v 150 \
  -c:a aac -b:a 192k \
  -movflags +faststart \
  exact.mp4

# 4. small.mp4: 提高 CRF 壓小畫面，聲音直接複製
ffmpeg -y -i input.mp4 \
  -c:v libx264 -preset slow -crf 30 -pix_fmt yuv420p \
  -c:a copy \
  -movflags +faststart \
  small.mp4

# 5. 480p.mp4: 高 480，寬度依比例（-2 確保為偶數）
ffmpeg -y -i input.mp4 \
  -vf "scale=-2:480" \
  -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p \
  -c:a copy \
  -movflags +faststart \
  480p.mp4

# 6. audio.m4a: 取出音訊，原封不動
ffmpeg -y -i input.mp4 -vn -map 0:a -c:a copy audio.m4a

# 7. silent.mp4: 去掉聲音，畫面原封不動
ffmpeg -y -i input.mp4 -an -map 0:v -c:v copy silent.mp4

# 8. clip.gif: 第 4 秒起 4 秒，寬 480、12fps，用自訂色盤 (palettegen + paletteuse)
ffmpeg -y -ss 4 -t 4 -i input.mp4 \
  -filter_complex "[0:v]fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle" \
  -an \
  clip.gif

# 9. joined.mp4: concat demuxer 串接，不重新編碼
printf "file '%s'\n" part1.mp4 part2.mp4 part3.mp4 > list.txt
ffmpeg -y -f concat -safe 0 -i list.txt -map 0 -c copy joined.mp4

# 10. fast.mp4: 畫面兩倍速 (setpts)，聲音兩倍速且音調不變 (atempo)
ffmpeg -y -i input.mp4 \
  -filter_complex "[0:v]setpts=PTS/2[v];[0:a]atempo=2.0[a]" \
  -map "[v]" -map "[a]" \
  -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p \
  -c:a aac -b:a 192k \
  -movflags +faststart \
  fast.mp4
