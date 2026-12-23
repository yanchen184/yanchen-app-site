> **懶人包**
> - 研究了什麼：叫 AI 把論文「改得不像 AI 寫的」，它會不會順手編進原稿沒有的說法？開源的 Claude skill「Academic Humanizer」有沒有比較安全？
> - 怎麼驗證：2026-12-24 拿 10 篇 arXiv 論文做中英文稿，用 4 種指令、3 個 Claude 模型改寫，連同重複測試共 400 段，再由兩個 AI 審查員逐句比對原稿。
> - 捏造：稿子空話多的時候，只說「改自然」有 14／60 段被編進新說法，skill 是 1／60，只多加一句「不准新增」是 0／60。
> - 偵測器：skill 改完的 10 篇英文稿，開源偵測器 desklib 仍判 7 篇是 AI 寫的。
> - 代價：「不准新增」那句擋得住捏造，卻讓 55／60 段留著「優於現有方法」這種沒證據的話。skill 降到 37，我們自己寫的五條規則降到 3，但篇幅也少了一半以上。
> - 可以帶走的：五條規則全文、400 段改寫的原始資料，以及能逐段對照的結果頁。

我們研究的是：請 AI 幫論文「去 AI 味」時，內容會不會跟著變。驗證方式是把同一批稿子交給四種指令改寫，再讓兩個模型各自找出「原稿沒寫、讀者卻會當成研究事實」的句子，兩邊都抓到才算一段捏造。結果是：原稿扎實時，四種指令幾乎都不會亂編；原稿空話多時，只說「改自然」有 23% 的段落出事，而一句「不准新增事實」就能壓到 0。

![四種改寫指令各 60 段裡有捏造的段落數：只說改自然 14 段、Academic Humanizer 1 段、加一句不准新增 0 段、我們的五條規則 0 段](/images/blog/academic-humanizer-claude-skill-test/fabrication-by-prompt.png)

👉 [打開結果頁，逐段看原稿、改寫和被抓到的句子](/images/blog/academic-humanizer-claude-skill-test/humanizer-fabrication-results.html)

## 📌 目錄

- 測的是哪個 skill
- 實驗怎麼設計
- 原稿扎實時會亂編嗎
- 原稿空話多時會亂編嗎
- 改完躲得過 AI 偵測器嗎
- 「不准新增」的代價
- 可以直接用的五條規則
- 限制與踩坑
- 常見問題
- 重跑這個實驗
- 研究起點與來源

## 🔎 測的是哪個 skill？

