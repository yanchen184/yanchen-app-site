#!/usr/bin/env bash
# gen-one.sh <id> [preview]：用 screenshot-to-code 的提示詞，讓 Claude Code（claude-opus-5-5）把 shots/<id>.png 轉成 out/<id>.html
set -euo pipefail
cd "$(dirname "$0")"
id="$1"; mode="${2:-single}"; od=out; [ "$mode" = preview ] && od=out-preview
mkdir -p "$od" runs shots-preview
shot="$(pwd -W 2>/dev/null || pwd)/shots/$id.png"
base="$(pwd -W 2>/dev/null || pwd)"
html="$base/$od/$id.html"
prompt="$(cat prompt/user.md)

## Tool mapping for this environment
- The screenshot is the image file at: $shot (open it with the Read tool).
- create_file = the Write tool. Write the full HTML to: $html
- edit_file = the Edit tool on that same path.
- extract_assets, generate_images, edit_images, remove_backgrounds and retrieve_option are not available."
tools="Read,Write,Edit"; allowed="Read,Write,Edit"
if [ "$mode" = preview ]; then
  prompt="$prompt
- screenshot_preview = run exactly this Bash command, then open the PNG with Read: python $base/preview.py $html $base/shots-preview/$id.png"
  tools="Read,Write,Edit,Bash"; allowed="Read,Write,Edit,Bash(python $base/preview.py:*)"
else
  prompt="$prompt
- screenshot_preview is not available."
fi
start=$(date +%s)
claude -p "$prompt" \
  --safe-mode --strict-mcp-config \
  --system-prompt "$(cat prompt/system.md)" \
  --model claude-opus-5-5 \
  --tools "$tools" --allowedTools "$allowed" \
  --output-format json < /dev/null > "runs/$id-$mode.json"
echo "$id done in $(( $(date +%s) - start ))s"
