---
name: ffmpeg-top10-commands
description: 常用 FFmpeg 十大指令速查。當使用者要用 ffmpeg 做這些事時觸發：轉成到處都能播的 MP4（H.264/yuv420p/AAC/faststart）、裁切片段（不重新編碼的 -c copy，或精準到影格的重新編碼）、用 CRF 壓縮檔案、縮放解析度（-2 自動算偶數寬度）、抽出音訊（m4a/mp3）、移除音訊、用 palettegen/paletteuse 做高品質 GIF、用 concat demuxer 接合片段、加速或慢動作（setpts + atempo）。
---

# FFmpeg 十大常用指令

## 什麼時候用
FFmpeg 的完整說明有一萬三千多行，但大多數人反覆搜尋的就是這 10 個操作。使用者要轉檔、裁切、壓縮、縮放、處理音訊、做 GIF、接合或變速時，照下面的步驟做。

> 註：字幕是 YouTube 自動字幕，選項名稱是我照 FFmpeg 實際語法校正過的（例如字幕的「SS」→ `-ss`、「two」→ `-to`、「C copy」→ `-c copy`、「CA copy」→ `-c:a copy`、「QA2」→ `-q:a 2`、「FFmpeg cat」→ `-f concat`、「set PTS」→ `setpts`、「a tempo」→ `atempo`）。影片口述的是選項和數值，沒有唸出完整指令。下面的指令範例是依口述內容組起來的，檔名是佔位符。

## 步驟

### 1. 轉成到處都能播的 MP4 `[00:20]`
- 視訊用 H.264、色彩格式 YUV420P、音訊用 AAC。`[00:26]`
- 加上 fast start，把索引放到檔案開頭，這樣還沒下載完就能開始播放。`[00:33]`
```
ffmpeg -i input.mov -c:v libx264 -pix_fmt yuv420p -c:a aac -movflags +faststart output.mp4
```
- 影片實例：235 MB 的 ProRes 檔轉完剩約 3.5 MB。`[00:39]`

### 2. 不重新編碼的快速裁切（注意關鍵影格）`[00:47]`
- `-ss` 是起點，`-to` 是終點，兩個都放在 `-i` 輸入**之前**。`[00:50]`
- `-c copy` 代表不重新編碼，瞬間完成，畫質零損失。`[00:56]`
```
ffmpeg -ss 4 -to <終點> -i input.mp4 -c copy output.mp4
```
- 限制：copy 只能從關鍵影格開始。影片要求從第 4 秒開始，檔案實際從第 3 秒開始，檔案裡會有一個註記，請播放器跳過多出來的那一秒。`[01:03]`

### 3. 精準到影格的裁切 `[01:17]`
- 起點、終點跟第 2 步一樣，但改成重新編碼、不用 copy。`[01:19]`
- 用 CRF 18，畫質非常接近原檔。`[01:23]`
```
ffmpeg -ss 4 -to <終點> -i input.mp4 -c:v libx264 -crf 18 output.mp4
```
- 結果剛好從第 4 秒開始，共 150 個影格。`[01:29]`
- 代價是時間，因為每個影格都要重新壓縮。`[01:35]`

### 4. 用 CRF 把檔案變小 `[01:41]`
- CRF 是畫質旋鈕，範圍 0 到 51。數值越低畫質越好、檔案越大，預設是 23。`[01:44]`
```
ffmpeg -i input.mp4 -c:v libx264 -crf 28 output.mp4
```
- 影片實測：CRF 18 → 6.1 MB、23 → 3.7 MB、28 → 2.2 MB。`[01:54]`
- 在你覺得還好看的範圍內，數值盡量調高。`[02:03]`

### 5. 縮放解析度（為什麼用 -2）`[02:07]`
- `480` 是高度，`-2` 讓 FFmpeg 自動算寬度。`[02:10]`
```
ffmpeg -i input.mp4 -vf scale=-2:480 output.mp4
```
- 為什麼不用 `-1`：這個例子用 -1 會算出 853，H.264 不接受奇數尺寸。`-2` 會取到偶數 854，就能成功。`[02:16]`

