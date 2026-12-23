#!/usr/bin/env bash
# 依 SKILL.md 的 FFmpeg 十個常用指令產出各檔案。僅使用 ffmpeg（清單檔以 printf 產生）。
set -euo pipefail

# 1. web.mp4：H.264 + yuv420p + AAC，faststart 讓檔案未下載完也能開始播放
ffmpeg -y -i input.mov -c:v libx264 -pix_fmt yuv420p -c:a aac -movflags +faststart web.mp4

# 2. clip.mp4：第 4 到第 9 秒（5 秒），不重新編碼（-ss/-t 放在 -i 前）
#    注意：copy 只能從關鍵影格開始，實際起點會落在 3 秒的關鍵影格。
ffmpeg -y -ss 4 -t 5 -i input.mp4 -c copy clip.mp4

# 3. exact.mp4：第 4 秒起精準 150 格（-ss 放在 -i 後以逐格精準解碼，重新編碼）
ffmpeg -y -i input.mp4 -ss 4 -t 5 -frames:v 150 -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac exact.mp4

# 4. small.mp4：CRF 28 壓縮畫面，音訊原封不動複製
ffmpeg -y -i input.mp4 -c:v libx264 -crf 28 -pix_fmt yuv420p -c:a copy small.mp4

# 5. 480p.mp4：高 480、寬自動維持比例（-2 取偶數）
ffmpeg -y -i input.mp4 -vf scale=-2:480 -c:v libx264 -crf 23 -pix_fmt yuv420p -c:a copy 480p.mp4

# 6. audio.m4a：取出原始 AAC 音訊，不重新編碼
ffmpeg -y -i input.mp4 -vn -c:a copy audio.m4a

# 7. silent.mp4：去掉音訊，畫面不重新編碼
ffmpeg -y -i input.mp4 -an -c:v copy silent.mp4

# 8. clip.gif：第 4 秒起 4 秒、寬 480、每秒 12 格，使用 palettegen/paletteuse 自訂色盤
ffmpeg -y -i input.mp4 -ss 4 -t 4 -an -filter_complex "[0:v]fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse" -loop 0 clip.gif

# 9. joined.mp4：part1、part2、part3 依序串接，不重新編碼
printf "file '%s'\n" part1.mp4 part2.mp4 part3.mp4 > list.txt
ffmpeg -y -f concat -safe 0 -i list.txt -c copy joined.mp4

# 10. fast.mp4：兩倍速，音訊以 atempo 加速且音調不變
ffmpeg -y -i input.mp4 -filter_complex "[0:v]setpts=PTS/2[v];[0:a]atempo=2[a]" -map "[v]" -map "[a]" -c:v libx264 -pix_fmt yuv420p -c:a aac fast.mp4
