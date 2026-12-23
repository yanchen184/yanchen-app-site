---
name: ffmpeg-ten-common-commands
description: 用 ffmpeg 處理日常影音任務的 10 個常用指令：轉成到處都能播的 MP4（H.264/yuv420p/AAC/faststart）、不重新編碼快速剪片與逐格精準剪片、用 CRF 壓縮檔案、等比例縮放（scale=-2）、抽出或移除音軌、用調色盤做高品質 GIF、用 concat demuxer 串接片段、加速／慢動作（setpts + atempo）。當使用者要轉檔、剪輯、壓縮、縮放、抽音訊、去音訊、做 GIF、合併影片或改變播放速度，並想要現成的 ffmpeg 指令時觸發。
---

# ffmpeg 最常被搜尋的 10 個指令

## 什麼時候用
需要用 ffmpeg 完成常見影音處理（轉檔、剪輯、壓縮、縮放、音訊處理、GIF、合併、變速），又不想翻 13,902 行的 `ffmpeg -h full` 時，直接套用下面的指令。

## 步驟

**0. 前言** `[00:00]`
`ffmpeg -h full | wc -l` 在作者筆電上是 13,902 行；但多數人只需要以下 10 個指令。每個都在真實檔案上實測過。

**1. 轉成到處都能播的 MP4** `[00:19]`–`[00:45]`
```bash
ffmpeg -i input.mov \
  -c:v libx264 \
  -pix_fmt yuv420p \
  -c:a aac \
  -movflags +faststart \
  web.mp4
```
- H.264 視訊、4:2:0（yuv420p）色彩、AAC 音訊。
- `-movflags +faststart` 把索引移到檔案開頭，下載未完成就能開始播放 `[00:39]`。
- 實測：ProRes（yuv422p10le，索引在尾端）235 MB → H.264/yuv420p 3.5 MB `[00:45]`。

**2. 不重新編碼剪片（快速、無損）** `[00:55]`–`[01:15]`
```bash
ffmpeg -ss 4 -to 9 -i input.mp4 \
  -c copy \
  clip.mp4
```
- `-ss` 是開始、`-to` 是結束，兩者都放在 `-i` 前面。
- `-c copy` 表示不重新編碼：瞬間完成、不損畫質 `[01:03]`。
- 注意：copy 只能從關鍵影格開始，檔案會從 `-ss` 之前最近的關鍵影格開始。實測要求 4–9 秒（150 格），檔案實際是 3–9.07 秒（182 格）；檔案內會帶一個註記請播放器跳過多出的那一秒 `[01:15]`。

**3. 逐格精準剪片（重新編碼）** `[01:17]`–`[01:35]`
```bash
ffmpeg -ss 4 -to 9 -i input.mp4 \
  -c:v libx264 -crf 18 \
  -c:a aac \
  exact.mp4
```
- 起訖不變，但改為重新編碼。CRF 18 非常接近原始畫質。
- 結果正好從第 4 秒開始，4–9 秒 = 150 格。
- 代價是時間：每一格都要重新壓縮，所以比較慢 `[01:35]`。

**4. 把檔案變小（CRF）** `[01:41]`–`[02:03]`
```bash
ffmpeg -i input.mp4 \
  -c:v libx264 -crf 28 \
  -c:a copy \
  small.mp4
```
- CRF 是畫質旋鈕，範圍 0–51；數字越低越好看、檔案越大；預設 23。
- 實測（原檔 7.4 MB）：CRF 18 → 6.1 MB、CRF 23 → 3.7 MB、CRF 28 → 2.2 MB。
- 在你看起來仍然可以接受的前提下，盡量調高 `[02:03]`。

