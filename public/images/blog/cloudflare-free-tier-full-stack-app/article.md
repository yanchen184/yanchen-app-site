> **懶人包**
> - 個人工具、作品集、活動頁，用 Cloudflare 免費方案就能上線，網頁、後端、資料庫和圖片都放得下。已經有客人在用、停一天會被抱怨的服務，先付每月 5 美元。
> - **最先用完的是通知信**：我們做的「許願牆」，免費一天只能寄 100 封。改成每天彙整寄一封，就不會卡在這裡。
> - 資料庫要加索引。一萬筆資料沒加索引時，首頁打開 250 次就用掉一天的讀取額度，加了可以撐 25 萬次。
> - 公開表單要擋機器人：限制每個人的送出次數，再加人機驗證。我們連打 30 次，25 次被擋。
> - 放網頁的資料夾只放要公開的檔案，不然別人用網址就能打開你的金鑰。
> - 以上都在自己的電腦測過，沒有部署到正式環境。

做好一個小工具，只有自己的電腦能用。想放上網給別人用，又怕每個月要付主機費，或哪天突然收到帳單。

我們用 Cloudflare 免費方案做了一面「許願牆」，訪客可以留言、附圖片。這篇先說免費方案適不適合你，再給能照抄的做法，最後算出哪個額度會先用完。

程式都在本機跑過，環境是 Windows 11、Node 24.22.3、wrangler 4.177.0。我們沒有部署到正式環境，哪些部分沒測到，文末有清單。額度數字是 2026 年 12 月 27 日從官方文件查的。

## 個人工具用免費方案就好，有客人在用就付費

**適合**：個人工具、作品集、活動頁、先上線試水溫的產品。流量小的時候可以是 0 元。

**先付每月 5 美元**：已經有客人在用、停一天就會被抱怨的服務。

**考慮別的方案**：每次請求都要大量計算、需要長時間執行的程式，或是資料量會超過 D1 上限。免費方案單一資料庫最多 500 MB。

## 需要的東西都有免費額度，圖片空間超量會收費

| 需求 | 用什麼 | 免費額度 |
|---|---|---|
| 網頁檔案 | Workers 靜態資產 | 請求不限次數 |
| 後端 API | Workers | 每天 10 萬次請求，每次 10 毫秒 CPU |
| 資料庫 | D1（SQLite） | 每天讀 500 萬列、寫 10 萬列，共 5 GB |
| 圖片與檔案 | R2 | 每月 10 GB，寫 100 萬次、讀 1,000 萬次 |
| 設定與快取 | KV | 每天讀 10 萬次、寫 1,000 次 |
| 延後處理的工作 | Queues | 每天 1 萬次操作 |
| 擋機器人 | Turnstile | 驗證次數不限，最多 20 個元件 |
| AI 模型 | Workers AI | 每天 10,000 Neurons |
| 寄信 | Resend | 每天 100 封，每月 3,000 封 |
| 錯誤追蹤 | Sentry | 每月 5,000 筆錯誤 |

兩件事先知道：

- **網頁和 API 放同一個 Worker 就好。** 舊教學會叫你用 Cloudflare Pages 放網頁。Pages 還能用，但官方文件已經寫明，新的靜態網站和全端專案請從 Workers 開始。
- **R2 要先走一次結帳流程才能開通**，即使用量在免費範圍內。R2 超過免費額度會收費，不會自動停下來。

## 先擋機器人，再碰資料庫

使用者打開網頁，寫下想要的功能，可以附一張圖，送出後所有訪客都看得到。

![許願牆的實際畫面：輸入框、選擇檔案、Turnstile 顯示成功、黃色送出按鈕，下方列出已送出的願望](/images/blog/cloudflare-free-tier-full-stack-app/wish-wall.webp)

紅字「僅用於測試」是 Turnstile 測試金鑰的標記，換成正式金鑰就不會出現。

一次送出會依序經過這些步驟：

