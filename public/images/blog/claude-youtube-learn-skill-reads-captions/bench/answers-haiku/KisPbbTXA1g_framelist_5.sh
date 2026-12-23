#!/usr/bin/env bash
# 依 SKILL.md 的 ffmpeg 指令產出 10 個檔案。只使用 ffmpeg（清單檔以 printf 產生）。
set -euo pipefail

# 1. web.mp4：H.264 + yuv420p + AAC，faststart 讓檔案可邊下載邊播
ffmpeg -y -i input.mov \
  -c:v libx264 -preset medium -crf 20 \
  -pix_fmt yuv420p -profile:v high \
  -c:a aac -b:a 192k \
  -movflags +faststart \
  web.mp4

# 2. clip.mp4：第 4 到 9 秒，不重新編碼（copy 只能從關鍵影格開始，實際起點可能提早，見 SKILL.md 步驟 2）
ffmpeg -y -ss 4 -to 9 -i input.mp4 \
  -c copy \
  -avoid_negative_ts make_zero \
  clip.mp4

# 3. exact.mp4：第 4 到 9 秒，逐格精準重新編碼，應為 150 格（5 秒 x 30fps）
ffmpeg -y -ss 4 -to 9 -i input.mp4 \
  -c:v libx264 -crf 18 -pix_fmt yuv420p \
  -c:a aac \
  -avoid_negative_ts make_zero \
  exact.mp4

# 4. small.mp4：CRF 28 重新壓縮影像，聲音 copy 原封不動
ffmpeg -y -i input.mp4 \
  -c:v libx264 -crf 28 \
  -c:a copy \
  small.mp4

# 5. 480p.mp4：高 480，寬自動取偶數（854x480），聲音 copy
ffmpeg -y -i input.mp4 \
  -vf scale=-2:480 \
  -c:v libx264 -crf 20 -pix_fmt yuv420p \
  -c:a copy \
  480p.mp4

# 6. audio.m4a：取出聲音，逐位元複製（來源為 AAC，故用 .m4a）
ffmpeg -y -i input.mp4 \
  -vn \
  -c:a copy \
  audio.m4a

# 7. silent.mp4：去掉聲音，影像 copy 不動
ffmpeg -y -i input.mp4 \
  -an \
  -c:v copy \
  silent.mp4

# 8. clip.gif：第 4 秒起 4 秒、寬 480、12 fps，使用 palettegen/paletteuse 專屬色盤
ffmpeg -y -ss 4 -t 4 -i input.mp4 \
  -filter_complex "fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=sierra2_4a" \
  clip.gif

# 9. joined.mp4：part1、part2、part3 依序串接，不重新編碼
printf "file '%s'\n" part1.mp4 part2.mp4 part3.mp4 > list.txt
ffmpeg -y -f concat -safe 0 -i list.txt \
  -c copy \
  joined.mp4

# 10. fast.mp4：兩倍速，影像 setpts，聲音 atempo（音調不變）
ffmpeg -y -i input.mp4 \
  -filter_complex "[0:v]setpts=PTS/2[v];[0:a]atempo=2[a]" \
  -map "[v]" -map "[a]" \
  -c:v libx264 -crf 20 -pix_fmt yuv420p \
  -c:a aac \
  fast.mp4