**5. 縮放（為什麼用 -2）** `[02:07]`–`[02:31]`
```bash
ffmpeg -i input.mp4 \
  -vf scale=-2:480 \
  -c:a copy \
  480p.mp4
```
- 480 是高度，`-2` 讓 ffmpeg 自動算寬度並保持比例。
- 不用 `-1` 的原因：1920×1080 縮到 480 高時 `-1` 算出寬 853，libx264 報錯 `width not divisible by 2 (853x480)`，H.264 不接受奇數尺寸 `[02:25]`。
- `-2` 會取到偶數 854 → 854×480，可以正常輸出 `[02:31]`。

**6. 抽出音訊** `[02:43]`–`[02:51]`
```bash
ffmpeg -i input.mp4 \
  -vn \
  -c:a copy \
  audio.m4a
```
- `-vn` = 不要視訊；`-c:a copy` 一個 bit 都不改，原封不動取出音訊。
- MP4 裡的音訊通常是 AAC，所以副檔名用 `.m4a`。
- 實測：7.4 MB（H264 + AAC 兩條串流）→ 0.24 MB（一條 AAC 串流，位元完全相同）。
- 想要 MP3：把 copy 換成 `-q:a 2`：`ffmpeg -i input.mp4 -vn -q:a 2 audio.mp3`。

**7. 移除音訊** `[03:03]`–`[03:09]`
```bash
ffmpeg -i input.mp4 \
  -an \
  -c:v copy \
  silent.mp4
```
- `-an` = 不要音訊；`-c:v copy` 不動畫面，長影片也很快。
- 檔案幾乎不會變小：7.4 MB → 7.15 MB，因為大部分都是畫面。

**8. 做好看的 GIF（調色盤）** `[03:21]`–`[03:49]`
```bash
ffmpeg -ss 4 -t 4 -i input.mp4 -vf "
    fps=12, scale=480:-1:flags=lanczos,
    split [a][b];
    [a] palettegen [p];
    [b][p] paletteuse
  " clip.gif
```
- 直接轉的 GIF 會有雜點、顏色偏掉：GIF 只能存 256 色，而 ffmpeg 預設用一組通用色盤 `[03:27]`。
- 先縮小：每秒 12 格、寬 480（lanczos 縮放）`[03:37]`。
- `palettegen` 替這段影片挑出最合適的 256 色，`paletteuse` 用這組顏色繪製 `[03:43]`。
- 代價是檔案變大（實測同樣 480×270、12 fps：通用色盤 0.65 MB → 專屬色盤 1.7 MB），GIF 要盡量短 `[03:49]`。

**9. 串接片段（concat demuxer）** `[03:57]`–`[04:21]`
```bash
printf "file '%s'\n" \
  part1.mp4 part2.mp4 part3.mp4 > list.txt
ffmpeg -f concat -safe 0 -i list.txt \
  -c copy \
  joined.mp4
```
- 先把檔名依順序寫進文字檔（每行 `file 'partN.mp4'`）。
- `-f concat` 叫 ffmpeg 讀這份清單；`-safe 0` 允許任意檔案路徑；`-c copy` 不重新編碼。
- 實測：三段各 90 格（各 3 秒）→ 一支 270 格（9 秒），沒有任何一格重新編碼 `[04:13]`。
- 各片段必須一致：相同 codec、相同尺寸、相同影格率 `[04:21]`。

**10. 兩倍速／慢動作** `[04:21]`–`[04:43]`
```bash
ffmpeg -i input.mp4 \
  -vf setpts=PTS/2 \
  -af atempo=2 \
  fast.mp4
```
- 每一格都有時間戳，`setpts=PTS/2` 把它們全部除以 2。
- `atempo=2` 對聲音做同樣的事，且不會提高音高。
- 實測：12.00 秒（360 格）→ 6.07 秒（182 格）。
- 慢動作反過來：`-vf setpts=PTS*2 -af atempo=0.5` `[04:35]`。

## 關鍵參數與快捷鍵