```kroki:mermaid
flowchart LR
  A[瀏覽器] --> B[限流]
  B --> C[Turnstile]
  C --> D[檢查內容]
  D --> E[圖片存 R2]
  E --> F[文字存 D1]
  F --> G[通知丟進佇列]
```

便宜的檢查放前面。被擋下的請求不會碰到資料庫，也就不會用掉寫入額度。

## 先在自己的電腦跑起來，不用 Cloudflare 帳號

這一段不需要 Cloudflare 帳號。wrangler 會在你的電腦上模擬資料庫、R2 和佇列。

**1. 建立專案**

```bash
mkdir wish-wall && cd wish-wall
npm init -y
npm pkg set type=module
npm i -D wrangler@4.177.0
npm i @sentry/cloudflare
```

**2. 放進這四個檔案**

| 下載 | 放到 |
|---|---|
| [wrangler.jsonc](/images/blog/cloudflare-free-tier-full-stack-app/lab/wrangler.jsonc) | 專案根目錄 |
| [index.js](/images/blog/cloudflare-free-tier-full-stack-app/lab/index.js) | `src/index.js` |
| [index.html](/images/blog/cloudflare-free-tier-full-stack-app/lab/index.html) | `public/index.html` |
| [0001_init.sql](/images/blog/cloudflare-free-tier-full-stack-app/lab/0001_init.sql) | `migrations/0001_init.sql` |

`wrangler.jsonc` 是整個服務的接線圖。程式裡寫 `env.DB` 就是資料庫，`env.FILES` 就是 R2：

```json
{
  "name": "wish-wall",
  "main": "src/index.js",
  "compatibility_date": "2026-12-17",
  "compatibility_flags": ["nodejs_compat"],
  "assets": {
    "directory": "./public",
    "binding": "ASSETS",
    "run_worker_first": ["/api/*", "/files/*"]
  },
  "d1_databases": [
    {
      "binding": "DB",
      "database_name": "wish-wall",
      "database_id": "local-only",
      "migrations_dir": "migrations"
    }
  ],
  "r2_buckets": [{ "binding": "FILES", "bucket_name": "wish-wall-files" }],
  "ratelimits": [
    {
      "name": "POST_LIMITER",
      "namespace_id": "1001",
      "simple": { "limit": 10, "period": 60 }
    }
  ],
  "queues": {
    "producers": [{ "binding": "JOBS", "queue": "wish-wall-jobs" }],
    "consumers": [{ "queue": "wish-wall-jobs", "max_batch_size": 10, "max_batch_timeout": 2 }]
  }
}
```

**3. 放測試金鑰**

在專案根目錄建立 `.dev.vars`。這是 Turnstile 官方公開的測試金鑰，永遠通過：

```text
TURNSTILE_SECRET=1x0000000000000000000000000000000AA
```

**4. 建表、啟動**

```bash
npx wrangler d1 migrations apply wish-wall --local
npx wrangler dev
```

打開終端機顯示的網址，送出一則願望，列表出現就是成功了。

我們用程式把每條路徑都打過一次：

| 測試 | 結果 |
|---|---|
| 正常送出，附一張 PNG | 201，圖片從 R2 讀回來是 200 |
| 沒帶 Turnstile 驗證碼 | 403 |
| 內容空白、超過 200 字 | 400 |
| 上傳 HTML 檔 | 400 |
| 故意丟錯 | 500，錯誤有送到 Sentry 的接收格式 |
| 送出後的通知 | 佇列一批收到 6 則 |

測試時還發現一個問題。列表快取了 60 秒，所以剛送出的願望不會馬上出現，使用者會以為沒送成功而再按一次。我們的做法是送出成功後，前端直接把那一則加到畫面最上面，快取照留。

**所以你該怎麼做：** 照抄這個服務時，把「送出後先顯示在畫面上」一起帶走，使用者才不會重複送出。

## 通知信最先用完，改成每天彙整寄一封

