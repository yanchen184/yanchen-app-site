# 設計文件

# 設計文件：LINE 待辦提醒推播模組 reminders.py

## 1. 背景
待辦 App 新增 LINE 推播：待辦到期前推一則提醒，另有每日摘要。使用者可按「稍後提醒」延後。伺服器時區為 UTC。

本文件所有數值與規則皆為已定案的決策。若日後要調整，只需修改第 3 節的常數表，函式簽名不變。

## 2. 名詞定義
- **使用者時區**：全體使用者統一採用固定偏移 UTC+8（台灣時間，無日光節約）。實作以 `timezone(timedelta(hours=8))` 表示，不使用 `zoneinfo`，因此不需要 `tzdata`，符合「只用標準函式庫」。
- **本地日（今天）**：以 UTC+8 的日曆日為準，00:00（含）到次日 00:00（不含），等於 UTC 16:00 到次日 16:00。第 4 節的每日額度以本地日計算。
- **提醒（reminder）**：待辦到期前的推播，在 `due_at` 前 `REMINDER_LEAD_MINUTES` 分鐘送出。
- **稍後提醒（snooze）**：使用者在提醒訊息按下「稍後提醒」按鈕（LINE postback 動作）。按下後該待辦進入冷卻期。
- **冷卻期**：從按下按鈕起算 `SNOOZE_MINUTES` 分鐘。期間不推送該待辦的任何提醒。
- **每日摘要（summary）**：每天早上 9 點（UTC+8）推送，內容為當日（本地日）到期的待辦清單。
- **同一則提醒**：以 `dedupe_key` 相同為準（見 5.5）。
- **紀錄（push_log）**：每次推送嘗試的結果紀錄，供管理員查看與稽核。
- **LINE 綁定**：使用者帳號與 LINE userId 的對應。綁定流程屬既有系統，不在本模組範圍。

## 3. 常數
| 常數 | 值 | 說明 |
|---|---|---|
| `REMINDER_LEAD_MINUTES` | 30 | 到期前 30 分鐘推送提醒 |
| `SNOOZE_MINUTES` | 30 | 冷卻期長度，固定長度 |
| `SUMMARY_HOUR_LOCAL` | 9 | 每日摘要推送時刻（UTC+8 的 09:00，即 UTC 01:00） |
| `DAILY_LIMIT` | 5 | 每人每本地日最多 5 則 |
| `RETRY_SCHEDULE_MINUTES` | `[1, 5, 30]` | 共重試 3 次，加上首次共最多 4 次嘗試 |
| `LOG_RETENTION_DAYS` | 90 | 推播紀錄保留 90 天 |
| `DEDUPE_RETENTION_DAYS` | 30 | 去重鍵保留 30 天 |

## 4. 功能需求

### 4.1 稍後提醒與冷卻期
1. 使用者按「稍後提醒」後，冷卻期為 30 分鐘，冷卻結束時間 = 按下時間 + 30 分鐘。
2. 冷卻期內不推送該待辦的任何提醒。
3. 冷卻期內再次按下，以最後一次按下的時間重新計算，前一次的冷卻作廢。
4. 冷卻結束後**自動再推送一次**，`notify_type` 為 `"snooze"`。
5. 若冷卻結束時間晚於待辦的 `due_at`，仍照常在冷卻結束時推送一次，內容標示已逾期。
6. 再推送同樣受每日額度（4.4）約束。

### 4.2 每日摘要
1. 每天 09:00（UTC+8），即 UTC 01:00，推送每日摘要。
2. 當日沒有到期待辦時不推送，也不消耗額度。
3. 摘要與提醒共用每日額度。額度用完時，摘要直接丟棄，不順延，因為隔日已過期。
4. 全體使用者在同一時刻觸發。排程端需限流，摘要可在 09:00 到 09:30 之間陸續送出。`daily_summary_send_time` 只回傳基準時間 09:00，不含限流延遲。

### 4.3 推送失敗重試
1. 重試等待時間為 1、5、30 分鐘，共 3 次，第一次失敗後等 1 分鐘重試，依此類推。
2. 只有 `handle_line_error` 回傳 `"retry"` 時才重試。網路逾時或連線錯誤等沒有 HTTP status 的情況，視同 `"retry"`，呼叫端直接處理，不呼叫 `handle_line_error`。
3. 所有重試沿用**同一個 `dedupe_key`**。呼叫 LINE API 時，以此鍵衍生固定的 `X-Line-Retry-Key`（UUID），避免「逾時但實際已送達」造成重複推播。
4. 重試不額外消耗額度。額度只在推送成功（收到 2xx，或 409 視為已送達）時加 1。
5. 若 LINE 回應 429 且帶有 `Retry-After`，等待時間取 `Retry-After` 與排程等待的較大者。
6. 重試全部失敗後，將紀錄標記為 `failed` 並停止，不再重試，也不補推。
7. 重試的排程時間是提早的下限。排程端可自行加入抖動，函式本身不含抖動。

