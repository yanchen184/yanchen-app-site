# sweep.sh N... : 每個 N 建 N 個合成 skill，讀 debug log 的清單字數與預算
mk() { d=p$1; rm -rf $d; mkdir -p $d/.claude/skills; (cd $d && git init -q)
  for i in $(seq -w 1 $1); do mkdir -p $d/.claude/skills/syn-skill-$i
    printf -- "---\nname: syn-skill-$i\ndescription: Synthetic skill number $i for listing budget measurement. Use this skill when the user asks about widget batch $i, gadget reports, or quarterly spreadsheet $i reconciliation tasks.\n---\n\nBody $i\n" > $d/.claude/skills/syn-skill-$i/SKILL.md; done; }
model=${MODEL:-}
for n in "$@"; do
  [ -d p$n ] || mk $n
  (cd p$n && claude -p ${model:+--model $model} --debug-file ../dbg-$n-${model:-default}.log --setting-sources project --max-turns 1 "reply OK" >/dev/null 2>&1)
  w=$(grep -o "Skill listing over budget.*" dbg-$n-${model:-default}.log | head -1)
  echo "$n	${model:-default}	${w:-under budget (no warning)}"
done