答案要看每個動作實際花多少。下面以許願牆為例，換算成一天能撐幾次：

| 動作 | 每次花掉 | 免費額度一天撐多少 |
|---|---|---|
| 每則願望寄一封通知信 | 1 封 | **100 則** |
| KV 寫入 | 1 次 | 1,000 次 |
| 每則願望丟一次佇列 | 3 次操作（寫、讀、刪） | 約 3,333 則 |
| 每則願望寫進 D1 | 2 列（資料＋1 個索引） | 50,000 則 |
| 呼叫 API | 1 次請求 | 100,000 次 |
| 從 D1 讀最新 20 筆 | 20 列 | 250,000 次 |

寄信排第一，差距還很大。所以通知不要一則寄一封，改成每天彙整一封。

KV 也很容易算錯。如果把列表放進 KV，每分鐘更新一次，一天就是 1,440 次寫入，超過 1,000 次的上限。許願牆改用 Workers 內建的 Cache API。它的內容不會跨機房同步，每個機房各存一份，拿來放這種列表剛好。

輪詢也要先算。一個開著的分頁每 5 秒問一次 API，一整天是 17,280 次。6 個分頁就會超過 10 萬次。

額度在每天 UTC 零點重置，也就是台灣早上 8 點。

### 額度用完服務會停，圖片空間則開始收費

| 服務 | 用完之後 |
|---|---|
| Workers | 回 1027 錯誤頁，到隔天重置 |
| D1 | 查詢直接回錯誤 |
| KV | 同類操作回錯誤 |
| R2 | 繼續運作，開始收費 |

所以免費方案的風險主要是**服務停擺**，R2 則要留意帳單。要解除 Workers 和 D1 的每日上限，付費方案每月 5 美元起。

**所以你該怎麼做：** 列出你的工具每個動作會寄幾封信、寫幾次資料，對照上面的表算一次。最小的那個數字，就是一天能服務的上限。用到圖片空間的話，上線後要定期看用量。

## 資料庫沒加索引，首頁打開幾百次就用完一天額度

D1 算的是「掃過幾列」，不是「回傳幾列」。我們放一萬列資料，用每次查詢回傳的 `meta.rows_read` 和 `meta.rows_written` 量：

| 操作 | 讀取列數 | 寫入列數 |
|---|---|---|
| 最新 20 筆，沒索引 | 20,000 | 0 |
| 最新 20 筆，有索引 | 20 | 0 |
| 某個人的 100 筆，沒索引 | 10,000 | 0 |
| 某個人的 100 筆，有索引 | 101 | 0 |
| `COUNT(*)` | 10,000 | 0 |
| `LIKE '%關鍵字%'` | 10,000 | 0 |
| 新增 1 列，沒有索引 | 0 | 1 |
| 新增 1 列，1 個索引 | 0 | 2 |
| 新增 1 列，3 個索引 | 0 | 4 |

第一行量到 20,000，是資料筆數的兩倍。照這個數字，首頁被打開 250 次，一天的讀取額度就沒了。這是本機模擬的計數，正式環境請看 D1 後台的 Row Metrics；就算只算一萬列，也只能打開 500 次。

三個原則：

- 會拿來排序或篩選的欄位才加索引。每多一個索引，新增一列就多寫一列。
- 首頁不要即時跑 `COUNT(*)`。總數另外存一個欄位，新增時加一。
- 關鍵字搜尋每次都掃整張表。資料變多後要換全文檢索，或把搜尋搬到別的服務。

想量自己的查詢，可以下載[量測腳本](/images/blog/cloudflare-free-tier-full-stack-app/lab/quota.mjs)和它的[設定檔](/images/blog/cloudflare-free-tier-full-stack-app/lab/quota.wrangler.jsonc)，放在同一個專案裡，把 SQL 換成自己的。

## 公開表單要限制次數，再加人機驗證

**第一層是限流。** 同一個 IP 每分鐘最多送 10 次：

