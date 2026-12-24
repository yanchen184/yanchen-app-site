#!/usr/bin/env bash
# 用法：在 ClaudeAnimationBase 資料夾裡執行 bash make-short.sh "一句故事"
set -euo pipefail
story=$1
claude -p "Read ANIMATION_GUIDE.md, then make a 5-second video (PROJECT.duration = 5, 2 shots) of: $story
Constraints:
- Do not use Clawd. Write the main character's drawing function yourself in src/scenes/my_video.js and swap the script tag in studio.html.
- This machine renders on CPU only. ALWAYS pass --soft-gl to render.mjs. Do NOT use watercolor washes: fill shapes with flat colour, ink lines are fine. Aim for under 3 seconds per frame at full size.
- Write STORYBOARD.md first. Review with contact sheets (max 8 frames each, --w=360); do at least 2 review rounds and append what you found and fixed each round to REVIEW.md.
- Do NOT render the final MP4. Stop when the scene is ready." \
  --model opus --allowedTools "Read,Write,Edit,Glob,Grep,Bash(node render.mjs:*),Bash(ls:*)"
node render.mjs --soft-gl --clip --fps=12 --out=out/video.mp4
