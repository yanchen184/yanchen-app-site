> **懶人包**
> - 收據、公告、直排文章要轉成文字，又不想上傳，用 GLM-OCR。下載 2.7 GB，在自己的電腦跑。
> - **看不清的字會變成別的字，而且不會提醒你**。「百頁豆腐」被讀成「百香豆麥」，金額、日期、人名一定要核對。
> - 不必裝更大的模型。大一倍多的 Unlimited-OCR-2，8 份文件有 6 份一樣準，還有安全問題。
> - 有 NVIDIA 顯示卡，一頁 4–8 秒。只用 CPU，一張收據約 72 秒，偶爾轉幾張可以。
> - 表格有合併的格子，改用表格模式，會存成 Excel 能開的檔案。
> - PDF 的字能直接選取，或只有一兩張、不介意上傳，就不用裝它。
> - 手寫字沒有測。

收據要記帳、社區公告要轉貼、老文章是直排的，手打太慢，內容又不想傳到線上轉檔網站。我們研究兩件事：在自己的電腦上做，讀得準不準？模型越大，是不是就越準？

![左邊是傾斜、有陰影的鹽酥雞收據，右邊是 GLM-OCR 讀出的文字，杏鮑菇的鮑變成簡體字，百頁豆腐變成百香豆麥，數字都正確](/images/blog/glm-ocr-local-document-text/receipt.png)

圖說：店名和內容都是虛構的，傾斜、陰影和模糊由程式做出來，模擬手機隨手拍。

## 收據、公告、直排都讀得準，罕用字會錯

我們做了 8 份測試文件，每份都有標準答案，過關標準在跑模型之前就寫好。表格裡的數字是字錯率，0% 代表一字不錯，標點和空白不算：

| 文件 | GLM-OCR | Unlimited-OCR-2 | Windows 內建 |
|---|---:|---:|---:|
| 收據，清晰 | 0.9% | **0.0%** | 34.3% |
| 收據，斜拍 | 2.8% | 2.8% | 50.9% |
| 社區公告，有合併的格子 | 0.0% | 0.0% | 35.0% |
| 直排楷體散文 | 0.0% | 0.0% | 71.1% |
| 紅底菜單，清晰 | 0.0% | 0.0% | 66.1% |
| 紅底菜單，斜拍 | 0.0% | 0.0% | 71.0% |
| 罕用字、地名、台語、注音 | **3.3%** | 8.8% | 8.8% |
| 六頁出貨明細，84 列 | 0.3% | 0.3% | 57.7% |

清晰收據是大模型較好，罕用字是小模型較好，其他六份一樣。六頁明細的 84 列，兩個模型都全部讀到，數字全對，錯的是品名和地名裡的字。

Windows 內建的文字辨識會把表格一欄一欄讀，順序和標準答案不同，字錯率因此偏高，不代表七成的字都認錯。直排那張看得最清楚：

![左邊是直排楷體原圖，中間 GLM-OCR 由右到左讀出完整文章，右邊 Windows 內建辨識把最後一句放到最前面](/images/blog/glm-ocr-local-document-text/vertical.png)

圖說：Windows 內建辨識的字大多對，但句子順序被打散，要自己重排。

**所以你該怎麼做：** 清楚的文件轉完，核對金額、日期和人名。拍歪或有罕用字的，要逐字看過。

## 大一倍多的模型沒有比較準，不用裝

| | GLM-OCR | Unlimited-OCR-2 |
|---|---:|---:|
| 下載大小 | 2.7 GB | 6.7 GB |
| 一頁時間（RTX 4070） | 4–8 秒 | 16–33 秒 |
| 六頁明細 | 70–73 秒 | 248–440 秒（跑了三次） |
| 整張顯示卡記憶體峰值 | 約 4.4 GB | 8.3–9.2 GB |
| 要不要執行下載來的程式碼 | 不用 | 要 |

