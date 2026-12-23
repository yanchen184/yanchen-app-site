---
name: jq-json-cli
description: 在命令列用 jq 查詢、篩選、轉換 JSON 時使用。例如使用者要從 API 回應或 JSON 檔取出欄位、美化輸出、篩選陣列、在 shell 腳本中處理 JSON。注意：來源影片的逐字稿是空的，本 skill 沒有任何影片實際內容，只有標明為非影片內容的補充。
---

# jq 命令列工具處理 JSON

> ⚠️ **逐字稿缺失**：`transcript.md` 只有影片的 metadata，`## Transcript` 和 `## Chapters` 兩段都是空的（whisper 聽寫沒有產出任何文字）。所以下面「步驟／參數／常見錯誤」沒有影片內容可以整理，以下各段都照實留空。要補齊的話，得重新取得字幕或重跑聽寫。

## 什麼時候用

需要在終端機或 shell 腳本裡讀取、篩選、重組 JSON 資料的時候（依影片標題「jq Command Line Tool for Working with JSON」推斷）。

## 步驟

（逐字稿是空的，沒有可以對應 `[mm:ss]` 的步驟。）

## 關鍵參數與快捷鍵

（逐字稿是空的，影片裡沒有可以引用的數值、按鍵或選項。）

| 項目 | 值 | 時間點 |
|---|---|---|
| — | 無資料 | — |

## 常見錯誤

（逐字稿是空的，沒有影片提到的坑可以整理。）

## 來源

- 影片：jq Command Line Tool for Working with JSON
- 網址：https://www.youtube.com/watch?v=R8B2rdGLUgU
- 頻道：LinuxHowTo
- 長度：10:49（649 秒）
- 字幕語言：英文（en）
- 是否自動字幕：是。影片本身沒有字幕，逐字稿由 whisper large-v3-turbo 機器聽寫，但聽寫結果是空的。

## 補充（非影片內容）

以下是 jq 的一般用法，**不是影片內容**，僅供參考：

| 用法 | 說明 |
|---|---|
| `jq . file.json` | 美化輸出（pretty-print）整份 JSON |
| `jq '.key'` | 取出物件欄位 |
| `jq '.a.b'` | 取出巢狀欄位 |
| `jq '.[0]'` / `jq '.[]'` | 取陣列第一個元素 / 逐一展開陣列 |
| `jq '.[] \| select(.age > 30)'` | 依條件篩選 |
| `jq '[.[] \| .name]'` / `jq 'map(.name)'` | 取出欄位並組成新陣列 |
| `jq '{name, id}'` | 重組成新物件 |
| `jq 'length'`、`jq 'keys'` | 長度、列出鍵名 |
| `-r` | 輸出原始字串（不加引號），適合在 shell 中使用 |
| `-c` | 單行緊湊輸出 |
| `-s` | 把多筆輸入讀成同一個陣列 |
| `--arg name val` | 把 shell 變數以字串傳進 filter（`$name`） |
| `curl -s URL \| jq '.field'` | 常見的 API 回應處理方式 |

常見坑（非影片內容）：
- filter 要用單引號包起來，避免 shell 先展開 `$`、`|` 等字元。
- 欄位名稱含 `-` 或空白時要寫成 `.["my-key"]`。
- 輸入不是合法 JSON（例如帶有 BOM、尾隨逗號）時 jq 會報 parse error。
- Windows PowerShell 的引號規則不同，filter 可能要改用雙引號並跳脫內部的引號。
