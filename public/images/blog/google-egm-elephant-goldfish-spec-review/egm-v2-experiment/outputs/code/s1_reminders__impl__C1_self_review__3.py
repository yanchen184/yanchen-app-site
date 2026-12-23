from datetime import datetime, date, timedelta, timezone

DAILY_LIMIT = 5
SNOOZE_HOURS = 72
PURGE_DAYS = 90
_RETRY_MINUTES = (1, 5, 25)
_TAIPEI = timezone(timedelta(hours=8))


def _to_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None or dt.tzinfo.utcoffset(dt) is None:
        # Treat naive datetimes as UTC (server timezone).
        return dt.replace(tzinfo=timezone.utc)
    return dt.astimezone(timezone.utc)


def snooze_until(snoozed_at: datetime) -> datetime:
    """snoozed_at + 72 小時，回傳 UTC。"""
    return _to_utc(snoozed_at) + timedelta(hours=SNOOZE_HOURS)


def daily_summary_send_time(day: date) -> datetime:
    """回傳 day 當天 UTC 01:00（= 台灣 09:00）的 tz-aware datetime。"""
    if isinstance(day, datetime):
        day = day.date()
    return datetime(day.year, day.month, day.day, 1, 0, 0, tzinfo=timezone.utc)


def retry_schedule() -> list[int]:
    """回傳 [1, 5, 25]（分鐘）。每次呼叫回傳新 list，避免被外部修改。"""
    return list(_RETRY_MINUTES)


def can_send_more(sent_today: int) -> bool:
    """sent_today < 5。"""
    return sent_today < DAILY_LIMIT


def taipei_day(moment: datetime) -> date:
    """輔助：回傳該時刻所屬的台灣日期，可作為「每日」上限的日界線（UTC+8）。"""
    return _to_utc(moment).astimezone(_TAIPEI).date()


def is_admin(user: dict) -> bool:
    """嚴格比對 role == 'ADMIN'（區分大小寫）；忽略 email 等其他欄位。"""
    if not isinstance(user, dict):
        return False
    return user.get("role") == "ADMIN"


def _escape(part: str) -> str:
    # 先轉義跳脫字元本身，再轉義分隔符號，確保鍵不會產生歧義。
    return part.replace("\\", "\\\\").replace(":", "\\:")


def dedupe_key(user_id: int, todo_id: int, notify_type: str, due_at: datetime) -> str:
    """由 user_id、todo_id、notify_type 組成；due_at 刻意忽略。"""
    return f"{_escape(str(user_id))}:{_escape(str(todo_id))}:{_escape(str(notify_type))}"


def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """now - log_created_at > 90 天（嚴格大於）。"""
    return _to_utc(now) - _to_utc(log_created_at) > timedelta(days=PURGE_DAYS)


def handle_line_error(status: int) -> str:
    """429 → retry；403 → deactivate；其他 4xx → drop；其餘（如 5xx）暫視為 retry。"""
    if status == 429:
        return "retry"
    if status == 403:
        return "deactivate"
    if 400 <= status < 500:
        return "drop"
    return "retry"
