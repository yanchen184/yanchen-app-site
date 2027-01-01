> **懶人包**
> - **別人要自己改字，選 PPTX；自己上台講或傳連結，選會動的網頁簡報。** 我們讓 Claude 把同一份 10 頁提案各做 3 次來比。
> - PPTX 交出去前，一定要用 PowerPoint 開一次：3 份有 2 份的中文變成新細明體。文中附一支小程式，跑一次就修好。
> - 每個月都做同一種簡報，先做一份網頁範本再換內容最省：平均 1 分 43 秒、0.47 美元，也是問題最少的做法。
> - 從零寫網頁的畫面最有變化，但最慢也最貴：平均 6 分 50 秒、1.59 美元，而且 3 份有 2 份的大字在部分螢幕超出畫面。
> - 我們做好的動態範本可以下載，改開頭那段文字就能換成你的內容，標題會自己改字、投影片會摺起來飛走、骨牌會倒。

請 Claude 做簡報，會拿到兩種東西：能直接改字的 PPTX，或打開瀏覽器就能播、有動畫的網頁。選錯的代價是要重做，例如做了漂亮的網頁，主管卻想自己改兩個字。

我們用同一份提案做了 9 份，再用 PowerPoint 和瀏覽器逐份檢查，看各要多久、多少錢、打開後會出什麼問題。

## 該選 PPTX 還是網頁簡報？看誰要改、誰來講

| 你的情況 | 建議 |
|---|---|
| 主管或客戶要自己改字 | PPTX，交出去前用 PowerPoint 開一次檢查字型 |
| 自己上台講，想要動畫 | HTML 範本，先用會場的解析度看過每一頁 |
| 傳連結給人看 | HTML，但手機要橫拿，直拿時字很小 |
| 每個月都做同一種簡報 | 先做一份範本，再讓 Claude 換內容 |
| 只做一次、要特別的畫面 | 從零寫 HTML，多留時間檢查大字 |

## 怎麼比的？同一份內容，每種做法 3 次

測試內容是一份虛構公司「晨光機械」的提案，主題是把紙本點檢搬到手機。10 頁裡有封面、單一大數字、連鎖反應、流程對照、試辦結果、費用和時程，都是提案常見的頁面。數字也是虛構的，只用來檢查有沒有抄錯。

| 做法 | 交代 Claude 的事 |
|---|---|
| PPTX | 用 python-pptx 產生，文字要能在 PowerPoint 直接改，圖表用原生圖表 |
| 從零寫 HTML | 單一檔案、不用任何 JavaScript 函式庫，要有改字、摺紙、骨牌 3 種動畫 |
| 套 HTML 範本 | 給它做好的範本，只准改開頭的 JSON，不准改樣式和程式 |

