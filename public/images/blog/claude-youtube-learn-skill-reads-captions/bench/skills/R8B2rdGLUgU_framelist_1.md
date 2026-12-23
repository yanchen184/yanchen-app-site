---
name: jq-json-basics
description: 在 Linux 終端機用 jq 處理 JSON 的入門流程：美化輸出（pretty print）、取出指定欄位、展開陣列與用 select() 過濾物件，以及用 curl 抓 API 再交給 jq 解析（ISS 即時位置範例）。當使用者要在命令列格式化、查詢或過濾 JSON 檔或 API 回應、詢問 jq 的 `.`、`.field`、`.[]`、`.[n]`、`select()` 用法，或碰到 jq 的「Cannot index array with string」錯誤時觸發。
---

# jq：命令列處理 JSON

## 什麼時候用
要在終端機裡把 JSON（字串、檔案或 API 回應）排版成好讀的格式、取出某個欄位，或從陣列中依條件篩選物件時使用。影片的定義：jq 是一個輕量的命令列工具，用來切分、篩選和美化輸出（pretty-print）JSON 資料。

## 步驟

1. **[00:19] 認識 jq**
   jq 是一個輕量的命令列工具，用來對 JSON 資料做 slicing、dicing 和 pretty-printing（影片中的講義 `jq.pdf`）。

2. **[01:29] 美化輸出一段 JSON 字串**
   ```bash
   echo '{"name":"adam","age":30}' | jq
   echo '{"name":"adam","age":30}' | jq '.'
   ```
   兩種寫法輸出相同：縮排、分行、上色的 JSON。`.` 代表「整份輸入」。

3. **[01:43]–[02:09] 美化輸出 JSON 檔**
   範例檔 `test/json/data.json` 的內容是 `{"message": "hello", "value": 1}`。
   ```bash
   cat test/json/data.json        # 原樣輸出，沒有上色
   cat test/json/data.json | jq   # 經 jq 格式化並上色
   ```

4. **[02:33]–[03:25] 取出指定欄位（從 stdin）**
   ```bash
   echo '{"user":"alice","score":95}' | jq '.user'    # 輸出 "alice"
   echo '{"user":"alice","score":95}' | jq '.score'   # 輸出 95
   ```
   字串值輸出時會保留雙引號，數字則不會。

5. **[04:11] 直接從檔案取出欄位（不必用 cat）**
   ```bash
   jq '.message' test/json/data.json   # "hello"
   jq '.value'   test/json/data.json   # 1
   ```
   格式：`jq '<filter>' <檔案>`。

6. **[04:21]–[05:47] 處理陣列**
   ```bash
   echo '[{"id":1},{"id":2}]' | jq '.[].id'   # 1 與 2（取所有 id）
   echo '[{"id":1},{"id":2}]' | jq '.[]'      # 把陣列逐一展開成兩個物件
   echo '[{"id":1},{"id":2}]' | jq '.[1].id'  # 2（索引從 0 起算）
   echo '[{"id":1},{"id":2}]' | jq '.[0].id'  # 1
   ```
   直接對陣列寫 `jq '.id'` 會出錯（見「常見錯誤」）。

7. **[06:11]–[07:07] 用 select() 依條件過濾物件**
   `users.json` 是一個物件陣列，每個物件都有 `name`、`age`、`email` 欄位（例如 Adam 30、Alaa 27、sarah 22、Amir 35）。
   ```bash
   jq '.[] | select(.age > 25)' users.json   # 回傳 Adam、Alaa、Amir
   jq '.[] | select(.age < 23)' users.json   # 回傳 sarah
   ```
   先用 `.[]` 展開陣列，再用 pipe `|` 交給 `select(條件)`，只留下條件成立的物件。

8. **[07:21]–[08:07] 實際範例：查詢國際太空站（ISS）的即時位置**
   先在瀏覽器開 `http://api.open-notify.org/iss-now.json`，看 API 回傳的內容。

9. **[08:31]–[08:57] 在終端機用 curl 抓原始 JSON**
   ```bash
   curl http://api.open-notify.org/iss-now.json
   ```
   回傳一行未排版的 JSON，裡面有 `timestamp`、`message`（"success"）和 `iss_position`，`iss_position` 底下有 `longitude`、`latitude`。

10. **[09:43] 用巢狀路徑取值，一次取多個欄位**
    ```bash
    curl http://api.open-notify.org/iss-now.json | jq '.iss_position.longitude'
    curl http://api.open-notify.org/iss-now.json | jq '.iss_position.longitude , .iss_position.latitude'
    ```
    巢狀欄位用 `.` 串起來；要同時輸出多個值，在同一個 filter 裡用逗號 `,` 分隔。講義上的寫法是：
    ```bash
    curl http://api.open-notify.org/iss-now.json | jq '.iss_position.latitude, .iss_position.longitude'
    ```

