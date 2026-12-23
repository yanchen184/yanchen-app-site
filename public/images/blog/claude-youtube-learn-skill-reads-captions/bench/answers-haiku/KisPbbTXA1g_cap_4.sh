#!/usr/bin/env bash
# FFmpeg 常用 10 個操作（依 SKILL.md）。只使用 ffmpeg 與 shell 內建指令。
# 在包含 input.mov / input.mp4 / part1-3.mp4 的資料夾中執行。
set -euo pipefail

# 1. web.mp4：ProRes -> H.264 + yuv420p + AAC，faststart 讓邊下載邊播
ffmpeg -y -i input.mov \
  -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p \
  -c:a aac -b:a 192k \
  -movflags +faststart web.mp4

# 2. clip.mp4：第 4 到第 9 秒，不重新編碼（copy 只能從關鍵影格開始，
#    input.mp4 關鍵影格每 3 秒一個，實際起點會是第 3 秒）
ffmpeg -y -ss 4 -to 9 -i input.mp4 \
  -c copy -avoid_negative_ts make_zero clip.mp4

# 3. exact.mp4：第 4 到第 9 秒，逐格精準（frame 120 到 269，共 150 格；
#    音訊用 atrim 對齊 4–9 秒）
ffmpeg -y -i input.mp4 \
  -vf "trim=start_frame=120:end_frame=270,setpts=PTS-STARTPTS" \
  -af "atrim=start=4:end=9,asetpts=PTS-STARTPTS" \
  -c:v libx264 -crf 18 -pix_fmt yuv420p \
  -c:a aac -movflags +faststart exact.mp4

# 4. small.mp4：CRF 28 壓小畫面，聲音原封不動（copy）
ffmpeg -y -i input.mp4 \
  -c:v libx264 -crf 28 -preset medium \
  -c:a copy small.mp4

# 5. 480p.mp4：高 480、寬依比例自動（-2 取偶數），聲音原樣
ffmpeg -y -i input.mp4 \
  -vf "scale=-2:480" \
  -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p \
  -c:a copy 480p.mp4

# 6. audio.m4a：取出聲音，原封不動（AAC copy）
ffmpeg -y -i input.mp4 -vn -c:a copy audio.m4a

# 7. silent.mp4：去掉聲音，畫面原封不動（video copy）
ffmpeg -y -i input.mp4 -an -c:v copy silent.mp4

# 8. clip.gif：第 4 秒起 4 秒，寬 480、12 fps，使用專屬調色盤（palettegen/paletteuse）
ffmpeg -y -i input.mp4 -ss 4 -t 4 -an \
  -filter_complex "[0:v]fps=12,scale=480:-2:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=sierra2_4a" \
  clip.gif

# 9. joined.mp4：part1–3 依序串接，不重新編碼（concat demuxer）
printf "file '%s'\n" part1.mp4 part2.mp4 part3.mp4 > list.txt
ffmpeg -y -f concat -safe 0 -i list.txt -c copy joined.mp4
rm -f list.txt

# 10. fast.mp4：兩倍速，聲音同步兩倍速且音調不變（atempo=2）
ffmpeg -y -i input.mp4 \
  -filter_complex "[0:v]setpts=PTS/2[v];[0:a]atempo=2[a]" \
  -map "[v]" -map "[a]" \
  -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p \
  -c:a aac fast.mp4
