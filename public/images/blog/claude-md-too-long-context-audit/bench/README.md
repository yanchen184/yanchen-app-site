# CLAUDE.md 載入量與遵守率實測

量一支 CLAUDE.md 讓每次請求多幾個 tokens，以及同一條規則放在 5 行和 800 行的檔案裡，模型守不守。

`CLAUDE.md` → `claude -p --output-format json` → `usage`（input + cache_creation + cache_read）→ TSV

## 重跑

1. 需要 Claude Code（實測 2.1.351）、bash、Python 3.10+。
2. 載入量：每支 CLAUDE.md 單獨放進一個空資料夾，再加一個完全空的資料夾當基準：
   ```bash
   bash load.sh empty dirA dirB > load.tsv
   ```
3. 遵守率：`cmp/` 的四支檔各放進一個資料夾，改名成 `CLAUDE.md`，每題跑 3 次：
   ```bash
   mkdir -p run/S && cp cmp/S.CLAUDE.md run/S/CLAUDE.md
   bash comply.sh run/S 3 > comply-S.tsv
   ```
4. 指令檔清單與字數估算：`python -I context_audit.py <專案資料夾> [--gate]`

## 檔案

| 檔案 | 內容 |
|---|---|
| `load.sh` | 量資料夾的輸入 tokens，`--setting-sources project` |
| `comply.sh` | 4 題 × N 次，檢查回覆最後一行是不是 `[A5]` |
| `context_audit.py` | 列出每次載入／碰到 paths 才載入／不載入的指令檔，字數估 tokens |
| `cmp/S.CLAUDE.md` | 規則＋2 行，5 行 |
| `cmp/Ltop.CLAUDE.md` `Lmid` `Lbot` | 同一條規則放在 800 行填充內容的開頭／中間／結尾 |
| `results/load-iso.tsv` | 單獨一支 CLAUDE.md 的載入量（名稱、行數、bytes、tokens） |
| `results/load-repos.tsv` | 直接在 repo 裡跑的載入量（含 repo 的 .claude 設定） |
| `results/comply-*.tsv` | 條件、題號、第幾次、是否遵守、輸入 tokens |
| `results/audit-nixie.txt` | context_audit.py 對部落格 repo 的輸出 |
