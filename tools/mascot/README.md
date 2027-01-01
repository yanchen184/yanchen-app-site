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
| `roll` | 定位時前臂朝鏡頭轉的角度；`bend` 不變，畫面上前臂變短 |
| `depth` | 抬到一半時前臂朝鏡頭伸出的角度，畫面上前臂會短暫變短 |
| `curl` | 抬到一半時手腕多往上翻的角度 |
| `direct` | 手腕走直線到定位，前臂在中途短暫變短 |
| `grow` | 換上動作手掌時由小變大 |
| `palm` | 用哪一張手掌圖，省略時跟動作同名 |

- 手要走自己的路徑時，在 `public/mascot/gestures.js` 用關鍵格指定，`moves.js` 的 `armPath` 反算手肘角度。每格是 `[秒, 上臂角度, 手腕 x, 手腕 y, 手指朝向]`，位置從肩膀算起（x 往外、y 往下），只寫秒數的格子是垂手；`outward: true` 讓手肘往外折。
- 手腕離手肘太近時，前臂會縮短、手疊在袖子上；中間補一格繞開。
- 直接指定肩、肘、腕的角度用 `armSwing`，每格是 `[秒, 上臂, 手肘, 手腕]`，伸懶腰就是這樣寫的。
- 改完跑 `python tools/mascot/render/arm.py`。

## 關節

- 關節表在 `public/mascot/joints.js`，角度與理由寫在 `docs/mascot.md`。換裝頁和網站共用這一份。
- 動作可以要求任何角度，`rig.js` 會收進極限；要求的原始角度留在 `st.asked`。
- 逐格檢查所有動作與過場，不開瀏覽器：

```bash
node tools/mascot/render/joints.mjs                  # 網站：yanchen、mint
node tools/mascot/render/joints.mjs --dress          # 換裝頁：所有預設造型
node tools/mascot/render/joints.mjs --skin mint --all # 連例外一起列
```

- 列出來的是：超出極限的要求、骨頭中間的彎曲、骨頭長度的變化、一格轉太多、來回抖動。有不在例外清單（`EXCEPT`）裡的就以 1 結束。

## 互動

