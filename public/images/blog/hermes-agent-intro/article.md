> **懶人包**
> - 我們在 Windows 11 上從零安裝 Hermes Agent 0.19.0，到能下指令花了 108 秒。第一次安裝失敗，原因是下載逾時，把等待時間調長就過了。
> - 接上一個 2B 的免費小模型，用純 CPU 跑三個日常任務：修程式 bug、加總業績、整理待辦。三題都沒有交出可以直接用的成果。
> - 最危險的是修 bug 那題：它回報「已成功修正」，我們打開檔案重算，會員還是沒有打折。
> - 會不會做事，主要看後面接的模型。安裝成功只代表工具能動，成果要自己打開檔案看。
> - 新手先做三件事：開一個測試資料夾、只給檔案工具、一次只交一件看得出對錯的事。

AI 助理的介紹文章很多，我們想知道的是：照著裝起來，交給它幾件小事，結果能不能用？

所以我們實際跑了一次，把安裝時間、每一步動作和失敗的檔案都留下來。以下測試在 2026-12-24 進行。

## Hermes Agent 是什麼？

它是 Nous Research 做的開源 AI 助理，採 MIT 授權。你用一句話交代工作，它會自己決定要讀哪個檔案、執行什麼動作，再把結果告訴你。

它本身不是模型。可以把它想成一雙手，腦袋要另外接：雲端模型、OpenRouter，或是自己電腦上的 Ollama 都可以。

| | 一般聊天視窗 | Hermes Agent |
|---|---|---|
| 你問「幫我整理會議待辦」 | 你貼上內容，它回一段文字 | 它自己讀檔案，把結果寫成新檔案 |
| 誰動手 | 你複製、貼上、存檔 | 它呼叫工具去做 |
| 出錯的後果 | 回答不對 | 檔案可能真的被改錯 |

第三列是重點。能動手的工具，做錯時也是真的動到你的檔案。

現在除了終端機，官方也提供 macOS、Windows、Linux 的桌面程式，以及 iPhone 和 Android 的 App。Windows 可以直接安裝，不一定要用 WSL2。

## 安裝要多久？

![Hermes Agent 0.19.0 安裝時間軸，解析 29 秒、下載 49 秒、安裝 5 秒、第一次啟動 15 秒、寫設定 10 秒，共 108 秒](/images/blog/hermes-agent-intro/lab/install-timeline.png)

我們用 Python 套件管理工具 uv，裝在獨立的環境裡，不影響電腦上其他程式。以下是 PowerShell 指令：

```powershell
uv venv hermes-env --python 3.12
$env:UV_HTTP_TIMEOUT = "300"
uv pip install --python hermes-env hermes-agent
hermes-env\Scripts\hermes.exe --version
```

第二行是失敗後才加上的。第一次安裝時，其中一個套件 `watchfiles` 下載太久，超過 uv 預設的 30 秒就整個中斷。改成 300 秒後，63 個套件都裝好了。這個秒數會受網路和電腦負載影響，我們測的時候電腦正忙著跑其他工作。

