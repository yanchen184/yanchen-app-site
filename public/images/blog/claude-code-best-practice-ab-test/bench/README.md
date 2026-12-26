# Claude Code 建議 A/B 實測

同一個任務換 9 種做法，用 AI 看不到的檢查評分，記錄通過項數、費用與時間。

2026-12-26，Claude Code 2.1.357，Sonnet 5.6 與 Haiku 5.5，Windows 11。

| 檔案 | 用途 |
|---|---|
| `fixture/` | 受測專案 tiny-shop，`docs/` 是規則文件 |
| `fixture-bugs/` | 埋了 10 個 bug 的版本 |
| `reference/` | 參考解答，兩份隱藏檢查都全過 |
| `hidden/` | 隱藏檢查：加功能 25 項、找 bug 26 項 |
| `prompts.json` | 所有提示詞原文 |
| `run.py` | 主實驗 |
| `micro.py` | commit 署名、跑測試指令 |
| `ask.py` | 只提問不動手，看它問了什麼 |
| `analyze.py` | 產生 `results/summary.json`、`results/runs.csv` |
| `build_page.py`、`chart.py`、`cover.py` | 產生對照頁、圖與封面 |
| `results/` | 原始數據；`diffs/` 是每次交出來的程式碼 |

重跑（需要 Claude Code 已登入、Node.js、Python）：

1. `BENCH_DOCS=no python run.py 6 base,review,plan,ask,spec,verify,subagent 6`
2. `python run.py 6 base 6`
3. `BENCH_TASK=bugs python run.py 4 base,review,plan,verify,subagent 4`
4. `python micro.py 10 4`
5. `python analyze.py`

- 換模型：前面加 `BENCH_MODEL=haiku`。
- `dirty` 這組要另外設 `BENCH_NOTES`，指向一個放了約 450 KB markdown 的資料夾。
- 每次都在暫存資料夾開新專案，並用 `claudeMdExcludes` 排除本機的 CLAUDE.md。
- 受測的 Claude 以 `bypassPermissions` 執行，會直接跑指令，請在可拋棄的環境重跑。
- `results/` 裡的本機路徑已換成 `<TEMP>`、`<HOME>`。
- `review` 的費用已含同一次 `base`；`dirty` 的費用不含前面那件不相關的任務，那筆在 `before_cost`。
