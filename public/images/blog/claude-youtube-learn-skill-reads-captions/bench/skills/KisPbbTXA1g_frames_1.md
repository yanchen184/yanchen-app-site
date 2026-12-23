---
name: ffmpeg-ten-common-commands
description: 最常用的 10 個 ffmpeg 指令速查。當使用者要用 ffmpeg 做以下任一件事時觸發：轉成到處都能播的 MP4（H.264/yuv420p/AAC/faststart）、不重新編碼剪片段（-ss/-to + -c copy）、精確到影格的剪輯、用 CRF 壓縮檔案大小、縮放解析度（scale=-2:高度）、抽出音訊、移除音訊、用調色盤做好看的 GIF（palettegen/paletteuse）、用 concat demuxer 串接多段影片、加速或慢動作（setpts/atempo）。
---

# ffmpeg 最常用的 10 個指令

## 什麼時候用
需要用 ffmpeg 做轉檔、剪輯、壓縮、縮放、處理音訊、做 GIF、串接或變速這類常見工作，又不想去翻上萬行的 `ffmpeg -h full` 時，直接套用下列指令。

## 步驟

> 指令以影片畫面上的腳本 `tutorials/ffmpeg_ten_commands.sh` 為準（bash 語法，`\` 為換行接續）。

### 0. 開場 [00:00]–[00:19]
- `ffmpeg -h full | wc -l` 在作者的筆電上是 **13,902 行**；以下 10 個指令涵蓋大多數需求，每個都用真實檔案示範。

### 1. 轉成到處都能播的 MP4 [00:19]
```bash
ffmpeg -i input.mov \
  -c:v libx264 \
  -pix_fmt yuv420p \
  -c:a aac \
  -movflags +faststart \
  web.mp4
```
- H.264 影像 + 4:2:0 色彩取樣（yuv420p）+ AAC 音訊。[00:25]
- `-movflags +faststart` 把索引（index）放到檔案開頭，檔案還沒下載完就能開始播放。[00:33]
- 實測：ProRes（yuv422p10le，索引在檔尾）235 MB → H.264/yuv420p 3.5 MB。[00:39]

### 2. 不重新編碼剪出一段 [00:46]
```bash
ffmpeg -ss 4 -to 9 -i input.mp4 \
  -c copy \
  clip.mp4
```
- `-ss` 是起點、`-to` 是終點，兩者都放在 `-i` **之前**。[00:50]
- `-c copy` 表示不重新編碼：瞬間完成、畫質零損失。[00:56]
- 注意關鍵影格問題：copy 只能從關鍵影格開始，檔案會從 `-ss` 之前最近的那個關鍵影格開始。實例：要求 4 s–9 s（150 影格），檔案實際是 3 s–9.07 s（182 影格）。[01:03]
- 檔案裡會有一個標記，讓播放器跳過多出來的那一秒。[01:11]

### 3. 精確剪到某一影格 [01:16]
```bash
ffmpeg -ss 4 -to 9 -i input.mp4 \
  -c:v libx264 -crf 18 \
  -c:a aac \
  exact.mp4
```
- 起訖時間跟步驟 2 一樣，但改成重新編碼而非 copy。CRF 18 跟原檔非常接近。[01:21]
- 結果剛好從第 4 秒開始，150 影格。[01:29]
- 代價是時間：每個影格都要重新壓縮。[01:35]

### 4. 把檔案變小（CRF） [01:41]
```bash
ffmpeg -i input.mp4 \
  -c:v libx264 -crf 28 \
  -c:a copy \
  small.mp4
```
- CRF 是品質旋鈕，範圍 0–51；越低越好看、檔案越大；23 是預設值。[01:44]
- 實測（原檔 7.4 MB）：CRF 18 → 6.1 MB、CRF 23 → 3.7 MB、CRF 28 → 2.2 MB。[01:54]
- 在你覺得還好看的前提下，盡量往高調。[02:03]

### 5. 縮放（為什麼用 -2） [02:07]
```bash
ffmpeg -i input.mp4 \
  -vf scale=-2:480 \
  -c:a copy \
  480p.mp4