**版本要注意。** 這樣裝到的是 0.19.0，2026 年 7 月 20 日發布，也是我們查詢時 Python 套件站（PyPI）上最新的一版。它執行時會顯示 `Up to date`，但官方在 12 月 23 日已經發布 1.1.0，要用[官方安裝方式](https://hermesagent.com/docs/getting-started/installation)才拿得到。

我們沒有完成 1.1.0 的安裝，所以下面的結果只適用 0.19.0。如果你是第一次裝，建議直接走官方安裝方式，拿新版。

## 怎麼接上免費的本機模型？

Ollama 是在自己電腦上跑模型的工具，不用付 API 費用。先下載模型：

```powershell
ollama pull qwen3-vl:2b-instruct
```

再告訴 Hermes 去哪裡找它：

```powershell
hermes-env\Scripts\hermes.exe config set model.provider custom
hermes-env\Scripts\hermes.exe config set model.base_url http://127.0.0.1:11434/v1
hermes-env\Scripts\hermes.exe config set model.context_length 65536
```

`11434` 是 Ollama 的預設埠號。我們為了不影響電腦上原有的 Ollama，另外開了一個只用 CPU 的，埠號是 `11555`。下載的測試紀錄裡看到的會是 `11555`。

最後一行不能省。[官方文件](https://hermesagent.com/docs/getting-started/quickstart)要求模型至少能處理 64,000 個 token 的上下文，也就是一次能記住的文字量。Ollama 那邊也要一起調高，做法是啟動前設定環境變數 `OLLAMA_CONTEXT_LENGTH=65536`。

代價是記憶體。上下文開到這麼大，光是記住內容，2B 模型就多用了約 3.7 GB。這還是開了 Ollama 壓縮設定（`OLLAMA_FLASH_ATTENTION=1`、`OLLAMA_KV_CACHE_TYPE=q8_0`）之後的數字。

## 交給它三件小事，結果如何？

三題都故意選看得出對錯的。我們只開放檔案工具，每題最多等 600 秒。

![三個任務的執行順序，修 bug 改錯地方、加總業績沒有寫檔、整理待辦重複搜尋直到逾時](/images/blog/hermes-agent-intro/lab/three-tasks.png)

| 任務 | 時間 | 它怎麼說 | 我們打開檔案看到的 |
|---|---|---|---|
| 修好會員 9 折的 bug | 112 秒 | 已成功修正 | 還是沒有打折 |
| 加總三天業績，寫成報告 | 92 秒 | 列出報告內容 | 總和 37,550 元正確，但報告檔案不存在 |
| 會議紀錄整理成待辦表格 | 600 秒，中止 | 沒有回覆 | 沒有檔案 |

### 它說修好了，為什麼其實沒有？

原本的程式有算折扣，卻沒有把結果存回去：

```python
if member:
    s * RATE
```

正確的修法是改成 `s = s * RATE`。模型的做法是把 `RATE` 換成 `0.9`：

```python
if member:
    s * 0.9
```

這兩段的效果一樣，都是算完就丟掉。我們拿 200 元的會員訂單測試，修改前後都是 200 元，正確答案是 180 元。

工具回報「修改成功」，說的是檔案有寫進去，沒有說內容是對的。模型把這兩件事當成同一件，就跟你說修好了。

### 算對了，為什麼沒有報告？

它讀完三個檔案，也加對了總和，然後把報告全文貼在回覆裡，從頭到尾沒有呼叫寫檔工具。只看回覆，會以為工作已經完成。

### 為什麼整理待辦會卡住？

它想確認 `todo.md` 在不在，而這個檔案本來就還沒建立。結果同樣的搜尋做了 51 次。Hermes 有偵測到，後來直接擋下搜尋，並回覆「你已經連續搜尋一樣的東西，請停止」，模型還是繼續，直到時間用完。

同一題更早的時候單獨跑過一次，86 秒就寫出檔案，兩項待辦都正確，卻多了一列「午餐吃咖哩」。那是會議紀錄裡註明「閒聊」的一句話。

也就是說，小模型同一題跑兩次，可能是兩種結果。每題只跑一到兩次，這些數字看得出會發生什麼問題，不能當成成功率。

## 換大一點的模型會比較好嗎？

我們沒有答案。原本準備用 8B 模型跑一樣的三題，但測試時電腦剩下的記憶體不夠，模型載入就失敗了，三題都**沒測**。我們也沒有測雲端模型。

所以這次的結論只到這裡：Hermes 能順利裝好、接上本機模型、呼叫工具，而我們用的這個 2B 模型不足以完成這三件事。

想自己試更大的模型，可以用同一組題目比較。[測試程式](/images/blog/hermes-agent-intro/lab/run_tasks.py)、[會議紀錄範例](/images/blog/hermes-agent-intro/lab/meeting-notes.md)、[每題結果](/images/blog/hermes-agent-intro/lab/results.json)和[完整動作紀錄](/images/blog/hermes-agent-intro/lab/traces.json)都可以下載。

## 新手第一次怎麼用比較安全？

### 1. 開一個測試資料夾

把要處理的檔案複製一份進去，在那裡執行。不要一開始就指向桌面或公司資料夾。

### 2. 只給需要的工具

我們測試時用的指令長這樣：

```powershell
..\hermes-env\Scripts\hermes.exe -m qwen3-vl:2b-instruct -t file -z "讀 inbox/meeting-notes.txt，把待辦事項整理成 Markdown 表格，存成 todo.md。"
```

`-t file` 代表只開放讀檔、寫檔、改檔和搜尋，不能執行其他系統指令。

`-z` 是「交代一句就跑到完」。**在 0.19.0，用 `-z` 時會自動同意所有需要確認的動作**，這寫在它的程式說明裡。

直接執行 `hermes` 進入對話模式，會多一層確認，但不是每一步都問。依[官方安全說明](https://hermesagent.com/docs/user-guide/security)，預設只在系統指令被判斷有風險時停下來，改檔案的工具預設直接放行。所以測試資料夾還是要開。

### 3. 請它做完，自己驗一次

- 說有寫檔的，打開那個檔案。
- 說修好的，用一筆知道答案的資料重算。
- 整理出來的清單，跟原文逐項比對。

如果工作需要執行系統指令，再考慮把它關進隔離環境。官方內建六種執行位置：直接在本機、Docker、SSH、Modal、Daytona 和 Vercel Sandbox；Singularity 改成外掛。選法寫在[沙盒篇](https://yanchen.app/blog/hermes-agent-sandbox/)。

## 它跟 Claude Code 差在哪？

| | Hermes Agent | Claude Code |
|---|---|---|
| 主要用途 | 個人助理，也能寫程式 | 以寫程式為主 |
| 預設模型 | 自己選供應商 | Anthropic 的 Claude |
| 能不能接其他模型 | 可以，這是主打功能 | 可以，要自己設定相容的服務 |
| 從通訊軟體下指令 | 內建 Telegram、Discord、Slack 等 | 不是主要用法 |

Claude Code 並不是只能用 Claude。我們分析 [OpenRouter 的用量](https://yanchen.app/blog/hermes-agent-academic/)時，看到將近一半的 Claude Code 用量來自 DeepSeek。

想自由換模型，或想從手機傳訊息交代工作，可以試 Hermes。主要拿來改程式、又不想花時間挑模型，用 Claude Code 比較省事。

## 你適合現在裝嗎？

**適合：** 願意開終端機、想了解 AI 助理怎麼運作，而且有測試資料夾可以練習。

**先等等：** 想要裝完就交辦正式工作，或打算只靠很小的本機模型。我們這次三題都沒過。

裝好後的第一個練習，就用上面的會議紀錄：只有兩項待辦、一句閒聊，十秒就能判斷它做對沒有。過了這題，再給它下一件事。

想在公司導入這類助理，需要先挑出適合的工作、訂好驗收方式，可以看[我們的合作方式](https://yanchen.app/services/)。

## 研究起點與來源

- [NousResearch/hermes-agent](https://github.com/NousResearch/hermes-agent) 的 README 與 [1.1.0 發布說明](https://github.com/NousResearch/hermes-agent/releases/tag/v1.1.0)（2026-12-24 查閱）。
- [PyPI 上的 hermes-agent](https://pypi.org/project/hermes-agent/)，確認最新版為 0.19.0。
- 官方文件：[安裝](https://hermesagent.com/docs/getting-started/installation)、[快速開始](https://hermesagent.com/docs/getting-started/quickstart)、[安全性](https://hermesagent.com/docs/user-guide/security)。
- `-z` 自動同意的行為，出自 0.19.0 安裝檔中的 `hermes_cli/oneshot.py`。
- 安裝過程的[逐行時間紀錄](/images/blog/hermes-agent-intro/lab/install.json)。
