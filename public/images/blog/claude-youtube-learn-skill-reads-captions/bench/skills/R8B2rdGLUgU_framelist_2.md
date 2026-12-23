---
name: jq-json-cli-basics
description: 在 Linux 終端機用 jq 處理 JSON：格式化（pretty print）、取出物件欄位、走訪陣列、用 select() 依條件過濾物件、把 curl 拿到的 API 回應直接 pipe 給 jq 取值。使用者提到 jq、要在命令列格式化或解析 JSON 檔、從 JSON 抓某個欄位、過濾 JSON 陣列，或要解析 REST API（如 ISS 位置 API）的 JSON 回應時觸發。
---

# jq：在命令列處理 JSON

> 注意：這支影片的逐字稿是空的（whisper 沒有聽寫出任何旁白），所以下面的內容全部取自影格畫面（講者用的 jq.pdf 速查表，以及 Konsole 終端機實際執行的指令和輸出）。

## 什麼時候用

需要在終端機快速讀取、格式化、抽取或過濾 JSON 資料時使用，資料來源可以是字串（`echo`）、本機檔案，或 `curl` 取得的 API 回應。jq 是「輕量的命令列工具，用來切分、擷取和 pretty-print JSON 資料」。

## 步驟

1. **[00:19] 認識 jq**：講者用的速查表標題是「jq Command-Line Tool for Working with JSON」，定義：*jq is a lightweight command-line tool for slicing, dicing, and pretty-printing JSON data.*
2. **[01:29] 基本用法：pretty print 字串**
   ```bash
   echo '{"name":"adam","age":30}' | jq
   echo '{"name":"adam","age":30}' | jq '.'
   ```
   兩種寫法輸出相同，都會縮排並上色。`'.'` 是恆等過濾器（原樣輸出整份 JSON）。
3. **[01:43]–[02:09] 格式化 JSON 檔**：示範檔 `test/json/data.json` 的內容是 `{"message": "hello", "value": 1}`。
   ```bash
   cat test/json/data.json        # 原始內容，沒有上色
   cat test/json/data.json | jq   # 經 jq 格式化、上色
   ```
4. **[02:33]–[03:25] 取出指定欄位（Extract Values）**
   ```bash
   echo '{"user":"alice","score":95}' | jq '.user'    # → "alice"
   echo '{"user":"alice","score":95}' | jq '.score'   # → 95
   ```
   字串會帶雙引號輸出，數字不會。
5. **[04:11] 直接從檔案取值**（不必先 `cat`，檔名放在過濾器後面）
   ```bash
   jq '.message' test/json/data.json   # → "hello"
   jq '.value'   test/json/data.json   # → 1
   ```
6. **[04:21]–[05:47] 走訪陣列（Filter Arrays）**
   ```bash
   echo '[{"id":1},{"id":2}]' | jq '.[].id'   # → 1 和 2（每個元素的 id）
   echo '[{"id":1},{"id":2}]' | jq '.[]'      # → 逐一輸出每個物件
   echo '[{"id":1},{"id":2}]' | jq '.[1].id'  # → 2（索引從 0 開始）
   echo '[{"id":1},{"id":2}]' | jq '.[0].id'  # → 1
   echo '[{"id":1},{"id":2}]' | jq '.id'      # → 錯誤，見「常見錯誤」
   ```
7. **[06:11]–[06:31] 準備物件陣列檔 `users.json`**：最上層是陣列，每個物件有 `name`、`age`、`email` 欄位（例如 Adam 30、Alaa 27、sarah 22、Amir 35）。
8. **[06:35]–[07:07] 用 `select()` 依條件過濾物件**
   ```bash
   jq '.[] | select(.age > 25)' users.json   # → Adam(30)、Alaa(27)、Amir(35)
   jq '.[] | select(.age < 23)' users.json   # → sarah(22)
   ```
   `.[]` 先把陣列攤開成一個個物件，再 pipe 給 `select(條件)`，只留下條件為真的物件。
9. **[07:21]–[07:47] 實際範例：查國際太空站（ISS）即時位置**：先在瀏覽器打開 `http://api.open-notify.org/iss-now.json` 看原始回應。
10. **[08:31]–[08:57] 用 curl 取得原始 JSON**
    ```bash
    curl http://api.open-notify.org/iss-now.json
    ```
    回應格式：`{"timestamp": ..., "message": "success", "iss_position": {"longitude": "...", "latitude": "..."}}`，全部擠在一行。
