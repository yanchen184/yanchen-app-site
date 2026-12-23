#!/usr/bin/env bash
set -euo pipefail

# 1. web.mp4: H.264 + yuv420p 8-bit (max compatibility) + AAC, moov atom at front for progressive playback
ffmpeg -y -i input.mov \
  -c:v libx264 -profile:v high -level 4.0 -pix_fmt yuv420p -crf 23 -preset medium \
  -c:a aac -b:a 128k -ac 2 \
  -movflags +faststart \
  web.mp4

# 2. clip.mp4: 4s-9s, stream copy (cut snaps to keyframes)
ffmpeg -y -ss 4 -i input.mp4 -t 5 -c copy -avoid_negative_ts make_zero clip.mp4

# 3. exact.mp4: 4s-9s, frame-accurate (re-encode), exactly 150 frames
ffmpeg -y -ss 4 -i input.mp4 -t 5 \
  -c:v libx264 -crf 18 -preset medium -pix_fmt yuv420p -frames:v 150 \
  -c:a aac -b:a 128k \
  -movflags +faststart \
  exact.mp4

# 4. small.mp4: re-encode video at higher CRF, copy audio untouched
ffmpeg -y -i input.mp4 \
  -c:v libx264 -crf 30 -preset slow -pix_fmt yuv420p \
  -c:a copy \
  -movflags +faststart \
  small.mp4

# 5. 480p.mp4: height 480, keep aspect ratio (width rounded to even)
ffmpeg -y -i input.mp4 \
  -vf "scale=-2:480" \
  -c:v libx264 -crf 23 -preset medium -pix_fmt yuv420p \
  -c:a copy \
  -movflags +faststart \
  480p.mp4

# 6. audio.m4a: extract audio untouched
ffmpeg -y -i input.mp4 -vn -c:a copy audio.m4a

# 7. silent.mp4: drop audio, copy video untouched
ffmpeg -y -i input.mp4 -an -c:v copy silent.mp4

# 8. clip.gif: from 4s for 4s, width 480, 12 fps, custom palette
ffmpeg -y -ss 4 -t 4 -i input.mp4 \
  -filter_complex "[0:v]fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:bayer_scale=5:diff_mode=rectangle" \
  -loop 0 \
  clip.gif

# 9. joined.mp4: concat demuxer, stream copy
printf "file '%s'\n" part1.mp4 part2.mp4 part3.mp4 > list.txt
ffmpeg -y -f concat -safe 0 -i list.txt -c copy joined.mp4

# 10. fast.mp4: 2x speed, audio 2x with pitch preserved (atempo)
ffmpeg -y -i input.mp4 \
  -filter_complex "[0:v]setpts=PTS/2[v];[0:a]atempo=2.0[a]" \
  -map "[v]" -map "[a]" \
  -c:v libx264 -crf 23 -preset medium -pix_fmt yuv420p \
  -c:a aac -b:a 128k \
  -movflags +faststart \
  fast.mp4
