# 設計文件

# 設計文件：LINE 待辦提醒推播模組 reminders.py

## 1. 背景
待辦 App 新增 LINE 推播：待辦到期前推一則提醒，另有每日摘要。使用者可按「稍後提醒」延後。伺服器時區為 UTC。

## 2. 範圍與模組邊界

`reminders.py` 是**無狀態的純函式規則庫**，只提供 §6 的 8 個判斷函式。以下工作**不在本模組內**，由呼叫端（排程器、發送器、儲存層、管理後台）負責，本文件只定義它們必須遵守的契約（見 §5）：

- 排程、實際呼叫 LINE API、重試執行迴圈
- 推播紀錄與計數的儲存、清除作業的執行
- 管理員查看紀錄的介面（呼叫端須先以 `is_admin` 驗證）
- 「到期前多久提醒」：此值為呼叫端設定（建議預設 30 分鐘），不屬本模組規則
- 每日摘要的內容組成、分批限速與時間抖動

## 3. 詞彙表

| 詞彙 | 定義 |
|---|---|
| 推播 | 一次成功的 LINE push API 呼叫（一次呼叫計一則，無論含幾個訊息物件） |
| 提醒 | `notify_type="reminder"` 的推播，針對單一待辦 |
| 每日摘要 | `notify_type="daily_summary"` 的推播，每人每天一則 |
| 稍後提醒 | 使用者按鈕；進入冷卻期（亦稱延後） |
| 冷卻期 | 從按下稍後提醒起 48 小時 |
| 推播紀錄 | 每次推播嘗試的記錄，由呼叫端儲存 |
| 業務日 | 以 UTC+8（Asia/Taipei）切分的日曆日。本文件所有「每日」「某天」皆指業務日 |

## 4. 通則

- **時區**：業務時區固定為 UTC+8，**無夏令時間**。實作使用 `timezone(timedelta(hours=8))`，不使用 `zoneinfo`，因此不需要 `tzdata`，符合「只用標準函式庫」。
- **輸入驗證**：所有 datetime 參數必須是 tz-aware。收到 naive datetime 時一律 `raise ValueError`。非 UTC 的 tz-aware 輸入先以 `astimezone(timezone.utc)` 轉換再運算。
- **回傳 tzinfo**：凡回傳 datetime，其 `tzinfo` 必須是 `datetime.timezone.utc`。
- **型別錯誤**：參數型別明顯不符（例如 `sent_today` 不是 int）時 `raise TypeError`。

## 5. 功能需求（含釐清後的規則）

### 5.1 稍後提醒與冷卻期
1. 使用者按「稍後提醒」後，**該則提醒**進入 48 小時冷卻期。冷卻期為絕對時間：`snoozed_at + timedelta(hours=48)`，不是日曆日。
2. 冷卻期僅影響該則提醒，**不影響**每日摘要與其他待辦的提醒。
3. 時間恰好等於冷卻結束時刻時，**可以**推送（冷卻結束時刻為含）。
4. 冷卻結束後，排程器於該時刻重新推送該則提醒一次。
5. 若待辦的到期時間早於冷卻結束時間，冷卻期內不推送，冷卻結束後仍補推一次，之後不再提醒。
6. 若使用者在冷卻期內對同一則提醒再次按「稍後提醒」，以新的 `snoozed_at` 重新計算 48 小時。

### 5.2 每日摘要
1. 每天業務日 09:00（UTC+8）推送，等於**同一個日曆日的 UTC 01:00**。
2. `daily_summary_send_time(day)` 的 `day` 為業務日日期。
3. 待辦為空時是否推送，由呼叫端決定，不屬本模組。

### 5.3 重試
1. 推送失敗最多重試 3 次，加上首次共**最多 4 次嘗試**。
2. 等待時間為**相對於上一次失敗的間隔**，不是累計：第 1、2、3 次重試前分別等待 1、5、15 分鐘（累計約 1、6、21 分鐘）。
3. 重試沿用同一個去重鍵。
4. 只有成功的推播計入每日上限；失敗的嘗試與重試不計入。
5. 3 次重試後仍失敗，呼叫端將該推播標記為最終失敗並記錄，不再重試。

### 5.4 每日上限
1. 每人每個業務日最多推送 10 則，計入範圍為**成功的推播**，包含每日摘要與提醒。
2. `sent_today < 10` 時還能再推；`sent_today >= 10` 不能再推。
3. 超額時，該則推播被丟棄並記錄，**不補推到隔天**。呼叫端應優先保留到期提醒，每日摘要排在其後。
4. 每日 0 點（UTC+8）起計數歸零，由呼叫端負責。