### 6. 抽出音訊 `[02:33]`
- `-vn` 代表不要視訊。`[02:35]`
- `-c:a copy` 把音訊原封不動逐位元複製出來。`[02:39]`
- MP4 裡的音訊通常是 AAC，所以檔名用 `.m4a`。`[02:44]`
```
ffmpeg -i input.mp4 -vn -c:a copy output.m4a
```
- 要 MP3 的話，把 copy 換成 `-q:a 2`。`[02:52]`
```
ffmpeg -i input.mp4 -vn -q:a 2 output.mp3
```

### 7. 移除音訊 `[02:58]`
- `-an` 代表不要音訊。`-c:v copy` 不動畫面，所以長影片也很快。`[02:58]`
```
ffmpeg -i input.mp4 -an -c:v copy output.mp4
```
- 檔案幾乎不會變小：7.4 MB 只變成 7.15 MB，因為大部分容量都是畫面。`[03:10]`

### 8. 用調色盤做好看的 GIF `[03:20]`
- 直接轉的 GIF 會有雜點、顏色跑掉。原因是 GIF 最多只能有 256 色，而 FFmpeg 一開始用的是通用色盤。`[03:20]`
- 先縮小：每秒 12 格、寬 480。`[03:34]`
- 再用 `palettegen` 替這段影片挑出最合適的顏色，`paletteuse` 用這組顏色繪製。`[03:39]`
```
ffmpeg -i input.mp4 -vf "fps=12,scale=480:-1,split[a][b];[a]palettegen[p];[b][p]paletteuse" output.gif
```
- 檔案會比較大，GIF 要盡量短。`[03:45]`

### 9. 用 concat demuxer 接合片段 `[03:50]`
- 先把要接的檔案依順序列在一個文字檔裡。`[03:54]`
- `-f concat` 讓 FFmpeg 讀這份清單，`-safe 0` 讓它接受任何檔案路徑，`-c copy` 代表完全不重新編碼。`[03:58]`
```
ffmpeg -f concat -safe 0 -i list.txt -c copy output.mp4
```
- 影片實例：三段各 90 格的片段接成一段 270 格。`[04:09]`
- 各片段必須一致：同樣的編碼器、同樣的尺寸、同樣的影格率。`[04:14]`

### 10. 加速或慢動作 `[04:21]`
- 每個影格都有時間戳，`setpts` 把所有時間戳除以 2，速度就變兩倍。`[04:24]`
- `atempo` 對聲音做一樣的事，而且不會讓音調變高。`[04:30]`
```
ffmpeg -i input.mp4 -vf "setpts=PTS/2" -af "atempo=2" output.mp4
```
- 慢動作反過來做：`PTS*2` 配 `atempo=0.5`。`[04:35]`
```
ffmpeg -i input.mp4 -vf "setpts=PTS*2" -af "atempo=0.5" output.mp4
```

## 關鍵參數與快捷鍵

