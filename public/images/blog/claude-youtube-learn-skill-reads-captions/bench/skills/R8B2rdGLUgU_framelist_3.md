---
name: jq-json-cli-basics
description: 用 jq 在 Linux 終端機處理 JSON 的入門流程：美化輸出（pretty print）、取出指定欄位、展開陣列、依索引取元素、用 select() 過濾物件，以及搭配 curl 解析 API 回應。當使用者想在命令列格式化或查詢 JSON、從 JSON 檔或 API 回應抽出欄位、過濾 JSON 陣列，或遇到 jq 錯誤「Cannot index array with string」時觸發。
---

# jq 命令列 JSON 處理入門

## 什麼時候用
在終端機裡要看清楚、切出或過濾 JSON（字串、檔案或 API 回應），又不想開編輯器或寫程式的時候。jq 是輕量的命令列工具，用來切分、篩選和美化輸出 JSON 資料。

## 步驟

1. **[00:01] 頻道片頭**：畫面上先執行 `sudo apt-get update`，接著出現 LinuxHowTo 標誌。這是頻道固定的片頭，影片沒有示範安裝 jq 的指令（見「補充」）。
2. **[00:19–00:31] 認識 jq**：講者打開教材 `jq.pdf`（標題「jq Command-Line Tool for Working with JSON」），說明 jq 是「a lightweight command-line tool for slicing, dicing, and pretty-printing JSON data」。
3. **[01:25–01:29] 美化輸出一段 JSON 字串**：
   ```bash
   echo '{"name":"adam","age":30}' | jq
   echo '{"name":"adam","age":30}' | jq '.'
   ```
   兩種寫法輸出一樣，都是縮排、上色的 JSON。`.` 代表整份輸入。
4. **[01:33–02:09] 美化輸出 JSON 檔**：範例檔 `test/json/data.json` 內容是 `{"message": "hello", "value": 1}`。
   ```bash
   cat test/json/data.json        # 原樣輸出，沒有格式化、沒有上色
   cat test/json/data.json | jq   # 格式化並上色
   ```
5. **[02:33–03:11] 取出指定欄位（從管線輸入）**：
   ```bash
   echo '{"user":"alice","score":95}' | jq '.user'    # → "alice"
   echo '{"user":"alice","score":95}' | jq '.score'   # → 95
   ```
   字串值輸出時會帶引號，數字不會。
6. **[03:25–04:15] 直接從檔案取欄位**（不用 `cat`，檔名放在 filter 後面）：
   ```bash
   jq '.message' test/json/data.json   # → "hello"
   jq '.value'   test/json/data.json   # → 1
   ```
7. **[04:21–05:47] 處理陣列**：
   ```bash
   echo '[{"id":1},{"id":2}]' | jq '.[].id'   # 每個元素的 id → 1、2
   echo '[{"id":1},{"id":2}]' | jq '.[]'      # 把陣列展開成一個個物件
   echo '[{"id":1},{"id":2}]' | jq '.id'      # 錯誤：Cannot index array with string "id"
   echo '[{"id":1},{"id":2}]' | jq '.[1].id'  # 索引從 0 開始 → 2
   echo '[{"id":1},{"id":2}]' | jq '.[0].id'  # → 1
   ```
8. **[06:11–07:07] 用 `select()` 過濾物件**：範例檔 `users.json` 是一個物件陣列，每筆有 `name`、`age`、`email`（如 Adam 30、Alaa 27、sarah 22、Amir 35）。
   ```bash
   jq '.[] | select(.age > 25)' users.json   # → Adam、Alaa、Amir
   jq '.[] | select(.age < 23)' users.json   # → sarah
   ```
   先用 `.[]` 展開陣列，再用 `|` 把每個元素送進 `select(條件)`，只保留條件成立的物件。
9. **[07:21–07:47] 實例：查國際太空站（ISS）目前位置**：講者先在瀏覽器打開 `http://api.open-notify.org/iss-now.json` 看原始回應。
10. **[08:31–08:57] 用 curl 取得原始 JSON**：
    ```bash
    curl http://api.open-notify.org/iss-now.json
    ```
    回應是單行 JSON，包含 `timestamp`、`message: "success"`，以及巢狀的 `iss_position: {"longitude": ..., "latitude": ...}`。
