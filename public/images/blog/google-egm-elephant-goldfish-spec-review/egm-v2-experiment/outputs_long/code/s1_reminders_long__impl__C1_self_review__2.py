"""LINE 待辦提醒推播模組。

所有 datetime 皆為 tz-aware，內部以 UTC 計算。只使用標準函式庫。
"""

import logging
from datetime import date, datetime, timedelta, timezone

logger = logging.getLogger(__name__)

SNOOZE_HOURS = 72
DAILY_SUMMARY_UTC_HOUR = 1  # 台灣 09:00 (UTC+8) = UTC 01:00
RETRY_MINUTES = (1, 5, 25)
DAILY_LIMIT = 5
ADMIN_ROLE = "ADMIN"
RETENTION_DAYS = 90


def _ensure_aware(value: datetime, name: str) -> datetime:
    if not isinstance(value, datetime) or value.tzinfo is None or value.utcoffset() is None:
        raise ValueError(f"{name} 必須是帶時區的 datetime")
    return value


def snooze_until(snoozed_at: datetime) -> datetime:
    """回傳稍後提醒冷卻期結束時間（UTC），冷卻期 72 小時。"""
    _ensure_aware(snoozed_at, "snoozed_at")
    return (snoozed_at + timedelta(hours=SNOOZE_HOURS)).astimezone(timezone.utc)


def daily_summary_send_time(day: date) -> datetime:
    """回傳 day 當天每日摘要推送時間（UTC 01:00）。"""
    if isinstance(day, datetime):
        day = day.date()
    return datetime(
        day.year, day.month, day.day, DAILY_SUMMARY_UTC_HOUR, 0, 0,
        tzinfo=timezone.utc,
    )


def retry_schedule() -> list[int]:
    """回傳每次重試前等待的分鐘數。"""
    return list(RETRY_MINUTES)


def can_send_more(sent_today: int) -> bool:
    """今天已推送數低於上限（5）才可再推。"""
    return sent_today < DAILY_LIMIT


def is_admin(user: dict) -> bool:
    """僅 role == 'ADMIN'（精確比對）為管理員；缺欄位回傳 False。"""
    if not isinstance(user, dict):
        return False
    role = user.get("role")
    return isinstance(role, str) and role == ADMIN_ROLE


def dedupe_key(user_id: int, todo_id: int, notify_type: str, due_at: datetime) -> str:
    """防重複推播鍵；忽略 due_at，修改到期日不會重推。"""
    return f"{user_id}:{todo_id}:{notify_type}"


def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """超過 90 天（嚴格大於）才清除。"""
    _ensure_aware(log_created_at, "log_created_at")
    _ensure_aware(now, "now")
    return (now - log_created_at) > timedelta(days=RETENTION_DAYS)


def handle_line_error(status: int) -> str:
    """依 LINE API 錯誤狀態碼回傳處理方式。

    429 -> retry；403 -> deactivate；其他 4xx -> drop；
    其他（如 5xx）暫定視為暫時性錯誤 -> retry。
    """
    if status == 429:
        return "retry"
    if status == 403:
        return "deactivate"
    if 400 <= status < 500:
        logger.warning("LINE API 回傳 %s，丟棄該則推播", status)
        return "drop"
    return "retry"