三種做法都要求照抄內容、不加數字，做完自己截圖檢查再交。每次都是全新的對話，模型是 Claude Opus 5.6，2026-12-24 執行。完整提示詞放在[逐次結果](https://yanchen.app/images/blog/last-boring-slide-claude-cinematic-deck-remake/lab/results.json)，10 頁內容在[內容檔](https://yanchen.app/images/blog/last-boring-slide-claude-cinematic-deck-remake/lab/content.md)。

![同一份內容的三種成品，由上到下是 PPTX、從零寫 HTML、套範本，各取第 2、3、4、7 頁](/images/blog/last-boring-slide-claude-cinematic-deck-remake/three-ways.jpg)

*上排的 PPTX 是用 PowerPoint 匯出的畫面，中文已經變成新細明體，後面會說明怎麼修。下排第 4 頁的骨牌是倒下前的樣子。*

從零寫的版本畫面最有變化，64 張點檢表真的畫了 64 張。套範本的版本比較樸素，因為版型是固定的。

## 套範本最快也最便宜，從零寫最慢

| 做法 | 三次秒數 | 平均時間 | 平均費用 | 平均輸出 token |
|---|---|---:|---:|---:|
| PPTX | 145、202、144 | 164 秒 | $0.735 | 15.3k |
| 從零寫 HTML | 426、403、401 | 410 秒 | $1.589 | 37.4k |
| 套 HTML 範本 | 110、103、97 | 103 秒 | $0.466 | 7.4k |

時間從送出提示詞算到 Claude 交件，包含它自己截圖檢查。費用是 Claude Code 回報的 API 等值金額，用訂閱方案不會另外收這筆錢。

套範本比從零寫快 4 倍，差在輸出量：從零寫每次都要重新產生樣式和動畫程式，套範本只寫內容。但範本要先花時間做，表裡沒有算這筆成本。

**所以你該怎麼做：** 同一種簡報會做好幾次，先花時間做範本，或直接用後面附的那份。只做一份、之後不會再用，就不必為了它先做範本。

## 套範本問題最少，從零寫要檢查大字有沒有超出畫面

我們沒有採信 Claude 自己的回報，另外寫程式逐頁走完，再用不同螢幕尺寸量文字有沒有超出版面。

| 檢查項目 | PPTX | 從零寫 HTML | 套 HTML 範本 |
|---|---|---|---|
| 10 頁齊全、文字無缺漏 | 3／3 | 3／3 | 3／3 |
| 文字沒有超出版面或文字框 | 1／3 | 1／3 | 3／3 |
| 中文字型正常 | 1／3 | 3／3 | 3／3 |
| 3 種動畫都有播放 | 沒有要求 | 3／3 | 3／3 |
| 連按方向鍵後停在最後一頁 | 沒有檢查 | 3／3 | 3／3 |
| 列印成 PDF 是 10 頁 | 沒有檢查 | 3／3 | 3／3 |
| 檔案大小 | 52–55 KB | 23–29 KB | 約 14 KB |

從零寫的兩份都是第 3 頁「11 天」的大字出問題：一份在 1920×1080 和 1366×768 超出，另一份只在 1920×1080 超出。字級用得越大越有張力，換一個螢幕就越容易出界。

PPTX 的超出都不大，文字比文字框高 2 到 7 點，還看得到字，但在 PowerPoint 裡會貼到旁邊的東西。

**所以你該怎麼做：** 網頁簡報先接上會場的螢幕或切到同樣的解析度，把有大字的頁看過一遍。PPTX 就看文字框有沒有貼到旁邊的東西。

## PowerPoint 打開後中文變成新細明體，跑一支小程式就能修

這是 9 份裡最容易漏掉的問題。Claude 用 LibreOffice 轉圖檢查，看到的是正黑體；我們用 PowerPoint 16.0 開同一個檔，兩份的中文全是新細明體，分別是 53 段和 50 段文字。

![左邊是 PowerPoint 打開原檔顯示的新細明體，右邊是修正佈景主題後的微軟正黑體](/images/blog/last-boring-slide-claude-cinematic-deck-remake/pptx-font-fix.jpg)

原因在 python-pptx 內建的佈景主題，裡面有這一行：

```xml
<a:font script="Hant" typeface="新細明體"/>
```

`Hant` 是繁體中文。在我們的繁體中文 Windows 上，PowerPoint 照這一行選了字型。唯一正常的那份，是 Claude 那次剛好把這行改成 Microsoft JhengHei。我們也試過只改主題裡的東亞字型欄位 `a:ea`，沒有用。

修正程式會改掉主題裡的這個設定，不動內容：

```bash
python fix_pptx_font.py 原檔.pptx 新檔.pptx "Microsoft JhengHei"
```

兩份壞掉的檔案跑過後，各改了 2 處，再用 PowerPoint 打開，103 段文字全部變回正黑體，版面沒有多出新的超出。可以[下載修正程式](https://yanchen.app/images/blog/last-boring-slide-claude-cinematic-deck-remake/lab/fix_pptx_font.py)，只用 Python 內建套件。

也可以一開始就在提示詞加這句：

```text
佈景主題 theme1.xml 裡 script="Hant" 的字型，major 和 minor 都改成 Microsoft JhengHei。
```

**所以你該怎麼做：** 拿到 PPTX 先用 PowerPoint 打開看中文字型，不對就跑上面的修正程式。那句提示詞我們沒有另外重跑驗證，加了也要再開一次確認。

## 會動的簡報範本怎麼用？只改開頭那段文字

1. 下載[範本 starter.html](https://yanchen.app/images/blog/last-boring-slide-claude-cinematic-deck-remake/lab/starter.html)，用瀏覽器打開，按方向鍵或點畫面換頁。
2. 用文字編輯器打開，只改開頭 `id="deck"` 的那段 JSON。
3. 存檔，重新整理瀏覽器。

每一頁是一行，`layout` 決定版型：

```json
{
  "ink": "#1b1a17", "paper": "#f2ede4", "accent": "#c8321a",
  "slides": [
    {"layout": "cover", "effect": "selfedit",
     "dull": "第三季營運檢討", "title": "把退貨率降到 2%", "sub": "示範商店 客服部"},
    {"layout": "statement", "title": "每週 30 件退貨，理由都寫「其他」",
     "note": "沒有理由，就不知道要改哪裡", "exit": "fold"},
    {"layout": "domino", "title": "尺寸標錯一格，會倒到哪裡？",
     "items": ["標錯一格", "買錯尺寸", "退貨", "運費", "客人不再回來"]}
  ]
}
```

| 版型 | 適合放什麼 |
|---|---|
| `cover`、`statement`、`ask` | 封面、一句主張、要對方決定的事 |
| `number`、`metrics`、`cost` | 一個大數字、前後對照、費用 |
| `domino`、`compare`、`timeline` | 連鎖後果、流程對照、時程 |

要請 Claude 代填，把範本和內容放同一個資料夾，照我們測試時的說法交代：

```text
deck.html 是一份簡報範本，內容全在檔案開頭 id="deck" 的 JSON，
檔頭註解說明有哪些版型與效果。讀 content.md，把內容換成 content.md 的 10 頁。
只改 JSON，不要改 CSS 和 JS。文字與數字要全部出現，不要自己加數字。
做完自己截圖檢查每一頁再交。
```

填好的樣子可以看[晨光機械的範本成品](https://yanchen.app/images/blog/last-boring-slide-claude-cinematic-deck-remake/lab/template-deck.html)，也可以對照[從零寫的成品](https://yanchen.app/images/blog/last-boring-slide-claude-cinematic-deck-remake/lab/scratch-deck.html)和[PPTX 檔](https://yanchen.app/images/blog/last-boring-slide-claude-cinematic-deck-remake/lab/deck.pptx)。測試結束後，我們調過範本與範本成品的骨牌間距和倒下角度，內容沒有改；調整後重跑檢查，兩份都沒有文字超出或程式錯誤。

## 想自己做動畫的人：改字、摺紙、骨牌怎麼做

![三種動畫的過程，由上到下是標題自己改字、投影片摺起來、骨牌依序倒下](/images/blog/last-boring-slide-claude-cinematic-deck-remake/three-effects.jpg)

三種動畫都用瀏覽器內建的 Web Animations API，不需要安裝函式庫。

**改字**：先把舊標題反白，刪掉，再一個字一個字打上新標題。適合用在聽眾以為要講 A、主題卻是 B 的開場。

**摺紙**：把投影片複製成上下兩半，上半往下翻 180 度，再左右對摺，最後縮小飛走。早先的版本踩過一個坑：`clip-path` 加在父層，會連裡面的子元素一起裁掉，所以要裁的形狀得加在每一片紙上。

**骨牌**：每塊先倒到碰到下一塊為止，角度用兩塊的間隔和自己的高度算：

```js
const deg = Math.asin(Math.min(1, gap / height)) * 180 / Math.PI;
```

下一塊倒下後，前一塊會失去支撐，要跟著再落一次。我們第一版漏了這一步，結果中間幾塊斜停在半空，最後一塊還超出畫面。骨牌的總寬度也要留空間給最後一塊，因為它倒下後的長度就是原本的高度。

範本也處理了兩件容易忘的事：系統設定成「減少動態效果」時不播動畫；列印時一頁投影片印一張。

## 一般提案用小檔案就夠，簡報本身是作品才用 3D

這次的 3 種動畫參考了 The Last Boring Slide，一份公開的 Claude Artifact 簡報。我們先前量過它的檔案：

| 項目 | The Last Boring Slide | 我們的範本 |
|---|---|---|
| 檔案大小 | 5,083,803 bytes | 14,051 bytes |
| 做法 | three.js 與 WebGL | CSS 3D 與 Web Animations API |
| 規模 | 13 個場景、10 種轉場 | 9 種版型、3 種動畫 |
| 紙的質感 | 有光影和彎曲 | 平面翻摺，像卡紙 |
| 換成自己的內容 | 要改場景程式 | 改 JSON |

原作在我們的電腦第一次打開，約 35 秒才看到第一頁。它的紙張質感是 CSS 做不到的；如果簡報本身就是作品，值得用 WebGL。一般提案只需要在一兩個地方用動畫幫忙說明，小檔案就夠。

## 這次測試的限制

每種做法只有 3 次，內容只有一份，費用和時間會隨內容變動。畫面好不好看沒有找人評分，所以我們只寫量得到的結果。PPTX 只在一台 Windows 的 PowerPoint 16.0 檢查過，沒有測 Mac 版和 Google 簡報。

延伸閱讀：

- [open-slide：讓 AI agent 做簡報的框架](/blog/open-slide-ai-agent-presentation-framework)
- [用 Claude Code 做紙雕立體書網頁](/blog/papercraft-claude-code-pop-up-book-skill)

## 研究起點與來源

- 起點：[江江教練在 Threads 的重點整理](https://www.threads.com/share/BAaKaI6QQL)，介紹的是 @flux 的 [The Last Boring Slide](https://claude.ai/artifact/Cy2d8Vn63CnzCtonA1LSah)。9 份簡報、範本、檢查與修正程式都是我們自己做的。
- [Hacker News 討論串](https://news.ycombinator.com/item?id=50829626)：2026-12-09 投稿，2026-12-24 查詢時 90 分、85 則留言
- [MDN：Web Animations API](https://developer.mozilla.org/en-US/docs/Web/API/Web_Animations_API)、[MDN：clip-path](https://developer.mozilla.org/en-US/docs/Web/CSS/clip-path)
- 我們的檔案：[範本](https://yanchen.app/images/blog/last-boring-slide-claude-cinematic-deck-remake/lab/starter.html)、[字型修正程式](https://yanchen.app/images/blog/last-boring-slide-claude-cinematic-deck-remake/lab/fix_pptx_font.py)、[逐次結果與提示詞](https://yanchen.app/images/blog/last-boring-slide-claude-cinematic-deck-remake/lab/results.json)

公司的提案簡報想改成一份能重複使用的範本，可以看[我們的合作方式](https://yanchen.app/services/)。