```js
const { success } = await env.POST_LIMITER.limit({ key: ip })
if (!success) return json({ error: '太頻繁了，請一分鐘後再試' }, 429)
```

我們前面已經送了 5 次，接著連打 30 次，結果 5 次成功、25 次回 429，合計剛好 10 次。

正式環境的計數是各地分開算的，文件也寫明是近似值，可能會稍微超過。

**第二層是 Turnstile。** 前端放元件，後端一定要再向 Cloudflare 驗證一次。只放前端元件，別人直接呼叫 API 就繞過去了。官方有三組測試金鑰，我們都打過：

| 測試金鑰 | 結果 |
|---|---|
| `1x000…AA` | 通過 |
| `2x000…AA` | 失敗，`invalid-input-response` |
| `3x000…AA` | 失敗，`timeout-or-duplicate`，模擬驗證碼重複使用 |

**還有一個缺口。** 這兩層都在 Worker 裡執行，被擋下的請求仍然算一次 Workers 請求。有人一直打，10 萬次還是會用完。要在 Worker 之前就擋掉，得在自己的網域上設定 Cloudflare 的 WAF 限流規則。這部分需要正式網域，我們沒有測。

**所以你該怎麼做：** 公開的表單兩層都加。工具只給自己或同事用，可以直接用 Cloudflare Access 在前面加一道登入，不用自己寫會員系統。

## 一般讀寫夠用，自己算密碼會超過免費上限

一般的讀寫夠用。等待資料庫和外部 API 的時間不算 CPU 時間，真正在計算才算。官方文件的數字是：平均每次請求約 2.2 毫秒，有登入驗證或要解析大量資料的，通常要 10 到 20 毫秒。

我們在一台 i9-13900KF 上用 Node 量了幾種工作：

| 工作 | 時間（中位數） |
|---|---|
| 20 筆資料轉成 JSON | 0.01 毫秒 |
| 解析 6.8 MB 的 JSON | 9.73 毫秒 |
| PBKDF2 密碼雜湊，10 萬次 | 24.57 毫秒 |
| PBKDF2 密碼雜湊，60 萬次 | 144.42 毫秒 |

這是我們電腦上的數字，不是 Cloudflare 機房的，但量級很清楚：**自己算密碼雜湊，會超過 10 毫秒**。免費方案上改用 Google 等第三方登入比較穩。登入的實作和額度算法，寫在[用 Workers 架免費後端](/blog/ai-cloudflare-workers-free-backend/)那篇。

**所以你該怎麼做：** 只是讀寫資料，免費方案就夠。需要會員登入，用第三方登入，不要自己算密碼。

## 資料夾放錯首頁會 404，放太多會洩漏金鑰

### 首頁 404，先檢查是不是多包了一層資料夾

我們把網站放在 `dist/my-site/index.html`，靜態目錄設成 `dist`：

| 網址 | 結果 |
|---|---|
| `/` | 404 |
| `/my-site/` | 200 |

靜態目錄要指到 `index.html` 所在的那一層。

### 整個專案資料夾都公開，金鑰就會被看到

我們把靜態目錄設成整個專案資料夾，裡面放了假金鑰，然後用網址去開：

| 網址 | 沒設定 | 加了 `.assetsignore` |
|---|---|---|
| `/.env` | 200，看得到內容 | 404 |
| `/.dev.vars` | 200，看得到內容 | 404 |
| `/.git/config` | 200，看得到內容 | 404 |
| `/config.json` | 200，看得到內容 | 404 |
| `/src/index.js` | 200，看得到內容 | 404 |

這是本機 `wrangler dev` 的結果。最乾淨的做法是另開 `public/`，只放要公開的檔案。真的要共用資料夾時，在靜態目錄裡加一個 `.assetsignore`，格式和 `.gitignore` 一樣：

```text
.*
src
config.json
```

後端用的金鑰一律用 `wrangler secret put` 存，不要寫進前端程式。Turnstile 的 sitekey 本來就是公開的，可以放在網頁裡；secret 不行。

