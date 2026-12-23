---
name: ffmpeg-top10-commands
description: 用 FFmpeg 處理常見影音任務時使用：轉成到處都能播的 MP4（H.264/yuv420p/AAC/faststart）、無重編碼剪輯或逐格精準剪輯、用 CRF 壓縮檔案大小、縮放解析度（scale -2）、抽出或移除音軌、用 palettegen/paletteuse 做高品質 GIF、用 concat demuxer 串接片段、用 setpts/atempo 加速或慢動作。使用者提到 ffmpeg、轉檔、剪片、壓縮影片、縮小影片、轉 GIF、合併影片、抽音訊、去聲音、影片加速／慢動作時觸發。
---

# FFmpeg 最常用的 10 個指令

## 什麼時候用
需要用 FFmpeg 完成日常影音處理（轉檔、剪輯、壓縮、縮放、音訊處理、GIF、串接、變速），又不想翻 FFmpeg 上萬行說明文件時使用。

## 步驟

> 影片畫面上有完整指令，但字幕只口述了參數；下列步驟只列影片口述的參數。可直接複製的完整指令範本見文末「補充（非影片內容）」。

1. **[00:19] 轉成到處都能播的 MP4**
   - 視訊用 H.264、色彩格式 `yuv420p`、音訊用 AAC。
   - 加上 faststart（`-movflags +faststart`），把索引放到檔案前面，讓檔案沒下載完就能開始播放。
   - 影片實例：235 MB 的 ProRes 檔轉完約 3.5 MB。

2. **[00:46] 不重新編碼的剪輯（快，但有關鍵影格的限制）**
   - `-ss` 為起點、`-to` 為終點，**兩者都放在 `-i` 輸入之前**。
   - `-c copy` 表示不重新編碼：瞬間完成、不損失畫質。
   - 注意：copy 只能從關鍵影格（keyframe）開始。影片中要求從第 4 秒開始，實際檔案從第 3 秒開始；檔案內會帶一個註記請播放器跳過多出來的那一秒。

3. **[01:16] 逐格精準剪輯**
   - 起點、終點寫法與步驟 2 相同，但改成重新編碼（不用 `-c copy`），例如 `-crf 18`，畫質非常接近原檔。
   - 影片實例：結果精準從第 4 秒開始，共 150 格。
   - 代價是時間，因為每一格都要重新壓縮。

4. **[01:41] 用 CRF 讓檔案變小**
   - `-crf` 是畫質旋鈕，範圍 0–51；數值越低畫質越好、檔案越大；預設 23。
   - 影片實例：CRF 18 → 6.1 MB、CRF 23 → 3.7 MB、CRF 28 → 2.2 MB。
   - 在你覺得畫質還能接受的前提下，盡量往高調。

5. **[02:07] 縮放解析度**
   - `scale=-2:480`：480 是高度，`-2` 讓 FFmpeg 自動計算寬度。
   - 不要用 `-1`：此例會算出 853，而 H.264 拒絕奇數尺寸；`-2` 會取整成偶數 854，就能成功。

6. **[02:32] 抽出音訊**
   - `-vn` 表示不要視訊。
   - `-c:a copy` 原封不動（逐位元）取出音訊。
   - MP4 裡的音訊通常是 AAC，所以輸出檔名用 `.m4a`。
   - 想要 MP3：把 `-c:a copy` 換成 `-q:a 2`（輸出檔名用 `.mp3`）。

7. **[02:58] 移除音訊**
   - `-an` 表示不要音訊。
   - `-c:v copy` 畫面不動，長影片也很快。
   - 檔案幾乎不會變小（影片實例：7.4 MB → 7.15 MB），因為檔案大部分都是畫面。

8. **[03:19] 做好看的 GIF（調色盤法）**
   - 直接轉的 GIF 會有雜點、顏色偏掉：GIF 只能有 256 色，而 FFmpeg 預設用通用色盤。
   - 先縮小：`fps=12`、寬度 480（`scale=480:-1`）。
   - 再用 `palettegen` 為這段影片挑出最佳顏色，`paletteuse` 用這組顏色繪製。
   - 檔案會比較大，所以 GIF 要保持短。

