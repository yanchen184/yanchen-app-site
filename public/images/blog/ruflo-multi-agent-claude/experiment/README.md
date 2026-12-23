# ruflo 3.88.1 vs 單一 Claude Code 對照實驗

同一個 prompt，在同一個測試專案各跑 3 次，比較成本、時間、測試能不能抓到埋好的 bug。

```
tiny-shop（埋 3 個 bug）→ 複製一份 → [A] claude -p 單一 agent ／ [B] ruflo init + swarm prompt → eval.py 評分 → results.csv
```

## 檔案

| 檔案 | 內容 |
|------|------|
| `tiny-shop.zip` | 測試專案 `tiny-shop/`，加上修好 3 個 bug 的 `fixed/pricing.py` |
| `run2.sh` | 單次執行腳本：`./run2.sh A 1` 或 `./run2.sh B 1` |
| `eval.py` | 評分：新測試數、在「只留一個 bug」的 3 個版本與修好版上的 pytest 結果 |
| `results.csv` | 6 次執行的成本、時間、工具呼叫、抓到的 bug 數 |
| `runs-summary.json` | 每次執行的完整評分、各模型 token 與花費、模型最後的摘要 |
| `init-evidence.json` | `ruflo init` 寫進專案的內容：agent 清單、skills、commands、hooks、權限 |

## 埋的 3 個 bug（README 寫明的規則 vs 程式）

| bug | 規則 | 程式 |
|-----|------|------|
| tier | 10 件以上 5% off、50 件以上 15% off | `qty > min_qty`（剛好 10、50 件拿不到） |
| coupon | 折價券 0–100%，價格不能變負 | 沒有限制，150% 得到負價 |
| round | 稅 5%，四捨五入到分 | `round()`，2.50 含稅得 2.62 |

## 條件

| | A：單一 agent | B：ruflo swarm |
|---|---|---|
| 前置 | 無 | `npx -y ruflo@3.88.1 init --no-global --no-signup --no-telemetry-prompt --no-codex-detect --no-skills-sh --no-plugin-install`（USERPROFILE 指到假的 home） |
| prompt | `Review this repo: find the riskiest module, write tests for it, and summarise what you changed.` | 同句，前面加 `Use a ruflo swarm to`（README「Run your first task」原句） |
| 指令 | `claude -p --model sonnet --setting-sources project --strict-mcp-config --permission-mode bypassPermissions` | 同左，加 `--mcp-config .mcp.json --append-system-prompt-file CLAUDE.md` |
| 隔離 | `CLAUDE_CODE_DISABLE_CLAUDE_MDS=1`：不讀使用者全域 CLAUDE.md | 同左；ruflo 的專案 CLAUDE.md 改用 append 補回 |

## 重跑

1. 解開 `tiny-shop.zip`，把 `tiny-shop/` 改名為 `tpl/`，`fixed/` 放在同一層。
2. 把 `run2.sh`、`eval.py` 放在同一層，建 `fakehome/` 資料夾。
3. `./run2.sh A 1 && ./run2.sh B 1`
4. `python eval.py xA1`、`python eval.py xB1`

環境：Windows 11 + Git Bash、Node v24.22.3、Python 3.11、pytest 9.0.1、Claude Code 2.1.357。
