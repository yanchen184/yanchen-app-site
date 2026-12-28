# 全身吉祥物

同一條動作時間軸（`shared/clips.js`）驅動兩個版本：2D 手繪骨架與 3D 公仔，瀏覽器即時播放，也能逐格輸出透明影片。

`shared/clips.js` → `2d/` 或 `3d/` 的 `actor.js` → 畫布 → `render/film.py` 透明 PNG → `render/pack.py` WebM

## 檔案

| 位置 | 內容 |
|---|---|
| `shared/clips.js` | 五個動作的秒數、節拍、表情 |
| `2d/` | 2D 引擎、動作、頁面；`build/build2d.py` 產生 `rig.json` 與 `atlas.webp` |
| `3d/` | three.js 動作、表情畫布、描線、頁面；`build/` 是模型上色、綁骨、壓縮 |
| `render/film.py` | 頁面 → 1080×1350 透明 PNG |
| `render/pack.py` | PNG → 透明 WebM、A／C 並排影片 |
| `render/sheet.py` | 每 0.5 秒抽格圖 |
| `render/phone.py` | 模擬手機量 FPS |

## 輸出 2D 版

1. `python tools/mascot/2d/build/build2d.py <頁面資料夾>`
2. 用 esbuild 把 `2d/main.js` 打包成 `<頁面資料夾>/app.min.js`（ESM、target es2022），並複製 `2d/index.html` 過去
3. `python tools/mascot/render/film.py <頁面資料夾> <影格資料夾> idle,wave,walk,point,jump`
4. `python tools/mascot/render/pack.py webm A=<影格資料夾> <輸出資料夾>`

3D 版步驟相同，頁面資料夾改放 `3d/` 打包後的 `app.min.js`、`3d/index.html` 和 `3d/mascot.glb`，不用跑第 1 步。
