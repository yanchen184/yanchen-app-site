> **懶人包**
> - 我們想知道 Karpathy 提出的 LLM Wiki（讓 LLM 先把資料整理成 markdown 知識庫，之後查 wiki 回答）是不是真的比 RAG 省 token，所以照他的做法實際建了一份 wiki，跟三種常見做法比。
> - 驗證方式：24 篇部落格文章、10 題（5 題事實題＋5 題跨文章綜合題），Claude Opus 5.5 每種做法每題跑 3 次，共 120 次回答，由 Opus 5.5 對照標準答案逐點評分。
> - 答對率：讀 wiki 的 agent 和直接搜原文的 agent 同為 0.983，全文塞進 prompt 0.975，BM25 RAG 0.824；RAG 的綜合題只拿 0.648，寫錯 10 個事實。
> - 每題成本：讀 wiki 平均 $0.139，是 RAG（$0.0385）的 3.6 倍，也比直接搜原文（$0.101）貴 38%。input token 中位數是讀 wiki 56,750、RAG 8,437、搜原文 27,673。
> - 建 wiki 本身花了 $15.37、46 分鐘，而且每多一篇越貴：第 1 篇 $0.23，第 24 篇 $0.81。在 24 篇這個規模，LLM Wiki 沒有省到 token。

Karpathy 在 2026 年 4 月用一份 gist 描述了 LLM Wiki 的做法，中文圈流傳的說法常是「改用 LLM Wiki 可以省下大部分 token」。我們沒有再寫一篇概念介紹，而是把 24 篇自己的文章交給 Claude Opus 5.5 照 schema 編成 67 頁的 wiki，再用 10 題、120 次回答，跟 RAG、全文塞 prompt、直接搜原文三種做法比答對率和成本。結果在這個規模，讀 wiki 比 RAG 準（0.983 對 0.824），但每題成本是 RAG 的 3.6 倍；跟直接搜原文比，答對率相同，每題貴 38%。另外還要先付 $15.37 的建置費。

<img src="/images/blog/karpathy-llm-wiki/wiki-vs-rag-chart.png" alt="LLM Wiki 與 RAG 對照：綜合題得分 RAG 0.65、搜原文 0.97、讀 wiki 0.97、全文 0.95；每題平均成本 RAG $0.038、搜原文 $0.101、讀 wiki $0.139、全文 $0.466" style="border-radius: 8px; margin: 1rem 0; width: 100%;" />

## 📌 目錄