| 操作 | 結果 | 改哪裡 |
|---|---|---|
| 移動滑鼠 | 站著或坐著時，眼睛先看向游標，頭慢半拍跟上，人不走動；停住 2.5 秒或離開視窗就慢慢看回正前方。做其他動作、睡著、觸控、減少動態效果時不看 | `site-mascot.ts` 的 `glance`、`GLANCE_MS`；快慢在 `actor.js` 的 `CHASE` |
| 空白處按住拖（滑鼠） | 眼睛、頭、身體跟著看 | 角度上限在 `actor.js` 的 `LOOK` |
| 戳手、頭、肚子、腳 | 該部位的反應 | 動作在 `pokes.js`，部位對應在 `touch.js` |
| 戳身上其他地方，例如圍巾 | 跳起來、冒愛心 | `mascot-pet.ts` 的 `poke` |
| 點身旁的空白，或鍵盤 Enter | 隨機動作 | `site-mascot.ts` 的 `TRICKS` |
| 滑鼠滑過、鍵盤聚焦，或戳一下（留 4 秒） | 旁邊出現「換衣服」，連到 `/dressup/`；拎著、在空中、走動時不出現 | `site-mascot.ts` 的 `tidyLink`、`INVITE_MS` |
| 連點 4～5 下 | 生氣，再整理儀容 | `ANGRY_CLICKS` |
| 雙擊頁面空白處 | 走或跑過去；手機點在身邊時改成撲過去 | `site-mascot.ts`、`mascot-move.ts` |
| 按住身體拖，或按住不動 | 拎起來 | 門檻在 `touch.js` 的 `LIFT`、`LIFT_MS` |
| 拎著快速左右甩 | 暈，放下後約 4 秒恢復 | `SHAKE`、`SWING_SPEED` |
| 甩著放手 | 放手前 0.08 秒的速度，桌機超過 1200 px／秒、手機超過 744（依角色高度換算）才算丟。撞到左右邊、上緣、地面會壓扁再彈開，加上落地共 2～4 下，約 2 秒內趴平，再爬起來。越用力飛得越快（最高 3400 px／秒）、彈越多下、壓得越扁，很用力時最後會暈。滑鼠頂到畫面邊緣後 0.15 秒內放手也算 | 門檻是 `THROW_SPEED`，速度怎麼算在 `touch.js` 的 `speedOf`；力道是 `powerOf`；`LAUNCH`、`HITS`、`LAND_S`、`SPRING`、`FLAT`、`DAZED` |
| 猛甩著放手 | 往左、右、斜上：飛出那一邊，從放手算起 4～6 秒，從同一邊探頭再走回來站好；往上會從上緣掉回來；往下不會出去。要放手速度超過線（滑鼠每秒 8 個螢幕寬，收在 12000～24000 px／秒；手指 8000，照角色大小縮小，手機是 4960），而且這麼快連續 0.0875 秒。沒到線的都撞牆彈回。滑鼠直直往上的距離不夠長，到不了線。滑鼠的線是估計值，沒有找到真人甩滑鼠的實測資料 | `HARD_SCREENS`、`HARD_MOUSE`、`HARD_TOUCH`、`HARD_S`、`PEEK_AT`、`GLANCE_S`、`FALL_AT` |
| 網址帶 `?throw=1` | 每次放手在他旁邊顯示「這次 62／100」與速度、距離，100 就是飛出去的線。沒帶參數不會載入 | `mascot-meter.ts` |
| 慢慢拉、停住才放手，或手勢被取消 | 放下：整個人留在畫面內，從最靠近的位置落地站好，放在邊緣或視窗外也一樣。往下拉到地面以下再放，會在底邊趴 5 秒再起來 | `release`、`dropping` |
| 滑鼠在身上來回移，手指在身上來回搓 | 抓癢 | `mascot-senses.ts`、`touch.js` 的 `RUB` |
| 滑鼠在身旁空白處抖動 | 蹲低再撲；腳下的邊撐得住整個身體就落回同一條邊，撐不住就落到底邊 | `FIDGET_S`、`NEAR` |
| 滑鼠在身旁快速繞圈 | 頭跟著轉，約 4 圈就暈；中途停下就跑圈找東西 | `WATCH_ANGLE`、`DIZZY_ANGLE` |
| 滑鼠停在視窗底邊、左右邊緣（沒有拎著他） | 趴在底邊；躲出去再探頭，最多 2.5 秒就走回來。放下他或躲過一次之後，游標要先離開邊緣 80 px 才會再觸發；被拎過、丟過之後，站好 5 秒內不會躲 | `FLOOR_S`、`EDGE_S`、`LURK_S`、`CLEAR`、`QUIET_S` |
| 人在畫面外超過 2 秒，而且不是在躲或飛出去 | 從最近的邊走回來 | `site-mascot.ts` 的 `ADRIFT_S` |
| 左右與上面的範圍 | 左邊到側欄 `.site-sidebar` 的右緣（768 px 以下沒有側欄，就是畫面邊緣），上面到頂部列的下緣。貼著側欄站時，兩個按鈕會往右移 | `mascot-move.ts` 的 `fieldOf`，`site-mascot.ts` 的 `tidyLink` |
| 開著、沒有被拎著，頭、身體、腳卻有一處在畫面外或被側欄、導覽列蓋住超過 5.3 秒 | 不管正在做什麼，直接站到畫面內最近的位置。用真實時間計時，不靠動畫迴圈 | `site-mascot.ts` 的 `GONE_MS`、`clear`、`rescue` |
| 底下有正文 | 站 5 秒或往下捲就收起來；這一頁拎過他之後就一直留著 | `site-mascot.ts` 的 `STAY_MS`、`kept` |
| 沒有動作 | 坐下、整理儀容、打哈欠、睡覺。游標移動時計時只走一半，不會歸零 | `SIT_S`、`TIDY_S`、`NAP_S`、`MOVING_PACE` |
| 睡著時慢慢移動或點一下 | 站起來伸懶腰。睡著前就一直在動的游標，要先停 1 秒再動才算 | `WAKE_MOVE`、`LULL_S` |
| 睡著時快速移動，手機是快速捲動 | 從坐著彈起來，嚇醒。滑鼠要先停過 5 秒 | `STARTLE_SPEED`、`STARTLE_SCROLL`、`DEEP_S` |

沒寫檔名的常數都在 `src/scripts/mascot-pet.ts`。這個檔案在角色出現後才載入；減少動態效果時不載入，拖曳只移動位置。

坐或趴的時候換成站著的動作，由 `stage.js` 先用側面的腿屈膝起身（`RISE` 秒），站直才換成正面的腿；`stage.ground` 的姿勢由 `actor.js` 把身體抬到最低點剛好貼地。改完跑 `python tools/mascot/render/ground.py`。

改了拎、丟、躲的行為，跑 `python tools/mascot/render/put.py`、`python tools/mascot/render/throw.py`、`python tools/mascot/render/force.py` 和 `python tools/mascot/render/stay.py`；改了跟著看、坐下或睡著的計時，跑 `python tools/mascot/render/gaze.py`。都要先 `npm ci`。

趴姿有三種，都用 `antics.js` 的 `PRONE`，角度與位置由 `LYING` 匯出給網站：

| 動作 | 過程 |
|---|---|
| `loaf` 趴在底邊 | 低頭看、蹲下、手撐地、膝蓋一前一後跪下、放平、小腿輪流晃。`cue.lay` 是走到第幾秒，起來時倒著走；每一段的秒數在 `LAY` |
| `pounce` → `caught` 撲到了 | 腳往後蹬、兩手往前伸，肚子落地彈一下，再把前臂收到下巴底下 |
| `fly` → `flop` 摔下來 | 第一次落地彈起後，照 `cue.tuck` 在空中收成趴姿，落地壓扁、彈一下、攤平，再接 `getup` |

