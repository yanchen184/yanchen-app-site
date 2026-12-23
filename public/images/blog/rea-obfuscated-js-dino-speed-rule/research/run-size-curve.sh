#!/usr/bin/env bash
# 打包 6 種大小的恐龍 bundle → REA 預設跑一次 → 大的 3 個再試「調高上限」與「AST 分塊」
set -u
cd "$(dirname "$0")"
B=node_modules/.bin
MANGLE='^(INITIAL_SPEED|ACCELERATION|MAX_SPEED|GRAVITY|JUMP_VELOCITY|GAP_COEFFICIENT|speed|distance|trex|vy|frames)$'
win() { (cd "$1" && (pwd -W 2>/dev/null || pwd)); }
page() { printf '<!DOCTYPE html><html><body><div id="score"></div>%s</body></html>' "$2" > "$1/index.html"; echo '{"name":"dino","version":"1.0.0"}' > "$1/package.json"; }
run() {  # $1 名稱 $2 目錄 $3... 額外旗標
  local name=$1 dir=$2; shift 2
  local s=$(date +%s.%N)
  $B/rea analyze-javascript-application "$(win "$dir")" "$@" --json > out-$name.json 2>/dev/null
  local t=$(python -c "print(round($(date +%s.%N)-$s,1))")
  echo "== $name ${t}s"
  python extract_rule.py out-$name.json | grep -E "^nodes=|RULE_FOUND"
}

for b in s0 dayjs marked lodashes chartjs openpgp; do
  entry=src/big-$b.js; [ $b = s0 ] && entry=src/main.js
  mkdir -p apps/$b/dist
  $B/esbuild $entry --bundle --minify --format=iife "--mangle-props=$MANGLE" --log-level=error --outfile=apps/$b/dist/bundle.min.js
  page apps/$b '<script src="dist/bundle.min.js"></script>'
  echo "$b $(wc -c < apps/$b/dist/bundle.min.js) bytes"
done

for b in s0 dayjs marked lodashes chartjs openpgp; do run $b apps/$b; done

for b in lodashes chartjs openpgp; do
  run raise-$b apps/$b --max-semantic-nodes-per-file 400000 --max-semantic-nodes 400000 \
    --max-semantic-unknowns-per-file 400000 --max-semantic-unknowns 400000 --max-heap-mb 4096
  rm -rf apps/chunk-$b && mkdir -p apps/chunk-$b/dist
  node chunk-bundle.mjs apps/$b/dist/bundle.min.js apps/chunk-$b/dist --max 50000
  page apps/chunk-$b "$(cd apps/chunk-$b && for f in dist/*.js; do printf '<script src="%s"></script>' $f; done)"
  run chunk-$b apps/chunk-$b
done
