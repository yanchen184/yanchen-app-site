> **懶人包**
> - 對著麥克風講、環境安靜，用預設值就好：50.2 秒的口播剪成 40.2 秒，沒有切到字。
> - **有風扇聲，它會一段都不剪；講太小聲，整句會不見。** 剪之前先看清單，再調「音量門檻」。
> - 沒講話的螢幕錄影，要改看畫面動靜。官方預設會把打字也剪掉，我們的測試片調到 1% 才對。
> - 常講錯重來、贅詞很多，它幫不上忙，要自己給時間才剪得掉。
> - 免費、可以商用，不用註冊，影片也不用上傳。只剪單支 1080p 影片，免費版就夠。
> - 文末有小程式：先列出要剪哪幾段，確認後才輸出，不會動到原檔。

錄教學影片時，翻頁、想下一句、等畫面載入，都會留下空白。一段一段剪掉很花時間，也不需要什麼創意，適合交給程式做。

先看結果。這段口播是我們用合成語音做的，灰色畫面代表停頓，紅色畫面代表講錯重來：

<div>
<strong>剪之前，50 秒</strong>
<video controls preload="metadata" playsinline style="width:100%" src="/images/blog/auto-editor-cut-silence-teaching-video/before.mp4"></video>
<strong>剪之後，34 秒：停頓由 auto-editor 找，講錯那段由我們給時間</strong>
<video controls preload="metadata" playsinline style="width:100%" src="/images/blog/auto-editor-cut-silence-teaching-video/after.mp4"></video>
</div>

## 環境安靜直接用，有雜音先看清單

| 你的影片 | 建議 |
|---|---|
| 對著麥克風講，環境安靜 | 直接用預設值 |
| 有冷氣、風扇或戶外聲音 | 調高音量門檻，先看清單 |
| 有時大聲、有時小聲 | 調低音量門檻，先看清單 |
| 又吵又小聲 | 先把聲音修好，或手動指定要保留的段落 |
| 沒講話的螢幕錄影 | 改看畫面動靜，門檻從 1% 試起 |
| 常講錯重來、贅詞很多 | 只能剪停頓，其他要看逐字稿 |

## 在 Windows 安裝：下載一個檔案就能用

不用裝 Python，下載一個檔案就能用：

