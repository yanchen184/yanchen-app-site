from datetime import datetime, date, timedelta, timezone

_UTC = timezone.utc
_TAIPEI = timezone(timedelta(hours=8))

DAILY_LIMIT = 5
RETENTION = timedelta(days=90)
SNOOZE_DURATION = timedelta(hours=72)
_RETRY_MINUTES = (1, 5, 25)


def _to_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None or dt.tzinfo.utcoffset(dt) is None:
        raise ValueError("datetime must be timezone-aware")
    return dt.astimezone(_UTC)


def snooze_until(snoozed_at: datetime) -> datetime:
    """snoozed_at + 72 小時，回傳 UTC。"""
    return _to_utc(snoozed_at) + SNOOZE_DURATION


def daily_summary_send_time(day: date) -> datetime:
    """回傳 day 當天 UTC 01:00（= 台灣 09:00）的 tz-aware datetime。"""
    if isinstance(day, datetime):
        day = day.date()
    return datetime(day.year, day.month, day.day, 1, 0, 0, tzinfo=_UTC)


def retry_schedule() -> list[int]:
    """回傳 [1, 5, 25]（分鐘）。每次呼叫回傳新 list，避免被外部修改。"""
    return list(_RETRY_MINUTES)


def can_send_more(sent_today: int) -> bool:
    """每人每日上限 5 則，無高峰例外。"""
    return sent_today < DAILY_LIMIT


def taipei_day_of(moment: datetime) -> date:
    """輔助：回傳某時間點所屬的台灣日期（每日上限的日界線，與每日摘要一致）。"""
    return _to_utc(moment).astimezone(_TAIPEI).date()


def is_admin(user: dict) -> bool:
    """僅以 role == 'ADMIN'（嚴格、區分大小寫）判定；忽略 email。"""
    if not isinstance(user, dict):
        return False
    return user.get("role") == "ADMIN"


def _escape(part: str) -> str:
    return str(part).replace("\\", "\\\\").replace(":", "\\:")


def dedupe_key(user_id: int, todo_id: int, notify_type: str, due_at: datetime) -> str:
    """由 user_id、todo_id、notify_type 組成；due_at 刻意忽略。
    欄位中的 ':' 與 '\\' 會被轉義以避免歧義。"""
    return f"{_escape(user_id)}:{_escape(todo_id)}:{_escape(notify_type)}"


def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """嚴格大於 90 天才清除；剛好 90 天保留。"""
    return _to_utc(now) - _to_utc(log_created_at) > RETENTION


def handle_line_error(status: int) -> str:
    """429 → retry；403 → deactivate；其他 4xx → drop；其餘（如 5xx）暫視為 retry。"""
    if status == 429:
        return "retry"
    if status == 403:
        return "deactivate"
    if 400 <= status < 500:
        return "drop"
    return "retry"