9. **[03:50] 用 concat demuxer 串接片段**
   - 先把要串接的檔案依序列在一個文字檔中。
   - `-f concat` 讓 FFmpeg 讀取這份清單。
   - `-safe 0` 讓它接受任何檔案路徑。
   - `-c copy` 表示完全不重新編碼。
   - 影片實例：3 段各 90 格的片段串成一段 270 格。
   - 片段必須一致：相同編碼、相同尺寸、相同影格率。

10. **[04:21] 加速兩倍或慢動作**
    - 每一格都有時間戳，`setpts=PTS/2` 把所有時間戳除以 2（視訊兩倍速）。
    - `atempo=2` 對音訊做同樣的事，且不會讓音調變高。
    - 慢動作反過來：`setpts=PTS*2` 搭配 `atempo=0.5`。

## 關鍵參數與快捷鍵

| 用途 | 參數／選項 | 影片說明 |
|---|---|---|
| 相容性 MP4 | H.264 + `yuv420p` + AAC | 到處都能播 |
| 邊下載邊播 | `-movflags +faststart` | 索引放到檔案前面 |
| 剪輯起點／終點 | `-ss` / `-to`（放在 `-i` 前） | 兩者都放在輸入之前 |
| 不重新編碼 | `-c copy` | 瞬間、無損，但只能從關鍵影格開始 |
| 品質旋鈕 | `-crf 0–51` | 越低越好越大；預設 23；18 非常接近原檔 |
| CRF 實測 | 18 / 23 / 28 | 6.1 MB / 3.7 MB / 2.2 MB |
| 縮放 | `scale=-2:480` | 高 480，寬自動算並取偶數（854） |
| 不要視訊 | `-vn` | 抽音訊用 |
| 複製音訊 | `-c:a copy` | 逐位元複製；MP4 內通常是 AAC → `.m4a` |
| 轉 MP3 | `-q:a 2` | 取代 `-c:a copy` |
| 不要音訊 | `-an` | 去聲音用 |
| 複製視訊 | `-c:v copy` | 畫面不動、速度快 |
| GIF 前處理 | `fps=12`、寬 480 | 先縮小再做色盤 |
| GIF 色盤 | `palettegen` → `paletteuse` | GIF 上限 256 色 |
| 串接 | `-f concat -safe 0 -c copy` | 讀文字清單、接受任意路徑、不重編碼 |
| 兩倍速 | `setpts=PTS/2`、`atempo=2` | atempo 不改變音調 |
| 慢動作 | `setpts=PTS*2`、`atempo=0.5` | 反向操作 |

## 常見錯誤

- **`-c copy` 剪輯起點不準**：copy 只能從關鍵影格開始，要第 4 秒可能實際從第 3 秒開始。需要逐格精準就改成重新編碼（如 `-crf 18`），代價是耗時。
- **縮放用 `-1` 造成奇數寬度**：例如算出 853，H.264 拒絕奇數尺寸；改用 `-2`。
- **抽出的 AAC 音訊用錯副檔名**：`-c:a copy` 取出的是原始 AAC，應命名為 `.m4a`；要 MP3 必須改用 `-q:a 2` 重新編碼。
- **以為移除音訊能大幅縮小檔案**：檔案主要是畫面，7.4 MB 只降到 7.15 MB。要變小請調 CRF 或縮放。
- **直接轉 GIF 顏色差、有雜點**：GIF 只有 256 色且預設色盤通用；要用 `palettegen` + `paletteuse`，並先降 fps 與尺寸。
- **GIF 太長**：調色盤版 GIF 檔案較大，要保持短。
- **串接不同規格的片段**：concat + `-c copy` 要求片段同編碼、同尺寸、同影格率。

