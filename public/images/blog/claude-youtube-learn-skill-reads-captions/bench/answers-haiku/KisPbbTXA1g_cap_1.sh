#!/usr/bin/env bash
# 依 SKILL.md 的 10 個 FFmpeg 常用操作產生輸出檔。
# 只使用 ffmpeg（清單檔以 printf 產生）。需在含有輸入檔的資料夾中執行。
set -euo pipefail

# 1. 相容性最高的 MP4：H.264 + yuv420p + AAC，faststart 讓檔頭索引在前面
ffmpeg -y -hide_banner -i input.mov \
  -c:v libx264 -pix_fmt yuv420p \
  -c:a aac -b:a 192k \
  -movflags +faststart \
  web.mp4

# 2. 第 4 到第 9 秒，不重新編碼（-c copy 只能從關鍵影格切，起點可能提前到第 3 秒）
ffmpeg -y -hide_banner -ss 4 -to 9 -i input.mp4 \
  -c copy \
  clip.mp4

# 3. 第 4 到第 9 秒，逐格精準：重新編碼並限制為 150 格（5 秒 × 30fps）
ffmpeg -y -hide_banner -ss 4 -i input.mp4 \
  -t 5 -frames:v 150 \
  -c:v libx264 -crf 18 -pix_fmt yuv420p \
  -c:a aac \
  exact.mp4

# 4. 明顯更小：CRF 28 重新壓縮畫面，聲音 -c:a copy 原封不動
ffmpeg -y -hide_banner -i input.mp4 \
  -c:v libx264 -crf 28 \
  -c:a copy \
  small.mp4

# 5. 高度縮為 480，寬度依比例自動算（-2 取偶數，H.264 才接受）
ffmpeg -y -hide_banner -i input.mp4 \
  -vf "scale=-2:480" \
  -c:v libx264 -crf 23 -pix_fmt yuv420p \
  -c:a copy \
  480p.mp4

# 6. 取出聲音，原封不動（MP4 內為 AAC，故存成 .m4a）
ffmpeg -y -hide_banner -i input.mp4 \
  -vn -c:a copy \
  audio.m4a

# 7. 去掉聲音，畫面原封不動
ffmpeg -y -hide_banner -i input.mp4 \
  -an -c:v copy \
  silent.mp4

# 8. GIF：第 4 秒起共 4 秒，寬 480、每秒 12 格，使用 palettegen 針對此片段產生專屬調色盤
ffmpeg -y -hide_banner -ss 4 -t 4 -i input.mp4 \
  -filter_complex "[0:v]fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle" \
  clip.gif

# 9. 串接 part1、part2、part3，不重新編碼
#    清單檔以 printf 產生，格式為每行 file 'path'
printf "file '%s'\n" part1.mp4 part2.mp4 part3.mp4 > list.txt
ffmpeg -y -hide_banner -f concat -safe 0 -i list.txt \
  -c copy \
  joined.mp4

# 10. 兩倍速：影像 setpts=PTS/2，聲音 atempo=2（不變調）
ffmpeg -y -hide_banner -i input.mp4 \
  -filter_complex "[0:v]setpts=PTS/2[v];[0:a]atempo=2[a]" \
  -map "[v]" -map "[a]" \
  -c:v libx264 -crf 23 -pix_fmt yuv420p \
  -c:a aac \
  fast.mp4
