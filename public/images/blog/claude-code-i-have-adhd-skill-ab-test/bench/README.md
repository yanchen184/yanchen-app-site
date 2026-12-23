# i-have-adhd A/B bench（2026-12-23）

Claude Code 2.1.351、Sonnet 5.5、i-have-adhd v0.5.0。6 題中文開發題 × 2 組 × 5 次 = 60 次回答，再由 haiku／sonnet／opus 三個模型盲評 90 次。

| 檔案 | 用途 |
|---|---|
| `cases.json` | 6 題題目、類型、每題必要修法的 regex（`must`） |
| `SKILL-v0.5.0.md` | 測試用的 SKILL.md（2026-12-23 從 repo main 抓） |
| `run_ab.py` | 跑 A/B，`python run_ab.py 5 sonnet` |
| `analyze.py` | 算字數、開場白、結尾下一步、必要修法命中 |
| `judge.py` | 盲評：同題同輪的兩個回答隨機排 A/B |
| `judge_summary.py` | 盲評統計 |
| `chart.py` | 產生文章裡的圖 |
| `results/runs-sonnet.jsonl` | 60 次原始回答、輸出 tokens、thinking 區塊數、費用 |
| `results/judge.jsonl` | 90 次盲評原始判決與理由 |
| `results/install-2.1.351.out` | 在空的 `CLAUDE_CONFIG_DIR` 安裝 plugin 的輸出 |
| `results/plugin-trigger-2.1.351.md` | 用 `--plugin-dir` 實際打 `/i-have-adhd` 的回答 |

重跑順序：

1. `python run_ab.py 5 sonnet`
2. `python analyze.py sonnet`
3. `python judge.py && python judge_summary.py`

每次呼叫都帶 `--setting-sources ""` 與 `--system-prompt`，不會讀到本機的 CLAUDE.md。
