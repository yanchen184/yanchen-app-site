# SkillSpector bench（2026-12-24）

用 SkillSpector v2.14.0 掃三組 skill：自製 20 支對照組、skills.sh 排行 170 支、本機 134 支（只公開彙總）。

```
synth/ ─┐
skills.sh 排行 → git clone ─┼→ skillspector scan -f json → analyze_*.py → results/
本機 skill ─┘
```

## 重跑

1. 安裝：`uv tool install --python 3.12 "git+https://github.com/NVIDIA/skillspector.git@v2.14.0"`
2. 解開 `synth.zip`，產生清單 `[{"key": "...", "path": "..."}]`
3. 靜態：`python scan_all.py list.json scans/synth`
4. LLM 複審（用本機已登入的 claude CLI）：`python scan_llm.py list.json scans/synth_llm 3`
5. 彙總：`python analyze_synth.py`、`python analyze_market.py`

## 檔案

| 檔案 | 內容 |
|---|---|
| `synth.zip` | 10 支惡意（m01–m10）＋10 支正常（b01–b10）對照組，惡意的網址都是假的 |
| `results/synth_summary.json` | 對照組靜態與 LLM 的分數、建議、命中類別 |
| `results/selected.json` | 市場樣本：排行前 100 名＋第 501–600 名（clone 成功 173 支） |
| `results/market_summary.json` | 市場 170 支解析成功的分數、建議、是否附腳本 |
| `results/dni_review.csv` | 34 支 DO NOT INSTALL 的人工複查：分類、是否惡意、理由 |
| `results/local_summary.json` | 本機 134 支的建議分布（不含 skill 名稱） |
