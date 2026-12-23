---
name: ffmpeg-top10-commands
description: 用 FFmpeg 處理影片的 10 個常用操作：轉成到處都能播的 MP4、不重新編碼快速剪輯、逐格精準剪輯、用 CRF 壓小檔案、縮放尺寸（-2 偶數寬）、抽出音訊、移除音訊、用調色盤做好看的 GIF、用 concat demuxer 串接片段、加速或慢動作。當使用者要用 ffmpeg 轉檔、剪片、壓縮、改解析度、抽音軌/去音軌、做 GIF、合併影片或改變播放速度時觸發。
---

# FFmpeg 最常被搜尋的 10 個指令

## 什麼時候用
使用者要用 FFmpeg 做日常影片處理（轉檔、剪輯、壓縮、縮放、音訊處理、GIF、合併、變速），又不想翻 13,902 行的完整說明時使用。

## 步驟

> 字幕為自動聽寫，影片口述的參數已校正為實際 FFmpeg 寫法（如「SS」→ `-ss`、「C copy」→ `-c copy`、「QA2」→ `-q:a 2`、「FFmpeg cat」→ `-f concat`、「set PTS」→ `setpts`、「A tempo」→ `atempo`）。完整指令範本見「補充」。

1. **[00:19] 轉成到處都能播的 MP4**
   - 影片編碼用 H.264、色彩格式 YUV420P（`-pix_fmt yuv420p`）、音訊用 AAC。
   - 加上 fast start（`-movflags +faststart`），把索引放到檔案前面，下載完成前就能開始播放。
   - 影片實例：235 MB 的 ProRes 檔轉完約 3.5 MB。

2. **[00:46] 不重新編碼的快速剪輯**
   - `-ss` 是起點、`-to` 是終點，兩者都放在輸入（`-i`）**之前**。
   - `-c copy` 表示不重新編碼：瞬間完成、不損畫質。
   - 注意：copy 只能從關鍵影格開始。影片中要求從第 4 秒開始，檔案實際從第 3 秒開始；檔案裡會留一個註記，請播放器跳過多出來的那一秒。

3. **[01:16] 逐格精準剪輯**
   - 起點、終點寫法與第 2 步相同，但改成重新編碼而不是 copy，用 `-crf 18`（非常接近原檔）。
   - 結果檔案精準從第 4 秒開始，共 150 格。
   - 代價是時間：每一格都要重新壓縮。

4. **[01:41] 用 CRF 讓檔案變小**
   - CRF 是畫質旋鈕，範圍 0–51；越低越好看、檔案越大；預設 23。
   - 影片實例：CRF 18 → 6.1 MB、23 → 3.7 MB、28 → 2.2 MB。
   - 在自己覺得還好看的前提下盡量調高。

5. **[02:07] 縮放尺寸，以及為什麼用 -2**
   - `scale=-2:480`：480 是高度，`-2` 讓 FFmpeg 自動算寬度。
   - 不用 `-1` 的原因：此例會算出 853，而 H.264 拒絕奇數尺寸；`-2` 會取偶數 854，就能成功。

6. **[02:32] 抽出音訊**
   - `-vn`：不要影像。
   - `-c:a copy`：原封不動（逐位元）取出音訊。
   - MP4 裡的音訊通常是 AAC，所以輸出檔名用 `.m4a`。
   - 想要 MP3：把 copy 換成 `-q:a 2`。

7. **[02:58] 移除音訊**
   - `-an`：不要音訊。
   - `-c:v copy`：畫面不動，長影片也很快。
   - 檔案幾乎不會變小（實例 7.4 MB → 7.15 MB），因為大部分是畫面資料。

8. **[03:19] 用調色盤做好看的 GIF**
   - 直接轉出的 GIF 會有雜點、顏色偏掉：GIF 最多 256 色，而 FFmpeg 預設用通用色盤。
   - 先縮小：每秒 12 格（`fps=12`）、寬 480。
   - 再用 `palettegen` 針對這段影片挑出最佳顏色，`paletteuse` 用這組顏色繪製。
   - 檔案會比較大，GIF 要保持短。

9. **[03:50] 用 concat demuxer 串接片段**
   - 先把要串的檔案依序列在一個文字檔中。
   - `-f concat` 讓 FFmpeg 讀這份清單；`-safe 0` 允許任何檔案路徑；`-c copy` 不重新編碼。
   - 實例：3 段各 90 格的片段合成一段 270 格。
   - 片段必須一致：相同編碼、相同尺寸、相同影格率。

10. **[04:21] 兩倍速，或慢動作**
    - 每一格都有時間戳，`setpts=PTS/2` 把所有時間戳除以 2。
    - `atempo=2` 對聲音做同樣的事，且不會讓音調變高。
    - 慢動作反過來：`setpts=PTS*2` 搭配 `atempo=0.5`。

## 關鍵參數與快捷鍵

