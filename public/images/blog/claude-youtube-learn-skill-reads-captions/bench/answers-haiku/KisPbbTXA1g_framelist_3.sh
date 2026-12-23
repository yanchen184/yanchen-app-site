#!/usr/bin/env bash
# 依 SKILL.md 的 ffmpeg 十個常用指令範本產出 10 個檔案。
# 只使用 ffmpeg（清單檔用 printf 產生）。需在含 input.mov / input.mp4 / part1-3.mp4 的資料夾執行。
set -e

# 1. web.mp4：H.264 + yuv420p + AAC，moov 放檔頭（faststart），可邊下載邊播
ffmpeg -y -i input.mov \
  -c:v libx264 \
  -pix_fmt yuv420p \
  -c:a aac \
  -movflags +faststart \
  web.mp4

# 2. clip.mp4：第 4–9 秒，不重新編碼（copy 只能從關鍵影格開始，見下方說明）
ffmpeg -y -ss 4 -to 9 -i input.mp4 \
  -c copy \
  clip.mp4

# 3. exact.mp4：第 4–9 秒，重新編碼，精準為 150 格
ffmpeg -y -ss 4 -to 9 -i input.mp4 \
  -c:v libx264 -crf 18 \
  -c:a aac \
  exact.mp4

# 4. small.mp4：CRF 28 壓縮影像，音訊原封不動複製
ffmpeg -y -i input.mp4 \
  -c:v libx264 -crf 28 \
  -c:a copy \
  small.mp4

# 5. 480p.mp4：高 480、寬依比例（-2 取偶數），音訊原封不動
ffmpeg -y -i input.mp4 \
  -vf scale=-2:480 \
  -c:a copy \
  480p.mp4

# 6. audio.m4a：取出音訊，原封不動（input.mp4 的音訊為 AAC）
ffmpeg -y -i input.mp4 \
  -vn \
  -c:a copy \
  audio.m4a

# 7. silent.mp4：去掉音訊，影像原封不動
ffmpeg -y -i input.mp4 \
  -an \
  -c:v copy \
  silent.mp4

# 8. clip.gif：第 4 秒起 4 秒、寬 480、12 fps，使用片段專屬調色盤（palettegen / paletteuse）
ffmpeg -y -ss 4 -t 4 -i input.mp4 \
  -vf "fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse" \
  clip.gif

# 9. joined.mp4：part1、part2、part3 依序串接，不重新編碼
printf "file '%s'\n" part1.mp4 part2.mp4 part3.mp4 > list.txt
ffmpeg -y -f concat -safe 0 -i list.txt \
  -c copy \
  joined.mp4

# 10. fast.mp4：兩倍速，影像 setpts、音訊 atempo（音調不變）
ffmpeg -y -i input.mp4 \
  -vf "setpts=PTS/2" \
  -af "atempo=2" \
  -c:v libx264 \
  -c:a aac \
  fast.mp4

# 註：clip.mp4 因為使用 -c copy，輸出會從 -ss 之前最近的關鍵影格（約第 3 秒）開始，
#     長度約 6 秒、約 182 格，而不是精準的 150 格。要精準請用 exact.mp4。
