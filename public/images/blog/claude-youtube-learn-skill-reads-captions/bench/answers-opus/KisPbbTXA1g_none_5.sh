#!/usr/bin/env bash
set -euo pipefail

# 1. web.mp4: H.264 (8-bit yuv420p, High profile) + AAC, moov atom moved to the front (faststart)
ffmpeg -y -i input.mov \
  -c:v libx264 -preset medium -crf 20 -profile:v high -level:v 4.0 -pix_fmt yuv420p \
  -c:a aac -b:a 192k -ac 2 \
  -movflags +faststart \
  web.mp4

# 2. clip.mp4: seconds 4 to 9, stream copy (cuts snap to keyframes)
ffmpeg -y -ss 4 -i input.mp4 -t 5 -c copy -avoid_negative_ts make_zero clip.mp4

# 3. exact.mp4: seconds 4 to 9, frame-accurate (re-encode, exactly 150 frames)
ffmpeg -y -ss 4 -i input.mp4 -t 5 \
  -c:v libx264 -preset medium -crf 18 -pix_fmt yuv420p -frames:v 150 \
  -c:a aac -b:a 192k \
  -movflags +faststart \
  exact.mp4

# 4. small.mp4: much smaller video, audio copied untouched
ffmpeg -y -i input.mp4 \
  -c:v libx264 -preset slow -crf 30 -pix_fmt yuv420p \
  -c:a copy \
  -movflags +faststart \
  small.mp4

# 5. 480p.mp4: height 480, keep aspect ratio (width rounded to an even number)
ffmpeg -y -i input.mp4 \
  -vf "scale=-2:480" \
  -c:v libx264 -preset medium -crf 23 -pix_fmt yuv420p \
  -c:a copy \
  -movflags +faststart \
  480p.mp4

# 6. audio.m4a: extract audio untouched
ffmpeg -y -i input.mp4 -map 0:a:0 -vn -c:a copy audio.m4a

# 7. silent.mp4: drop audio, video copied untouched
ffmpeg -y -i input.mp4 -map 0:v:0 -an -c:v copy silent.mp4

# 8. clip.gif: 4 s from 4 s, width 480, 12 fps, palette generated from this clip
ffmpeg -y -ss 4 -t 4 -i input.mp4 \
  -filter_complex "[0:v]fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=sierra2_4a" \
  -loop 0 \
  clip.gif

# 9. joined.mp4: concatenate part1..3 without re-encoding (concat demuxer)
printf "file '%s'\n" part1.mp4 part2.mp4 part3.mp4 > list.txt
ffmpeg -y -f concat -safe 0 -i list.txt -c copy joined.mp4

# 10. fast.mp4: 2x speed, audio 2x speed with pitch preserved (atempo)
ffmpeg -y -i input.mp4 \
  -filter_complex "[0:v]setpts=PTS/2[v];[0:a]atempo=2.0[a]" \
  -map "[v]" -map "[a]" \
  -c:v libx264 -preset medium -crf 20 -pix_fmt yuv420p \
  -c:a aac -b:a 192k \
  -movflags +faststart \
  fast.mp4
