#!/bin/bash
# 用法：bash run_llm.sh <count|plain|topo> <編號>；從 prompts.json 取該組提示詞加格式說明丟給 claude -p，原始輸出存 out/<cond>_<i>.json
cond=$1; i=$2; mkdir -p out
python -c "import json,sys; d=json.load(open('prompts.json',encoding='utf-8')); sys.stdout.buffer.write((d['prompts'][sys.argv[1]] + d['schemas'][sys.argv[1]]).encode('utf-8'))" "$cond" \
  | claude -p --model sonnet --output-format json --max-turns 1 > out/${cond}_$i.json 2> out/${cond}_$i.err