```
- 480 是高度，`-2` 讓 ffmpeg 自動算寬度、保持比例。[02:10]
- 為什麼不用 `-1`？1920×1080 縮到 480 高時寬度算出來是 853，libx264 會報錯 `width not divisible by 2 (853x480)`——H.264 不接受奇數尺寸。[02:16]
- `-2` 會四捨五入到偶數：854×480，成功。[02:25]

### 6. 抽出音訊 [02:32]
```bash
ffmpeg -i input.mp4 \
  -vn \
  -c:a copy \
  audio.m4a
```
- `-vn` = 不要影像。[02:35]
- `-c:a copy` 原封不動、逐位元取出音訊（實測 7.4 MB 的影片 → 0.24 MB 音訊）。[02:39]
- MP4 裡的音訊通常是 AAC，所以副檔名用 `.m4a`。[02:44]
- 要 MP3：把 copy 換成 `-q:a 2`，即 `ffmpeg -i input.mp4 -vn -q:a 2 audio.mp3`。[02:52]

### 7. 移除音訊 [02:58]
```bash
ffmpeg -i input.mp4 \
  -an \
  -c:v copy \
  silent.mp4
```
- `-an` = 不要音訊。[02:58]
- `-c:v copy` 影像完全不動，長片也很快。[03:04]
- 檔案幾乎沒變小：7.4 MB → 7.15 MB，因為幾乎全是影像資料。[03:10]

### 8. 用調色盤做好看的 GIF [03:19]
```bash
ffmpeg -ss 4 -t 4 -i input.mp4 -vf "
    fps=12, scale=480:-1:flags=lanczos,
    split [a][b];
    [a] palettegen [p];
    [b][p] paletteuse
  " clip.gif
```
- 直接轉的 GIF 會有雜點、顏色偏掉。[03:20]
- 原因：GIF 只能有 256 色，而 ffmpeg 預設用一組通用色盤。[03:27]
- 先縮小：每秒 12 格、寬 480。[03:34]
- 再用 `palettegen` 為這段影片挑最佳的 256 色，`paletteuse` 用這組顏色繪製。[03:39]
- 檔案會變大（示範：0.65 MB → 1.7 MB），GIF 要保持短。[03:45]

### 9. 用 concat demuxer 串接影片 [03:50]
```bash
printf "file '%s'\n" \
  part1.mp4 part2.mp4 part3.mp4 > list.txt
ffmpeg -f concat -safe 0 -i list.txt \
  -c copy \
  joined.mp4
```
- 先把檔案依序寫進文字檔（每行 `file 'partN.mp4'`）。[03:54]
- `-f concat` 讓 ffmpeg 讀取該清單；`-safe 0` 允許任意檔案路徑；`-c copy` 不重新編碼。[03:58]
- 實測：3 段各 90 影格 → 270 影格，沒有任何一格被重編碼。[04:09]
- 各段必須一致：相同編碼、相同尺寸、相同影格率。[04:14]

### 10. 兩倍速 / 慢動作 [04:21]
```bash
ffmpeg -i input.mp4 \
  -vf setpts=PTS/2 \
  -af atempo=2 \
  fast.mp4
