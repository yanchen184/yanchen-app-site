# 老照片放大變清楚，但這些字是 AI 編的

- 文章：https://yanchen.app/blog/kandinsky-imagesr-old-photo-upscale/
- 發布：文章還是草稿，上線後才能發
- 長度：約 36 秒，9:16，旁白 148 字（英文字、數字都折算成音節，每秒約 4 字）
- 看完會做：用免安裝的 Real-ESRGAN 一行指令放大整個資料夾的照片，並且會檢查哪些細節是編的。

## 前 2 秒

- 畫面：1930 年台北車站，一條直線由左往右掃過，糊的變清楚
- 字：1930 台北車站／放大 4 倍

## 分鏡

| 秒 | 畫面動作 | 螢幕字 | 旁白 |
|---|---|---|---|
| 0.0–3.7 | 直線掃過車站，屋瓦和拱窗變清楚 | 1930 台北車站<br>放大 4 倍 | 糊掉的老照片，自己的電腦就能變清楚。 |
| 3.7–8.5 | 鏡頭衝向公車車牌，停住，橘框圈起來 | 這塊車牌<br>是 AI 編的 | 但是放大看這塊車牌，這些字，全部是 AI 編出來的。 |
| 8.5–12.7 | 切到菜單，「煎」「飯」兩個字左右對照 | 煎、飯<br>筆畫被改掉 | 菜單也一樣，煎跟飯的筆畫，都被偷偷改掉。 |
| 12.7–19.2 | 壓縮檔彈開，照片丟進資料夾，一行指令打出 | Real-ESRGAN<br>45 MB，不用裝 Python | 一般照片用 Real-ESRGAN，解壓縮，照片放進資料夾，打一行指令。 |
| 19.2–22.9 | 五張照片依序翻面變清楚，計時器停在 16 秒 | 5 張共約 16 秒<br>RTX 4070 | 我們一次跑五張，總共十六秒。 |
| 22.9–30.4 | 三個放大鏡依序點過：字、臉、輪子 | 放大檢查<br>字・臉・輪子 | 跑完一定放大看三個地方，字、臉、輪子。別拿它認車牌，也別說這就是阿公的長相。 |
| 30.4–36.0 | 關鍵字放大，下方出現 skill 資料夾 | 留言「老照片」 | 留言老照片，整包 skill 傳給你，它會幫你挑出哪裡是編的。 |

## 照著做

1. 下載 Real-ESRGAN：`curl.exe -L --fail --retry 5 -C - -o realesrgan.zip https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesrgan-ncnn-vulkan-20220424-windows.zip`，檔案應該約 45 MB，沒下載完就重跑同一行。再用 `Expand-Archive realesrgan.zip realesrgan` 解壓縮。
2. 在旁邊建 `photos` 和 `upscaled` 兩個資料夾，把照片複製進 `photos`。
3. `.\realesrgan\realesrgan-ncnn-vulkan.exe -i photos -o upscaled -n realesrgan-x4plus`
4. 放大看字、臉、輪子，像字卻讀不出來的就是編的。
5. 想要更多質感、又有 12 GB 的 NVIDIA 顯示卡，再照文章裝 Kandinsky。

## 代價

放大出來的細節是畫的，不能認車牌、證件或人。Kandinsky 裝完約 7.5 GB，峰值約 11.4 GB，768 像素每張約 8–11 秒。沒有顯示卡，兩個都沒跑出結果。

## 結尾

- 留言關鍵字：「老照片」
- 會拿到：照片放大 skill。看顯示卡自動選 Real-ESRGAN 或 Kandinsky，放大後對照前後，列出哪些字和臉不能相信
- 狀態：已完成，自寫 skill（MIT）：`public/images/blog/kandinsky-imagesr-old-photo-upscale/photo-upscale-skill.zip`
- 私訊要附一句：Claude Code 檢查結果時會打開照片，照片內容會傳給 Claude；不能外流的照片，用文章裡的 PowerShell 指令

## 素材

| 檔案 | 用在哪 | 來源與授權 |
|---|---|---|
| `station-before-after.jpg` | 開場 | 作者不詳，約 1930 年，公有領域 |
| `made-up-details.jpg` | 車牌、菜單 | 車站同上；菜單自製 |
| `three-methods.jpg` | 備用：兩個工具的差別 | 車站同上 |

- 開場和車牌是 Kandinsky 的結果，指令那段是 Real-ESRGAN。畫面角落要標工具名稱，不能讓觀眾以為是同一個工具。
- 實際執行錄影在測試素材資料夾的 `recording/kandinsky-live.mp4`。畫面用的是 384×216 的裁切圖，秒數和本片、文章的條件不同，不要把秒數放在一起；「模型用掉」的記憶體數字也要裁掉。
- 5 張 16 秒含啟動時間，計時器要從按下 Enter 開始算。
- 不用糖果攤老照片，也不用廟宇照片。
- 要補錄：Real-ESRGAN 打指令、資料夾跳出 5 張圖。

## 數字出處

| 文章段落 | 原文 |
|---|---|
| 懶人包 | 下載 45 MB、不用裝 Python，5 張共 16 秒，整張顯示卡峰值 3,195 MB |
| 懶人包 | 公車車牌卻變成不存在的字，腳踏車輪也畫壞 |
| 放大後的細節能不能信 | 「煎」「飯」「燙」「葉」的筆畫都被改掉 |
| 怎麼用 Real-ESRGAN | 5 張一起跑總共約 16 秒，單獨跑一張小圖也要 12 秒 |
| 要等多久（表格） | 768 像素每張約 8–11 秒／11,419 MB |