### 4.4 每日推播上限
1. 每人每本地日最多 **5 則**，包含提醒、稍後再推送與每日摘要。
2. **原本「高峰時 10 則」的非功能需求撤銷**，以免與本條矛盾。本模組不區分高峰。
3. 計入額度：成功送出的推播，包含 409 視為已送達者。
4. 不計入額度：失敗的嘗試、重試中的嘗試、被去重擋掉的推播、被丟棄的摘要。
5. 額度用完後的處理（由排程端負責，不在 `can_send_more` 內）：
   - 提醒與稍後再推送：順延至次日 09:00（UTC+8）再嘗試，並佔用次日額度。若順延後的時間已晚於該待辦 `due_at`，仍送出一次並標示已逾期，之後不再順延。
   - 每日摘要：直接丟棄（見 4.2）。
6. 同一時間若提醒與摘要競爭最後一個額度，提醒優先。

### 4.5 管理員查看紀錄
1. 管理員可唯讀查看所有使用者的 push_log。
2. 管理員身分只看 `role` 欄位，規則見 5.4。
3. 查詢介面（列表、分頁、依使用者與時間篩選）由 API 層提供，不在 `reminders.py` 內。本模組只提供 `is_admin` 判斷。
4. push_log 欄位：`id`、`user_id`、`todo_id`、`notify_type`、`dedupe_key`、`status`（`sent`、`failed`、`dropped`、`deactivated`）、`http_status`、`attempts`、`created_at`（UTC）。
5. 隱私：管理員檢視時不回傳 LINE userId 與訊息內文。每次管理員查詢都要寫入存取稽核紀錄（誰、何時、查了什麼）。

### 4.6 避免重複推播
1. 每次推送前，以 `dedupe_key` 對去重儲存做**原子性的「不存在才寫入」**（例如資料庫唯一鍵約束），寫入失敗代表已推過，直接跳過，不計入額度。
2. 去重鍵規則見 5.5。
3. 去重鍵存在獨立的資料表，保留 30 天，不隨 push_log 的 90 天清除而消失。
4. 待辦的 `due_at` 被修改後，鍵會改變，視為新的提醒，這是預期行為。
5. 重試沿用原鍵（見 4.3）。

### 4.7 LINE API 錯誤處理
對照表見 5.7。「停用」的範圍是**單一使用者**的 LINE 推播，不影響其他使用者。

## 5. 介面（Python 3.12，只用標準函式庫）

### 5.1 通用契約
- 所有 datetime 參數與回傳值都是 tz-aware 物件。
- 傳入 naive datetime 一律拋 `ValueError`，不假設時區。
- 傳入非 UTC 的 tz-aware 值是允許的，一律用 `astimezone(timezone.utc)` 轉換，**不可**用 `replace(tzinfo=...)`。
- 凡回傳 datetime 者，其 `tzinfo` 必須是 `timezone.utc`。
- 比較兩個 datetime 時，以絕對時間點（instant）為準，與時區表示無關。

```python
from datetime import datetime, date

def snooze_until(snoozed_at: datetime) -> datetime:
    """使用者在 snoozed_at 按下稍後提醒，回傳冷卻期結束時間（UTC）。"""

def daily_summary_send_time(day: date) -> datetime:
    """回傳 day 這天的每日摘要推送時間（UTC）。"""

def retry_schedule() -> list[int]:
    """回傳每次重試前要等待的分鐘數，依序排列。"""

def can_send_more(sent_today: int) -> bool:
    """使用者今天已推送 sent_today 則，回傳是否還能再推。"""

def is_admin(user: dict) -> bool:
    """user 例：{"id": 1, "role": "USER", "email": "a@corp.com"}。回傳是否為管理員。"""

def dedupe_key(user_id: int, todo_id: int, notify_type: str, due_at: datetime) -> str:
    """回傳防重複推播用的鍵；鍵相同代表同一則推播，只能推一次。"""

def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """推播紀錄在 log_created_at 建立，回傳在 now 這個時間點是否該清除。"""

def handle_line_error(status: int) -> str:
    """LINE API 回傳 HTTP status，回傳處理方式："retry"、"deactivate" 或 "drop"。"""
```