| 參數 / 數值 | 意義（依影片） |
|---|---|
| `-c:v libx264` | H.264 視訊編碼 |
| `-pix_fmt yuv420p` | 4:2:0 色彩，相容性最好 |
| `-c:a aac` | AAC 音訊 |
| `-movflags +faststart` | 索引放到檔案開頭，邊下載邊播 |
| `-ss 4 -to 9`（放在 `-i` 前） | 開始 4 秒、結束 9 秒 |
| `-t 4` | 長度 4 秒（GIF 範例） |
| `-c copy` / `-c:v copy` / `-c:a copy` | 不重新編碼（全部／視訊／音訊） |
| `-crf` 0–51 | 畫質旋鈕；越低越好越大；預設 23；18 接近原始 |
| CRF 18 / 23 / 28 | 實測 7.4 MB 原檔 → 6.1 / 3.7 / 2.2 MB |
| `-vf scale=-2:480` | 高 480，寬自動且為偶數 |
| `-vn` / `-an` | 不要視訊 / 不要音訊 |
| `-q:a 2` | 輸出 MP3 時取代 `-c:a copy` |
| `fps=12, scale=480:-1:flags=lanczos` | GIF 先降格率、縮寬 480 |
| `split` + `palettegen` + `paletteuse` | GIF 專屬 256 色調色盤 |
| `-f concat -safe 0 -i list.txt` | 依清單串接，允許任意路徑 |
| `setpts=PTS/2` + `atempo=2` | 兩倍速（音高不變） |
| `setpts=PTS*2` + `atempo=0.5` | 慢動作（半速） |

## 常見錯誤
- **`-c copy` 剪片起點不準**：copy 只能從關鍵影格開始，實際起點會提早到前一個關鍵影格（要 4 秒卻從 3 秒開始，150 格變 182 格）。需要精準就用步驟 3 重新編碼。
- **重新編碼很慢**：精準剪片／壓縮會重壓每一格，要花時間。
- **縮放用 `-1` 失敗**：算出奇數寬（853），libx264 報 `width not divisible by 2`；改用 `-2`。
- **抽音訊副檔名不對**：MP4 內通常是 AAC，`-c:a copy` 時要存成 `.m4a`；要 MP3 得改用 `-q:a 2` 重新編碼。
- **以為去掉音訊會大幅縮小檔案**：實際只從 7.4 MB 到 7.15 MB，大部分是畫面。
- **GIF 直接轉有雜點、偏色**：要用 palettegen/paletteuse；但檔案會變大，GIF 要短。
- **串接的片段規格不一致**：concat + `-c copy` 要求相同 codec、尺寸、影格率。

## 來源
- 影片：ffmpeg in 5 Minutes: The 10 Commands Everyone Searches For
- 網址：https://www.youtube.com/watch?v=KisPbbTXA1g
- 頻道：Alchemical Abyss
- 長度：約 4 分 56 秒
- 字幕語言：英文（en），自動字幕（auto）。專有名詞已依畫面校正，例如 "SS / two" → `-ss` / `-to`、"C copy" → `-c copy`、"VN / AN" → `-vn` / `-an`、"CA copy" → `-c:a copy`、"QA2" → `-q:a 2`、"FFmpeg cat" → `-f concat`、"Safe zero" → `-safe 0`、"set PTS" → `setpts`、"A tempo" → `atempo`。

## 補充（非影片內容）
- 步驟 8 的 GIF 用 `scale=480:-1`：GIF 沒有 H.264 的偶數尺寸限制，所以 `-1` 在這裡沒問題；輸出 H.264 時才要用 `-2`。
- `-q:a 2` 輸出 MP3 需要 ffmpeg 編譯時含 libmp3lame（多數發行版都有）。
- `atempo` 單一濾鏡的倍率範圍有限（舊版為 0.5–2.0，新版放寬到 0.5–100）；舊版要 4 倍速可串接 `atempo=2,atempo=2`。
- Windows（cmd / PowerShell）沒有 `printf` 與 `\` 換行：可手動建立 `list.txt`，換行改用 `^`（cmd）或反引號 `` ` ``（PowerShell），或寫成一行。
- concat 清單用相對路徑時，路徑是相對於 `list.txt` 所在資料夾解析。