### 5.5 管理員
1. 管理員的判定**只看 `role` 欄位**：`user["role"] == "ADMIN"`，精確比對、區分大小寫。
2. `email`、`id` 等其他欄位**不參與**判定，不得以網域推斷權限。
3. `role` 缺漏、為 `None` 或不是字串時，一律回傳 `False`（fail closed）。
4. 管理員查看所有人推播紀錄的功能由管理後台實作，須先通過 `is_admin`，並建議記錄存取稽核。

### 5.6 防重複推播
1. 同一個去重鍵只能推送一次。呼叫端須以**資料庫唯一約束或原子性 insert-if-absent** 實作，不得「先查再寫」，以避免多 worker 競態。
2. 去重紀錄保存期限不得短於 §5.8 的紀錄保留期限，以免清除後重複推播。
3. 「推送成功但回應逾時」的情況，重試會沿用同一鍵；是否能借助 LINE 的重試冪等機制（`X-Line-Retry-Key`）由呼叫端確認。

### 5.7 LINE 錯誤處理
回傳三種處理方式，意義如下：

- `"retry"`：暫時性錯誤，依 `retry_schedule` 重試，最多 3 次。
- `"deactivate"`：停用**該使用者**的 LINE 推播（標記為不可推送）。不影響其他使用者、待辦或系統 token。
- `"drop"`：不重試，記錄為失敗後放棄。

對照表見 §6 的 `handle_line_error`。

### 5.8 紀錄保留
推播紀錄保留 **90 天**，超過即清除。管理員可查看的範圍即尚未清除的紀錄。

## 6. 介面（Python 3.12，只用標準函式庫）
所有 datetime 參數與回傳值都是帶時區（tz-aware）的物件。函式名稱與簽名如下，不得更改。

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

### 6.1 `snooze_until(snoozed_at)`
- 回傳 `snoozed_at.astimezone(timezone.utc) + timedelta(hours=48)`。
- naive 輸入 `raise ValueError`。
- 範例：
  - `2026-03-10T08:00:00+08:00` → `2026-03-12T00:00:00+00:00`
  - `2026-03-10T00:00:00+00:00` → `2026-03-12T00:00:00+00:00`
  - `2026-12-31T20:00:00+00:00` → `2027-01-02T20:00:00+00:00`（跨年）

### 6.2 `daily_summary_send_time(day)`
- 回傳業務日 `day` 的 09:00（UTC+8）轉成 UTC，即 `datetime(day.year, day.month, day.day, 1, 0, tzinfo=timezone.utc)`。
- 範例：
  - `date(2026, 3, 15)` → `2026-03-15T01:00:00+00:00`
  - `date(2026, 1, 1)` → `2026-01-01T01:00:00+00:00`
  - `date(2028, 2, 29)` → `2028-02-29T01:00:00+00:00`

### 6.3 `retry_schedule()`
- 固定回傳 `[1, 5, 15]`，單位為分鐘，是相對於上一次失敗的間隔。每次回傳新的 list，呼叫端修改不得影響後續呼叫。

### 6.4 `can_send_more(sent_today)`
- 回傳 `sent_today < 10`。`sent_today` 為負數時 `raise ValueError`。
- 範例：`0` → `True`；`9` → `True`；`10` → `False`；`11` → `False`；`-1` → `ValueError`。

### 6.5 `is_admin(user)`
- 依 §5.5 判定。
- 範例：
  - `{"id": 1, "role": "ADMIN", "email": "a@corp.com"}` → `True`
  - `{"id": 1, "role": "USER", "email": "a@corp.com"}` → `False`
  - `{"id": 1, "role": "admin"}` → `False`（區分大小寫）
  - `{"id": 1, "email": "boss@corp.com"}` → `False`（缺 role）
  - `{"id": 1, "role": None}` → `False`

### 6.6 `dedupe_key(user_id, todo_id, notify_type, due_at)`
**`due_at` 的語意是「推播基準時間（anchor）」**，用來讓「稍後提醒」與每日摘要不被去重誤擋：

| 情境 | `notify_type` | `todo_id` | `due_at` 傳入 |
|---|---|---|---|
| 首次到期提醒 | `"reminder"` | 該待辦 id | 該待辦的到期時間 |
| 第 n 次稍後提醒後的再提醒 | `"reminder"` | 該待辦 id | 該次 `snooze_until(...)` 的結果 |
| 每日摘要 | `"daily_summary"` | `0` | `daily_summary_send_time(day)` 的結果 |
| 重試 | 與原推播相同 | 相同 | 相同（沿用同一鍵） |

因每次稍後提醒的 anchor 不同，鍵不同，不會被擋掉；每日摘要每天的 anchor 不同，每天各有一個鍵。待辦的到期時間被修改時，因 anchor 改變，視為新的一則提醒。

