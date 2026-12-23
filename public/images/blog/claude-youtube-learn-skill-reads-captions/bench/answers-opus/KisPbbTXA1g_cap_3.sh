#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"

# 1. 到處都能播的 MP4：H.264 + yuv420p（ProRes 10-bit 轉 8-bit 4:2:0）+ AAC + faststart
ffmpeg -y -i input.mov -c:v libx264 -pix_fmt yuv420p -c:a aac -movflags +faststart web.mp4

# 2. 不重新編碼的快速裁切（第 4～9 秒，實際從關鍵影格開始，靠 edit list 跳過）
ffmpeg -y -ss 4 -to 9 -i input.mp4 -c copy clip.mp4

# 3. 精準到影格的裁切（重新編碼，CRF 18，5 秒 x 30fps = 150 格）
ffmpeg -y -ss 4 -to 9 -i input.mp4 -c:v libx264 -crf 18 -pix_fmt yuv420p -c:a aac exact.mp4

# 4. 用 CRF 壓小，音訊原封不動
ffmpeg -y -i input.mp4 -c:v libx264 -crf 28 -pix_fmt yuv420p -c:a copy small.mp4

# 5. 縮成高 480，寬度自動取偶數
ffmpeg -y -i input.mp4 -vf scale=-2:480 -c:v libx264 -pix_fmt yuv420p -c:a copy 480p.mp4

# 6. 抽出音訊，逐位元複製
ffmpeg -y -i input.mp4 -vn -c:a copy audio.m4a

# 7. 移除音訊，畫面不動
ffmpeg -y -i input.mp4 -an -c:v copy silent.mp4

# 8. 高品質 GIF：第 4 秒起 4 秒，12fps、寬 480，palettegen/paletteuse 專屬色盤
ffmpeg -y -ss 4 -t 4 -i input.mp4 \
  -vf "fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse" \
  -an clip.gif

# 9. concat demuxer 接合，不重新編碼
printf "file '%s'\n" part1.mp4 part2.mp4 part3.mp4 > list.txt
ffmpeg -y -f concat -safe 0 -i list.txt -c copy joined.mp4

# 10. 兩倍速，音訊用 atempo 加速且音調不變
ffmpeg -y -i input.mp4 -vf "setpts=PTS/2" -af "atempo=2" -c:v libx264 -pix_fmt yuv420p -c:a aac fast.mp4
