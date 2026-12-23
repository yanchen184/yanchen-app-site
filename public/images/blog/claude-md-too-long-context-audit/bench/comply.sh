#!/usr/bin/env bash
# 同一條規則放在不同長度／位置的 CLAUDE.md，跑 claude -p 看最後一行是不是 [A5]
# 用法: bash comply.sh <cond_dir> <runs_per_prompt>   輸出 TSV: cond  prompt_no  run  pass  input_tokens
d=$1; n=${2:-2}
P=("用兩句話解釋 git rebase 是什麼。" "列出三個 HTTP 狀態碼和意思。" "Python 的 list 和 tuple 差在哪？一段話回答。" "幫我想一個部落格文章標題，主題是備份。")
for i in "${!P[@]}"; do for r in $(seq 1 "$n"); do
  out=$(cd "$d" && claude -p --model haiku --output-format json --setting-sources project "${P[$i]}" 2>/dev/null)
  echo "$out" | python -c "
import json,sys
d=json.load(sys.stdin);u=d['usage'];res=d.get('result','').rstrip()
last=res.splitlines()[-1].strip() if res else ''
ok=int(last.strip('\`')=='[A5]')
print('\t'.join(map(str,['$(basename $d)',$i,$r,ok,u['input_tokens']+u['cache_creation_input_tokens']+u['cache_read_input_tokens']])))
"
done; done
