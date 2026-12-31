# 歌不上傳，自己電腦拆出人聲和伴奏

- 文章：https://yanchen.app/blog/stem-fission-local-vocal-separation/
- 發布：文章還是草稿，上線後才能發。尊上要先聽過 `listen\` 的分軌
- 長度：約 38 秒，9:16，旁白約 168 字（英文字、數字都折算成音節，每秒約 4.5 字）
- 看完會做：在自己的電腦把一首歌拆成人聲、鼓、貝斯、其他樂器，並知道什麼時候改用 Demucs。

## 前 2 秒

- 畫面：一條聲波撞上中線，裂成上下兩條，上面黃色、下面黑色；聲音同步從原曲切到只剩人聲
- 字：人聲／伴奏 拆開／開聲音

## 分鏡

| 秒 | 畫面動作 | 螢幕字 | 旁白 |
|---|---|---|---|
| 0.0–2.6 | 一條聲波撞上中線，裂成黃、黑兩條 | 人聲／伴奏 拆開<br>開聲音 | 一首歌，拆成人聲跟伴奏。 |
| 2.6–8.6 | 播放頭往右走，黃條亮時只播人聲 3 秒，黑條亮時只播伴奏 3 秒 | 只剩人聲 → 只剩伴奏 | （不說話，放成品聲音） |
| 8.6–14.0 | 模型檔掉進筆電，雲朵的線被拔掉 | stem-fission<br>1.8 GB，歌不上傳 | 這是 Meta 剛公開的 stem-fission，在自己電腦跑，歌不用上傳。 |
| 14.0–21.2 | 三行指令依序打出，第一行被圈起來 | 1 先裝顯示卡版 PyTorch<br>2 轉成 WAV<br>3 拆開 | 三個步驟：先裝顯示卡版 PyTorch，順序別反；把歌轉成 WAV；再打一行指令。 |
| 21.2–28.4 | 兩條時間長條同時起跑，Demucs 先到；接著翻出兩張授權卡 | 75 秒的歌<br>1.25 秒 vs 5.31 秒<br>RTX 4070 | 沒顯示卡，或想要快，用老牌的 Demucs。要商用，選 stem-fission，權重授權寫得清楚。 |
| 28.4–34.6 | 低音質 MP3 被蓋上「沒過」，旁邊一首別人的歌貼上鎖頭 | 64 kbps MP3：沒過<br>別人的歌：不能直接發 | 低音質 MP3 會變差。還有，拆得開，不代表別人的歌可以拿去發。 |
| 34.6–38.2 | 關鍵字放大，下方出現 skill 資料夾 | 留言「拆歌」 | 留言拆歌，整包 skill 傳給你。 |

## 照著做

1. `winget install astral-sh.uv` 和 `winget install Gyan.FFmpeg`，重開 PowerShell，建一個資料夾，執行 `uv venv --python 3.11`。
2. 先裝 PyTorch（有 NVIDIA 顯示卡用 `cu130`，沒有用 `cpu`），再裝 stem-fission。完整指令看文章。
3. `ffmpeg -i song.mp3 song.wav`
4. `.\.venv\Scripts\stem-fission.exe song.wav --model v1-Small --weights-dir weights`
5. 結果在 `separated\song`：人聲、鼓、貝斯、其他樂器。

## 代價

顯示卡版連模型約 4.6 GB，CPU 版約 2.3 GB。沒有 NVIDIA 顯示卡時，一首 75 秒的歌要 7–16 分鐘，改用 Demucs 約 1 分鐘。低音質 MP3 會明顯變差。

## 結尾

- 留言關鍵字：「拆歌」
- 會拿到：stem-fission 拆歌 skill。讓 Claude Code 把一首歌或整個資料夾拆成人聲和伴奏，並標出人聲軌幾乎沒聲音的歌
- 狀態：已完成，自寫 skill（MIT）：`public/images/blog/stem-fission-local-vocal-separation/stem-split-local-skill.zip`
- 私訊要附一句：歌不會傳給 Claude，但 Claude 會看到檔名和路徑；歌名不能公開就先改檔名

## 素材

| 檔案 | 用在哪 | 來源與授權 |
|---|---|---|
| `s3-original.mp3`、`s3-vocals.mp3`、`s3-instrumental.mp3` | 開場和試聽段 | 自製，用 ACE Music V1 Flash 產生；授權方對輸出不主張權利，鼓勵標明 AI 產生 |
| `spectrum-s3.png` | 播放頭底圖，要重畫成直式 | 自製 |
| `s3-vocals-demucs.mp3` | 備用，兩個模型的對照 | 同上 |

- 說明欄加一句「示範歌曲由 AI 產生」。
- 不要用「A Song for Mary」：Commons 標 CC0，但來源只寫 YouTube，查不到作者本人的授權聲明。
- 不要說音質「乾淨」「好聽」，也不要放 26.5 dB：那是合成樂器的題目，不是一般歌曲的成績。
- 素材報告的執行錄影是另一種條件，秒數不要和 5.31 秒同時出現。

## 數字出處

| 文章段落 | 原文 |
|---|---|
| 懶人包 | 小模型約 1.8 GB，下載後在自己的電腦跑 |
| 懶人包 | RTX 4070 上，75 秒的歌 Demucs 1.25 秒，stem-fission 小模型 5.31 秒 |
| 懶人包 | 6 個案例過 5 個，64 kbps 的 MP3 沒過 |
| 怎麼在 Windows 安裝 | 順序不能反。只跑最後這行，裝到的是 `2.16.0+cpu` |
| 模型可以商用嗎（表格） | Demucs："The license of the weights is not clear" |
| 拆出來的歌可以發布嗎（表格） | 放上 YouTube、IG 涉及公開傳輸，要先取得授權 |

螢幕字的 1.25 對 5.31 秒是 RTX 4070 的成績，畫面上要標出顯示卡型號。
