#!/bin/bash
# 用法：probe.sh <探針目錄> <輸出 csv>：每支探針在五個版本各編譯＋執行一次
export HOME=/root; D=$1; O=/tmp/p; rm -rf $O; mkdir -p $O; echo "probe,6.0.3,6.1.3,6.2.4,6.3.3,6.4.4" > $2
one(){ v=$1; f=$2; n=$(basename $f .swift); mkdir -p $O/$v/$n; cp $f $O/$v/$n/main.swift; cd $O/$v/$n
 if /opt/swift/$v/usr/bin/swiftc -swift-version 6 main.swift -o a > log 2>&1; then r=$(timeout 10 ./a 2>&1 | head -2 | tr '\n,' ' ;'); echo "ok|$r" > res; else echo "no|$(grep -m1 error: log | sed 's/.*error: //' | tr ',' ';' | cut -c1-110)" > res; fi; }
export -f one; export O
for f in $D/*.swift; do for v in 6.0.3 6.1.3 6.2.4 6.3.3 6.4.4; do echo $v $f; done; done | xargs -P 6 -L 1 bash -c 'one $0 $1'
for f in $D/*.swift; do n=$(basename $f .swift); l=$n; for v in 6.0.3 6.1.3 6.2.4 6.3.3 6.4.4; do l="$l,$(cat $O/$v/$n/res)"; done; echo "$l" >> $2; done
