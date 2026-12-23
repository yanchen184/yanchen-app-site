---
name: jq-json-cli
description: 在 Linux 命令列用 jq 處理 JSON：美化輸出（pretty print）、取出指定欄位、迭代與索引陣列、用 select() 依條件篩選物件、把 curl 取得的 API 回應接給 jq 解析。當使用者要在終端機格式化／查詢／過濾 JSON 檔或 stdin、遇到 jq 的「Cannot index array with string」錯誤、或想從 REST API（例如 ISS 即時位置 API）的回應中取出欄位時觸發。
---

# jq：命令列 JSON 處理工具

## 什麼時候用

需要在終端機裡快速美化、擷取或篩選 JSON 時使用，資料可以來自檔案、`echo` 或 `curl` 的 API 回應。jq 是「輕量的命令列工具，用來切分、處理與美化輸出 JSON 資料」（slicing, dicing, and pretty-printing JSON data）。

## 步驟

1. **[00:19] 認識 jq**：jq 是輕量的命令列 JSON 處理工具。示範文件分成四節：Basic Usage、Extract Values、Filter Arrays、Real-World Example。

2. **[01:29] 美化 stdin 的 JSON**：把 JSON 字串 pipe 給 jq。以下兩種寫法輸出相同，都是縮排加上色彩：
   ```bash
   echo '{"name":"adam","age":30}' | jq
   echo '{"name":"adam","age":30}' | jq '.'      # Pretty print
   ```

3. **[01:42] 準備 JSON 檔**：影片用 Kate 建立 `~/test/json/data.json`，內容如下：
   ```json
   {"message": "hello", "value": 1}
   ```

4. **[02:09] 格式化 JSON 檔**：單用 `cat` 只會輸出原始的一行文字，接上 `| jq` 才會格式化並上色：
   ```bash
   cat test/json/data.json          # 原始輸出
   cat test/json/data.json | jq     # Format JSON file
   ```

5. **[02:33]–[03:11] 取出指定欄位（stdin）**：用 `.欄位名`：
   ```bash
   echo '{"user":"alice","score":95}' | jq '.user'    # → "alice"
   echo '{"user":"alice","score":95}' | jq '.score'   # → 95
   ```

6. **[04:11] 直接從檔案取欄位**：不需要 `cat`，把檔名放在 filter 後面即可：
   ```bash
   jq '.message' test/json/data.json   # → "hello"
   jq '.value'   test/json/data.json   # → 1
   ```

7. **[05:47] 陣列：迭代與索引**：
   ```bash
   echo '[{"id":1},{"id":2}]' | jq '.[].id'    # All IDs → 1、2
   echo '[{"id":1},{"id":2}]' | jq '.[]'       # 逐一輸出兩個物件
   echo '[{"id":1},{"id":2}]' | jq '.id'       # ✗ 錯誤（見「常見錯誤」）
   echo '[{"id":1},{"id":2}]' | jq '.[1].id'   # → 2（索引從 0 起算）
   echo '[{"id":1},{"id":2}]' | jq '.[0].id'   # → 1
   ```

8. **[06:31] 準備物件陣列檔 `users.json`**：每個物件有 `name`、`age`、`email`，例如 Adam 30、Alaa 27、sarah 22、Amir 35。

9. **[06:35]–[07:07] 用 `select()` 依條件篩選**：先用 `.[]` 展開陣列，再經 `|` 交給 `select(條件)`：
   ```bash
   jq '.[] | select(.age > 25)' users.json   # Filter objects → Adam、Alaa、Amir
   jq '.[] | select(.age < 23)' users.json   # → sarah
   ```

10. **[07:46] 先看 API 原始回應**：在瀏覽器打開 `http://api.open-notify.org/iss-now.json`，這是國際太空站（ISS）的即時位置。

11. **[08:31]–[08:57] 用 curl 取得原始 JSON**：
    ```bash
    curl http://api.open-notify.org/iss-now.json
    # {"timestamp": 1764020728, "message": "success", "iss_position": {"longitude": "47.3716", "latitude": "-29.8896"}}
    ```

12. **[09:43] 接 jq 取巢狀欄位**：用 `.父欄位.子欄位` 取值：
    ```bash
    curl http://api.open-notify.org/iss-now.json | jq '.iss_position.longitude'   # → "49.3533"
    ```

13. **[09:43]–[10:05] 一次取多個欄位，用逗號分隔**：
    ```bash
    curl http://api.open-notify.org/iss-now.json | jq '.iss_position.longitude , .iss_position.latitude'
    # 文件版本（緯度在前）：
    curl http://api.open-notify.org/iss-now.json | jq '.iss_position.latitude, .iss_position.longitude'
    ```
    影片結語：「Parse APIs, configs, and JSON files like a pro!」

