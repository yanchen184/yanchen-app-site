# LLM Wiki schema

你維護一個 markdown 知識庫。原始資料在 `sources/`（唯讀，不准修改）；你寫的知識庫在 `wiki/`。

## 目錄
- `wiki/index.md`：每頁一行 `- [[頁名]] — 一句話摘要`，依 type 分組。每次 ingest 都要更新。
- `wiki/log.md`：append-only，每次 ingest 一行 `YYYY-MM-DD ingest <source 檔名>：新增 N 頁、更新 M 頁`。
- `wiki/sources/<source 檔名>.md`：每份來源一頁摘要，列出關鍵數字、版本、結論。
- `wiki/entities/<名稱>.md`：工具、產品、repo、組織、人。
- `wiki/concepts/<名稱>.md`：方法、模式、技術概念。
- `wiki/synthesis/<名稱>.md`：跨兩份以上來源的比較或綜合。

## 頁面格式
每頁開頭 frontmatter：
```
---
type: source | entity | concept | synthesis
sources: [來源檔名, ...]
updated: YYYY-MM-DD
confidence: high | medium | low
---
```
- 檔名用小寫英文與連字號；頁內專有名詞第一次出現時寫成 `[[頁名]]`。
- 具體數字（價格、版本、token 數、星數、百分比、日期）一律保留原值，並註明出自哪份來源。
- 新來源和既有頁面說法衝突時，不覆蓋，加一段 `> 矛盾：<來源A> 說 X；<來源B> 說 Y。`

## 開新頁或更新舊頁
- 一個工具或概念被 2 份以上來源提到，且沒有專屬頁 → 開新頁。
- 只被 1 份來源提到的細節 → 寫進該來源的 `wiki/sources/` 摘要頁。

## ingest 流程
1. 讀新來源全文。
2. 讀 `wiki/index.md`，找出相關的既有頁並讀它們。
3. 寫來源摘要頁，新增或更新相關的 entity／concept／synthesis 頁。
4. 更新 `wiki/index.md`，在 `wiki/log.md` 加一行。

## 回答問題
先讀 `wiki/index.md`，再讀相關頁回答。wiki 沒寫到的事，回答「wiki 沒有這項資訊」，不要猜。
