from datetime import datetime, date, timedelta, timezone

_SNOOZE_HOURS = 72
_DAILY_LIMIT = 5
_RETENTION_DAYS = 90
_RETRY_MINUTES = (1, 5, 25)
_TAIPEI_OFFSET_HOURS = 8
_SUMMARY_LOCAL_HOUR = 9


def _to_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None or dt.tzinfo.utcoffset(dt) is None:
        raise ValueError("datetime must be timezone-aware")
    return dt.astimezone(timezone.utc)


def snooze_until(snoozed_at: datetime) -> datetime:
    """冷卻期結束時間（UTC）= snoozed_at + 72 小時。"""
    return _to_utc(snoozed_at) + timedelta(hours=_SNOOZE_HOURS)


def daily_summary_send_time(day: date) -> datetime:
    """day（Asia/Taipei 當地日期）09:00 Taipei = 同日 01:00 UTC。"""
    taipei = timezone(timedelta(hours=_TAIPEI_OFFSET_HOURS))
    local = datetime(day.year, day.month, day.day, _SUMMARY_LOCAL_HOUR, 0, 0, tzinfo=taipei)
    return local.astimezone(timezone.utc)


def retry_schedule() -> list[int]:
    """每次重試前等待的分鐘數。"""
    return list(_RETRY_MINUTES)


def can_send_more(sent_today: int) -> bool:
    """今日已推送數 < 5 才能再推。"""
    return sent_today < _DAILY_LIMIT


def is_admin(user: dict) -> bool:
    """只有 role 精確等於 "ADMIN" 才是管理員。"""
    if not isinstance(user, dict):
        return False
    role = user.get("role")
    return isinstance(role, str) and role == "ADMIN"


def dedupe_key(user_id: int, todo_id: int, notify_type: str, due_at: datetime) -> str:
    """去重鍵；due_at 不參與計算。"""
    if ":" in str(notify_type):
        raise ValueError("notify_type must not contain ':'")
    return f"{user_id}:{todo_id}:{notify_type}"


def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """超過 90 天才清除，剛好 90 天保留。"""
    return _to_utc(now) - _to_utc(log_created_at) > timedelta(days=_RETENTION_DAYS)


def handle_line_error(status: int) -> str:
    """LINE API 錯誤處理方式："retry"、"deactivate" 或 "drop"。

    文件僅定義 4xx；其他狀態碼（2xx、5xx 等）不在範圍內，
    保守地回傳 "drop"（不重試、不停用使用者，避免誤傷）。
    """
    if status == 429:
        return "retry"
    if status == 403:
        return "deactivate"
    return "drop"