在我們這批文件上，多出來的下載量和等待時間沒有換到更低的錯誤率。六頁那項我們跑了三次，分別是 248、419、440 秒，差這麼多的原因沒有查出來；後兩次很接近，其中一次有監測，顯示卡大半時間在低速等 CPU。官方也寫這種跑法只適合快速測試，正式使用建議走 SGLang，那條路我們沒有測。

Unlimited-OCR-2 還有一個安全問題：它附的 `modeling_unlimitedocr.py` 第 120 行，會把模型讀出來的文字交給 Python 的 `eval()` 執行。也就是說，一份刻意設計的文件有機會讓你的電腦執行別人寫的程式。我們是先改掉那一行才跑的，所以這篇不教安裝它。2026-12-31 查看時，官方檔案還是這樣寫。

**所以你該怎麼做：** 裝 GLM-OCR 就好。別人給的文件，不要丟給沒改過的 Unlimited-OCR-2。

## 在 Windows 安裝 GLM-OCR：照貼指令

顯示卡版連模型要下載約 4.5 GB，CPU 版約 2.9 GB。先裝 `uv`，它會幫忙準備 Python。裝完關掉 PowerShell 再重開：

```powershell
winget install astral-sh.uv
```

建立一個資料夾，之後的指令都在裡面執行：

```powershell
mkdir glm-ocr
cd glm-ocr
uv venv --python 3.11
```

接著裝 PyTorch，**兩行選一行**。有 NVIDIA 顯示卡，下載約 1.8 GB：

```powershell
uv pip install torch==2.13.0 torchvision==0.28.0 --index-url https://download.pytorch.org/whl/cu130
```

沒有 NVIDIA 顯示卡，下載約 116 MB：

```powershell
uv pip install torch==2.13.0 torchvision==0.28.0 --index-url https://download.pytorch.org/whl/cpu
```

再裝其他套件、下載模型，並抓我們寫的小程式：

```powershell
uv pip install transformers==5.24.1 pypdfium2==5.16.1
uvx --from huggingface_hub hf download zai-org/GLM-OCR --local-dir GLM-OCR
Invoke-WebRequest https://yanchen.app/images/blog/glm-ocr-local-document-text/ocr.py -OutFile ocr.py
```

`ocr.py` 只做三件事：打開圖片或 PDF、交給模型讀、存成檔案。它指定只讀本機的模型檔，模型不會在執行時連網下載。

## 一張圖或整個資料夾，都是一行指令

把檔案複製到 `glm-ocr` 資料夾，假設檔名是 `receipt.jpg`：

```powershell
.\.venv\Scripts\python.exe ocr.py receipt.jpg --review
```

整個資料夾一起處理，把檔名換成資料夾名稱：

```powershell
.\.venv\Scripts\python.exe ocr.py scans --review
```

執行時長這樣：

```text
略過 note.docx：不支援的格式
載入模型（cuda）…
失敗 broken.jpg：cannot identify image file 'scans\\broken.jpg'
list.pdf-p001  25.0 秒，203 字
list.pdf-p002  22.9 秒，209 字
receipt.jpg  12.6 秒，113 字
直排 文章.jpg  7.5 秒，84 字
完成 3 個檔案，失敗 1 個，結果在 ocr-output
```

這次執行時，電腦同時在跑很吃 CPU 的工作，秒數約是前面表格的兩倍。處理大量檔案時，先關掉其他忙碌的程式。

- 文字檔在 `ocr-output` 資料夾，一頁一個 `.txt`，原檔不會被改。
- `--review` 會多做一頁 `ocr-output\review.html`，用瀏覽器打開，左邊原圖、右邊文字，核對時不用切換視窗。
- 支援 JPG、PNG、WebP、BMP、TIFF 和 PDF。iPhone 的 HEIC 要先轉成 JPG。
- 檔名有空格時，前後加雙引號，例如 `"我的 收據.jpg"`。
- 手機照片的方向會自動轉正；某個檔案壞掉不會中斷，最後會列出失敗幾個。
- 程式會自己選擇顯示卡或 CPU。想強制用 CPU，最後加上 `--device cpu`。

