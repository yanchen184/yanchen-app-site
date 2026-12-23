"""LINE 待辦提醒推播模組。

只使用標準函式庫。所有 datetime 皆為 tz-aware。
"""

from datetime import date, datetime, time, timedelta, timezone

UTC = timezone.utc
# 台灣（Asia/Taipei）固定 UTC+8、無日光節約時間，避免依賴 tzdata。
TAIPEI = timezone(timedelta(hours=8))

SNOOZE_HOURS = 72
DAILY_SUMMARY_LOCAL_TIME = time(9, 0)
RETRY_MINUTES = (1, 5, 25)
DAILY_LIMIT = 5
ADMIN_ROLE = "ADMIN"
RETENTION_DAYS = 90


def _to_utc(value: datetime) -> datetime:
    if value.tzinfo is None or value.tzinfo.utcoffset(value) is None:
        # 介面規定為 tz-aware；若誤傳 naive 值，視為 UTC 以免拋例外。
        return value.replace(tzinfo=UTC)
    return value.astimezone(UTC)


def snooze_until(snoozed_at: datetime) -> datetime:
    """稍後提醒的冷卻期結束時間（UTC），冷卻 72 小時。"""
    return _to_utc(snoozed_at) + timedelta(hours=SNOOZE_HOURS)


def daily_summary_send_time(day: date) -> datetime:
    """day 這天台灣時間 09:00 的每日摘要推送時間（UTC，即當天 01:00）。"""
    local = datetime.combine(day, DAILY_SUMMARY_LOCAL_TIME, tzinfo=TAIPEI)
    return local.astimezone(UTC)


def retry_schedule() -> list[int]:
    """每次重試前等待的分鐘數：1、5、25。"""
    return list(RETRY_MINUTES)


def can_send_more(sent_today: int) -> bool:
    """每人每日最多 5 則；已達上限則不再推送。"""
    return sent_today < DAILY_LIMIT


def is_admin(user: dict) -> bool:
    """僅以 role 欄位是否等於 'ADMIN' 判定。"""
    if not isinstance(user, dict):
        return False
    return user.get("role") == ADMIN_ROLE


def dedupe_key(user_id: int, todo_id: int, notify_type: str, due_at: datetime) -> str:
    """防重複推播鍵：user_id、todo_id、notify_type。

    due_at 刻意不納入，改到期日後同種通知也不會重推。
    """
    return f"{user_id}:{todo_id}:{notify_type}"


def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """超過 90 天才清除；剛好 90 天的保留。"""
    age = _to_utc(now) - _to_utc(log_created_at)
    return age > timedelta(days=RETENTION_DAYS)


def handle_line_error(status: int) -> str:
    """依 LINE API 的 HTTP status 回傳處理方式。

    429 -> retry（限流，依重試排程）
    403 -> deactivate（使用者封鎖官方帳號，停用且不重試）
    5xx -> retry（伺服器端暫時性失敗）
    其他 -> drop（丟棄並記 log）
    """
    if status == 429:
        return "retry"
    if status == 403:
        return "deactivate"
    if 500 <= status <= 599:
        return "retry"
    return "drop"