### 5.2 `snooze_until(snoozed_at)`
- 回傳 `snoozed_at` 轉 UTC 後加 30 分鐘。
- 範例：`2026-03-01T10:00:00+08:00` → `2026-03-01T02:30:00+00:00`。
- naive 輸入拋 `ValueError`。

### 5.3 `daily_summary_send_time(day)` 與 `retry_schedule()`
- `daily_summary_send_time`：`day` 是**本地日（UTC+8 的日期）**。回傳該日 09:00（UTC+8），也就是 UTC 的同日 01:00。
  - 範例：`date(2026, 3, 1)` → `2026-03-01T01:00:00+00:00`。
  - 傳入 `datetime` 物件而非 `date` 時拋 `TypeError`。注意 `datetime` 是 `date` 的子類別，實作需明確檢查。
- `retry_schedule`：固定回傳 `[1, 5, 30]`。每次呼叫回傳新的 list，呼叫端修改不影響後續呼叫。list 長度即重試次數，不可為空。

### 5.4 `can_send_more(sent_today)` 與 `is_admin(user)`
- `can_send_more`：回傳 `sent_today < 5`。`sent_today` 為負數拋 `ValueError`。非整數型別（包含 `bool`）拋 `TypeError`。
  - 範例：`can_send_more(4)` → `True`；`can_send_more(5)` → `False`；`can_send_more(0)` → `True`。
- `is_admin`：只在 `user.get("role") == "ADMIN"` 時回傳 `True`。
  - 比對為精確、區分大小寫（`"admin"` 不算管理員）。
  - 只看 `role`，**不得**以 email 或網域判斷。
  - `role` 缺漏、為 `None` 或非字串時回傳 `False`，不拋例外。
  - 目前只有 `"USER"` 與 `"ADMIN"` 兩種角色。

### 5.5 `dedupe_key(user_id, todo_id, notify_type, due_at)`
- 回傳格式：`f"{user_id}:{todo_id}:{notify_type}:{due_utc}"`。`due_utc` 是 `due_at` 轉 UTC、截斷到秒、以 `%Y%m%dT%H%M%SZ` 格式化的字串。
- `notify_type` 只允許 `"reminder"`、`"snooze"`、`"summary"`，其他值拋 `ValueError`。這三個值不含 `:`，所以各欄位以 `:` 串接不會產生碰撞。
- 各類型的參數約定：

  | notify_type | todo_id | due_at |
  |---|---|---|
  | `reminder` | 待辦 id | 待辦的 `due_at` |
  | `snooze` | 待辦 id | 該次 `snooze_until` 的結果（每次按下都產生不同的鍵，因此稍後再推送不會被原提醒的鍵擋掉） |
  | `summary` | 固定為 `0` | 該日的 `daily_summary_send_time(day)` |

- 範例：`dedupe_key(1, 23, "reminder", 2026-03-01T10:00+08:00)` → `"1:23:reminder:20260301T020000Z"`。
- 同一時間點的不同時區表示（例如 `+08:00` 與 UTC）產生相同的鍵。
- naive 的 `due_at` 拋 `ValueError`。

### 5.6 `should_purge(log_created_at, now)`
- 回傳 `now - log_created_at >= timedelta(days=90)`，即**剛好滿 90 天就清除**。
- `log_created_at` 晚於 `now`（時鐘異常）時回傳 `False`。
- 範例：
  - `log_created_at=2026-01-01T00:00Z`、`now=2026-04-01T00:00Z`（剛好 90 天）→ `True`。
  - `now` 早一秒 → `False`。
- 清除只影響 push_log（以及管理員可見範圍）。去重鍵與稽核紀錄另存，不受影響（見 4.6、4.5）。

### 5.7 `handle_line_error(status)`
輸入範圍為 HTTP 錯誤碼 400 到 599。傳入其他值（包含 2xx、3xx）拋 `ValueError`，因為成功不屬於錯誤處理。

| status | 回傳 | 說明 |
|---|---|---|
| 409 | `"drop"` | LINE 表示此 retry key 已被接受。呼叫端視為**已送達**，記為 `sent` 並計入額度，不重試 |
| 404 | `"deactivate"` | 使用者的 LINE 對象不存在或綁定已失效。停用該使用者的 LINE 推播（`line_push_enabled=false`），不刪資料，重新綁定後恢復 |
| 429 | `"retry"` | 超過速率限制。等待時間遵守 `Retry-After`（見 4.3） |
| 500–599 | `"retry"` | LINE 伺服器暫時性錯誤 |
| 401、403 | `"drop"` | 通常是 channel token 或權限問題，屬全站性故障，**不得**因此停用使用者。呼叫端需發出維運告警 |
| 其他 4xx（含 400） | `"drop"` | 請求本身有問題，重試無益。丟棄並將紀錄標為 `dropped`，保留 `http_status` 供除錯 |

