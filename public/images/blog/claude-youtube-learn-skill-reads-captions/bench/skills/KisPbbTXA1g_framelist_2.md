---
name: ffmpeg-ten-common-commands
description: 用 ffmpeg 處理日常影片任務時使用：轉成到處都能播的 MP4（H.264/yuv420p/AAC/faststart）、不重新編碼快速剪片或精準到影格剪片、用 CRF 壓小檔案、縮放解析度（scale=-2:480）、抽出音訊或移除音訊、用 palettegen/paletteuse 做好看的 GIF、用 concat demuxer 串接片段、用 setpts/atempo 加速或慢動作。當使用者問「ffmpeg 怎麼轉檔／剪片／壓縮／縮小／抽音軌／去聲音／做 GIF／合併影片／變速」時觸發。
---

# ffmpeg 最常被搜尋的 10 個指令

## 什麼時候用
需要用 ffmpeg 做常見的影片處理（轉檔、剪輯、壓縮、縮放、音訊處理、GIF、串接、變速），想直接套一條驗證過的指令，不必翻 `ffmpeg -h full` 那 13,902 行說明時。

## 步驟

0. **[00:00] 背景**：`ffmpeg -h full | wc -l` 在作者筆電上是 13,902 行，但大多數人只需要下面 10 個指令。

1. **[00:19] 轉成到處都能播的 MP4**：H.264 影像、yuv420p（4:2:0）色彩、AAC 聲音，並把索引放到檔案前面。
   ```bash
   ffmpeg -i input.mov \
     -c:v libx264 \
     -pix_fmt yuv420p \
     -c:a aac \
     -movflags +faststart \
     web.mp4
   ```
   - [00:33] `+faststart` 把索引（index）放到檔案前端，下載還沒完成就能開始播放。
   - [00:39] 範例：ProRes / yuv422p10le 的 235 MB 檔 → H.264 / yuv420p 的 3.5 MB。

2. **[00:46] 不重新編碼剪一段（瞬間完成、無損）**：
   ```bash
   ffmpeg -ss 4 -to 9 -i input.mp4 \
     -c copy \
     clip.mp4
   ```
   - [00:47] `-ss` 是起點、`-to` 是終點，兩者都放在 `-i` 之前。
   - [00:56] `-c copy` = 不重新編碼，瞬間完成且不損畫質。
   - [01:03] 注意關鍵影格限制：copy 只能從關鍵影格開始，檔案會從 `-ss` 之前最後一個關鍵影格開始。範例要求 4–9 秒（150 影格），實際檔案是 3–9.07 秒（182 影格）；檔案內有一個標記請播放器跳過多出來的那一秒。

3. **[01:16] 精準剪到影格**：起訖不變，改成重新編碼。
   ```bash
   ffmpeg -ss 4 -to 9 -i input.mp4 \
     -c:v libx264 -crf 18 \
     -c:a aac \
     exact.mp4
   ```
   - [01:23] CRF 18 非常接近原畫質。
   - [01:29] 結果剛好從第 4 秒開始，4–9 秒 = 150 影格。
   - [01:35] 代價是時間：每一格都要重新壓縮，比較慢。

4. **[01:41] 把檔案壓小（CRF）**：
   ```bash
   ffmpeg -i input.mp4 \
     -c:v libx264 -crf 28 \
     -c:a copy \
     small.mp4
   ```
   - [01:44] CRF 是畫質旋鈕，範圍 0–51；數字越低越好看、檔案越大；預設 23。
   - [01:54] 範例（原檔 7.4 MB）：CRF 18 → 6.1 MB、CRF 23 → 3.7 MB、CRF 28 → 2.2 MB。
   - [02:03] 在你覺得還好看的前提下盡量調高。

