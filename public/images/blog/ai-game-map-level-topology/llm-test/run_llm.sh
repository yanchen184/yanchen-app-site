#!/bin/bash
# 用法：bash run_llm.sh <count|topo> <編號>；把 prompt 加上 schema 丟給 claude -p，原始輸出存 out/<cond>_<i>.json
cond=$1; i=$2; mkdir -p out
S=schema.txt; [ "$cond" = plain ] && S=schema_plain.txt; cat prompt_$cond.txt $S | claude -p --model sonnet --output-format json --max-turns 1 > out/${cond}_$i.json 2> out/${cond}_$i.err
