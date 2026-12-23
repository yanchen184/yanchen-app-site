#!/usr/bin/env bash
# 只使用 ffmpeg 產生以下檔案（需先備妥 input.mov、input.mp4、part1.mp4、part2.mp4、part3.mp4）
set -euo pipefail
cd "$(dirname "$0")"

# 1. web.mp4：input.mov -> 瀏覽器通用的 MP4
#    H.264 High / yuv420p（8-bit，瀏覽器通吃）、AAC 立體聲、faststart（moov 前置，可邊下載邊播）
ffmpeg -hide_banner -y -i input.mov \
  -c:v libx264 -preset medium -crf 20 -profile:v high -level 4.1 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -ac 2 \
  -movflags +faststart \
  web.mp4

# 2. clip.mp4：input.mp4 第 4 到第 9 秒，不重新編碼（stream copy）
#    注意：copy 只能從關鍵影格開始，input.mp4 的關鍵影格每 3 秒一個，
#    因此實際從第 3 秒（最近的關鍵影格）開始，到第 9 秒結束，長度 6 秒。
#    若要嚴格 4–9 秒，必須重新編碼（見 exact.mp4）。
ffmpeg -hide_banner -y -ss 3 -i input.mp4 -t 6 \
  -c copy -avoid_negative_ts make_zero \
  -movflags +faststart \
  clip.mp4

# 3. exact.mp4：input.mp4 第 4 秒起共 150 格（= 第 120 到 269 格，30fps），逐格精準
#    輸出端 -ss 會精準定位；-frames:v 150 限定剛好 150 格；音訊同步裁切
ffmpeg -hide_banner -y -i input.mp4 -ss 4 -frames:v 150 \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 192k \
  -af "asetpts=PTS-STARTPTS" \
  -movflags +faststart \
  exact.mp4

# 4. small.mp4：壓縮畫面（CRF 30、slow），聲音直接複製（原封不動）
ffmpeg -hide_banner -y -i input.mp4 \
  -c:v libx264 -preset slow -crf 30 -pix_fmt yuv420p \
  -c:a copy \
  -movflags +faststart \
  small.mp4

# 5. 480p.mp4：高度縮為 480，寬度依比例自動算（-2 保證為偶數）；聲音複製
ffmpeg -hide_banner -y -i input.mp4 \
  -vf "scale=-2:480" \
  -c:v libx264 -preset medium -crf 23 -pix_fmt yuv420p \
  -c:a copy \
  -movflags +faststart \
  480p.mp4

# 6. audio.m4a：取出 input.mp4 的聲音，原封不動（不解碼、不重新編碼）
ffmpeg -hide_banner -y -i input.mp4 -vn -c:a copy audio.m4a

# 7. silent.mp4：去掉聲音，畫面原封不動（stream copy）
ffmpeg -hide_banner -y -i input.mp4 -an -c:v copy silent.mp4

# 8. clip.gif：input.mp4 第 4 秒起 4 秒，寬 480、每秒 12 格
#    用 palettegen 針對這段影片產生專屬色盤（非通用色盤），paletteuse 套用
#    stats_mode=diff 減少雜點；dither=sierra2_4a 讓漸層較平滑；-loop 0 無限循環
ffmpeg -hide_banner -y -ss 4 -t 4 -i input.mp4 \
  -filter_complex "[0:v]fps=12,scale=480:-1:flags=lanczos,split[s0][s1];[s0]palettegen=stats_mode=diff[p];[s1][p]paletteuse=dither=sierra2_4a[out]" \
  -map "[out]" -loop 0 \
  clip.gif

# 9. joined.mp4：part1、part2、part3 依序接合，不重新編碼（concat demuxer）
printf "file '%s'\n" part1.mp4 part2.mp4 part3.mp4 > list.txt
ffmpeg -hide_banner -y -f concat -safe 0 -i list.txt \
  -c copy \
  -movflags +faststart \
  joined.mp4
rm -f list.txt

# 10. fast.mp4：兩倍速；影像 setpts=0.5*PTS；聲音 atempo=2.0（音調不變）
ffmpeg -hide_banner -y -i input.mp4 \
  -filter_complex "[0:v]setpts=0.5*PTS[v];[0:a]atempo=2.0[a]" \
  -map "[v]" -map "[a]" \
  -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p \
  -c:a aac -b:a 192k \
  -movflags +faststart \
  fast.mp4
