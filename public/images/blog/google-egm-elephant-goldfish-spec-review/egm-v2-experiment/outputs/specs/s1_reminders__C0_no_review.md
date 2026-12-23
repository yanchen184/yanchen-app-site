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
