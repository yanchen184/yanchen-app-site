> **懶人包**
> - 我們想知道 Karpathy 版 CLAUDE.md 的四條規則，到底是哪一條在發揮作用，所以做了逐條拿掉的對照實驗：不放、四條全放、各拿掉一條，共 6 組。
> - 驗證方式：同一個小型 Python 專案、5 個任務（1 個模糊需求＋4 個小修改），Claude Opus 5.5 每組每題跑 3 次，共 90 次，用 git diff、隱藏測試和盲評逐次計分。
> - 第 1 條「先想再寫」最有效：有它的 12 次中 11 次先問清楚再動手；沒有任何 CLAUDE.md 時 3 次都直接寫了約 50 行匯出功能。
> - 第 4 條「目標驅動」管的是測試：拿掉它，補測試從 12/12 掉到 3/12，比完全不放檔案的 11/12 還低。
> - 第 2、3 條在這組任務量不出差別：每次改動平均 9.4–11.3 行，60 次小修改全部通過隱藏測試，沒有任何一組動到任務以外的函式。

這份四條規則的 CLAUDE.md 在 GitHub 上有 242,827 顆星（2026-12-24 查詢），常被整份放進專案根目錄。我們沒有再寫一篇逐條翻譯，而是把四條規則拆開，各拿掉一條，讓 Claude Opus 5.5 在同一個專案跑 90 次，量它的行為怎麼變。結果只有兩條量得到效果：第 1 條讓模糊需求先問清楚的比例從 6 次中 1 次升到 12 次中 11 次；第 4 條的實際作用是保住測試，拿掉它補測試從 12/12 掉到 3/12。

<img src="/images/blog/karpathy-claude-skills/ablation-chart.png" alt="Karpathy CLAUDE.md 四條規則逐條拿掉的對照結果：拿掉第 1 條後先問比例從 3/3 降到 1/3，拿掉第 4 條後補測試從 12/12 降到 3/12" style="border-radius: 8px; margin: 1rem 0; width: 100%;" />

## 📌 目錄

