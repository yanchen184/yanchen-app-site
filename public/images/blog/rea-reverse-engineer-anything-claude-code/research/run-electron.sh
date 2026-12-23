#!/usr/bin/env bash
# 產生 6 種變體 → 每種跑一次 REA → 用 score_electron.py 對 7 項已知答案評分
set -u
cd "$(dirname "$0")"
B=node_modules/.bin
P=fixtures/electron-plain
OBF="--string-array true --string-array-encoding base64 --string-array-threshold 1 --identifier-names-generator hexadecimal --seed 42"
HEAVY="--string-array true --string-array-encoding rc4 --string-array-threshold 1 --identifier-names-generator hexadecimal --seed 42 --split-strings true --split-strings-chunk-length 3 --control-flow-flattening true --control-flow-flattening-threshold 1 --transform-object-keys true"

for v in min obf obfheavy obf-webcrack obfheavy-webcrack; do
  mkdir -p fixtures/electron-$v
  cp $P/index.html $P/package.json fixtures/electron-$v/
done
for f in main preload; do
  $B/esbuild $P/$f.js --bundle --minify --format=cjs --platform=node --external:electron --log-level=error --outfile=fixtures/electron-min/$f.js
done
$B/esbuild $P/renderer.js --minify --log-level=error --outfile=fixtures/electron-min/renderer.js
for f in main preload renderer; do
  $B/javascript-obfuscator $P/$f.js --output fixtures/electron-obf/$f.js $OBF > /dev/null
  $B/javascript-obfuscator $P/$f.js --output fixtures/electron-obfheavy/$f.js $HEAVY > /dev/null
  $B/webcrack fixtures/electron-obf/$f.js > fixtures/electron-obf-webcrack/$f.js
  $B/webcrack fixtures/electron-obfheavy/$f.js > fixtures/electron-obfheavy-webcrack/$f.js
done

printf "%-20s %8s %8s %s\n" variant bytes seconds passed
for v in plain min obf obfheavy obf-webcrack obfheavy-webcrack; do
  d=fixtures/electron-$v
  bytes=$(cat $d/main.js $d/preload.js $d/renderer.js | wc -c)
  s=$(date +%s.%N)
  $B/rea analyze-javascript-application "$(cd $d && pwd -W 2>/dev/null || pwd)" --json > out-$v.json 2>/dev/null
  t=$(python -c "print(round($(date +%s.%N)-$s,1))")
  p=$(python score_electron.py out-$v.json | python -c "import json,sys;print(json.load(sys.stdin)['passed'],'/ 7')")
  printf "%-20s %8s %8s %s\n" $v $bytes $t "$p"
done