## 來源

- 影片：ffmpeg in 5 Minutes: The 10 Commands Everyone Searches For
- 網址：https://www.youtube.com/watch?v=KisPbbTXA1g
- 頻道：Alchemical Abyss
- 長度：4:56
- 字幕語言：英文（en）
- 是否自動字幕：是（auto，機器聽寫）。已校正聽寫錯誤：「SS / two」→ `-ss` / `-to`、「C copy」→ `-c copy`、「VN」→ `-vn`、「CA copy」→ `-c:a copy`、「QA2」→ `-q:a 2`、「AN」→ `-an`、「CV copy」→ `-c:v copy`、「FFmpeg cat」→ `-f concat`、「Safe zero」→ `-safe 0`、「set PTS」→ `setpts`、「A tempo」→ `atempo`、「YUV420P」→ `yuv420p`。

## 補充（非影片內容）

以下完整指令範本由影片口述的參數組合而成，影片字幕未逐字唸出完整指令列，檔名與部分選項（如 `-c:v libx264`、`-c:a aac`、`-map`、`-loop`）為補充：

```bash
# 1. 相容性 MP4
ffmpeg -i input.mov -c:v libx264 -pix_fmt yuv420p -c:a aac -movflags +faststart output.mp4

# 2. 不重編碼剪輯（起點對齊關鍵影格）
ffmpeg -ss 00:00:04 -to 00:00:09 -i input.mp4 -c copy cut.mp4

# 3. 逐格精準剪輯
ffmpeg -ss 00:00:04 -to 00:00:09 -i input.mp4 -c:v libx264 -crf 18 -c:a aac cut_exact.mp4

# 4. 用 CRF 壓縮
ffmpeg -i input.mp4 -c:v libx264 -crf 28 -c:a copy smaller.mp4

# 5. 縮放到 480p
ffmpeg -i input.mp4 -vf scale=-2:480 -c:v libx264 -crf 23 -c:a copy 480p.mp4

# 6. 抽音訊（原樣）／轉 MP3
ffmpeg -i input.mp4 -vn -c:a copy audio.m4a
ffmpeg -i input.mp4 -vn -q:a 2 audio.mp3

# 7. 移除音訊
ffmpeg -i input.mp4 -an -c:v copy silent.mp4

# 8. 調色盤 GIF（單一指令版）
ffmpeg -i input.mp4 -vf "fps=12,scale=480:-1:flags=lanczos,split[a][b];[a]palettegen[p];[b][p]paletteuse" -loop 0 out.gif

# 9. 串接：list.txt 每行一個 file '路徑'
#   file 'clip1.mp4'
#   file 'clip2.mp4'
#   file 'clip3.mp4'
ffmpeg -f concat -safe 0 -i list.txt -c copy joined.mp4

# 10. 兩倍速／慢動作
ffmpeg -i input.mp4 -filter_complex "[0:v]setpts=PTS/2[v];[0:a]atempo=2[a]" -map "[v]" -map "[a]" fast.mp4
ffmpeg -i input.mp4 -filter_complex "[0:v]setpts=PTS*2[v];[0:a]atempo=0.5[a]" -map "[v]" -map "[a]" slow.mp4
```

其他補充：
- 步驟 3 精準剪輯時，也可把 `-ss` 放在 `-i` 之後（輸出端 seek）以確保精準，但較慢；新版 FFmpeg 在重新編碼時把 `-ss` 放在輸入前就已經是精準的。
- `atempo` 在較舊版本的 FFmpeg 中單一濾鏡只接受 0.5–2.0，超出範圍需串接多個（如 `atempo=2,atempo=2` 達成 4 倍速）。
- 變速、縮放、GIF 這類用到濾鏡的操作必須重新編碼，不能搭配該串流的 `-c copy`。
- Windows PowerShell 中含 `[ ]`、`;` 的濾鏡字串要用雙引號包住；cmd 中 `%` 需特別處理。