5. **[02:07] 縮放解析度（高 480）**：
   ```bash
   ffmpeg -i input.mp4 \
     -vf scale=-2:480 \
     -c:a copy \
     480p.mp4
   ```
   - [02:10] 480 是高度，`-2` 讓 ffmpeg 自動算寬度並保持比例。
   - [02:16] 不用 `-1`：1920×1080 縮到 480 高時 `-1` 算出寬 853，libx264 報錯 `width not divisible by 2 (853x480)`，H.264 不接受奇數尺寸。
   - [02:25] `-2` 會取最接近的偶數 → 854×480，可以成功。

6. **[02:32] 抽出音訊（原封不動）**：
   ```bash
   ffmpeg -i input.mp4 \
     -vn \
     -c:a copy \
     audio.m4a
   ```
   - [02:35] `-vn` = 不要影像。
   - [02:39] `-c:a copy` 逐位元照搬聲音（範例 7.4 MB 影片 → 0.24 MB 音訊）。
   - [02:44] MP4 裡的聲音通常是 AAC，所以副檔名用 `.m4a`。
   - [02:52] 想要 MP3：把 copy 換成 `-q:a 2`，即 `ffmpeg -i input.mp4 -vn -q:a 2 audio.mp3`。

7. **[02:58] 移除音訊**：
   ```bash
   ffmpeg -i input.mp4 \
     -an \
     -c:v copy \
     silent.mp4
   ```
   - [02:58] `-an` = 不要音訊。
   - [03:04] `-c:v copy` 影像完全不動，長片也很快。
   - [03:10] 檔案幾乎沒變小：7.4 MB → 7.15 MB，因為大部分都是影像。

8. **[03:19] 做好看的 GIF（自訂調色盤）**：
   ```bash
   ffmpeg -ss 4 -t 4 -i input.mp4 -vf "
       fps=12, scale=480:-1:flags=lanczos,
       split [a][b];
       [a] palettegen [p];
       [b][p] paletteuse
     " clip.gif
   ```
   - [03:20] 直接轉的 GIF 會有雜點、顏色偏掉。
   - [03:27] GIF 最多只有 256 色，ffmpeg 預設用一組通用色盤。
   - [03:34] 先縮小：每秒 12 格、寬 480。
   - [03:39] `palettegen` 為這段影片挑出最佳的 256 色，`paletteuse` 用這組顏色繪製。
   - [03:45] 檔案會變大（範例 0.65 MB → 1.7 MB），GIF 要保持短。

9. **[03:50] 串接片段（concat demuxer）**：
   ```bash
   printf "file '%s'\n" \
     part1.mp4 part2.mp4 part3.mp4 > list.txt
   ffmpeg -f concat -safe 0 -i list.txt \
     -c copy \
     joined.mp4
   ```
   - [03:54] 先把檔案依順序寫進文字檔（每行 `file 'partN.mp4'`）。
   - [03:58] `-f concat` 讓 ffmpeg 讀這份清單。
   - [04:02] `-safe 0` 讓它接受任何檔案路徑。
   - [04:06] `-c copy` 不重新編碼：3 段各 90 影格 → 一段 270 影格。
   - [04:14] 各片段必須一致：相同編碼、相同尺寸、相同影格率。

10. **[04:21] 兩倍速／慢動作**：
    ```bash
    ffmpeg -i input.mp4 \
      -vf setpts=PTS/2 \
      -af atempo=2 \
      fast.mp4
    ```
    - [04:24] 每一格都有時間戳，`setpts=PTS/2` 把它們全部除以 2（範例 12.00 s / 360 格 → 6.07 s）。
    - [04:30] `atempo` 對聲音做一樣的事，且不會升高音調。
    - [04:35] 慢動作反過來：`setpts=PTS*2` 加 `atempo=0.5`。

## 關鍵參數與快捷鍵

