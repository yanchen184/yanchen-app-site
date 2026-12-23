for v in 2.1.287 2.1.325 2.1.351 2.1.357; do
  if [ $v = 2.1.351 ]; then CL=claude; else CL=ccv/$v/node_modules/.bin/claude; fi
  d=prism-tmp-$v; rm -rf $d; mkdir $d; cp -r mods/prismantis/plugin/. $d/; cp -r mods/prismantis/tests $d/tests
  p=${v##*.}; [ $p -lt 319 ] && rm $d/tests/desktop.test.tsx; [ $p -lt 333 ] && rm $d/tests/open.test.tsx
  s=$(date +%s); timeout 1500 $CL plugin test $d > logs/prism-$v.log 2>&1; e=$(date +%s)
  echo "$v $(grep -oE '^ *[0-9]+ pass' logs/prism-$v.log | tail -1) $(grep -oE '^ *[0-9]+ fail' logs/prism-$v.log | tail -1) $((e-s))s"
done
