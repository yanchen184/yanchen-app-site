#!/usr/bin/env bash
# 只使用 ffmpeg（清單檔以 printf 產生）。依序產出 10 個檔案。
set -euo pipefail

# 1. web.mp4：ProRes 422 10-bit -> H.264 8-bit 4:2:0 + AAC 立體聲，
#    moov atom 前置（+faststart）以便邊下載邊播放。
ffmpeg -y -i input.mov \
  -c:v libx264 -preset medium -crf 20 -profile:v high -pix_fmt yuv420p \
  -c:a aac -b:a 192k -ac 2 \
  -movflags +faststart web.mp4

# 2. clip.mp4：第 4 到第 9 秒，不重新編碼（-c copy）。
#    注意：串流複製只能從關鍵影格開始切，input.mp4 關鍵影格每 3 秒一個，
#    因此實際起點會是 3.000 秒（前面多出約 1 秒）。要精準請看 exact.mp4。
ffmpeg -y -ss 4 -to 9 -i input.mp4 \
  -c copy -avoid_negative_ts make_zero \
  clip.mp4

# 3. exact.mp4：第 4 到第 9 秒，逐格精準（150 格）。
#    影格索引 120（=4 秒 × 30fps）到 270（不含）= 150 格；
#    音訊以 atrim 精準裁切 4~9 秒。需重新編碼。
ffmpeg -y -i input.mp4 \
  -filter_complex "[0:v:0]trim=start_frame=120:end_frame=270,setpts=PTS-STARTPTS[v];[0:a:0]atrim=start=4:end=9,asetpts=PTS-STARTPTS[a]" \
  -map "[v]" -map "[a]" \
  -c:v libx264 -preset slow -crf 18 -pix_fmt yuv420p \
  -c:a aac -b:a 192k \
  -movflags +faststart exact.mp4

# 4. small.mp4：畫面重新壓縮（CRF 28）明顯變小，聲音原封不動（-c:a copy）。
ffmpeg -y -i input.mp4 \
  -c:v libx264 -preset slow -crf 28 -pix_fmt yuv420p \
  -c:a copy \
  -movflags +faststart small.mp4

# 5. 480p.mp4：高度 480，寬度依比例自動計算（-2 確保為偶數）。聲音原封不動。
ffmpeg -y -i input.mp4 \
  -vf "scale=-2:480" \
  -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p \
  -c:a copy \
  -movflags +faststart 480p.mp4

# 6. audio.m4a：取出聲音，不重新編碼。
ffmpeg -y -i input.mp4 -vn -c:a copy audio.m4a

# 7. silent.mp4：去掉聲音，畫面不重新編碼。
ffmpeg -y -i input.mp4 -an -c:v copy silent.mp4

# 8. clip.gif：第 4 秒起 4 秒、寬 480、每秒 12 格。
#    調色盤由這段影片自己產生（stats_mode=full），不用通用色盤；
#    dither=sierra2_4a 可減少雜點。
ffmpeg -y -ss 4 -t 4 -i input.mp4 \
  -filter_complex "[0:v]fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=full:max_colors=256[p];[b][p]paletteuse=dither=sierra2_4a" \
  clip.gif

# 9. joined.mp4：part1、part2、part3 依序接起來，不重新編碼。
#    清單檔以 printf 產生，使用 concat demuxer + -c copy。
printf "file '%s'\n" part1.mp4 part2.mp4 part3.mp4 > list.txt
ffmpeg -y -f concat -safe 0 -i list.txt \
  -c copy -movflags +faststart joined.mp4

# 10. fast.mp4：兩倍速。影像 setpts 減半；聲音用 atempo=2.0 加速且音調不變。
ffmpeg -y -i input.mp4 \
  -filter_complex "[0:v:0]setpts=0.5*PTS[v];[0:a:0]atempo=2.0[a]" \
  -map "[v]" -map "[a]" \
  -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p \
  -c:a aac -b:a 192k \
  -movflags +faststart fast.mp4
