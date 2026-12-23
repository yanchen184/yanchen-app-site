# screenshot-to-code 復刻度實測包（2026-12-23）

用 screenshot-to-code 原版提示詞，讓 Claude Code headless（claude-opus-5-5）把 10 個網站的首屏截圖轉成 HTML + Tailwind，再截回來跟原站比。

資料流：`sites.txt` → `shoot.py capture` → `gen-one.sh`（單次／自查）→ `shoot.py render` → `score.py` → `charts.py`

## 環境

| 項目 | 版本 |
|---|---|
| screenshot-to-code | abi/screenshot-to-code `f2e5bbd`（2026-11-15） |
| 模型 | claude-opus-5-5，透過 Claude Code `-p` |
| 截圖 | playwright（python）1.66.0、Chromium，1280×800、DPR 1 |
| 評分 | scikit-image 0.25.2、Pillow 12.3.0、rapidocr_onnxruntime 1.4.4 |

## 重跑步驟

1. `git clone --depth 1 https://github.com/abi/screenshot-to-code s2c`
2. `pip install playwright scikit-image pillow rapidocr_onnxruntime && python -m playwright install chromium`
3. `python build_prompt.py s2c/backend prompt`：產生 `prompt/system.md`、`prompt/user.md`（本包已附）
4. `python shoot.py capture`：截 `sites.txt` 的 10 個原站到 `shots/`
5. `cut -d' ' -f1 sites.txt | xargs -P3 -I{} bash gen-one.sh {}`：單次生成到 `out/`
6. `cut -d' ' -f1 sites.txt | xargs -P3 -I{} bash gen-one.sh {} preview`：開放自查截圖，生成到 `out-preview/`
7. `python shoot.py render out && python shoot.py render out-preview`
8. `python score.py > score.md`、`python charts.py .`

## 檔案

| 檔案 | 內容 |
|---|---|
| `sites.txt`（網頁上為 `sites.md`） | 10 站 id 與網址 |
| `gen-one.sh` | 隔離環境呼叫 claude：`--safe-mode --strict-mcp-config --system-prompt` |
| `preview.py` | 對應原版 `screenshot_preview` 工具：headless 截首屏 |
| `score.py` | 三個指標＋全白頁基準，輸出 `results.json` |
| `score-2026-12-23.md` | 本次分數表 |
| `samples/` | cern、wikipedia、python 的單次版與自查版 HTML |

## 指標

| 指標 | 算法 |
|---|---|
| 像素 SSIM | 1280×800 灰階 SSIM |
| 版面 SSIM | 兩張圖都縮到 160×100 再算 SSIM，只看區塊位置 |
| 文字召回 | RapidOCR 抽原站與復刻版的字；英數取 2 字以上 token、中文逐字；原站的字在復刻版出現的比例 |

全白頁基準：一張 1280×800 純白圖跟原站比的分數。復刻版贏不過它，代表該指標在這個站量不出差別。
