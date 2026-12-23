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
    """使用者在 snoozed_at 按下稍後提醒，回傳冷卻期結束時間（UTC）。"""
    return _to_utc(snoozed_at) + timedelta(hours=_SNOOZE_HOURS)


def daily_summary_send_time(day: date) -> datetime:
    """day（Asia/Taipei 當地日期）當天 09:00 台北時間 = 01:00 UTC。"""
    taipei = timezone(timedelta(hours=_TAIPEI_OFFSET_HOURS))
    local = datetime(day.year, day.month, day.day, _SUMMARY_LOCAL_HOUR, 0, 0, tzinfo=taipei)
    return local.astimezone(timezone.utc)


def retry_schedule() -> list[int]:
    """每次重試前等待的分鐘數。"""
    return list(_RETRY_MINUTES)


def can_send_more(sent_today: int) -> bool:
    """今天已推送 sent_today 則，是否還能再推（上限 5 則）。"""
    return sent_today < _DAILY_LIMIT


def is_admin(user: dict) -> bool:
    """只有 role 精確等於 "ADMIN" 才是管理員。"""
    if not isinstance(user, dict):
        return False
    return user.get("role") == "ADMIN"


def dedupe_key(user_id: int, todo_id: int, notify_type: str, due_at: datetime) -> str:
    """防重複推播鍵；due_at 不參與計算。"""
    if ":" in str(notify_type):
        raise ValueError("notify_type must not contain ':'")
    return f"{user_id}:{todo_id}:{notify_type}"


def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """now - log_created_at 大於 90 天才清除，剛好 90 天保留。"""
    return _to_utc(now) - _to_utc(log_created_at) > timedelta(days=_RETENTION_DAYS)


def handle_line_error(status: int) -> str:
    """LINE API 錯誤處理：429 重試、403 停用、其他 4xx 丟棄。

    文件未規範的狀態碼（非 4xx）保守地視為 "drop"，不重試也不停用使用者。
    """
    if status == 429:
        return "retry"
    if status == 403:
        return "deactivate"
    return "drop"