11. **[09:43] pipe 給 jq 取巢狀欄位**
    ```bash
    curl http://api.open-notify.org/iss-now.json | jq '.iss_position.longitude'
    curl http://api.open-notify.org/iss-now.json | jq '.iss_position.longitude , .iss_position.latitude'
    ```
    用 `.` 串接巢狀的鍵；用逗號 `,` 分隔多個過濾器，一次輸出多個值。速查表的版本是：
    `curl http://api.open-notify.org/iss-now.json | jq '.iss_position.latitude, .iss_position.longitude'`
12. **[10:05] 結語**：速查表最後一行是「Parse APIs, configs, and JSON files like a pro!」。[10:37] 講者說示範用的 JSON 檔和教學連結都附在影片說明欄。

## 關鍵參數與快捷鍵

| 語法／指令 | 作用 | 影片範例 |
|---|---|---|
| `jq` 或 `jq '.'` | Pretty print 整份 JSON | `echo '{"name":"adam","age":30}' \| jq '.'` |
| `jq '<filter>' <file>` | 直接讀檔，不用 `cat` | `jq '.message' data.json` |
| `.key` | 取物件欄位 | `.user`、`.score`、`.value` |
| `.a.b` | 取巢狀欄位 | `.iss_position.longitude` |
| `.[]` | 攤開陣列的每個元素 | `jq '.[]'` |
| `.[].key` | 取每個元素的欄位 | `jq '.[].id'` → 1、2 |
| `.[n]` | 依索引取元素（從 0 開始） | `.[0].id` → 1、`.[1].id` → 2 |
| `\|`（在 jq 過濾器內） | 把前一個輸出傳給下一個過濾器 | `.[] \| select(...)` |
| `select(條件)` | 只保留條件為真的元素 | `select(.age > 25)`、`select(.age < 23)` |
| `,` | 一次輸出多個過濾結果 | `.iss_position.latitude, .iss_position.longitude` |
| API 端點 | ISS 即時位置 | `http://api.open-notify.org/iss-now.json` |
| `Ctrl+Shift+C`／`Ctrl+Shift+V` | Konsole 右鍵選單顯示的複製／貼上快捷鍵 | [09:01] 畫面 |

## 常見錯誤

- **對陣列直接用 `.key`**：`echo '[{"id":1},{"id":2}]' | jq '.id'` 會報錯 `jq: error (at <stdin>:1): Cannot index array with string "id"`。最上層是陣列時，要用 `.[].id`（全部元素）或 `.[0].id`（指定索引）。[05:47]
- **過濾器要用單引號包起來**：影片中所有過濾器都寫成 `'...'`，例如 `'.[] | select(.age > 25)'`。裡面的 `|`、`>`、`<` 才不會被 shell 當成管線或重新導向。
- **curl pipe 給 jq 時多出進度表**：[09:43] 的畫面在結果上方印出 `% Total % Received ...` 這張下載進度表。這是 curl 輸出到 stderr 的內容，不影響 jq 的結果。
- **取出的字串會帶引號**：`.user` 輸出 `"alice"`、ISS 經度輸出 `"49.3533"`。這個 API 的經緯度本身就是字串，不是數字。

## 來源

- 影片：jq Command Line Tool for Working with JSON
- 網址：https://www.youtube.com/watch?v=R8B2rdGLUgU
- 頻道：LinuxHowTo
- 長度：649 秒（約 10:49）
- 字幕：英文（en），影片本身沒有字幕，逐字稿是用 whisper large-v3-turbo 機器聽寫產生（不是人工字幕）。產出的逐字稿是空的，所以本文全部依影格畫面整理。

## 補充（非影片內容）

- **安裝**：影片沒有示範怎麼安裝 jq（開頭的 `sudo apt-get update` 是頻道片頭動畫，不是安裝步驟）。Debian/Ubuntu 用 `sudo apt install jq`，Fedora 用 `sudo dnf install jq`，macOS 用 `brew install jq`。
- **`-r`（raw output）**：`jq -r '.user'` 會輸出 `alice`，不帶雙引號，方便在 shell 腳本裡使用。
- **隱藏 curl 進度表**：加上 `-s`，例如 `curl -s http://api.open-notify.org/iss-now.json | jq ...`。
- **把過濾結果收回陣列**：`jq '[.[] | select(.age > 25)]' users.json` 會輸出一個陣列，而不是多個分開的物件。
- **只取部分欄位**：`jq '.[] | select(.age > 25) | .name' users.json`，或 `jq '.[] | {name, age}' users.json`。
- open-notify API 只提供 HTTP，沒有 HTTPS，在部分網路環境可能被擋。
