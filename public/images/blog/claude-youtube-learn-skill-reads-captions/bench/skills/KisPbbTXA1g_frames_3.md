---
name: ffmpeg-ten-common-commands
description: 最常用的 10 條 ffmpeg 指令速查：轉成到處都能播的 MP4、不重新編碼剪片（及關鍵影格問題）、精準到影格的剪片、用 CRF 縮小檔案、縮放解析度（-2 偶數寬度）、抽出音訊、移除音訊、用調色盤做高品質 GIF、用 concat demuxer 串接片段、加速／慢動作。使用者想用 ffmpeg 轉檔、剪輯、壓縮、改尺寸、處理音軌、做 GIF、合併影片或改變播放速度時觸發。
---

# ffmpeg 最常用的 10 條指令

## 什麼時候用
需要用 ffmpeg 做日常影片處理（轉檔、剪輯、壓縮、縮放、音訊、GIF、合併、變速），又不想翻 13,902 行的 `ffmpeg -h full` 說明時。

## 步驟

0. **[00:00]** 背景：`ffmpeg -h full | wc -l` 在作者筆電上是 13,902 行，但大多數人只需要下面這 10 條。

1. **[00:19] 轉成到處都能播的 MP4**（H.264 影像、yuv420p 色彩、AAC 聲音、索引放檔頭）
   ```bash
   ffmpeg -i input.mov \
     -c:v libx264 \
     -pix_fmt yuv420p \
     -c:a aac \
     -movflags +faststart \
     web.mp4
   ```
   `+faststart` 把索引移到檔案最前面，下載完成前就能開始播放。範例：235 MB 的 ProRes（yuv422p10le，索引在檔尾）→ 3.5 MB 的 H.264／yuv420p。

2. **[00:46] 不重新編碼剪片**（瞬間完成、不損畫質）
   ```bash
   ffmpeg -ss 4 -to 9 -i input.mp4 \
     -c copy \
     clip.mp4
   ```
   `-ss` 是起點、`-to` 是終點，兩者都放在 `-i` **之前**。`-c copy` 表示不重新編碼。
   注意：copy 只能從關鍵影格開始，檔案會從 `-ss` 之前最近的關鍵影格開始。範例要 4–9 秒（150 格），檔案實際是 3–9.07 秒（182 格）；檔案裡會有註記請播放器跳過多出來的那一秒。

3. **[01:16] 精準剪到影格**：起訖時間相同，但改成重新編碼
   ```bash
   ffmpeg -ss 4 -to 9 -i input.mp4 \
     -c:v libx264 -crf 18 \
     -c:a aac \
     exact.mp4
   ```
   CRF 18 非常接近原畫質。結果正好從第 4 秒開始，150 格。代價是時間：每一格都要重新壓縮，比較慢。

4. **[01:41] 縮小檔案（CRF）**
   ```bash
   ffmpeg -i input.mp4 \
     -c:v libx264 -crf 28 \
     -c:a copy \
     small.mp4
   ```
   CRF 是畫質旋鈕，0～51；數字越低越好看、檔案越大；預設 23。範例（原檔 7.4 MB）：CRF 18 → 6.1 MB、23 → 3.7 MB、28 → 2.2 MB。在你覺得還好看的前提下盡量調高。

5. **[02:07] 縮放到 480 高**
   ```bash
   ffmpeg -i input.mp4 \
     -vf scale=-2:480 \
     -c:a copy \
     480p.mp4
   ```
   480 是高度，`-2` 讓 ffmpeg 依比例算寬度並取偶數。1920×1080 → 854×480。

6. **[02:32] 抽出音訊（原封不動）**
   ```bash
   ffmpeg -i input.mp4 \
     -vn \
     -c:a copy \
     audio.m4a
   ```
   `-vn` = 不要影像；`-c:a copy` 逐位元照搬聲音。MP4 裡的聲音通常是 AAC，所以副檔名用 `.m4a`。範例 7.4 MB → 0.24 MB。
   要 MP3：把 copy 換成 `-q:a 2`，即 `ffmpeg -i input.mp4 -vn -q:a 2 audio.mp3`。

7. **[02:58] 移除音訊**
   ```bash
   ffmpeg -i input.mp4 \
     -an \
     -c:v copy \
     silent.mp4
   ```
   `-an` = 不要聲音；`-c:v copy` 影像不動，長片也很快。檔案幾乎沒變小（7.4 MB → 7.15 MB），因為大部分是畫面。

8. **[03:19] 好看的 GIF（調色盤）**
   ```bash
   ffmpeg -ss 4 -t 4 -i input.mp4 -vf "
       fps=12, scale=480:-1:flags=lanczos,
       split [a][b];
       [a] palettegen [p];
       [b][p] paletteuse
     " clip.gif
   ```
   GIF 只能有 256 色，ffmpeg 預設用通用色盤，結果會有雜點、偏色。先縮小（每秒 12 格、480 寬），再用 `palettegen` 為這段片子挑最佳 256 色，`paletteuse` 用它來繪製。檔案會變大（範例 0.65 MB → 1.7 MB），所以 GIF 要短。

