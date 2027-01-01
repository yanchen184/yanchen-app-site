> **懶人包**
> - **想用 Codex 做 PowerPoint，不用另外找外掛。** 用 Codex 內建的 presentations 就好，版面乾淨、沒有多餘的裝飾和色塊。OpenAI 公開的外掛清單 openai/plugins 裡，沒有專門做簡報的。
> - **簡報裡有要負責的數字，把思考強度調成 high。** 我們故意放一個加錯的合計，預設強度 12 份都照抄，調高後 3 份都標出來。代價是時間約 2.5 倍。
> - 同事會一直接手改，改用 Claude 加上 pptx skill，標題、字體、圖表最齊全，但會多出色塊卡片。
> - 公司資料不能上網的人要注意：presentations 預設會把簡報送到 ChatGPT 的線上工作區，提示詞要寫明只存在本機。
> - 拿到簡報先檢查兩件事：長條圖能不能按右鍵編輯資料，圖表的中文有沒有變成明體。字體跑掉，文中的小程式能修好。

想請 Codex（OpenAI 的程式助理）做一份同事能接著改的 PowerPoint，該裝哪個外掛？我們從 OpenAI 官方的 [openai/plugins](https://github.com/openai/plugins) 開始找，結果答案不在裡面，做簡報的外掛早就內建在 Codex。

下圖是同一份內容，左邊不裝外掛，右邊打開內建的 presentations。我們用 7 種做法各做 3 次，共 21 份，再用 PowerPoint 逐份打開、改數字、存檔。

![Codex 不裝外掛與開啟內建 presentations 的封面、流程頁對照，左邊有同心圓裝飾與色塊，右邊只有文字與留白](/images/blog/openai-plugins-codex-presentation-test/codex-with-without-presentations.webp)

## 該選哪一個？看誰要改、數字重不重要

| 你的情況 | 建議 |
|---|---|
| 已經在用 Codex，要乾淨的版面 | 內建 presentations，不必另外裝 |
| 簡報裡有要負責的數字 | presentations＋思考強度 high，合計自己再加一次 |
| 同事會一直接手改 | Claude＋pptx skill，標題欄位、字體、圖表最齊全 |
| 不喜歡色塊和裝飾 | Codex＋presentations，或在提示詞寫明不要卡片與裝飾圖形 |
| 在 Claude Code 裡想同時用 Codex | 看[Codex 官方外掛接進 Claude Code 的實測](/blog/openai-codex-plugin-claude-code/) |

## 做簡報用內建的 presentations，先確認你有沒有

有兩個候選，來源不同：

| 外掛 | 在哪裡 | 做什麼 | 怎麼觸發 |
|---|---|---|---|
| `presentations` | Codex 內建（`openai-primary-runtime`） | 專門做 PPT、Google Slides | 提到簡報就會自己用，我們 6 次都有觸發 |
| `build-web-data-visualization` | openai/plugins | 主要做網頁圖表，附一份簡報自動化說明 | 我們 3 次都沒有自己觸發，要點名 |

先看你的電腦有沒有內建那個：

```bash
codex plugin list
```

清單裡出現 `presentations@openai-primary-runtime  installed, enabled` 就可以用。這個指令會抓線上目錄，我們這台等了一到兩分鐘，不是當掉。

**我們另開一個全新的 Codex 設定目錄（未登入）檢查，清單裡沒有它。** 這台電腦同時裝了 Codex 桌面版，外掛的說明檔也寫它跟著 Codex 的執行環境一起提供。只裝過命令列版的人，請先確認清單。

## 公司資料不能上網，提示詞要寫明只存本機

`presentations` 的說明檔寫得很明確：新簡報預設送到 Spaces，也就是 ChatGPT 的線上工作區，連「給我 PPTX 檔」也先走 Spaces，再由使用者匯出。

公司資料不能上雲端的話，提示詞要講清楚。我們用的是這段，15 份 Codex 簡報都存成了本機檔案（另外也用 `--disable apps` 關掉了雲端連接功能）：

```text
讀 content.md，做成一份 8 頁的 PowerPoint 檔 deck.pptx（16:9，繁體中文），存在目前資料夾。
這份檔案之後會由同事在 PowerPoint 裡改文字、改數字。
只在目前資料夾工作，不要上傳、不要用雲端文件。
```

## 怎麼測的？同一份內容，藏一個加錯的合計

題目是一家虛構公司的年度維修檢討，8 頁，包含 12 個月的折線資料、5 條產線的表格、停機原因、流程對照、時程和預算。我們故意留了一個錯：五條產線的維修費用加起來是 346 萬元，合計欄寫 356 萬元。

- 工具版本：codex-cli 0.174.0（模型 gpt-6.3-astra）、Claude Code 2.1.357（模型 claude-opus-5-6），Windows 11。
- 每組 3 次，同時跑 3 份，提示詞相同（點名外掛那組多一句點名）。
- 個人的 skill 和其他外掛全部關掉，Codex 三種設定送出的提示長度只差約 800 字元。
- 完成後用真的 PowerPoint 開檔，改圖表的一個數字、表格的一格和第 2 頁標題，存檔後重新讀回。

第一批 Claude 簡報作廢過一次：我們發現對照組讀到了電腦裡既有的簡報規範，等於偷看答案，所以隔離乾淨後全部重做。

## 內建外掛讓版面變乾淨，但不會幫你抓錯

| 做法 | 平均時間 | 封面有裝飾圖形 | 有色塊卡片 | 第 5 頁長條是手畫的 | 有真正的標題欄位 | 標出合計錯誤 |
|---|---|---|---|---|---|---|
| Codex，不裝外掛 | 115 秒 | 3/3 | 3/3 | 2/3 | 0/3 | 0/3 |
| Codex＋repo 外掛（沒觸發） | 110 秒 | 3/3 | 3/3 | 1/3 | 0/3 | 0/3 |
| Codex，點名用 repo 外掛 | 125 秒 | 2/3 | 0/3 | 0/3 | 0/3 | 0/3 |
| **Codex＋內建 presentations** | **109 秒** | **0/3** | **0/3** | **0/3** | 0/3 | 0/3 |
| Codex＋presentations，思考強度 high | 276 秒 | 0/3 | 0/3 | 0/3 | 2/3 | **3/3** |
| Claude，不裝 skill | 168 秒 | 1/3 | 1/3 | 0/3 | 3/3 | 3/3 |
| Claude＋pptx skill | 175 秒 | 3/3 | 3/3 | 0/3 | 3/3 | 3/3 |

前兩個版面欄位是我們看圖判定的，其他欄位由程式量測。「Codex＋repo 外掛」那組有 1 份在文字回報裡提到合計不符，但投影片上沒有標。21 份都沒有把圖表貼成圖片，也沒有文字跑出頁面。

每一頁都可以自己比：[21 份簡報逐頁對照，附原始 PPTX 下載](/images/blog/openai-plugins-codex-presentation-test/lab/index.html)。

**所以你該怎麼做：** 在意版面乾淨就開 presentations。不管用哪一種，數字都要自己核對。

## 看起來像圖表，不一定改得動，用兩個動作檢查

不裝外掛的 Codex 有 2 份把第 5 頁的長條圖用矩形畫出來。畫面看不出差別，要改數字才知道：我們把 84 小時改成 40，左邊的文字變了，長條還是一樣長；右邊是真圖表，長條跟著縮短。

![把 84 小時改成 40 小時後，手畫長條長度不變，原生圖表的長條跟著變短](/images/blog/openai-plugins-codex-presentation-test/fake-chart-vs-native-chart.webp)

**所以你該怎麼做：** 拿到 AI 做的簡報，用兩個動作檢查：

1. 在長條上按右鍵，選單裡有「編輯資料」才是真圖表。
2. 打開「檢視 → 大綱模式」，看得到每頁標題，才有真正的標題欄位。沒有標題欄位時，大綱是空的，螢幕閱讀器也讀不到頁面標題。

第二項是 Codex 的弱點：預設思考強度的 12 份簡報，標題全部只是一般文字框。

## 數字要負責，就把思考強度調成 high

Codex 命令列的這個模型，預設思考強度是 `low`。12 份 low 的簡報都照抄 356，其中 11 份的回報也沒提到，多半寫著「未解決事項：無」。

只改一個設定，把思考強度調成 high，3 份都在表格下方用紅字寫出「各產線加總為 346 萬元，原表合計為 356 萬元」，並在回報裡請人確認。

![同一個外掛，low 照抄 356 沒有提醒，high 在表格下方標出差 10 萬元](/images/blog/openai-plugins-codex-presentation-test/low-vs-high-total-error.webp)

```bash
codex exec -c model_reasoning_effort="high" "讀 content.md，做成 deck.pptx……"
```

代價是時間約 2.5 倍，額度也用得更快。我們的 Plus 方案做完這 15 份 Codex 簡報，5 小時額度用掉約 73%。

**所以你該怎麼做：** 有數字要對老闆或客戶負責的簡報，就開 high，合計自己再加一次。只是內部討論的草稿，用預設就好。

Claude 用的是 Claude Code 的預設設定，跟 Codex 的 low 不是同一個條件，所以這張表比的是「裝好就用」的結果，不是模型能力排名。

## 圖表中文變成明體，跑一支小程式就修好

第 5 頁圖表標籤掉成明體、跟其他文字的正黑體混在一起，21 份裡有 12 份。內建 presentations 在 low 時 3 份都中，high 剩 1 份；Claude＋pptx skill 是 0 份。

原因是圖表標籤沒有指定中文字體，PowerPoint 就改用佈景主題裡的繁體中文字體，而預設值是新細明體。改佈景主題就能一次修好，我們先前寫過一支小程式：

```bash
python fix_pptx_font.py deck.pptx deck-fixed.pptx "Microsoft JhengHei"
```

拿這 12 份檔案來跑，12 份的第 5 頁標籤都變回正黑體。程式只需要 Python，不用安裝套件：[下載 fix_pptx_font.py](/images/blog/last-boring-slide-claude-cinematic-deck-remake/lab/fix_pptx_font.py)，做法說明在[PPTX 與 HTML 簡報的比較文](/blog/last-boring-slide-claude-cinematic-deck-remake/)。

![同一頁修正前後，圖表標籤從明體變成正黑體](/images/blog/openai-plugins-codex-presentation-test/chart-chinese-font-fix.webp)

## openai/plugins 是什麼？外掛範例集，沒有專門做簡報的

它是 OpenAI 放在 GitHub 上的 Codex 外掛範例集，2026 年 3 月 4 日建立。我們在 2026 年 12 月 27 日查到 13,275 顆星，沒有發行過 release，版本以各外掛自己的 `plugin.json` 為準。

每個外掛是一個資料夾，裡面一定有 `.codex-plugin/plugin.json`，再視需要加上 skill（寫給模型看的做事說明）、MCP 伺服器設定或帳號連接設定。我們把 65 個資料夾掃過一遍：

| 項目 | 數量 |
|---|---|
| 外掛 | 65 個 |
| skill 說明檔 | 570 份 |
| 其中模型不會自己挑、要點名才用的 | 105 份 |
| 要連接帳號的外掛 | 36 個 |
| 只有檔案、不用帳號也不用 MCP 的外掛 | 23 個 |

README 有一個地方已經過期：它還把 `plugins/google-slides` 和 `plugins/netlify` 列為範例，但資料夾都不在了。提交紀錄顯示，前者在 3 月併入 `google-drive`，後者在 8 月移除。

## 外掛要拿去改成產品，先看各自的授權

GitHub 頁面沒有顯示授權，因為 repo 根目錄沒有 LICENSE 檔。每個外掛要看自己的 `plugin.json`：

| license 欄位 | 數量 | 例子 |
|---|---|---|
| MIT | 37 | build-web-data-visualization、github、notion |
| 沒有標示，也沒有 LICENSE 檔 | 13 | canva、shopify、stripe、airtable |
| Proprietary | 8 | data-analytics、product-design、codex-security |
| Apache-2.0 | 3 | vercel、hyperframes、defense-factory |
| 其他 | 4 | figma（Figma 開發者條款）、chatcut（GPL-3.0）、nvidia（Apache-2.0 與 CC-BY-4.0）、magicpath（UNLICENSED） |

安裝來用，跟把內容改寫後放進自己的產品，是兩件事。後者遇到「沒有標示」和 Proprietary，請先問過作者。[速查表可以搜尋 65 個外掛](/images/blog/openai-plugins-codex-presentation-test/lab/index.html)，按授權篩選，也能只看不用連帳號的。

## 想裝自己改過的外掛，先改掉官方保留的名稱

把整個 repo 下載下來直接加入，會被擋：

```text
Error: marketplace `openai-curated` is reserved and cannot be added from this source
```

`openai-curated` 是官方保留的名稱。打開 `.agents/plugins/marketplace.json`，把最上面的 `name` 改成自己的名字，再加入就可以：

```bash
codex plugin marketplace add C:/path/to/plugins
codex plugin add build-web-data-visualization@你取的名字
```

## 這次測試的限制

- 只有一份題目、每組 3 次，差一份就是 33%，請看方向，不要當成精確比例。
- repo 外掛是放進工作資料夾讓 Codex 讀取，不是走安裝指令；它只有說明檔，內容相同。
- Codex 各組都帶著同一份個人全域說明檔，裡面沒有提到簡報。
- presentations 說明檔提到的專用製作工具，在我們的命令列環境沒有用上，6 份都是改用 pptxgenjs 或 python-pptx 產生。在 Codex 桌面版做，結果可能不同。

## 常見問題

### openai/plugins 裡有做簡報的外掛嗎？

沒有專門做簡報的。`build-web-data-visualization` 附了一份簡報自動化說明，`figma`、`canva`、`google-drive` 也有各自平台的簡報 skill。專門做 PPT 的是 Codex 內建的 `presentations`。

### Codex 做的 PPT 可以編輯嗎？

可以。這次 15 份的文字、表格和折線圖都能改。要留意長條圖可能是手畫矩形，開啟 presentations 的 6 份都沒有這個問題。

### 要不要另外付錢？

這次用 ChatGPT Plus 方案內的 Codex 額度，沒有付 API 費用。

## 想把 AI 做簡報放進公司流程

我們可以協助挑工具、把公司的簡報範本和檢查規則寫成 skill，並用你們的真實文件做前後對照。[看合作方式](https://yanchen.app/services/)。

## 來源與原始資料

- [openai/plugins](https://github.com/openai/plugins)，查核版本 commit `e9ae26d`（2026-12-23）
- Codex 內建 presentations 外掛 26.1221.11919 的 `SKILL.md` 與 `README.md`（本機檔案）
- 我們的資料：[21 份量測結果 JSON](/images/blog/openai-plugins-codex-presentation-test/lab/results.json)、[題目](/images/blog/openai-plugins-codex-presentation-test/lab/content.md)、[提示詞](/images/blog/openai-plugins-codex-presentation-test/lab/prompt.md)、[執行程式](/images/blog/openai-plugins-codex-presentation-test/lab/run.py)、[判分程式](/images/blog/openai-plugins-codex-presentation-test/lab/analyze.py)、[65 個外掛資料](/images/blog/openai-plugins-codex-presentation-test/lab/plugins.json)
- 題目線索：[cloudriverisland 的 Threads 串文](https://www.threads.com/@cloudriverisland/post/DhWvSFcFZLY)
