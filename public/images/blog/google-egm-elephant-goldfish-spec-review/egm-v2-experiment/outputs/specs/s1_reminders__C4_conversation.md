# 需求對話

# 需求對話紀錄：LINE 待辦提醒推播（reminders.py）

使用者：我們的待辦 App 要加 LINE 推播。待辦到期前推一則提醒，使用者可以按「稍後提醒」。
大象：按了稍後提醒之後，多久內不要再推？
使用者：72 小時。三天內都不要再吵他。
大象：每日摘要幾點推？伺服器跑 UTC。
使用者：早上 9 點，台灣時間（Asia/Taipei）。所以換算是 UTC 01:00。
大象：推送失敗要重試嗎？
使用者：重試 3 次，每次重試前分別等 1 分鐘、5 分鐘、25 分鐘。
大象：每人每天最多推幾則？
使用者：5 則。超過就不推了，隔天再說。
大象：「管理員可以看所有人的推播紀錄」，管理員怎麼判定？
使用者：users 表的 role 欄位等於 'ADMIN' 就是。只有這個條件，email 網域那些不算。
大象：防重複推播的鍵用什麼？
使用者：user_id、todo_id、notify_type 三個欄位組起來。同一個待辦同一種通知只推一次，就算使用者後來改了到期日也不再推，所以不要把到期日放進鍵。
大象：推播紀錄保留多久？
使用者：90 天。超過 90 天的每天凌晨清掉，剛好 90 天的還留著。
大象：LINE API 回錯誤怎麼辦？
使用者：429 是被限流，照上面的重試排程重試。403 代表使用者封鎖了官方帳號，把他標記停用、不要重試。其他 4xx 直接丟棄並記 log。


---

# 設計文件

# 設計文件：LINE 待辦提醒推播模組 reminders.py

## 背景
待辦 App 新增 LINE 推播：待辦到期前推一則提醒，另有每日摘要。使用者可按「稍後提醒」延後。伺服器時區為 UTC。

## 功能需求
1. 使用者按「稍後提醒」後進入冷卻期，冷卻期內不再推送同一則提醒。
2. 每天早上 9 點推送每日摘要。
3. 推送失敗會自動重試。
4. 為避免打擾，每人每日推送數量有上限（每人每日最多 5 則）。
5. 管理員可以查看所有使用者的推播紀錄。
6. 系統需避免重複推播。
7. LINE API 回傳錯誤時要適當處理。

## 非功能需求
- 推播量高峰時每人每日最多 10 則，超過時排入隔日。

## 介面（Python 3.12，只用標準函式庫）
所有 datetime 參數與回傳值都是帶時區（tz-aware）的物件。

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