趴在底邊時全身都在畫面裡：`mascot-pet.ts` 的 `layDown` 選放得下的方向，兩側都放不下就先走過去；左側有側欄時從側欄右邊算起。朝左趴著時，衣服與圍巾由 `rig.js` 的 `WRAP` 換成左右相反的一份。

`run`、`walk` 的腳步在 `gait.js`：落點先算好，著地後釘住，兩段骨 IK 解膝蓋，骨盆沉到伸得到為止；腳踝勾到極限還貼不平時，腳跟先離地，前腳掌留在原地。步幅、著地比例、抬腳高度在 `GAITS`。

## 檔案

| 位置 | 內容 |
|---|---|
| `public/mascot/*.js` | 引擎 `rig.js`、動作 `acts.js`、手勢 `gestures.js`、時間曲線與手臂路徑 `moves.js`、表情 `face.js`、姿勢與彈簧 `actor.js`、戳部位的反應 `pokes.js`、腳步與腿的 IK `gait.js`、長髮與裙子 `cloth.js`、按住與戳的判斷 `touch.js`、拎起到睡覺的動作 `antics.js`、整個身體轉動與坐趴的骨架 `stage.js`、漩渦眼與星星愛心 `fx.js` |
| `public/mascot/skins/<名稱>/` | 會跟著網站發布的角色（`yanchen`、`mint`）：`rig.json`、`atlas.webp`、網站角落用的 `atlas-small.webp` |
| `skins/<名稱>/` | 不上網站的角色（`nagi`、`hana`），檔案相同。`reskin.py` 只有在 `public/` 已有同名資料夾時才寫到 `public/` |
| `src/components/SiteMascot.astro` | 網站右下角的吉祥物，程式在 `src/scripts/site-mascot.ts`，移動與踩邊在 `src/scripts/mascot-move.ts`，拎起、丟出、撲等互動在 `src/scripts/mascot-pet.ts`，游標手勢在 `src/scripts/mascot-senses.ts` |
| `2d/` | 輸出用頁面與逐格排程；`build/build2d.py` 把基本骨架擴充成全身版 |
| `skin/` | 換皮：`klein.py` 畫圖、`cut.py` 切圖層、`rig.py` 建網格與權重、`limb.py` 畫袖子與切手掌、`cloth.py` 畫後髮與髮束、`gesture.py` 用向量畫 OK、握拳、捂臉、勾手指的手掌和漫畫符號、`template/` 範本 |
| `render/arm.py` | 逐幀量袖寬、臂長、手掌有沒有接在袖口，超過 ±10% 就失敗 |
| `render/neck.py` | 沿圍巾的法線逐幀量下巴與圍巾的距離，拉開或壓進超過 3 個單位就失敗；鞠躬時頭在圍巾前面，那幾幀不量 |
| `render/cloth.py` | 逐幀量裙子有沒有露出大腿、長髮有沒有離開頭、網格有沒有翻面或拉長，超標就失敗 |
| `render/ground.py` | 逐幀量最低點：站、坐、趴、睡互相切換，以及趴到一半起來或被拎起的每一格都不能低於地面；`--contact` 列出爬起來每一格貼地的部位與滑動量 |
| `render/put.py` | 慢慢拉或停住再放：四邊、視窗內外、頁面卡頓、座標跳動、收不到放手，都不能被當成丟，也不能離開畫面；再把他卡在每一種動作、放到畫面外，6 秒內要回來 |
| `render/throw.py` | 用真的滑鼠與手指往五個方向用慢、快、很用力各丟一次，逐幀量身體露出多少、幾秒站好 |
| `render/force.py` | 照真人手勢的速度曲線，用輕、一般、偏快、非常用力、極端快、猛甩，以及等速 12672 px／秒往六個方向丟，寬 390（手指與滑鼠）、1366、1905、2560，滑鼠事件每 1、8、16 毫秒一筆，加上頁面卡頓與事件補送。沒到線的不能離開畫面、落地前撞 1～4 下；猛甩要飛出去再回來 |
| `render/stay.py` | 丟出、飛出畫面、躲著的時候捲動、縮放、切分頁、換頁、點他，或把人直接放到畫面外，都要自己回來 |
| `render/gaze.py` | 用真的滑鼠測 8 個方向、停住回正、坐著、睡著、拎著、走路、觸控、減少動態效果；`--skin mint` 換造型 |
| `render/check.py` | 檢查跳格、頭尾接縫、碰邊 |
| `render/sheet.py` | 每 0.5 秒抽格圖 |
| `render/compare.py` | 兩組影格的並排影片 |
| `3d/` | three.js 公仔版，共用 `public/mascot/clips.js` |
