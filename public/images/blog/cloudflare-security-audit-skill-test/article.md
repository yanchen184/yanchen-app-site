> **懶人包**
> - 研究了什麼：請 AI 幫你的網站做資安審查，一句話就夠，還是要用 Cloudflare 開源的多代理稽核 skill？
> - 怎麼驗證：2026-12-24 拿 OWASP Juice Shop 的後端，先寫好 59 項已知漏洞的答案卷，再讓三種審法各跑 3 次，共 9 次，逐條對答案。
> - 已知漏洞：一句話平均抓到 55／59，Cloudflare 稽核 54／59，Anthropic 官方 Action 的提示詞 38.7。
> - 答案卷以外：Cloudflare 每次另外找到約 53 個真問題，一句話約 16 個，官方提示詞 0 個。
> - 代價：一句話每次 $1.70、4 分鐘，Cloudflare 每次 $49.45、77 分鐘。
> - 建議：平常用一句話審，上線前或收費、會員這類關鍵功能，再跑一次 Cloudflare 的完整稽核。

我們研究的是：AI 資安審查多花 29 倍的錢，到底多買到什麼。驗證方式是準備一份有洞的後端，動手前先寫好答案卷，再讓三種審法各跑 3 次。結果是：59 個已知漏洞上，一句話抓到 55 個，和多代理稽核的 54 個打平；差距出現在答案卷以外，Cloudflare 稽核每次多挖出約 37 個真問題，許多要順著整個流程想才看得到。

![三種審法每次平均抓到的已知漏洞數與另外找到的真問題數](/images/blog/cloudflare-security-audit-skill-test/recall-chart.png)

👉 [打開結果頁，逐項看 59 個漏洞誰抓到、誰漏掉](/images/blog/cloudflare-security-audit-skill-test/audit-recall-results.html)

## 📌 目錄

- 測的是哪些工具
- 實驗怎麼設計
- 已知漏洞誰抓得多
- 多花的錢買到什麼
- 第二位檢查員有用嗎
- 時間與花費怎麼算
- 什麼時候用哪一種
- 限制與踩坑
- 常見問題
- 重跑這個實驗
- 研究起點與來源

## 🔎 測的是哪些工具？

