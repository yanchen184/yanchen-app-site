---
name: ffmpeg-ten-common-commands
description: 最常用的 10 個 ffmpeg 指令，各附參數說明和陷阱：轉成到處都能播的 MP4、不重新編碼快速剪片、精準到影格的剪片、用 CRF 壓縮檔案、縮放尺寸（scale=-2）、抽出音軌、移除音軌、用調色盤做高畫質 GIF、用 concat demuxer 接片、加速／慢動作。使用者要用 ffmpeg 做轉檔、剪輯、壓縮、縮圖、抽音訊、去音訊、做 GIF、合併影片、改變播放速度時觸發。
---

# ffmpeg 最常用的 10 個指令

## 什麼時候用
要用 ffmpeg 做日常影片處理（轉檔、剪片、壓縮、縮放、處理音軌、做 GIF、合併、變速），但不想去翻 13,902 行的 `ffmpeg -h full` 時使用。

## 步驟

> 指令照影片畫面上的 `tutorials/ffmpeg_ten_commands.sh` 抄錄（bash 語法，`\` 是換行接續）。

### 1. 轉成到處都能播的 MP4 `[00:19]`
H.264 影像、yuv420p（4:2:0）色彩、AAC 聲音，加上 faststart 把索引放到檔頭。
```bash
ffmpeg -i input.mov \
  -c:v libx264 \
  -pix_fmt yuv420p \
  -c:a aac \
  -movflags +faststart \
  web.mp4
```
- `+faststart` 會把索引搬到檔案開頭，還沒下載完就能開始播 `[00:33]`。
- 範例：ProRes（yuv422p10le，索引在檔尾）235 MB → H.264／yuv420p 3.5 MB `[00:38]`。

### 2. 不重新編碼的剪片（有關鍵影格的限制）`[00:46]`
```bash
ffmpeg -ss 4 -to 9 -i input.mp4 \
  -c copy \
  clip.mp4
```
- `-ss` 是起點，`-to` 是終點，兩個都要放在 `-i` **前面** `[00:50]`。
- `-c copy` 表示不重新編碼：瞬間完成、畫質不損失 `[00:56]`。
- 陷阱：copy 只能從關鍵影格開始。要求從第 4 秒開始，檔案實際從第 3 秒開始（3 s～9.07 s = 182 影格，要求的是 150 影格）；檔案裡會有標記請播放器跳過多出來的那一秒 `[01:03]`。

### 3. 精準剪到指定影格 `[01:16]`
起點和終點不變，改成重新編碼：
```bash
ffmpeg -ss 4 -to 9 -i input.mp4 \
  -c:v libx264 -crf 18 \
  -c:a aac \
  exact.mp4
```
- CRF 18 的畫質非常接近原片 `[01:23]`。
- 結果剛好從第 4 秒開始，共 150 影格 `[01:29]`。
- 代價是時間，因為每一格都要重新壓縮 `[01:35]`。

### 4. 用 CRF 縮小檔案 `[01:41]`
```bash
ffmpeg -i input.mp4 \
  -c:v libx264 -crf 28 \
  -c:a copy \
  small.mp4
```
- CRF 是畫質旋鈕，範圍 0～51；數字越低越好看、檔案越大；預設值是 23 `[01:44]`。
- 範例（原檔 7.4 MB）：CRF 18 → 6.1 MB、CRF 23 → 3.7 MB、CRF 28 → 2.2 MB `[01:54]`。
- 在畫質還能接受的前提下，數字能開多高就開多高 `[02:03]`。

### 5. 縮放尺寸，以及為什麼用 -2 `[02:07]`
```bash
ffmpeg -i input.mp4 \
  -vf scale=-2:480 \
  -c:a copy \
  480p.mp4
```
- `480` 是高度，`-2` 讓 ffmpeg 依比例算出寬度 `[02:10]`。
- 用 `-1` 的話，1920×1080 的寬會算成 853，而 H.264 不接受奇數尺寸，會報錯 `[libx264] width not divisible by 2 (853x480)` `[02:16]`。
- `-2` 會取到偶數 854（854×480），就能正常輸出 `[02:25]`。

### 6. 抽出音軌 `[02:32]`
```bash
ffmpeg -i input.mp4 \
  -vn \
  -c:a copy \
  audio.m4a
```
- `-vn` 表示不要影像；`-c:a copy` 讓聲音一個位元都不改，原樣取出 `[02:35]`。
- MP4 裡的聲音通常是 AAC，所以副檔名用 `.m4a` `[02:44]`。範例：7.4 MB 的影片 → 0.24 MB 的音軌。
- 想要 MP3 的話，把 copy 換成 `-q:a 2`：`ffmpeg -i input.mp4 -vn -q:a 2 audio.mp3` `[02:52]`。

### 7. 移除音軌 `[02:58]`
```bash
ffmpeg -i input.mp4 \
  -an \
  -c:v copy \
  silent.mp4
```
- `-an` 表示不要聲音；`-c:v copy` 不動影像，所以長片也很快 `[03:04]`。
- 檔案幾乎不會變小：7.4 MB → 7.15 MB，因為大部分容量都是影像 `[03:10]`。

### 8. 用調色盤做好看的 GIF `[03:19]`
```bash
ffmpeg -ss 4 -t 4 -i input.mp4 -vf "
    fps=12, scale=480:-1:flags=lanczos,
    split [a][b];
    [a] palettegen [p];
    [b][p] paletteuse
  " clip.gif