1. 開[官方下載頁](https://github.com/WyattBlue/auto-editor/releases/latest)，下載 `auto-editor-windows-x86_64.exe`，約 44 MB。
2. 把檔名改成 `auto-editor.exe`，和影片放在同一個資料夾。
3. 在資料夾的空白處按右鍵，選「在終端機中開啟」。
4. 貼上這行，看到版本號就好了：

```powershell
.\auto-editor.exe --version
```

```text
31.14.0
```

官方說明寫到，這個檔案沒有數位簽章，系統可能會跳出「不明的開發者」警告。只從上面的官方頁面下載。

已經會用 Python 的人，也可以執行 `pip install auto-editor`。官網寫著不再更新 pip 版，但我們在 2026-12-31 裝到的就是最新的 31.14.0。兩邊說法不一致，所以建議直接下載執行檔。

## 先看會剪多少，再真的剪

假設影片叫 `lesson.mp4`。先看會剪多少，這行不會產生影片：

```powershell
.\auto-editor.exe lesson.mp4 --preview
```

`output` 是剪完的長度，`cuts` 底下的 `amount` 是剪幾刀。覺得合理，再真的剪：

```powershell
.\auto-editor.exe lesson.mp4
```

成品是同一個資料夾裡的 `lesson_ALTERED.mp4`，原檔不會動。**再執行一次，會直接蓋掉上一次的成品，不會問你。** 想留著比較，就自己取名字：

```powershell
.\auto-editor.exe lesson.mp4 -o lesson_v2.mp4
```

![口播的聲音波形，綠底是保留、紅底是剪掉。每個長停頓中間都是紅底，講話的部分都是綠底](/images/blog/auto-editor-cut-silence-teaching-video/default-cut.png)

圖說：同一段口播用預設值剪的結果。逗號之間的短停頓都留著，聽起來不會太趕。

## 剪得太趕，就把前後保留的時間調長

調 `--margin`，意思是每段話前後多留多久，預設 0.2 秒。我們用同一段口播試了 5 種：

| 前後保留 | 剪完長度 | 長停頓剩多久 | 結果 |
|---|---|---|---|
| 0 秒 | 33.1 秒 | 幾乎 0 | 連逗號的停頓都剪掉，字尾也被切到一點 |
| 0.1 秒 | 38.1 秒 | 約 0.2 秒 | 沒切到字，節奏快 |
| **0.2 秒（預設）** | **40.2 秒** | **約 0.4 秒** | **沒切到字** |
| 0.3 秒 | 41.8 秒 | 約 0.6 秒 | 沒切到字 |
| 0.5 秒 | 44.4 秒 | 約 1 秒 | 0.8 秒的停頓沒剪到 |

教學影片從預設值開始。想讓觀眾多一點時間看畫面，就把後面留長一點：

```powershell
.\auto-editor.exe lesson.mp4 --margin 0.1s,0.3s
```

逗號前面是開口前留多久，後面是講完後留多久。

## 有雜音把音量門檻調高，講太小聲就調低

auto-editor 只看音量。預設門檻是 4%，比這個大聲就當成有人在講話，風扇聲也算。

我們在同一段口播加上風扇聲，最大音量約 6%，預設值一段都沒剪。把門檻調到 6%，7 處停頓都剪到了，也沒切到字：

```powershell
.\auto-editor.exe lesson.mp4 --edit audio:6%
```

講太小聲則相反。我們把兩句話的音量降到原本的 5%，模擬轉頭離開麥克風，預設值把這兩句整個剪掉。門檻降到 0.5% 才全部留下。

![四條波形：有風扇聲時預設門檻全部保留、6% 剪到停頓；兩句小聲的話在預設門檻整段被剪掉、0.5% 時留下](/images/blog/auto-editor-cut-silence-teaching-video/noise-and-soft.png)

真人錄影也一樣。我們拿一段 89 秒的[公開訪談](https://commons.wikimedia.org/wiki/File:WIKITONGUES-_Sanda_speaking_Hakka.webm)來剪（Wikitongues、Teddy Nee，CC BY-SA 4.0），背景有環境聲，預設值只剪掉 0.6 秒，門檻調到 14% 才剪掉 9.4 秒。這段沒有逐字核對有沒有切到字。

門檻也不能一直往上調。安靜的那段口播調到 15%，就開始切掉句子的尾音。

**又吵又小聲的時候，沒有一個門檻是對的。** 我們把風扇聲和小聲的兩句放在一起測：4% 幾乎剪不掉停頓，6% 時那兩句已經不見。這時先用 6% 剪停頓，再指定哪一段一定要留：

```powershell
.\auto-editor.exe lesson.mp4 --edit audio:6% --keep 11.5s,21.5s
```

## 沒有聲音的螢幕錄影，改看畫面動靜

直接執行會出現 `Timeline is empty, nothing to do`，因為沒有聲音可以判斷。要改成看畫面有沒有在動。

我們錄了 23 秒的網頁操作：移動滑鼠、打字、按按鈕、等 6 秒匯出。官方預設的動靜門檻是 2%，結果只剩 1.7 秒，**大半的打字過程被剪掉了**，因為打一個字只改變畫面的一小塊。

![每一格畫面的變化量：打字約 1.3% 到 1.9%，低於官方預設的 2%；只有游標閃爍時約 0.6% 到 0.8%，低於 1%](/images/blog/auto-editor-cut-silence-teaching-video/screen-motion.png)

門檻改成 1%，打字留下來，游標閃爍的空等也剪得掉。「匯出完成」只出現一瞬間就靜止了，所以動作結束後要多留 1.5 秒，觀眾才看得到：

```powershell
.\auto-editor.exe screen.mp4 --edit motion:1% --margin 0.2s,1.5s
```

這樣剪完是 11.0 秒。擔心觀眾跟不上，可以改成把沒動靜的地方快轉 4 倍，這段會是 14.1 秒：

```powershell
.\auto-editor.exe screen.mp4 --edit motion:1% --margin 0.2s,1.5s --when-silent speed:4
```

1% 是這支測試片的數字。視窗大小、字的大小不同，適合的門檻也會變，先用 `--preview` 看長度合不合理。

## 講錯重來的句子，要自己給時間才剪得掉

auto-editor 剪不掉這種句子。測試片裡有一段是「把檔案存成，存成那個。呃，不對，我重講一次」，每個字都夠大聲，所以全部留在成品裡。

知道時間的話，自己指定就好：

```powershell
.\auto-editor.exe lesson.mp4 --cut-out 25.8s,34.2s
```

剪完從 40.2 秒變成 34.3 秒，重講後的那句完整留著。

找時間可以靠逐字稿。auto-editor 內建語音辨識，要先下載[語音模型](https://huggingface.co/ggerganov/whisper.cpp/tree/main)，我們用的是 190 MB 的 `ggml-small-q5_1.bin`：

```powershell
.\auto-editor.exe whisper lesson.mp4 ggml-small-q5_1.bin -l zh -o lesson.srt
```

用記事本打開 `lesson.srt`，就能看到每句話的起訖時間。50 秒的影片辨識了 89 秒，而且有錯字，「檔案」寫成「當案」、「重講」寫成「中獎」。拿來找位置夠用，直接當字幕不行。

如果贅詞和重講很多，讓 AI 讀逐字稿來挑會比較省力，做法和準確度寫在[讓 Claude 剪口播的實測](/blog/claude-code-reel-auto-edit-pipeline/)。[video-use](https://github.com/browser-use/video-use) 也是走這個方向，但需要 ElevenLabs 的金鑰，我們沒有實測。

## 可以匯出到 Premiere 或 DaVinci 再微調

它會產生專案檔，在剪輯軟體裡每一刀都還能改：

| 軟體 | 指令最後加上 | 產生的檔案 |
|---|---|---|
| Premiere Pro | `--export premiere` | `.xml` |
| DaVinci Resolve | `--export resolve` | `.fcpxml` |
| Final Cut Pro | `--export final-cut-pro` | `.fcpxml` |
| Shotcut | `--export shotcut` | `.mlt` |
| Kdenlive | `--export kdenlive` | `.kdenlive` |

```powershell
.\auto-editor.exe lesson.mp4 --export premiere
```

我們檢查了這 5 種檔案的內容：都是 8 段，每段的進出點和預期一格不差，也都指向原片。**這台電腦沒有裝這些軟體，所以沒有實際匯入過。** 專案檔裡記的是原片位置，匯出後別移動原片。

## 不放心就先列清單，確認後再剪

`--preview` 只告訴你剪幾刀，不會說剪在哪裡。所以我們寫了一支小程式，先列出每一段的時間，你確認後才輸出。這支需要 [Python](https://www.python.org/downloads/) 3.9 以上。

1. 下載 [auto-editor-cutlist.zip](/images/blog/auto-editor-cut-silence-teaching-video/auto-editor-cutlist.zip)，解壓縮到影片旁邊。
2. 把 `auto-editor.exe` 複製一份到解開的 `auto-editor-cutlist` 資料夾。
3. 列出清單：

```powershell
python .\auto-editor-cutlist\cutlist.py lesson.mp4
```

![清單列出 8 段要剪的時間，第 3 段將近 10 秒，標著「有聲音，先聽再決定」](/images/blog/auto-editor-cut-silence-teaching-video/cutlist-soft.png)

圖說：講太小聲的那支測試片。第 3 段就是差點被剪掉的兩句話。

4. 用 Excel 或記事本打開 `lesson_剪輯清單.csv`。不想剪的，把「剪」改成「留」。要多剪一段，就在最下面加一行，例如 `,剪,25.83,34.22`。
5. 存檔，然後輸出：

```powershell
python .\auto-editor-cutlist\cutlist.py --render lesson_剪輯清單.csv
```

成品叫 `lesson_剪好.mp4`。檔名重複時會變成 `lesson_剪好_2.mp4`，不會蓋掉舊的。

常用的調整：

- 有雜音：列清單時加 `--threshold 6`。安靜處的音量太高時，它會提醒你，並建議一個數字。
- 螢幕錄影：加 `--motion --margin 0.2s,1.5s`。
- 要專案檔：輸出時加 `--export premiere`。

用 Claude Code 的話，把整個資料夾放進專案的 `.claude\skills\`，說「幫我剪掉這支影片的停頓」，它會先列清單問你。影片留在你的電腦，Claude 看得到檔名和清單內容。

## 聲音和畫面對得上，手機影片多加一個設定

一般影片不會對不上。我們在畫面裡藏了每一格的編號，剪完再比對聲音，50 秒的短片和 10 分鐘的長片，從頭到尾的偏差都是 0 毫秒。

手機錄的影片要多留意。手機常用「不固定影格率」，每秒的格數會變。我們模擬了這種影片，個別位置的偏差最多到 0.13 秒，但不會越差越多。加上 `-tb 30` 後，最多 0.07 秒，和原片本身的誤差一樣：

```powershell
.\auto-editor.exe lesson.mp4 -tb 30
```

用我們的小程式時，改加 `--fps 30`。

**所以你該怎麼做：** 電腦錄的影片不用管這件事。手機錄的，剪的時候加上 `-tb 30`。

## 只剪單支 1080p 影片，免費版就夠

指令版的程式碼是 [Unlicense](https://github.com/WyattBlue/auto-editor/blob/master/LICENSE)，等於放棄著作權，商用也可以。但從 2026 年 3 月的 30.0.0 版開始，部分功能要授權金鑰：

- 輸出的影片超過 3200×1800，會自動縮小。我們丟 4K 進去，出來是 3200×1800，畫面上有警告。匯出專案檔則維持 4K。
- 多支影片合併輸出，最大只到 720×576。先各自剪好再合併，就不受影響。

金鑰和官方的圖形介面版共用，是一次買斷，2026-12-31 的[官網價格](https://app.auto-editor.com/buy)從 29 美元起。只剪單支 1080p 影片，用免費的就夠。

## 測試條件

- 版本與電腦：auto-editor 31.14.0、Windows 11、Intel i9-13900KF，沒有用到顯示卡。測試日期 2026-12-31。
- 速度：50 秒的 720p 口播剪好約 2.7 秒；10 分鐘的 1080p 影片約 66 到 73 秒。
- 口播：用 Kokoro 語音模型（Apache-2.0）合成 11 句話，停頓長度由程式決定，所以知道哪裡該剪。長停頓指 0.8 秒以上。
- 沒測到的：Mac、真人長時間授課錄影、配樂蓋在人聲上的影片、多軌錄音。
- 測試程式可以下載：[做口播](/images/blog/auto-editor-cut-silence-teaching-video/lab/make_speech.py)、[做畫面](/images/blog/auto-editor-cut-silence-teaching-video/lab/make_video.py)、[量剪輯結果](/images/blog/auto-editor-cut-silence-teaching-video/lab/measure.py)、[量聲音畫面對齊](/images/blog/auto-editor-cut-silence-teaching-video/lab/check_sync.py)。

想把課程影片的整理流程做成固定工具，可以看[合作服務](https://yanchen.app/services/)。

第一次先挑一支 5 分鐘以內的影片，用 `--preview` 看長度，再剪出來從頭聽一遍。確認門檻適合你的麥克風，之後同一個環境錄的影片都用同一組設定。
