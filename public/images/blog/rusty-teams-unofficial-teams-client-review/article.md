> **懶人包**
> - rusty-teams 是免費開源的非官方 Teams 程式，能聊天、看行事曆，比官方版省一半左右的硬碟空間。
> - **公司帳號先不要登入，問過 IT 再說。** 有人回報，公司設定的「禁止複製」在它裡面沒有生效，作者也說有一種限制程式看不到。
> - 登入後，它能讀寫你的聊天、檔案和行事曆，沒有「只能看」的選項。聊天紀錄會存一份在電腦裡，而且沒有加密，電腦遺失就可能外流。
> - 只是好奇，用內建的示範模式就好，不用登入任何帳號，步驟在文中。
> - 我們讀過原始碼，沒找到追蹤使用者的套件；還沒登入時，只看到它連微軟的主機。登入以後的流量沒有測。
> - 重要會議不要靠它。作者自己也提醒通話可能斷音或當掉，要準備好官方版。

開著 Teams 電腦就變慢，會想找一個輕一點的替代品。[rusty-teams](https://github.com/danieldaeschle/rusty-teams) 在 2026 年 11 月 6 日發布第一版，到 12 月 26 日已有 3,935 顆星。

但 Teams 裡放的是公司的聊天、檔案和行事曆。這篇要回答的是：**把公司帳號交給它之前，該知道什麼、該問誰？**

![rusty-teams 的示範模式，左邊是聊天清單，中間是對話，下方有 Claude 建議的回覆等待送出](/images/blog/rusty-teams-unofficial-teams-client-review/demo-chat-window.webp)

上圖是它內建的示範模式，人名和訊息都是假資料。介面有繁體中文。

## 誰可以試，誰先不要？

- **可以試**：用自己管理的測試環境，或 IT 已經同意，而且主要拿來聊天的人。Linux 使用者尤其值得看，它有 deb、rpm、AppImage 等多種安裝檔。
- **先不要**：公司有禁止複製、限定裝置或聊天保存規定，而你還沒問過 IT。
- **重要會議**：照作者的建議，備好官方版或網頁版。

想看另一種檢查開源工具的做法，可以讀[用 Cloudflare 的資安稽核 skill 掃專案](/blog/cloudflare-security-audit-skill-test/)。

## rusty-teams 是什麼？不是微軟做的 Teams 程式

| 項目 | 內容 |
|---|---|
| 作者 | Daniel Däschle 與社群貢獻者，[README](https://github.com/danieldaeschle/rusty-teams/blob/v0.12.0/README.md) 寫明與微軟無關 |
| 授權 | MIT，可以免費使用和修改 |
| 平台 | Windows、Linux、macOS（只支援 Apple 晶片） |
| 版本 | v0.12.0，2026-12-23 發布；七週內出了 14 個正式版 |
| 能做什麼 | 聊天、頻道、行事曆、搜尋、通話、會議 |
| 還不穩的部分 | 通話與會議。README 提醒可能斷音、加入失敗或當掉，重要會議請備好官方版 |

## 它借用 Teams 網頁登入，IT 不一定會被通知

權杖就像一張有時效的通行證，程式拿著它就能代表你讀訊息、發訊息。rusty-teams 在 Windows 上的流程是這樣：

1. 開一個隱藏的 WebView2 視窗（Windows 內建的 Edge 網頁元件），載入 Teams 網頁版。
2. 需要登入時，視窗才會跳出來。你在微軟的頁面輸入密碼。
3. 一段叫 [fetch.js](https://github.com/danieldaeschle/rusty-teams/blob/v0.12.0/crates/session/assets/fetch.js) 的程式讀取網頁儲存的權杖，快過期時再向微軟換新的。
4. Rust 主程式拿到權杖，自己向微軟送出請求。

**它沒有自己的應用程式註冊。** 換權杖時，它送出的是 Teams 網頁原本的用戶端編號。我從程式碼推論，IT 平常用「核准第三方應用程式」來把關的那一步，不會因為它而跳出來。公司的登入紀錄能不能分辨兩者，我沒有登入，所以沒有驗證。

它自己的兩份文件對第 4 步說法不同。端點清單寫「權杖不會離開網頁」，README 則寫由 Rust 送出請求。我查了 [native.rs 第 615 行](https://github.com/danieldaeschle/rusty-teams/blob/v0.12.0/crates/session/src/native.rs#L615)，主程式確實會把權杖放進請求，README 才是對的。

**所以你該怎麼做：** 不要以為沒跳出警告就代表公司允許。登入前自己先問。

## 聊天紀錄會存在電腦裡，而且沒有加密

| 資料 | 位置 | 保護方式 |
|---|---|---|
| 存取權杖 | 主程式的記憶體 | README 說不寫入硬碟、不寫進紀錄檔 |
| 微軟的登入狀態 | WebView2 的設定檔資料夾 | 網頁把權杖加密，但[解密金鑰也放在同一個設定檔](https://github.com/danieldaeschle/rusty-teams/blob/v0.12.0/crates/session/src/msal_key.rs)，保留 90 天 |
| 聊天快取 | `cache.sqlite3` | 檔案本身沒有加密 |
| Google 日曆的權杖 | 作業系統的金鑰庫 | 由作業系統保護 |

金鑰那一格要多解釋一下。Teams 網頁原本把金鑰放在暫時的 cookie，關掉就消失。rusty-teams 把它改成保留 90 天，這樣重開程式就不用重新登入。作者在程式註解裡說明這是刻意的取捨，因為同一個設定檔本來就有效力相當的登入 cookie。

聊天快取我實際打開確認過。程式停在登入畫面時，資料夾裡已經有 `cache.sqlite3`，用一般的 SQLite 工具就能讀出 `messages`、`chats`、`calendar_events` 等資料表。當時表裡沒有我的資料，因為我沒有登入。登入之後，**拿到這台電腦檔案的人，就可能讀到快取的聊天**，所以硬碟加密很重要。

**所以你該怎麼做：** 真的要用，先確認電腦的硬碟加密有打開。換電腦或離職前，把它的資料夾刪掉。

## 它能讀寫你的聊天、檔案和行事曆，功能也可能突然壞掉

專案維護了一份[非 Graph 端點清單](https://github.com/danieldaeschle/rusty-teams/blob/v0.12.0/docs/research/internal-endpoints.md)。Graph 是微軟公開給開發者用的 API；清單上的則多半是 Teams 網頁版自己在用的服務。扣掉個人版 Teams 和本機端點，我數到 117 個：

| 服務 | 端點數 | 會寫入 | Graph 不能取代 |
|---|---|---|---|
| 聊天服務 | 37 | 20 | 26 |
| 中介層（個人資料、會議設定等） | 16 | 6 | 7 |
| 聊天彙整（釘選、資料夾等） | 11 | 4 | 7 |
| 通話與會議 | 8 | 5 | 8 |
| 線上狀態 | 8 | 6 | 4 |
| Outlook 行事曆 | 8 | 6 | 7 |
| 其他 10 類 | 29 | 7 | 23 |
| **合計** | **117** | **54** | **82** |

「不能取代」是專案作者的判斷。這代表微軟哪天改了內部服務，功能就可能壞掉，README 也寫明這些 API 隨時會變。

Graph 的部分，工作帳號用到的權限名稱我在程式碼裡找到 18 個，包含 `Chat.ReadWrite`（讀寫聊天）、`Files.ReadWrite.All`（讀寫你能存取的檔案）和 `Calendars.ReadWrite`（讀寫行事曆）。它能做的事跟你本人在 Teams 裡差不多，沒有「只給唯讀」的登入選項。

想逐條看，可以用我做的[端點篩選頁](/images/blog/rusty-teams-unofficial-teams-client-review/audit/index.html)。

**所以你該怎麼做：** 把它當成拿到你整個 Teams 帳號的程式來看待。不能接受，就只用示範模式。

## 沒有找到偷傳資料的跡象，但登入後沒有測

我用兩種方法查：

- **查原始碼**：搜尋常見的分析與錯誤回報套件，沒有找到。專案的[開發規則](https://github.com/danieldaeschle/rusty-teams/blob/v0.12.0/GUARDRAILS.md)也要求拿掉 Teams 原本的追蹤請求。
- **看實際連線**：登入前每 0.05 秒記錄一次對外連線。第一次啟動只看到一個位址，對應到微軟的 `statics.teams.cdn.office.net`，同時存下 9 個提示音檔。之後三輪共 27 次停在登入畫面，都沒有看到對外連線。

這個結果有範圍：我用官方提供的環境變數關掉了更新檢查，正常使用時它會連 GitHub 看有沒有新版。極短的連線可能漏記，登入後的流量也沒有測。

另外，每次通話後它會在電腦裡留一份去識別化的通話報告，最多 30 份，可以在設定關掉。

## 硬碟省一半，記憶體有沒有比較省還不知道

測試電腦是 i9-13900KF、64 GB 記憶體、Windows 11。官方發布的執行檔，和我用同一版原始碼自己編譯的執行檔，兩種畫面各啟動 8 次。時間從開啟程式算到視窗出現，記憶體在視窗出現 2.5 秒後記錄。

| 執行檔與畫面 | 啟動時間中位數 | 最快到最慢 | 記憶體中位數 |
|---|---|---|---|
| 官方檔，登入畫面 | 0.47 秒 | 0.43 到 0.50 秒 | 86 MB |
| 自己編譯，登入畫面 | 0.46 秒 | 0.44 到 0.49 秒 | 85 MB |
| 官方檔，示範模式（有假聊天） | 0.81 秒 | 0.74 到 3.12 秒 | 122 MB |
| 自己編譯，示範模式 | 0.77 秒 | 0.76 到 3.47 秒 | 123 MB |

![rusty-teams 第一次啟動的畫面，只有一個電子郵件輸入框](/images/blog/rusty-teams-unofficial-teams-client-review/sign-in-email-prompt.webp)

自己編譯的版本跟官方檔差不多，代表官方檔沒有多塞拖慢啟動的東西。但這不能證明兩個檔案的內容完全相同。

另外，我在電腦很忙的時候也量過一輪：登入畫面中位數 0.57 秒，示範模式 1.02 秒，最慢一次 6.56 秒。兩輪數據都放在文末。

安裝大小也量了：

| 項目 | 大小 |
|---|---|
| rusty-teams v0.12.0 官方執行檔 | 202 MB |
| 官方 Teams 26334.1708 安裝資料夾 | 411 MB |
| WebView2（Windows 共用，兩者都要） | 1,199 MB |

**硬碟上大約是官方版的一半。記憶體我不下結論**，原因有兩個：

- 我量的是登入前。登入後，rusty-teams 也會在背景開一個 Teams 網頁，記憶體一定會增加。
- 這台電腦的官方 Teams 已經在背景執行。重開它可能會自動登入，所以我沒有量它的登入畫面。

**所以你該怎麼做：** 只是為了省記憶體，先不用急著換，登入後它也會在背景開一個 Teams 網頁。

## 公司要用，先拿這五件事問 IT

最具體的理由是一個真實回報。有人在 v0.11.0 發現，公司明明禁止在非公司電腦上複製 Teams 內容，在 rusty-teams 裡卻[可以複製貼到別的程式](https://github.com/danieldaeschle/rusty-teams/issues/1439)。

作者在 12 月 25 日回覆，會議主辦人和敏感度標籤的禁止複製已經在開發版補上。但還有一種是公司依裝置限制，由微軟的防護服務直接加在網頁上，**程式看不到這種限制**。我測的 v0.12.0 早於這次修正。

其他要問的事：

| 要問的事 | 為什麼 |
|---|---|
| 准不准用非官方客戶端 | [微軟服務合約](https://www.microsoft.com/servicesagreement)有條款禁止讓未授權的第三方程式存取服務。它主要規範個人帳號，公司帳號要看公司自己簽的合約 |
| 登入規則會不會擋 | 公司可以用[條件式存取](https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-session)限制裝置，或要求流量經過監控 |
| 聊天快取怎麼清 | 離職或電腦遺失時，IT 的清除流程不一定包含這個資料夾 |
| 能不能安裝 | Windows 執行檔沒有程式碼簽章，有些公司的安裝規則會擋 |
| 能不能接 AI 工具 | 它內建 MCP，讓 Claude Code 等工具讀取你選的聊天。預設關閉，送出前也預設要你確認 |

我把這些整理成[詢問信產生器](/images/blog/rusty-teams-unofficial-teams-client-review/audit/index.html)，勾選公司的情況，就會產生一封可以直接寄給 IT 的信。

## 想先看看，用示範模式就不用登入

用示範模式。它的資料只放在記憶體，也不會啟動登入流程。先從[發布頁](https://github.com/danieldaeschle/rusty-teams/releases/tag/v0.12.0)下載 `rusty-teams-0.12.0-windows-amd64.exe`，在下載資料夾開啟 PowerShell。

確認檔案真的由這個專案建置（需要先安裝 GitHub CLI）：

```powershell
gh attestation verify .\rusty-teams-0.12.0-windows-amd64.exe --repo danieldaeschle/rusty-teams
```

關掉更新檢查，再開啟示範模式：

```powershell
$env:RUSTY_TEAMS_DISABLE_UPDATES = '1'
.\rusty-teams-0.12.0-windows-amd64.exe --demo
```

標題列出現「示範」兩個字，就代表沒有使用真的帳號。我下載的檔案通過了驗證，對應到 v0.12.0 的原始碼版本 `ce8c7e8`。

## 公司想自己審查再發，可以從原始碼編譯

可以，我照專案的[自動建置流程](https://github.com/danieldaeschle/rusty-teams/blob/v0.12.0/.github/workflows/build.yml)在 Windows 上編成功了：

- 用 Rust 1.100.1 和 Visual Studio 2022 建置工具，同時跑 10 個編譯工作，主程式花了 13 分 29 秒。
- 編出來的執行檔是 191 MB。
- 我另外跑了負責登入與權杖的 `session` 模組測試，169 個全部通過。這些是作者寫的測試，不等於資安稽核。

公司若想自己審查再發給同事，這條路走得通。編譯會用到不少記憶體，建議先關掉其他大型程式。

## 我們沒有測的部分

- 沒有登入，所以登入後的記憶體、流量、訊息收發和通話品質都沒有數據。
- 端點和權限來自閱讀程式碼與文件，不是攔截真實流量。
- 這不是法律意見。公司合約怎麼寫，要由公司判斷。

原始數據與腳本：[官方檔](/images/blog/rusty-teams-unofficial-teams-client-review/bench/results/round2-official/runs.csv)、[自己編譯](/images/blog/rusty-teams-unofficial-teams-client-review/bench/results/round2-selfbuilt/runs.csv)、[電腦忙碌時的第一輪](/images/blog/rusty-teams-unofficial-teams-client-review/bench/results/round1-busy-official/runs.csv)、[measure.py](/images/blog/rusty-teams-unofficial-teams-client-review/bench/measure.py)、[endpoints.json](/images/blog/rusty-teams-unofficial-teams-client-review/audit/endpoints.json)。

公司想導入開源工具，卻不確定會碰到哪些資料？[歡迎找我們一起評估](https://yanchen.app/services/)，我們會像這篇一樣，把證據和沒測到的地方都寫清楚。

## 來源

- [rusty-teams 原始碼與文件 v0.12.0](https://github.com/danieldaeschle/rusty-teams/tree/v0.12.0)，星數與版本於 2026-12-26 查詢
- [Issue #1439：企業的禁止複製設定](https://github.com/danieldaeschle/rusty-teams/issues/1439)
- [微軟：條件式存取的工作階段控制](https://learn.microsoft.com/en-us/entra/identity/conditional-access/concept-conditional-access-session)
- [微軟服務合約](https://www.microsoft.com/servicesagreement)
- 題目起點：[Threads 上的 GitHub 本週熱門專案整理](https://www.threads.com/@cloudriverisland/post/DhWvSFcFZLY)
