# 設計文件

# 設計文件：LINE 待辦提醒推播模組 reminders.py

## 背景
待辦 App 新增 LINE 推播：待辦到期前推一則提醒，另有每日摘要。使用者可按「稍後提醒」延後。伺服器時區為 UTC。

本文件只規範 `reminders.py` 中的規則函式（純函式，不含儲存、排程與呼叫流程）。呼叫端負責取得 `sent_today`、儲存去重鍵與推播紀錄，並依本文件的規則函式決定行為。

## 範圍外與待確認事項
以下項目需求對話中尚未決定，本模組不處理，需另行確認：
- 「到期前」要提前多久推送提醒。
- 冷卻期（72 小時）結束後是否再推送。注意：去重規則規定同一待辦同一種通知只推一次，因此冷卻期結束後不會因去重鍵而重推。
- 429 與 403 以外的非 4xx 狀態碼（2xx、5xx 與網路層錯誤）的處理方式。
- 重試 3 次全部失敗後的行為。
- 管理員查看推播紀錄的查詢介面與紀錄欄位，本模組只提供 `is_admin` 判斷。

## 功能需求
1. **稍後提醒**：使用者按「稍後提醒」後進入冷卻期，冷卻期為 **72 小時**，期間內不再推送同一則提醒。`snooze_until(snoozed_at)` 回傳 `snoozed_at + 72 小時`（UTC）。
2. **每日摘要**：每天早上 9 點（時區 **Asia/Taipei**）推送。台灣無日光節約時間，等同固定 UTC+8，因此換算為 **UTC 01:00**。`daily_summary_send_time(day)` 的 `day` 為台灣當地日期，回傳該日 UTC 01:00（同一個日曆日期）。實作使用固定偏移，不依賴 `zoneinfo`/`tzdata`。
3. **重試**：推送失敗最多重試 **3 次**，每次重試前分別等待 **1 分鐘、5 分鐘、25 分鐘**。`retry_schedule()` 回傳 `[1, 5, 25]`。
4. **每日上限**：每人每日最多推送 **5 則**，超過就不推，隔天再說（不排入隔日佇列）。`can_send_more(sent_today)` 在 `sent_today < 5` 時回傳 True，`sent_today >= 5` 時回傳 False。
5. **管理員**：管理員可查看所有使用者的推播紀錄。判定條件只有一個：`user["role"] == "ADMIN"`（精確比對，區分大小寫）。email 網域等其他條件一律不算。`role` 缺漏或不等於 `"ADMIN"` 時回傳 False。
6. **防重複推播**：去重鍵由 `user_id`、`todo_id`、`notify_type` 三個欄位組成。同一待辦同一種通知只推一次，即使使用者之後修改到期日也不再推送，因此 **`due_at` 不得納入鍵**。`dedupe_key` 的簽名保留 `due_at` 參數，但該參數不參與鍵的計算。鍵的格式為 `f"{user_id}:{todo_id}:{notify_type}"`，`notify_type` 不得含冒號。
7. **紀錄保留**：推播紀錄保留 **90 天**。超過 90 天的紀錄於每日凌晨清除，剛好 90 天的保留。`should_purge(log_created_at, now)` 在 `now - log_created_at > 90 天` 時回傳 True，剛好等於 90 天時回傳 False。
8. **LINE API 錯誤處理**：`handle_line_error(status)` 的對照如下。

| HTTP status | 回傳值 | 說明 |
|---|---|---|
| 429 | `"retry"` | 被限流，依 `retry_schedule()` 重試 |
| 403 | `"deactivate"` | 使用者封鎖了官方帳號，標記該使用者停用，不重試 |
| 其他 4xx | `"drop"` | 直接丟棄並記 log |

其他狀態碼見「範圍外與待確認事項」。

## 非功能需求
- 每人每日上限只有一個數字：5 則。先前草稿中的「高峰時 10 則、超過排入隔日」已移除，與需求 4 矛盾且未被需求採納。

## 介面（Python 3.12，只用標準函式庫）
所有 datetime 參數與回傳值都是帶時區（tz-aware）的物件。回傳值一律為 UTC（以 `astimezone(timezone.utc)` 轉換，不使用 `replace(tzinfo=...)`）。時間比較依 instant 進行，輸入可為任何 tz-aware 時區。

```python
from datetime import datetime, date

def snooze_until(snoozed_at: datetime) -> datetime:
    """使用者在 snoozed_at 按下稍後提醒，回傳冷卻期結束時間（UTC）。
    = snoozed_at + 72 小時。"""

def daily_summary_send_time(day: date) -> datetime:
    """回傳 day（Asia/Taipei 當地日期）這天的每日摘要推送時間（UTC）。
    = 當日 09:00 Asia/Taipei = 當日 01:00 UTC。"""

def retry_schedule() -> list[int]:
    """回傳每次重試前要等待的分鐘數，依序排列。固定回傳 [1, 5, 25]。"""

def can_send_more(sent_today: int) -> bool:
    """使用者今天已推送 sent_today 則，回傳是否還能再推。sent_today < 5 為 True。"""

def is_admin(user: dict) -> bool:
    """user 例：{"id": 1, "role": "USER", "email": "a@corp.com"}。
    只有 user.get("role") == "ADMIN" 才回傳 True，email 不參與判斷。"""

def dedupe_key(user_id: int, todo_id: int, notify_type: str, due_at: datetime) -> str:
    """回傳防重複推播用的鍵；鍵相同代表同一則推播，只能推一次。
    鍵 = f"{user_id}:{todo_id}:{notify_type}"，due_at 不參與計算。"""

def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """推播紀錄在 log_created_at 建立，回傳在 now 這個時間點是否該清除。
    now - log_created_at 大於 90 天才清除，剛好 90 天保留。"""

def handle_line_error(status: int) -> str:
    """LINE API 回傳 HTTP status，回傳處理方式："retry"、"deactivate" 或 "drop"。
    429 -> "retry"；403 -> "deactivate"；其他 4xx -> "drop"。"""
```

## 驗收範例
| 函式 | 輸入 | 預期輸出 |
|---|---|---|
| `snooze_until` | `2026-01-01 10:00 UTC` | `2026-01-04 10:00 UTC` |
| `daily_summary_send_time` | `date(2026, 1, 1)` | `2026-01-01 01:00 UTC` |
| `retry_schedule` | — | `[1, 5, 25]` |
| `can_send_more` | `4` / `5` | `True` / `False` |
| `is_admin` | `{"role": "ADMIN", "email": "a@x.com"}` / `{"role": "USER", "email": "a@admin.com"}` | `True` / `False` |
| `dedupe_key` | `(1, 2, "reminder", 任意 due_at)` | `"1:2:reminder"`（不隨 `due_at` 改變） |
| `should_purge` | 建立後恰好 90 天 / 90 天又 1 秒 | `False` / `True` |
| `handle_line_error` | `429` / `403` / `400` / `404` | `"retry"` / `"deactivate"` / `"drop"` / `"drop"` |

## 審查意見處理說明
- **已採納**：冷卻期、時區、重試次數與間隔、每日上限矛盾、管理員判定值、去重鍵組成（不含到期日）、保留期限與邊界、錯誤碼對照表，一律以需求對話的值補入。
- **未採納（不屬本模組範圍）**：資料模型、排程器、管理員查詢介面、個資遮罩、LINE 月額度等系統層面項目，本文件明確界定為呼叫端或後續設計。
- **保留為待確認**：提醒提前量、冷卻結束後是否重推、非 4xx 狀態碼處理、重試耗盡後行為，需求對話尚未決定，不自行發明。