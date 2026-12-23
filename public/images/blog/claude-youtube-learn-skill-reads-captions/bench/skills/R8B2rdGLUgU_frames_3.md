---
name: jq-json-cli
description: 在命令列用 jq 處理 JSON：美化輸出、取單一或巢狀欄位、走訪陣列與用索引取值、用 select() 依條件過濾物件、把 curl 拿到的 API 回應 pipe 給 jq 解析。使用者要在終端機看懂或擷取 JSON（字串、檔案、API 回應），或碰到「Cannot index array with string」錯誤時使用。
---

# jq：命令列 JSON 處理工具

## 什麼時候用
要在終端機美化、擷取或過濾 JSON 資料時使用。資料可以來自 `echo` 字串、`.json` 檔案或 `curl` 取得的 API 回應。影片把 jq 定義為「a lightweight command-line tool for slicing, dicing, and pretty-printing JSON data」。

## 步驟

1. **[00:19] 認識 jq**：jq 是輕量的命令列 JSON 工具，用途是切片（slicing）、拆解（dicing）和美化輸出（pretty-printing）JSON。
2. **[01:29] 美化 JSON 字串**：把 JSON pipe 給 jq。不寫過濾器，或寫 `'.'`，結果一樣：
   ```bash
   echo '{"name":"adam","age":30}' | jq
   echo '{"name":"adam","age":30}' | jq '.'   # Pretty print
   ```
3. **[01:43] 準備測試檔**：用編輯器建立 `data.json`，影片的內容是：
   ```json
   {"message": "hello", "value": 1}
   ```
4. **[02:09] 美化 JSON 檔案**：只用 `cat` 會印出沒上色、沒排版的原始內容；pipe 給 jq 才會上色並縮排：
   ```bash
   cat test/json/data.json          # 原始輸出
   cat test/json/data.json | jq     # Format JSON file
   ```
5. **[03:11] 取出單一欄位**（從 stdin）：
   ```bash
   echo '{"user":"alice","score":95}' | jq '.user'    # → "alice"
   echo '{"user":"alice","score":95}' | jq '.score'   # → 95
   ```
6. **[04:11] 直接從檔案取欄位**：檔名放在過濾器後面，不必用 `cat`：
   ```bash
   jq '.message' test/json/data.json   # → "hello"
   jq '.value'   test/json/data.json   # → 1
   ```
7. **[05:47] 處理陣列**：
   ```bash
   echo '[{"id":1},{"id":2}]' | jq '.[].id'   # All IDs → 1 2
   echo '[{"id":1},{"id":2}]' | jq '.[]'      # 逐一輸出每個物件
   echo '[{"id":1},{"id":2}]' | jq '.[0].id'  # 第一個元素 → 1
   echo '[{"id":1},{"id":2}]' | jq '.[1].id'  # 第二個元素 → 2
   ```
   直接寫 `jq '.id'` 會出錯，說明見「常見錯誤」。
8. **[06:31] 準備物件陣列檔 `users.json`**：每筆資料有 `name`、`age`、`email`。影片的資料是 Adam 30、Alaa 27、sarah 22、Amir 35。
9. **[07:07] 用 `select()` 過濾物件**：
   ```bash
   jq '.[] | select(.age > 25)' users.json   # Filter objects → Adam、Alaa、Amir
   jq '.[] | select(.age < 23)' users.json   # → sarah
   ```
10. **[07:46] 實例：查詢 ISS 即時位置的 API**：先在瀏覽器打開網址，確認回應的結構：
    `http://api.open-notify.org/iss-now.json`
11. **[08:31] 用 curl 取得原始回應**：輸出是單行、沒排版的 JSON，例如：
    ```
    {"timestamp": 1764020728, "message": "success", "iss_position": {"longitude": "47.3716", "latitude": "-29.8896"}}
    ```
12. **[09:43] 用 jq 取巢狀欄位**：單一欄位用 `.a.b`，多個欄位用逗號隔開：
    ```bash
    curl http://api.open-notify.org/iss-now.json | jq '.iss_position.longitude'
    curl http://api.open-notify.org/iss-now.json | jq '.iss_position.latitude, .iss_position.longitude'
    ```
13. **[10:01] 結語**：講義最後一句是「Parse APIs, configs, and JSON files like a pro!」。

## 關鍵參數與快捷鍵

| 項目 | 寫法 | 說明（依影片） |
|---|---|---|
| 美化輸出 | `jq` 或 `jq '.'` | 兩種寫法輸出相同，都會上色並縮排 |
| 讀檔 | `jq '<filter>' file.json` | 檔名放在過濾器後面；也可以寫 `cat file.json \| jq` |
| 取欄位 | `.user`、`.message` | 字串值帶雙引號輸出，數值不帶引號 |
| 巢狀欄位 | `.iss_position.latitude` | 用 `.` 一層一層往下取 |
| 多個欄位 | `'.a, .b'` | 用逗號分隔，每個值各輸出一行 |
| 走訪陣列 | `.[]`、`.[].id` | 逐一取出每個元素，或每個元素的欄位 |
| 陣列索引 | `.[0]`、`.[1].id` | 索引從 0 開始 |
| 條件過濾 | `.[] \| select(.age > 25)` | 影片示範了 `>`（25）和 `<`（23） |
| 範例 API | `http://api.open-notify.org/iss-now.json` | 回傳 `timestamp`、`message`、`iss_position.{longitude,latitude}` |
| Konsole 複製／貼上 | `Ctrl+Shift+C` / `Ctrl+Shift+V` | 影片用右鍵選單複製欄位名稱（例如 `longitude`） |

## 常見錯誤

- **對陣列直接取欄位**：`echo '[{"id":1},{"id":2}]' | jq '.id'` 會出現
  `jq: error (at <stdin>:1): Cannot index array with string "id"`。
  要先用 `.[]` 走訪陣列（寫成 `.[].id`），或用索引指定元素（寫成 `.[0].id`）。
- **沒經過 jq 的輸出很難讀**：`cat data.json` 或單獨跑 `curl` 只會印出原始單行 JSON，不會上色也不會排版；用 `cat` 時，結尾的 `}` 還會黏在下一個提示字元上。
- **curl pipe 給 jq 時會出現進度表**：畫面上除了 jq 的結果，還會多出 curl 的 `% Total % Received ...` 傳輸統計。這不是 jq 出錯。
- **API 的值是字串**：ISS API 的經緯度是帶引號的字串（例如 `"49.3533"`），不是數字。

## 補充（非影片內容）

- 影片沒有示範安裝 jq。Debian/Ubuntu 可以用 `sudo apt install jq` 安裝。片頭出現的 `sudo apt-get update` 是頻道片頭的舊錄影，跟 jq 無關。
- 不想看到 curl 進度表時，加上 `-s`：`curl -s http://api.open-notify.org/iss-now.json | jq ...`。
- 想輸出不帶引號的純字串，可以加 `-r`：`jq -r '.iss_position.latitude'`。
- 影片沒有出現兩欄位指令的最終輸出畫面，預期結果是緯度、經度各占一行。

## 來源

- 影片：jq Command Line Tool for Working with JSON
- 網址：https://www.youtube.com/watch?v=R8B2rdGLUgU
- 頻道：LinuxHowTo
- 長度：約 10 分 49 秒（649 秒）
- 字幕語言：en。影片本身沒有字幕，transcript 是 whisper large-v3-turbo 機器聽寫，而且內容是空的。本文件的指令、數值和錯誤訊息全部依影格畫面整理（講義 jq.pdf、Konsole、Kate、Brave）；時間點是依影格推估，可能差幾秒。
