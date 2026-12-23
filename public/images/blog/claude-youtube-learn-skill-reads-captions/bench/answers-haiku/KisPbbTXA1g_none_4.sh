#!/usr/bin/env bash
# 只使用 ffmpeg（清單檔用 printf 產生）。在含有 input.mov / input.mp4 / part1~3.mp4 的資料夾中執行。
set -e

# 1. web.mp4：ProRes 10-bit -> H.264 8-bit yuv420p（瀏覽器相容）+ AAC，faststart 讓 moov 置頂以便邊下載邊播
ffmpeg -hide_banner -y -i input.mov \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 192k \
  -movflags +faststart \
  web.mp4

# 2. clip.mp4：不重新編碼（-c copy）只能從關鍵影格切，input.mp4 關鍵影格在 0/3/6/9 秒，
#    因此最接近且不早於第 4 秒的可切點是第 3 秒。這裡輸出第 3~9 秒（6 秒），包含第 4~9 秒的全部內容。
#    若要嚴格第 4 秒起的精確影格，請看 exact.mp4。
ffmpeg -hide_banner -y -ss 3 -i input.mp4 -t 6 \
  -map 0 -c copy \
  -avoid_negative_ts make_zero \
  clip.mp4

# 3. exact.mp4：精確到第 4 秒第 0 格起，共 150 格（5 秒 x 30fps）。輸出端 -ss 確保逐格精準。
ffmpeg -hide_banner -y -i input.mp4 \
  -ss 4 -frames:v 150 \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 192k \
  exact.mp4

# 4. small.mp4：提高 CRF 重新壓縮影像，聲音直接複製（-c:a copy）
ffmpeg -hide_banner -y -i input.mp4 \
  -c:v libx264 -preset slow -crf 28 -pix_fmt yuv420p \
  -c:a copy \
  -movflags +faststart \
  small.mp4

# 5. 480p.mp4：高縮為 480，寬度依比例自動算並取偶數（-2）
ffmpeg -hide_banner -y -i input.mp4 \
  -vf "scale=-2:480" \
  -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p \
  -c:a copy \
  -movflags +faststart \
  480p.mp4

# 6. audio.m4a：取出聲音，原封不動複製（不解碼、不重新編碼）
ffmpeg -hide_banner -y -i input.mp4 -vn -c:a copy audio.m4a

# 7. silent.mp4：去掉聲音，畫面原封不動複製
ffmpeg -hide_banner -y -i input.mp4 -an -c:v copy silent.mp4

# 8. clip.gif：第 4 秒起 4 秒、寬 480、12 fps。
#    用 split 在同一張濾鏡圖內由此片段自己產生色盤（palettegen），再以 dither=none 套用，
#    不使用通用色盤，也不加抖動雜點。單次執行、不產生暫存檔。
ffmpeg -hide_banner -y -ss 4 -t 4 -i input.mp4 \
  -filter_complex "[0:v]fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=full[p];[b][p]paletteuse=dither=none" \
  -an \
  clip.gif

# 9. joined.mp4：用 concat 清單依序接起 part1~3，不重新編碼
printf "file '%s'\n" part1.mp4 part2.mp4 part3.mp4 > list.txt
ffmpeg -hide_banner -y -f concat -safe 0 -i list.txt \
  -map 0 -c copy \
  -movflags +faststart \
  joined.mp4

# 10. fast.mp4：兩倍速。影像 setpts=0.5*PTS；聲音 atempo=2.0 調速且保持音調不變
ffmpeg -hide_banner -y -i input.mp4 \
  -filter_complex "[0:v]setpts=0.5*PTS[v];[0:a]atempo=2.0[a]" \
  -map "[v]" -map "[a]" \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 192k \
  -movflags +faststart \
  fast.mp4
