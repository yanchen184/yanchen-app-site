> **懶人包**
> - 開完會每個人記得的規則都不一樣，OpenSpec 就是解決這件事：先把規則寫成一份大家看過的文件，同意了才請 AI 寫程式。它免費開源。
> - **會影響金額、期限、權限，或要兩個單位以上同意的改動，才值得用。** 改錯字、換圖片直接改就好。
> - **時間要花在「審提案」這一步。** 3 次測試，AI 都主動列出會議沒講清楚的同一件事。這時回一句話就能解決，上線後才發現就是客訴。
> - 它的檢查指令只看格式，不看內容。規格寫 6 小時、程式寫 4 小時，它照樣通過，內容要請人或 AI 再審一次。
> - **兩個單位改到同一條規則時，不要用命令列歸檔**，後面那份會直接蓋掉前面那份，而且沒有警告。改叫 AI 用歸檔流程，它會停下來問人。
> - 文中附一支檢查程式，補上官方指令沒檢查的四件事。

會議開完，場地組記得「7 天前取消全退」，財務組記得「要扣手續費」，資訊組照第一版寫了程式。規格驅動開發的做法是先有一份各單位都看過、可以逐條驗收的規格，再開始做。

我們平常的專案用 OpenSpec 管規格，程式合進開發分支時同步一次。這次另外開一個乾淨的範例專案，把提案到歸檔走一遍，再故意放錯誤進去，看它擋得住什麼。範例是虛構的社區活動中心場地借用系統，有場地組、財務組、資訊組三個單位。

## OpenSpec 是什麼？先寫規則、審過才動程式的工具

