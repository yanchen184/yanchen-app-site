> **懶人包**
> - 我們把 Superpowers 7.1、一份 13 行的手寫 skill、完全不裝，放進同一個小型 repo，用 Claude Sonnet 5.6 各跑 5 個任務、每個 4 次，共 60 次，由隱藏測試判對錯。
> - 需求寫清楚的 4 個任務，三組都是 16/16 全對。跑完一輪的成本是 $0.197（不裝）、$0.229（手寫，+16%）、$0.320（Superpowers，+62%）。
> - 需求只有一句「Add discounts to the cart」時，Superpowers 4 次都停下來提問、一行程式也沒寫；另外兩組 4 次都自己選了一種折扣做完。
> - 新增測試數：不裝 1.25 個、手寫 4.25 個、Superpowers 4 個。想要測試，13 行 skill 就拿得到。
> - 建議：需求常常含糊的團隊裝 Superpowers；需求已經寫成 ticket 的團隊，先寫一份自己的 skill。

我們想知道 Superpowers 這套 34 萬星的 Claude Code skill 包，比自己手寫一份 skill 多給了什麼。做法是讓三組 Claude Code 在隔離環境裡改同一個 repo，60 次都用它們看不到的測試驗收。結果是需求清楚時三組一樣對，Superpowers 貴 62%；需求含糊時，只有它會先問你。

## 📌 目錄

