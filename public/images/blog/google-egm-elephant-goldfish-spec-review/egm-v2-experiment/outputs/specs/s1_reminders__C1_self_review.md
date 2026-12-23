# 設計文件

# 設計文件：LINE 待辦提醒推播模組 reminders.py

## 背景
待辦 App 新增 LINE 推播：待辦到期前推一則提醒，另有每日摘要。使用者可按「稍後提醒」延後。伺服器時區為 UTC，所有業務時間規則以明確換算後的 UTC 實作。

## 功能需求
1. **稍後提醒冷卻期**：使用者按「稍後提醒」後，72 小時內不再推送同一則提醒。`snooze_until(snoozed_at)` = `snoozed_at + 72 小時`，回傳 UTC。
2. **每日摘要**：每天早上 9 點（台灣時間，Asia/Taipei，UTC+8，無日光節約時間）推送。換算為 UTC 01:00。`daily_summary_send_time(day)` 回傳 `day` 當天 UTC 01:00 的 tz-aware datetime。（此處 `day` 視為 UTC 日期，台灣當日 09:00 即同一 UTC 日期的 01:00。）
3. **推送失敗重試**：最多重試 3 次，每次重試前分別等待 1、5、25 分鐘。`retry_schedule()` 回傳 `[1, 5, 25]`。
4. **每日上限**：每人每日最多 5 則；已推送 5 則（含）以上則不再推送，隔天再推。`can_send_more(sent_today)` 在 `sent_today < 5` 時為 True。
5. **管理員**：管理員可查看所有使用者的推播紀錄。判定條件僅為 users 表 `role == 'ADMIN'`（嚴格比對，區分大小寫）；email 網域等其他條件一律不採用。
6. **防重複推播**：去重鍵由 `user_id`、`todo_id`、`notify_type` 三個欄位組成。同一待辦同一種通知只推一次，即使使用者之後修改到期日也不再推送，因此**到期日 `due_at` 不得納入鍵**（函式簽名保留 `due_at` 參數，但實作中忽略）。
7. **推播紀錄保留**：保留 90 天。紀錄年齡超過 90 天者，每日凌晨清除；剛好 90 天者保留。`should_purge(log_created_at, now)` 僅在 `now - log_created_at > 90 天` 時為 True（嚴格大於）。
8. **LINE API 錯誤處理**（`handle_line_error(status)`）：
   - 429（被限流）→ `"retry"`，依上述重試排程重試。
   - 403（使用者封鎖官方帳號）→ `"deactivate"`，將該使用者標記停用，不重試。
   - 其他 4xx → `"drop"`，直接丟棄並記 log。
   - 未指定的狀態碼（如 5xx）：需求未定義，實作暫依「暫時性錯誤」視為 `"retry"`，並列為待確認事項。

## 非功能需求
- 原稿「高峰時每人每日最多 10 則，超過排入隔日」與功能需求 4 的每日上限 5 則衝突。依使用者確認，**每人每日上限一律為 5 則，無高峰例外**，超過即不推送、隔天再說（非排入隔日佇列）。此條目已移除。

## 介面（Python 3.12，只用標準函式庫）
所有 datetime 參數與回傳值都是帶時區（tz-aware）的物件。

```python
from datetime import datetime, date

def snooze_until(snoozed_at: datetime) -> datetime:
    """snoozed_at + 72 小時，回傳 UTC。"""

def daily_summary_send_time(day: date) -> datetime:
    """回傳 day 當天 UTC 01:00（= 台灣 09:00）的 tz-aware datetime。"""

def retry_schedule() -> list[int]:
    """回傳 [1, 5, 25]（分鐘）。"""

def can_send_more(sent_today: int) -> bool:
    """sent_today < 5。"""

def is_admin(user: dict) -> bool:
    """user.get("role") == "ADMIN"；忽略 email。"""

def dedupe_key(user_id: int, todo_id: int, notify_type: str, due_at: datetime) -> str:
    """由 user_id、todo_id、notify_type 組成，例如 f"{user_id}:{todo_id}:{notify_type}"；不含 due_at。"""

def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """now - log_created_at > timedelta(days=90)。"""

def handle_line_error(status: int) -> str:
    """429 → "retry"；403 → "deactivate"；其他 4xx → "drop"；其餘暫視為 "retry"。"""
```

## 實作注意事項
- 時間計算一律使用 tz-aware datetime，輸入先轉為 UTC 再運算；72 小時以 `timedelta(hours=72)` 計算，不以「3 天」的日曆概念處理。
- 每日摘要使用固定 UTC+8 偏移，不受伺服器時區影響。
- 去重鍵若欄位含分隔符號，需避免歧義（`notify_type` 不得含 `:`，或對欄位做轉義）。
- 清除作業於每日凌晨執行；邊界以「嚴格大於 90 天」判定。

## 待確認事項
- 5xx 及非 4xx 錯誤的處理方式（目前暫定 `"retry"`）。
- 「每日」上限的日界線以台灣時間或 UTC 為準（需求未明確，建議與每日摘要一致，採台灣時間）。