1. [LLM Wiki 在做什麼](#llm-wiki-在做什麼)
2. [實驗怎麼設計](#實驗怎麼設計)
3. [結果一：答對率，只有 RAG 掉分](#結果一答對率只有-rag-掉分)
4. [結果二：token 與成本，wiki 沒有比較省](#結果二token-與成本wiki-沒有比較省)
5. [結果三：建 wiki 的成本會越來越高](#結果三建-wiki-的成本會越來越高)
6. [agent 實際怎麼讀 wiki](#agent-實際怎麼讀-wiki)
7. [什麼情況 LLM Wiki 才划算](#什麼情況-llm-wiki-才划算)
8. [這次實驗的限制](#這次實驗的限制)
9. [自己重跑](#自己重跑)
10. [常見問題](#常見問題)

## LLM Wiki 在做什麼

RAG 是每次提問時，從原始文件裡找出幾段相關內容交給模型。LLM Wiki 把整理工作提前做：每加入一份新資料，就讓 LLM 讀它，再更新一個 markdown 知識庫。知識庫裡有來源摘要頁、工具與人物頁、概念頁、跨來源的綜合頁，加上一份總目錄 `index.md` 和 ingest 紀錄 `log.md`。之後回答問題時，模型先讀目錄，再讀相關頁。

這個做法的主張是：整理只做一次，之後每次提問都讀整理過的頁，不用再翻原文。所以它應該比較省 token，綜合題也應該答得比較好。這兩點都可以量，我們就去量。

我們用的 schema 放在 [wiki-schema-CLAUDE.md](/images/blog/karpathy-llm-wiki/bench/wiki-schema-CLAUDE.md)，照 Karpathy 描述的三層結構寫成：

| 層 | 位置 | 誰寫 |
|---|---|---|
| 原始資料 | `sources/` | 人放進去，LLM 只讀不改 |
| 知識庫 | `wiki/index.md`、`wiki/log.md`、`wiki/sources/`、`wiki/entities/`、`wiki/concepts/`、`wiki/synthesis/` | LLM 每次 ingest 時更新 |
| 規則 | `CLAUDE.md` | 人寫，規定頁面格式、何時開新頁、矛盾怎麼記 |

schema 裡有三條規則會影響成本：每頁要有 frontmatter（type、sources、updated、confidence）；一個工具或概念被 2 份以上來源提到才開專屬頁；新舊說法衝突時不覆蓋，加一段「矛盾」註記。

## 實驗怎麼設計

**資料**：我們部落格上 24 篇 Claude Code、agent 工具相關的文章，共 201,701 字。文章清單是 [corpus100.json](/images/blog/karpathy-llm-wiki/bench/corpus100.json) 的前 24 個 slug。

**建 wiki**：用 `claude -p`（Claude Opus 5.5）一篇一篇 ingest，每篇開一個新 session，只給 Read、Write、Edit、Glob、Grep 工具，系統提示放上面的 schema。24 篇做完得到 67 頁：24 頁來源摘要、20 頁工具與人物、14 頁概念、7 頁綜合，加上 index 和 log。完整 wiki 在 [wiki-snap-024.zip](/images/blog/karpathy-llm-wiki/bench/wiki-snap-024.zip)。

**題目**：10 題，由 Opus 5.5 從文章出題並附上原文證據句，我們逐題檢查證據句確實出現在原文。

| 類型 | 題數 | 例子 |
|---|---|---|
| 事實題 | 5 | codex-plugin-cc 的 review gate Stop hook timeout 是多少秒？（答案：900 秒） |
| 綜合題 | 5 | 讓 Claude 讀平面圖再用 three.js 建 3D，乾淨圖、建案風格圖、門窗高度三種情況各自準確度多少？（答案要合併 2 篇文章） |

**四種回答方式**，都是 Claude Opus 5.5、同一句回答指示：

| 做法 | 模型拿到什麼 | 工具 |
|---|---|---|
| BM25 RAG | 24 篇切成 800 字一段，取分數最高的 8 段 | 無 |
| 全文塞 prompt | 24 篇全文 | 無 |
| Agent 搜原文 | 資料夾裡的 24 篇原文 | Read、Grep、Glob |
| Agent 讀 wiki | 資料夾裡的 67 頁 wiki | Read、Grep、Glob |

每種做法每題跑 3 次，共 120 次。評分由另一個 Opus 5.5 對照標準答案：事實題對就 1 分；綜合題按標準答案的要點計分，數字寫錯的要點不算，並列出和標準答案矛盾的具體事實。成本、token、時間都取自 `claude -p` 的 stream-json 輸出。

## 結果一：答對率，只有 RAG 掉分

| 做法 | 總分 | 事實題 | 綜合題 | 寫錯的事實 |
|---|---|---|---|---|
| BM25 RAG | 0.824 | 1.000 | 0.648 | 10 |
| Agent 搜原文 | 0.983 | 1.000 | 0.967 | 3 |
| Agent 讀 wiki | 0.983 | 1.000 | 0.967 | 1 |
| 全文塞 prompt | 0.975 | 1.000 | 0.950 | 2 |

事實題四種做法都是 15 次全對，差別全在綜合題。

RAG 掉分最多的是第 5 題：要合併「學術改寫 skill 實測」和「醫療用藥建議 agent」兩篇文章，各自說出模型加料或算錯的狀況和解法。BM25 取回的 8 段裡，4 段來自醫療那篇，學術改寫那篇只有 1 段，另外 3 段來自無關的文章。3 次回答平均只拿 0.22 分。綜合題的關鍵字常集中在其中一篇，固定取 8 段時，另一篇就被擠掉了。

讀 wiki 和搜原文的總分相同。讀 wiki 寫錯的事實比較少（1 個對 3 個），但 30 次回答裡只差 2 個，不足以說 wiki 比較準。

## 結果二：token 與成本，wiki 沒有比較省

| 做法 | input token 中位數 | 每題平均成本 | 時間中位數 |
|---|---|---|---|
| BM25 RAG | 8,437 | $0.0385 | 10.9 秒 |
| Agent 搜原文 | 27,673 | $0.1007 | 19.4 秒 |
| Agent 讀 wiki | 56,750 | $0.1388 | 17.1 秒 |
| 全文塞 prompt | 158,151 | $0.4661 | 15.7 秒 |

讀 wiki 的每題平均成本是 RAG 的 3.6 倍，比搜原文貴 38%。把讀 wiki 和搜原文拆成兩種題型比，差距在綜合題：

| 題型 | 搜原文 input token | 讀 wiki input token | 搜原文成本 | 讀 wiki 成本 |
|---|---|---|---|---|
| 事實題 | 13,158 | 15,734 | $0.0302 | $0.0405 |
| 綜合題 | 33,962 | 96,079 | $0.1711 | $0.2370 |

綜合題讀 wiki 要讀進 96,079 個 input token，是搜原文的 2.8 倍；回合數中位數 10 對 5，工具呼叫 8 對 4。原因在下一節：wiki 頁之間互相連結，agent 讀了一頁會再跟著連結讀別頁，還有不少次讀錯路徑。

全文塞 prompt 的平均成本 $0.466 主要來自每題第一次呼叫：第一次約 $1.26，之後 prompt cache 命中，每次降到約 $0.03–0.08。全部 30 次的成本中位數是 $0.077。同一批文件會被連續問很多次時，全文塞 prompt 不一定最貴；但文件一多超過 context 上限，這個做法就不能用了。

## 結果三：建 wiki 的成本會越來越高

24 篇 ingest 總共花 $15.37、2,793 秒（約 46 分鐘），模型輸出 308,548 個 token，每篇的回合數中位數是 31。逐篇記錄在 [ingest-log-24.csv](/images/blog/karpathy-llm-wiki/bench/ingest-log-24.csv)。

| 範圍 | 成本 |
|---|---|
| 第 1 篇 | $0.23 |
| 第 1–12 篇 | $5.53 |
| 第 13–24 篇 | $9.84 |
| 第 24 篇 | $0.81 |

後 12 篇比前 12 篇貴 78%。原因是 schema 要求每次 ingest 都先讀 `index.md` 和相關的既有頁，再更新它們；wiki 越大，每次要讀、要改的頁越多。24 篇時 `index.md` 已經有 14,577 字，整份 wiki 218,991 字，比 24 篇原文的 201,701 字還多。

我們繼續 ingest 到 50 篇，第 25 篇就花了 $1.40、60 個回合，第 25–50 篇平均每篇 $1.12，50 篇共 $44.47。50 篇規模的建庫與查詢數字寫在 [LLM Wiki 實作篇](/blog/llm-wiki-claude-code-obsidian-setup)。

## agent 實際怎麼讀 wiki

我們把讀 wiki 那 30 次回答的工具呼叫逐筆拉出來，看到兩件事。

**事實題幾乎沒有用到 wiki 的結構。** 15 次事實題共 20 次工具呼叫，其中 16 次是 Grep 或 Glob，直接在 wiki 資料夾搜關鍵字，Read 只有 4 次。例如 timeout 那題，agent 第一步就在 `wiki/` 搜 `stop-review-gate|review gate|timeout`，搜到就答。這和搜原文的做法一樣，只是搜的對象換成 wiki。

**綜合題有 35% 的 Read 讀錯路徑。** 15 次綜合題共 101 次 Read，其中 35 次讀的檔案不存在。schema 規定頁內用 `[[頁名]]` 連結，但頁名不帶資料夾。agent 看到 `[[floor-plan-to-json-modeling]]`，就去讀 `wiki/floor-plan-to-json-modeling.md`；實際檔案在 `wiki/concepts/` 底下，讀失敗後只好再找一次。每次讀錯就多一個回合，這是綜合題回合數翻倍的原因之一。

要用這個 schema，可以把連結寫成含資料夾的 `[[concepts/floor-plan-to-json-modeling]]`，或在 `index.md` 每行寫出完整路徑。我們後來補測了第一種：用腳本把 67 頁裡 514 條連結改成含資料夾，同樣 10 題各跑 3 次。綜合題讀錯路徑從 35 次降到 0，Read 從 101 次降到 68 次，輸入 token 中位數從 96,079 降到 75,005，每題成本從 $0.237 降到 $0.214。但仍比 agent 直接搜原文貴（$0.171），綜合題得分則從 0.967 掉到 0.928。細節在 [LLM Wiki 實作篇](/blog/llm-wiki-claude-code-obsidian-setup)。

## 什麼情況 LLM Wiki 才划算

用這次的數字算回收點：

- **對全文塞 prompt**：讀 wiki 每題省 $0.466 − $0.139 = $0.327，$15.37 的建置費要問 47 題才回本。這還沒算全文塞 prompt 的 cache 折扣，實際要更多題。
- **對 agent 搜原文**：讀 wiki 每題反而多花 $0.038，在 24 篇的規模回不了本。
- **對 RAG**：讀 wiki 每題多花 $0.100，回不了本，換到的是綜合題 0.967 對 0.648。如果你的問題大多是查單一事實，RAG 就夠了。

所以在這個規模，「LLM Wiki 省 token」不成立。它可能划算的情況有兩種：文件量大到 agent 搜原文時一次搜出太多結果；或你本來就想要一份人看得懂、會記錄矛盾的整理筆記，token 只是附帶成本。第一種要更大的規模才量得到。我們在實作篇測到 50 篇，事實題讀 wiki 每題 $0.061、搜原文 $0.038，到這個規模還沒出現反轉。

## 這次實驗的限制

- 只有 24 篇，而且都是同一個部落格、主題相近的文章。主題分散或文件數上千時，結果可能不同。
- 只有 10 題，每題 3 次。事實題四種做法都滿分，表示這些題目對這個規模太簡單，分不出高下。
- wiki 只建了一次。同一份 schema 再建一次，頁數和結構可能不同，建置成本也會有變異。
- 出題、回答、評分都是 Claude Opus 5.5。我們檢查過每題的證據句確實在原文裡，但評分沒有人工複核。
- 成本是 `claude -p` 回報的 `total_cost_usd`，用的是 API 計價。用訂閱方案的人，實際消耗的是用量額度，不是這些金額。

## 自己重跑

需要 Python 3 和已登入的 Claude Code CLI。

| 檔案 | 用途 |
|---|---|
| [dump.py](/images/blog/karpathy-llm-wiki/bench/dump.py) | 從 Firestore 匯出文章到 `all/`，要設 `FIRESTORE_API_KEY` |
| [corpus100.json](/images/blog/karpathy-llm-wiki/bench/corpus100.json) | 文章順序，這篇用前 24 篇 |
| [wiki-schema-CLAUDE.md](/images/blog/karpathy-llm-wiki/bench/wiki-schema-CLAUDE.md) | wiki schema，放到 `kit/CLAUDE.md` |
| [ingest.py](/images/blog/karpathy-llm-wiki/bench/ingest.py) | 逐篇 ingest，`python ingest.py 24` |
| [gen_q.py](/images/blog/karpathy-llm-wiki/bench/gen_q.py)、[q-a91.json](/images/blog/karpathy-llm-wiki/bench/q-a91.json) | 出題腳本與這次用的 10 題 |
| [query.py](/images/blog/karpathy-llm-wiki/bench/query.py) | 回答，例如 `python query.py rag q-a91.json 24 3` |
| [judge.py](/images/blog/karpathy-llm-wiki/bench/judge.py)、[aggregate.py](/images/blog/karpathy-llm-wiki/bench/aggregate.py) | 評分與彙總 |
| [results-q-a91.csv](/images/blog/karpathy-llm-wiki/bench/results-q-a91.csv)、[summary-q-a91.json](/images/blog/karpathy-llm-wiki/bench/summary-q-a91.json) | 120 次回答的逐筆結果與彙總 |
| [runs.zip](/images/blog/karpathy-llm-wiki/bench/runs.zip) | 每次回答的完整答案、用量、工具呼叫、評分 |
| [wiki-snap-024.zip](/images/blog/karpathy-llm-wiki/bench/wiki-snap-024.zip) | 24 篇建出的 67 頁 wiki |
| [chart.py](/images/blog/karpathy-llm-wiki/bench/chart.py) | 本文的圖 |

## 常見問題

**LLM Wiki 真的比 RAG 省 token 嗎？**
在我們 24 篇文件的實測裡沒有。讀 wiki 每題平均 $0.139，是 BM25 RAG（$0.0385）的 3.6 倍，也比直接讓 agent 搜原文（$0.101）貴 38%。wiki 只比把全文塞進 prompt 便宜，而且要先花 $15.37 建置。

**LLM Wiki 的綜合題答得比較好嗎？**
比 RAG 好，和直接搜原文一樣。綜合題讀 wiki 拿 0.967，搜原文也是 0.967，RAG 只有 0.648。RAG 的問題是固定取 8 段，其中一篇文章的內容常被擠掉。

**建一份 LLM Wiki 要花多少？**
我們用 Claude Opus 5.5 ingest 24 篇文章，共 $15.37、約 46 分鐘。每篇越來越貴，第 1 篇 $0.23，第 24 篇 $0.81，第 25 篇 $1.40，因為每次都要讀並更新越來越多既有頁。

**用 LLM Wiki 要注意什麼？**
連結寫法。schema 用不帶資料夾的 `[[頁名]]` 時，agent 在綜合題有 35% 的 Read 讀到不存在的路徑，多花回合。連結請帶資料夾，或在 index 寫完整路徑。

## 研究起點、來源與延伸資源

- 這篇原本是 LLM Wiki 的概念介紹與使用心得。2026-12 我們改成實測：拿掉舊文裡沒有附資料的數字，換成這次可以重跑的 120 次回答。
- <a href="https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f" rel="nofollow">Karpathy 的 llm-wiki gist</a>：2026-04-04 建立，頁面顯示 5,000+ stars、5,000+ forks（2026-12-24 查詢，頁面最多只顯示到 5,000+）
- <a href="https://www.mindstudio.ai/blog/karpathy-llm-wiki-pattern-cut-claude-token-usage-95-percent" rel="nofollow">MindStudio：LLM Wiki 讓 Claude token 降 95% 的案例</a>：383 個檔案加 100 場會議逐字稿的規模，文中沒有附可重跑的資料；我們在 24 篇的規模沒有看到同樣的方向。
- 社群實作：<a href="https://github.com/Ar9av/obsidian-wiki" rel="nofollow">Ar9av/obsidian-wiki</a>、<a href="https://github.com/sdyckjq-lab/llm-wiki-skill" rel="nofollow">sdyckjq-lab/llm-wiki-skill</a>、<a href="https://github.com/kfchou/wiki-skills" rel="nofollow">kfchou/wiki-skills</a>
- 同一系列：[Karpathy 的 CLAUDE.md 四條規則對照實驗](/blog/karpathy-claude-skills)、[LLM Wiki 實作篇](/blog/llm-wiki-claude-code-obsidian-setup)

如果你的團隊正在決定內部文件要用 RAG、LLM Wiki 還是直接讓 agent 搜，我們可以用你們自己的文件和問題跑一輪同樣的對照，留下能重跑的評測腳本，[看看合作方式](https://yanchen.app/services/)。