**所以你該怎麼做：** 部署後用網址開一次 `/.env`，確認得到 404。

## 想搬走時，資料庫拿得出來，圖片要另外複製

資料庫拿得出來。D1 底層是 SQLite，一行指令就能匯出成 SQL：

```bash
npx wrangler d1 export wish-wall --local --output backup.sql
```

我們把匯出的檔案直接匯進 Python 內建的 SQLite，7 筆資料、索引都在，完整性檢查回 `ok`。正式環境把 `--local` 換成 `--remote`。

要搬的時候，各部分難度不同：

| 部分 | 搬家難度 |
|---|---|
| 網頁檔案 | 低，放哪都行 |
| D1 資料 | 低，匯出就是標準 SQL |
| R2 圖片 | 中，要另外複製，**D1 的備份裡沒有圖片** |
| 限流、佇列、快取 | 高，這些是 Cloudflare 專用的寫法，要重寫 |

D1 免費方案內建 7 天內任意時間點的還原。超過 7 天就要靠自己定期匯出。

**所以你該怎麼做：** 至少每 7 天匯出一次資料庫，圖片另外備份。

## 部署到正式環境的指令，我們沒有實際執行

這段需要 Cloudflare 帳號。我們確認過這些指令存在，也用 `--dry-run` 打包成功（壓縮後 109.86 KiB），但沒有實際部署。

```bash
npx wrangler login
npx wrangler d1 create wish-wall
npx wrangler r2 bucket create wish-wall-files
npx wrangler queues create wish-wall-jobs
npx wrangler secret put TURNSTILE_SECRET
npx wrangler d1 migrations apply wish-wall --remote
npx wrangler deploy
```

- `d1 create` 會給你一組 `database_id`，把 `wrangler.jsonc` 裡的 `local-only` 換掉。
- 在 Cloudflare 後台建立 Turnstile 元件，把 `index.html` 裡的測試 sitekey 換成正式的。**忘了換，等於沒有驗證。**
- 要用 Sentry，再用 `wrangler secret put SENTRY_DSN` 存進專案的 DSN。
- 部署完先打開首頁，再送一則願望。

## 這些沒有測到

| 項目 | 原因 |
|---|---|
| 正式部署、額度用完的實際畫面 | 需要登入帳號 |
| 機房上真正的 CPU 時間 | 本機不會強制 10 毫秒上限 |
| Workers AI、Web Analytics、Access、WAF | 需要登入帳號 |
| Resend 真的寄出信 | 需要帳號和已驗證的網域 |
| Sentry 後台畫面 | 我們用本機的接收程式確認 SDK 有送出錯誤，沒有連到 Sentry |

## 上線前照這份清單走一次

1. 常用查詢的 `rows_read` 量過，該加的索引加了。
2. 公開的寫入 API 有限流，也有 Turnstile 後端驗證。
3. 靜態目錄只有要公開的檔案，用網址開 `/.env` 會得到 404。
4. 通知信改成彙整寄送。
5. 資料庫有定期匯出，也試過還原。

還沒有網域，可以先看[買網域與整站搬家](/blog/ai-buy-domain-migration-yanchen-app/)。

## 官方文件

- [Workers 價格與免費額度](https://developers.cloudflare.com/workers/platform/pricing/)
- [Workers 限制（CPU、每日請求）](https://developers.cloudflare.com/workers/platform/limits/)
- [D1 計費方式](https://developers.cloudflare.com/d1/platform/pricing/)
- [R2 價格](https://developers.cloudflare.com/r2/pricing/)
- [Queues 價格](https://developers.cloudflare.com/queues/platform/pricing/)
- [Turnstile 測試金鑰](https://developers.cloudflare.com/turnstile/troubleshooting/testing/)
- [Resend 價格](https://resend.com/pricing)
- [Sentry 價格](https://sentry.io/pricing/)
