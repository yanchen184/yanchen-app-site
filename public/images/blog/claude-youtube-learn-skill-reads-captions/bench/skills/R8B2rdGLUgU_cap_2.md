---
name: jq-command-line-json
description: 使用者想在命令列用 jq 查詢、過濾、轉換或美化 JSON 時使用（例如解析 API 回應、從 JSON 檔取出欄位、在 shell 腳本裡處理 JSON）。注意：來源影片的逐字稿是空的，本 skill 沒有任何影片內容，只有「補充」段落的一般知識。
---

> ⚠️ **來源逐字稿是空的**：transcript.md 只有影片標題和中繼資料，`## Transcript` 與 `## Chapters` 都沒有內容（Whisper 聽寫可能失敗，或影片沒有可辨識的語音）。所以下面「步驟」「關鍵參數與快捷鍵」「常見錯誤」這幾段都**沒有影片內容可寫**，我也沒有編造時間點。要補齊的話，請重跑字幕擷取再整理一次。

## 什麼時候用

在終端機裡需要讀取、篩選或改寫 JSON 資料時，用 jq 這個命令列工具處理（依影片標題「jq Command Line Tool for Working with JSON」判斷）。

## 步驟

（逐字稿沒有內容，沒辦法列出照影片順序、標 `[mm:ss]` 的步驟。）

## 關鍵參數與快捷鍵

| 項目 | 數值／按鍵 | 說明 |
|------|-----------|------|
| — | — | 逐字稿沒有內容，影片沒有明說的參數可列 |

## 常見錯誤

（逐字稿沒有內容，沒有影片提到的坑可列。）

## 來源

- 影片：jq Command Line Tool for Working with JSON
- 網址：https://www.youtube.com/watch?v=R8B2rdGLUgU
- 頻道：LinuxHowTo
- 長度：649 秒（約 10:49）
- 字幕語言：英文（en）
- 是否自動字幕：是。影片本身沒有字幕，這份是用 Whisper large-v3-turbo 機器聽寫的，但聽寫結果是空的。

## 補充（非影片內容）

以下是 jq 的一般用法，**不是影片內容**，僅供參考：

| 用法 | 範例 | 說明 |
|------|------|------|
| 美化輸出 | `jq . file.json` | `.` 代表整份輸入，原樣輸出並排版 |
| 取欄位 | `jq '.name' file.json` | 取出物件的 `name` 欄位 |
| 巢狀欄位 | `jq '.user.email'` | 逐層往下取 |
| 陣列展開 | `jq '.items[]'` | 把陣列中每個元素各自輸出 |
| 陣列索引 | `jq '.items[0]'` | 取第一個元素 |
| 管線 | `jq '.items[] \| .id'` | 前一個結果交給下一個 filter |
| 篩選 | `jq '.items[] \| select(.age > 30)'` | 只留下符合條件的元素 |
| 組新物件 | `jq '{id, name}'` | 只保留指定欄位 |
| 原始字串輸出 | `jq -r '.name'` | `-r` 拿掉字串外層的引號，適合給 shell 用 |
| 壓縮成一行 | `jq -c .` | `-c` 每筆輸出一行 |
| 從 stdin 讀 | `curl -s URL \| jq .` | 常和 curl 一起用 |
| 傳 shell 變數 | `jq --arg n "$NAME" '.[] \| select(.name == $n)'` | 用 `--arg` 安全帶入變數 |
| 長度／鍵名 | `jq 'length'`、`jq 'keys'` | 計數、列出物件鍵名 |

常見坑（一般經驗）：
- filter 要用單引號包起來，避免 shell 先展開 `$`、`|`、`[]`。在 Windows PowerShell／cmd 引號規則不同，常常要改用雙引號再跳脫，或把 filter 放進檔案用 `-f` 讀。
- 輸入不是合法 JSON（例如結尾多一個逗號）時 jq 會直接報 parse error。
- 對 `null` 或不存在的欄位往下取會得到 `null`；對非陣列用 `[]` 會報錯，可以用 `.items[]?` 忽略錯誤。
