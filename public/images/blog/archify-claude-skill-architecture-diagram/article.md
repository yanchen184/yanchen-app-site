> **懶人包**
> - 我們用 Archify 3.4.0 讓 AI 讀 3 個知名開源專案，各畫一張架構圖，再逐一核對。58 條連線、80 個行號全部對得回程式碼。
> - 圖沒有畫錯，但會漏畫：同樣這些檔案之間，程式碼裡有 62 條引用關係，圖上只出現 26 條（42%）。
> - 每張圖約 3 分鐘，花費 0.86 到 1.08 美元。
> - Archify 的檢查擋得住「檔案不存在」，擋不住「內容不對」。我們故意放 10 種錯，它抓到 5 種；加上我們的檢查腳本後是 9 種。
> - 三張圖都能直接點開玩，檢查腳本可以下載。

我們研究 AI 讀程式碼畫出來的架構圖，到底對不對得上真正的程式碼。我們用 Claude Code 的 Archify skill 畫了 httpx、Express、FastAPI 全端範本三個專案，逐條核對 58 條連線的證據，再故意塞 10 種錯誤測它的檢查機制。結果是畫出來的線全部正確，但只涵蓋 42% 的檔案引用關係，而且一半的錯誤混得過內建檢查。

![Archify 畫出的 httpx 架構圖：左邊是 CLI 與頂層 API，經 Client 進到 HTTPTransport，再連到 httpcore；每條線都標了實際呼叫的函式名稱](/images/blog/archify-claude-skill-architecture-diagram/httpx.webp)

三張圖都是單一 HTML 檔，點方塊會列出它對應的檔案和行號：

- [httpx 架構圖](/images/blog/archify-claude-skill-architecture-diagram/lab/httpx.html)
- [Express 架構圖](/images/blog/archify-claude-skill-architecture-diagram/lab/express.html)
- [FastAPI 全端範本架構圖](/images/blog/archify-claude-skill-architecture-diagram/lab/full-stack-fastapi-template.html)

## 畫出來的圖，有幾條是對的？

Archify 要求 AI 替每個方塊附上來源檔案和行號。它沒有要求連線也附證據，所以我們在指令裡多加一條：每條線都要寫出「哪個檔案的哪一行證明這個關係」。接著我們把 58 條證據全部打開來看。

| 專案 | 方塊 | 連線 | 行號有效 | 連線屬實 | 時間 | 花費 |
|---|---:|---:|---:|---:|---:|---:|
| httpx | 15 | 18 | 29／29 | 18／18 | 203 秒 | $0.89 |
| Express | 15 | 20 | 27／27 | 20／20 | 176 秒 | $0.86 |
| FastAPI 全端範本 | 14 | 20 | 24／24 | 20／20 | 196 秒 | $1.08 |
| **合計** | **44** | **58** | **80／80** | **58／58** | | |

「連線屬實」的意思是，證據那一行真的有這個呼叫或引用。例如 httpx 圖上「CLI → Client」這條線，證據是 `httpx/_main.py` 第 479 行，那裡真的呼叫了 `client.stream()`。

Express 第一次交出的圖沒有過關。Archify 發現有一個行號超過檔案長度，回報 `repository-evidence/line-out-of-range`，AI 修正後才通過。

## 圖上沒有線，代表沒關係嗎？

不代表。這是看這類圖最容易誤會的地方。

我們寫程式列出圖上提到的檔案，找出它們之間所有的 import，再看圖上有沒有對應的線：

| 專案 | 程式碼裡的引用 | 圖上有畫 |
|---|---:|---:|
| httpx | 36 | 13 |
| Express | 7 | 5 |
| FastAPI 全端範本 | 19 | 8 |
| **合計** | **62** | **26（42%）** |

少掉的多半是合理的取捨，一張圖畫 36 條線沒有人看得懂。但如果你要評估「改這個檔案會影響誰」，不能只看圖，要用搜尋或程式碼索引工具再查一次。

## 內建檢查擋得住哪些錯？

我們拿 httpx 的圖，每次改壞一個地方，再送回 Archify 檢查，看 `validate`、`deliver`、`check` 三關擋不擋得住：

| 故意放的錯 | Archify | 加上我們的腳本 |
|---|---|---|
| 來源檔案不存在 | 擋下 | 擋下 |
| 行號超過檔案長度 | 擋下 | 擋下 |
| 連到不存在的方塊 | 擋下 | 擋下 |
| commit 是假的 | 擋下 | 擋下 |
| repo 網址換成別的 | 擋下 | 擋下 |
| 行號改指到檔案開頭的 import | 放行 | 擋下 |
| 兩個方塊的來源對調 | 放行 | 擋下 |
| 拿掉方塊的來源 | 放行 | 擋下 |
| 箭頭方向畫反 | 放行 | 擋下 |
| 方塊改名成不存在的「GraphQL」 | 放行 | **放行** |
| **合計** | **5／10** | **9／10** |

規律很清楚：Archify 查的是「這個位置存不存在」，不查「這個位置的內容和方塊名稱有沒有關係」。通過檢查不等於圖是對的。

