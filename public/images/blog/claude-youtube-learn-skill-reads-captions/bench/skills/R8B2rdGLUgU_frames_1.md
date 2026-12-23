---
name: jq-json-cli
description: 在 Linux 終端機用 jq 處理 JSON 時使用：美化（pretty print）JSON、從 JSON 字串或檔案取出特定欄位、走訪陣列（.[]、.[n]）、用 select() 依條件篩選物件，或把 curl 打 API 的回應 pipe 給 jq 解析（例如 ISS 即時位置 API）。當使用者提到 jq、在命令列格式化/解析/篩選 JSON、或想從 API 回應抽出欄位時觸發。
---

# jq：命令列 JSON 處理工具

## 什麼時候用
想在終端機裡把 JSON 排版成好讀的格式、取出某個欄位、篩選陣列中符合條件的物件，或者直接解析 `curl` 拿到的 API 回應時使用。jq 是一個輕量的命令列工具，用來切分、整理和美化 JSON 資料（"slicing, dicing, and pretty-printing JSON data"）。

## 步驟

1. **[00:19–00:25] 認識 jq**
   jq 是輕量的命令列工具，用來處理和美化 JSON。影片的範例都整理在一份 `jq.pdf` 裡，分成四節：Basic Usage、Extract Values、Filter Arrays、Real-World Example。

2. **[00:31 / 01:30] 美化 JSON 字串（Basic Usage）**
   ```bash
   echo '{"name":"adam","age":30}' | jq '.'   # Pretty print
   echo '{"name":"adam","age":30}' | jq       # 省略 '.' 結果相同
   ```
   `.` 是 identity filter，會原樣輸出並排版。影片示範兩種寫法的輸出完全一樣。

3. **[01:33–02:09] 格式化 JSON 檔案**
   - 範例檔是 `test/json/data.json`，內容為 `{"message": "hello", "value": 1}`。
   - 先用 `cat test/json/data.json` 看原始內容：未排版，而且因為檔尾沒有換行，提示字元會黏在 `}` 後面。
   - 再執行：
     ```bash
     cat test/json/data.json | jq    # Format JSON file
     ```
     得到有顏色、有縮排的輸出。

4. **[02:33–03:11] 取出指定欄位（Extract Values）**
   ```bash
   echo '{"user":"alice","score":95}' | jq '.user'    # → "alice"
   echo '{"user":"alice","score":95}' | jq '.score'   # → 95
   ```
   字串會帶雙引號輸出，數字則不帶。

5. **[04:11–04:15] 直接從檔案取欄位（不必用 cat）**
   ```bash
   jq '.message' test/json/data.json   # → "hello"
   jq '.value'   test/json/data.json   # → 1
   ```
   語法是 `jq '<filter>' <檔案>`，把檔名直接當參數傳給 jq。

6. **[03:25 / 05:47] 處理陣列（Filter Arrays）**
   ```bash
   echo '[{"id":1},{"id":2}]' | jq '.[].id'    # All IDs → 1、2
   echo '[{"id":1},{"id":2}]' | jq '.[]'       # 逐一輸出陣列中的每個物件
   echo '[{"id":1},{"id":2}]' | jq '.[0].id'   # → 1（索引從 0 開始）
   echo '[{"id":1},{"id":2}]' | jq '.[1].id'   # → 2
   echo '[{"id":1},{"id":2}]' | jq '.id'       # ✗ 錯誤，見「常見錯誤」
   ```

7. **[06:11–07:07] 用 select() 篩選物件**
   - 準備 `~/users.json`：一個物件陣列，每個物件有 `name`、`age`、`email`，例如 Adam 30、Alaa 27、sarah 22、Amir 35。
   - 從 PDF 複製指令（右鍵選 Copy Text），貼到終端機後執行：
     ```bash
     jq '.[] | select(.age > 25)' users.json   # Filter objects → Adam(30)、Alaa(27)、Amir(35)
     jq '.[] | select(.age < 23)' users.json   # → sarah(22)
     ```
   - `.[]` 先把陣列展開成一個個物件，再用 `|` 交給 `select(條件)`，只留下條件成立的物件。

8. **[07:17–07:46] 實戰：查詢國際太空站（ISS）即時位置（Real-World Example）**
   先在瀏覽器打開 `http://api.open-notify.org/iss-now.json`，看看 API 回傳的原始 JSON。

9. **[08:25–08:57] 用 curl 取得原始回應**
   ```bash
   clear
   curl http://api.open-notify.org/iss-now.json
   ```
   輸出是擠在一行的 JSON，例如：
   `{"timestamp": 1764020728, "message": "success", "iss_position": {"longitude": "47.3716", "latitude": "-29.8896"}}`

