from datetime import datetime, date, timedelta, timezone

_UTC = timezone.utc

SNOOZE_HOURS = 72
SUMMARY_HOUR_UTC = 1  # 09:00 Asia/Taipei (UTC+8) == 01:00 UTC
RETRY_MINUTES = (1, 5, 25)
DAILY_LIMIT = 5
RETENTION_DAYS = 90


def _to_utc(value: datetime) -> datetime:
    if value.tzinfo is None:
        # 文件規定為 tz-aware；若收到 naive 值，視為 UTC。
        return value.replace(tzinfo=_UTC)
    return value.astimezone(_UTC)


def snooze_until(snoozed_at: datetime) -> datetime:
    """使用者在 snoozed_at 按下稍後提醒，回傳冷卻期結束時間（UTC）。"""
    return _to_utc(snoozed_at) + timedelta(hours=SNOOZE_HOURS)


def daily_summary_send_time(day: date) -> datetime:
    """回傳 day 這天（台灣日期）的每日摘要推送時間（UTC）。"""
    # 台灣時間 9:00 = 前一個 UTC 日的... 不，台灣 09:00 即同日 UTC 01:00。
    return datetime(day.year, day.month, day.day, SUMMARY_HOUR_UTC, 0, 0, tzinfo=_UTC)


def retry_schedule() -> list[int]:
    """回傳每次重試前要等待的分鐘數，依序排列。"""
    return list(RETRY_MINUTES)


def can_send_more(sent_today: int) -> bool:
    """使用者今天已推送 sent_today 則，回傳是否還能再推。"""
    return sent_today < DAILY_LIMIT


def is_admin(user: dict) -> bool:
    """users 表 role 欄位等於 'ADMIN' 才是管理員。"""
    if not isinstance(user, dict):
        return False
    return user.get("role") == "ADMIN"


def dedupe_key(user_id: int, todo_id: int, notify_type: str, due_at: datetime) -> str:
    """防重複鍵：user_id、todo_id、notify_type；刻意不含 due_at。"""
    return f"{user_id}:{todo_id}:{notify_type}"


def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """超過 90 天才清除；剛好 90 天的保留。"""
    return _to_utc(now) - _to_utc(log_created_at) > timedelta(days=RETENTION_DAYS)


def handle_line_error(status: int) -> str:
    """429 重試；403 停用使用者；其他一律丟棄並記 log。"""
    if status == 429:
        return "retry"
    if status == 403:
        return "deactivate"
    return "drop"
