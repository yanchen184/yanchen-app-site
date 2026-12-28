> **懶人包**
> - Strata 是 MIT 授權的推論引擎，讓 125B 參數的 Qwen3.8-Flash-Next 在 12GB 顯卡的電腦上跑，並開出 OpenAI 與 Anthropic 相容的 API。
> - 做法是把常用的專家放顯卡、全部專家放 RAM、查表用的資料放 SSD。
> - 2026-12-28 我用 RTX 4070 12GB＋64GB RAM 實測 0.2.44 版：IQ2_XS 生成約 45 tok/s，讀 26,000 tokens 的長文約 15 秒。
> - 照預設值載入會失敗，卡在 Windows 的認可記憶體上限（RAM 加分頁檔）。加 `--set resident-budget-gib=24` 就能跑；只用 `--set mmap-experts=on` 也能跑，但速度只剩約 20 tok/s。
> - 接 Claude Code 可用：它在 34 秒內修好一支有兩個錯的小程式，全程用本機模型。
> - 安裝方式已經改了：現在用桌面版或 `strata launch`，`START-HERE.bat` 只給原始碼安裝用。

Strata 這個名字在 GitHub 上撞名很多（Linux 檔案管理器、OpenGamma 的金融函式庫、Klavis 的 MCP router 都叫 Strata）。這篇講的是 [Niko1221/Strata](https://github.com/Niko1221/Strata)，也就是最近在「本機跑大模型」圈子爆紅的那個。

## Strata 是什麼？

Strata 是一個從單一模型家族做起的推論引擎，加上一鍵安裝程式，後來才陸續支援清單上的其他模型。它不是 Ollama 或 LM Studio 那種「什麼模型都能載」的通用工具，引擎針對 Qwen3.8-Flash-Next 的架構重寫了核心，部分元件沿用 llama.cpp／ggml。

這個專案變動很快，兩次查到的狀態放在一起看：

| 項目 | 2026-10-15 | 2026-12-27 |
|---|---|---|
| Stars／Forks | 24,998／2,563 | 70,135／7,880 |
| 最新版 | v0.1.44.1 | v0.2.44 |
| Release 數 | 51 | 98 |
| Commit 數 | 2,174 | 13,111 |
| Open issues + PR | 916 | 2,449 |

數字來自 GitHub API 與 `git log`。Repo 是 `Niko1221/Strata`，MIT 授權，主要語言 C++，2026-09-24 建立。

兩個多月多了 47 個 release，連安裝方式都換了。你上個月看到的教學，這個月可能已經不準。

## Qwen3.8-Flash-Next 是什麼模型？

Strata 跑的是 Qwen 團隊 2026-08-24 在 Hugging Face 發布的 [Qwen3.8-Flash-Next](https://huggingface.co/Qwen/Qwen3.8-Flash-Next)。官方 model card 稱它是 Qwen4 架構的實驗性預覽。關鍵規格：

| 規格 | 數值 |
|---|---|
| 參數量 | 125B，每個 token 啟用 6B；另有 51B n-gram embedding 和 4B MTP |
| 層數 | 48 層 |
| MoE | 每層 512 個 expert，每個 token 選 10 個 routed + 1 個 shared |
| 原生 context | 262,144 tokens（官方說可擴到 1M） |
| 輸入 | 文字 + 圖片（附 vision encoder） |
| 授權 | `qwen-community-1.0`，不是 MIT |

125B + 51B + 4B 加起來正好是 Hugging Face 上顯示的 180B，兩邊數字對得上。48 層乘 512 個 expert 是 24,576，也就是 Strata README 說的「24,576 個小專家」。

**授權要分開看**：Strata 引擎是 MIT，模型權重走 Qwen 自己的 community license。要拿去商用，請先讀模型的 LICENSE。

## 12GB 顯卡怎麼塞得下 125B 模型？

重點在 MoE 的特性：模型雖然有 125B 參數，每個 token 只會動到其中約 6B。Strata 依照使用頻率，把 24,576 個 expert 分層放到電腦的不同位置。

```kroki:mermaid
flowchart LR
  T[token] --> R{每層挑 10 個}
  R -->|最常用的幾千個| G[顯卡 VRAM]
  R -->|其餘全部| M[RAM + CPU]
  T --> N[n-gram 查表]
  N --> S[SSD n-gram 表]
  G --> O[輸出]
  M --> O
  S --> O
```

README 和 [HOW_IT_WORKS.md](https://github.com/Niko1221/Strata/blob/main/docs/HOW_IT_WORKS.md) 的說法，整理起來是四層：

1. **顯卡**放最常被選中的幾千個 expert，熱門的走最快的路。
2. **RAM** 放全部 expert，顯卡沒有的由 **CPU** 同時算。這也是為什麼 RAM 決定你能選哪個量化大小。
3. **SSD** 放那 51B 參數的 n-gram embedding（官方 model card 說這種 embedding 本來就比 MoE 更適合 offload），檔案約 28.8GB，一次只讀幾行。
4. **猜了再驗**：一個小的 MTP draft 層先猜後面幾個 token，大模型一次驗完，文件寫速度快 1.6-1.8 倍。0.2.44 預設改用另一個草稿模型 DFlash2，我這台測到的也是它。

長 prompt 一次讀進最多 8,192 tokens，官方標的讀取速度是每秒一千 token 以上。

## 跑 Strata 需要什麼硬體？

0.2.44 的文件把硬體需求拆到各個模型。以 Qwen3.8-Flash-Next 來說，RAM 要裝得下全部專家，再加約 10GB 給系統和其他程式：

| 量化 | 專家大小 | 48GB RAM | 64GB RAM |
|---|---:|---|---|
| Q2_0 | 34 GB | 可以 | 可以 |
| IQ2_XS | 35.5 GB | 可以 | 可以 |
| IQ3_XXS | 43 GB | 放不下 | 可以 |
| IQ3_S | 50 GB | 放不下 | 可以，其他程式要少開 |
| Coder | 23 GB | 可以 | 可以 |

其他條件：

- **顯卡**：NVIDIA RTX 系列，或支援清單上的 AMD Radeon。CUDA 13 的引擎要驅動 580 以上。
- **硬碟**：放在 SSD。我選 IQ2_XS，安裝計畫寫的下載量是 70.1GB。
- **系統**：Windows 10／11、Linux，或 macOS 15 以上的 Apple Silicon。
- **Windows 還要看分頁檔**：RAM 夠不代表載得進去，下面的實測就是卡在這裡。

**32GB RAM** 主要能選 Coder。它砍掉一半專家，文件寫明在程式碼以外、以及英文以外的語言（包含中文）比較弱。主要用中文聊天的話，要先想清楚。

## Strata 速度有多快？

先看作者自己的數字。[DETAILS.md](https://github.com/Niko1221/Strata/blob/main/docs/DETAILS.md) 用 RTX 5070 12GB、Ryzen 5 7600、64GB RAM 測，生成 256 tokens（引擎 0.1.26）：

| 量化 | 生成，4K prompt | 生成，32K prompt | 讀 32K prompt |
|---|---:|---:|---:|
| Q2_0 | 93.0 tok/s | 81.8 tok/s | 2,171 tok/s |
| IQ2_XS | 78.6 tok/s | 76.3 tok/s | 2,092 tok/s |
| IQ3_S | 53.3 tok/s | 48.3 tok/s | 1,624 tok/s |
| Coder | 55.1 tok/s | 54.9 tok/s | 2,177 tok/s |

Mac 的部分，M5 Max 128GB 可以把模型整個放進記憶體，32GB 的 M4 Mac mini 則要從 SSD 串流專家，速度差很多，數字看 Mac 文件。

我的 RTX 4070 沒有到作者的 79 tok/s，實測約 45，過程在下一段。

## RTX 4070 實測：預設值載不進去，改一個參數跑到 45 tok/s

| 項目 | 規格 |
|---|---|
| 顯卡 | RTX 4070 12GB，驅動 610.88，PCIe 4.0 x16 |
| CPU／RAM | i9-13900KF／64GB DDR5-4800 |
| 系統 | Windows 11，分頁檔 16GB |
| Strata | 0.2.44（引擎 0.1.94），IQ2_XS，32K context |

### 預設值：載入到一半就停

模型檔下載並驗證完後，引擎啟動了 16 次，全部在載入途中結束。每次紀錄檔都有這一行，剩餘量在 0.0 到 0.6GB 之間：

```text
strata serve: Windows commit: 0.3 GiB left of a 79.8 GiB limit (RAM + page file)
```

Windows 對所有程式要到的記憶體有一個總上限，等於 RAM 加分頁檔，我這台是 79.8GB。瀏覽器、編輯器這些平常開著的程式已經要走約 35GB，Strata 再把 33GB 專家鎖進 RAM，連顯卡上的配置也算在同一個額度裡，就碰頂了。這時工作管理員可能還顯示有空的 RAM，顯存也還有 4GB 沒用到。

官方文件的建議是把分頁檔設成固定大小（例如 65536MB）再重開機。我沒有改系統設定，改用啟動參數處理。

### 三種設定的結果

每種設定用同一組題目跑三輪，temperature 0，最多輸出 512 tokens，每次請求開頭放亂數避開快取。表中是三輪的中位數：

| 題目 | prompt 長度 | `mmap-experts=on` | `resident-budget-gib=24` |
|---|---:|---:|---:|
| 中文說明 | 約 120 | 21.1 tok/s | **45.5 tok/s** |
| 英文說明 | 約 115 | 19.7 tok/s | **47.0 tok/s** |
| 寫 Python | 約 105 | 22.2 tok/s | **46.0 tok/s** |
| 摘要文件 | 約 3,800 | 16.5 tok/s | **45.0 tok/s** |
| 摘要長文件 | 約 26,600 | 18.7 tok/s | **44.2 tok/s** |
| 長文件等第一個字 | 約 26,600 | 13.5 秒 | 15.7 秒 |

- **`mmap-experts=on`**：專家直接從模型檔對映，幾乎不占上限，載入後還剩 30.4GB。代價是生成速度不到一半。
- **`resident-budget-gib=24`**：把最常用的 24GB 專家鎖在 RAM，其餘從檔案讀。載入後剩 7.2GB，速度最好，這台我會用這個。
- 長文件那題有一輪等了 34.7 秒，另外兩輪是 15.5 和 15.7 秒。引擎啟動時也警告過，這個設定讀長 prompt 可能變慢。

```powershell
strata launch --family qwen --model iq2_xs --context 32k --set resident-budget-gib=24
```

24 是配合我這台剩餘的額度選的。你的數字看引擎紀錄檔裡的 `Windows commit` 那行，剩太少就調低。

![Strata 內建的 Monitor 頁，RTX 4070 生成平均 45.5 tok/s，VRAM 用 11.1GB，系統 RAM 用 63.5GB](/images/blog/strata-qwen3-8-flash-next-local-gpu/rtx4070-monitor.png)

系統 RAM 顯示用了 63.5／64GB，其中一部分是 Windows 拿來快取模型檔。跑的時候這台電腦不適合再開大型程式。

原始數據：[rtx4070-speed.json](/images/blog/strata-qwen3-8-flash-next-local-gpu/rtx4070-speed.json)，量測腳本：[measure.py](/images/blog/strata-qwen3-8-flash-next-local-gpu/measure.py)。

### 回答和讀圖

![Strata 網頁聊天介面用繁體中文回答 MoE 的問題，顯示 238 tokens、44.5 tok/s](/images/blog/strata-qwen3-8-flash-next-local-gpu/rtx4070-chat.png)

- 中文回答通順，會先想幾秒才開始寫。思考也算在輸出長度裡，用 API 時 `max_tokens` 不要設太小：我設 512 時，中文那題整段都花在思考，沒有寫出正式回答。
- 讀圖可用。我把下面那張 M2 MacBook 的終端機截圖丟給它，15.6 秒後它正確讀出 Apple M2、8GB、macOS 26.6.2、剩餘 128GB 和 exit code 0。

## 怎麼安裝 Strata？

0.2.44 有兩種裝法，都不用自己編譯：

1. **桌面版**：到 [Strata GitHub repo](https://github.com/Niko1221/Strata) 的 Releases 下載安裝檔，第一次開啟時會下載適合你顯卡的引擎。
2. **終端機版**：一行指令安裝，再用 `strata launch` 選模型。我測的是這種。

```powershell
# Windows PowerShell
irm -TimeoutSec 120 https://github.com/Niko1221/Strata/releases/latest/download/install.ps1 | iex
```

```bash
# Linux / Mac
curl -fsSL --connect-timeout 15 --max-time 120 https://github.com/Niko1221/Strata/releases/latest/download/install.sh -o install.sh && sh install.sh
```

Windows 的安裝程式會把 Strata 加進使用者的 PATH；不想改的話，先設 `$env:STRATA_NO_PATH='1'`。

裝好後先看計畫，這一步不會下載任何東西：

```powershell
strata launch --plan --family qwen --model iq2_xs --context 32k
```

它會列出下載量、放在哪個資料夾、硬碟剩多少。確認後拿掉 `--plan` 再跑一次，就會下載並啟動，網頁介面在 `http://127.0.0.1:8080`。關掉用 `strata launch --stop`。

我這次遇到的狀況：

- **下載會斷，但能續傳**。中途因為電腦記憶體不足和網路斷線停過，重跑同一行指令就從斷點接著下載。
- **磁碟空間的錯誤訊息不一定準**。它叫我清硬碟，實際上硬碟還有 386GB，紀錄檔裡寫的是 `MemoryError`。先看它印出的紀錄檔路徑。
- **載入約一分鐘**，這段時間不要關視窗。

**看到舊教學要注意**：`START-HERE.bat`、`./setup.sh` 現在只給從原始碼安裝的人用，裝桌面版或終端機版不會有這兩個檔。

要讓 Claude Code、Cursor 或 Codex 幫你裝，請它照 repo 裡的 `docs/AI_SETUP.md` 做。

## 怎麼把 Strata 接到 Claude Code 和 Codex？

Strata 啟動後在本機同時開三種 API：

| 介面 | 位址 | 給誰用 |
|---|---|---|
| OpenAI Chat Completions | `http://127.0.0.1:8080/v1` | 一般 OpenAI 相容工具，API key 和模型名隨便填 |
| Anthropic Messages | `http://127.0.0.1:8080/v1/messages` | Claude Code、Anthropic SDK |
| OpenAI Responses | `http://127.0.0.1:8080/v1/responses` | Codex CLI |

接 Claude Code 不用自己查設定，啟動模型後跑這行，它會印出整組環境變數：

```powershell
strata connect claude-code
strata connect claude-code --check   # 實際送一次提問和一次工具呼叫
```

重點是這幾個：

```bash
export ANTHROPIC_BASE_URL=http://127.0.0.1:8080
export ANTHROPIC_AUTH_TOKEN=strata-local     # 有設 api_key 就填那個
export ANTHROPIC_MODEL=strata
export CLAUDE_CODE_MAX_CONTEXT_TOKENS=32768  # 跟啟動時的 context 一樣
export CLAUDE_CODE_MAX_OUTPUT_TOKENS=4096
export CLAUDE_CODE_SIMPLE=1                  # 只留 3 個工具
claude
```

後三個在 32K context 下很重要。Strata 印出的說明寫，Claude Code 完整的系統提示和 20 個工具就要 15.6K tokens，精簡模式只要 1.25K。其他模型變數（Sonnet、Opus、Haiku 的預設名稱）也要一起設成 `strata`，完整清單照它印的貼。

**實測**：Claude Code 2.1.357 接上面那台 RTX 4070。我準備一支有兩個錯的 `cart.py`（單價和數量用加的、折扣百分比沒除以 100）和兩個測試，請它修到測試通過。它花 34 秒、7 個回合改好，我自己再跑一次 pytest，結果是 `2 passed`。它的中文說明大致正確，但舉例時有一個算式寫錯，本機模型的解釋還是要自己看過。

有個細節我讀到覺得很實用：Claude Code 每次請求都會在 system prompt 裡蓋一個會變動的 billing header，正常情況下這會讓 prompt cache 每次都失效。Strata server 把這兩個戳記固定掉，讓 system prompt 和工具清單每輪都被視為同一段 prompt，可以重用快取，不用每次從頭讀。對 agent 這種 system prompt 很長的用法，這差很多。

Claude Code 接本機模型的整體接法（Ollama、claude-code-router、網路搜尋怎麼補）我在 [Claude Code 接本地模型還能上網嗎？](/blog/claude-code-local-model-with-web-search/) 整理過，Strata 自帶 Anthropic 相容端點，可以直接當那篇裡的本機後端。

## 我在 8GB M2 MacBook 上實際跑了什麼？

這是 2026-10-15 用 0.1.44.1 版做的檢查，機器是 Apple M2、8GB 統一記憶體的 MacBook。當時官方 Mac 文件寫的實測機器只有 128GB 的 M5 Max 和 32GB 的 M4 Mac mini，所以我沒打算硬跑模型，只做三件事：clone repo、讀 Mac 安裝程式的原始碼、跑官方的 `--check`。

![在 Apple M2 8GB MacBook 上執行 Strata 的 ./setup.sh --check，兩項都顯示 ok 且 exit code 為 0](/images/blog/strata-qwen3-8-flash-next-local-gpu/strata-mac-check.png)

結果是兩項 `[ok]`，exit code 0。我回頭讀 `metal/setup_mac.py`，擋住安裝的條件只有三個：

```python
def mac_problems(info: dict) -> list[str]:
    """What stops the setup on this Mac (each with what to do)."""
    p = []
    if not info["arm64"]:
        p.append(...)  # Intel Mac
    if macos_tuple(info["macos"]) < MIN_MACOS:
        p.append(...)  # macOS 15 以下
    if not info["clt"]:
        p.append(...)  # 沒有 Command Line Tools
    return p
```

記憶體不在擋的條件裡。這是刻意的設計，Mac 文件寫的原則是「Setup recommends, and never forces」：記憶體不夠時，引擎會自動改成從 SSD 串流 expert。依 `recommend_model()` 的邏輯，8GB 的 Mac 會被推薦 Q2_0 串流模式，同時附上一句「smaller Macs are untested」。

所以 **`--check` 綠燈的意思是「這台 Mac 能編譯、能啟動引擎」，不是「這台跑得順」**。32GB 的 M4 串流模式，作者實測依可用記憶體落在約 7-14 tok/s，8GB 的機器扣掉 macOS 自己要的 7GB 後，幾乎沒有空間放 expert 快取。加上下載就要 66-84GB，我判斷不值得在這台機器上試。要在 Mac 上用 Strata，看 32GB 以上的機器再開始。

## Strata 有什麼限制？

- **12GB 顯卡一次只處理一個請求**。其他請求排隊，要並行得加 `--parallel 2`，每個回答會變慢。
- **長 prompt 要等一下**。我的 RTX 4070 讀 26,600 tokens 約 15 秒，之後的追問只讀新增的部分。
- **很吃記憶體**。64GB 的電腦跑 IQ2_XS，還要顧到 Windows 的認可記憶體上限。
- **Mac 支援非常新**。2026-10-07 作者還在 issue #836 回覆「沒有 Metal backend，不支援 Apple Silicon」；`metal/` 目錄的第一筆 commit 是 2026-10-12。0.1.44 發布當天就出了 0.1.44.1，修正「M4／M5 以外的 Mac」等問題。
- **只支援清單上的模型**。0.1.44 只有 Qwen3.8-Flash-Next 和 Qwen3.6-35B-A3B，0.2.44 多了 DeepSeek-V4.1-Flash、Qwen4-35B-A3B、Hy4-Flash 等。它仍然不是通用推論引擎，換別家模型請用 llama.cpp、Ollama 這類工具。
- **版本變動快**。兩個多月 98 個 release，安裝前以 GitHub 上最新的 README 為準，不要照抄舊教學（包含這篇）的參數。

## 什麼情況值得裝 Strata？

| 你的狀況 | 建議 |
|---|---|
| 有 12GB 以上 NVIDIA／AMD 顯卡 + 64GB RAM，想要不上雲的強模型 | 值得裝。Windows 先看分頁檔大小，載不進去就用 `resident-budget-gib` |
| 32GB RAM、主要寫中文 | 只能選 Coder，中文較弱，先評估 |
| 想給 Claude Code／Codex 一個本機後端 | 可以，三種 API 都有 |
| 需要多人同時用、高併發 | 預設單請求，不適合當服務 |
| Mac 32GB 以下 | 能裝但是串流模式，速度有限；16GB 以下官方沒測過 |
| 想跑各種不同模型 | 選通用工具，Strata 是專用引擎 |

想先確認自己的電腦夠不夠，跑 `strata launch --plan`，它只列計畫、不下載。不過計畫沒有提醒我分頁檔的問題，記憶體要自己對照上面的實測。

模型有了，接下來要有人替它動手。下一步看 [Hermes Agent 從零安裝與三題實測](/blog/hermes-agent-intro/)。

## 延伸資源

- [Strata GitHub repo](https://github.com/Niko1221/Strata)
- [Strata Mac 文件（docs/MAC.md）](https://github.com/Niko1221/Strata/blob/main/docs/MAC.md)
- [Qwen3.8-Flash-Next model card](https://huggingface.co/Qwen/Qwen3.8-Flash-Next)
- [Claude Code 接本地模型還能上網嗎？完整接線圖](/blog/claude-code-local-model-with-web-search/)
