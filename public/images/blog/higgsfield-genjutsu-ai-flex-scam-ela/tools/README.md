# ELA／C2PA 實測腳本

量「重存一次之後，ELA 和 C2PA 還剩多少判斷力」。

圖片 → 各種重存 → ELA 平均誤差／C2PA 驗章 → JSON

## 準備

1. `pip install pillow numpy c2pa-python`，另需 `ffmpeg`。
2. 圖片不隨附（OpenFake 授權為 CC BY-NC 4.0）。照 `samples.json`、`samples-holdout.json` 的 `idx`，從 Hugging Face 的 `ComplexDataLab/OpenFake` test split 取圖，存成各筆 `file` 欄位的路徑。
3. 把自己的 OpenAI 圖（PNG）放進 `covers/`。
4. 下載 C2PA 官方信任清單，存成 `trust.pem`：<https://raw.githubusercontent.com/c2pa-org/conformance-public/main/trust-list/C2PA-TRUST-LIST.pem>

## 腳本

| 腳本 | 做什麼 | 輸出 |
|---|---|---|
| `ela_stats.py` | 40 真＋40 AI，比 ELA 平均誤差 | `ela-stats.json` |
| `ela_history.py` | 同一批圖只換存檔品質；40 張拼貼圖找貼片 | `ela-history.json` |
| `ela_holdout.py` | 前 80 張定門檻，考另外 56 張 | `ela-holdout.json` |
| `c2pa_matrix.py` | 12 種處理後驗章 | `c2pa-matrix.json` |
| `c2pa_forge.py` | 自簽一張「相機拍攝」憑證再驗 | `c2pa-forged.json` |

`c2pa-live.json` 是同 10 張圖從 GitHub Pages 下載回來的驗章結果。

每支會開 6 個行程，一次跑一支。
