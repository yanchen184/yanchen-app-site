# orca-ai-agent-orchestrator

- 來源頁：https://yanchen.app/blog/orca-ai-agent-orchestrator/
- 目標頁：/blog/openai-codex-plugin-claude-code/
- 狀態：2026-12-24 已寫入 Firestore
- 「改前」取自 2026-12-24 線上 HTML 的文字

## 改動 1：「讓三個 agent 跑同一題」那段的段末加一句

改前：

```text
從同一個 ref 開三個 worktree，分別給 Claude Code、Codex、Cursor CLI 同一段 prompt，跑完比 diff，留下最好的那個，另外兩個一鍵刪掉。
```

改後：

```text
從同一個 ref 開三個 worktree，分別給 Claude Code、Codex、Cursor CLI 同一段 prompt，跑完比 diff，留下最好的那個，另外兩個一鍵刪掉。如果只是想讓 Codex 審 Claude Code 寫的程式，不必開三個 worktree，在 Claude Code 裡裝 [OpenAI 官方的 Codex 外掛](/blog/openai-codex-plugin-claude-code/)，用 `/codex:review` 就能審。
```
