# grill-me 模糊需求實測

三個模糊需求，業主心裡各有 10 條一開始忘了講的規則。比較四種做法各問到幾條、成品做對幾條。

2026-12-26，Claude Code 2.1.357，Windows 11，mattpocock/skills commit `688f28b`（v1.3.2 之後）。

| 檔案 | 用途 |
|---|---|
| `tasks.json` | 三個需求原文與各 10 條規則 |
| `skills/` | 受測的 `grill-me`、`grilling` 原檔與 MIT 授權 |
| `hidden/`、`check.mjs` | 隱藏檢查，每條規則一項 |
| `reference/`、`selftest.mjs` | 參考解答，以及「拿掉一條規則，對應檢查要失敗」的自測 |
| `run.py` | 主實驗，含模擬業主的提示詞 |
| `analyze.py` | 產生 `results/summary.json`、`results/runs.csv` |
| `build_page.py`、`chart.py` | 產生重播頁與圖 |
| `results/runs-*.jsonl` | 每次的完整對話、問答判定與成品程式碼 |

重跑（需要 Claude Code 已登入、Node.js、Python）：

1. `node selftest.mjs`
2. `python run.py 5 direct,ask,grill,yes 4`
3. `python analyze.py`

- 換模型：先設環境變數 `BENCH_MODEL=haiku`，做法改成 `direct,ask,grill`，次數 3。
- 受測的 Claude 以 `bypassPermissions` 執行，請在可拋棄的環境重跑。
- 停用了 `AskUserQuestion`，問題一律用文字問；每次都排除本機的 CLAUDE.md。
- 模擬業主固定用 Sonnet，看得到規則、看不到隱藏檢查。每透露一條規則都要抄出 AI 問到它的原句，`analyze.py` 會核對。
- `fee` 的 02、03 會連動其他幾項，因為後面的金額都建立在天數上。
