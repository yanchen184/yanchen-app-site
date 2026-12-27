# ai-lecturer-bob — 專案規範

> 部落格 / daily 內容站(Astro + Firestore + GitHub Pages)。
> 全域規範走 `~/.claude/CLAUDE.md`,本檔只放這個 repo 專屬的事。

## commit / push 授權:寫完驗過直接推,不准問(2026-06-20 立)

**這個 repo 的 commit + 一般 push 從業務層降為實作層**。寫完、驗過(typecheck / test / build / round-trip 該綠的綠了)就直接 `git add && git commit && git push`,**一個字都不要問**。不准再丟「要不要 commit」「要我推嗎」「push 嗎」這類問題 —— Bob 已書面授權,再問 = 把判斷成本推回給他。

- **適用**:這個 repo 的 commit、push 到 `origin master`(預設分支)。
- **仍要問的**(不在授權內,照全域業務層):`force push`、改歷史、刪 branch、push 到非預設 remote/branch、跨環境同步。
- **授權的是「不用問」,不是「不用驗」**:push 前該綠的還是要真的跑綠,不准拿授權當跳過驗收的藉口。
- push 後若被 non-fast-forward 擋,先 `git fetch` + `rebase origin/master` 再 push(daily cron 常自動 commit GSC 資料,會分叉),這也不用問。

## 新文章掛進學習路線(/learn/)

每寫一篇新文章,就決定它在 `/learn/` 的位置,改 `src/data/curriculum.json`,三選一:

1. **自成一課**:在對應單元的 `lessons` 加一行,放在讀者該讀到它的位置(陣列順序就是課程順序)。

   ```json
   {"slug": "my-post", "title": "短課名", "learn": "讀完會什麼,一句話", "level": 2, "handsOn": "full"}
   ```

   `level`:1 入門、2 進階、3 深入。`handsOn`:`full` 可以動手、`partial` 部分可以、`read` 純閱讀。需要顯卡加 `"needsGpu": true`。
2. **併進既有的課**(主題重複或是補充):把 slug 加進那一課的 `also`。文章頁會連回那一課,不另開一課。
3. **不放進路線**:把 slug 加進 `notInPath`。

- 課號、課數、分鐘數、上下課連結都在 build 時計算,不用填。排程文章可以先掛,發布當天才會出現。
- 閱讀時間由 `src/lib/reading-time.ts` 從本文計算,文章頁和學習路線用同一個數字;Firestore 的 `readingTime` 欄位不顯示在網站上。
- 改完跑 `node scripts/learn-check.mjs`:檢查資料,並列出還沒安排的文章。
- 文章能當課程佐證時,把 slug 加到 `src/data/courseOutlines.ts` 那一課的 `evidence`,`/courses/` 會顯示成延伸閱讀(文章要先在學習路線裡)。課程標了 `preparing: true` 的,補上 `evidence` 後把它拿掉。
