> **懶人包**
> - Cinetic 是 Claude Code 的免費外掛，讓 Claude 寫程式做出產品介紹影片。**只做一兩支、需求又寫得清楚，不用裝。** 我們做了 12 支來比，成品看不出誰裝了外掛。
> - **要配樂音效，或之後會一直改字重做，才裝 Cinetic。** 它每支都有聲音、音量剛好，重新輸出也快很多。
> - 裝了比較貴：平均一支約 2.7 美元，不裝是 1.2 美元。
> - 不要只給一句話需求。三支都自己加了產品沒有的功能，還拍成賣點。拿去介紹真產品，就變成不實宣傳。文中有一段需求範本可以照抄。
> - 中文影片要多檢查一步：字幕停太短，它看不出來，文中附一支檢查程式。
> - 交件前自己從頭看一遍，再把專案換個資料夾重新輸出一次，確認日後真的改得動。

想做一支 30 秒的產品介紹影片，又不會剪輯軟體，可以請 Claude Code 寫程式畫出來。問題是，要不要先裝別人做好的影片外掛？裝了會比較好看，還是只是比較貴？

我們用同一個虛構產品做了 12 支 30 秒影片，比較三種做法：裝 Cinetic、裝另一套叫 HyperFrames 的工具，以及什麼都不裝。再把影片打亂編號評分。

