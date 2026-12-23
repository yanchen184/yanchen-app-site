#!/bin/bash
# Runs 8 structural tasks on hono with graphify CLI, codegraph CLI, and rg; saves each output.
cd /c/a9bench/repos/hono
G=/c/a9bench/.venv/Scripts/graphify.exe
O=/c/a9bench/a93/out; mkdir -p $O
export PYTHONIOENCODING=utf-8
t(){ id=$1; tool=$2; shift 2; s=$(date +%s%N); "$@" > $O/$id.$tool.txt 2>&1; e=$(( ($(date +%s%N)-s)/1000000 )); echo "$id,$tool,$e"; }
t T1 graphify $G def compose
t T1 codegraph codegraph query compose
t T1 rg rg -n "export const compose\b|function compose\b" src
t T2 graphify $G callers compose
t T2 codegraph codegraph callers compose
t T2 rg rg -n "\bcompose\(" src -g '!*.test.ts'
t T3 graphify $G callers timingSafeEqual
t T3 codegraph codegraph callers timingSafeEqual
t T3 rg rg -n "\btimingSafeEqual\(" src -g '!*.test.ts'
t T4 graphify $G importers src/http-exception.ts
t T4 codegraph codegraph node src/http-exception.ts
t T4 rg rg -l "from ['\"][./]+(\.\./)*http-exception['\"]|/http-exception['\"]" src
t T5 graphify $G chain fetch compose
t T5 codegraph codegraph callers compose
t T5 rg rg -n "#dispatch\(|compose\(" src/hono-base.ts
t T6 graphify $G tests timingSafeEqual
t T6 codegraph codegraph affected src/utils/buffer.ts
t T6 rg rg -l "timingSafeEqual" src -g '*.test.ts'
t T7 graphify $G cycles
t T7 rg rg -c "^import" src/hono.ts
t T8 graphify $G callers getPath
t T8 codegraph codegraph callers getPath
t T8 rg rg -n "\bgetPath\(" src -g '!*.test.ts'
