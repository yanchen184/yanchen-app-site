---
name: youtube-learn
description: 給一個 YouTube 教學影片網址，抓字幕與影格，把影片教的操作整理成一份可重用的 Claude skill（SKILL.md）。用於「看這支 YouTube 學起來」「把這個教學變成 skill」「youtube-learn <url>」。
---

# youtube-learn

YouTube 網址 → 字幕（transcript.md）＋影格（frames/）→ `skills/<slug>/SKILL.md`。

Claude 不會播放影片，讀的是字幕文字和截圖。

## 步驟

1. 抓字幕：
   `python -I <skill_dir>/scripts/fetch_transcript.py "<youtube-url>" transcript.md`
   - 輸出 `generated=True` 代表自動字幕，專有名詞可能聽錯，要用影格和標題校正。
   - 沒有字幕時腳本會報錯退出。告訴使用者要先用 Whisper 轉錄；影片沒有人聲就只靠影格。
2. 判斷要不要影格：影片會出現指令、公式、程式碼、按鈕或選單就要；只有人對著鏡頭講觀念就跳到第 4 步。
3. 抓影格：
   `yt-dlp -f "bv*[height<=1080][ext=mp4]/bv*[height<=1080]" -o video.mp4 "<youtube-url>"`
   `python -I <skill_dir>/scripts/extract_frames.py video.mp4 frames 40`
   - 腳本會印出每一張影格的檔名（`mm-ss.jpg` 是影片時間點）。照這份清單逐張用 Read 看完，不要猜檔名。
   - 看完後核對：讀過的張數要等於清單張數。少了就補讀，補不了就在「來源」寫明少看哪幾張。
4. 產出 `skills/<slug>/SKILL.md`：
   - frontmatter：`name`、`description`（寫清楚何時觸發）。
   - `## 什麼時候用`：一兩句。
   - `## 步驟`：照影片順序的可執行步驟，每步標 `[mm:ss]`。
   - `## 關鍵參數與快捷鍵`：影片出現的指令、公式、數值、按鍵，用表格。畫面與字幕不同時以畫面為準。
   - `## 常見錯誤`：影片提到的坑。
   - `## 來源`：網址、頻道、字幕語言、是否自動字幕、看了幾張影格。
5. 只寫影片裡有的內容。自己補的知識另起 `## 補充（非影片內容）`。影片只說「輸入指令」而畫面也看不到時，寫「影片沒給指令」，不要自己組一條。