11. **[09:01–09:43] 接上 jq 取巢狀欄位、一次取多個欄位**：
    ```bash
    curl http://api.open-notify.org/iss-now.json | jq '.iss_position.longitude'
    curl http://api.open-notify.org/iss-now.json | jq '.iss_position.longitude , .iss_position.latitude'
    ```
    用 `.外層.內層` 往下取巢狀欄位；用逗號 `,` 分隔多個路徑，一次輸出多個值。教材上的寫法是 `jq '.iss_position.latitude, .iss_position.longitude'`。
12. **[10:01–10:37] 總結**：「Parse APIs, configs, and JSON files like a pro!」講者也提到，範例 JSON 檔和教材連結放在影片說明欄。

## 關鍵參數與快捷鍵

| 語法 / 指令 | 作用 | 影片範例 |
|---|---|---|
| `jq` 或 `jq '.'` | 美化輸出整份 JSON（縮排加上色） | `echo '{"name":"adam","age":30}' \| jq '.'` |
| `jq '<filter>' <檔案>` | 直接讀檔，不必用 `cat` | `jq '.message' data.json` |
| `.欄位` | 取物件的某個欄位 | `.user`、`.score`、`.value` |
| `.外層.內層` | 取巢狀欄位 | `.iss_position.longitude` |
| `.[]` | 展開陣列裡的每個元素 | `jq '.[]'` |
| `.[].欄位` | 取出每個元素的某個欄位 | `jq '.[].id'` → `1`、`2` |
| `.[n]` | 依索引取元素，從 0 開始 | `.[0].id` → 1；`.[1].id` → 2 |
| `select(條件)` | 只保留條件成立的元素 | `.[] \| select(.age > 25)`、`select(.age < 23)` |
| filter 內的 `\|` | 把前一步的輸出交給下一步 | `.[] \| select(...)` |
| `,` | 一次輸出多個路徑的值 | `.iss_position.longitude , .iss_position.latitude` |
| 示範 API | ISS 即時位置 | `http://api.open-notify.org/iss-now.json` |

## 常見錯誤
- **直接對陣列取欄位**：`echo '[{"id":1},{"id":2}]' | jq '.id'` 會出現 `jq: error (at <stdin>:1): Cannot index array with string "id"`。輸入是陣列時，要先展開（`.[].id`）或指定索引（`.[0].id`）。
- **以為索引從 1 開始**：`.[1]` 是第二個元素，第一個元素是 `.[0]`。
- **只用 `cat` 看 JSON**：`cat data.json` 只會原樣輸出，沒有格式化也沒有上色；影片裡檔案結尾沒有換行，提示字元還直接黏在 `}` 後面。要接 `| jq` 才會美化。
- **curl 接 jq 時多出進度表**：`curl ... | jq` 的畫面上會先出現 curl 的下載進度表（`% Total % Received ...`），之後才是 jq 的結果。這是 curl 的輸出，不是 jq 出錯。
- **filter 沒加單引號**：影片中所有 filter 都用單引號包起來（例如 `'.[] | select(.age > 25)'`），否則 shell 會把 `|`、`>`、`[]` 當成自己的語法。

## 來源
- 影片：jq Command Line Tool for Working with JSON
- 網址：https://www.youtube.com/watch?v=R8B2rdGLUgU
- 頻道：LinuxHowTo
- 長度：約 10 分 49 秒（649 秒）
- 字幕：英文（en），由 whisper large-v3-turbo 自動聽寫，影片本身沒有字幕。這次取得的逐字稿是空的，所以本文內容全部依影格畫面（指令、終端機輸出、教材 PDF）整理。

## 補充（非影片內容）
- **安裝 jq**：影片沒有示範。Debian/Ubuntu 用 `sudo apt-get install jq`，Fedora 用 `sudo dnf install jq`，macOS 用 `brew install jq`。
- **去掉字串的引號**：加 `-r`（raw output），例如 `jq -r '.user'` 會輸出 `alice`，而不是 `"alice"`。
- **關掉 curl 進度表**：用 `curl -s URL | jq ...`。
- **把過濾結果包回陣列**：`jq '[.[] | select(.age > 25)]' users.json` 或 `jq 'map(select(.age > 25))' users.json`。
- **open-notify API**：是 HTTP（非 HTTPS），`iss_position` 裡的經緯度是字串型別，不是數字。
