#!/usr/bin/env bash
# $1 = fixture 名稱
cd "$(dirname "$0")"
# 用法：bash ask.sh plain（或 obf）；需要已登入的 Claude Code
T="$(cd fixtures/electron-$1 && pwd -W)"
claude -p "用 REA 分析這個 Electron App：$T 。列出 preload 暴露給網頁的 API 成員，以及每條 IPC 頻道（名稱、renderer 端用 invoke 還是 send、main 端用 handle 還是 on）。只根據 REA 的結果回答，REA 沒找到的就說沒找到。" \
  --model claude-opus-5-5 --mcp-config mcp.json --strict-mcp-config \
  --allowedTools "mcp__rea" --disallowedTools "Read,Grep,Glob,Bash,Edit,Write,WebFetch,WebSearch,Agent" \
  --settings '{"disableAllHooks":true}' --output-format json < /dev/null > ask-$1.json 2> ask-$1.err
