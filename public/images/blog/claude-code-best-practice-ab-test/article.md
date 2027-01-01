> **懶人包**
> - 想讓 Claude Code 少做錯，**最有效也最便宜的是把它猜不到的規則寫進專案**，例如時區、金額怎麼捨入、命名方式。我們測 6 次全部做對，費用只多 4%。
> - 先規劃、叫它開多個分身、找第二個 Claude 複查，費用變成 1.4 到 3.5 倍，6 次裡沒有一次全對。小任務直接做就好。
> - 不知道自己漏寫什麼，就叫它先提問、不要動手。**問題要看完再回答，不要直接按同意。** 文中有一段提示詞可以照抄。
> - 換任務就開新對話。接在很長的對話後面做，結果沒有更好，費用是 1.64 倍。
> - 這 9 條建議出自 claude-code-best-practice，一份收了 84 條技巧的清單。拿來查功能很好用，照抄前先看日期，有幾條官方已經說可以不用做。

「先規劃再動手」「叫它用 subagents」「找另一個 Claude 複查」，這些 Claude Code 建議看起來都有道理。我想知道的是：照做之後，交出來的程式碼有沒有比較對？多花多少錢？

所以我寫了一個小型訂單系統，準備一份 Claude 看不到的檢查，讓它用不同做法重複做同一件事。

[打開互動對照表](/images/blog/claude-code-best-practice-ab-test/ab-results.html)，可以切換模型、看每一格漏掉什麼，也能換算你一個月會多花多少。

## 所以該怎麼用 Claude Code？照這五步

1. 開工前，先用「不知道漏寫什麼」那一段的提示詞讓 Claude 提問，把問題看完再回答。
2. 把答案裡「以後也適用」的寫進 `docs/` 或 CLAUDE.md，例如時區、捨入方式、事件命名、測試指令。
3. 小任務直接做，不用每次都規劃、複查、開 subagents。
4. 換任務就開新 session。
5. 一定不能錯的規則，改用設定、hook 或測試來擋。

CLAUDE.md 寫多長才划算，我在[另一篇實測](/blog/claude-md-too-long-context-audit/)量過載入成本。想用 hook 把檢查自動化，可以看 [git push 後自動驗部署](/blog/claude-code-hook-auto-verify-deploy/)。複查這件事如果想換一個不同的模型來做，[claudex-loop 實測](/blog/claudex-loop-claude-codex-adversarial-review/)有讓 Codex 審 Claude 計畫的紀錄。

