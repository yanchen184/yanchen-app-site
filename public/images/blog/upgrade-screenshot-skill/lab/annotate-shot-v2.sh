#!/usr/bin/env bash
# annotate-shot-v2.sh：開頁、等畫面穩定、畫標註、截圖，並確認每個標註都在圖上。
# 用法：annotate-shot-v2.sh <url> <out.png> '<annotateMulti 的 JSON 陣列>'
# 需要：agent-browser、node、同目錄的 annotate.js（app-screenshots skill 的 references/annotate.js）
# 結束碼：0 全部標註都在；1 有 selector 找不到；2 截圖時標註層不見或數量不對
set -euo pipefail
URL="${1:?need url}"; OUT="${2:?need output png}"; ITEMS="${3:?need items json}"
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
SETTLE_MS="${SETTLE_MS:-1500}"
export AGENT_BROWSER_SESSION="annot-$$-$RANDOM"
trap 'agent-browser close >/dev/null 2>&1 || true' EXIT

WANT="$(node -e 'process.stdout.write(String(JSON.parse(process.argv[1]).length))' "$ITEMS")"
draw="$( { cat "$HERE/annotate.js"; printf '\nannotateMulti(%s);' "$ITEMS"; } | base64 | tr -d '\n')"
# 標籤編號的圓點數＝實際畫出的標註數
check="$(printf '%s' "'LAYER=' + !!document.getElementById('__annotations') + ' TEXTS=' + document.querySelectorAll('#__ann_svg text').length" | base64 | tr -d '\n')"

rm -f "$OUT"
LOG="$(agent-browser batch --bail "open $URL" "wait $SETTLE_MS" "eval -b $draw" "screenshot $OUT" "eval -b $check" 2>&1)" || { echo "$LOG" >&2; exit 2; }
if grep -qi 'FAILED' <<<"$LOG"; then echo "selector 找不到：" >&2; grep -i 'FAILED' <<<"$LOG" >&2; rm -f "$OUT"; exit 1; fi
TEXTS="$(sed -n 's/.*LAYER=true TEXTS=\([0-9]*\).*/\1/p' <<<"$LOG" | tail -1)"
if [ -z "$TEXTS" ] || [ "$TEXTS" -lt "$WANT" ]; then echo "截圖後標註層不見或數量不足（要 $WANT，圖上 ${TEXTS:-0}）" >&2; rm -f "$OUT"; exit 2; fi
echo "OK $OUT（$WANT 個標註）"
