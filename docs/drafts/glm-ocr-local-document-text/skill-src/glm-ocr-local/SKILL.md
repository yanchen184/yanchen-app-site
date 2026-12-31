---
name: glm-ocr-local
description: 在自己的電腦上把圖片或 PDF 裡的文字讀出來，檔案不上傳。可處理一個檔案或整個資料夾，支援繁體中文、直排、收據、公告、掃描 PDF，表格可以存成 CSV。用開源模型 GLM-OCR，有 NVIDIA 顯示卡就用顯示卡，沒有就用 CPU。使用者說「圖片轉文字」「把收據打成文字」「掃描檔轉文字」「OCR」「直排文字轉橫排」「這張表格轉成 CSV」時使用。不適用：PDF 本來就能選取文字（直接複製即可）、翻譯、摘要。
license: MIT
---

# GLM-OCR 本機文件轉文字

輸入圖片（JPG、PNG、WebP、BMP、TIFF）、PDF 或一個資料夾，輸出文字檔。原檔不會被改動。

## 隱私規則

辨識在使用者的電腦上執行，但你讀到的內容會傳給 Claude。所以：

- 不要用 Read 打開使用者的原圖、PDF、`ocr-output` 裡的文字檔、CSV 或核對頁，也不要用 `cat`、`Get-Content`、`Select-String` 印出內容。
- 程式只會印出檔名、秒數和字數，用這些回報就夠。
- 使用者要你檢查、整理、翻譯內容時，先說「這會把文件內容傳給 Claude」，等同意再讀。

## 1. 檢查環境

環境和模型放在專案根目錄的 `.glm-ocr/`。先看這兩個檔案在不在：

- `.glm-ocr/.venv/Scripts/python.exe`（macOS、Linux 是 `.glm-ocr/.venv/bin/python`）
- `.glm-ocr/GLM-OCR/model.safetensors`（2,650,579,464 bytes）

都在就跳到第 2 步。缺少時，先告訴使用者要下載多少，等同意再裝：模型 2.7 GB；PyTorch 顯示卡版約 1.8 GB，CPU 版約 116 MB。需要 `uv`，沒有就請使用者執行 `winget install astral-sh.uv`。

用 `nvidia-smi` 判斷有沒有 NVIDIA 顯示卡，PyTorch 兩行只執行一行：

```powershell
uv venv .glm-ocr/.venv --python 3.11
uv pip install -p .glm-ocr/.venv torch==2.13.0 torchvision==0.28.0 --index-url https://download.pytorch.org/whl/cu130   # 有 NVIDIA 顯示卡
uv pip install -p .glm-ocr/.venv torch==2.13.0 torchvision==0.28.0 --index-url https://download.pytorch.org/whl/cpu     # 沒有
uv pip install -p .glm-ocr/.venv transformers==5.24.1 pypdfium2==5.16.1
uvx --from huggingface_hub hf download zai-org/GLM-OCR --local-dir .glm-ocr/GLM-OCR
```

如果專案是 git repo，把 `.glm-ocr/` 和 `ocr-output/` 加進 `.gitignore`。

## 2. 轉文字

`<skill>` 是這份 SKILL.md 所在的資料夾：

```powershell
.glm-ocr/.venv/Scripts/python.exe <skill>/scripts/ocr.py "<檔案或資料夾>" --model .glm-ocr/GLM-OCR --review
```

- 一般文件用上面這行，每頁一個 `.txt`。
- 使用者要表格或 CSV 時加 `--table`。只適合以一張表格為主的畫面，表格外的標題和段落可能不會輸出；兩種都要就各跑一次，用 `-o` 分開資料夾。
- 資料夾只處理第一層。HEIC、Word 會略過並列出檔名。
- 顯示卡記憶體不足時，加 `--device cpu` 重跑。只用 CPU 會久很多，頁數多時先跑一頁，再告訴使用者大概要等多久。

## 3. 請使用者核對

給使用者 `ocr-output/review.html` 的位置，請他用瀏覽器打開，左邊原圖、右邊文字。提醒他：

- 金額、日期、人名、地址、電話要逐項對過。
- 看不清的字會被換成另一個字，沒有任何記號。例如「百頁豆腐」曾被讀成「百香豆麥」。
- 手寫字沒有測過。

回報輸出位置、成功和失敗的檔案數，以及哪幾頁印出「輸出達到上限」。不要說全部正確。

## 授權

本 skill 是 MIT。模型不包在裡面，由使用者自行下載；授權看 `THIRD-PARTY.md`。
