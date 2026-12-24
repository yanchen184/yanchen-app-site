> **懶人包**
> - 我們抓下 OpenRouter 上 9 個 AI 工具從 2026 年 1 月到 12 月的每週用量，重畫了一次排名，想知道 Hermes Agent 是怎麼爬上來的。
> - 它在 5 月 4 日那週登上這 9 個工具的第一名，連續 24 週。11 月 30 日那週起被 Claude Code 超過，現在是第 2。
> - 用量大不等於花的錢多。依公開牌價估算，Hermes 用的模型平均每百萬輸入 token 約 0.15 美元，Claude Code 約 0.90 美元，差 6 倍。
> - 這份榜單只算經過 OpenRouter 的流量。拿它選工具之前，先看文末的三個檢查。

「某某工具衝上排行榜第一」的消息很多，但榜單到底在量什麼，很少有人打開來看。

我們把 OpenRouter 各應用頁背後的每週數據抓下來，自己排名、畫圖，再把模型組合對上價格。結果是：Hermes Agent 確實當了大約半年的第一名，不過它的用量有很大一部分來自很便宜的模型。

以下數據都在 2026-12-24 擷取。

## OpenRouter 的排行榜在量什麼？

OpenRouter 是一個模型轉接站：開發者用同一把金鑰，就能呼叫很多家的模型。工具如果願意表明身分，OpenRouter 就會把它的用量記在名下，公開成排行榜。

排名的單位是 **token**，也就是模型讀進去和寫出來的文字量。所以它量的是「經過這個轉接站的文字量」，沒有直接告訴你：

- 有多少人在用。
- 花了多少錢。
- 直接連原廠、用月費方案或跑本機模型的用量。

第三點對 Claude Code 影響很大。它可以用 Anthropic 的方案直接登入，那些用量不會出現在這裡。

## Hermes Agent 是什麼時候衝上來的？

Hermes Agent 是 Nous Research 做的開源 AI 助理，可以裝在自己的電腦或伺服器，從終端機或通訊軟體跟它說話。它在 OpenRouter 的應用頁建立於 2026 年 3 月 12 日。

![四個 AI 工具在 OpenRouter 的每週 token 用量，Hermes Agent 在 2026 年 5 月登上第一](/images/blog/hermes-agent-academic/ranking/weekly-tokens.png)

| 週（週一起算） | Hermes 在 9 個工具中的名次 | 發生什麼事 |
|---|---|---|
| 4 月 6 日 | 第 3 | 應用頁建立不到一個月 |
| 5 月 4 日 | **第 1** | 超過正在下滑的 OpenClaw |
| 5 月 4 日～10 月 12 日 | 第 1 | 連續 24 週 |
| 10 月 19 日 | 第 2 | Claude Code 12.66 兆，Hermes 12.45 兆 |
| 10 月 26 日～11 月 23 日 | 第 1 | 又拿回來 5 週 |
| 11 月 30 日起 | 第 2 | Claude Code 在 12 月 7 日那週衝到 20.74 兆 |
| 12 月 14 日 | 第 2 | Claude Code 15.88 兆、Hermes 14.71 兆、pi 13.75 兆 |

「第幾名」會隨你看的時間長短改變。12 月 24 日當天的單日榜，Hermes 是第 1（2.11 兆）。拉長到應用頁的熱門榜，Claude Code 是 65.6 兆，Hermes 是 56.7 兆，變成第 2。引用排名的時候，要一起寫出是哪一天、哪一種榜。

可以自己操作的[互動圖表](/images/blog/hermes-agent-academic/ranking/index.html)和[每週原始數字（CSV）](/images/blog/hermes-agent-academic/ranking/weekly-tokens.csv)都放在網站上。

## 它為什麼會衝上來？

我們先說能從數據看到的，再說只能猜的。

**看得到的：接在 OpenClaw 後面。** OpenClaw 在 3 月底達到每週 5.53 兆的高點，接著一路下降，Hermes 在同一段時間往上。Hermes 的官方說明裡，也有一整段教人把 OpenClaw 的設定、記憶和技能搬過來，指令是 `hermes import-agent openclaw`。

**看得到的：用的模型很便宜。** 最近四週，它的用量組成是這樣：