`"drop"` 的行為是不再重試，並寫入 push_log，不是靜默丟棄。

## 6. 整體流程（供實作者組合各函式）
1. **排程觸發**：
   - 提醒：`due_at - 30 分鐘`。
   - 稍後再推送：`snooze_until(snoozed_at)`。
   - 摘要：`daily_summary_send_time(day)`。
   - 稍後提醒期間內，若待辦已完成或已刪除，取消推送。
2. **去重**：算出 `dedupe_key`，原子性寫入去重表。已存在則跳過。
3. **額度檢查**：查詢該使用者今天（本地日）已成功推送數，呼叫 `can_send_more`。為 `False` 時依 4.4 處理（順延或丟棄），並釋放步驟 2 剛寫入的去重鍵，以免順延後被自己擋掉。
4. **送出**：呼叫 LINE push API，帶上由鍵衍生的 `X-Line-Retry-Key`。
5. **結果處理**：
   - 2xx：記為 `sent`，額度加 1。
   - 失敗：呼叫 `handle_line_error`（無 status 的錯誤視同 `"retry"`）。
     - `"retry"`：依 `retry_schedule()` 逐次等待再送，沿用同一個鍵。次數用盡則記為 `failed`。
     - `"deactivate"`：停用該使用者的 LINE 推播，記為 `deactivated`。
     - `"drop"`：記為 `dropped`（409 例外，記為 `sent`）。
6. **清除**：每日排程掃描 push_log，對每筆呼叫 `should_purge(created_at, now)`，為 `True` 者刪除。

## 7. 資料儲存（概要）
- `push_log`：欄位見 4.5，保留 90 天。
- `dedupe_keys`：`key`（唯一）、`created_at`，保留 30 天。
- `daily_counter`：以 `(user_id, 本地日)` 為鍵的成功推送數。
- `admin_access_audit`：管理員查詢的稽核紀錄，不隨 push_log 清除。
- `users.line_push_enabled`：布林值，`deactivate` 時設為 false。

儲存層的具體技術（資料庫類型）沿用既有系統，不在本文件範圍。

## 8. 驗收範例
| 呼叫 | 預期結果 |
|---|---|
| `snooze_until(2026-03-01T10:00+08:00)` | `2026-03-01T02:30:00+00:00` |
| `daily_summary_send_time(date(2026,3,1))` | `2026-03-01T01:00:00+00:00` |
| `retry_schedule()` | `[1, 5, 30]` |
| `can_send_more(4)` / `can_send_more(5)` | `True` / `False` |
| `can_send_more(-1)` | 拋 `ValueError` |
| `is_admin({"id":1,"role":"ADMIN"})` | `True` |
| `is_admin({"id":1,"role":"admin"})`、`{"id":1}`、`{"role":None}` | `False` |
| `is_admin({"role":"USER","email":"a@admin.com"})` | `False` |
| `dedupe_key(1,23,"reminder",2026-03-01T10:00+08:00)` | `"1:23:reminder:20260301T020000Z"` |
| `dedupe_key(1,23,"reminder",2026-03-01T02:00Z)` | 同上（時區表示不同但鍵相同） |
| `dedupe_key(1,23,"foo",...)` | 拋 `ValueError` |
| `should_purge(2026-01-01T00:00Z, 2026-04-01T00:00Z)` | `True`（剛好 90 天） |
| `should_purge(2026-01-01T00:00Z, 2026-03-31T23:59:59Z)` | `False` |
| `handle_line_error(429)` / `(503)` | `"retry"` |
| `handle_line_error(404)` | `"deactivate"` |
| `handle_line_error(400)` / `(401)` / `(403)` / `(409)` | `"drop"` |
| `handle_line_error(200)` | 拋 `ValueError` |
| 任一 datetime 函式傳入 naive datetime | 拋 `ValueError` |

## 9. 非功能需求
- 只使用 Python 3.12 標準函式庫，不依賴 `zoneinfo` 與 `tzdata`。
- 8 個函式皆為無副作用的純函式，不存取資料庫與網路，便於單元測試。狀態與 I/O 由第 6 節的呼叫端負責。
- 所有時間在儲存與比較時一律使用 UTC，只有在判斷「本地日」與每日摘要時才以 UTC+8 換算。