| 參數 / 選項 | 用途 | 影片提到的數值 / 說明 |
|---|---|---|
| H.264 + `-pix_fmt yuv420p` + AAC | 相容性最高的 MP4 | 「到處都能播」 |
| `-movflags +faststart` | 索引放前面，邊下載邊播 | — |
| `-ss` / `-to` | 剪輯起點 / 終點 | 放在 `-i` 之前 |
| `-c copy` | 不重新編碼（串流複製） | 瞬間、無損，但從關鍵影格開始 |
| `-crf` | 畫質控制 | 範圍 0–51，預設 23；18 很接近原檔；18/23/28 → 6.1/3.7/2.2 MB |
| `scale=-2:480` | 依高度縮放、寬度自動取偶數 | `-1` 得 853（失敗），`-2` 得 854 |
| `-vn` | 去除影像 | 抽音訊用 |
| `-an` | 去除音訊 | — |
| `-c:a copy` | 音訊原樣複製 | MP4 內通常 AAC → 存 `.m4a` |
| `-q:a 2` | 轉 MP3 時的音質設定 | 取代 `-c:a copy` |
| `-c:v copy` | 影像原樣複製 | 去音訊時用 |
| `fps=12`、寬 480 | GIF 前置縮小 | — |
| `palettegen` / `paletteuse` | 產生 / 套用專屬調色盤 | GIF 上限 256 色 |
| `-f concat` | 使用 concat demuxer 讀清單 | — |
| `-safe 0` | 允許任意檔案路徑 | — |
| `setpts=PTS/2` / `setpts=PTS*2` | 影像加速 / 慢動作 | — |
| `atempo=2` / `atempo=0.5` | 音訊加速 / 減速，不變調 | — |

## 常見錯誤
- **以為 `-c copy` 剪輯是精準的**：copy 只能從關鍵影格開始，要求第 4 秒實際從第 3 秒開始；要精準就重新編碼（如 `-crf 18`），但會花較多時間。
- **縮放寬度用 `-1`**：可能算出奇數（如 853），H.264 拒絕奇數尺寸；改用 `-2`。
- **直接轉 GIF**：會有雜點、顏色偏差；要先縮小再用 `palettegen` + `paletteuse`。
- **GIF 太長**：調色盤版 GIF 檔案較大，要保持短。
- **串接規格不一致的片段**：concat + `-c copy` 要求相同編碼、尺寸、影格率。
- **期待去掉音訊能大幅縮小檔案**：實例只從 7.4 MB 變 7.15 MB，大部分體積是畫面。
- **抽出的 AAC 音訊用錯副檔名**：MP4 內通常是 AAC，以 copy 抽出應命名為 `.m4a`；要 MP3 就改用 `-q:a 2` 重新編碼。
- **CRF 調太高**：CRF 越高畫質越差，只調到自己仍覺得好看為止。

## 來源
- 影片：ffmpeg in 5 Minutes: The 10 Commands Everyone Searches For
- 網址：https://www.youtube.com/watch?v=KisPbbTXA1g
- 頻道：Alchemical Abyss
- 長度：約 4 分 56 秒
- 字幕語言：英文（en）
- 是否自動字幕：是（auto，機器聽寫；參數名稱已依 FFmpeg 實際寫法校正）

## 補充（非影片內容）

以下完整指令是依影片口述參數重建的範本，影片畫面上的實際指令未出現在字幕中；檔名、`libx264`/`aac`/`libmp3lame` 等編碼器名稱、清單檔格式、filter 串接寫法屬於補充。

```bash
# 1. 相容 MP4
ffmpeg -i input.mov -c:v libx264 -pix_fmt yuv420p -c:a aac -movflags +faststart output.mp4

# 2. 快速剪輯（從關鍵影格開始）
ffmpeg -ss 4 -to 9 -i input.mp4 -c copy cut.mp4

# 3. 精準剪輯（重新編碼）
ffmpeg -ss 4 -to 9 -i input.mp4 -c:v libx264 -crf 18 -c:a aac cut_exact.mp4

# 4. 用 CRF 壓縮
ffmpeg -i input.mp4 -c:v libx264 -crf 28 -c:a copy smaller.mp4

# 5. 縮放到高 480、寬自動取偶數
ffmpeg -i input.mp4 -vf scale=-2:480 -c:v libx264 -c:a copy small.mp4

# 6. 抽出音訊（原樣）/ 轉 MP3
ffmpeg -i input.mp4 -vn -c:a copy audio.m4a
ffmpeg -i input.mp4 -vn -c:a libmp3lame -q:a 2 audio.mp3

# 7. 移除音訊
ffmpeg -i input.mp4 -an -c:v copy silent.mp4

# 8. 調色盤 GIF（單一指令版）
ffmpeg -i input.mp4 -vf "fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse" out.gif

# 9. 串接：list.txt 每行一個 file '路徑'
#   file 'clip1.mp4'
#   file 'clip2.mp4'
#   file 'clip3.mp4'
ffmpeg -f concat -safe 0 -i list.txt -c copy joined.mp4

# 10. 兩倍速 / 慢動作
ffmpeg -i input.mp4 -filter_complex "[0:v]setpts=PTS/2[v];[0:a]atempo=2[a]" -map "[v]" -map "[a]" fast.mp4
ffmpeg -i input.mp4 -filter_complex "[0:v]setpts=PTS*2[v];[0:a]atempo=0.5[a]" -map "[v]" -map "[a]" slow.mp4
```

- `-ss` 放在 `-i` 前面且重新編碼時，新版 FFmpeg 會做到逐格精準；放在 `-i` 後面也精準，但需解碼前段，較慢。
- 較舊版本的 `atempo` 單一濾鏡只接受 0.5–2.0，超出範圍可串接多個（例如 `atempo=2,atempo=2` 得 4 倍）。
- `-safe 0` 會放寬路徑限制，清單來源不可信時要小心。
- concat demuxer 規格不一致時，可改用 `concat` filter（需重新編碼）。
