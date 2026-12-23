#!/usr/bin/env bash
# 用法：WABT=<wabt-1.0.42/bin 目錄> bash run-wasm.sh
set -eu
WABT="$(cd "$WABT" && pwd)"
cd "$(dirname "$0")/fixtures/wasm"
"$WABT/wat2wasm" dino.wat -o dino.wasm
"$WABT/wasm-strip" dino.wasm
wc -c dino.wasm
export REA_WABT_BIN_DIRECTORY="$(cd "$WABT" && pwd -W 2>/dev/null || pwd)"
here="$(pwd -W 2>/dev/null || pwd)"
../../node_modules/.bin/rea inspect-wasm-artifact "$here/dino.wasm" --glue-paths "$here/glue.js" --json > ../../out-wasm.json
python - <<'PY'
import json
wat = open('../../out-wasm.json', encoding='utf-8').read()
for needle in ['env', 'log_speed', '"a"', '"b"', '"c"', '=13', '=0.001', '=6', 'dino-runner v1']:
    print(f"{needle:>16}: {'found' if needle in wat else 'missing'}")
PY
