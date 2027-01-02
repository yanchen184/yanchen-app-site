> **懶人包**
> - 自己練唱、練琴，用 Demucs：速度比較快，沒有 NVIDIA 顯示卡也能跑，75 秒的歌約 1 分鐘。
> - 成品要給客戶或放進產品，用 stem-fission：程式和模型都標 MIT，可以商用。Demucs 官方寫明模型檔的授權不清楚。
> - stem-fission 要有 NVIDIA 顯示卡才實用。只用 CPU，同一首歌要 7–16 分鐘。
> - **先找音質好的檔案，比換模型有用**。64 kbps 的 MP3 沒過我們的標準。
> - 只拆一首、不介意上傳，用線上工具就好。
> - 拆得出來，不代表可以發布。別人的歌拆成伴奏後，仍受著作權保護。

想練唱、抓鼓點，或是把旁白從配樂裡救出來，都要先把人聲和伴奏拆開。網站做得到，但要把檔案傳上去。我們研究的問題是：在自己的電腦上能不能做？Meta 在 2026 年 12 月底公開的 stem-fission，和用了好幾年的 Demucs，該選哪個？

先聽結果。下面是同一段 15 秒，歌是我們用 [ACE Music](https://acemusic.ai) 產生的，不是現成的歌曲：

<div>
<strong>原曲</strong>
<audio controls preload="none" style="width:100%" src="/images/blog/stem-fission-local-vocal-separation/s3-original.mp3"></audio>
<strong>人聲：stem-fission 小模型</strong>
<audio controls preload="none" style="width:100%" src="/images/blog/stem-fission-local-vocal-separation/s3-vocals.mp3"></audio>
<strong>伴奏：stem-fission 小模型</strong>
<audio controls preload="none" style="width:100%" src="/images/blog/stem-fission-local-vocal-separation/s3-instrumental.mp3"></audio>
<strong>人聲：Demucs</strong>
<audio controls preload="none" style="width:100%" src="/images/blog/stem-fission-local-vocal-separation/s3-vocals-demucs.mp3"></audio>
<strong>伴奏：Demucs</strong>
<audio controls preload="none" style="width:100%" src="/images/blog/stem-fission-local-vocal-separation/s3-instrumental-demucs.mp3"></audio>
</div>

![三張 15 秒頻譜圖：原曲的歌聲弧線和鼓點直線混在一起，人聲那張只剩橫向的歌聲弧線，伴奏那張只剩直向鼓點和低頻樂器](/images/blog/stem-fission-local-vocal-separation/spectrum-s3.png)

圖說：越亮代表聲音越大。歌聲是彎曲的橫線，鼓點是直線。歌曲：我們用 ACE Music V1 Flash 產生。

## 自己練唱用 Demucs，要商用選 stem-fission

| 你的情況 | 建議 |
|---|---|
| 自己練唱、練琴，想要快 | Demucs |
| 沒有 NVIDIA 顯示卡，或顯示卡記憶體只有 4 GB 左右 | Demucs |
| 成品要交給客戶，或要把模型包進產品 | stem-fission，授權寫得清楚 |
| 旁白被配樂蓋住，想救回來 | 先試 stem-fission |
| 手上只有低音質 MP3 | 兩個都試，先找更好的來源 |
| 重低音的電子舞曲 | 先拆一首確認，stem-fission 有人回報失敗 |

過關標準在跑模型之前就寫好，6 個案例結果如下。SDR 是「拆出來的聲音有多接近原始音軌」，單位 dB，越高越好：

| 案例 | 結果 | stem-fission 小模型 | Demucs |
|---|---|---|---|
| 中文念詞＋合成樂器 | 過 | 人聲 26.5 dB | 15.1 dB |
| 同上，樂器比人聲大約 10 dB | 過 | 21.1 dB | 11.3 dB |
| 自製中文流行歌 | 過 | 伴奏聽寫不出歌詞 | 伴奏聽寫不出歌詞 |
| 真人演唱的英文校歌 | 過 | 伴奏聽寫不出歌詞，高頻有少量歌聲殘留 | 伴奏聽寫不出歌詞 |
| 第一題轉成 64 kbps MP3 | **沒過** | 19.3 dB，掉 7.2 dB | 14.1 dB，掉 1.0 dB |
| 沒有人聲的純音樂 | 過 | 人聲軌比輸入低 67.4 dB | 低 34.1 dB |

這張表要這樣讀：

- **dB 不是一般歌曲的成績。** 有 dB 的幾題，樂器是程式合成的，比真實錄音好拆。它只說明兩個模型在這組題目上的差距。
- **真正的歌沒有標準答案。** 我們拿拆出來的軌去做語音辨識：伴奏軌辨識不出歌詞，人聲軌的歌詞和原曲一樣完整，才算過。
- **我們沒有評音質。** 這些是數值、聽寫和頻譜的結果，好不好聽請用上面的音檔自己判斷。

想看真人怎麼評，[論文](https://arxiv.org/abs/2612.27694)做過盲測：11 位聽眾、10 首歌、共 330 個評分。stem-fission 有 65% 拿到 4 到 5 星，Demucs 的加強版 `htdemucs_ft` 是 32%。這是作者自己做的測試，規模也不大。

**所以你該怎麼做：** 照這一節的第一張表選一個。還是不確定，就用自己最熟的歌各拆一次，戴耳機聽伴奏裡還有沒有歌聲。

## 在 Windows 安裝 stem-fission：先裝 PyTorch，順序不能反

顯示卡版加模型約 4.6 GB，CPU 版約 2.3 GB，下載快取另計。

先裝 `uv`，它會幫忙準備 Python。`ffmpeg` 用來讀 MP3、M4A 這些格式。裝完關掉 PowerShell 再重開：

```powershell
winget install astral-sh.uv
winget install Gyan.FFmpeg
```

建立一個資料夾，之後的指令都在裡面執行：

```powershell
mkdir stem-fission
cd stem-fission
uv venv --python 3.11
```

接著裝 PyTorch，**兩行選一行，而且一定要先做這一步**。有 NVIDIA 顯示卡，下載約 1.9 GB：

```powershell
uv pip install torch==2.13.0 torchaudio --index-url https://download.pytorch.org/whl/cu130
```

沒有 NVIDIA 顯示卡，下載約 122 MB：

```powershell
uv pip install torch==2.13.0 torchaudio --index-url https://download.pytorch.org/whl/cpu
```

再裝 stem-fission：

```powershell
uv pip install numpy https://github.com/facebookresearch/stem-fission/archive/68b464ecb92f6d6b60747e52a46279b77e401db5.zip
```

順序不能反。我們在乾淨的環境只跑最後這行，裝到的是 `2.16.0+cpu`，顯示卡完全用不到。執行時如果看到這行字，而你明明有 NVIDIA 顯示卡，就是裝錯版本：

```text
Using cpu (no CUDA device found); pass --device to use another accelerator.
```

## 拆一首歌：先轉成 WAV，再跑一行指令

把歌複製到剛才的 `stem-fission` 資料夾，假設檔名是 `song.mp3`，先轉成 WAV：

```powershell
ffmpeg -i song.mp3 song.wav
```

然後拆開：

```powershell
.\.venv\Scripts\stem-fission.exe song.wav --model v1-Small --weights-dir weights
```

第一次會自動下載約 1.8 GB 的模型到 `weights`。跑完會列出四個檔案：

```text
separated\song\vocals.wav
separated\song\drums.wav
separated\song\bass.wav
separated\song\other.wav
```

依序是人聲、鼓、貝斯、其他樂器。`--model v1-Small` 不要省略，預設是大模型，下載和等待的時間都多很多。

為什麼要先轉 WAV？直接給 MP3，我們的電腦上會停在 `Could not load libtorchcodec`。官方程式讀 MP3 需要另一種 FFmpeg 版本，先轉檔比較省事。

## 要伴奏或拆整個資料夾，用我們的小程式

官方指令給的是四軌，沒有「伴奏」這個檔案，也不會自動處理資料夾。我們寫了一支小程式，直接吃 MP3，輸出人聲和伴奏兩個檔案：

```powershell
Invoke-WebRequest https://yanchen.app/images/blog/stem-fission-local-vocal-separation/split.py -OutFile split.py
.\.venv\Scripts\python.exe split.py songs
```

`songs` 換成你的歌曲資料夾，也可以直接寫一首歌的檔名。執行時長這樣：

```text
載入模型（cuda）…
broken.flac 失敗：ffmpeg 讀不了這個檔案，可能已損壞或不是聲音檔
mono.m4a → stems\mono  12 秒的歌，拆了 2.2 秒
我的 歌.mp3 → stems\我的 歌  21 秒的歌，拆了 1.9 秒
純音樂.wav → stems\純音樂  21 秒的歌，拆了 1.9 秒  ← 請檢查：人聲軌幾乎沒有聲音
完成 3 首，失敗 1 首
```

- 每首歌在 `stems` 裡有一個資料夾，裡面是 `vocals.wav`（人聲）和 `instrumental.wav`（伴奏）。
- 伴奏是用原曲減掉人聲算出來的，兩個檔案加起來就等於原曲。
- 要鼓和貝斯，加上 `--all-stems`。
- 某一首壞掉不會中斷，最後會列出失敗幾首。
- 人聲軌幾乎沒有聲音時，會標「請檢查」，通常是純音樂。

## 想用 Demucs，兩行指令就好

在同一個資料夾就能裝，PyTorch 可以共用：

```powershell
uv pip install demucs==4.1.0 numpy
.\.venv\Scripts\demucs.exe --two-stems vocals song.mp3
```

它直接吃 MP3，結果在 `separated\htdemucs\song`，`vocals.wav` 是人聲，`no_vocals.wav` 是伴奏。`--two-stems vocals` 拿掉，就會拆成四軌。

## 沒有顯示卡就用 Demucs，75 秒的歌約等 1 分鐘

| 執行方式 | stem-fission 小模型 | Demucs |
|---|---:|---:|
| RTX 4070，75 秒的歌 | 5.31 秒 | 1.25 秒 |
| RTX 4070，載入模型 | 4.1 秒 | 2.18 秒 |
| 整張顯示卡的記憶體峰值 | 5,237 MB | 2,544 MB |
| 只用 CPU（i9-13900KF），75 秒的歌 | 約 7–16 分鐘 | 約 1 分鐘 |

- **只用 CPU 跑得動，但不實用。** 照這個速度，一首 4 分鐘的歌大約要 22–50 分鐘。Demucs 用 CPU 就能接受。
- CPU 那列是電腦同時有其他工作時量的，跑兩次差了一倍，當成大概的等待時間看。
- 記憶體峰值包含桌面和其他程式本來就占用的部分，開始前約 1.4 GB。
- 顯示卡的數字量於 2026-12-31 09:11–09:12，當時沒有其他模型或遊戲在用顯示卡。

## 低音質 MP3 容易失敗，先找好的來源

低音質 MP3 是我們實際測到的失敗。把同一題轉成不同音質再拆，人聲分數是這樣掉的：

| 來源 | stem-fission 小模型 | Demucs |
|---|---:|---:|
| WAV | 26.5 dB | 15.1 dB |
| MP3 320 kbps | 26.4 dB | 15.1 dB |
| MP3 192 kbps | 24.3 dB | 14.9 dB |
| MP3 128 kbps | 22.1 dB | 14.6 dB |
| MP3 64 kbps | 19.3 dB | 14.1 dB |

320 kbps 幾乎沒有損失，128 kbps 以下就掉得明顯。把 64 kbps 的檔案轉成 WAV 也救不回來，要找原本就音質好的版本。stem-fission 掉得比較多，但在這一題分數仍然較高。

其他要注意的歌：

- **重低音的電子舞曲**：官方 GitHub 上有人[回報](https://github.com/facebookresearch/stem-fission/issues/5)，hardstyle 這類電子樂的大鼓會在鼓和貝斯兩軌之間跳來跳去，甚至重複出現。回報者後來也試了小模型：沒有重複出現，但還是會跳軌，程度較輕。這類歌我們自己沒測。
- **和聲、合唱、吉他與鋼琴**：人聲全部算一軌，拆不出主唱與和聲；吉他和鋼琴都在 `other`，分不開。
- **殘響**：人聲軌會帶著原本的空間殘響。官方另有去殘響模型，我們沒測。

大模型在合成題目分數更高，人聲 33.8 dB。代價是慢：8 秒的片段，最高品質要 11.4 秒，而且只拆人聲。先用小模型，不滿意再試。

**所以你該怎麼做：** 128 kbps 以下的檔案，先找更好的版本再拆。電子舞曲先拆一首確認，再處理整批。

## 只拆一首，用線上工具就好

- **只拆一首，內容不介意上傳**：用線上工具，不必為一首歌裝幾 GB 的東西。
- **不想碰指令**：[Ultimate Vocal Remover](https://github.com/Anjok07/ultimatevocalremovergui) 有視窗介面，也能用 Demucs 的模型。
- **要把吉他、鋼琴也分開**：Demucs 有六軌版本 `htdemucs_6s`，stem-fission 沒有。
- **只想知道歌詞**：不用拆，直接做[語音轉文字](/blog/whisper-cpp-local-speech-to-text/)。
- **只是要一首沒有版權問題的配樂**：自己[產生一首](/blog/ace-music-v1-flash-local-song-generation-test/)，比拆別人的歌單純。

## stem-fission 可以商用，Demucs 的授權不清楚

以下是 2026-12-31 查到的官方原文，這不是法律意見：

| 對象 | 官方寫法 |
|---|---|
| [stem-fission 模型頁](https://huggingface.co/facebook/stem-fission) | "The code and the weights are released under the MIT license" |
| 裡面的聲音編碼器 | "derived from PupuM2D and are also covered by its MIT license" |
| [官方對商用提問的回覆](https://github.com/facebookresearch/stem-fission/issues/4) | 商業推論和再散布沒有額外限制，照 MIT 授權走（原文 "outside of what the MIT license already says"） |
| [Demucs 說明頁](https://github.com/adefossez/demucs#license) | 程式是 MIT，但 "The license of the weights is not clear" |

我們的理解：

- **stem-fission**：可以商用。要把模型放進自己的產品或重新上傳，兩份 MIT 授權檔都要附上。做成服務的話，官方在同一則回覆裡請你連回模型頁，並說明那不是 Meta 的產品。
- **Demucs**：自己用很方便。要商用，先想好怎麼面對權重授權不清楚這件事；作者也寫了，他沒辦法進一步說明。

## 別人的歌拆成伴奏，發布前要先取得授權

模型的授權，和歌的著作權是兩回事。模型讓你商用，不代表歌也可以。

在台灣的[著作權法](https://law.moj.gov.tw/LawClass/LawAll.aspx?PCode=J0070017)裡，音樂和錄音是兩種著作，各有權利人。一首歌拆成伴奏，用的還是原本那份錄音：

| 你想做的事 | 要注意的地方 |
|---|---|
| 自己在家練唱、練琴 | 第 51 條允許個人或家庭非營利、合理範圍內的重製，不是無條件 |
| 把別人歌的伴奏或人聲放上 YouTube、IG | 涉及公開傳輸（第 26-1 條），要先取得授權 |
| 拿別人的人聲做混音再發布 | 除了公開傳輸，還可能涉及改作（第 28 條） |
| 自己寫、自己錄的歌 | 確認共同創作者和錄音方都同意 |
| 授權素材、CC 授權的歌 | 看那份授權准不准改作、准不准商用 |

有疑問時問權利人，或找懂著作權的人確認。

## 也可以叫 Claude Code 代做，但它會看到歌名

可以。我們把上面的流程包成一個 skill，說一句「把 songs 資料夾的歌拆成人聲和伴奏」，它會檢查環境、拆歌，再回報哪幾首要重聽。

1. 下載 [stem-split-local-skill.zip](/images/blog/stem-fission-local-vocal-separation/stem-split-local-skill.zip)。
2. 解壓縮，把 `stem-split-local` 資料夾放進專案的 `.claude\skills\`。
3. 在專案資料夾開 Claude Code，直接說要拆哪首歌或哪個資料夾。

第一次會先問你要不要下載模型和 PyTorch。拆歌在你的電腦上算，這個 skill 不會把聲音檔傳給 Claude，但 **Claude 會看到檔名、資料夾路徑和執行訊息**。歌名還不能公開的話，先改檔名，或直接用前面的 PowerShell 指令。

Claude 聽不到成品，所以它只回報檔案和數值，好不好聽要你自己聽。

動手寫之前，我們找過現成的 skill。2026-12-31 沒有找到用 stem-fission 的；想用 Demucs，可以看 [media-demucs](https://github.com/damionrashford/media-os/tree/main/skills/media-demucs)（MIT），我們只讀過說明，沒有執行。

## 測試條件

- 電腦：Windows 11、Intel i9-13900KF、64 GB 記憶體、RTX 4070 12 GB。
- 版本：stem-fission 1.0.0（GitHub `68b464e`、模型 `42d524a`，2026-12-30 更新）、Demucs 4.1.0 的 `htdemucs`、PyTorch 2.13.0。
- 題目：6 個案例，三題用電腦語音加合成樂器，一題是它的純音樂版，兩題是完整的歌。題目很少，換成你的歌結果可能不同。
- 「真人演唱的英文校歌」沒有放試聽，因為我們查不到作者本人的授權聲明。
- 沒測到的：Mac、AMD 與 Intel 顯示卡、4 GB 顯示卡、現場錄音、重金屬與電子舞曲。模型剛公開，使用回報還不多。

先挑一首自己最熟的歌，用小模型拆一次，戴耳機聽伴奏裡還有沒有歌聲。這首過得了，再把整個資料夾交給它。