| 模型 | 佔 Hermes 用量 |
|---|---|
| DeepSeek V4 與 V4.1 Flash 各版本 | 約 43.6% |
| Upstage Solar Mini 4.5 | 10.8% |
| 騰訊 HY4 Flash | 4.5% |
| MiniMax M3.1 Flash | 4.4% |
| GLM 5.3 Flash | 4.1% |
| 沒有列名的其他模型 | 20.9% |

前幾名幾乎都是主打便宜、快速的小型模型。我們的推測是，單價低，才捨得讓助理整天掛著跑排程、收訊息，文字量就跟著變大。數據只能證明模型便宜，證明不了使用者怎麼用。

**只能猜的：使用者搬家。** 兩條線一上一下，不能證明是同一批人。要確認，得有使用者層級的資料，OpenRouter 沒有公開。

## 用量第二，花的錢也是第二嗎？

很可能不是。我們把四個工具最近四週的模型組合，對上 OpenRouter 公開的輸入價格，算出加權平均：

| 工具 | 四週用量 | 平均輸入牌價（每百萬 token） | 對得到價格的用量 |
|---|---|---|---|
| Claude Code | 61.8 兆 | **0.903 美元** | 90.9% |
| pi | 37.2 兆 | 0.469 美元 | 81.3% |
| OpenClaw | 6.9 兆 | 0.150 美元 | 76.6% |
| Hermes Agent | 52.2 兆 | **0.147 美元** | 75.8% |

Hermes 的用量是 Claude Code 的 84%，平均單價卻只有六分之一左右。差別在模型：Claude Code 有 32.5% 的用量是 Anthropic 自家模型，Hermes 的前四大廠商裡沒有 Anthropic。

意外的是，Claude Code 也有 46.4% 的用量是 DeepSeek。也就是說，在 OpenRouter 上，將近一半的 Claude Code 用量是拿它的介面去接別家的便宜模型。

這是估算，不是帳單。我們用的是查詢當天的牌價，沒有算快取折扣，也沒有把輸出價格分開，對不到價格的模型就排除。[計算結果](/images/blog/hermes-agent-academic/ranking/app-price-mix.csv)和[程式](/images/blog/hermes-agent-academic/ranking/cost.py)都可以下載。

## 我們怎麼抓到這些數字？

OpenRouter 的應用頁把圖表資料直接寫在網頁原始碼裡，不用登入。步驟是：

1. 存下 9 個工具的應用頁 HTML。
2. 找到 `"weekly"` 開頭的那段 JSON，每一筆是一週，裡面有各模型的 token 數。
3. 把同一週的模型加總，9 個工具一起排名。
4. 從公開的 `https://openrouter.ai/api/v1/models` 取得價格，用模型名稱對上。

有兩個地方容易做錯：

- **最後一週還沒過完。** 直接畫進去，每條線都會在最後往下掉，看起來像大家同時衰退。我們把不完整的那週拿掉了。
- **模型有兩種名稱。** 價格表的主要名稱和用量裡的名稱不一定一樣，要同時比對 `id` 和 `canonical_slug`，不然會有一大塊用量對不到價格。

## 看排行榜選工具，要先檢查什麼？

1. **看單位。** 是 token、使用者還是金額？三個答案可能完全不同。
2. **看時間範圍。** 同一天，Hermes 在單日榜是第 1，在比較長的榜是第 2。
3. **看誰沒被算進去。** 直連原廠和本機模型的用量，這裡都看不到。

排行榜適合用來發現「有哪些工具值得試」。要不要採用，還是得拿自己的工作跑一次。我們也這樣做了，過程寫在 [Hermes Agent 新手實測](https://yanchen.app/blog/hermes-agent-intro/)。

這次的限制：只比較了我們挑的 9 個工具，不是 OpenRouter 上的全部。數據是平台自己公布的，我們沒辦法從外部稽核。

公司在選 AI 工具、想先用數據和小實驗把候選名單縮小，可以看[我們的合作方式](https://yanchen.app/services/)。

## 研究起點與來源

- [OpenRouter 應用排行榜](https://openrouter.ai/apps)與 [Hermes Agent 應用頁](https://openrouter.ai/apps/hermes-agent)（2026-12-24 擷取）。
- [OpenRouter 模型清單 API](https://openrouter.ai/api/v1/models)（2026-12-24 擷取價格）。
- [NousResearch/hermes-agent](https://github.com/NousResearch/hermes-agent)，2026-12-24 查詢時約 27.6 萬顆星；搬家指令出自它的 README。
