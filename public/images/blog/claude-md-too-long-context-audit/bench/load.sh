#!/usr/bin/env bash
# 量每個資料夾在 --setting-sources project 下，一次 claude -p 的輸入 tokens（input+cache_creation+cache_read）
# 用法: bash load.sh <dir>...   輸出 TSV: dir  lines  bytes  total_input_tokens
for d in "$@"; do
  f="$d/CLAUDE.md"; l=0; b=0
  [ -f "$f" ] && l=$(wc -l < "$f") && b=$(wc -c < "$f")
  t=$(cd "$d" && claude -p --model haiku --output-format json --setting-sources project "reply OK" 2>/dev/null \
      | python -c "import json,sys;u=json.load(sys.stdin)['usage'];print(u['input_tokens']+u['cache_creation_input_tokens']+u['cache_read_input_tokens'])")
  printf '%s\t%s\t%s\t%s\n' "$(basename "$d")" "$l" "$b" "$t"
done
