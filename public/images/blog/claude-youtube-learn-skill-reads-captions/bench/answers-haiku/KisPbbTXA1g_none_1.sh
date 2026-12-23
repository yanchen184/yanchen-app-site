#!/usr/bin/env bash
# 只使用 ffmpeg 完成以下 10 項輸出。
# 腳本會切換到自己所在的資料夾，讓相對路徑的輸入檔可以被找到。
set -euo pipefail
cd "$(dirname "$0")"

FF=(ffmpeg -hide_banner -y)

# 1. web.mp4：input.mov (ProRes 10-bit) → 瀏覽器相容的 H.264 (8-bit 4:2:0) + AAC
#    faststart 會把 moov 放到檔案開頭，下載未完成時也能開始播放。
"${FF[@]}" -i input.mov \
  -c:v libx264 -preset medium -crf 20 -profile:v high -pix_fmt yuv420p \
  -c:a aac -b:a 192k \
  -movflags +faststart \
  web.mp4

# 2. clip.mp4：input.mp4 第 4 秒起 5 秒，不重新編碼（stream copy）
#    注意：copy 只能從關鍵影格切入。input.mp4 的關鍵影格每 3 秒一個（0、3、6、9…），
#    第 4 秒不是關鍵影格，因此實際起點會落在前一個關鍵影格（約 3 秒）。
#    要精確到第 4 秒請使用 exact.mp4。
"${FF[@]}" -ss 4 -i input.mp4 -t 5 \
  -c copy -avoid_negative_ts make_zero \
  clip.mp4

# 3. exact.mp4：第 4 秒（第 120 格）起 150 格，逐格精確，需重新編碼
#    輸出端的 -ss 會解碼後逐格丟棄，確保從正確的那一格開始；-frames:v 150 限制為 150 格。
"${FF[@]}" -i input.mp4 -ss 4 -frames:v 150 -t 5 \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 192k \
  -movflags +faststart \
  exact.mp4

# 4. small.mp4：提高 CRF 壓縮畫面，聲音直接複製（原封不動）
"${FF[@]}" -i input.mp4 \
  -c:v libx264 -preset slow -crf 28 -pix_fmt yuv420p \
  -c:a copy \
  -movflags +faststart \
  small.mp4

# 5. 480p.mp4：高度縮為 480，寬度依比例自動計算（-2 保證為偶數）
"${FF[@]}" -i input.mp4 \
  -vf "scale=-2:480" \
  -c:v libx264 -preset medium -crf 23 -pix_fmt yuv420p \
  -c:a copy \
  -movflags +faststart \
  480p.mp4

# 6. audio.m4a：取出聲音，不重新編碼
"${FF[@]}" -i input.mp4 -vn -c:a copy audio.m4a

# 7. silent.mp4：去掉聲音，畫面直接複製
"${FF[@]}" -i input.mp4 -an -c:v copy silent.mp4

# 8. clip.gif：第 4 秒起 4 秒、寬 480、每秒 12 格
#    不使用通用色盤：先由這段影片自己產生調色盤（palettegen），再用 paletteuse 套用。
#    stats_mode=diff 只統計變化的像素，減少靜止區域的雜點；
#    sierra2_4a 抖動演算法在保留細節與避免色帶之間取得平衡。
"${FF[@]}" -ss 4 -t 4 -i input.mp4 -an \
  -filter_complex "[0:v]fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=sierra2_4a" \
  clip.gif

# 9. joined.mp4：用 concat 分離器依序接起 part1、part2、part3，不重新編碼
printf "file '%s'\n" part1.mp4 part2.mp4 part3.mp4 > list.txt
"${FF[@]}" -f concat -safe 0 -i list.txt -c copy -movflags +faststart joined.mp4
rm -f list.txt

# 10. fast.mp4：影像兩倍速（setpts），聲音兩倍速但音調不變（atempo）
"${FF[@]}" -i input.mp4 \
  -filter_complex "[0:v]setpts=0.5*PTS[v];[0:a]atempo=2.0[a]" \
  -map "[v]" -map "[a]" \
  -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p \
  -c:a aac -b:a 192k \
  -movflags +faststart \
  fast.mp4

echo "完成。"