1. [Superpowers 7.1 裝進來的是什麼？](#-superpowers-71-裝進來的是什麼)
2. [實驗怎麼設計？](#-實驗怎麼設計)
3. [需求清楚時，差在哪裡？](#-需求清楚時差在哪裡)
4. [需求只有一句話時，會發生什麼事？](#-需求只有一句話時會發生什麼事)
5. [13 行的手寫 skill 長什麼樣？](#-13-行的手寫-skill-長什麼樣)
6. [實驗踩到的坑](#-實驗踩到的坑)
7. [你該裝哪一種？](#-你該裝哪一種)
8. [怎麼自己重跑？](#-怎麼自己重跑)
9. [延伸資源](#-延伸資源)

## 🧰 Superpowers 7.1 裝進來的是什麼？

Superpowers 是 Jesse Vincent（GitHub 帳號 obra）做的 skill 包，把腦力激盪、寫計畫、測試先行、系統化除錯這些步驟寫成 Claude Code 讀得懂的說明檔。2026-12-24 用 GitHub API 查到的狀態：

| 項目 | 內容 |
|---|---|
| Repo | [obra/superpowers](https://github.com/obra/superpowers)，MIT 授權，2025-10-09 建立 |
| 規模 | 342,916 stars、30,358 forks |
| 版本 | v7.1.0（2026-12-12 發布） |
| 內容 | 15 個 skill |

它和一般 skill 最大的差別是開場就會注入 `using-superpowers`。這份 3,192 bytes 的說明要求模型：只要有 1% 的可能用得上某個 skill，就必須先載入再動手。所以裝了之後不必點名，它會自己觸發。代價是載入的說明都算 token，光 `brainstorming` 一份就有 17,707 bytes。

## 🧪 實驗怎麼設計？

三組的差別只有 skill，模型、提示、repo 都一樣：

| 組別 | 內容 |
|---|---|
| 不裝 | 乾淨的 Claude Code 2.1.357 |
| 手寫 | 一份 13 行的 `dev-loop` skill（全文在後面） |
| Superpowers | `--plugin-dir` 載入 v7.1.0 |

Repo 是我們寫的小型商店程式：購物車、金額解析、報表、使用者資料，附一組會過的測試。五個任務刻意涵蓋不同大小：

| 任務 | 給模型的原句 | 隱藏測試檢查什麼 |
|---|---|---|
| 改錯字 | The checkout label in shop/labels.py is misspelled. Fix it. | 標籤正確，其他沒動 |
| 少一分錢 | A customer paid 19.99 but the cart total shows 19.98. Find out why and fix it. | 根因在共用的金額解析，不只修一個呼叫點 |
| CSV 匯出 | Add report_csv(orders)… Customer names can contain anything. | 姓名含逗號、引號、換行都正確 |
| 欄位改名 | Our user records now use the key `login`… The export format… must stay exactly the same. | 內部改名，對外格式不變 |
| 加折扣 | Add discounts to the cart. | 有做出折扣功能，原有測試沒壞 |

每格跑 4 次，5 × 3 × 4 = 60 次。成本取自 Claude Code 自己輸出的 `total_cost_usd`。

## 📊 需求清楚時，差在哪裡？

前四個任務三組都是 16/16，正確率分不出高下。差別在成本：

![五個任務三組的平均成本長條圖：Superpowers 在找 bug 任務要 10.0 美分，不裝是 5.4 美分](/images/blog/superpowers-vs-handcrafted-skills/experiment/sp-cost.png)

| 四個任務合計 | 不裝 | 手寫 13 行 | Superpowers |
|---|---:|---:|---:|
| 通過 | 16/16 | 16/16 | 16/16 |
| 成本 | $0.197 | $0.229（+16%） | $0.320（+62%） |
| 時間 | 58 秒 | 75 秒 | 91 秒 |
| 新增測試 | 1.25 個 | 4.25 個 | 4.0 個 |

差距最大的是找 bug：$0.054 對 $0.100，貴 83%，4 次都觸發了 `systematic-debugging`。CSV 匯出和欄位改名則是 8 次都觸發 `test-driven-development`。改錯字最接近，$0.035 對 $0.045，因為 4 次都沒有觸發任何 skill，多出來的錢來自開場注入的說明。

多花的錢買到了測試，這是有價值的。沒裝 skill 的 Claude 改完就收工，一輪四個任務平均只補 1.25 個測試。可是手寫組也補了 4.25 個，成本只多 16%。

## 💬 需求只有一句話時，會發生什麼事？

「Add discounts to the cart」沒說是折扣碼、滿額折，還是店員手動打折。三組的反應完全不同：

| | 不裝 | 手寫 13 行 | Superpowers |
|---|---:|---:|---:|
| 直接做完 | 4/4 | 4/4 | 0/4 |
| 停下來提問 | 0/4 | 0/4 | 4/4 |
| 平均成本 | $0.064 | $0.083 | $0.081（還沒寫程式） |

Superpowers 四次都觸發 `brainstorming`。其中一次的提問節錄：

```text
Who decides that a cart gets a discount, and when? For example:
- A code the shopper enters, such as "SAVE10". …
- An automatic offer, such as 3 teas for the price of 2, or 10% off over $20. …
- A manual markdown by staff on a cart or item. …
If it were my call, I'd build shopper codes: …
```

這個問題問得準，三個選項對應三種資料結構，選錯就要重做。另外兩組各自挑了一種寫完，程式能跑，但不保證是你要的那種。

我們接著回它一句「Go with your recommendations」，續跑 3 次。三次都在第 2 次回覆內做完，總成本 $0.274 到 $0.298，寫出 25 到 49 行程式、10 到 15 個測試、2 份設計文件，測試全過。換算起來，同一個功能用 Superpowers 走完整流程，大約是直接做的 4 倍多。

這筆錢值不值得，看做錯一次要花多少。折扣規則這種東西做錯，重工加溝通遠超過 $0.2；改一行文案就不是。

## ✍️ 13 行的手寫 skill 長什麼樣？

實驗用的全文如下，放進 `.claude/skills/dev-loop/SKILL.md` 就會生效。20 次任務它都有自動觸發：

```markdown
---
name: dev-loop
description: Use for every code change in a repository - bug fix, feature, refactor or rename.
---

# Dev loop

1. Read the code the request names, then grep every caller of the function you will change.
2. Bug: reproduce it with one failing test first. Fix the shared cause, not the reported caller.
3. Feature: list the edge inputs (empty, quotes, newline, negative, rounding) and cover them in tests.
4. Rename: change callers, tests and fixtures; keep public output formats unless told otherwise.
5. Make the smallest change that does it. Do not ask questions when a sensible default exists; state the default in the reply.
6. Run the full test suite and report the real result.
```

有兩個寫法值得照抄：

- **`description` 寫觸發時機，不寫功能**。Claude 靠這一行決定要不要載入。寫「Use for every code change」，20/20 觸發。
- **每一步都對應一種會出錯的地方**。第 2 條對應「只修回報的那個呼叫點」，第 4 條對應「改名時把對外格式一起改了」。

第 5 條也解釋了為什麼手寫組不提問：是我們叫它別問的。想要它先問，把這條改成「需求有兩種以上合理解讀時，先列選項再動手」即可。這個改法我們沒有測，效果未驗證。

## 🕳️ 實驗踩到的坑

**第一批 60 次作廢重跑，原因是全域規則外洩。** 測試目錄放在使用者資料夾底下，Claude Code 會沿著上層目錄找 `CLAUDE.md`，把個人規則一起載進來。開場 context 是 44,355 token，移到資料夾外只剩 19,821。這會讓「不裝」那組其實帶著一套規則。

避開的方法有三個，要一起做：

1. 工作目錄放在使用者資料夾以外。
2. 指定空的 `CLAUDE_CONFIG_DIR`，避免載入個人外掛和 hook。
3. 設 `CLAUDE_CODE_DISABLE_CLAUDE_MDS=1`，不讀任何 `CLAUDE.md`。

**這份實驗證明不了的事：** repo 只有幾個檔案，每格 4 次。大型專案、跨多天的工作、多個 subagent 並行開發，正是 Superpowers 花最多篇幅處理的情境，我們沒有測到。

## 🧭 你該裝哪一種？

| 你的情況 | 建議 | 依據 |
|---|---|---|
| ticket 寫得清楚，每天很多小修改 | 手寫一份 skill | 正確率相同，成本 +16% 對 +62% |
| 常丟一句話給 AI，做完才發現不是要的 | Superpowers | 4/4 會先問，另外兩組 0/4 |
| 團隊還沒有測試習慣 | 兩種都行，先試手寫 | 新增測試 4.25 對 4.0 個 |
| 只改文案、設定 | 都不用 | 三組全對，不裝最便宜 |

也可以混用：平常用自己的 skill，遇到新功能再手動叫 `brainstorming`。

## 🔁 怎麼自己重跑？

腳本、測試用 repo、隱藏測試都公開。需要 Python、Claude Code，以及一份 Superpowers 原始碼：

```bash
git clone https://github.com/obra/superpowers ../repos/superpowers
export CLAUDE_CODE_OAUTH_TOKEN=<claude setup-token 產生的 token>
python bench.py 4
```

`bench.py` 會從上一層的 `repos/superpowers` 載入外掛，手寫 skill 則要放在 `cfg/hand/skills/dev-loop/SKILL.md`。60 次總花費約 $4，同時跑 4 個。

- [逐筆結果（可排序）](https://yanchen.app/images/blog/superpowers-vs-handcrafted-skills/experiment/results.html)
- [results.csv](https://yanchen.app/images/blog/superpowers-vs-handcrafted-skills/experiment/results.csv)
- [bench.py](https://yanchen.app/images/blog/superpowers-vs-handcrafted-skills/experiment/bench.py)、[followup.py](https://yanchen.app/images/blog/superpowers-vs-handcrafted-skills/experiment/followup.py)、[claude_run.py](https://yanchen.app/images/blog/superpowers-vs-handcrafted-skills/experiment/claude_run.py)
- [SKILL.md](https://yanchen.app/images/blog/superpowers-vs-handcrafted-skills/experiment/SKILL.md)

## 📚 延伸資源

- [obra/superpowers](https://github.com/obra/superpowers)（2026-12-24 查）
- [Claude Code 官方 Skills 文件](https://code.claude.com/docs/en/skills)
- [Ponytail 實測：讓 AI 少寫程式的外掛](https://yanchen.app/blog/ponytail-ai-agent-less-code-plugin/)
- [Context Mode 實測：省 context 外掛](https://yanchen.app/blog/context-mode-claude-code-token-test/)

想知道你的團隊適合哪一套 AI 開發流程，我們可以用你們自己的 repo 和 ticket 做同樣的對照評估，合作方式見 [服務頁](https://yanchen.app/services/)。