```
- 每個影格都有時間戳，`setpts=PTS/2` 把它們全部除以 2。[04:24]
- `atempo=2` 對聲音做同樣的事，且不會讓音調變高。[04:30]
- 實測：12.00 s（360 影格）→ 6.07 s。[04:30]
- 慢動作反過來：`setpts=PTS*2` 與 `atempo=0.5`。[04:35]

### 結尾 [04:43]
- 這 10 個指令涵蓋大多數人要 ffmpeg 做的事。測試素材來自該頻道的 falling sand 直播世界。

## 關鍵參數與快捷鍵

| 參數 / 值 | 意義（影片說法） | 出現於 |
|---|---|---|
| `-c:v libx264` | H.264 影像編碼 | [00:26]、[01:22]、[01:44] |
| `-pix_fmt yuv420p` | 4:2:0 色彩，相容性最好 | [00:26] |
| `-c:a aac` | AAC 音訊 | [00:26]、[01:22] |
| `-movflags +faststart` | 索引放檔頭，邊下載邊播 | [00:33] |
| `-ss 4` / `-to 9` | 起點 / 終點（秒），放在 `-i` 前 | [00:50] |
| `-t 4` | 長度 4 秒（GIF 範例） | [03:20] |
| `-c copy` | 全部串流不重新編碼 | [00:56]、[04:06] |
| `-c:a copy` / `-c:v copy` | 只複製音訊 / 影像串流 | [02:39]、[03:04] |
| `-crf` | 品質 0–51，越低越好越大，預設 23；精確剪輯用 18 | [01:23]、[01:44] |
| CRF 18 / 23 / 28 | 6.1 / 3.7 / 2.2 MB（原檔 7.4 MB） | [01:54] |
| `scale=-2:480` | 高 480，寬自動且為偶數（854） | [02:10] |
| `-vn` / `-an` | 不要影像 / 不要音訊 | [02:35]、[02:58] |
| `-q:a 2` | 輸出 MP3 時取代 `-c:a copy` | [02:52] |
| `fps=12, scale=480:-1:flags=lanczos` | GIF 先降格率、縮到寬 480 | [03:34] |
| `palettegen` / `paletteuse` | 產生專屬 256 色盤 / 用色盤繪製 | [03:39] |
| `-f concat -safe 0 -i list.txt` | 讀取清單串接；允許任意路徑 | [03:58] |
| `setpts=PTS/2`、`atempo=2` | 2 倍速（影像 / 聲音，不變調） | [04:24] |
| `setpts=PTS*2`、`atempo=0.5` | 慢動作 | [04:35] |

## 常見錯誤
- **以為 `-c copy` 剪輯會精確**：copy 只能從關鍵影格開始，要 4 s 卻從 3 s 開始（3–9.07 s，182 影格而非 150）。要精確就重新編碼（步驟 3），代價是比較慢。[01:03]
- **縮放用 `scale=-1:480`**：寬度算出 853（奇數），libx264 報錯 `width not divisible by 2`。改用 `-2`。[02:16]
- **抽音訊副檔名亂取**：用 `-c:a copy` 時，MP4 裡通常是 AAC，應存成 `.m4a`；要 MP3 得改用 `-q:a 2` 重新編碼。[02:44]
- **以為去掉音訊能大幅縮小檔案**：7.4 MB 只降到 7.15 MB，大部分是影像。[03:10]
- **GIF 直接轉**：使用通用色盤，結果有雜點、偏色。要先 palettegen 再 paletteuse；另外檔案會變大，GIF 要短。[03:20]、[03:45]
- **串接規格不同的片段**：concat + `-c copy` 要求相同編碼、尺寸、影格率。[04:14]

## 來源
- 影片：ffmpeg in 5 Minutes: The 10 Commands Everyone Searches For
- 網址：https://www.youtube.com/watch?v=KisPbbTXA1g
- 頻道：Alchemical Abyss
- 長度：4:56
- 字幕語言：英文（en），**自動字幕（auto）**。已依影格畫面校正聽寫錯誤：「SS」→`-ss`、「two」→`-to`、「C copy」→`-c copy`、「CA copy」→`-c:a copy`、「QA2」→`-q:a 2`、「VN/AN」→`-vn`/`-an`、「CV copy」→`-c:v copy`、「FFmpeg cat」→`-f concat`、「Safe zero」→`-safe 0`、「set PTS」→`setpts`、「A tempo」→`atempo`；字幕中的「[crying]」「[music]」為雜訊標記，已忽略。

## 補充（非影片內容）
- `atempo` 在較舊的 ffmpeg 版本只接受 0.5–2.0；要更大倍率可串接，例如 `atempo=2,atempo=2`。
- 影片所有指令都是 bash 語法。在 Windows PowerShell 下不能用 `\` 換行，要改用反引號 `` ` ``（cmd 用 `^`），或直接寫成一行。步驟 9 的 `printf` 是 bash 指令，Windows 上可手動建立 `list.txt`。
- GIF 範例用的是 `scale=480:-1`（不是 `-2`），推測是因為 GIF 沒有 H.264 的偶數尺寸限制。