12 支都可以自己看：[兩兩對照頁](https://yanchen.app/images/blog/cinetic-studio-claude-code-product-film-test/lab/compare.html)可以任選兩支同步播放、拖時間軸。

## 該不該裝？看你要做幾支、會不會一直改

| 你的情況 | 建議 |
|---|---|
| 需求寫得很清楚，只做一兩支 | 先不裝。US$1.24 就能拿到可用的影片，再請 Claude 把音量調到 −15 LUFS |
| 要有配樂音效，之後會一直改字重算 | Cinetic Studio |
| 團隊熟 HTML 和 CSS，想用瀏覽器預覽 | HyperFrames |
| 已經有 Remotion 專案 | 沿用 Remotion，或用 Cinetic 第 2 版，先確認公司人數和授權 |

這個結果和我們之前用[水墨片頭測 HyperFrames 20 次](https://yanchen.app/blog/hyperframes-claude-code-animation-skills/)的發現一致：需求夠清楚時，成品看不出誰裝了 skill，差別在過程和細節。

如果你要的是把文章變成有旁白的影片，看[解說片實測](https://yanchen.app/blog/explainer-video-claude-code-explainer-film-test/)；想先了解用 React 寫影片，看 [Remotion 文字動畫那篇](https://yanchen.app/blog/claude-code-remotion-kinetic-typography/)。

## Cinetic 是什麼？讓 Claude 寫程式做影片的外掛

[Cinetic](https://github.com/Leonxlnx/cinetic) 是給 coding agent 用的動態設計 skill。你給一段需求，agent 寫程式畫出每一格，配上聲音，最後交出影片和可以再改的原始碼。它不會生成 AI 影像，畫面都是程式畫的。

| 項目 | 2026-12-26 查到的狀態 |
|---|---|
| 作者 | Leon Lin（GitHub 帳號 Leonxlnx），絕大多數 commit 來自這個帳號 |
| 授權 | MIT |
| 版本 | 3.0.0，2026-12-16 發布；repo 在 2026-09-28 公開 |
| 星數 | 13,245 |
| 需要 | Python 3.10 以上、FFmpeg；完整工具要再裝 numpy、scipy、skia-python、uharfbuzz、opencv |

repo 裡其實有兩個 skill，安裝前要先分清楚：

| Skill | 用什麼畫 | 什麼時候用 |
|---|---|---|
| `cinetic-studio`（第 3 版） | 不限定，附的工具是 Python 加 Skia | 官方建議新影片用這個，本文測的也是它 |
| `cinetic`（第 2 版） | Remotion（React） | 延續舊專案。Remotion 有自己的授權，超過 3 人的公司要買 |

## 怎麼安裝？裝好先跑兩個檢查

在專案資料夾執行：

```bash
npx skills add Leonxlnx/cinetic --skill cinetic-studio
python -m pip install numpy scipy skia-python uharfbuzz opencv-python-headless
```

也可以照 README 的另一種方式，把 `skills/cinetic-studio` 整個資料夾複製到專案的 `.claude/skills/`。我們用的是複製，這樣能固定在同一個 commit（`3f7836b`）。

裝好後先跑兩個檢查。repo 要先 clone 下來：

```bash
git clone https://github.com/Leonxlnx/cinetic.git
cd cinetic
python evals/studio.py
python skills/cinetic-studio/scripts/fx_preview.py --sheet out/FX.png --movie out/FX.mp4
```

這台 Windows 11 電腦上，第一個自我測試 19 秒全過，第二個 8 秒算出 12.8 秒的特效預覽，都沒有用到顯示卡。

## 怎麼比的？同一個產品做 12 支

產品是虛構的記帳 App「收據盒」：拍一張收據，自動變成一筆帳，月底直接看到總額。用虛構產品，才能把對錯定死，每支影片都對同一份答案。

| 組別 | 需求 | 次數 |
|---|---|---|
| Cinetic Studio | 完整需求 | 3 |
| Cinetic Studio | 一句話 | 3 |
| HyperFrames 核心 4 個 skill | 完整需求 | 3 |
| 沒有 skill | 完整需求 | 3 |

完整需求有 8 條，包含三張收據的店名和金額、總額 NT$1,600、兩句指定文案、字幕至少停 1.5 秒、最後 1 秒停住。一句話需求只有產品簡介加「30 秒、中文」。

每次都是全新資料夾、全新對話，模型是 Claude Opus 5.5，看不到我們自己的設定，中途不介入。算圖只用 CPU（i9-13900KF），最多 8 個執行緒。

## 需求寫清楚時，看不出誰裝了外掛

這次看不出來。先看三組各一支：

![Cinetic Studio、HyperFrames、沒有 skill 三組各一支影片，在開場、第二張收據、總額、抽屜文案、結尾五個時間點的畫面對照](/images/blog/cinetic-studio-claude-code-product-film-test/three-groups.jpg)

9 支完整需求的影片，規格全部正確：1920×1080、30fps、剛好 30 秒，最後 1 秒停住，字幕最短停 1.8 秒。內容 8 條全過的有 8 支，沒過的 1 支是 Cinetic 做的：

![Cinetic 第 1 支在總額段落的放大畫面，紅框標出「交通」標籤貼到 NT$1,200，以及晨光早餐店那一列被畫面底部切掉](/images/blog/cinetic-studio-claude-code-product-film-test/cinetic-cropped-ledger.jpg)

總額出現的那 4 秒，帳本最後一列被畫面底部切掉一半，「交通」標籤也貼到金額上。Claude 交件前有自己看過截圖，還是放行了。

### 請 AI 評分要評好幾次，名次每輪都在變

我們把 9 支打亂編號，做成每秒一格的截圖，交給另一個不知道組別的 Claude 排名，總共三輪，每輪換順序也換截圖時間點：

| 影片 | 第一輪 | 第二輪 | 第三輪 |
|---|---|---|---|
| 沒有 skill，第 1 支 | 4 | 6 | 1 |
| 沒有 skill，第 2 支 | 5 | 4 | 6 |
| 沒有 skill，第 3 支 | 2 | 2 | 4 |
| HyperFrames，第 1 支 | 1 | 5 | 3 |
| HyperFrames，第 2 支 | 3 | 8 | 5 |
| HyperFrames，第 3 支 | 6 | 7 | 7 |
| Cinetic，第 1 支 | 9 | 9 | 9 |
| Cinetic，第 2 支 | 8 | 1 | 2 |
| Cinetic，第 3 支 | 7 | 3 | 8 |

三輪都一致的只有一件事：被切掉帳本的那支墊底。其他名次每輪都在跳，Cinetic 第 2 支甚至從第 8 名變成第 1 名。

第一輪 Cinetic 三支全排最後，我們回去看原尺寸畫面，發現其中兩支是被截圖冤枉的。Cinetic 喜歡讓金額從收據飛進帳本，飛行大約 0.2 秒，截圖剛好停在半路，看起來就像文字疊在一起。第二、三輪註明「飛行途中的重疊不算」，名次就變了。

**所以你該怎麼做：** 想用 AI 幫影片打分數，記住兩點：**不要只評一次，也不要只給截圖就相信它說的重疊**。

## Cinetic 好在聲音和重新輸出的速度

### 聲音：每支都有，音量也剛好

| 組別 | 有聲音 | 音量（LUFS） |
|---|---|---|
| Cinetic（6 支） | 6 支 | −15.1 到 −14.5 |
| HyperFrames | 1 支 | −17.6 |
| 沒有 skill | 3 支 | −31.3 到 −25.9 |

LUFS 是平均響度，數字越接近 0 越大聲。Cinetic 的說明寫了網路影片從 −15 到 −14 開始調，6 支都照做；沒有 skill 的三支明顯偏小聲。

需求寫的是「音樂和音效可有可無」，所以 HyperFrames 兩支沒聲音不算錯。另外，Cinetic 附了一份可下載的音效清單，但 6 支都選擇用程式合成聲音，沒有一支用到它。

**所以你該怎麼做：** 不裝外掛的話，交代 Claude 把音量調到 −15 LUFS。需要配樂就在需求裡寫明，不要寫「可有可無」。

### 重新輸出：改字以後不用等很久

做完以後，我們把每個專案複製出來，一次只跑一支，重新算一遍：

| 組別 | 重新算圖 | 尖峰記憶體 |
|---|---|---|
| Cinetic，完整需求（30fps） | 48、58、93 秒 | 6.1 到 7.8 GB |
| Cinetic，一句話（60fps） | 128、177、316 秒 | 2.0 到 6.3 GB |
| HyperFrames（30fps） | 34、59、87 秒 | 沒量準，不列 |
| 沒有 skill（30fps） | 214、345、386 秒 | 1.1 到 1.2 GB |

Cinetic 的專案會同時開比較多行程分頭畫格子，所以快，也比較吃記憶體。之後要反覆改字、重算的話，這個差距很有感。

一句話需求沒指定格率，Cinetic 三支都用它預設的 60fps，要畫的格數變兩倍。**趕時間就在需求裡寫 30fps。**

## 裝了比較貴，錢花在讀說明和反覆檢查

| 組別 | 平均費用 | 最低到最高 | 平均 token | 模型工作時間 |
|---|---|---|---|---|
| 沒有 skill | US$1.24 | 1.14 到 1.33 | 115 萬 | 4.3 分鐘 |
| Cinetic，完整需求 | US$2.73 | 2.20 到 3.54 | 312 萬 | 10.3 分鐘 |
| Cinetic，一句話 | US$2.99 | 2.84 到 3.11 | 379 萬 | 10.3 分鐘 |
| HyperFrames | US$3.04 | 3.00 到 3.09 | 458 萬 | 9.4 分鐘 |

費用是 Claude Code 回報的 API 牌價，用訂閱方案不會另外收這筆錢。token 大部分是重複讀取的快取。

Cinetic 光是主說明加 5 份參考文件就有 181 KB，它也會多做好幾輪檢查和微調，錢主要花在這裡。寫短需求也沒有比較省。

從開始到交件，實際等了 13 到 49 分鐘。那段時間電腦同時在跑別的工作，所以這個數字不拿來比較快慢。

**所以你該怎麼做：** 先不裝，做一支看看。對聲音不滿意，或發現自己一直在改，再裝。

## 只給一句話需求，它會自己幫產品加功能

它會自己幫產品加功能。我們只說了「拍收據、自動變成一筆帳、月底看總額」，三支都多出這一段：

![一句話需求做出的三支影片，字幕分別是「連分類都幫你分好」「類別也自動分好」「花在哪裡，自動分好」](/images/blog/cinetic-studio-claude-code-product-film-test/short-brief-extra-features.jpg)

其中兩支還秀出「比 11 月少花多少」，一支寫「每一筆，都留著原本的收據」。第 1 支的帳本裡出現了全家、誠品這些真實店名。

影片看起來更豐富，拿去介紹真產品就變成不實宣傳。給完整需求的 9 支，沒有一支把自動分類寫進字幕。

**所以你該怎麼做：** 需求至少寫這五項，可以直接照抄再填空：

```text
產品只有這些功能：（逐條列出）。沒列的功能不要出現在畫面或字幕裡。
畫面上的店名、金額、人名：（直接給資料），不要用真實品牌。
必須出現的句子：（逐字給）。
規格：30 秒、1920×1080、30fps，最後 1 秒停住。
交出 render.sh；用到的 skill 程式要複製進專案。
```

前四項對應我們完整需求的寫法，最後一項來自下一段踩到的問題。

## 交接前換個資料夾重做一次，不然可能改不動

不一定。我們複製專案時沒帶 `.claude/skills`，12 支裡有 3 支算不出來：

- Cinetic 1 支、HyperFrames 2 支，程式直接引用 skill 資料夾裡的檔案。
- HyperFrames 其中 1 支更麻煩：算圖步驟失敗了，腳本卻繼續往下跑，拿舊的中間檔合成影片，最後顯示正常結束。我們是看到「6 秒就算完」才起疑。

把 skill 資料夾帶上、舊影片先刪掉之後，12 支全部重建成功。9 支用 Python 畫的影片，抽查的 30 格和原本完全一樣。

**所以你該怎麼做：** 交接或歸檔之前，把專案複製到新資料夾、刪掉所有 mp4，再跑一次 `render.sh`，才算真的留下了可以改的原始碼。

## 做中文影片，要自己檢查字幕停多久

Cinetic 3.0.0 有兩個地方用空格來切字，中文沒有空格就會出問題。GitHub 上已經有人回報，我們在本機都重現了。

### 字幕太快，它不會提醒

`review.py --plan` 會看分鏡表，提醒哪句字幕停太短。同樣停 0.5 秒：

| 字幕 | 它算幾個字 | 有沒有提醒 |
|---|---|---|
| Your editing agent turns a sentence into a film | 9 | 有 |
| 用 AI Agent 把一句話變成影片 | 4 | 有 |
| 你的剪輯助理可以把一句話變成影片 | 1 | 沒有 |

我們寫了一支[中文字幕停留檢查腳本](https://yanchen.app/images/blog/cinetic-studio-claude-code-product-film-test/lab/scripts/cjk_read_check.py)，吃同一份分鏡表，中文一字算一個：

```bash
python cjk_read_check.py edit.json --fps 60
# 太短 0.50s（至少 2.67s，16 字）你的剪輯助理可以把一句話變成影片
```

預設標準是每秒最多 6 個字、最少停 1.5 秒。這是我們自己訂的起點，可以用 `--max-cps` 和 `--min-sec` 調整。

### 逐詞出現的動畫會直接報錯，要多插一個空格

`kinetic.py` 的 `Phrase` 可以把一句話分成幾組，逐組出現。中文句子丟進去會得到：

```text
ValueError: Each group must cover its words exactly once, in reading order.
```

解法是在分組的地方插入 hair space（`\u200a`），這是 issue 回報者提供的做法。我們用 Noto Sans TC 量過，「一句話，變成一部片。」插兩個 hair space，整句只寬 1.3%；用一般空格會寬 4.5%。

這次 6 支 Cinetic 影片都沒有用到 `kinetic.py`，所以沒撞到這個錯。你如果指定要逐詞動畫，就會遇到。

## 這份實驗的限制

- 每組只有 3 支、只有一個題目。費用差 2 倍以上看得出來，成品好壞的小差距看不出來。
- 評分者是 AI，看的是截圖，沒有真人觀眾，也沒有評音樂好不好聽。
- 過程中電腦重開機兩次、記憶體不足一次，打斷了 5 次製作。這 5 次另外放、從頭重跑，沒有算進 12 支，也沒有算成工具失敗。
- 沒有測直式影片、真實產品素材，也沒有測 Cinetic 第 2 版。
- 官方範例的動態模糊很重。5 秒的 Jump 範例在電腦忙碌時算了 4 分 17 秒，我們的影片沒有做到那種程度。

## 可以帶走的檔案

- [12 支影片對照頁](https://yanchen.app/images/blog/cinetic-studio-claude-code-product-film-test/lab/compare.html)
- [原始數據 runs.json](https://yanchen.app/images/blog/cinetic-studio-claude-code-product-film-test/lab/runs.json)：費用、token、算圖時間、音量、三輪評分和每條瑕疵
- [完整需求](https://yanchen.app/images/blog/cinetic-studio-claude-code-product-film-test/lab/briefs/detailed.md)、[一句話需求](https://yanchen.app/images/blog/cinetic-studio-claude-code-product-film-test/lab/briefs/short.md)、[共用環境限制](https://yanchen.app/images/blog/cinetic-studio-claude-code-product-film-test/lab/briefs/common.md)
- [執行腳本](https://yanchen.app/images/blog/cinetic-studio-claude-code-product-film-test/lab/scripts/run.py)、[量測腳本](https://yanchen.app/images/blog/cinetic-studio-claude-code-product-film-test/lab/scripts/measure.py)、[重建測試](https://yanchen.app/images/blog/cinetic-studio-claude-code-product-film-test/lab/scripts/rebuild2.py)，路徑要改成你自己的

想把這種流程放進團隊，例如固定的影片規格、自動檢查、改一個字就重新輸出，可以看[我們的服務](https://yanchen.app/services/)。

## 研究起點與來源

題目來自 [Threads 上的一篇 GitHub 每週熱門專案整理](https://www.threads.com/@cloudriverisland/post/DhWvSFcFZLY)。本文的規格以官方資料為準，數據都是我們實測。

- [Cinetic README](https://github.com/Leonxlnx/cinetic)、[3.0.0 發布頁](https://github.com/Leonxlnx/cinetic/releases/tag/v3.0.0)、[MIT 授權](https://github.com/Leonxlnx/cinetic/blob/main/LICENSE)
- [Cinetic 第 2 版的安裝與 Remotion 授權說明](https://github.com/Leonxlnx/cinetic/blob/main/docs/setup.md)
- [issue #65：中文字幕不會提醒停留太短](https://github.com/Leonxlnx/cinetic/issues/65)
- [issue #25：沒有空格的語言無法分組](https://github.com/Leonxlnx/cinetic/issues/25)
- [HyperFrames](https://github.com/heygen-com/hyperframes)
