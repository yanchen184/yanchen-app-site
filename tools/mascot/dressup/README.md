# /dressup/ 換裝頁的零件

用程式畫角色零件，輸出網頁用的網格與貼圖。

`art_*.py 畫圖 → build.py 切網格 → public/images/dressup/parts/ → src/scripts/dressup/ 在瀏覽器組裝、上色、動起來`

## 重做零件

需要 Python 3、numpy、opencv-python、pillow；`thumbs.py` 與檢查腳本另外需要 playwright。在 repo 根目錄執行：

1. 全部重做：`python tools/mascot/dressup/build.py`
2. 只做名字相符的：`python tools/mascot/dressup/build.py hat eyes-cat`
3. 只做 `lifted/` 裡的：`python tools/mascot/dressup/build.py lifted`
4. 重做縮圖與分享圖：`python tools/mascot/dressup/thumbs.py`

## 東西放哪

| 位置 | 內容 |
|---|---|
| `catalog.py` | 零件名稱、可換的顏色、不能同時穿的規則、預設造型 |
| `art_head.py`、`art_wear.py` | 頭部、衣服與鞋子的畫法 |
| `lifted/` | 沿用網站原創角色的髮型與圍巾 |
| `kit/` | 畫線、切網格、骨頭權重 |
| `src/data/dressup.json` | `build.py` 產生的零件目錄，網頁讀這份 |
| `src/scripts/dressup/look.ts` | 搭配規則、網址編碼 |
| `src/scripts/dressup/doll.js` | 載入零件、上色、排成一張貼圖 |
| `src/scripts/dressup/stage.js` | 畫布、動作、存圖 |
| `src/scripts/dressup/page.ts` | 按鈕與分頁 |
| `src/scripts/dressup/worn.ts` | 記住訪客穿著的造型代碼 |
| `src/scripts/dressup/outfit.ts` | 網站吉祥物照代碼組造型，組好的存在瀏覽器 |
| `src/scripts/dressup/home-doll.ts` | 首頁的小人穿訪客的造型 |
| `public/mascot/` | 骨架與動作，換裝頁和網站共用 |

## 加一個零件

1. 在 `art_head.py` 或 `art_wear.py` 加畫法。
2. 在 `catalog.py` 加代號、名稱與顏色欄位。代號會寫進分享連結，上線後不要改。
3. 重做零件與縮圖。
4. 跑下面的檢查，看過圖再 commit。

## 檢查

| 指令 | 檢查什麼 |
|---|---|
| `python tools/mascot/dressup/check/overview.py <輸出資料夾>` | 每種髮型 × 每種五官與配件、每種眼睛嘴巴 × 每種表情、衣服鞋子互搭 |
| `python tools/mascot/dressup/check/frames.py <輸出資料夾>` | 12 套造型走路、跳、鞠躬、揮手的 30fps 逐格圖 |
| `python tools/mascot/dressup/check/edges.py` | 最高的頭飾與每套預設造型做所有動作，有沒有超出畫面 |
| `python tools/mascot/dressup/check/flow.py <網址> <輸出資料夾>` | 桌機與手機從頭點到尾，需要先開 `npx astro dev` |
| `python tools/mascot/dressup/check/pinned.py <網址> <輸出資料夾>` | 手機往下捲、角色固定時，每個動作的頭頂離頂欄至少 8px，零件列與動作按鈕沒有被蓋住 |
