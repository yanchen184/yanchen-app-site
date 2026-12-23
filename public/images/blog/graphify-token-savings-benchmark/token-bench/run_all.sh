#!/bin/bash
cd /c/a9bench
export PYTHONIOENCODING=utf-8
rep=${1:-1}
for c in grep codegraph graphify; do
  ( for r in hono ky vite; do python run_bench.py $r $c --rep $rep; done ) > logs-$c-r$rep.txt 2>&1 &
done
wait
echo ALLDONE
