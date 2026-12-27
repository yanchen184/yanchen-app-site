> **懶人包**
> - 我們拿 4 個開源 repo（click、ky、hono、vite）檢查 gitdiagram 的架構圖：每個元件的路徑對本機 clone 查存不存在，每條程式碼之間的連線用腳本找 import 證據，找不到的再人工讀原始碼。
> - 72 條程式碼連線裡，61 條有 import 證據，7 條指向已刪除或改名的檔案，3 條在兩個檔案之間找不到任何 import，1 條方向畫反。
> - 圖準不準主要看新舊。vite 的圖是 2026-12-22 產生的，21 條連線 20 條成立；hono 的圖上有 5 個 adapter 方塊，指向的 `src/adapter/` 早在圖的日期前 39 天就從 repo 移除。
> - gitingest 在本機跑 4 個 repo，全抓是 30.8 萬到 180 萬 token。排除測試、文件、lock 檔和 changelog 後少了 55–76%，只抓原始碼資料夾再少一半。
> - 對本機資料夾跑 gitingest 時，沒寫進 `.gitignore` 的產物也會被收進去。我們的 ky 因為多了一個知識圖譜輸出資料夾，從 7.3 萬 token 漲到 57.7 萬。

我們研究的是兩個「改網址」工具的產出能不能直接拿來用：gitdiagram 畫的架構圖，以及 gitingest 攤平給 AI 讀的純文字。驗證方法是拿 4 個 TypeScript 和 Python 的開源 repo，把架構圖上每個方塊、每條線都對回 2026-12-23 的原始碼，再用 gitingest CLI 在本機量三種過濾條件的 token 數。結果是新產生的圖 95% 以上的連線有程式碼證據，舊圖會留著已刪除的模組；gitingest 先排除測試和 lock 檔，token 數可以少到原本的四分之一。

## gitdiagram 和 gitingest 是什麼？

兩個工具都只改網址的網域，後面的 `<owner>/<repo>` 不變：

```text
https://github.com/pallets/click
https://gitdiagram.com/pallets/click
https://gitingest.com/pallets/click
```