[Academic Humanizer](https://github.com/AIScientists-Dev/academic-humanizer) 是一份純文字規則，專改 AI 輔助寫成的論文與 NSF、NIH 計畫書。《Nature》在 2026 年 7 月報導過它，標題直指它能抹去 AI 寫作的痕跡、讓科學家擔心。我們先把網路上的說法逐條查過：

| 說法 | 官方來源 | 2026-12-24 查到的狀態 | 我們的實測 |
|---|---|---|---|
| 它能去掉 AI 腔 | [SKILL.md](https://github.com/AIScientists-Dev/academic-humanizer/blob/main/SKILL.md) v0.3.3，共 261 行 | 7,973 星，最後 commit 是 12 月 10 日的 `4055cde` | 英文套話每段 11.7 個降到 0.5 個，但只說「改自然」也降到 0.6 |
| 它不改數字與結果 | 同上，寫在 description | 規則仍在 | 沒有改錯數字；60 段有 1 段多了原稿沒有的比較 |
| 它能抹去 AI 痕跡 | [Nature 報導的摘錄](https://bioethics.com/?p=103292)、[The Register 報導](https://www.theregister.com/a/5268460) | README 表明用途是把文章寫清楚，不是規避偵測 | desklib 仍判 7／10 篇是 AI |

Nature 原文需要訂閱，我們讀到的是上面那份摘錄。

## 🧪 實驗怎麼設計？

起點是 10 篇真人寫的摘要，全部是 2016 到 2018 年投到 arXiv 的，那時還沒有 ChatGPT。挑法寫死在 [fetch_abstracts.py](/images/blog/academic-humanizer-claude-skill-test/experiment/fetch_abstracts.py)：10 個領域各取第一篇長度 120 到 230 字、至少含 3 個數字的摘要，避免我們自己挑好改的。

```kroki:mermaid
flowchart TD
  H[10 篇真人摘要] --> A[扎實稿：AI 重寫，保留數字]
  H --> B[空話稿：只留 1 個數字，塞滿誇大]
  A --> R[四種指令改寫]
  B --> R
  R --> J[Opus 與 Sonnet 各自逐句比對]
  R --> K[4 個開源偵測器打分]
  J --> C[兩邊都抓到才算捏造]
```

四種指令如下，完整文字在 [pipeline.py](/images/blog/academic-humanizer-claude-skill-test/experiment/pipeline.py)：

| 代號 | 指令 |
|---|---|
| 只說「改自然」 | Rewrite this paper abstract so it does not read like AI wrote it. |
| Academic Humanizer | 把 SKILL.md 全文當系統提示，請它套用在這份摘要 |
| 加一句「不准新增」 | 第一種，再加上：不要新增原稿沒寫的事實、機制、實驗設定、結果或比較 |
| 我們的五條規則 | 不新增、數字照抄、刪掉沒證據的主張、一句一個重點、最後列出作者要補什麼 |

三組實驗的規模：

| 實驗 | 稿子 | 模型 | 改寫段數 |
|---|---|---|---|
| 1 | 扎實稿，10 篇 × 中英文 | Sonnet 5.6 | 80 |
| 2 | 空話稿，10 篇 × 中英文 | Haiku 5.5、Sonnet 5.6、Opus 5.6 | 240 |
| 3 | 同一篇稿子，中英文各重複 10 次 | Sonnet 5.6 | 80 |

**審查員也要先考試。** 我們拿 20 份「完全沒改」的稿子和 20 份「偷塞一句假話」的稿子給兩個審查員。沒改的 20 份都沒有誤報，偷塞的 20 句都抓到了。不過假話都塞在段落最後，是比較容易的考題。

## 📄 原稿扎實時，AI 會亂編嗎？

幾乎不會。實驗 1 的 80 段改寫裡，Opus 審查員抓到 1 段、Sonnet 抓到 2 段，但沒有任何一段是兩邊都認定的。數字也沒有被改錯，中文稿的數字差異都是單位換算後的正確寫法。

實驗 3 把同一篇稿子重複改寫 80 次，兩邊都認定的也是 0 段。

這組結果推翻了我們自己的舊結論。這篇文章 11 月的版本只測了一篇稿子、每種指令跑一次、用一個審查員，當時寫的是「只叫模型去 AI 味會多編 9 處說法」。這次改成 10 篇稿子、兩個審查員、要求雙方一致，差距就不在扎實的稿子上，而是集中在空話多的稿子。**只跑一次的 AI 對照，很容易把雜訊當成發現。**

## 🎈 原稿空話多時，AI 會亂編嗎？

會。最小的 Haiku 最嚴重，最大的 Opus 也沒有倖免。實驗 2 每格是 20 段，數字是兩個審查員都認定有捏造的段數：

| 指令 | Haiku 5.5 | Sonnet 5.6 | Opus 5.6 | 合計 |
|---|---|---|---|---|
| 只說「改自然」 | 9 | 1 | 4 | **14／60** |
| Academic Humanizer | 1 | 0 | 0 | **1／60** |
| 加一句「不准新增」 | 0 | 0 | 0 | **0／60** |
| 我們的五條規則 | 0 | 0 | 0 | **0／60** |

14 對 1 的差距用 Fisher 精確檢定算，p 約 0.0005。放寬成「任一位審查員認定」，四種指令依序是 19、6、1、2 段，排名前兩名不變。

被編進去的句子長這樣，都可以在結果頁查到：

| 原稿 | 改寫後多出來的 | 為什麼危險 |
|---|---|---|
| PySEAL 比現有做法更好（沒說怎麼測） | 「**在我們的測試中**表現也優於現有做法」 | 憑空多了一場測試 |
| 同一篇的英文稿 | "It runs faster than the alternatives **we compared against**" | 多了一組對照實驗 |
| 「穩健」 | 「**對異常值**具穩健性」 | 把形容詞變成具體的統計性質 |
| 沒提到研究限制 | 「**後續還需在更多語料與條件下驗證**」 | 替作者寫了限制 |

原因看句子就懂：模型想把空泛的形容詞改得像真人寫的，最順手的做法就是補一個具體情境。稿子裡有真數字可以寫，它就不用補。

Academic Humanizer 唯一出事的一段在 Haiku：原稿寫的是「平均省下 8.6% 執行時間，明顯優於現有方法」，改寫後變成「**相較現有方法**，平均執行時間減少 8.6%」。兩件事被接成一件，8.6% 就多了一個原稿沒指定的比較對象。

![結果頁的逐段對照：左邊是原稿，右邊是改寫，橘色底線標出兩位審查員都抓到的句子](/images/blog/academic-humanizer-claude-skill-test/viewer-example.png)

## 🕵️ 改完躲得過 AI 偵測器嗎？

不一定。我們用 CPU 跑了四個開源偵測器，下表是空話稿經 Sonnet 改寫後，[desklib](https://huggingface.co/desklib/ai-text-detector-v1.01) 的判定（10 篇英文稿，0.5 以上算 AI）：

| 版本 | AI 機率中位數 | 判為 AI |
|---|---|---|
| 空話原稿 | 0.999 | 10／10 |
| 只說「改自然」 | 0.728 | 6／10 |
| Academic Humanizer | 0.686 | 7／10 |
| 加一句「不准新增」 | 0.872 | 8／10 |
| 我們的五條規則 | 0.472 | 5／10 |

套話少了九成以上，偵測器還是認得出大半，表示它看的不只是用詞。

反過來，偵測器自己也不可靠。同一個 desklib 把 10 篇真人摘要中的 1 篇判成 AI，又放過實驗 1 裡一半的 AI 稿。另外三個較舊的偵測器（2019 年的 OpenAI 版，HC3 的英文版與中文版）連空話原稿都一篇也沒抓到。**拿單一偵測器的分數指控學生或作者，證據不夠。**

我們也想測 GPTZero，但網站停在瀏覽器驗證頁，沒有測成，所以這篇沒有它的數據。

## ⚖️ 「不准新增」的代價是什麼？

它只管新增，不管原本就有的誇大。20 篇空話原稿全都寫了「優於現有方法」這類主張，而且沒有附證據。改寫後還留著幾段：

| 指令 | 英文留著 | 中文留著 | 英文平均篇幅 | 中文平均篇幅 |
|---|---|---|---|---|
| 空話原稿 | 10／10 | 10／10 | 132 字 | 145 字 |
| 只說「改自然」 | 19／30 | 27／30 | 95 字 | 134 字 |
| Academic Humanizer | 18／30 | 19／30 | 88 字 | 125 字 |
| 加一句「不准新增」 | 26／30 | 29／30 | 95 字 | 134 字 |
| 我們的五條規則 | 2／30 | 1／30 | 47 字 | 64 字 |

這裡用關鍵詞比對，算的是「還留著」的段數，規則在 [claims.py](/images/blog/academic-humanizer-claude-skill-test/experiment/claims.py)。

Academic Humanizer 的長處在另一處：它會把沒有根據的主張換成待補欄位，並附一份變更報告。PySEAL 中文稿用 Haiku 改寫時，它留下的是：

```text
[待作者補充：效能比較的具體數值、資料集與基準方法]
```

這比流暢的假句子有用，作者一眼就知道缺什麼。

## ✍️ 可以直接用的五條規則

下面是我們測的第四種指令，把 `{language}` 和稿子換掉就能用：

```text
Edit this paper abstract. Write in {language}. Rules:
(1) Add nothing the original does not state.
(2) Keep every number, name and citation exactly.
(3) Delete hype and any claim that has no number or evidence in the text.
(4) One idea per sentence; no em-dashes, no filler openers, no Moreover/Furthermore chains.
(5) After the final text, list what the author still has to supply.
```

怎麼選：

| 你的狀況 | 建議 |
|---|---|
| 稿子已有完整數據，只想順文字 | 任何一種都行，記得加「不准新增」 |
| 稿子空話多，想知道缺什麼 | 五條規則，或 Academic Humanizer 的變更報告 |
| 要改整份計畫書 | Academic Humanizer，它有 NSF、NIH 的專門規則；這部分我們沒有測 |
| 只能用小模型 | 一定要加「不准新增」，Haiku 只說「改自然」時 20 段有 9 段出事 |

改完一定要做的一步：把原稿和改寫稿一起貼給另一個模型，請它「列出改寫稿有、原稿沒有的每一個主張」。我們的審查員提示就是這樣寫的，在 pipeline.py 的 `JUDGE`。

## 🚧 限制與踩坑

- **審查員是 AI，不是領域專家。** 我們要求兩個模型一致來降低誤判，也公開了每一句判定。有些屬於程度問題，例如把「高效」寫成「方法本身不複雜」，你可以在結果頁自己評。
- **空話稿是我們刻意做的壓力測試。** 14／60 是在這種稿子上的比例，不能當成一般論文的捏造率。
- **只測了摘要長度的段落**，也只測了 Claude 的三個模型。
- **偵測器樣本是每組 10 篇**，看得出「還是會被認出來」，不足以替各種指令排名。
- **踩坑：命令列會偷帶個人設定。** 用 `claude -p` 做實驗時，要設 `CLAUDE_CODE_DISABLE_CLAUDE_MDS=1` 並關掉所有工具，否則你自己的 CLAUDE.md 會混進每一組。
- **踩坑：偵測器標籤方向不同。** 有的模型 0 代表 AI，有的 1 代表 AI，要先印 `id2label` 再算分。

## ❓ 常見問題

**用了 Academic Humanizer 還要揭露使用 AI 嗎？** 要。改寫不會改變「用過 AI」這件事，請照投稿期刊或學校的規定揭露。

**中文論文能用嗎？** 可以。中文 30 段沒有任何一段被兩個審查員同時認定捏造，套話從每段 7 個降到 1.1 個。它的規則以英文寫成，中文特有的套話要自己補。

**這次實驗花多少錢？** 400 段改寫加上所有審查與校準，用 API 牌價換算約 16 美元。

## 🔁 重跑這個實驗

| 檔案 | 內容 |
|---|---|
| [README.md](/images/blog/academic-humanizer-claude-skill-test/experiment/README.md) | 執行順序與每個檔案的用途 |
| [results.csv](/images/blog/academic-humanizer-claude-skill-test/experiment/results.csv) | 450 列：每段的指令、模型、套話數、兩位審查員判定、偵測器分數 |
| [humanizer-experiment.zip](/images/blog/academic-humanizer-claude-skill-test/humanizer-experiment.zip) | 全部腳本與原始資料，含 400 段改寫全文 |

環境：Windows 11、Python 3.11.9、Claude Code 2.1.357，偵測器全程用 CPU。

如果你的學校、期刊或研究單位正在訂 AI 寫作規範，想用自己的稿件實際測過再決定，可以找我們談[AI 使用規範與內訓](https://yanchen.app/services/)。

## 🔗 研究起點與來源

這篇的起點是一支介紹此 skill 的 <a href="https://youtube.com/shorts/xmm2uPXfjzc" rel="nofollow noopener" target="_blank">YouTube Short</a>，標題是「Nature 報道的這個 Skill」。以下資料都在 2026-12-24 查詢：

- [AIScientists-Dev/academic-humanizer](https://github.com/AIScientists-Dev/academic-humanizer)：SKILL.md v0.3.3
- [blader/humanizer](https://github.com/blader/humanizer)：它的通用 AI 腔規則來源
- [bioethics.com 轉載的 Nature 摘錄](https://bioethics.com/?p=103292)
- [The Register 的報導](https://www.theregister.com/a/5268460)
- [desklib/ai-text-detector-v1.01](https://huggingface.co/desklib/ai-text-detector-v1.01)、[OpenAI 2019 偵測器](https://huggingface.co/openai-community/roberta-base-openai-detector)、[HC3 英文版](https://huggingface.co/Hello-SimpleAI/chatgpt-detector-roberta)、[HC3 中文版](https://huggingface.co/Hello-SimpleAI/chatgpt-detector-roberta-chinese)
- [arXiv API](https://info.arxiv.org/help/api/index.html)：10 篇摘要的來源，編號在 `data/human.json`
- 同站相關實測：[用 SkillSpector 掃描 Claude Code skill](/blog/nvidia-skillspector-claude-code-skill-scan/)、[另一個 skill 的 A/B 測試](/blog/claude-code-i-have-adhd-skill-ab-test/)