14. **[10:37] 收尾**：影片中用到的 JSON 檔與教學連結放在影片說明欄（"this json files and tutorial link attached to video description"）。

## 關鍵參數與快捷鍵

| 項目 | 寫法／數值 | 用途（影片示範） |
|---|---|---|
| 身分 filter | `.` | 原樣輸出並美化（pretty print） |
| 省略 filter | `jq`（無參數） | 從 stdin 讀取時，效果同 `jq '.'` |
| 取欄位 | `.user`、`.score`、`.message`、`.value` | 取出物件的指定欄位 |
| 巢狀欄位 | `.iss_position.longitude` | 逐層取值 |
| 陣列迭代 | `.[]` | 逐一輸出陣列元素 |
| 迭代後取欄位 | `.[].id` | 取出所有元素的 `id` |
| 陣列索引 | `.[0]`、`.[1]` | 取第 1、第 2 個元素（從 0 起算） |
| 管線 | `\|`（在 jq 表達式內） | 把前一段結果交給下一段，例如 `.[] \| select(...)` |
| 條件篩選 | `select(.age > 25)`、`select(.age < 23)` | 只保留條件為真的物件 |
| 多個輸出 | `.a , .b`（逗號） | 一次輸出多個欄位 |
| 從檔案讀 | `jq 'filter' 檔名` | 不必先 `cat` |
| 從 stdin 讀 | `echo ... \| jq`、`cat 檔 \| jq`、`curl ... \| jq` | 接其他指令的輸出 |
| 示範 API | `http://api.open-notify.org/iss-now.json` | ISS 即時位置，欄位有 `timestamp`、`message`、`iss_position.{longitude,latitude}` |
| Konsole 複製 | `Ctrl+Shift+C` | 從終端機複製文字（[09:01] 右鍵選單） |
| Konsole 貼上 | `Ctrl+Shift+V` | 貼到終端機（[09:01] 右鍵選單） |

## 常見錯誤

- **對陣列直接取欄位** [05:47]：`echo '[{"id":1},{"id":2}]' | jq '.id'` 會出現
  `jq: error (at <stdin>:1): Cannot index array with string "id"`。
  頂層是陣列（`[...]`）時，要先用 `.[]` 展開（`.[].id`），或用索引指定元素（`.[0].id`）。
- **只用 `cat` 看 JSON** [02:09]：輸出是擠成一行、沒有顏色的原始文字，要接 `| jq` 才會格式化。
- **curl 的進度表混在輸出裡** [09:43]：`curl ... | jq` 時，終端機會先印出 curl 的下載進度表（`% Total % Received ...`），接著才是 jq 的結果。
- **API 的座標是字串** [08:57]/[09:43]：`longitude`、`latitude` 在回應中是帶引號的字串（例如 `"49.3533"`），不是數字。
- **ISS 位置隨時在變**：[08:57] 與 [09:43] 兩次查詢的經度不同（47.3716 → 49.3533），每次執行結果都不一樣是正常的。

## 來源

- 影片：https://www.youtube.com/watch?v=R8B2rdGLUgU
- 頻道：LinuxHowTo
- 長度：約 10:49（649 秒）
- 字幕語言：英文（en）
- 是否自動字幕：是，為機器聽寫（whisper large-v3-turbo），影片本身沒有字幕。這份逐字稿實際上是空的，所以本 skill 的內容全部依據影格畫面整理：螢幕上的 jq.pdf 文件、Konsole 終端機的指令與輸出、Kate 中的 JSON 檔。專有名詞以畫面為準（jq、open-notify、iss_position 等），因此沒有需要校正的聽寫錯字。

## 補充（非影片內容）

以下是一般 jq／curl 知識，影片沒有示範：

- **安裝 jq**：影片開頭 [00:01] 只出現 `sudo apt-get update`（頻道片頭的通用畫面），沒有明確示範安裝。Debian/Ubuntu 可用 `sudo apt install jq`，Fedora 用 `sudo dnf install jq`，macOS 用 `brew install jq`。
- **隱藏 curl 進度表**：加上 `-s`（silent），例如 `curl -s http://api.open-notify.org/iss-now.json | jq ...`。進度表是寫到 stderr，不會進入 jq。
- **去掉字串的引號**：用 `jq -r`（raw output），例如 `jq -r '.iss_position.latitude'` 會輸出 `-29.8896`，而不是 `"-29.8896"`，方便給 shell 變數使用。
- **把字串轉成數字**：`jq '.iss_position.latitude | tonumber'`。
- **把篩選結果收回陣列**：`jq '[.[] | select(.age > 25)]' users.json`，或寫成 `jq 'map(select(.age > 25))' users.json`。
- **篩選後只取某欄位**：`jq '.[] | select(.age > 25) | .name' users.json`。
- **open-notify API 只提供 HTTP**：部分環境若強制 HTTPS 可能會連不上，這是 API 本身的限制。
