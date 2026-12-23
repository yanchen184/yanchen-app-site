---
name: ffmpeg-ten-common-commands
description: 最常用的 10 個 ffmpeg 指令速查：轉成到處都能播的 MP4、不重新編碼快速剪輯、精準到影格的剪輯、用 CRF 壓縮檔案、等比例縮放（scale=-2）、抽出音訊、移除音訊、用調色盤產生好看的 GIF、用 concat demuxer 串接片段、加速或慢動作。使用者要用 ffmpeg 轉檔、剪片、壓縮、縮放、處理音軌、做 GIF、合併影片或變速時觸發。
---

# ffmpeg 十個最常被搜尋的指令

## 什麼時候用
需要用 ffmpeg 做日常影片處理（轉檔、剪輯、壓縮、縮放、音訊、GIF、合併、變速），又不想翻 13,902 行的完整說明（`ffmpeg -h full | wc -l`）時，直接套用下面的指令範本。

## 步驟

指令照影片畫面上的 `tutorials/ffmpeg_ten_commands.sh` 抄錄（bash 語法，`\` 換行）。

1. **[00:19] 轉成到處都能播的 MP4**：H.264 影像、yuv420p（4:2:0）色彩、AAC 音訊，並用 faststart 把索引放到檔案開頭，下載還沒完成就能開始播。
   ```bash
   ffmpeg -i input.mov \
     -c:v libx264 \
     -pix_fmt yuv420p \
     -c:a aac \
     -movflags +faststart \
     web.mp4
   ```
   [00:39] 範例：ProRes / yuv422p10le、235 MB、索引在檔尾 → H.264 / yuv420p、3.5 MB、索引在檔頭。

2. **[00:46] 不重新編碼的快速剪輯**：`-ss` 是開始、`-to` 是結束，兩者都放在 `-i` 前面；`-c copy` 表示不重新編碼，瞬間完成且不損失畫質。
   ```bash
   ffmpeg -ss 4 -to 9 -i input.mp4 \
     -c copy \
     clip.mp4
   ```
   [01:03] 注意：copy 只能從關鍵影格開始，檔案會從 `-ss` 之前最近的那個關鍵影格開始。範例要求 4–9 秒（150 格），實際檔案是 3–9.07 秒（182 格）；檔案裡有註記請播放器跳過多出來的那一秒。

3. **[01:16] 精準到影格的剪輯**：開始和結束時間一樣，但改成重新編碼而不是 copy；CRF 18 很接近原檔。
   ```bash
   ffmpeg -ss 4 -to 9 -i input.mp4 \
     -c:v libx264 -crf 18 \
     -c:a aac \
     exact.mp4
   ```
   [01:29] 結果剛好從第 4 秒開始，4–9 秒＝150 格。[01:35] 代價是時間，因為每一格都要重新壓縮。

4. **[01:41] 用 CRF 縮小檔案**：CRF 是品質旋鈕，範圍 0–51，數字越低畫質越好、檔案越大，預設 23。
   ```bash
   ffmpeg -i input.mp4 \
     -c:v libx264 -crf 28 \
     -c:a copy \
     small.mp4
   ```
   [01:54] 範例（原檔 7.4 MB）：CRF 18 → 6.1 MB、CRF 23 → 3.7 MB、CRF 28 → 2.2 MB。[02:03] 在你看起來還可以的前提下，CRF 盡量往高調。

5. **[02:07] 縮放到 480 像素高**：`480` 是高度，`-2` 讓 ffmpeg 依比例算出寬度，並取偶數。
   ```bash
   ffmpeg -i input.mp4 \
     -vf scale=-2:480 \
     -c:a copy \
     480p.mp4
   ```
   [02:16] 1920×1080 的原檔用 `-1` 會算出 853 寬，H.264 不接受奇數尺寸（`[libx264] width not divisible by 2 (853x480)`）；[02:25] 用 `-2` 會取到偶數 854，輸出 854×480，可以正常編碼。

6. **[02:32] 抽出音訊（不動原始資料）**：`-vn` 不要影像，`-c:a copy` 原封不動地（bit for bit）取出聲音。
   ```bash
   ffmpeg -i input.mp4 \
     -vn \
     -c:a copy \
     audio.m4a
   ```
   [02:44] MP4 裡的聲音通常是 AAC，所以副檔名用 `.m4a`（範例 7.4 MB → 0.24 MB）。[02:52] 要 MP3 的話，把 copy 換成 `-q:a 2`：`-vn -q:a 2 audio.mp3`。

7. **[02:58] 移除音訊**：`-an` 不要音訊，`-c:v copy` 影像不重新編碼，影片再長也很快。
   ```bash
   ffmpeg -i input.mp4 \
     -an \
     -c:v copy \
     silent.mp4
   ```
   [03:10] 檔案幾乎沒變小：7.4 MB → 7.15 MB，因為絕大部分都是影像。

8. **[03:19] 產生好看的 GIF**：GIF 只能有 256 色，ffmpeg 預設用一組通用色盤，直接轉會有雜點又偏色。[03:34] 先縮小（每秒 12 格、寬 480），[03:39] 再用 palettegen 替這段片段挑出最好的 256 色，paletteuse 用這組顏色來畫。
   ```bash
   ffmpeg -ss 4 -t 4 -i input.mp4 -vf "
       fps=12, scale=480:-1:flags=lanczos,
       split [a][b];
       [a] palettegen [p];
       [b][p] paletteuse
     " clip.gif
   ```
   [03:45] 檔案會變大（範例 480×270、12 fps：通用色盤 0.65 MB → 專屬色盤 1.7 MB），GIF 要保持短。

9. **[03:50] 頭尾相接串接片段（不重新編碼）**：先把檔案依序寫進文字檔，再用 `-f concat` 讀這份清單；`-safe 0` 讓它接受任何檔案路徑；`-c copy` 不重新編碼。
   ```bash
   printf "file '%s'\n" \
     part1.mp4 part2.mp4 part3.mp4 > list.txt
   ffmpeg -f concat -safe 0 -i list.txt \
     -c copy \
     joined.mp4
   ```
   `list.txt` 內容：
   ```
   file 'part1.mp4'
   file 'part2.mp4'
   file 'part3.mp4'
   ```
   [04:09] 3 段各 90 格（各 3 秒）→ 一段 270 格（9 秒），沒有任何一格重新編碼。[04:14] 片段必須一致：同編碼、同尺寸、同影格率。

10. **[04:21] 兩倍速**：每一格都有時間戳，`setpts=PTS/2` 把它們全部除以 2；`atempo=2` 對聲音做同樣的事，而且不會讓音調變高。
    ```bash
    ffmpeg -i input.mp4 \
      -vf setpts=PTS/2 \
      -af atempo=2 \
      fast.mp4
    ```
    範例：12.00 秒（360 格）→ 6.07 秒（182 格）。[04:35] 慢動作反過來做：`setpts=PTS*2` 加上 `atempo=0.5`。

## 關鍵參數與快捷鍵

| 參數 / 數值 | 意義（影片說法） | 出現在 |
|---|---|---|
| `-c:v libx264` | H.264 影像編碼 | 1、3、4 |
| `-pix_fmt yuv420p` | 4:2:0 色彩，到處都能播 | 1 |
| `-c:a aac` | AAC 音訊 | 1、3 |
| `-movflags +faststart` | 索引放檔頭，邊下載邊播 | 1 |
| `-ss 4` / `-to 9` | 開始／結束時間（秒），放在 `-i` 前 | 2、3 |
| `-t 4` | 長度 4 秒 | 8 |
| `-c copy` | 不重新編碼：瞬間完成、不損畫質 | 2、9 |
| `-crf 18` | 非常接近原檔 | 3、4 |
| `-crf` 範圍 0–51，預設 23 | 越低越好看、越大 | 4 |
| `-vf scale=-2:480` | 高 480，寬自動算並取偶數 | 5 |
| `-vn` / `-an` | 不要影像／不要音訊 | 6 / 7 |
| `-c:a copy` / `-c:v copy` | 音訊／影像原封不動複製 | 6、4、5 / 7 |
| `-q:a 2` | 輸出 MP3 時取代 `-c:a copy` | 6 |
| `fps=12, scale=480:-1:flags=lanczos` | GIF 先降到 12 fps、480 寬 | 8 |
| `palettegen` / `paletteuse` | 產生片段專屬 256 色色盤／用它來畫 | 8 |
| `-f concat -safe 0 -i list.txt` | 讀檔案清單；接受任何路徑 | 9 |
| `setpts=PTS/2`、`atempo=2` | 兩倍速（音調不變） | 10 |
| `setpts=PTS*2`、`atempo=0.5` | 慢動作 | 10 |

## 常見錯誤
- **用 `-c copy` 剪輯以為很精準**：copy 只能從關鍵影格開始，範例要 4 秒開始，實際檔案從 3 秒開始（182 格而不是 150 格）。要精準就改用第 3 步重新編碼，代價是比較慢。
- **縮放用 `scale=-1:480`**：寬度可能算成奇數（853），libx264 會報錯 `width not divisible by 2`。改用 `-2`。
- **直接把影片轉成 GIF**：用通用色盤，會有雜點、偏色。要用 palettegen + paletteuse；而且檔案會變大，GIF 要短。
- **以為移除音訊能大幅縮小檔案**：只會從 7.4 MB 變 7.15 MB，大部分都是影像。
- **串接不一致的片段**：concat + `-c copy` 要求所有片段同編碼、同尺寸、同影格率。
- **抽出 AAC 音訊卻用錯副檔名**：MP4 裡通常是 AAC，用 `-c:a copy` 時檔名要取 `.m4a`；要 MP3 得改用 `-q:a 2` 重新編碼。

## 來源
- 影片：ffmpeg in 5 Minutes: The 10 Commands Everyone Searches For
- 網址：https://www.youtube.com/watch?v=KisPbbTXA1g
- 頻道：Alchemical Abyss
- 長度：約 4 分 56 秒（296 秒）
- 字幕：英文（en），YouTube 自動字幕（auto）。已依影格校正機器聽寫的錯誤：「SS / two」→ `-ss` / `-to`、「C copy」→ `-c copy`、「VN」→ `-vn`、「CA copy」→ `-c:a copy`、「QA2」→ `-q:a 2`、「AN」→ `-an`、「CV copy」→ `-c:v copy`、「FFmpeg cat」→ `-f concat`、「Safe zero」→ `-safe 0`、「set PTS」→ `setpts`、「A tempo」→ `atempo`；字幕裡的 `[music]`、`[crying]` 是雜訊標記，不是內容。

## 補充（非影片內容）
- 第 9 步的 `printf ... > list.txt` 是 bash 寫法。在 Windows PowerShell 可以改用：`"part1.mp4","part2.mp4","part3.mp4" | ForEach-Object { "file '$_'" } | Set-Content -Encoding ascii list.txt`；而且 PowerShell 用反引號 `` ` `` 換行，不是 `\`。
- 第 8 步多行的 `-vf "..."` 字串在 bash 可以這樣寫；在其他 shell 建議整理成一行：`-vf "fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse"`。
- `-q:a 2` 轉 MP3 要靠 libmp3lame 編碼器（一般的 ffmpeg 建置都有）；這是 VBR 品質等級，數字越小品質越高。
- `atempo` 單一濾鏡在舊版 ffmpeg 只接受 0.5–2.0，要更極端的倍速可以串多個，例如 `atempo=2,atempo=2` 就是 4 倍。
- 只有影像沒有音軌的檔案做第 10 步時，要拿掉 `-af atempo=...`，不然可能報錯。
