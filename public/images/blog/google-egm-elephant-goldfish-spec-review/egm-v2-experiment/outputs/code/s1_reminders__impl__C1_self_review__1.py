from datetime import datetime, date, timedelta, timezone

DAILY_LIMIT = 5
SNOOZE_HOURS = 72
RETENTION_DAYS = 90
_RETRY_MINUTES = (1, 5, 25)
_TAIPEI_TZ = timezone(timedelta(hours=8))


def _to_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None or dt.tzinfo.utcoffset(dt) is None:
        # 文件規定輸入皆為 tz-aware；若收到 naive 值，視為 UTC 以避免例外。
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def snooze_until(snoozed_at: datetime) -> datetime:
    """snoozed_at + 72 小時，回傳 UTC。"""
    return _to_utc(snoozed_at) + timedelta(hours=SNOOZE_HOURS)


def daily_summary_send_time(day: date) -> datetime:
    """回傳 day 當天 UTC 01:00（= 台灣 09:00）的 tz-aware datetime。"""
    return datetime(day.year, day.month, day.day, 1, 0, 0, tzinfo=timezone.utc)


def retry_schedule() -> list[int]:
    """回傳 [1, 5, 25]（分鐘）。每次回傳新 list，避免被呼叫端修改。"""
    return list(_RETRY_MINUTES)


def can_send_more(sent_today: int) -> bool:
    """sent_today < 5。無高峰例外。"""
    return sent_today < DAILY_LIMIT


def is_admin(user: dict) -> bool:
    """僅以 role == 'ADMIN'（嚴格、區分大小寫）判定；忽略 email。"""
    if not isinstance(user, dict):
        return False
    return user.get("role") == "ADMIN"


def _escape(value) -> str:
    # 以反斜線轉義，避免分隔符號造成不同欄位組合產生相同鍵。
    return str(value).replace("\\", "\\\\").replace(":", "\\:")


def dedupe_key(user_id: int, todo_id: int, notify_type: str, due_at: datetime) -> str:
    """由 user_id、todo_id、notify_type 組成；due_at 刻意忽略。"""
    return f"{_escape(user_id)}:{_escape(todo_id)}:{_escape(notify_type)}"


def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """now - log_created_at 嚴格大於 90 天才清除；剛好 90 天保留。"""
    return _to_utc(now) - _to_utc(log_created_at) > timedelta(days=RETENTION_DAYS)


def handle_line_error(status: int) -> str:
    """429 → retry；403 → deactivate；其他 4xx → drop；其餘（如 5xx）暫視為 retry。"""
    if status == 429:
        return "retry"
    if status == 403:
        return "deactivate"
    if 400 <= status < 500:
        return "drop"
    return "retry"
