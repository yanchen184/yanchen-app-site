# 全身吉祥物

一副 2D 骨架，換圖就換角色；網站即時播放，也能一個指令輸出透明影片。

角色圖 → `skin/` 切圖層、套骨架 → `skins/<名稱>/`（上網站的在 `public/mascot/skins/<名稱>/`）→ 網站元件或 `export.py` 透明 WebM

## 輸出影片

需要 Python 的 `playwright`、`pillow`，以及 PATH 裡的 `ffmpeg`。

```bash
python tools/mascot/export.py --list
python tools/mascot/export.py --action wave --mood happy --seconds 3 --out wave.webm
python tools/mascot/export.py --skin mint --action idle,wave,walk --out <資料夾>
```

| 參數 | 說明 |
|---|---|
| `--action` | `idle` `wave` `walk` `point` `jump` `nod` `shake` `think` `clap` `thumb` `bow` `beckon` `up` `down` `ask` `gasp` `cheer` `thumbs` `ok` `shy` `stretch` `doze` `run`，可用逗號列多個，`all` 是全部 |
| `--mood` | `auto` 跟著動作、`normal`、`happy`、`surprised`、`talk` |
| `--seconds` | 省略時是動作一輪。低於下限會報錯並印出下限；比整數輪多出來的時間接待機 |
| `--skin` | `yanchen`（預設）、`mint`、`nagi`（長髮）、`hana`（及膝裙） |
| `--size` | 預設 `1080x1350` |
| `--seed` | 換一組眨眼與嘴型 |

## 換一個角色

需要 ComfyUI 與 FLUX.2 klein 4B，環境變數 `COMFYUI_DIR` 指到 ComfyUI 資料夾。以 `mint` 為例：

1. 建 `skin/characters/mint/skin.json`，用英文寫 `look`、`sleeve`、`leg`
2. `python tools/mascot/skin/klein.py character tools/mascot/skin/characters/mint`，從 `work/` 挑一張存成 `char.png`
3. `python tools/mascot/skin/klein.py poses tools/mascot/skin/characters/mint`，每個姿勢挑一張存到 `pose/`
4. `python tools/mascot/skin/reskin.py mint`
5. `python tools/mascot/export.py --skin mint --action all --out <資料夾>`
6. 跑 `render/arm.py mint`、`render/neck.py mint`；有長髮或裙子再跑 `render/cloth.py mint`

`char.png` 的頭髮、皮膚、圍巾、上衣顏色要分得開，而且要有圍巾或脖圍：`cut.py` 靠顏色切圖層，圍巾蓋住脖子的接縫。

### skin.json 選填欄位

座標是 `char.png` 對齊範本後的骨架座標，身體中線 x=661。

| 欄位 | 用途 |
|---|---|
| `long_hair` | 長髮。`root` 是後髮接在頭上的高度；`back` 是後髮半寬 `[y, 半寬]`；`lock` 是胸前髮束 `[中心 x, y, 半寬]` |
| `skirt` | 裙子。`x0` `x1` `y` 是腰線，`left` `right` 是裙側角度（弧度），`edge` `mid` 是裙側與中間的長度 |
| `hair_bottom` | 頭部頭髮切到哪個高度，以下交給 `long_hair` |
| `nape` | 短髮後腦勺的下緣，補成圓弧並描邊 |
| `trim_hem` | 清掉衣襬下面沾到的褲子或裙子顏色 |
| `side_leg` | 側面的腿：`top` 大腿從哪個高度開始（裙子用，藏在裙腰下）、`widen` 加寬倍率、`front` `split` 從正面哪一段取圖、`pelvis` 褲頭下緣 |
| `depth.hair_back` | 後髮轉頭時的位移比例 |

## 長髮與裙子

| | 做法 | 改哪裡 |
|---|---|---|
| 長髮後片 | 上緣跟著頭，下段跟著胸口並延遲擺動 | `cloth.js` 的 `hangHair` |
| 胸前髮束 | 左右各兩節骨頭；垂手時在袖子前面，彎手或抬手時在袖子後面 | `cloth.js`、`actor.js` 的 `st.front` |
| 裙子 | 長度固定的扇形，左右張角取「自然擺動」與「蓋住兩條大腿」較大的一個 | `cloth.js` 的 `drape`、`coverAngle` |

動作不用為長髮或裙子另外寫。

## 重建 yanchen

`yanchen` 的基本骨架是部落格文章的成品，不經過 `reskin.py`：

```bash
python tools/mascot/2d/build/build2d.py public/images/blog/single-image-2d-rig-see-through-webgl/lab tools/mascot/skin/template public/mascot/skins/yanchen
```

## 手臂