11. **[10:05] 結語**
    講義最後一句：「Parse APIs, configs, and JSON files like a pro!」。作者說示範用的 JSON 檔和講義連結都附在影片說明欄（[10:37]）。

## 關鍵參數與快捷鍵

| 語法／指令 | 作用 | 影片範例 |
|---|---|---|
| `jq` 或 `jq '.'` | 美化輸出整份 JSON | `echo '{"name":"adam","age":30}' \| jq '.'` |
| `cat 檔案 \| jq` | 格式化 JSON 檔 | `cat test/json/data.json \| jq` |
| `.欄位` | 取出物件中的某個欄位 | `jq '.user'`、`jq '.score'` |
| `jq '<filter>' 檔案` | 直接讀檔，不經 cat | `jq '.message' test/json/data.json` |
| `.[]` | 逐一展開陣列元素 | `jq '.[]'` |
| `.[].欄位` | 取所有元素的某個欄位 | `jq '.[].id'` → 1、2 |
| `.[n]` | 取第 n 個元素（從 0 起算） | `jq '.[0].id'` → 1；`jq '.[1].id'` → 2 |
| `.[] \| select(條件)` | 依條件過濾物件 | `select(.age > 25)`、`select(.age < 23)` |
| `.a.b` | 取巢狀欄位 | `.iss_position.longitude` |
| `,` | 一次輸出多個 filter 的結果 | `'.iss_position.longitude , .iss_position.latitude'` |
| `curl URL \| jq '…'` | 解析 API 回應 | `curl http://api.open-notify.org/iss-now.json \| jq …` |
| Konsole `Ctrl+Shift+C` / `Ctrl+Shift+V` | 終端機的複製／貼上（右鍵選單上顯示的快捷鍵） | [09:01] |

## 常見錯誤

- **直接對陣列取欄位** [05:47]：`echo '[{"id":1},{"id":2}]' | jq '.id'` 會出現
  `jq: error (at <stdin>:1): Cannot index array with string "id"`。
  輸入是陣列時，要先用 `.[]` 展開（`.[].id`），或指定索引（`.[0].id`）。
- **陣列索引從 0 開始** [05:47]：`.[1]` 是第二個元素，`.[0]` 才是第一個。
- **只用 cat 不會排版** [02:09]：`cat data.json` 原樣輸出，檔案結尾沒有換行時，提示字元還會黏在 `}` 後面；接上 `| jq` 才會排版並上色。
- **curl 的進度表會混進終端機輸出** [09:43]：把 curl 的輸出 pipe 給 jq 時，畫面上會先出現 `% Total % Received …` 的下載進度表，再出現 jq 的結果。這是影格上看得到的現象，影片沒有講怎麼處理（處理方法見補充）。

## 來源
- 影片：jq Command Line Tool for Working with JSON
- 網址：https://www.youtube.com/watch?v=R8B2rdGLUgU
- 頻道：LinuxHowTo
- 長度：約 10 分 49 秒（649 秒）
- 字幕：英文（en），由 whisper large-v3-turbo 機器聽寫，不是自動字幕，影片本身也沒有字幕。不過 transcript.md 的逐字稿內容是空的，所以本文件所有指令、輸出和說明都取自影格畫面（講義 `jq.pdf`、Konsole 終端機、Kate 編輯器、瀏覽器）。
- 開頭 [00:01]–[00:05] 出現的 `sudo apt-get update` 屬於頻道的固定片頭，不是 jq 的安裝步驟。

## 補充（非影片內容）
- **安裝**：影片沒有示範安裝。Debian/Ubuntu 可用 `sudo apt install jq`，Fedora 用 `sudo dnf install jq`，macOS 用 `brew install jq`。
- **隱藏 curl 進度表**：加上 `-s`（silent），例如 `curl -s http://api.open-notify.org/iss-now.json | jq '.iss_position'`。
- **輸出不帶引號的字串**：`jq -r '.user'` 會輸出 `alice`，而不是 `"alice"`，適合用在 shell 腳本中接著處理。
- **把過濾結果收回陣列**：`jq '[.[] | select(.age > 25)]' users.json`，或寫成 `jq 'map(select(.age > 25))' users.json`。
- **open-notify 的經緯度是字串**（例如 `"47.3716"`）。要做數值比較時，先用 `tonumber` 轉換：`.iss_position.latitude | tonumber`。