| 參數／選項 | 意義 | 影片中的值／例子 |
|---|---|---|
| `-c:v libx264` | H.264 影像編碼 | 轉檔、精準剪、壓縮 |
| `-pix_fmt yuv420p` | 4:2:0 色彩，相容性高 | 轉檔 |
| `-c:a aac` | AAC 聲音 | 轉檔、精準剪 |
| `-movflags +faststart` | 索引放檔頭，可邊下載邊播 | 轉檔 |
| `-ss` / `-to` | 起點／終點（放在 `-i` 前） | `-ss 4 -to 9` |
| `-t` | 持續時間 | GIF：`-ss 4 -t 4` |
| `-c copy` | 不重新編碼（所有串流） | 快速剪、串接 |
| `-c:a copy` / `-c:v copy` | 只複製音訊／影像 | 抽音訊、去音訊、壓縮、縮放 |
| `-crf` | 畫質旋鈕 0–51，越低越好、檔越大，預設 23 | 18（接近原畫質）、23、28 |
| `-vf scale=-2:480` | 高 480、寬自動取偶數 | 1920×1080 → 854×480 |
| `-vn` / `-an` | 不要影像／不要音訊 | 抽音訊／去音訊 |
| `-q:a 2` | 輸出 MP3 時使用 | `audio.mp3` |
| `fps=12, scale=480:-1:flags=lanczos` | GIF 先降影格率與尺寸 | 12 fps、寬 480 |
| `split` / `palettegen` / `paletteuse` | 產生並套用專屬 256 色色盤 | GIF |
| `-f concat -safe 0 -i list.txt` | concat demuxer 讀清單、接受任何路徑 | 串接 |
| `setpts=PTS/2` / `setpts=PTS*2` | 影像加速兩倍／放慢兩倍 | 變速 |
| `atempo=2` / `atempo=0.5` | 聲音變速、不改音調 | 變速 |

## 常見錯誤
- **`-c copy` 剪片起點不準**：copy 只能從關鍵影格開始，要求 4 秒實際從 3 秒開始（150 格變 182 格）。要精準就重新編碼（步驟 3），代價是較慢。
- **縮放用 `-1` 導致奇數寬度**：`scale=-1:480` 算出 853，libx264 報 `width not divisible by 2`；改用 `-2`。
- **GIF 直接轉會有雜點、偏色**：要用 `palettegen` + `paletteuse`；但檔案會變大，GIF 要短。
- **以為去掉音訊能大幅縮小檔案**：7.4 MB 只變 7.15 MB，大小幾乎都在影像。
- **抽出的 AAC 音訊用錯副檔名**：MP4 內通常是 AAC，用 `-c:a copy` 時檔名應為 `.m4a`；要 MP3 則改用 `-q:a 2` 重新編碼。
- **串接的片段規格不一致**：concat + `-c copy` 需要相同編碼、尺寸、影格率。

## 來源
- 影片：ffmpeg in 5 Minutes: The 10 Commands Everyone Searches For
- 網址：https://www.youtube.com/watch?v=KisPbbTXA1g
- 頻道：Alchemical Abyss
- 字幕語言：英文（en），自動字幕（auto），機器聽寫已依影格校正：「SS / two」→ `-ss` / `-to`、「C copy」→ `-c copy`、「CA copy」→ `-c:a copy`、「VN / AN」→ `-vn` / `-an`、「QA2」→ `-q:a 2`、「FFmpeg cat」→ `-f concat`、「Safe zero」→ `-safe 0`、「set PTS」→ `setpts`、「A tempo」→ `atempo`。
- 影片中的範例素材來自該頻道的 falling sand（落沙）世界直播。

## 補充（非影片內容）
- `atempo` 單一濾鏡的倍率範圍有限（舊版 0.5–2.0，新版上限較高），需要更大倍率時可串接多個，例如 `atempo=2,atempo=2` 得到 4 倍。
- `-c:a copy` 抽音訊前可用 `ffprobe input.mp4` 確認音訊編碼；如果不是 AAC（例如 Opus、MP3），副檔名要跟著改，不一定是 `.m4a`。
- GIF 指令中 `scale=480:-1` 通常沒問題，因為 GIF 不像 H.264 要求偶數尺寸。
- 在 Windows PowerShell 中續行符號是反引號 `` ` `` 而不是 `\`，`printf` 也不能直接使用，可手動建立 `list.txt`。