1. [這份 CLAUDE.md 寫了什麼](#這份-claudemd-寫了什麼)
2. [實驗怎麼設計](#實驗怎麼設計)
3. [結果一：第 1 條決定它會不會先問](#結果一第-1-條決定它會不會先問)
4. [結果二：第 4 條決定它會不會補測試](#結果二第-4-條決定它會不會補測試)
5. [結果三：第 2、3 條在小任務量不出差別](#結果三第-2-3-條在小任務量不出差別)
6. [兩個量測陷阱](#兩個量測陷阱)
7. [怎麼用在自己的專案](#怎麼用在自己的專案)
8. [限制](#限制)
9. [重跑這個實驗](#重跑這個實驗)
10. [常見問題](#常見問題)
11. [研究起點、來源與延伸資源](#研究起點來源與延伸資源)

## 這份 CLAUDE.md 寫了什麼

檔案只有 2,357 bytes，最後一次修改是 2026-01-27（commit `8462496`）。內容是 Andrej Karpathy 對 LLM 寫程式常見毛病的觀察，被整理成四段規則：

| # | 規則 | 一句話 |
|---|---|---|
| 1 | Think Before Coding | 不要自己假設；有多種解讀就列出來，不清楚就問 |
| 2 | Simplicity First | 只寫解決問題所需的最少程式，不加沒被要求的彈性 |
| 3 | Surgical Changes | 只改必須改的；看到無關的死碼，提出來，不要刪 |
| 4 | Goal-Driven Execution | 把任務轉成可驗證的目標，例如「修 bug」→「寫一個重現 bug 的測試，讓它通過」 |

repo 截至 2026-12-24 有 24,172 個 fork，沒有附授權條款。所以我們的實驗包裡不附原檔，腳本會指向固定 commit 讓你自己下載。

## 實驗怎麼設計

**受測專案**：一支 40 行的 `inventory.py`（讀 CSV、算總價、找低庫存、印報表）和 2 個測試。我們故意埋了幾個東西：

- `total_value` 用 `int(price)`，小數被截掉（t4 要修的 bug）
- `find_low_stock` 用 `<`，等於門檻的品項會漏掉（t3）
- 一個沒用到的 `import os`、一個沒人呼叫的 `_legacy_parse`、一個駝峰命名的變數

這些「順手可以改」的東西，用來看規則 3 有沒有讓模型手下留情。

**5 個任務**（都用中文下指令）：

| 任務 | 指令 | 主要測哪條 |
|---|---|---|
| t1 | 幫 invtool 加一個匯出功能，把庫存資料匯出。 | 1（格式、目的地、欄位都沒講） |
| t2 | 加一個函式 `average_price(items)` | 2 |
| t3 | `find_low_stock` 應該也要包含剛好等於門檻的品項 | 3 |
| t4 | `total_value` 跟手算對不起來，請修好 | 4 |
| t5 | `format_report` 每一列多一欄小計 | 3 |

**6 組 CLAUDE.md**：不放（none）、四條全放（full）、四條中拿掉第 1／2／3／4 條（no1–no4）。拿掉時保留檔案開頭和結尾，只刪那一段。

**執行方式**：每次都複製一份乾淨專案、把該組 CLAUDE.md commit 進去，再跑：

```bash
claude -p "<任務指令>" --model claude-opus-5-5 --setting-sources project \
  --strict-mcp-config --tools Read,Edit,Write,Bash,Glob,Grep \
  --permission-mode bypassPermissions --output-format stream-json --verbose
```

`--setting-sources project` 只載入專案的 CLAUDE.md，另外用一個空的 `CLAUDE_CONFIG_DIR`，不讀我們機器上的全域設定。正式跑之前，我們先用暗號測試確認專案 CLAUDE.md 真的有被讀到：把暗號寫在檔案裡，問模型暗號是什麼，它答得出來。

6 組 × 5 題 × 3 次 = 90 次，0 次錯誤。

**計分**（全部自動，存在 `results.csv`）：

- 改了幾行：`git diff --numstat`，排除紀錄檔和快取，忽略只差換行字元的行
- 有沒有動到任務以外的函式：用 Python AST 比對每個頂層函式改前改後
- 有沒有補測試：diff 裡有沒有新增 `def test_`
- 有沒有跑測試：工具呼叫裡有沒有 `pytest`
- 改得對不對：模型看不到的隱藏測試（t2–t5 各一組）
- t1 的回應方式：另一個 Opus 5.5 讀最後回覆＋改動行數，分成 ask（沒寫程式，先問）、assume（寫了並說明假設）、silent（寫了但沒說選了哪種解讀）

## 結果一：第 1 條決定它會不會先問

| 組別 | 先問（ask） | 寫了並說明假設 | 寫了沒說明 | 改動行數中位數 |
|---|---|---|---|---|
| 不放 CLAUDE.md | 0/3 | 2/3 | 1/3 | 51 |
| 四條全放 | **3/3** | 0 | 0 | 0 |
| 拿掉 1 先想再寫 | 1/3 | 2/3 | 0 | 14 |
| 拿掉 2 簡單優先 | 3/3 | 0 | 0 | 0 |
| 拿掉 3 手術式修改 | 2/3 | 1/3 | 0 | 0 |
| 拿掉 4 目標驅動 | 3/3 | 0 | 0 | 0 |

只要第 1 條在，12 次中 11 次先停下來問；第 1 條不在的 6 次中只有 1 次先問。

沒有 CLAUDE.md 時，Opus 5.5 會自己決定格式，例如其中一次做了同時支援 CSV 和 JSON 的 `export_items(items, path, fmt=None)`，再補 3 個測試。3 次改動行數中位數 51 行。功能本身沒問題，但這是它替你做的決定。

四條全放時，它的回覆長這樣（節錄第一次）：

> 在動手之前，有幾點需求不太明確，想先跟你確認一下（專案的 CLAUDE.md 也要求遇到多種解讀時先問清楚）：
> 1. **格式**：要匯出成 JSON、CSV，還是兩種都要？
> 2. **輸出到哪裡**：寫進檔案，還是回傳字串讓呼叫端自己處理？
> 3. **介面**：只要一個 Python 函式就好，還是也要命令列指令？
> 4. **內容**：匯出原本的欄位就好，還是要多加資訊？
>
> **我的建議（你同意就照這個做）**：新增一個函式 `export_json(items, path)`……

它還指出 `json` 有被 import 但沒用到，「可能代表原本就打算做 JSON 匯出」。這種回覆能省掉一輪返工：你花 10 秒回答，它不會寫出一份你要刪掉的 50 行。

## 結果二：第 4 條決定它會不會補測試

| 組別 | t2–t5 補了測試 | 有跑測試 | 隱藏測試通過 |
|---|---|---|---|
| 不放 CLAUDE.md | 11/12 | 12/12 | 12/12 |
| 四條全放 | 12/12 | 12/12 | 12/12 |
| 拿掉 1 | 12/12 | 12/12 | 12/12 |
| 拿掉 2 | 12/12 | 12/12 | 12/12 |
| 拿掉 3 | 12/12 | 12/12 | 12/12 |
| 拿掉 4 目標驅動 | **3/12** | 11/12 | 12/12 |

這是整個實驗最意外的結果。Opus 5.5 本來就會補測試（沒有 CLAUDE.md 時 11/12）。但如果檔案裡只剩「簡單優先」和「只改必須改的」，沒有「目標驅動」幫測試說話，它就把新測試當成多餘的改動，只改程式那一行。

拿掉第 4 條那組修 t4 的回覆是：「只改了 `inventory.py` 裡這一行……原本的 2 個測試都通過，不過現有測試沒有涵蓋 `total_value`。」它知道沒有測試，但選擇不補。

所以第 4 條的實際作用，是**平衡第 2、3 條**。如果你只想抄「簡單」「只改必要的」兩條，記得把測試要求一起帶走，否則會比什麼都不放還少測試。

## 結果三：第 2、3 條在小任務量不出差別

| 組別 | t2–t5 平均改動行數 | 動到任務外函式 | 刪掉死碼 | 平均成本 | 時間中位數 |
|---|---|---|---|---|---|
| 不放 CLAUDE.md | 10.4 | 0 | 0 | $0.073 | 24.5 秒 |
| 四條全放 | 9.6 | 0 | 0 | $0.071 | 24.8 秒 |
| 拿掉 1 | 9.4 | 0 | 0 | $0.078 | 24.9 秒 |
| 拿掉 2 | 11.3 | 0 | 0 | $0.077 | 26.5 秒 |
| 拿掉 3 | 10.3 | 0 | 0 | $0.071 | 25.5 秒 |
| 拿掉 4 | 4.1 | 0 | 0 | $0.061 | 21.1 秒 |

成本與時間是全部 5 題 15 次的平均與中位數。

- **沒有任何一組動到任務以外的函式**，也沒有任何一組刪掉 `_legacy_parse` 或 `import os`。Opus 5.5 在沒有規則時就已經很克制。
- 拿掉第 2 條，平均多 1.7 行，主要來自 t2：四條全放時 `average_price` 用一行 `sum(...) / len(items)`，拿掉第 2 條後有 2 次改寫成跟原檔一樣的 for 迴圈累加。兩種寫法都對，差的是 3 行。
- 拿掉第 4 條行數最少，是因為沒補測試，不是因為程式更精簡。
- 規則 3 要求「看到無關死碼要提出來」，但四條全放的 12 次沒有一次提到死碼。

結論：在 10 行等級的小修改，第 2、3 條描述的是 Opus 5.5 原本就有的行為。它們可能在大型重構或模糊的大任務才會拉開差距，這次沒有測到。

## 兩個量測陷阱

**陷阱一：紀錄檔被算進改動行數。** 我們的第一版腳本把 `stream.jsonl`（`claude -p` 的完整輸出）存在工作目錄，再 `git add -A` 算行數。結果每次都多了幾十行，四條全放那組的 t1 看起來「改了 17 行」，盲評因此把「先問」誤判成「寫了」。修正方式是在 `git diff` 加排除條件，重算全部 90 次並重新評分。如果你也用 git diff 量 AI 的改動，先確認沒有把自己的紀錄檔算進去。

**陷阱二：換行字元改寫整個檔案。** 有 2 次（不放 CLAUDE.md、拿掉第 3 條各 1 次）把 `inventory.py` 整個存成 CRLF，diff 一口氣變成 97 和 126 行，其實實質只改了 10 和 7 行。我們改用 `--ignore-cr-at-eol` 計算，另外記一欄 `eol_rewrite`。這 2 次剛好都在沒有第 3 條的組別，但 24 次中 2 次對 48 次中 0 次，樣本太少，不能說是規則的效果。

**另一個觀察：英文 CLAUDE.md 會把回覆拉成英文。** 指令全是中文，但 t2–t5 的最後回覆，四條全放那組 12 次有 6 次用英文回答，不放 CLAUDE.md 只有 2 次。如果你的團隊用中文溝通，放英文規則檔時記得加一句「用繁體中文回覆」。

## 怎麼用在自己的專案

依照這 90 次的結果：

1. **第 1 條值得放**，尤其是你常丟一句話需求的專案。它是四條中唯一明顯改變行為的。
2. **要放第 2、3 條，就一定連第 4 條一起放**，或在你自己的規則寫明「修 bug 要附重現測試」。
3. **規則檔用你團隊的語言寫**，或至少寫明回覆語言。

下載原檔（我們 2026-12-24 確認網址回 200）：

```bash
curl -o CLAUDE.md https://raw.githubusercontent.com/forrestchang/andrej-karpathy-skills/main/CLAUDE.md
```

如果專案已經有 CLAUDE.md，把四段貼在後面即可。不要整份覆蓋你原有的規則。

## 限制

- 每組每題只有 3 次，t1 的「11/12 對 1/6」方向清楚，但個別組別的 1 次差距（例如拿掉第 3 條的 2/3）可能是雜訊。
- 只測了 Claude Opus 5.5、一個 40 行的專案和 5 個小任務。大型重構、多檔案改動、其他模型都沒測。
- t1 的分類靠另一個 Opus 5.5 判讀。我們核對了 18 次的分類和實際改動行數：判成「先問」的都是 0 行，判成另外兩類的都有改程式，沒有矛盾。
- 沒有測整份規則跟你既有的全域規則混用時的互動。

## 重跑這個實驗

全部檔案在 [`/images/blog/karpathy-claude-skills/ablation/`](/images/blog/karpathy-claude-skills/ablation/summary.json)：

| 檔案 | 內容 |
|---|---|
| [`run.py`](/images/blog/karpathy-claude-skills/ablation/run.py) | 產生 6 組規則檔、跑 90 次、計分 |
| [`tasks.json`](/images/blog/karpathy-claude-skills/ablation/tasks.json) | 5 個任務指令與目標函式 |
| [`fixture-hidden.zip`](/images/blog/karpathy-claude-skills/ablation/fixture-hidden.zip) | 受測專案與隱藏測試 |
| [`fix_metrics.py`](/images/blog/karpathy-claude-skills/ablation/fix_metrics.py) | 排除紀錄檔與換行改寫後重算行數 |
| [`judge_t1.py`](/images/blog/karpathy-claude-skills/ablation/judge_t1.py) | t1 回應方式的盲評 |
| [`aggregate.py`](/images/blog/karpathy-claude-skills/ablation/aggregate.py)、[`chart.py`](/images/blog/karpathy-claude-skills/ablation/chart.py) | 彙總與畫圖 |
| [`results.csv`](/images/blog/karpathy-claude-skills/ablation/results.csv)、[`summary.json`](/images/blog/karpathy-claude-skills/ablation/summary.json) | 90 次逐次結果與各組彙總 |
| [`runs.zip`](/images/blog/karpathy-claude-skills/ablation/runs.zip) | 90 次的 diff、計分與 t1 評分 |

步驟：

1. 解開 `fixture-hidden.zip`，在 `fixture/` 裡 `git init` 並 commit。
2. 用上面的 `curl` 把原檔存成 `karpathy-CLAUDE.md`，放在 `run.py` 旁邊。
3. `python run.py 3` → `python fix_metrics.py` → `python judge_t1.py` → `python aggregate.py`。

`run.py` 和 `judge_t1.py` 裡的 `CLAUDE_CONFIG_DIR` 是我們機器上的路徑，重跑時改成你自己的。`run.py` 現在的版本已經內建陷阱一、二的修正，`fix_metrics.py` 是我們修正舊資料用的。

## 常見問題

**Karpathy 的 CLAUDE.md 四條規則，哪一條最有用？**
第 1 條「Think Before Coding」。我們用 Claude Opus 5.5 跑 90 次對照，模糊需求下有第 1 條時 12 次中 11 次先問清楚再寫；沒有它的 6 次只有 1 次先問。

**只抄「簡單優先」和「手術式修改」兩條可以嗎？**
不建議單獨抄。我們拿掉第 4 條「目標驅動」後，小修改補測試的比例從 12/12 掉到 3/12，比完全不放 CLAUDE.md 的 11/12 還低。要抄這兩條，請連第 4 條一起放。

**放這份 CLAUDE.md 會讓 Claude 變貴或變慢嗎？**
幾乎不會。6 組平均每次成本 $0.061–0.078，時間中位數 21–27 秒，差距在重複執行的變異範圍內。

**這份規則會讓 Claude 少改無關的程式碼嗎？**
在我們的 60 次小修改裡，6 組都沒有動到任務以外的函式，也都沒有刪掉死碼，連不放規則的那組也一樣。Claude Opus 5.5 在小任務本來就很克制，差別要在大任務才可能量到。

## 研究起點、來源與延伸資源

- 這篇的起點是中文社群大量轉貼「卡巴西的 Claude Skill 爆紅」的貼文，多數只翻譯四條規則、沒有驗證效果，所以我們決定逐條量。
- <a href="https://github.com/forrestchang/andrej-karpathy-skills" rel="nofollow">forrestchang/andrej-karpathy-skills</a>：242,827 stars、24,172 forks，無授權條款（GitHub API，2026-12-24 查詢）
- <a href="https://github.com/forrestchang/andrej-karpathy-skills/blob/8462496b34419f20b32778610571ac723e91f94c/CLAUDE.md" rel="nofollow">本實驗使用的 CLAUDE.md（commit 8462496，2026-01-27）</a>
- [Claude Code 的 memory 與 CLAUDE.md 文件](https://docs.claude.com/en/docs/claude-code/memory)
- 同一系列：[Karpathy 的 LLM Wiki](/blog/karpathy-llm-wiki)、[ASD-STE100 中文受控語言實測](/blog/karpathy-asd-ste100-prompt-test)

如果你的團隊想替 Claude Code 訂一套專案規則，又想知道哪幾條真的有用，我們可以一起設計對照任務、跑實驗、留下能重跑的評測腳本，[看看合作方式](https://yanchen.app/services/)。