10. **[09:01–09:43] pipe 給 jq 取出巢狀欄位**
    ```bash
    curl http://api.open-notify.org/iss-now.json | jq '.iss_position.longitude'
    curl http://api.open-notify.org/iss-now.json | jq '.iss_position.longitude , .iss_position.latitude'
    # PDF 版本：
    curl http://api.open-notify.org/iss-now.json | jq '.iss_position.latitude, .iss_position.longitude'
    ```
    - 巢狀欄位用 `.a.b` 一層層往下取。
    - 用逗號 `,` 分隔多個 filter，就能一次輸出多個值。
    - 在 Konsole 裡可以用 Ctrl+Shift+C / Ctrl+Shift+V 複製、貼上欄位名稱。

11. **[10:37] 結尾**
    影片說明 JSON 範例檔和教學連結都附在影片說明欄。

## 關鍵參數與快捷鍵

| 項目 | 寫法 / 數值 | 說明（影片示範） |
|---|---|---|
| Identity / 美化 | `jq '.'` 或 `jq` | 原樣輸出並排版上色，`'.'` 可省略 |
| 讀檔 | `jq '<filter>' file.json` | 不必先 `cat` |
| 從 stdin 讀 | `cat file.json \| jq`、`echo '...' \| jq` | 透過 pipe 輸入 |
| 取欄位 | `.user`、`.message` | 取物件的 key |
| 巢狀欄位 | `.iss_position.longitude` | 逐層往下取 |
| 展開陣列 | `.[]` | 逐一輸出陣列中的每個元素 |
| 陣列所有元素的欄位 | `.[].id` | 輸出 1、2 |
| 陣列索引 | `.[0]`、`.[1]` | 索引從 **0** 開始 |
| 條件篩選 | `.[] \| select(.age > 25)` | 只保留條件成立的物件，可用 `>`、`<` |
| 多個輸出 | `.a , .b` | 用逗號分隔 filter |
| 範例 API | `http://api.open-notify.org/iss-now.json` | ISS 即時經緯度 |
| Konsole 複製 / 貼上 | Ctrl+Shift+C / Ctrl+Shift+V | 終端機右鍵選單裡顯示的快捷鍵 |

## 常見錯誤

- **[05:47] 直接對陣列取 key 會出錯**：`echo '[{"id":1},{"id":2}]' | jq '.id'` 會得到
  `jq: error (at <stdin>:1): Cannot index array with string "id"`。
  頂層是陣列時要先展開（`.[].id`），或用索引指定元素（`.[0].id`）。
- **[05:47] 陣列索引從 0 開始**：第一個元素是 `.[0]`，`.[1]` 是第二個。
- **[02:09] 直接 `cat` JSON 檔不會排版**：輸出全擠在一起；檔案沒有結尾換行時，提示字元還會接在 `}` 後面。要 pipe 給 `jq` 才會排版。
- **[09:43] curl 透過 pipe 輸出時會顯示進度表**：`% Total % Received ...` 這段進度資訊會跟 jq 的結果一起出現在畫面上，不是錯誤。
- **[08:57] API 回傳的經緯度是字串**：`"longitude": "47.3716"` 帶有引號，是字串而不是數字。

## 來源

- 影片：jq Command Line Tool for Working with JSON
- 網址：https://www.youtube.com/watch?v=R8B2rdGLUgU
- 頻道：LinuxHowTo
- 字幕語言：en（英文）
- 是否自動字幕：影片本身沒有字幕。逐字稿標示由 whisper large-v3-turbo 機器聽寫，但檔案中的逐字稿內容是空的，所以本 skill 的指令、輸出和錯誤訊息全部以影格畫面為準整理。
- 操作環境：Linux KDE（Okular、Konsole、Dolphin、Kate、Brave）。

## 補充（非影片內容）

- **安裝**：Debian/Ubuntu 用 `sudo apt install jq`，Fedora 用 `sudo dnf install jq`，macOS 用 `brew install jq`。
- **隱藏 curl 進度表**：加 `-s`（silent），例如 `curl -s http://api.open-notify.org/iss-now.json | jq '.iss_position'`。
- **輸出不帶引號的字串**：`jq -r '.user'` 會輸出 `alice`，而不是 `"alice"`，適合在 shell 腳本裡使用。
- **字串轉數字**：`jq '.iss_position.latitude | tonumber'`。
- **組成新物件**：`jq '{lat: .iss_position.latitude, lon: .iss_position.longitude}'`。
- **select 可以組合條件**：`select(.age > 25 and .name != "Adam")`；若要把結果收回成陣列：`jq '[.[] | select(.age > 25)]'`。
- open-notify API 只提供 HTTP，而且偶爾會停機；如果沒有回應，先在瀏覽器確認 API 能不能用。