你的團隊也在用 Claude Code，但不確定哪些規則該寫、哪些流程在白花錢？我們可以用你自己的專案做一次同樣的量測，[合作方式在這裡](https://yanchen.app/services/)。

## claude-code-best-practice 是什麼？當目錄查，不要整套照做

[claude-code-best-practice](https://github.com/shanraisshan/claude-code-best-practice) 是 Shayan Rais 整理的 Claude Code 用法大全，MIT 授權，2025 年 10 月 31 日建立。我在 2026 年 12 月 26 日看的時候有 75,979 顆星，當天還有更新。它沒有 release，也不用安裝。

![claude-code-best-practice 的 GitHub 首頁](/images/blog/claude-code-best-practice-ab-test/repo.png)

README 有一區列了 84 條技巧，每條都附出處。我數了一下，41 條標示來自 Claude Code 的作者 Boris Cherny，18 條來自 Anthropic 的 Thariq，其他來自社群和官方文件。

作者自己寫得很清楚：把它當課程讀，不要當成一套 workflow 直接套。它適合拿來查「有哪些功能」和「這句話是誰說的」。它沒有告訴你的是每條建議值多少錢，這就是我補測的部分。

## 怎麼測的？同一個任務，用不同做法各跑 6 次

任務是替訂單系統加優惠券。需求寫明了欄位、函式名稱和錯誤碼，交件後用 25 項隱藏檢查評分，包括折扣順序、付款失敗要還原次數、同時下單不能超用、部分退款要分攤等等。

專案有兩個版本，差別只有一個：有沒有 `docs/` 裡那兩份規則文件。

- 模型是 Sonnet 5.6，再用 Haiku 5.5 重跑一輪，Claude Code 版本 2.1.357。
- 每種做法跑 6 次，每次都是全新的資料夾和全新的 session。
- 我本機的 CLAUDE.md、memory、MCP 全部排除。
- 費用是 Claude Code 回報的 API 等值估算。全部實驗加起來約 34 美元。

## 只有把規則寫下來會全對，其他多半只是多花錢

前 7 條用加優惠券的任務測，Sonnet 5.6，每種 6 次。「直接做」是專案沒有規則文件、也沒有額外指示的基準。

| 做法 | 平均通過（滿分 25） | 全對 | 費用 | 時間 |
|---|---|---|---|---|
| 直接做（基準） | 21.8 | 0/6 | 1.00 倍 | 51 秒 |
| 1. 規則寫進 repo | **25.0** | **6/6** | 1.04 倍 | 52 秒 |
| 1. 規則寫進需求 | **25.0** | **6/6** | 1.47 倍 | 76 秒 |
| 2. 先叫它提問，全照它的預設 | 23.2 | 1/6 | 1.79 倍 | 95 秒 |
| 3. 先進 plan mode | 22.0 | 0/6 | 1.40 倍 | 70 秒 |
| 4. 要求它證明能用 | 22.2 | 0/6 | 1.64 倍 | 88 秒 |
| 5. 叫它用 subagents | 22.7 | 0/6 | 3.49 倍 | 192 秒 |
| 6. 第二個 Claude 複查 | 21.8 | 0/6 | 2.17 倍 | 103 秒 |
| 7. 接在別的任務後面做 | 21.7 | 0/6 | 1.64 倍 | 54 秒 |

第 7 列是反過來測「新任務開新 session」：故意不開新的。

![9 種做法的平均通過項數與費用倍數](/images/blog/claude-code-best-practice-ab-test/ab-chart.png)

另外兩條用小任務測，每組 10 次：

| 建議 | 沒做 | 有做 |
|---|---|---|
| 8. CLAUDE.md 寫明測試指令 | 平均下 3.5 個指令，13.2 秒 | 平均 1.1 個指令，6.5 秒，費用少 39% |
| 9. 用設定關掉 commit 署名 | 10 次都帶 Co-Authored-By | 10 次都沒有 |

第 9 條的原文是「不要寫在 CLAUDE.md，用設定才保證」。我也測了寫在 CLAUDE.md 的版本，同樣 10 次都沒有署名。短檔案裡兩種都有效，但設定不靠模型記得，我還是會選設定。

**所以你該怎麼做：** 先寫規則，再交代任務。CLAUDE.md 至少寫明測試怎麼跑，這一行就讓費用少 39%。

## 複查和規劃沒用，是因為它不知道你沒說的事

看漏掉的項目就懂了。

![每種做法在 25 項檢查的通過次數，紅格集中在第 19、20、22 項](/images/blog/claude-code-best-practice-ab-test/ab-matrix.png)

紅格集中在三項：第 19、20 項是稽核事件，第 22 項是到期時間。其餘檢查幾乎全過，連「同時下單不能超用」這種容易出錯的都沒漏。

**它漏的是專案裡沒寫的事，程式本身寫得沒問題。** 以到期時間為例，沒有規則文件時，它交出來的都是這種寫法：

```javascript
if (coupon.expiresOn && clock().toISOString().slice(0, 10) > coupon.expiresOn) {
```

`toISOString()` 是 UTC。標示 12 月 1 日到期的優惠券，在台灣會用到 12 月 2 日早上 8 點。基準加上第 3 到第 7 條，共 6 種做法、36 次，全部這樣寫。

規劃的 Claude 不知道店在台灣，複查的 Claude 也不知道。它自己寫的測試照樣全綠，因為測試驗的就是它自己的假設。多跑幾輪，補不出沒人告訴它的資訊。

我另外做了一個對照：在有規則文件的專案裡埋 10 個 bug，只說「客服回報金額有時候不對」。Sonnet 直接做就 4 次全部找齊，Haiku 是 4 次裡 3 次找齊。Sonnet 加上規劃、複查或 subagents，結果一樣全對，費用是 1.38 到 3.15 倍。規則在，直接做就夠了。

**所以你該怎麼做：** 它一直做錯同一件事時，不要再加一輪複查，去看是哪條規則沒有寫下來。

## 不知道漏寫什麼，就叫它先問你

這是最實用的一條。repo 裡有個建議是「先讓 Claude 訪問你，再開始做」。我把需求最後一句「直接改檔案，不用問我」換成這段：

```text
先不要改任何檔案。讀完相關程式碼後，把需求和程式碼都沒有交代、
需要我決定的地方列成問題，每題附上你打算採用的預設值。
```

只看提問，兩個模型合計 22 次，**每次都把時區列出來**。其中一次是這樣寫的：

> `expiresOn` 用哪個時區？當天能用嗎？現有日報表是用 UTC 切日期。預設：台灣時間（UTC+8），當天 23:59 前都能用。

接著我只回「全部照你的預設」，沒有給任何新資訊。Sonnet 的到期時間從 36 次全錯，變成 6 次對 5 次。

Haiku 就不同了：它一樣每次都問，預設卻都選 UTC，照單全收還是 6 次全錯。所以**重點是把問題看完，不要直接按同意**。Sonnet 每次提問平均 27 秒、0.08 美元，列出 11 到 15 個問題，讀一遍就知道哪幾條該寫進文件。

稽核事件它就很少主動問，22 次只提到 4 次。提問能補掉一大塊，補不到全部。

想知道專門用來提問的 skill 有沒有更好，可以看 [grill-me 的 87 次實測](/blog/mattpocock-skills-ai-agent-discipline/)：Sonnet 上一句「先問我問題」就能打平，每題都按同意一樣白問。

**所以你該怎麼做：** 需求最後加上那段提示詞，把它列的問題讀一遍。時區、金額、命名這類以後也會用到的答案，寫進專案文件。

## 開多個分身（subagents）有一點用，但很貴

有一點用，只是很貴。6 次用 subagents 的結果都補上了稽核事件，直接做的 6 次都沒有。但它把事件取名 `coupon.redeemed`，專案既有的慣例是 `stock.reserved` 這種格式，所以第 19 項還是沒過。

我的檢查對名稱很嚴格。放寬成「有寫就算」，subagents 組平均會是 23.7 項，代價是 3.49 倍費用和 3.7 倍時間。

官方文件現在的說法也很直接。[Best practices](https://code.claude.com/docs/en/best-practices) 有一張「What you can stop doing」表，列出曾經有用、現在可以放掉的習慣，我把跟這次有關的整理在這裡：

| 官方說可以停止的做法 | 官方給的理由（摘譯） | repo 的對應建議 |
|---|---|---|
| 為了更好的答案而交給 subagent | 同一件事交給 subagent 不會讓答案更好 | 「說 use subagents，投入更多算力」 |
| 用 subagents 保護 context | 用完 context 已經很少是問題，而且會多花 tokens | 「用 subagents 管理 context」 |
| 在 CLAUDE.md 描述架構和檔案配置 | Claude 會自己讀 repo，只寫裡面沒有的 | 沒有直接對應 |

最後一列的「只寫裡面沒有的」，跟我量到的結果一致。官方也保留了三種用途：平行工作、把冗長輸出隔開、獨立複查。

**所以你該怎麼做：** 想要更好的答案，不用開分身。同時做幾件不相干的事，或不想讓一大串輸出塞滿對話，再用它。

## 大型專案和較弱的模型，結論可能不同

- **專案很小。** 只有十幾個檔案，直接做一次不到一分鐘。跨很多模組的大型改動，規劃可能更值得，這次沒有測。
- **複查對較弱的模型有幫助。** Haiku 直接做時 6 次都漏掉報表欄位，複查後補回 5 次，平均從 21.0 升到 21.8。
- **每組只有 6 次。** 21.8 和 22.2 這種差距不要當真，看得出差別的是「每次都對」和「每次都錯」。
- **規則是我寫的，檢查也是我寫的。** 規則寫下來就全對，證明的是它會照做，不代表你的規則寫得夠完整。
- **題目用中文。** Sonnet 會猜台灣時間，很可能是因為需求和商品名稱是中文。

## 想自己比較，先注意這三件事

**對照組被自己的 CLAUDE.md 污染。** 我原本以為 `--setting-sources project` 就能排除個人設定，結果問它看得到什麼，它把我全域 CLAUDE.md 的標題逐條列了出來。後來改用 `claudeMdExcludes` 才乾淨。你要做類似的比較，先問一次「你看得到哪些設定」。

**續接 session 的費用是累計值。** 用 `--resume` 接續時，`total_cost_usd` 會包含前面幾輪。我一開始把兩輪相加，等於重複計算，受影響的組別全部重跑。[官方文件](https://code.claude.com/docs/en/headless)有寫明這點。

**Haiku 進 plan mode 會用到 Sonnet。** 費用紀錄裡同時出現兩個模型，每次從 0.02 美元變成 0.13 美元，是直接做的 6.78 倍。想靠 Haiku 省錢的話要留意。

## 延伸資源

- [互動對照表](/images/blog/claude-code-best-practice-ab-test/ab-results.html)
- [實驗程式、隱藏檢查、原始數據與每次交出的程式碼（zip）](/images/blog/claude-code-best-practice-ab-test/bench.zip)
- [shanraisshan/claude-code-best-practice](https://github.com/shanraisshan/claude-code-best-practice)，我讀的版本是 2026-12-26 的 commit `b2e884c`
- [Claude Code 官方 Best practices](https://code.claude.com/docs/en/best-practices)，2026-12-26 查閱
- 題目來自 [cloudriverisland 在 Threads 整理的每週熱門專案](https://www.threads.com/@cloudriverisland/post/DhWvSFcFZLY)