## 表格改用表格模式，就能用 Excel 打開

加上 `--table`，會同時得到 `.html` 和 `.csv`，CSV 可以直接用 Excel 打開：

```powershell
.\.venv\Scripts\python.exe ocr.py notice.png --table
```

這個模式差在合併的格子：

![上方是有合併儲存格的停車表，左下的文字模式讓 1/13 那列少了樓層和地點，右下的表格模式補回 B1 和福德宮旁空地](/images/blog/glm-ocr-local-document-text/table.png)

圖說：文字模式每個字都對，但 1/13 那列看不出是 B1；表格模式保留了合併關係，程式存 CSV 時把內容補回每一列。

表格模式我們用 5 張圖試過，三個地方要注意：

- **表格外的字可能不見**。社區公告的標題、施工時間和拖吊費用都沒有輸出。整份都要，就兩種模式各跑一次。
- **會認錯不同的字**。斜拍菜單的「擔仔麵」，文字模式讀對，表格模式讀成「傏仔麵」。
- **合計會擠在同一格**。收據最下面的「收現 500 元 找零 40 元」是一整格，不會拆成兩個數字。

## 沒有顯示卡，一張收據約等 72 秒

能跑，但要等。同一張斜拍收據：

| 執行方式 | 讀一張的時間 | 記憶體 |
|---|---:|---:|
| RTX 4070 | 約 7 秒 | 整張顯示卡峰值約 4.4 GB |
| 只用 CPU（i9-13900KF） | 72 秒 | 程式用掉的電腦記憶體峰值 4.9 GB |

CPU 只量了這一張、一次，字多的頁面會更久。偶爾轉幾張可以，整疊文件就不適合。

兩邊認錯的字也不完全一樣：CPU 那次把「甜不辣」讀成「鹽不辣」，「百頁豆腐」讀成「百香豆羹」，數字仍然全對。

顯示卡的數字量於 2026-12-31，當時沒有其他程式在用顯示卡。載入模型另外要約 9–13 秒，一次處理整個資料夾只載入一次。

**所以你該怎麼做：** 偶爾轉幾張，裝 CPU 版就好。有一整疊要轉，找一台有 NVIDIA 顯示卡的電腦跑。

## 看不清的字會錯得很像真的，金額要核對

最麻煩的不是漏字，是錯得很像真的。文字檔裡沒有任何記號告訴你哪個字是猜的。

- **小字又模糊**：斜拍收據的「百頁豆腐」變成「百香豆麥」。Unlimited-OCR-2 讀成「百萬豆果」，還把「甜不辣」讀成「蝦不辣」。
- **夾雜簡體或異體字**：「杏鮑菇」的「鮑」變成簡體，「黃」變成「黄」。用搜尋找「鮑」會找不到。
- **注音和台語用字**：注音讀錯，台語的「𨑨迌」也沒讀對。
- **手寫字**：沒有測，不要拿來處理手寫單據後直接用。

核對時先看金額、日期、人名、地址和電話。收據可以多做一步：把每一項小計加起來，看是不是等於合計。

## 字能直接選取，就不用裝