我們的 `check_edges.py` 補了四條規則：

1. 方塊沒有來源就警告，外部服務除外。
2. 引用的行只有 import、註解或空白，就警告。
3. 每條連線都要有同方向的證據。
4. 證據所在的檔案，必須是起點方塊列出的檔案之一。

它也有誤報：FastAPI 範本的正確圖被警告 5 次，原因是證據寫在方塊沒列出的檔案裡。httpx 和 Express 沒有誤報。名稱對不對，目前還是要人看。

## 你要怎麼用？

安裝成 skill：

```bash
npx skills add tt-a1i/archify -g
```

或者像我們一樣直接 clone，不裝進全域：

```bash
git clone https://github.com/tt-a1i/archify.git
node archify/archify/bin/archify.mjs doctor
```

然後在 Claude Code 裡下這段指令。重點是最後兩個要求，少了它們就沒辦法核對連線：

```text
讀 archify/SKILL.md，照它的流程畫出這個 repo 的架構圖。
- 10 到 16 個方塊，每個方塊的 sources 要有真實的檔案、起始行和結束行。
- 每條連線都必須存在於程式碼。
- meta.repository 填 origin 網址和完整的 HEAD commit。
- 另外寫一份 edges.json，格式是
  [{from, to, label, evidence: [{path, line, why}]}]，每條連線都要有。
```

畫完跑檢查：

```bash
python check_edges.py candidate.json edges.json /path/to/repo
```

最後隨機抽五條線，照 `edges.json` 的行號打開看。五條都對，這張圖就可以拿去開會。

## 我們卡在哪裡？

Archify 最後一關 `browser-check` 會開 Chrome 量版面。我們的終端機是用系統管理員身分開的，Chrome 會自動重啟降權，連線因此中斷，三張圖都停在 `viewer/browser-check-runtime`。前三關 `validate`、`deliver`、`check` 都通過。

我們改用自己的 Playwright 腳本，在 1440×900 和 1920×1080 各開一次，三張圖都沒有頁面錯誤。如果你也遇到，改用一般身分的終端機。

還有兩個限制：

- 圖是當下的快照，程式碼改了要重畫。
- 圖裡會寫進 repo 網址、commit 和檔案路徑。私有專案的圖要先檢查再給外人。

## 我們自己的專案也畫過

10 月我們用 3.2.0 版畫過自己的 LINE 助理，14 個方塊、16 條線。那次的成果做成兩支短片：

@[youtube](4odejZ_gsNk)

@[youtube](3yYbm3ThgUE)

## 我們會怎麼選？

| 你的情況 | 建議 |
|---|---|
| 接手陌生專案，想先知道大概 | 適合，3 分鐘就有一張附行號的圖 |
| 要給客戶或主管看 | 適合，先跑檢查腳本並抽查五條線 |
| 評估改動會影響哪些檔案 | 不要只看圖，漏了 58% 的引用 |
| 當成長期維護的正式文件 | 要排定重畫的時間，否則會過期 |

這次的限制：三個都是有名的開源專案，模型可能本來就認識它們；你自己的私有專案，準確度可能比較低。

手上只有一張架構圖的截圖、沒有原始檔時，可以看 [Unlimited-SVG 圖轉 SVG 實測](/blog/unlimited-svg-image-to-svg-local-test/)，它能把流程圖還原成可以改字的向量圖。

## 自己重跑一次

- [check_edges.py](/images/blog/archify-claude-skill-architecture-diagram/lab/check_edges.py)：連線檢查
- [mutate.py](/images/blog/archify-claude-skill-architecture-diagram/lab/mutate.py) 和 [mutation.json](/images/blog/archify-claude-skill-architecture-diagram/lab/mutation.json)：10 種錯誤與結果
- 三個專案的連線證據：[httpx](/images/blog/archify-claude-skill-architecture-diagram/lab/httpx.edges.json)、[Express](/images/blog/archify-claude-skill-architecture-diagram/lab/express.edges.json)、[FastAPI 範本](/images/blog/archify-claude-skill-architecture-diagram/lab/full-stack-fastapi-template.edges.json)

手上有一套沒人說得清楚的舊系統，想先畫出可以查證的架構圖，可以看[合作方式](https://yanchen.app/services/)。

## 研究起點與來源

- 研究起點：[Facebook 上一支示範 Archify 的短片](https://www.facebook.com/share/r/1DqhN3EGTm/)，作者 pinkjhs.life
- [tt-a1i/archify](https://github.com/tt-a1i/archify)：113,689 星、7,824 forks，Apache-2.0，3.4.0 於 2026-12-18 發布，2026-12-24 查詢
- 測試對象：[encode/httpx](https://github.com/encode/httpx)、[expressjs/express](https://github.com/expressjs/express)、[fastapi/full-stack-fastapi-template](https://github.com/fastapi/full-stack-fastapi-template)，都是 2026-12-24 的預設分支
- 模型：Claude Opus 5.5，透過 Claude Code 2.1.357 執行
