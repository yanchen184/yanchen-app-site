#!/bin/bash
# 用法：grade.sh <版本> <輸出> <含 Sources/ThumbnailKit 的目錄>...
export HOME=/root V=$1 OUT=$(realpath -m $2) C=$(realpath $(dirname $0)/hidden-tests.swift); shift 2; : > $OUT
one(){ d=$1; n=$(basename $(dirname $d)); w=/tmp/g/$V/$n; rm -rf $w; mkdir -p $w; cp $d/Sources/ThumbnailKit/*.swift $w/; cp $C $w/Harness.swift; cd $w
 /opt/swift/$V/usr/bin/swiftc -swift-version 6 -parse-as-library -enable-upcoming-feature NonisolatedNonsendingByDefault -enable-upcoming-feature InferIsolatedConformances *.swift -o a > log 2>&1; rc=$?
 l="$n|warn=$(grep -c 'swift:[0-9]*:[0-9]*: warning:' log)"; if [ $rc != 0 ]; then echo "$l|COMPILE $(grep -m2 'error:' log | sed 's/.*tmp.g.[^/]*.[^/]*.//' | tr '\n' ' ' | cut -c1-260)" >> $OUT; exit; fi
 for t in T1 T2 T3 T4 T5 T6 T7 T8; do ( r=PASS; for k in 1 2 3; do o=$(timeout 8 ./a $t 2>&1 | grep -E 'PASS|FAIL|Fatal' | head -1 | cut -c1-70); case "$o" in PASS*) ;; *) r="FAIL($o)";; esac; done; echo "$t $r" > r.$t ) & done; wait
 for t in T1 T2 T3 T4 T5 T6 T7 T8; do l="$l|$(cat r.$t)"; done; echo "$l" >> $OUT; }
export -f one; realpath "$@" | xargs -P 4 -I{} bash -c 'one {}'; sort -o $OUT $OUT