| | gitdiagram | gitingest |
|---|---|---|
| 產出 | 互動式架構圖（Mermaid），方塊可點到對應檔案 | 摘要、目錄樹和所有檔案內容合成一份純文字 |
| 原始碼 | [GitHub repo](https://github.com/ahmedkhaleel2004/gitdiagram)，MIT，20,530 星 | [GitHub repo](https://github.com/coderamp-labs/gitingest)，MIT，16,399 星 |
| 誰產生內容 | LLM 讀檔案樹、README 和部分原始碼後畫圖 | 程式直接讀檔，不經過 LLM |
| 本機用法 | 自架需要 OpenAI 或 OpenRouter key | `pip install gitingest`，我們用 0.3.1 |

星數是 2026-12-23 用 GitHub API 查的。gitdiagram 給人看，gitingest 給 AI 讀。

## gitdiagram 的架構圖有多準？

### 怎麼驗

網址後面加 `.md`，gitdiagram 會回傳 Markdown 版，裡面有 Mermaid 原始碼、元件清單（含檔案路徑）和連線清單（部分附 evidence 檔名）。這份文字可以直接用程式檢查：

```bash
curl -sL https://gitdiagram.com/honojs/hono.md -o honojs_hono.md
git clone --depth 1 https://github.com/honojs/hono
python check-diagram.py honojs_hono.md hono
```

[check-diagram.py](/images/blog/gitdiagram-gitingest-github-url-trick/check-diagram.py) 做兩件事：

1. 元件清單裡的每個路徑，在 clone 下來的 repo 裡存不存在。
2. 兩端都是程式檔的連線，起點檔案有沒有 import 終點檔案，或反過來。它會解析相對路徑 import（TypeScript 的 `./x`、Python 的 `from .x import`），資料夾就掃底下所有非測試檔。

腳本判不出來的連線，我們逐條打開原始碼讀。人物節點（例如「Application developer」）和外部系統（檔案系統、shell）不列入計分。

### 4 個 repo 的結果

| repo | 圖的日期 | clone 的 commit | 路徑存在 | 程式碼連線 | 有 import 證據 | 指向已刪／改名檔案 | 找不到依據 |
|---|---|---|---:|---:|---:|---:|---:|
| vitejs/vite | 2026-12-22 | 46e06b1（12-23） | 21/21 | 21 | 20 | 0 | 1 |
| pallets/click | 2026-11-22 | 656c391（12-10） | 14/15 | 20 | 18 | 2 | 0 |
| honojs/hono | 2026-11-10 | 602ee77（12-22） | 15/20 | 19 | 11 | 5 | 2＋1 方向反 |
| sindresorhus/ky | 2025-03-29 | 1feef4d（12-09） | 8/8 | 12 | 12 | 0 | 0 |
| **合計** | | | **58/64** | **72** | **61** | **7** | **4** |

完整的逐條結果在 [diagram-check.json](/images/blog/gitdiagram-gitingest-github-url-trick/diagram-check.json)。

### 錯在哪裡

**hono：5 個 adapter 方塊指向不存在的資料夾。** 圖上「Runtime adapters」整組畫了 Deno、AWS Lambda、Cloudflare、Bun 和其他平台，連到 `src/adapter/...`。

![gitdiagram 產生的 honojs/hono 架構圖：左側 Runtime adapters 一組 5 個方塊，標著 deno/、handler.ts、cloudflare-workers/、bun/、adapter/，虛線連到下方 Framework core 的 Hono app](/images/blog/gitdiagram-gitingest-github-url-trick/gitdiagram-hono.png)

用 GitHub API 查 `src/adapter` 的歷史，最後一筆是 2026-10-02 的 `chore!: remove runtime adapters moved to @hono/* packages (#5499)`。圖上寫的日期是 2026-11-10，晚了 39 天，點這 5 個方塊都會連到 404。hono 5.0.5 的 adapter 已經拆成獨立的 `@hono/*` 套件。

另外 3 條是程式碼裡找不到的關係：

- `hono-base.ts → src/middleware`（dispatches middleware）：`hono-base.ts` 沒有 import `src/middleware`。它是用 `./compose` 的 `compose()` 串起使用者註冊的 handler。
- `hono-base.ts → validator.ts`（supports validation）：兩邊互相都沒有 import。validator 是使用者自己掛上的 middleware。
- `hono-base.ts → client.ts`（exposes typed routes）：方向相反。是 `client.ts` 用 `import type { Hono } from '../hono'` 拿型別。

**click：圖在畫的時候是對的，之後原始碼變了。** 圖上的「Argument parser [parser.py]」和兩條相關連線，在 2026-11-22 產圖時都成立。2026-12-09 的 commit `Parser rewrite 2 (#3924)` 把解析邏輯併進 `core.py` 的 `_parse_args`，`parser.py` 就不在了。

**vite：最新的圖只錯 1 條。** `ssr/ssrTransform.ts → plugins/resolve.ts`（resolves modules）兩邊沒有任何 import。其他 20 條連線都找得到 import。

**ky：連線都對，但粒度太粗、內容太舊。** 這張圖是 2025-03-29 產生的舊格式，只畫到資料夾層級。圖上錯誤處理寫的是「HTTPError & TimeoutError」，現在的 `source/errors/` 有 8 個錯誤類別，`core/retry-timing.ts` 也不在圖上。

### 讀圖的規則

1. **先看 `.md` 第一段的「last updated」日期**，再到 GitHub 看這段期間有沒有大改。gitdiagram 會快取公開 repo 的圖，誰打開都是同一張。
2. **附 evidence 的連線比較可靠。** hono 附 evidence 檔名的 11 條連線有 9 條成立，錯的 2 條都連到已刪除的 adapter；沒附 evidence 的 8 條程式碼連線只有 2 條成立。
3. **點方塊看會不會 404。** 檔案不存在，最可能是圖過期。

gitdiagram 自己在 `.md` 開頭也寫了「It is an AI-made overview: check details against the source」。

## 架構圖和 gitingest 各要多少 token？

`.md` 版本的架構圖很小。用 gitingest 同一套估算方式（tiktoken 的 `o200k_base`）算：

| repo | 架構圖 `.md` | gitingest 只抓原始碼資料夾 |
|---|---:|---:|
| sindresorhus/ky | 1,145 | 47.9k |
| pallets/click | 2,679 | 100.1k |
| honojs/hono | 2,735 | 217.1k |
| vitejs/vite | 3,377 | 433.0k |

架構圖只有原始碼的 0.6–2.7%，適合當問 AI 之前的地圖。真正要回答細節，還是得讓 AI 讀原始碼。

### 三種過濾條件

我們在本機對 4 個 clone 跑 gitingest 0.3.1，每個 repo 三種抓法：

```bash
# 全抓
gitingest ./hono -o hono-full.txt
# 精簡：排除測試、文件、範例、lock 檔、changelog
gitingest ./hono -e "tests/*" -e "test/*" -e "docs/*" -e "examples/*" -e "playground/*" \
  -e "*.lock" -e "*lock.yaml" -e "*lock.json" -e "CHANGES.md" -e "CHANGELOG.md" \
  -e "*.test.ts" -e "*.snap" -o hono-lean.txt
# 只抓原始碼資料夾，排除測試檔
gitingest ./hono -i "src/*" -e "*.test.ts" -e "*.test.tsx" -e "*.spec.ts" -e "__tests__/*" -o hono-src.txt
```

| repo | 全抓 | 精簡 | 只抓原始碼 | 精簡少了 |
|---|---:|---:|---:|---:|
| sindresorhus/ky | 112 檔／307.8k | 65 檔／73.2k | 31 檔／47.9k | 76% |
| pallets/click | 172 檔／424.8k | 35 檔／106.8k | 18 檔／100.1k | 75% |
| honojs/hono | 522 檔／1.0M | 390 檔／442.1k | 158 檔／217.1k | 56% |
| vitejs/vite | 2,840 檔／1.8M | 853 檔／807.3k | 521 檔／433.0k | 55% |

原始數字在 [gitingest-sizes.csv](/images/blog/gitdiagram-gitingest-github-url-trick/gitingest-sizes.csv)。全抓時最大的檔是 lock 檔：vite 的 `pnpm-lock.yaml` 有 20.3 萬 token，hono 的 15.7 萬，click 的 `uv.lock` 9.5 萬。hono 和 vite 精簡後還很大，因為 hono 的 JSX 測試是 `.test.tsx`，vite 有多個子套件。這兩種要再用 `-i` 縮到真正要問的資料夾。

這裡的 token 是 gitingest 用 `o200k_base`（GPT-4o 的 tokenizer）估的，Claude 的實際計費 token 數會不同，拿來比較過濾條件的相對大小就夠用。

### 本機跑會收進沒被忽略的產物

第一次跑時，ky 精簡版是 57.7 萬 token，不是 7.3 萬。把輸出依檔案切開量，最大的兩個是 `graphify-out/graph.html`（24.3 萬）和 `graphify-out/graph.json`（18.5 萬）。那是我們做[知識圖譜 token 實測](/blog/graphify-token-savings-benchmark)時在同一個 clone 裡產生的資料夾。

gitingest 預設會套用 `.gitignore` 和 `.gitingestignore`（原始碼 `entrypoint.py` 的 `include_gitignored=False`），但沒寫進去的未追蹤檔案照樣收。對本機資料夾跑之前，先 `git status --short` 看有沒有建置產物、索引或資料檔，加 `-e` 排除，或寫一份 `.gitingestignore`。網址模式是重新 clone，不會有這個問題。

## 私有 repo 交給這兩個網站，會送出什麼？

以下依 2026-12-23 讀到的官方說明與程式碼整理。

**gitdiagram**（[隱私政策](https://gitdiagram.com/privacy)，最後更新 2026-12-21）：

- 產圖時透過 GitHub API 讀 repo 的檔案樹、README 和少量原始碼。
- 私有 repo 可用「Continue with GitHub」授權指定 repo 唯讀，或貼自己的 token。token 存在瀏覽器的 HttpOnly cookie 最多 30 天，政策寫明不存在伺服器上。
- repo 內容會送給產圖的 AI 供應商，政策列出 OpenAI、Sarvam、Anthropic、Meta、OpenRouter。
- 公開 repo 的圖會公開給任何打開同一網址的人；私有 repo 的圖存在只有該 GitHub 授權讀得到的位置。

**gitingest.com**：沒有獨立的隱私政策頁，`/privacy` 回傳的是首頁。表單旁寫著 PAT 不存在後端、只用來 clone 一次、處理完刪除 clone。CLI 版的 `entrypoint.py` 在網址模式處理完會 `shutil.rmtree` 刪掉暫存 clone，本機路徑模式完全不連網。

公司程式碼的做法：先 `git clone` 到自己電腦，用 gitingest CLI 對資料夾跑，原始碼不會離開本機。要畫私有專案的架構圖，可以看 [Archify 實測](/blog/archify-claude-skill-architecture-diagram)，它在本機用 Claude Skill 畫圖並對回行號。

## 兩個工具怎麼搭配用？

接手一個陌生的開源專案，我們的順序：

1. 打開 `gitdiagram.com/<owner>/<repo>.md`，先看「last updated」日期，再看元件清單。
2. 點幾個方塊，確認檔案還在。沒有附 evidence 的連線先當假設。
3. 把 `.md` 貼進對話當地圖，大約 1–3k token。
4. 用 gitingest CLI 只抓相關資料夾，排除測試與 lock 檔，看 token 數再決定要不要縮小。
5. AI 回答提到的檔案和函式，回原始碼確認。

想知道 AI 讀程式碼時用知識圖譜工具能不能再省，可以看 [Graphify 與 CodeGraph 的 3 個 repo 實測](/blog/graphify-token-savings-benchmark)。

如果手上的架構圖只剩 PNG 截圖，想改上面的字，可以看 [Unlimited-SVG 圖轉 SVG 實測](/blog/unlimited-svg-image-to-svg-local-test/)，它在本機把流程圖轉成文字可以編輯的 SVG。

## 常見問題

### gitdiagram 和 gitingest 要錢嗎？

開公開 repo 的圖和文字不用登入也不用付費。兩個專案都是 MIT 授權。gitdiagram 的隱私政策提到，購買解說影片時由 Stripe 處理付款。

### gitdiagram 的圖多久更新一次？

公開 repo 的圖會快取，`.md` 第一段寫著「last updated」日期。我們查的 4 張圖，日期從 2025-03-29 到 2026-12-22 都有。頁面上有「Regenerate」按鈕可以重新產生。

### 為什麼 gitingest 網頁版跟 CLI 的數字不一樣？

網頁版「Include files under」滑桿預設 50kB，超過的檔不收；CLI 的 `-s` 預設是 10MB（10485760 bytes）。

### 公司 GitLab 的專案可以用嗎？

gitingest CLI 可以對本機資料夾跑，例如 `gitingest ./my-project -e "*.lock"`。gitdiagram 是對 GitHub 網址運作，GitLab 專案不能用改網址的方式。

## 研究起點與來源

- 研究起點：Instagram／Facebook 創作者 hayder.developer 的 Reels（<a href="https://www.facebook.com/share/r/1D3YHjp9Bg/" rel="nofollow">Facebook 連結</a>），介紹把網址的 github 換成 gitdiagram 或 gitingest。
- gitdiagram：<a href="https://github.com/ahmedkhaleel2004/gitdiagram" rel="nofollow">GitHub</a>、<a href="https://gitdiagram.com/privacy" rel="nofollow">隱私政策</a>（2026-12-23 查詢）。
- gitingest：<a href="https://github.com/coderamp-labs/gitingest" rel="nofollow">GitHub</a>，PyPI 0.3.1。
- hono adapter 移除：<a href="https://github.com/honojs/hono/pull/5499" rel="nofollow">honojs/hono #5499</a>；click parser 改寫：<a href="https://github.com/pallets/click/pull/3924" rel="nofollow">pallets/click #3924</a>。
- 本文的檢查腳本與數據：[check-diagram.py](/images/blog/gitdiagram-gitingest-github-url-trick/check-diagram.py)、[diagram-check.json](/images/blog/gitdiagram-gitingest-github-url-trick/diagram-check.json)、[gitingest-sizes.csv](/images/blog/gitdiagram-gitingest-github-url-trick/gitingest-sizes.csv)。

團隊想讓新人用 AI 更快看懂既有程式碼，包括私有 repo 不外送的做法和 token 預算，可以從[合作方式](https://yanchen.app/services/)找我們聊。
