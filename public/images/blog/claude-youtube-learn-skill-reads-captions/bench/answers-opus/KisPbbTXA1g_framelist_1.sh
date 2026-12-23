#!/usr/bin/env bash
set -e
cd "$(dirname "$0")"

# 1. 到處都能播的 MP4：H.264 + yuv420p + AAC + faststart
ffmpeg -y -i input.mov \
  -c:v libx264 \
  -pix_fmt yuv420p \
  -c:a aac \
  -movflags +faststart \
  web.mp4

# 2. 不重新編碼剪 4–9 秒（起點會落在前一個關鍵影格）
ffmpeg -y -ss 4 -to 9 -i input.mp4 \
  -c copy \
  clip.mp4

# 3. 逐格精準剪 4–9 秒（重新編碼，150 格）
ffmpeg -y -ss 4 -to 9 -i input.mp4 \
  -c:v libx264 -crf 18 \
  -c:a aac \
  exact.mp4

# 4. 用 CRF 壓小，聲音原封不動
ffmpeg -y -i input.mp4 \
  -c:v libx264 -crf 28 \
  -c:a copy \
  small.mp4

# 5. 縮成高 480，寬自動且為偶數
ffmpeg -y -i input.mp4 \
  -vf scale=-2:480 \
  -c:a copy \
  480p.mp4

# 6. 抽出音訊（不重新編碼）
ffmpeg -y -i input.mp4 \
  -vn \
  -c:a copy \
  audio.m4a

# 7. 移除音訊（畫面不重新編碼）
ffmpeg -y -i input.mp4 \
  -an \
  -c:v copy \
  silent.mp4

# 8. 專屬調色盤 GIF：第 4 秒起 4 秒、寬 480、12 fps
ffmpeg -y -ss 4 -t 4 -i input.mp4 -vf "
    fps=12, scale=480:-1:flags=lanczos,
    split [a][b];
    [a] palettegen [p];
    [b][p] paletteuse
  " clip.gif

# 9. concat demuxer 串接，不重新編碼
printf "file '%s'\n" \
  part1.mp4 part2.mp4 part3.mp4 > list.txt
ffmpeg -y -f concat -safe 0 -i list.txt \
  -c copy \
  joined.mp4

# 10. 兩倍速，音調不變
ffmpeg -y -i input.mp4 \
  -vf setpts=PTS/2 \
  -af atempo=2 \
  fast.mp4