| 參數 / 選項 | 意義（影片說法） | 出處 |
|---|---|---|
| H.264 + YUV420P + AAC | 到處都能播的 MP4 組合 | [00:26] |
| fast start（`-movflags +faststart`） | 索引放到開頭，邊下載邊播 | [00:33] |
| `-ss` / `-to` | 起點／終點，放在輸入之前 | [00:50] |
| `-c copy` | 不重新編碼，瞬間完成、無損，但只能從關鍵影格開始 | [00:56] |
| `-crf 18` | 非常接近原檔畫質（用在精準裁切） | [01:23] |
| CRF 範圍 | 0–51，越低越好看、檔案越大 | [01:44] |
| CRF 預設 | 23 | [01:48] |
| CRF 實測 | 18 → 6.1 MB、23 → 3.7 MB、28 → 2.2 MB | [01:54] |
| `scale=-2:480` | 高 480，寬度自動算並取偶數 | [02:10] |
| `-vn` | 不要視訊 | [02:35] |
| `-c:a copy` | 音訊逐位元複製，MP4 來源存成 `.m4a` | [02:39] |
| `-q:a 2` | 轉成 MP3 時取代 copy | [02:52] |
| `-an` | 不要音訊 | [02:58] |
| `-c:v copy` | 畫面不動 | [03:04] |
| GIF 色數上限 | 256 色 | [03:27] |
| GIF 前處理 | 12 fps、寬 480 | [03:34] |
| `palettegen` / `paletteuse` | 產生專屬色盤／用色盤繪製 | [03:39] |
| `-f concat` | 讀取片段清單文字檔 | [03:58] |
| `-safe 0` | 接受任何檔案路徑 | [04:02] |
| `setpts=PTS/2` + `atempo=2` | 兩倍速，音調不變 | [04:24] |
| `setpts=PTS*2` + `atempo=0.5` | 慢動作 | [04:35] |

## 常見錯誤
- **以為 `-c copy` 能切在任何時間點**：copy 只能從關鍵影格開始。要求第 4 秒，實際從第 3 秒開始（靠檔案內註記讓播放器跳過）。要精準就得重新編碼，代價是耗時。`[01:03]` `[01:35]`
- **縮放用 `-1`**：可能算出奇數寬度（例如 853），H.264 會拒絕。請用 `-2`。`[02:16]`
- **抽出的 AAC 音訊用錯副檔名**：MP4 裡的音訊通常是 AAC，用 `-c:a copy` 時要命名成 `.m4a`。要 MP3 就改用 `-q:a 2`，不要用 copy。`[02:44]` `[02:52]`
- **以為去掉音訊會讓檔案明顯變小**：大部分容量是畫面，7.4 MB 只降到 7.15 MB。`[03:10]`
- **直接轉 GIF**：會出現雜點、顏色跑掉。要先降 fps 和尺寸，再用 palettegen/paletteuse。另外 GIF 檔案偏大，要保持短。`[03:20]` `[03:45]`
- **concat 的片段規格不一致**：編碼器、尺寸、影格率必須相同。`[04:14]`

## 來源
- 影片：ffmpeg in 5 Minutes: The 10 Commands Everyone Searches For
- 網址：https://www.youtube.com/watch?v=KisPbbTXA1g
- 頻道：Alchemical Abyss
- 長度：4:56
- 字幕語言：英文（en）
- 是否自動字幕：是（YouTube auto 自動字幕）。專有名詞已校正，例如 SS→`-ss`、two→`-to`、CA copy→`-c:a copy`、QA2→`-q:a 2`、FFmpeg cat→`-f concat`、Safe zero→`-safe 0`、set PTS→`setpts`、a tempo→`atempo`。

## 補充（非影片內容）
- 上面各步驟的**完整指令寫法**（`-c:v libx264`、`-pix_fmt yuv420p`、`-movflags +faststart`、`-vf scale=...`、GIF 的 `split` 濾鏡串接寫法、`-af` 等）是依影片口述的選項組出來的。影片字幕沒有唸出完整指令，實際畫面上的寫法可能稍有不同。
- concat 清單檔的格式，每行一個檔案：
  ```
  file 'clip1.mp4'
  file 'clip2.mp4'
  file 'clip3.mp4'
  ```
- GIF 的 `scale=480:-1`：GIF 沒有 H.264 的偶數限制，所以這裡用 -1 就可以。
- `-q:a 2` 是 LAME MP3 編碼器的 VBR 品質等級（0 最好、9 最差），2 約相當於 170–210 kbps。
- `atempo` 在較舊的 FFmpeg 版本單次只接受 0.5–2.0，超過範圍要串接多個，例如 `atempo=2,atempo=2` 得到 4 倍速。
- 變速時如果影片沒有音軌，把 `-af` 拿掉，或改用 `-an`。
