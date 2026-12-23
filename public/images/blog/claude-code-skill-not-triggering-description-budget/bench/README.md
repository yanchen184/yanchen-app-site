# Claude Code skill 清單預算實測

建 N 個合成 skill，讀 `claude -p --debug-file` 的警告行，找出清單字數超過預算的門檻。

```
sweep.sh N... ─▶ p<N>/.claude/skills/syn-skill-*/SKILL.md ─▶ claude -p --debug-file ─▶ "Skill listing over budget: … chars > 30000"
```

## 重跑

1. `bash sweep.sh 100 110 111 150 300`（每個 N 呼叫一次模型）
2. 換模型：`MODEL=haiku bash sweep.sh 150`
3. 看清單實際內容：在 `p150` 目錄跑
   `claude -p --setting-sources project --max-turns 1 "不要呼叫任何工具。看你 system 裡的 skill 清單（可用 skill 列表）。逐條照原文輸出清單裡的每一行，原封不動，不要省略、不要改寫，包含名稱只有一行而沒有說明的條目。" > listing150.txt`
4. 估算自己的環境：`python ../skill-budget-check.py`

## 檔案

| 檔案 | 內容 |
|---|---|
| `sweep.sh` | 建合成 skill、跑 `claude -p`、抓警告行 |
| `sweep-results.tsv` | 每個 N 與模型的警告行；空白代表沒超過預算、log 沒印 |
| `listing150.txt`、`listing300.txt` | 模型照原文抄出的清單（150、300 個合成 skill） |

環境：Claude Code 2.1.351、Windows 11、Git for Windows bash、`--setting-sources project`、2026-12-23。
