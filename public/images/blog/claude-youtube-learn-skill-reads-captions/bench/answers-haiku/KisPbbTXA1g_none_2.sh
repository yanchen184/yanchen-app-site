#!/usr/bin/env bash
# 只使用 ffmpeg 完成以下 10 項輸出（清單檔由 printf 產生）。
set -euo pipefail

# 1. web.mp4：input.mov（ProRes）→ 通用 H.264/AAC MP4，faststart 讓邊下載邊播
ffmpeg -y -i input.mov \
  -c:v libx264 -preset medium -crf 20 -profile:v high -level 4.1 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -ar 48000 \
  -movflags +faststart \
  web.mp4

# 2. clip.mp4：input.mp4 第 4–9 秒，不重新編碼（-c copy 只能從關鍵影格切，
#    input.mp4 關鍵影格每 3 秒一個，因此實際起點為第 3 秒的關鍵影格）
ffmpeg -y -i input.mp4 -ss 3 -to 9 \
  -c copy -avoid_negative_ts make_zero \
  -movflags +faststart \
  clip.mp4

# 3. exact.mp4：input.mp4 第 4–9 秒，逐格精準（重新編碼；正好 150 格）
ffmpeg -y -i input.mp4 -ss 4 -t 5 -frames:v 150 \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 192k \
  -movflags +faststart \
  exact.mp4

# 4. small.mp4：明顯變小，聲音原封不動（音訊 copy）
ffmpeg -y -i input.mp4 \
  -c:v libx264 -preset slow -crf 30 -pix_fmt yuv420p \
  -c:a copy \
  -movflags +faststart \
  small.mp4

# 5. 480p.mp4：高 480、寬度依比例（-2 確保寬為偶數）
ffmpeg -y -i input.mp4 \
  -vf "scale=-2:480" \
  -c:v libx264 -preset medium -crf 23 -pix_fmt yuv420p \
  -c:a copy \
  -movflags +faststart \
  480p.mp4

# 6. audio.m4a：取出聲音，原封不動（音訊 copy，不解碼）
ffmpeg -y -i input.mp4 -vn -c:a copy audio.m4a

# 7. silent.mp4：去掉聲音，畫面原封不動（影像 copy）
ffmpeg -y -i input.mp4 -an -c:v copy -movflags +faststart silent.mp4

# 8. clip.gif：第 4 秒起 4 秒、寬 480、12 fps；色盤由影片本身產生（palettegen），
#    不用通用色盤；dither=none 避免雜點
ffmpeg -y -i input.mp4 -ss 4 -t 4 \
  -filter_complex "[0:v]fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=none" \
  -loop 0 \
  clip.gif

# 9. joined.mp4：part1、part2、part3 依序接合，不重新編碼（concat demuxer）
printf "file '%s'\n" part1.mp4 part2.mp4 part3.mp4 > concat_list.txt
ffmpeg -y -f concat -safe 0 -i concat_list.txt \
  -c copy -movflags +faststart \
  joined.mp4

# 10. fast.mp4：兩倍速；影像 setpts 減半、聲音 atempo=2.0 保持音調
ffmpeg -y -i input.mp4 \
  -filter_complex "[0:v]setpts=0.5*PTS[v];[0:a]atempo=2.0[a]" \
  -map "[v]" -map "[a]" \
  -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p \
  -c:a aac -b:a 192k \
  -movflags +faststart \
  fast.mp4
