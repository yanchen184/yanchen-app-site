#!/bin/bash
# usage: run1.sh <cond A|B> <rep>
cond=$1; rep=$2; d=runs/x$cond$rep; rm -rf $d; mkdir -p runs; cp -r tpl $d; cd $d
git init -q; git add -A; git -c user.email=x@x -c user.name=x commit -qm base
P="Review this repo: find the riskiest module, write tests for it, and summarise what you changed."
EXTRA=()
if [ $cond = B ]; then
  FH=$(cygpath -w ../../fakehome)
  USERPROFILE="$FH" HOME="$FH" RUFLO_NO_SKILLS_SH=1 npx -y ruflo@3.88.1 init --no-global --no-signup --no-telemetry-prompt --no-codex-detect --no-skills-sh --no-plugin-install > init.log 2>&1
  git add -A; git -c user.email=x@x -c user.name=x commit -qm ruflo-init
  P="Use a ruflo swarm to review this repo: find the riskiest module, write tests for it, and summarise what you changed."
  EXTRA=(--mcp-config .mcp.json --append-system-prompt-file CLAUDE.md)
fi
s=$(date +%s)
CLAUDE_CODE_DISABLE_CLAUDE_MDS=1 timeout 1500 claude -p "$P" --model sonnet --setting-sources project --strict-mcp-config "${EXTRA[@]}" --permission-mode bypassPermissions --output-format stream-json --verbose > ../x$cond$rep.jsonl 2> ../x$cond$rep.err
echo "x$cond$rep rc=$? wall=$(( $(date +%s)-s ))s" >> ../status.txt
