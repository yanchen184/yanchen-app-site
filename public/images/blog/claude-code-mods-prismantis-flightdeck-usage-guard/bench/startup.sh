# startup.sh：none 與三個 mod 各跑 N 次 claude -p（haiku），記 wall time 與 duration_ms
N=${N:-5}; out=a3/startup.tsv; : > $out
for i in $(seq 1 $N); do
  for m in none mods/agent-usage-guard mods/claude-flightdeck mods/prismantis/plugin; do
    extra=""; [ $m != none ] && extra="--plugin-dir $(cygpath -m $PWD/$m)"
    s=$(date +%s%3N)
    r=$(claude -p --model haiku --setting-sources project $extra --output-format json "Reply with exactly: OK" < /dev/null 2>/dev/null)
    e=$(date +%s%3N)
    d=$(echo "$r" | grep -oE '"duration_ms":[0-9]+' | head -1 | cut -d: -f2)
    printf '%s\t%s\t%s\t%s\n' $i $(basename $m) $((e-s)) "${d:-?}" >> $out
  done
done
echo done