[OpenSpec](https://github.com/Fission-AI/OpenSpec) 由兩個部分組成：專案裡的 `openspec/` 資料夾，放純文字的規格；以及命令列工具 `openspec`，負責建立、檢查和歸檔。它會另外裝幾支 skill（寫給 AI 看的做事說明），讓 Claude Code、Codex 這類工具照流程寫規格。

我們在 2026 年 12 月 27 日查到的狀態：77,899 顆星、MIT 授權，最新版 2.4.2（12 月 21 日發布）。版本更新很快，從 11 月 17 日的 2.1.0 到 2.4.2 之間發了 6 版，所以指令裡最好寫死版本號。

![一次變更的五個步驟：提案、規格差異、審過、實作、歸檔，審過這一步用黃色標出](/images/blog/openspec-spec-driven-development-test/openspec-change-flow.webp)

資料夾分成兩邊，先記住這個分法：

| 位置 | 放什麼 | 誰會看 |
|---|---|---|
| `openspec/specs/` | 系統**現在**的規則 | 所有單位，有爭議時以這份為準 |
| `openspec/changes/<變更名稱>/` | **打算改**的內容：提案、規格差異、設計、任務清單 | 審這次變更的人 |
| `openspec/changes/archive/` | 做完的變更，資料夾名稱帶日期 | 之後想知道當初為什麼這樣改的人 |

## 怎麼安裝？記得只裝在這個專案

需要 Node.js 22.20.0 以上。在專案根目錄執行：

```bash
npx -y @fission-ai/openspec@2.4.2 init --tools claude --scope project --language "繁體中文（台灣）"
```

- `--language` 會在 `openspec/config.yaml` 寫入語言設定，之後 AI 產生的文件用繁體中文，`SHALL`、`MUST` 這類關鍵字保留英文。
- `--scope project` 把 skill 裝在這個專案裡。**從 2.1.0 開始，新專案沒加這個參數，skill 會裝到整台電腦共用的 `~/.agents/skills/`**，每個專案都看得到。我們第一次就漏了，多出 7 支全域 skill，事後手動移除。

網路上的教學常寫 `/opsx:propose`，那是 1.x 的指令，2.0 已經移除，官方 repo 的 `docs/` 裡也還有舊寫法。現在是 `/openspec-propose`。

## 需求要寫成有日期、有金額的例子，才驗收得了

現況規格長這樣，一條需求加上幾個情境：

```markdown
### Requirement: 取消退費
系統 SHALL 在使用日前 3 天（含）以上取消時全額退費，其餘不退費。

#### Scenario: 太晚取消
- **GIVEN** 場地費 1000 元，使用日為 6 月 10 日
- **WHEN** 申請人在 6 月 8 日取消
- **THEN** 系統退費 0 元
```

需求是一句規則，情境是一個有日期、有金額的例子。不懂程式的承辦人看得出對錯，工程師可以直接改寫成測試。寫的時候檢查一件事：**沒看過程式的人，能不能憑這個情境判斷系統做對了？**

## 把會議紀錄交給 AI，它會找出沒講清楚的事

我們寫了一份 7 點的[會議紀錄](/images/blog/openspec-spec-driven-development-test/lab/ai/meeting.md)，裡面有三個容易出錯的地方：退費期限先說 5 天、後來改成 7 天；新規則只適用 3 月 1 日以後的預約；里民折扣這次不決定。然後在 Claude Code 輸入：

```text
/openspec-propose update-refund-rules 依照 meeting.md 的會議結論提出變更。只寫規格文件，不要改程式。
```

跑 3 輪，每輪約 1 分鐘，都產出提案、規格差異、設計和任務清單，`validate --strict` 都通過。我們逐條對照會議紀錄，3 輪都用了 7 天而不是 5 天，里民折扣都列為「不在範圍內」，各寫了 13 個情境。

更有用的是提案裡多出來的一段。3 輪都列了同一個問題，這是第 1 輪的原文：

> 會議沒有明講舊預約遇到停班停課怎麼退。本提案依決議第 6 點的字面，把停班停課全額退費視為新規則的一部分，因此 2027-03-01 前完成的預約不適用，仍照舊規則退費。若場地組和財務組希望舊預約也適用，實作前須先修改規格。

會議第 5 點說停班停課「不管什麼時候取消都全額退費」，第 6 點說舊預約「照舊規則」，兩點碰在一起就沒有答案。這種問題在規格階段，回一句話就能解決；等程式上線、民眾打電話來，就是客訴。

**所以你該怎麼做：** 拿到提案，先看「不在範圍內」和它列出的疑問，把問題帶回會議問清楚，再讓它寫程式。

## 審過之後，三個指令做完

假設兩個單位回覆「停班停課不分新舊預約，一律全額退費」，接下來是三個指令：

```text
/openspec-update-change update-refund-rules 場地組和財務組回覆：停班停課不分新舊預約，都全額退費。
/openspec-apply-change update-refund-rules
/openspec-archive-change update-refund-rules
```

第一個改規格，第二個照任務清單寫程式和測試，第三個把規格差異併進 `openspec/specs/`，再把變更資料夾移到 `archive/`。

我們另外寫了 14 題驗收，包含第 7、6、3、2 天的邊界、999 元退一半、適用日當天預約，AI 事前看不到題目：

| | 第 1 輪 | 第 2 輪 | 第 3 輪 |
|---|---|---|---|
| 14 題驗收 | 14/14 | 14/14 | 14/14 |
| 歸檔後 `validate --specs --strict` | 通過 | 通過 | 通過 |
| 四個指令總時間 | 245 秒 | 251 秒 | 221 秒 |
| 換算 API 費用 | 1.97 美元 | 1.93 美元 | 2.01 美元 |

3 輪改規格時都多提醒一件事：停班停課的規則沒有生效日，程式一部署就會適用，不會等到 3 月 1 日。成品可以直接看：[歸檔後的規格](/images/blog/openspec-spec-driven-development-test/lab/result/openspec/specs/venue-booking/spec.md)、[當初的提案](/images/blog/openspec-spec-driven-development-test/lab/result/openspec/changes/archive/2026-12-27-update-refund-rules/proposal.md)。

## 檢查指令只看格式，不看內容對不對

這是我們每次同步規格都會跑的指令：

```bash
OPENSPEC_TELEMETRY=0 npx -y @fission-ai/openspec@2.4.2 validate --specs --strict
```

前面的環境變數用來關閉匿名使用統計，官方說明只收指令名稱和版本。在 PowerShell 要分兩段寫：

```powershell
$env:OPENSPEC_TELEMETRY='0'
npx.cmd -y @fission-ai/openspec@2.4.2 validate --specs --strict
```

我們拿正確的規格，每次只放進一個錯誤，共 20 種，用 2.1.0 和 2.4.2 各跑一遍。兩版結果完全相同：

| 錯誤類型 | 不加 `--strict` | 加 `--strict` |
|---|---|---|
| 格式錯誤 14 種 | 擋下 7 種 | **擋下 11 種** |
| 內容錯誤 6 種 | 0 種 | **0 種** |

加了 `--strict` 才會擋的有四種：沒寫 `SHALL`／`MUST`、情境漏寫 `THEN`、任務清單沒有打勾格、Purpose 太短。最後一項對中文比較嚴，門檻是 50 個字元，中文就是要寫滿 50 個字。

沒擋下的三種格式錯誤：

- `MODIFIED` 的需求名稱打錯，或把已經存在的需求寫成 `ADDED`。validate 會提示「歸檔時會被拒絕」，但結果仍算通過，要到歸檔才真的停下來。
- 標題寫成 `### 需求：取消退費`。單獨檢查現況規格時完全沒有提示，要等有人提案改它前面那條需求才報錯，而且訊息指向的是另一條需求。**`Requirement` 和 `Scenario` 請保留英文。**

![情境漏寫 THEN 時 validate 回報失敗，規格寫 6 小時而程式是 4 小時時 validate 顯示通過](/images/blog/openspec-spec-driven-development-test/validate-format-vs-content.webp)

**所以你該怎麼做：** 每次都加 `--strict`，但通過只代表格式對。金額、期限和日期要另外核對。

## 內容錯誤請 AI 再審一次，6 種都找得到

validate 不讀意思，也不看程式。同樣 6 種內容錯誤，我們請 Claude 只看檔案找問題，每種 3 次：

| 放進去的錯誤 | validate --strict | Claude 審查 |
|---|---|---|
| 需求寫 3 天前才退，情境 2 天前也全退 | 通過 | 3/3 找到 |
| 規格寫 6 小時，程式是 4 小時 | 通過 | 3/3 找到 |
| 兩條需求互相矛盾 | 通過 | 3/3 找到 |
| 只寫「適當處理」 | 通過 | 3/3 找到 |
| 提案寫 7 天，規格差異寫 5 天 | 通過 | 3/3 找到 |
| 情境只寫「依規定退費」 | 通過 | 3/3 找到 |

我們也送了 2 份自認正確的規格當對照，6 次裡有 5 次被提出問題，而且問得有道理：「同一時段只接受一筆」沒寫限同一個場地；退費改成 7 天，沒說舊預約怎麼辦。兩個都是我們寫範例時真的漏掉的。

這 6 種錯誤都很短、很明顯，真實規格比較長，命中率不會這麼漂亮。審查流程可以參考[規格交給 AI 前先審一輪](/blog/google-egm-elephant-goldfish-spec-review/)，提示詞在[測試程式](/images/blog/openspec-spec-driven-development-test/lab/ai-lab.mjs)裡。

**所以你該怎麼做：** 寫完規格就開一個新對話，請 AI 只找問題、不要改檔案。它提的問題逐條回答，答不出來的就是規格漏寫。

## 兩個單位改同一條規則，後面的會蓋掉前面的

場地組提案把退費期限改成 7 天，財務組提案加收 30 元手續費，兩邊都從「3 天」的舊版開始寫，改的是同一條「取消退費」。

官方的團隊指南建議先合併分支、再歸檔，並說第二個歸檔時會在規格檔出現衝突。我們照做，結果沒有衝突：

![兩個分支合併成功、兩次歸檔都顯示成功，最後主規格變回 3 天並扣手續費 30 元](/images/blog/openspec-spec-driven-development-test/archive-overwrites-first-change.webp)

兩次合併成功，兩次歸檔成功，`validate --strict` 也通過，但場地組的 7 天不見了。原因是兩份提案放在不同資料夾，git 看不到重疊；而 `MODIFIED` 會用整段新內容取代舊的。OpenSpec 只在「情境變少」時才會擋，兩邊的情境名稱相同就直接覆蓋。

官方也知道這個限制。[#1669](https://github.com/Fission-AI/OpenSpec/issues/1669) 還開著，在討論怎麼提早看出重疊；[#2033](https://github.com/Fission-AI/OpenSpec/issues/2033) 則在討論要不要把合併改由 AI 處理。2.3.0 起，命令列的規格合併已經進入維護模式，官方建議改用歸檔 skill。

所以我們在同樣的狀態改用 skill 跑 3 次：

```text
/openspec-archive-change b-handling-fee
```

3 次都沒有動任何檔案，都指出「直接同步會把 7 天改回 3 天」，並建議合併成「7 天＋扣 30 元」，等人決定。它還多發現一件事：任務都打勾了，程式卻沒有扣 30 元。

**結論：歸檔用 skill，不要在 CI 裡自動跑 `openspec archive --yes`。** `--yes` 連任務沒做完都會放行，只印一行警告。

## 放進自動檢查前，先補這四項

還有一個情況要小心：`openspec/specs/` 是空的時候，`validate --specs --strict` 會顯示 `No items found to validate.`，並回報成功。規格被誤刪，CI 照樣是綠燈。

我們把這次遇到的漏洞寫成 [check-specs.mjs](/images/blog/openspec-spec-driven-development-test/lab/check-specs.mjs)，只需要 Node.js，在專案根目錄執行，檢查四件事：

1. `openspec/specs/` 裡至少有一份規格。
2. 三級標題都是 `### Requirement:` 開頭。
3. 每個情境都有同名的測試。
4. 沒有兩個進行中的變更改到同一條需求。

CI 照這個順序跑：

```bash
npx -y @fission-ai/openspec@2.4.2 validate --specs --strict
npx -y @fission-ai/openspec@2.4.2 validate --changes --strict
node check-specs.mjs
```

第 3 項只比對名稱，而且只找 `test/` 底下的 `.mjs`，其他語言要改路徑和副檔名。拿它檢查前面 3 輪的成品，有 2 輪直接通過；第 2 輪有 5 個情境的測試換了說法，例如「停班停課當天取消」寫成「停班停課：當天取消全額退費」，行為正確，但要改成同名才會過。

## 跨部門怎麼分工？不懂程式的人只要看兩段

| 角色 | 要做的事 | 不用做的事 |
|---|---|---|
| 提需求的單位 | 看提案的「不在範圍內」和「待確認的假設」，核對情境裡的日期和金額 | 讀程式、學 Markdown |
| 專案經理、系統分析師 | 一次變更只談一件事；同一條需求同時有兩個提案時，先合併再審 | 自己從空白頁寫規格 |
| 資訊人員 | 規格和程式放在同一個合併請求，合併後用 skill 歸檔 | 用口頭轉述規則 |

規格都是純文字檔，放在內網的 Git 就能審、能比對、能追是誰改的。2.1.1 起 skill 隨套件一起安裝，不必再連 GitHub；內網電腦要先準備好 npm 套件來源。

小修不必走完整流程，改錯字、換圖片直接改就好。會影響金額、期限、權限，或要兩個以上單位同意的變更，才值得開一份提案。

## 這次測試的限制

- 範例專案很小，只有一份規格、一支程式。每組 3 次，看得出方向，不能當成精確比例。
- AI 部分用 Claude Code 2.1.357、模型 claude-opus-5-6，在 Windows 11 執行。換模型結果可能不同。
- 第一批 AI 測試作廢過一次：我們發現 Claude 讀到了電腦裡的個人規則，移到乾淨的資料夾後 3 組全部重做，文中只用重做的結果。
- 沒有測多個 repo 共用規格的 stores 功能，它還在測試階段。

## 常見問題

### OpenSpec 一定要搭配 AI 才能用嗎？

不用。規格是一般的 Markdown 檔，可以手寫，`validate` 和 `archive` 也不需要 AI。不過遇到兩個提案改同一條需求，命令列歸檔會直接覆蓋，手動使用時要先檢查重疊。

### OpenSpec 可以用中文寫規格嗎？

可以，內文、需求名稱、情境名稱都能用中文。`Requirement`、`Scenario`、`SHALL`、`MUST`、`WHEN`、`THEN` 要保留英文，檢查工具靠這些字判斷。

### 已經在跑的舊專案怎麼開始？

先替接下來要改的那一塊寫現況規格，不用一次補齊整個系統。之後每次變更都走提案，規格會跟著長大。

### validate 通過就代表規格沒問題嗎？

不代表，它只檢查格式。這次放進去的 6 種內容錯誤它全部放行，數字、矛盾和是否符合程式，要靠人或 AI 審查，再加上測試。

## 想把規格流程帶進公司

我們可以協助挑一個實際的跨部門需求，從會議紀錄做到第一份歸檔的規格，並把檢查接進你們的 Git。[看合作方式](https://yanchen.app/services/)。

## 延伸資源與原始資料

- 官方資料：[OpenSpec repo](https://github.com/Fission-AI/OpenSpec)、[更新紀錄](https://github.com/Fission-AI/OpenSpec/blob/main/CHANGELOG.md)、[團隊指南](https://github.com/Fission-AI/OpenSpec/blob/main/docs/team-workflow.md)、[怎麼寫好規格](https://github.com/Fission-AI/OpenSpec/blob/main/docs/writing-specs.md)，查核日期 2026 年 12 月 27 日
- 我們的資料：[全部檔案打包下載](/images/blog/openspec-spec-driven-development-test/lab/openspec-lab.zip)、[20 種錯誤的檢查結果](/images/blog/openspec-spec-driven-development-test/lab/validate-results.json)、[歸檔測試的完整輸出](/images/blog/openspec-spec-driven-development-test/lab/archive-output.md)、[AI 審查的 24 次回答](/images/blog/openspec-spec-driven-development-test/lab/ai/review-results.json)、[歸檔 skill 的 3 次回答](/images/blog/openspec-spec-driven-development-test/lab/ai/archive-results.json)
- 下一步：動手前先把需求問清楚，可以看[先問再做的實測](/blog/mattpocock-skills-ai-agent-discipline/)
