---
name: stem-split-local
description: 在自己的電腦上把歌拆成人聲和伴奏，歌不上傳。可處理一首歌或整個資料夾，也能另外拆出鼓、貝斯、其他樂器；用 Meta 的開源模型 stem-fission v1-Small，有 NVIDIA 顯示卡就用顯示卡，沒有就用 CPU。使用者說「拆人聲」「去人聲」「做伴奏」「做卡拉 OK 伴奏」「把人聲抽出來」「分軌」「vocal remover」「stem separation」時使用。不適用：歌詞轉文字、降噪、去殘響、混音或母帶處理、從網路下載歌曲。
license: MIT
---

# stem-fission 本機拆人聲

輸入一首歌或一個資料夾，輸出人聲和伴奏兩個 WAV。原檔不會被改動。

## 1. 檢查環境

環境和模型放在專案根目錄的 `.stem-split/`。先看這兩樣在不在：

- `.stem-split/.venv/Scripts/stem-fission.exe`（macOS、Linux 是 `.stem-split/.venv/bin/stem-fission`）
- `.stem-split/weights/` 裡有兩個 `stem-fission-v1-Small-*.pt`（共約 1.8 GB）

都在就跳到第 2 步。缺少時，先告訴使用者要下載多少，等同意再裝：模型約 1.8 GB，PyTorch 顯示卡版約 1.9 GB、CPU 版約 122 MB。需要 `uv`，沒有就請使用者執行 `winget install astral-sh.uv`。

用 `nvidia-smi` 判斷有沒有 NVIDIA 顯示卡，PyTorch 兩行只執行一行：

```powershell
uv venv .stem-split/.venv --python 3.11
uv pip install -p .stem-split/.venv torch==2.13.0 torchaudio --index-url https://download.pytorch.org/whl/cu130   # 有 NVIDIA 顯示卡
uv pip install -p .stem-split/.venv torch==2.13.0 torchaudio --index-url https://download.pytorch.org/whl/cpu     # 沒有
uv pip install -p .stem-split/.venv numpy https://github.com/facebookresearch/stem-fission/archive/68b464ecb92f6d6b60747e52a46279b77e401db5.zip
```

PyTorch 要先裝。順序反過來，Windows 會裝到不支援顯示卡的版本。

輸入不是 WAV 時需要 `ffmpeg`，沒有就請使用者執行 `winget install Gyan.FFmpeg`。

如果專案是 git repo，把 `.stem-split/` 加進 `.gitignore`。

## 2. 拆歌

`<skill>` 是這份 SKILL.md 所在的資料夾。模型不在時，第一次執行會自動下載：

```powershell
.stem-split/.venv/Scripts/python.exe <skill>/scripts/split.py "<歌或資料夾>" -o stems --weights .stem-split/weights
```

- 結果在 `stems/<歌名>/vocals.wav`（人聲）和 `instrumental.wav`（伴奏）。
- 要鼓、貝斯、其他樂器時，加 `--all-stems`。
- 資料夾只處理第一層，不進子資料夾。
- 支援 WAV、MP3、FLAC、M4A、AAC、OGG、Opus、WMA。
- 只用 CPU 很慢，大約是歌曲長度的 6–16 倍。開始前先告訴使用者要等多久，並放到背景執行。
- 顯示記憶體不足，或使用者指定用 CPU 時，加 `--device cpu` 重跑。

## 3. 回報

你聽不到聲音，不要形容音質，也不要說拆得很乾淨。回報這些：

- 檔案位置，成功和失敗各幾首。
- 標了「請檢查」的歌：人聲軌幾乎沒有聲音，可能本來就是純音樂。
- 請使用者自己聽一次，注意伴奏裡有沒有殘留歌聲、人聲裡有沒有混進樂器。
- 來源是 128 kbps 以下的 MP3 時，提醒找音質較好的檔案重拆。

使用者要公開或販售成品，而歌不是自己的，提醒一句：拆出來的人聲和伴奏仍受原曲和錄音的著作權保護。

## 隱私

歌在使用者的電腦上處理，這支 skill 不會把聲音檔傳給 Claude。Claude 會看到檔名、資料夾路徑、歌的長度和執行訊息。

## 授權

本 skill 是 MIT。模型不包在裡面，由使用者自行下載；授權看 `THIRD-PARTY.md`。