- 每隻手臂是一條攤平的袖子，`rig.js` 沿中心線彎曲，長度與寬度固定；換動作只換手掌。
- 皺褶與陰影由 `skin/limb.py` 的 `folds()` 畫成五層：垂手、抬起、往內折、往外折、折到底。`rig.js` 的 `FOLD` 依角度決定顯示哪一層。
- 姿勢在 `public/mascot/actor.js` 的 `ARM`，角度單位是度：

| 欄位 | 意思 |
|---|---|
| `up` `bend` `hand` | 上臂、手肘、手腕的角度 |
| `slide` | 肩膀的位移 |
| `depth` | 抬到一半時前臂朝鏡頭伸出的角度，畫面上前臂會短暫變短 |
| `curl` | 抬到一半時手腕多往上翻的角度 |
| `direct` | 手腕走直線到定位，前臂在中途短暫變短 |
| `grow` | 換上動作手掌時由小變大 |
| `palm` | 用哪一張手掌圖，省略時跟動作同名 |

- 手要走自己的路徑時，在 `public/mascot/gestures.js` 用關鍵格指定，`moves.js` 的 `armPath` 反算手肘角度。每格是 `[秒, 上臂角度, 手腕 x, 手腕 y, 手指朝向]`，位置從肩膀算起（x 往外、y 往下），只寫秒數的格子是垂手；`outward: true` 讓手肘往外折。
- 手腕離手肘太近時，前臂會縮短、手疊在袖子上；中間補一格繞開。
- 改完跑 `python tools/mascot/render/arm.py`。

## 互動

| 操作 | 結果 | 改哪裡 |
|---|---|---|
| 按住拖 | 眼睛、頭、身體跟著看 | 角度上限在 `actor.js` 的 `LOOK` |
| 戳手、頭、肚子、腳 | 該部位的反應 | 動作在 `pokes.js`，部位對應在 `touch.js` |
| 戳其他地方 | 隨機動作 | `site-mascot.ts` 的 `TRICKS` |
| 拖到遠處放開，或雙擊頁面空白處 | 走或跑過去 | `site-mascot.ts`、`mascot-move.ts` |

`run`、`walk` 的腳步在 `gait.js`：落點先算好，著地後釘住，兩段骨 IK 解膝蓋，骨盆沉到伸得到為止。步幅、著地比例、抬腳高度在 `GAITS`。

## 檔案

| 位置 | 內容 |
|---|---|
| `public/mascot/*.js` | 引擎 `rig.js`、動作 `acts.js`、手勢 `gestures.js`、時間曲線與手臂路徑 `moves.js`、表情 `face.js`、姿勢與彈簧 `actor.js`、戳部位的反應 `pokes.js`、腳步與腿的 IK `gait.js`、長髮與裙子 `cloth.js`、按住與戳的判斷 `touch.js` |
| `public/mascot/skins/<名稱>/` | 會跟著網站發布的角色（`yanchen`、`mint`）：`rig.json`、`atlas.webp`、網站角落用的 `atlas-small.webp` |
| `skins/<名稱>/` | 不上網站的角色（`nagi`、`hana`），檔案相同。`reskin.py` 只有在 `public/` 已有同名資料夾時才寫到 `public/` |
| `src/components/SiteMascot.astro` | 網站右下角的吉祥物，程式在 `src/scripts/site-mascot.ts`，移動與踩邊在 `src/scripts/mascot-move.ts` |
| `2d/` | 輸出用頁面與逐格排程；`build/build2d.py` 把基本骨架擴充成全身版 |
| `skin/` | 換皮：`klein.py` 畫圖、`cut.py` 切圖層、`rig.py` 建網格與權重、`limb.py` 畫袖子與切手掌、`cloth.py` 畫後髮與髮束、`gesture.py` 用向量畫 OK、握拳、捂臉、勾手指的手掌和漫畫符號、`template/` 範本 |
| `render/arm.py` | 逐幀量袖寬、臂長、手掌有沒有接在袖口，超過 ±10% 就失敗 |
| `render/neck.py` | 沿圍巾的法線逐幀量下巴與圍巾的距離，拉開或壓進超過 3 個單位就失敗；鞠躬時頭在圍巾前面，那幾幀不量 |
| `render/cloth.py` | 逐幀量裙子有沒有露出大腿、長髮有沒有離開頭、網格有沒有翻面或拉長，超標就失敗 |
| `render/check.py` | 檢查跳格、頭尾接縫、碰邊 |
| `render/sheet.py` | 每 0.5 秒抽格圖 |
| `render/compare.py` | 兩組影格的並排影片 |
| `3d/` | three.js 公仔版，共用 `public/mascot/clips.js` |