- **PDF 的文字本來就能選取**：直接複製，不需要辨識。
- **只有一小段、橫排、字很清楚**：用 Windows 剪取工具的文字擷取，或手機相簿的選取文字。
- **內容不介意上傳，只有一兩張**：直接貼給手邊的 AI 聊天工具，不用裝幾 GB 的東西。
- **已經在用 Ollama**：[Ollama 上也有 GLM-OCR](https://ollama.com/library/glm-ocr)，安裝比較短，我們沒有測它的速度和結果。
- **錄音要變文字**：那是另一種模型，看[用 whisper.cpp 在本機轉逐字稿](/blog/whisper-cpp-local-speech-to-text/)。

## 自己轉檔沒讀到限制，放進產品先問官方

以下是 2026-12-31 查到的官方內容，這不是法律意見：

| 對象 | 官方寫法 |
|---|---|
| [GLM-OCR 模型頁](https://huggingface.co/zai-org/GLM-OCR)（2026-09-11 更新） | "The GLM-OCR model is released under the MIT License." |
| [官方 GitHub 程式](https://github.com/zai-org/GLM-OCR) | "The Code of this repo is under Apache License 2.0." |
| 官方完整流程用到的 [PP-DocLayoutV3](https://huggingface.co/PaddlePaddle/PP-DocLayoutV3) | Apache License 2.0，官方提醒 "Users should comply with both licenses" |

這篇的做法只用到模型本身，沒有用官方程式，也沒有用 PP-DocLayoutV3。改裝官方的完整流程，就要連 Apache 2.0 一起遵守。

還不清楚的地方：模型頁標 MIT，但檔案清單裡沒有獨立的授權檔，GitHub 的 LICENSE 檔是給程式碼的 Apache 2.0。自己用來轉檔，我們沒讀到限制；要把模型包進產品販售，先向官方確認要附上哪一份授權文字。

## 也可以叫 Claude Code 代做，但 Claude 讀到的字會傳出去

可以。我們把上面的流程包成一個 skill，說「把 scans 資料夾的圖片轉成文字」，就會檢查環境、轉檔，再給你核對頁的位置。

1. 下載 [glm-ocr-local-skill.zip](/images/blog/glm-ocr-local-document-text/glm-ocr-local-skill.zip)。
2. 解壓縮，把 `glm-ocr-local` 資料夾放進專案的 `.claude\skills\`。
3. 在專案資料夾開 Claude Code，直接說要轉哪個檔案或資料夾。

第一次會先問你要不要下載。**辨識在你的電腦上算，但 Claude 讀到的文字會傳給 Claude**，所以 skill 規定它不打開原圖和結果，只看檔名、秒數和字數，核對由你自己做。這是寫在說明裡的規則，不是技術上的鎖。內容完全不能外流時，不要用 skill，改用前面的 PowerShell 指令。

動手寫之前，我們先找過現成的，都是看過說明，沒有安裝測試：

| 現成 skill | 授權 | 適合誰 |
|---|---|---|
| [官方 glmocr](https://github.com/zai-org/GLM-OCR/tree/main/skills/glmocr) | Apache 2.0 | 可以接受檔案上傳、有智譜 API 金鑰的人 |
| [local-image-ocr-aipc](https://github.com/LeoYeAI/agent-master-skills/tree/main/skills/local-image-ocr-aipc) | MIT | 用 Intel 內建顯示晶片的 Windows 電腦，模型約 1.5 GB；沒有 Python 時會自動安裝 Miniforge |
| [xberg](https://github.com/xberg-io/xberg) | MIT | 要處理多種文件格式，願意自己挑辨識引擎的人 |

我們另外寫一個，是因為需要整個資料夾和 PDF 一起處理、存成 CSV，並且預設不讓 Claude 讀內容。

## 測試條件

- 電腦：Windows 11、Intel i9-13900KF、64 GB 記憶體、RTX 4070 12 GB。
- 版本：GLM-OCR `2e85a62`、Unlimited-OCR-2 `cb16b92`（2026-11-16 更新）、PyTorch 2.13.0；GLM-OCR 用 transformers 5.24.1。
- 文件：全部自製的電腦排版，不是真實手機照片。只有 8 份，換成你的文件結果可能不同。
- 安裝：CPU 路線的指令在全新資料夾跑過，`ocr.py` 用本機的同一份檔案代替下載，模型檔沿用已經下載好的同一份；顯示卡的速度在另一個相同版本的環境量的。
- 沒測到的：手寫、真實手機照片、AMD 與 Intel 顯示卡、Mac。

先拿 5 張自己的收據或公告跑一次，打開 `review.html` 數一數要改幾個字。如果改字比重打還快，再把整個資料夾交給它。
