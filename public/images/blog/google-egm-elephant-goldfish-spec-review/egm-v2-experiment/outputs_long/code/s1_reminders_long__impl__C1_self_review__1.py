"""LINE 待辦提醒推播模組。

只使用標準函式庫。所有 datetime 皆為 tz-aware，內部以 UTC 計算。
"""

import logging
from datetime import date, datetime, timedelta, timezone

logger = logging.getLogger(__name__)

SNOOZE_HOURS = 72
DAILY_SUMMARY_UTC_HOUR = 1  # 台灣 09:00 (UTC+8) = UTC 01:00
RETRY_MINUTES = (1, 5, 25)
DAILY_LIMIT = 5
ADMIN_ROLE = "ADMIN"
LOG_RETENTION_DAYS = 90

ACTION_RETRY = "retry"
ACTION_DEACTIVATE = "deactivate"
ACTION_DROP = "drop"


def _to_utc(value: datetime) -> datetime:
    """將 tz-aware datetime 轉為 UTC；若傳入 naive 物件則視為 UTC。"""
    if value.tzinfo is None or value.tzinfo.utcoffset(value) is None:
        return value.replace(tzinfo=timezone.utc)
    return value.astimezone(timezone.utc)


def snooze_until(snoozed_at: datetime) -> datetime:
    """使用者在 snoozed_at 按下稍後提醒，回傳冷卻期結束時間（UTC）。冷卻期 72 小時。"""
    return _to_utc(snoozed_at) + timedelta(hours=SNOOZE_HOURS)


def daily_summary_send_time(day: date) -> datetime:
    """回傳 day 這天的每日摘要推送時間（UTC）。台灣 09:00 = UTC 01:00。"""
    return datetime(
        day.year, day.month, day.day, DAILY_SUMMARY_UTC_HOUR, 0, 0,
        tzinfo=timezone.utc,
    )


def retry_schedule() -> list[int]:
    """回傳每次重試前要等待的分鐘數，依序排列：[1, 5, 25]。"""
    return list(RETRY_MINUTES)


def can_send_more(sent_today: int) -> bool:
    """使用者今天已推送 sent_today 則，回傳是否還能再推（上限 5 則）。"""
    return sent_today < DAILY_LIMIT


def is_admin(user: dict) -> bool:
    """僅 role 精確等於 'ADMIN'（區分大小寫）為管理員；缺少 role 回傳 False。"""
    if not isinstance(user, dict):
        return False
    return user.get("role") == ADMIN_ROLE


def dedupe_key(user_id: int, todo_id: int, notify_type: str, due_at: datetime) -> str:
    """回傳防重複推播用的鍵；僅由 user_id、todo_id、notify_type 組成，忽略 due_at。"""
    return f"{user_id}:{todo_id}:{notify_type}"


def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """超過 90 天（嚴格大於）才清除。"""
    age = _to_utc(now) - _to_utc(log_created_at)
    return age > timedelta(days=LOG_RETENTION_DAYS)


def handle_line_error(status: int) -> str:
    """LINE API 回傳 HTTP status，回傳處理方式："retry"、"deactivate" 或 "drop"。

    - 429 -> retry（依 retry_schedule 重試）
    - 403 -> deactivate（使用者封鎖，停用且不重試）
    - 其他 4xx -> drop（丟棄並記 log）
    - 其他（如 5xx）-> retry（暫定視為暫時性錯誤，待與使用者確認）
    """
    if status == 429:
        return ACTION_RETRY
    if status == 403:
        return ACTION_DEACTIVATE
    if 400 <= status < 500:
        logger.warning("LINE API 錯誤 %s，已丟棄該則推播", status)
        return ACTION_DROP
    return ACTION_RETRY
