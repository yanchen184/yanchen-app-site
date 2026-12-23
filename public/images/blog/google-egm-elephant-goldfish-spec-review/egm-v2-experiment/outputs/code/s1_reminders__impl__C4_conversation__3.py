from datetime import datetime, date, timedelta, timezone

_UTC = timezone.utc

SNOOZE_HOURS = 72
DAILY_SUMMARY_HOUR_UTC = 1  # 09:00 Asia/Taipei (UTC+8, no DST) == 01:00 UTC
RETRY_MINUTES = (1, 5, 25)
DAILY_LIMIT = 5
ADMIN_ROLE = "ADMIN"
RETENTION_DAYS = 90


def _to_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None or dt.tzinfo.utcoffset(dt) is None:
        # Interface promises tz-aware; treat naive as UTC defensively.
        return dt.replace(tzinfo=_UTC)
    return dt.astimezone(_UTC)


def snooze_until(snoozed_at: datetime) -> datetime:
    """使用者在 snoozed_at 按下稍後提醒，回傳冷卻期結束時間（UTC）。"""
    return _to_utc(snoozed_at) + timedelta(hours=SNOOZE_HOURS)


def daily_summary_send_time(day: date) -> datetime:
    """回傳 day 這天的每日摘要推送時間（UTC）。

    day 視為台灣日期：台灣 day 09:00 == UTC 當天 01:00。
    """
    return datetime(day.year, day.month, day.day, DAILY_SUMMARY_HOUR_UTC, 0, 0, tzinfo=_UTC)


def retry_schedule() -> list[int]:
    """回傳每次重試前要等待的分鐘數，依序排列。"""
    return list(RETRY_MINUTES)


def can_send_more(sent_today: int) -> bool:
    """每人每日最多 5 則（以需求對話為準；10 則為高峰時的非功能描述，不採用）。"""
    return sent_today < DAILY_LIMIT


def is_admin(user: dict) -> bool:
    """僅 role == 'ADMIN' 才是管理員。"""
    if not isinstance(user, dict):
        return False
    return user.get("role") == ADMIN_ROLE


def dedupe_key(user_id: int, todo_id: int, notify_type: str, due_at: datetime) -> str:
    """鍵由 user_id、todo_id、notify_type 組成；刻意不含 due_at。"""
    return f"{user_id}:{todo_id}:{notify_type}"


def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """超過 90 天才清除；剛好 90 天保留。"""
    return _to_utc(now) - _to_utc(log_created_at) > timedelta(days=RETENTION_DAYS)


def handle_line_error(status: int) -> str:
    """429 -> retry；403 -> deactivate；其他 4xx -> drop。

    其他狀態（例如 5xx 暫時性錯誤）判斷為可重試，其餘非錯誤碼則丟棄。
    """
    if status == 429:
        return "retry"
    if status == 403:
        return "deactivate"
    if 400 <= status < 500:
        return "drop"
    if status >= 500:
        return "retry"
    return "drop"