9. **[03:50] 首尾串接片段（concat demuxer，不重新編碼）**
   ```bash
   printf "file '%s'\n" \
     part1.mp4 part2.mp4 part3.mp4 > list.txt
   ffmpeg -f concat -safe 0 -i list.txt \
     -c copy \
     joined.mp4
   ```
   先把檔案依序列在文字檔；`-f concat` 讓 ffmpeg 讀這份清單；`-safe 0` 允許任意路徑；`-c copy` 不重新編碼。範例：3 段各 90 格 → 一段 270 格。

10. **[04:21] 兩倍速／慢動作**
    ```bash
    ffmpeg -i input.mp4 \
      -vf setpts=PTS/2 \
      -af atempo=2 \
      fast.mp4
    ```
    每格都有時間戳，`setpts=PTS/2` 把它們全部除以 2；`atempo` 對聲音做同樣的事且不升調。範例 12.00 s → 6.07 s。
    慢動作反過來：`-vf setpts=PTS*2 -af atempo=0.5`。

## 關鍵參數與快捷鍵

| 參數 | 意義 / 影片中的值 |
|---|---|
| `-c:v libx264` | H.264 影像編碼 |
| `-pix_fmt yuv420p` | 4:2:0 色彩，相容性最好 |
| `-c:a aac` | AAC 聲音 |
| `-movflags +faststart` | 索引放檔頭，邊下載邊播 |
| `-ss` / `-to` | 起點 / 終點（秒），放在 `-i` 前；範例 4、9 |
| `-t` | 長度（GIF 範例 `-t 4`） |
| `-c copy` / `-c:v copy` / `-c:a copy` | 不重新編碼（全部／影像／聲音） |
| `-crf` | 0–51，越低越好越大；預設 23；精準剪片用 18；縮檔範例 28 |
| `-vf scale=-2:480` | 高 480，寬自動且為偶數 |
| `-vn` / `-an` | 不要影像 / 不要聲音 |
| `-q:a 2` | 輸出 MP3 時取代 `-c:a copy` |
| `fps=12, scale=480:-1:flags=lanczos` | GIF 先降格率、縮寬 |
| `palettegen` / `paletteuse` | 產生該片專屬 256 色盤 / 用色盤繪製 |
| `-f concat -safe 0 -i list.txt` | 讀清單串接、允許任意路徑 |
| `setpts=PTS/2`、`atempo=2` | 兩倍速 |
| `setpts=PTS*2`、`atempo=0.5` | 慢動作（半速） |

## 常見錯誤
- **`-c copy` 剪片起點不準**：只能從關鍵影格開始，檔案會從 `-ss` 前最近的關鍵影格起（要 4 s 卻從 3 s 開始）。需要精準就改成重新編碼（步驟 3），代價是較慢。
- **`scale=-1:480` 失敗**：寬度算出 853（奇數），libx264 報錯 `width not divisible by 2 (853x480)`。改用 `-2` 取偶數 854。
- **直接轉 GIF 很醜**：通用色盤造成雜點、偏色；要用 palettegen + paletteuse。另外調色盤版本檔案較大，GIF 要短。
- **串接的片段不一致**：concat + `-c copy` 要求所有片段相同編碼、相同尺寸、相同格率。
- **以為移除音訊能大幅縮檔**：影像佔絕大部分，移掉音訊只從 7.4 MB 變 7.15 MB。
- **抽出的 AAC 取錯副檔名**：MP4 內通常是 AAC，`-c:a copy` 時要存成 `.m4a`。

## 來源
- 影片：ffmpeg in 5 Minutes: The 10 Commands Everyone Searches For
- 網址：https://www.youtube.com/watch?v=KisPbbTXA1g
- 頻道：Alchemical Abyss
- 長度：約 4 分 56 秒
- 字幕語言：英文（en），**自動字幕**。已依影格校正聽寫錯誤：「SS / two」→ `-ss` / `-to`、「C copy」→ `-c copy`、「CA / CV copy」→ `-c:a` / `-c:v copy`、「VN / AN」→ `-vn` / `-an`、「QA2」→ `-q:a 2`、「FFmpeg cat」→ `-f concat`、「Safe zero」→ `-safe 0`、「set PTS」→ `setpts`、「a tempo」→ `atempo`。
- 片尾提到測試素材來自該頻道的 falling sand world 直播。

## 補充（非影片內容）
- `atempo` 在較舊版本的 ffmpeg 單一濾鏡只接受 0.5–2.0，超過要串接（如 `atempo=2,atempo=2` 做 4 倍速）。
- `-ss` 放在 `-i` 之後也可行（輸出端定位），但會先解碼前段，較慢。
- 步驟 2 若播放器不認得那個「跳過」註記，開頭會多出約 1 秒畫面。
