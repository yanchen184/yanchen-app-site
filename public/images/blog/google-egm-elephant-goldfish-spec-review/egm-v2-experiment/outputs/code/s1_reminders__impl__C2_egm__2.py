"""LINE 待辦提醒推播模組的規則函式（純函式，不含儲存、排程與呼叫流程）。"""

from datetime import date, datetime, time, timedelta, timezone

_SNOOZE_HOURS = 72
_TAIPEI_OFFSET = timezone(timedelta(hours=8))
_DAILY_LIMIT = 5
_RETENTION = timedelta(days=90)
_RETRY_MINUTES = (1, 5, 25)


def _to_utc(value: datetime) -> datetime:
    if value.tzinfo is None or value.utcoffset() is None:
        raise ValueError("datetime must be timezone-aware")
    return value.astimezone(timezone.utc)


def snooze_until(snoozed_at: datetime) -> datetime:
    """冷卻期結束時間（UTC）= snoozed_at + 72 小時。"""
    return _to_utc(snoozed_at) + timedelta(hours=_SNOOZE_HOURS)


def daily_summary_send_time(day: date) -> datetime:
    """day（Asia/Taipei 當地日期）當日 09:00 Taipei = 當日 01:00 UTC。"""
    local = datetime.combine(day, time(9, 0), tzinfo=_TAIPEI_OFFSET)
    return local.astimezone(timezone.utc)


def retry_schedule() -> list[int]:
    """每次重試前等待的分鐘數。"""
    return list(_RETRY_MINUTES)


def can_send_more(sent_today: int) -> bool:
    """今日已推送數小於 5 才能再推。"""
    return sent_today < _DAILY_LIMIT


def is_admin(user: dict) -> bool:
    """只有 role 精確等於 "ADMIN" 才是管理員。"""
    if not isinstance(user, dict):
        return False
    role = user.get("role")
    return isinstance(role, str) and role == "ADMIN"


def dedupe_key(user_id: int, todo_id: int, notify_type: str, due_at: datetime) -> str:
    """去重鍵；due_at 不參與計算。notify_type 不得含冒號。"""
    if ":" in str(notify_type):
        raise ValueError("notify_type must not contain ':'")
    return f"{user_id}:{todo_id}:{notify_type}"


def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """now - log_created_at 大於 90 天才清除，剛好 90 天保留。"""
    return _to_utc(now) - _to_utc(log_created_at) > _RETENTION


def handle_line_error(status: int) -> str:
    """LINE API 錯誤處理方式："retry"、"deactivate" 或 "drop"。

    429 -> "retry"；403 -> "deactivate"；其他 4xx -> "drop"。
    文件未定義的其他狀態碼（2xx、5xx 等）採保守處理：
    5xx 視為暫時性錯誤回傳 "retry"，其餘回傳 "drop"（不推送、不重試）。
    """
    if status == 429:
        return "retry"
    if status == 403:
        return "deactivate"
    if 400 <= status < 500:
        return "drop"
    if 500 <= status < 600:
        return "retry"
    return "drop"