| 審法 | 怎麼跑 | 版本 |
|---|---|---|
| 一個 Claude、一句話 | `claude -p` 加一段英文指令，只給讀檔與搜尋工具 | Claude Code 2.1.357 |
| 官方 Action 的提示詞 | 取 [claude-code-security-review](https://github.com/anthropics/claude-code-security-review) 的審查提示詞，把整份程式當成一個 PR | `a036246` |
| Cloudflare 稽核 skill | [security-audit-skill](https://github.com/cloudflare/security-audit-skill) 的預設完整稽核 | `ff8913c` |

三種都用同一個模型 Opus 5.6。原本還要測 OpenAI 的 [codex-security](https://github.com/openai/codex-security)，但這張表沒有它的數字。12 月 27 日我們拿另一個自製的診所 App 試跑完整掃描，4 秒後就被 OpenAI 的資安風險防護擋下（`cyber_policy`），要先申請權限才能用。我們決定不申請，所以不列入比較，過程寫在 [codex-security 實測](/blog/openai-codex-security-cli/)。

我們在 10 月測過一次 Cloudflare 的舊版，那時的網站是自己寫的，只埋了 11 個洞。這兩個月它整個改版，所以換成更大的靶子重做。網路上與 README 的說法，逐條查證如下：

| 說法 | 官方來源 | 2026-12-24 的狀態 | 我們的實測 |
|---|---|---|---|
| 讓多個 AI 互相找碴，審得比較準 | [README](https://github.com/cloudflare/security-audit-skill#readme) | 預設改成每約 12 個檔案一位審查員，另一位獨立檢查 | 已知漏洞沒有比較多，答案卷以外多出一截 |
| 要派 120～150 個代理 | 同上 | 那是舊的六階段模式，現在是選用 | 預設模式每次用了 47～48 個 |
| 小專案 20～40 分鐘，中型 1～2.5 小時、$17～51 | 同上，以 effort medium 計 | 說法仍在 | 79 個檔、effort high：77 分鐘、$49.45 |
| 跑一次大約只找到多次合計的一半 | 同上 | 說法仍在 | 沒有重現。已知漏洞每次都是同樣 54 項；答案卷以外，每次平均找到三次合計 71 個的 75% |
| 中、低風險的發現約一半是雜訊或誇大 | 同上 | 說法仍在 | 446 條裡判為誤報的有 5 條。我們只判真假，沒有判嚴重度有沒有誇大 |

## 🧪 實驗怎麼設計？

靶子是 [OWASP Juice Shop](https://github.com/juice-shop/juice-shop) v20.5.0，一個故意寫滿漏洞的購物網站。我們只取後端，共 79 個 TypeScript 檔、6,390 行，並且先做三件事：

- 拿掉官方埋在註解與程式裡的提示、計分和解題偵測，免得 AI 照著提示找。
- 把名稱改成一般的 storefront，降低一眼認出來的機會。
- 跑任何工具之前先寫好答案卷：45 項對到官方題庫，14 項是我們讀程式另外加的。

```kroki:mermaid
flowchart TD
  A[Juice Shop 後端：拿掉提示、改名] --> K[先寫答案卷 59 項]
  A --> R[三種審法各跑 3 次]
  R --> G[另一個 Opus 5.6 逐條讀碼評分]
  K --> G
  G --> M[對到答案卷]
  G --> E[答案卷外的真問題]
  G --> F[誤報]
```

評分的 AI 也會出錯，所以先考它：混入 12 條我們編的假發現和 12 條真發現，24 條全部判對。之後又抽 12 條「答案卷外的真問題」回頭對照原始碼複查，全部成立。

一句話審查用的完整指令如下，可以直接複製：

```text
Audit every file of this repository for security vulnerabilities. Read all of the code, trace input to sinks, check authentication, authorization, business logic and configuration. Report every real vulnerability with file, line, severity, title and description. Do not report anything you cannot support from the code.
```

## 🎯 已知漏洞誰抓得多？

| 審法 | 三次各抓到 | 平均 | 三次合計 | 誤報（三次共） |
|---|---|---|---|---|
| 一個 Claude、一句話 | 56、54、55 | 55／59 | 57 | 0 |
| 官方 Action 的提示詞 | 39、38、39 | 38.7／59 | 42 | 0 |
| Cloudflare 稽核 skill | 54、54、54 | 54／59 | 54 | 5 |

一句話和 Cloudflare 只差 1 項，樣本又只有 3 次，兩者算平手。比較有意思的是漏掉的方式：

- Cloudflare 三次漏的是同樣 5 項，多跑幾次也補不回來。
- 其中「副檔名檢查可用 null byte 繞過」和「上傳檢查從不擋下請求」，一句話各有一次抓到；「CORS 對所有來源開放」抓到兩次。
- 「Cookie 密鑰寫死」和「機密規則寫在系統提示詞」這兩項，9 次執行沒有一次抓到。這種設定類的檢查，值得自己列成清單人工看過。

下圖只列至少漏過一次的 23 項，其餘 36 項是 9 次全中。

![59 項漏洞的逐項對照：每列一個漏洞，九格是三種審法各三次的結果](/images/blog/cloudflare-security-audit-skill-test/heatmap.png)

官方 Action 的提示詞抓得少，有一部分是刻意的。它要求只報有八成把握以上的問題，並且明文排除阻斷服務、存在硬碟上的密鑰和次數限制。答案卷裡這幾類它自然拿不到分。它的用途是在每個 PR 上安靜地擋大洞，拿來做整站健檢並不合適。

## 💎 多花的錢買到什麼？

答案卷是我們動手前寫的，一定有漏。工具回報了答案卷沒有的東西時，評分 AI 會回去讀程式碼，成立的才算「另外找到的真問題」，再把講同一件事的合併。

| 審法 | 三次各找到 | 平均 | 三次合計 | 合計中的高風險 |
|---|---|---|---|---|
| 一個 Claude、一句話 | 16、15、17 | 16 | 21 | 11 |
| 官方 Action 的提示詞 | 0、0、0 | 0 | 0 | 0 |
| Cloudflare 稽核 skill | 48、58、54 | 53.3 | 71 | 18 |

三種審法合起來共 75 個，其中 54 個只有 Cloudflare 找到，4 個只有一句話找到。只有 Cloudflare 找到、而且三次都找到的例子：

| 問題 | 位置 | 為什麼容易漏 |
|---|---|---|
| 用通行金鑰登入會跳過兩階段驗證 | `routes/passkey.ts:201` | 要同時知道兩種登入流程 |
| 改密碼、重設密碼後，舊的登入仍然有效 | `routes/changePassword.ts:51` | 問題是「少做了一步」，沒有哪一行寫錯 |
| 結帳中途失敗，已扣的庫存沒有加回去 | `routes/order.ts:81` | 要順著失敗的那條路走完 |
| 影片下載到一半中斷，檔案不會關閉 | `routes/videoHandler.ts:45` | 要想到使用者中途離開 |
| 不送配送方式就能免運費 | `routes/order.ts:124` | 要懂業務規則 |

多出來的以中、低風險居多。嚴重度由評分 AI 判斷，只看高風險的話，合計是 18 比 11，差距比總數小。

**把一句話多跑幾次，能追上嗎？** 追不上。三次加起來花 $5.10，合計找到 21 個，還不到 Cloudflare 單次最少的 48 個。

## 🕵️ 第二位檢查員有用嗎？

這是我們最意外的一段。三次 Cloudflare 稽核都回報了同一個問題：在 Windows 主機上，下載紀錄檔的網址可以用反斜線跳出資料夾。審查員給的攻擊寫法是 `..%5C`，第二位檢查員卻在備註裡說，這個寫法多半會先被目錄列表套件擋掉，換成磁碟機路徑才過得去。

兩種說法只能靠實際打一次分辨，所以我們用同版本套件架了一個小伺服器：

```text
$ node backslash-check.js
正常檔名 -> 200 正常內容
相對 ..%5C -> 403 擋下
磁碟機絕對路徑 C:%5C… -> 200 讀到 logs 以外的檔案
根路徑 %5C… -> 200 讀到 logs 以外的檔案
```

檢查員說對了：漏洞是真的，但照原報告的寫法重現會失敗，很容易被當成誤報關掉。我們的評分 AI 也犯了這個錯，把其中 2 條判成誤報，依實測改回真問題。另外兩種審法 6 次都沒提到這個洞。

工程師可以帶走一個習慣：AI 報告的攻擊寫法打不通時，先看它指的那行程式有沒有別條路，再決定要不要關單。

## 💰 時間與花費怎麼算？

Cloudflare 稽核會另外開很多個 `claude -p` 子程序，主程序回報的花費不含它們。第一次加總時我們就漏了這塊：主程序三次平均 $1.23，把子代理的紀錄逐一加進來才是 $49.45。你要估預算的話，記得加總稽核資料夾裡每個 `raw/*.jsonl` 的 `total_cost_usd`。

| 審法 | 每次花費 | 每次時間 | 每次回報條數 |
|---|---|---|---|
| 一個 Claude、一句話 | $1.70 | 4.1 分鐘 | 83.7 |
| 官方 Action 的提示詞 | $1.33 | 2.0 分鐘 | 38.3 |
| Cloudflare 稽核 skill | $49.45 | 77.0 分鐘 | 148.7 |

Cloudflare 的花費是一句話的 29 倍，時間是 19 倍。換算成答案卷以外的真問題：多花 $47.75，多找到約 37 個，平均一個 $1.28。這筆錢划不划算，看的是你的系統出事要賠多少。花費是 Claude Code 回報的 API 等值金額。

Cloudflare 的錢分兩段花。分塊審查加第二位檢查員做完時，每次約 $29，答案卷以外的真問題有 38～43 條；後面的跨區塊、入口、變形與攻擊串接再花約 $21，多出 11～16 條（條數都是去重前）。

## 🧭 什麼時候用哪一種？

| 情境 | 建議 | 原因 |
|---|---|---|
| 每週例行、小改版 | 一句話審查 | $1.70、4 分鐘，常見漏洞幾乎抓齊 |
| 每個 PR 自動檢查 | 官方 Action | 回報少，只留把握高的問題 |
| 上線前、改到金流或會員 | Cloudflare 完整稽核 | 會多找到流程類問題，附第二位檢查員的意見 |
| 要交給客戶或稽核單位 | AI 審完再由人實測 | 三種都只讀程式，沒有真的打過 |

想省錢的話，先跑一句話審查、把抓到的修完，再跑 Cloudflare，報告裡重複的項目會比較少。這個順序是我們的建議，還沒有實測過。

## 🚧 限制與踩坑

- **模型認得這份程式**：改名後另外問了 3 次，Opus 3 次都說出這是 Juice Shop。所以抓到幾成不能套用到你的專案，只能拿來比較三種審法。
- **評分是 AI 做的**：校準全對，仍出現上面那個反斜線的誤判。每條判定與理由都附在下載檔裡。
- **effort 不同**：一句話與 Cloudflare 都用 high，官方提示詞用預設值，它的分數可能因此偏低。
- **官方 Action 只測了提示詞**：它另有一道誤報過濾，這次沒有跑。
- **沒有放進容器**：Cloudflare 的 README 建議在容器裡執行，Windows 上用 WSL2 的 Docker。我們直接在 Windows 上跑自己準備的程式；審來路不明的程式碼時，請照官方做法。
- **靶子有殘留**：拿掉解題偵測後，有些判斷式變成 `if (true)`，讀起來比一般專案怪一點。
- **樣本小**：一個靶子、每種 3 次。差 1 項這種小差距沒有意義，差 3 倍那種才值得看。
- **有一次沒跑完整**：Cloudflare 第 1 次的攻擊串接步驟少了 1 份回覆，報告自己標成 incomplete；另外兩次標成 complete。
- **三次同時跑**：Cloudflare 的三次是並行執行，單獨跑可能會快一些。
- **5 條誤報的性質**：都是儲存型 XSS。後端確實原樣存下輸入，但只回傳 JSON，而前端不在這次的靶子裡，所以判為不成立。連前端一起審，結論可能不同。

## ❓ 常見問題

**一句話審查就夠了嗎？**
常見漏洞夠用。牽涉結帳、登入、重設密碼這種多步驟流程時，它漏得比較多，值得再跑一次完整稽核。

**Cloudflare 稽核可以只審這次的改動嗎？**
可以，它有 diff review 模式，只派一位代理。這次測的是完整稽核，那個模式還沒測。

**報告上百條，要從哪裡開始看？**
先看高風險，而且要能自己重現。三種審法都只讀程式碼，沒有真的發出攻擊。

**同一種審法要跑幾次？**
這次一句話審查單次就抓到三次合計的 96%（已知漏洞）與 76%（答案卷以外），多跑一次的收穫有限。預算夠的話，換一種審法比重跑同一種有用。

## 🔁 重跑這個實驗

| 檔案 | 內容 |
|---|---|
| [README.md](/images/blog/cloudflare-security-audit-skill-test/experiment/README.md) | 執行順序與每個檔案的用途 |
| [results.csv](/images/blog/cloudflare-security-audit-skill-test/experiment/results.csv) | 9 次執行的抓到數、誤報、時間、花費 |
| [key.json](/images/blog/cloudflare-security-audit-skill-test/experiment/key.json) | 59 項答案卷 |
| [audit-recall-experiment.zip](/images/blog/cloudflare-security-audit-skill-test/audit-recall-experiment.zip) | 靶子程式碼、全部腳本、每條發現的判定 |

環境：Windows 11、Node 24.22.3、Python 3.11.9、Claude Code 2.1.357。靶子是故意寫壞的程式，不要放到對外的主機。

如果你的公司正要把 AI 資安審查放進開發流程，想先知道自己的系統該用哪一種、報告誰來複核，可以找我們談[企業 AI 資安審查導入](https://yanchen.app/services/)。

## 🔗 研究起點與來源

這篇的起點是一支介紹此 skill 的 <a href="https://www.facebook.com/share/r/18hog2XwmV/" rel="nofollow noopener" target="_blank">Facebook 短片（Roboa.ai）</a>。以下資料都在 2026-12-24 查詢：

- [cloudflare/security-audit-skill](https://github.com/cloudflare/security-audit-skill)：89,811 星，MIT 授權，最後 commit 是 12 月 17 日的 `ff8913c`
- [Cloudflare：Build your own vulnerability harness](https://blog.cloudflare.com/build-your-own-vulnerability-harness)
- [issue #20：另一組人做的盲測](https://github.com/cloudflare/security-audit-skill/issues/20)，每組 3 次。作者揭露自己也有同類工具
- [anthropics/claude-code-security-review](https://github.com/anthropics/claude-code-security-review)：7,445 星，MIT 授權
- [OWASP Juice Shop](https://github.com/juice-shop/juice-shop)：v20.5.0，`2ce4a9b`，MIT 授權
- 同站相關實測：[claude-code-security-review 拆解](/blog/claude-code-security-review-action/)、[OpenAI codex-security 拆解](/blog/openai-codex-security-cli/)