```
- 直接轉的 GIF 會有雜點、顏色偏掉：GIF 最多只有 256 色，ffmpeg 預設用的是一組通用調色盤 `[03:20]`。
- 先縮小：每秒 12 格、寬 480 `[03:34]`。
- 再用 `palettegen` 替這段片子挑出最適合的 256 色，`paletteuse` 用這組顏色來畫 `[03:39]`。
- 檔案會變大（範例 0.65 MB → 1.7 MB），GIF 盡量做短 `[03:45]`。

### 9. 用 concat demuxer 接片 `[03:50]`
```bash
printf "file '%s'\n" \
  part1.mp4 part2.mp4 part3.mp4 > list.txt
ffmpeg -f concat -safe 0 -i list.txt \
  -c copy \
  joined.mp4
```
- 先把要接的檔案依序寫進一個文字檔（每行 `file 'partN.mp4'`）`[03:54]`。
- `-f concat` 讓 ffmpeg 讀這份清單；`-safe 0` 允許任何檔案路徑；`-c copy` 完全不重新編碼 `[03:58]`。
- 範例：3 段各 90 影格（各 3 秒）→ 一段 270 影格（9 秒）`[04:09]`。

### 10. 加速兩倍，或慢動作 `[04:21]`
```bash
ffmpeg -i input.mp4 \
  -vf setpts=PTS/2 \
  -af atempo=2 \
  fast.mp4
```
- 每一格都有時間戳，`setpts=PTS/2` 把所有時間戳除以 2 `[04:24]`。
- `atempo=2` 對聲音做一樣的事，但音調不會變高 `[04:30]`。
- 範例：12.00 s／360 格 → 6.07 s／182 格。
- 慢動作就反過來：`setpts=PTS*2`、`atempo=0.5` `[04:35]`。

## 關鍵參數與快捷鍵

| 參數／選項 | 意義 | 影片中的數值／備註 |
|---|---|---|
| `-c:v libx264` | 用 H.264 編碼影像 | 指令 1、3、4 |
| `-pix_fmt yuv420p` | 4:2:0 色彩取樣 | 到處都能播的 MP4 需要 |
| `-c:a aac` | 用 AAC 編碼聲音 | 指令 1、3 |
| `-movflags +faststart` | 把索引放到檔頭 | 沒下載完就能播 |
| `-ss` / `-to` | 起點／終點（秒） | 範例 `-ss 4 -to 9`，放在 `-i` 前 |
| `-t` | 長度（秒） | GIF 範例 `-t 4` |
| `-c copy` / `-c:v copy` / `-c:a copy` | 全部／影像／聲音不重新編碼 | 瞬間完成、無損 |
| `-crf` | 畫質旋鈕 | 0～51，預設 23；18≈接近原片；28 檔案較小 |
| `scale=-2:480` | 高 480、寬自動取偶數 | `-1` 會得到 853，H.264 報錯 |
| `-vn` / `-an` | 不要影像／不要聲音 | 指令 6／7 |
| `-q:a 2` | 輸出 MP3 時的音質設定 | 取代 `-c:a copy` |
| `fps=12, scale=480:-1:flags=lanczos` | GIF 先降影格率、縮小 | 12 fps、寬 480 |
| `palettegen` / `paletteuse` | 產生專屬 256 色調色盤／用它繪製 | 搭配 `split [a][b]` |
| `-f concat` | 用 concat demuxer 讀清單 | 搭配 `list.txt` |
| `-safe 0` | 允許任何檔案路徑 | |
| `setpts=PTS/2` / `PTS*2` | 影像加速兩倍／慢一半 | |
| `atempo=2` / `0.5` | 聲音加速／減速，音調不變 | |

## 常見錯誤
- **用 `-c copy` 剪片，起點不準**：copy 只能從關鍵影格開始，要第 4 秒卻從第 3 秒開始（多了一秒，150 格變 182 格）。要精準就重新編碼（指令 3），代價是比較慢。
- **縮放用 `scale=-1:480`**：寬度算出 853（奇數），libx264 報錯 `width not divisible by 2`。改用 `-2`。
- **GIF 直接轉**：只用通用調色盤，畫面有雜點、顏色偏掉。要用 palettegen／paletteuse；但檔案會變大，GIF 要盡量短。
- **以為去掉音軌會讓檔案變小很多**：7.4 MB 只降到 7.15 MB，容量主要是影像。
- **用 concat demuxer 接規格不同的片段**：各段必須是相同 codec、相同尺寸、相同影格率，否則不能 `-c copy` 直接接。
- **抽出 AAC 音軌卻命名成 .mp3**：`-c:a copy` 拿到的是 AAC，副檔名要用 `.m4a`；要 MP3 得改用 `-q:a 2` 重新編碼。

## 來源
- 影片：ffmpeg in 5 Minutes: The 10 Commands Everyone Searches For
- 網址：https://www.youtube.com/watch?v=KisPbbTXA1g
- 頻道：Alchemical Abyss
- 長度：296 秒
- 字幕語言：英文（en），**自動字幕（auto）**。以下聽寫錯誤已依影格畫面校正：「SS」→`-ss`、「two」→`-to`、「C copy」→`-c copy`、「CA copy」→`-c:a copy`、「CV copy」→`-c:v copy`、「VN／AN」→`-vn`／`-an`、「QA2」→`-q:a 2`、「FFmpeg cat」→`-f concat`、「Safe zero」→`-safe 0`、「set PTS」→`setpts`、「A tempo」→`atempo`、「YUV420P」→`yuv420p`。

## 補充（非影片內容）
- 影片的 `printf ... > list.txt` 是 bash 語法。在 Windows PowerShell 可以改成：`"file 'part1.mp4'","file 'part2.mp4'","file 'part3.mp4'" | Set-Content -Encoding ascii list.txt`。
- 影片中 GIF 的多行 `-vf "..."` 也依賴 bash 的引號與換行規則，在其他 shell 裡建議寫成一行：`-vf "fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse"`。
- 只有影像沒有聲音的檔案要變速時，請拿掉 `-af atempo=...`，否則會報錯。
