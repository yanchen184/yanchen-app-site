# 照片不上傳，自己電腦就能去背

- 文章：https://yanchen.app/blog/ben3-local-background-removal/
- 發布：文章還是草稿，上線後才能發
- 長度：約 39 秒，9:16，旁白 @@SYL@@ 字（英文字、數字都折算成音節，每秒約 4.5 字）
- 看完會做：在自己的電腦把一張照片或整個資料夾去背成透明 PNG，並知道哪些照片會失敗。

## 前 2 秒

- 畫面：黑白老照片裡的腳踏車被拉出畫面，輪框中間透出橘色
- 字：去背／照片不上傳

## 分鏡

| 秒 | 畫面動作 | 螢幕字 | 旁白 |
|---|---|---|---|
| 0.0–2.9 | 老照片裡的腳踏車被拉出畫面，輪框透出橘色 | 去背<br>照片不上傳 | 照片去背，不用上傳到網站。 |
| 2.9–8.6 | 模型檔掉進筆電，網路圖示關掉 | BEN3<br>465 MB | 這個模型叫 BEN3，四百多 MB，抓下來斷網也能用。 |
| 8.6–13.9 | 珍奶從木桌上被拿起來，背景變透明格 | 一行指令<br>輸出透明 PNG | 裝好以後打一行指令，就得到透明背景的圖。 |
| 13.9–20.9 | 兩條時間長條同時起跑，BEN3 先到 | @@BEN@@ 秒 vs @@BIR@@ 秒<br>RTX 4070，連續跑的中位數 | 我們拿它跟 BiRefNet 比，速度快大約兩倍，老腳踏車的輪框也比較乾淨。 |
| 20.9–26.4 | 後輪放大，圈出殘影；旁邊兩個誤差數字 | 不是全面贏<br>輪框還有殘影 | 但有標準答案的兩張圖，BiRefNet 都準一點點。 |
| 26.4–32.6 | 毛球邊緣放大，細毛斷掉 | 細毛：兩個都沒過 | 細毛兩個都不行，玻璃也不會變透明，髮絲特寫別指望它。 |
| 32.6–38.9 | 關鍵字放大，下方出現 skill 資料夾 | 留言「去背」 | 留言去背，整包 skill 傳給你，整個資料夾一次做完。 |

## 照著做

1. `winget install astral-sh.uv`，重開 PowerShell，建一個資料夾，執行 `uv venv --python 3.11`。
2. 裝 PyTorch（有 NVIDIA 顯示卡用 `cu130`，沒有用 `cpu`），完整指令看文章。
3. `uv pip install transformers==5.24.1` 加上 BEN3 的 zip 網址。版本不能省，新版會開不起來。
4. `uvx --from huggingface_hub hf download PramaLLC/BEN3 ben3.safetensors --local-dir .`
5. `.\.venv\Scripts\ben3.exe image photo.jpg photo-cutout.png --weights ben3.safetensors`

## 代價

顯示卡版連模型約 3.7 GB，CPU 版約 1.3 GB。只用 CPU 每張約 @@CPU@@ 秒。細毛、玻璃、很多人的照片效果差。

## 結尾

- 留言關鍵字：「去背」
- 會拿到：BEN3 去背 skill。讓 Claude Code 把一張或整個資料夾的照片做成透明 PNG，並指出哪幾張要修
- 狀態：已完成，自寫 skill（MIT）：`public/images/blog/ben3-local-background-removal/ben3-cutout-skill.zip`
- 私訊要附一句：Claude Code 檢查結果時會讀預覽圖；照片完全不能外流時，用文章裡的 PowerShell 指令

## 素材

| 檔案 | 用在哪 | 來源與授權 |
|---|---|---|
| `bicycle-wheel.jpg` | 開場、輪框放大 | 施吉祥，約 1934 年，公有領域 |
| `before-after.jpg` | 珍奶、黑貓 | Battlesnake1、Dzkouslavia，CC0 |
| `furball-fail.jpg` | 細毛失敗 | 自製毛球；背景 Saimmx，CC0 |

實際執行錄影在測試素材資料夾的 `recording/ben3-live.mp4`（1080×1920，32.8 秒）。兩個限制：

- 影片標題有「一鍵去背」，不能直接放進成品。要用就裁掉標題，或重錄。
- 畫面上的 0.28–0.45 秒是每張只跑一次的時間，和螢幕字的中位數不同。兩個數字同時出現時要標清楚。

不要用有真人的那張老照片。

## 數字出處

| 文章段落 | 原文 |
|---|---|
| 懶人包 | 模型檔 465 MB，下載後斷網也能跑 |
| 懶人包 | RTX 4070 上每張 @@BEN@@ 秒，同一台電腦的 BiRefNet 要 @@BIR@@ 秒 |
| 值不值得換（表格） | 毛球 0.0358 對 0.0323；車輪 0.0101 對 0.0096，都是 BiRefNet 略低 |
| 值不值得換（圖說） | BEN3 乾淨得多，但輪框裡還看得到殘影 |
| 哪些照片會失敗 | 細毛、玻璃、主體很多、鏤空 |
