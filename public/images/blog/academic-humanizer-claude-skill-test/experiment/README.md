# 論文去 AI 味會不會亂編：實驗包

10 篇真人摘要 → AI 初稿／空話稿 → 四種指令改寫 → 兩個審查員比對 → 四個偵測器打分。

1. 下載受測的 skill：`curl -o SKILL.md https://raw.githubusercontent.com/AIScientists-Dev/academic-humanizer/4055cde/SKILL.md`
2. 需要已登入的 Claude Code CLI。`data/` 已有完整結果，腳本會跳過已完成的項目；要重跑就先把對應的 json 移走。

| 順序 | 指令 | 產出 |
|---|---|---|
| 1 | `python fetch_abstracts.py` | `data/human.json` |
| 2 | `python pipeline.py draft`、`rewrite`、`judge` | `drafts.json`、`rewrites.json`、`judge_*.json` |
| 3 | `python mkplant.py`、`python pipeline.py calib` | `planted.json`、`calib_*.json` |
| 4 | `python pipeline2.py hype`、`rw`、`judge opus sonnet` | `hype.json`、`rewrites2.json`、`judge2_*.json` |
| 5 | `python detect.py desklib 1`（偵測器名稱 × 組別 1、2） | `detect*_*.json` |
| 6 | `python tells.py`、`python claims.py` | 套話、篇幅、誇大保留數、費用 |
| 7 | `python build_page.py` | `../humanizer-fabrication-results.html` |

步驟 5 需要 `torch`、`transformers`、`safetensors`、`huggingface_hub`。

`results.csv` 欄位：`*_major` 是審查員認定讀者會當成研究事實的新增句數，`*_minor` 是無害的定義或銜接，偵測器欄是 AI 機率。

arXiv 摘要以 CC0 釋出，論文編號在 `data/human.json`。
