> **懶人包**
> - 換完 nameserver，`dig @1.1.1.1` 連續 30 分鐘都回舊的，其實早就切好了。
> - 同一時間問 8.8.8.8、9.9.9.9、208.67.222.222，三家都回新的 nameserver。
> - 原因是 1.1.1.1 手上還留著我先前查到的舊紀錄，要等 TTL 到期才會更新。
> - 驗證 DNS 切換，一次問四家，或用 `dig +trace` 從根伺服器一路查下去。
> - 不想等，可以到 Cloudflare 的 [Purge Cache 頁面](https://one.one.one.one/purge-cache/) 清掉 1.1.1.1 的舊紀錄。

這篇接在[買網域和整站搬家的 8 個步驟](/blog/ai-buy-domain-migration-yanchen-app/)後面，把其中「換 nameserver」那一步的坑講完整。

我把 NS 從 Porkbun 切到 Cloudflare 之後，用 `dig @1.1.1.1 yanchen.app NS` 查 — Cloudflare 自己的 1.1.1.1 resolver 跟我說「還沒生效」，整整 30 分鐘。我差點就以為 NS 沒切成功，準備回 Porkbun 重新檢查。

是 AI（Claude Code）多打了三家 — `8.8.8.8`、`9.9.9.9`、`208.67.222.222` — 同時對驗才抓到：**三家都回新 NS，只有 1.1.1.1 還抱著舊的 cache**。也就是說 NS 早就切過去了，是 1.1.1.1 手上的舊快取讓我誤判。

教訓：**DNS 驗證不能只信一家 resolver**。

## 目錄

1. 故事：那 30 分鐘我做了什麼
2. AI 跟我說「再驗一次」是什麼意思
3. 為什麼 1.1.1.1 會騙人
4. 多 resolver 對驗 SOP（給人類用 vs 給 AI 用）
5. 順便：哪些 DNS 工具值得學一次
6. AI 在這件事上比人類強在哪
7. FAQ

## 1. 故事：那 30 分鐘我做了什麼

時間軸還原一下。

- **00:00** 在 Porkbun 後台把 nameserver 從預設改成 `anirban.ns.cloudflare.com` + `carrera.ns.cloudflare.com`
- **00:02** 跑 `dig @1.1.1.1 yanchen.app NS`，回的還是 Porkbun 的 NS。正常，DNS 沒這麼快
- **00:10** 再跑一次，還是 Porkbun。開始有點緊張
- **00:20** 第三次，還是 Porkbun。Google 一下「NS 切換要多久」，文章說「通常 5-30 分鐘」。再等
- **00:28** 第四次，還是 Porkbun。**我準備回 Porkbun 後台檢查是不是哪裡按錯了**

這時候 Claude Code（我把整個搬家流程交給它跑）說了一句話：

> 「先別動 Porkbun。`1.1.1.1` 可能在 cache 舊紀錄，我打 8.8.8.8 跟 9.9.9.9 同時驗證一下。」

它跑了三個 dig：

```bash
dig @8.8.8.8 yanchen.app NS +short        # → anirban.ns.cloudflare.com.
                                          #   carrera.ns.cloudflare.com.
dig @9.9.9.9 yanchen.app NS +short        # → anirban.ns.cloudflare.com.
                                          #   carrera.ns.cloudflare.com.
dig @208.67.222.222 yanchen.app NS +short # → anirban.ns.cloudflare.com.
                                          #   carrera.ns.cloudflare.com.
```

三家都回新 NS。只有 1.1.1.1 還在說舊的。

**那一刻才確認：DNS 早就切過去了，根本不用回 Porkbun。**

從 00:28 開始往下做的所有事 — 設 GitHub Pages CNAME、改 17 個檔案的 URL、跑 CI/CD、設 GSC sc-domain — 全部是基於這個「DNS 其實已經對了」的判斷在跑。

如果不是 AI 多打三家，我會浪費至少 1 小時在 Porkbun 後台找一個根本不存在的 bug。

## 2. AI 跟我說「再驗一次」是什麼意思

這件事真正讓我吃驚的不是 1.1.1.1 騙人 — 那是 DNS 系統本來就有的特性，**真正讓我吃驚的是 AI 主動建議「換一家 resolver 再打一次」**。

回想我自己過去搞 DNS 是怎麼除錯的：

```text
打 → 失敗 → 看到失敗 → 緊張 → 回後台檢查 → 沒問題 → 再打 → 失敗 → 更緊張
```

完全沒有「換 resolver」這個步驟。因為我心裡的模型是「DNS 就是 DNS，打哪家都一樣」。

而 AI 的心裡模型是：

```text
打 1.1.1.1 → 結果 X
打 8.8.8.8 → 結果 Y
打 9.9.9.9 → 結果 Z
比對 X/Y/Z → 如果分歧，分歧的那家有問題；如果一致，結果可信
```

它把「resolver 本身也是個有狀態的東西、有可能壞掉、有可能 cache」當成預設假設。

這個差異不是知識量的差異，是**思考方式的差異**：人類傾向於「相信工具不會錯」，AI 傾向於「工具是另一個變數」。

## 3. 為什麼 1.1.1.1 會騙人

DNS resolver 會把查到的紀錄**快取到 TTL 到期**。這是一般的正向快取，不是 negative cache（negative cache 指的是把「查無此紀錄」的結果也快取起來）。當你在 NS 還沒切換的時候打 `1.1.1.1`，它會去問 root server → TLD server → 取得當時的 NS 紀錄（Porkbun 的）→ 依紀錄的 TTL 快取一段時間（NS 紀錄的 TTL 常見是幾小時到一兩天）。

然後你切了 NS。但 `1.1.1.1` 不會主動去 refetch — 它要等自己的 cache TTL 到期才會去重抓。

為什麼只有 1.1.1.1 是舊的？因為**我從 00:02 開始就一直只問它**，它手上有舊答案；另外三家我是第一次問，它們去上層查到的就是新的。換句話說，如果我一開始問的是 8.8.8.8，回舊答案的很可能就是 8.8.8.8。

| 查法 | 會不會拿到舊答案 | 適合用來 |
|---|---|---|
| 剛才問過的那一家 resolver | 會，要等 TTL 到期 | 一般瀏覽 |
| 沒問過的 resolver | 機會較低，但別人可能問過 | 交叉比對 |
| `dig +trace`（從根伺服器往下查） | 不經過 resolver 的快取 | **DNS 切換驗證** |

`dig +trace` 最可靠，只是輸出很長。要讓 1.1.1.1 早點更新，可以到 [Purge Cache 頁面](https://one.one.one.one/purge-cache/) 輸入網域、選 NS 清掉；Google 也有[同樣的頁面](https://developers.google.com/speed/public-dns/cache)。

## 4. 多 resolver 對驗 SOP

這是我這次學到、之後 NS 切換一定會跑的標準流程。

### 4.1 給人類用的快速版

```bash
# 同時打四家，看是不是一致
for ns in 1.1.1.1 8.8.8.8 9.9.9.9 208.67.222.222; do
  echo "=== $ns ==="
  dig @$ns yanchen.app NS +short
done
```

判讀方式：
- **四家都一樣** → 信
- **有的新、有的舊** → 回舊答案的那幾家還沒到期，再等一下或清快取
- **四家都是舊的** → 用 `dig +trace` 看上層；上層也是舊的，才回後台檢查

Windows 沒有內建 `dig`，用 `nslookup` 一樣能指定要問哪一家：

```powershell
nslookup -type=NS yanchen.app 1.1.1.1
nslookup -type=NS yanchen.app 8.8.8.8
```

### 4.2 給 AI 用的完整版

如果你跟我一樣讓 AI 跑這件事，叫它跑這個 prompt：

```text
驗證 yanchen.app 的 NS 切換狀態：
1. 同時打 1.1.1.1 / 8.8.8.8 / 9.9.9.9 / 208.67.222.222
2. 比對四家結果是否一致
3. 跑 dig +trace yanchen.app NS 看權威解
4. 報告：是切過去了還是還沒、如果不一致，哪家在說謊
```

### 4.3 進階：直接問權威 NS

如果還是不放心，跳過所有 resolver，直接問權威 NS 自己：

```bash
dig @anirban.ns.cloudflare.com yanchen.app NS +short
dig @carrera.ns.cloudflare.com yanchen.app NS +short
```

權威 NS 自己回什麼，就是真相。但前提是你的網域已經把 NS 改成它了 — 雞生蛋蛋生雞的問題還是要靠 +trace 解。

## 5. 順便：哪些 DNS 工具值得學一次

既然講到這邊，順手把這次搬家用到的工具列一下，每個都附「人類懶得記就抄這行」版本。

| 工具 | 用途 | 抄這行 |
|---|---|---|
| `dig` | 主力 DNS 查詢工具 | `dig @8.8.8.8 yanchen.app NS +short` |
| `dig +trace` | 從 root 追到權威 | `dig +trace yanchen.app NS` |
| `nslookup` | dig 的小弟，輸出較友善 | `nslookup -type=NS yanchen.app 8.8.8.8` |
| `whois` | 看 registrar / NS 設定 | `whois yanchen.app \| grep -i name.server` |
| https://dnschecker.org | 全球各地 resolver 同時打 | 網頁，貼網域進去就好 |
| https://www.whatsmydns.net | 同上，UI 更友善 | 同上 |

`dnschecker.org` 跟 `whatsmydns.net` 是「給人類用的多 resolver 對驗工具」 — 但每次都要開瀏覽器、貼網域、等載入。AI 跑 `dig` 比較快，而且結果可以直接餵下一步。

## 6. AI 在這件事上比人類強在哪

這節是給「想用 AI 做 infra 工作但還在猶豫的人」看的。

| 場景 | 人類傾向 | AI 傾向 |
|---|---|---|
| 工具回奇怪結果 | 相信工具，懷疑自己 | 把工具當變數，再驗一次 |
| 跨工具驗證 | 嫌麻煩，只打一家 | 一次打 4 家、自動比對 |
| 失敗時的下一步 | 回後台檢查設定（高情緒） | 先換 resolver / 換時段重打（冷靜） |
| 結果不一致時 | 焦慮，反覆重打同一家 | 列出不一致細節，推斷哪家 stale |
| 紀錄成本 | 心理紀錄，不寫下來 | 預設留 log，下次可重現 |

不是 AI 比較聰明 — 是 **AI 沒有「我已經做完了，不想再驗一次」這個情緒**。它願意把同一件事打四次，人類不會。

DNS 特別容易踩到這種坑：它有快取、要等生效，失敗訊息又很模糊。這種「同一件事換幾個地方再查一次」的工作，很適合交給 AI。

## 7. FAQ

**Q1: 我可以直接設 TTL 很短來避免這問題嗎？**

A: 可以但有副作用。把 TTL 設成 60 秒，cache 失效快、切換驗證輕鬆，但 DNS 查詢量會暴漲、終端使用者的瀏覽延遲也會增加。建議只在「準備切換的前 24 小時」把 TTL 暫時降到 60-300 秒，切完再調回正常的 3600-86400。

**Q2: 為什麼只有 1.1.1.1 回舊的？**

A: 因為我在切換前後一直問它。第一次查的時候，它把舊的 NS 紀錄存了起來，這份紀錄要等 TTL 到期才會更新。其他三家我之前沒問過，第一次查就拿到新的。所以這不是哪一家特別差，是「誰手上剛好有舊答案」的問題。想提早清掉，可以用 Cloudflare 官方的 1.1.1.1 Purge Cache 頁面。

**Q3: 如果四家 resolver 都不一致怎麼辦？**

A: 那真的是有東西壞了。順序：（1）跑 `dig +trace yanchen.app NS` 看權威 NS 是什麼；（2）對著權威 NS 直接問 `dig @<authoritative-ns> yanchen.app NS`；（3）如果連權威 NS 都回奇怪結果，回 registrar（Porkbun / Cloudflare）後台看 NS 設定有沒有打錯字。99% 是第一步就破案。

**Q4: 這個經驗對非 DNS 場景有什麼啟發？**

A: 「同一個事實，問多個來源交叉驗證」這件事在很多 infra debug 場景都成立。例子：（1）API status 不一致 → 同時打 production / staging / 從不同地區的 server；（2）SSL 憑證問題 → 同時用 curl / openssl s_client / 瀏覽器 / SSL Labs；（3）GitHub Actions 跑很久 → 同時看 workflow log / API status / Twitter @githubstatus。AI 在「我懶得多查」這個地方贏很多次。

**Q5: 那我以後就不用 1.1.1.1 了嗎？**

A: 不用為了這件事換 resolver。日常瀏覽繼續用就好，**做 DNS 切換的時候多問幾家**。

**Q6: AI 怎麼知道要打多家？是它聰明還是它被訓練過？**

A: 兩者都有，但更接近後者。Claude / GPT 這類 LLM 在訓練資料裡看過大量「DNS debug」的對話、文章、Stack Overflow 答案，「stale cache 就要多家對驗」這個 pattern 在資料裡反覆出現。所以它不是即時推理出來的 — 是「這類問題的標準操作」內化在裡面。**但這已經夠用了**，因為人類連這個標準操作都常常忘記。

## 延伸資源

- 主文：[我把買網域+整站搬家交給 AI 跑](/blog/ai-buy-domain-migration-yanchen-app/)
- 搬完家之後：[讓 Claude 每天早上寫一封 SEO 解讀信](/blog/ai-daily-seo-email-bot-howto/)（[第一版的做法](/blog/ai-daily-seo-email-bot/)）
- Cloudflare 1.1.1.1 官方文件：https://developers.cloudflare.com/1.1.1.1/
- `dig` 完整 man page：`man dig`（macOS / Linux 本機就有）
- DNS Checker（多 resolver 對驗）：https://dnschecker.org

---

DNS 確認生效之後，接著要處理的是網站本身有沒有真的上線。這部分寫在[用 AI 把遊戲部署上自己的網域](/blog/ai-deploy-firebase-custom-domain/)，會碰到另一個很像的狀況：後台顯示「已連結」，打開卻是 404。
