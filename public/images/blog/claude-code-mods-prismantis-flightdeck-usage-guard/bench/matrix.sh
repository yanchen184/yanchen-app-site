# 每個版本 × 每個 mod 跑 claude plugin test，記 pass/fail
out=matrix.tsv; : > $out
for v in 2.1.287 2.1.325 2.1.351 2.1.357; do
  if [ $v = 2.1.351 ]; then CL=claude; else CL=ccv/$v/node_modules/.bin/claude; fi
  for m in mods/agent-usage-guard mods/claude-flightdeck mods/prismantis/plugin fp/no-force-push; do
    r=$(timeout 600 $CL plugin test $m 2>&1 | tr -d '\r')
    p=$(echo "$r" | grep -oE '^ *[0-9]+ pass' | tail -1 | grep -oE '[0-9]+'); f=$(echo "$r" | grep -oE '^ *[0-9]+ fail' | tail -1 | grep -oE '[0-9]+')
    echo "$r" > logs/matrix-$v-$(basename $(dirname $m))-$(basename $m).log
    printf '%s\t%s\t%s\t%s\t%s\n' $v $m "${p:-?}" "${f:-?}" "$(echo "$r" | grep -iE 'error|unsupported|requires|not found' | head -1 | cut -c1-120)" >> $out
  done
done