格式規則：
- 輸出為 `f"{user_id}|{todo_id}|{notify_type}|{anchor}"`，分隔符為 `|`，避免 `(1, 23)` 與 `(12, 3)` 碰撞。
- `anchor` 先轉 UTC，**捨去微秒**，格式為 `%Y-%m-%dT%H:%M:%SZ`。同一瞬間的不同時區表示產出相同的鍵。
- `notify_type` 只允許 `"reminder"` 與 `"daily_summary"`，其他值 `raise ValueError`。
- `user_id`、`todo_id` 必須是非負 int（`bool` 不算），否則 `raise TypeError` 或 `ValueError`（負數）。
- naive `due_at` 一律 `raise ValueError`。
- 範例：
  - `dedupe_key(1, 23, "reminder", 2026-03-10T08:00:00+08:00)` → `"1|23|reminder|2026-03-10T00:00:00Z"`
  - `dedupe_key(1, 23, "reminder", 2026-03-10T00:00:00+00:00)` → 同上
  - `dedupe_key(12, 3, "reminder", 同上)` → `"12|3|reminder|2026-03-10T00:00:00Z"`（不同）
  - `dedupe_key(1, 0, "daily_summary", 2026-03-15T01:00:00+00:00)` → `"1|0|daily_summary|2026-03-15T01:00:00Z"`

### 6.7 `should_purge(log_created_at, now)`
- 當 `now - log_created_at >= timedelta(days=90)` 時回傳 `True`，恰好 90 天即清除。
- 兩個參數皆須為 tz-aware，否則 `raise ValueError`。允許不同時區，比較時以絕對時間為準。
- `now` 早於 `log_created_at`（時鐘偏差）時回傳 `False`。
- 範例（以 `log_created_at = 2026-01-01T00:00:00+00:00` 為例）：
  - `now = 2026-03-31T23:59:59+00:00`（89 天 23:59:59）→ `False`
  - `now = 2026-04-01T00:00:00+00:00`（恰 90 天）→ `True`
  - `now = 2025-12-31T00:00:00+00:00` → `False`

### 6.8 `handle_line_error(status)`
`status` 為 HTTP 狀態碼。**網路逾時或連線失敗等沒有 HTTP status 的情況，呼叫端傳入 `0`**。

| status | 回傳 | 理由 |
|---|---|---|
| `0`（逾時／連線失敗） | `"retry"` | 暫時性 |
| 200–299 | `"drop"` | 已成功，不需處理（正常情況不應呼叫） |
| 400 | `"drop"` | 請求格式錯誤，重試無益 |
| 401 | `"drop"` | 我方 token 設定問題，不是使用者的錯，**不得停用使用者**；呼叫端應發出營運告警 |
| 403 | `"deactivate"` | 無法向該使用者推播（例如已封鎖或未加好友） |
| 404 | `"deactivate"` | 使用者不存在或已無法送達 |
| 409 | `"drop"` | 重複請求，已受理過 |
| 429 | `"retry"` | 限流；「暫時限流」與「額度用完」無法由 status 區分，一律依有上限的重試處理 |
| 500–599 | `"retry"` | 伺服器端暫時錯誤 |
| 其他（含 1xx、3xx、其他 4xx、負數） | `"drop"` | 預設保守，不重試也不停用 |

- 回傳值只會是 `"retry"`、`"deactivate"`、`"drop"` 三者之一。
- `"retry"` 仍受 §5.3 的 3 次上限約束：第 3 次重試後仍得到 `"retry"`，呼叫端視為最終失敗。
- `status` 不是 int 時 `raise TypeError`。
- 範例：`503` → `"retry"`；`403` → `"deactivate"`；`401` → `"drop"`；`418` → `"drop"`；`0` → `"retry"`。

## 7. 呼叫端責任摘要（不在本模組內）
- 排程器每次推送前依序：檢查冷卻期與使用者狀態 → `can_send_more` → 以唯一約束寫入 `dedupe_key` → 呼叫 LINE API → 依結果更新計數與紀錄。
- 失敗時先 `handle_line_error`；若為 `"retry"`，依 `retry_schedule()` 依序等待後重試。
- 每日 09:00 全體同時推送會形成尖峰。呼叫端應分批限速並加入時間抖動，避免觸發 LINE 速率限制與重試風暴。
- LINE 官方帳號有訊息額度或計費，需在上線前以「使用者數 × 每日上限 10」估算最大月量。
- 定期執行清除作業，對每筆紀錄呼叫 `should_purge`。

## 8. 驗收
- 每個函式須有單元測試，涵蓋 §6 的所有範例與邊界：`sent_today` 為 9／10／負數、恰好 90 天、naive datetime、跨時區的同一瞬間、非法 `notify_type`。
- `dedupe_key` 須有測試證明：稍後提醒前後的鍵不同、每日摘要每天的鍵不同、同一瞬間不同時區的鍵相同。
- 程式碼只使用 Python 3.12 標準函式庫，不引入 `zoneinfo` 與第三方套件。