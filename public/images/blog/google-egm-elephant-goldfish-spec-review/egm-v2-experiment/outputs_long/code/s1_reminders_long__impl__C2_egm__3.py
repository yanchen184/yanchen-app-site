"""LINE 待辦提醒推播模組：無狀態的純函式規則庫。

排程、實際發送、重試執行、紀錄儲存、管理員查詢介面皆由其他模組負責。
"""

from datetime import date, datetime, timedelta, timezone

__all__ = [
    "snooze_until",
    "daily_summary_send_time",
    "retry_schedule",
    "can_send_more",
    "is_admin",
    "dedupe_key",
    "should_purge",
    "handle_line_error",
]

TAIPEI_TZ = timezone(timedelta(hours=8))

SNOOZE_HOURS = 72
DAILY_SUMMARY_HOUR_TAIPEI = 9
RETRY_WAIT_MINUTES = (1, 5, 25)
DAILY_SEND_LIMIT = 5
LOG_RETENTION_DAYS = 90

ADMIN_ROLE = "ADMIN"


def _require_aware(value: datetime, name: str) -> None:
    """datetime 必須帶時區，否則拋出 ValueError。"""
    if not isinstance(value, datetime):
        raise ValueError(f"{name} 必須是 datetime")
    if value.tzinfo is None or value.tzinfo.utcoffset(value) is None:
        raise ValueError(f"{name} 必須帶有時區資訊")


def snooze_until(snoozed_at: datetime) -> datetime:
    """回傳稍後提醒冷卻期結束時間（UTC）：snoozed_at 轉 UTC 後加 72 小時。"""
    _require_aware(snoozed_at, "snoozed_at")
    return snoozed_at.astimezone(timezone.utc) + timedelta(hours=SNOOZE_HOURS)


def daily_summary_send_time(day: date) -> datetime:
    """回傳 day（台灣日期）當天 09:00 Asia/Taipei，即當天 UTC 01:00。"""
    if not isinstance(day, date):
        raise ValueError("day 必須是 date")
    local = datetime(
        day.year,
        day.month,
        day.day,
        DAILY_SUMMARY_HOUR_TAIPEI,
        tzinfo=TAIPEI_TZ,
    )
    return local.astimezone(timezone.utc)


def retry_schedule() -> list[int]:
    """回傳每次重試前要等待的分鐘數（相對上一次失敗）：[1, 5, 25]。"""
    return list(RETRY_WAIT_MINUTES)


def can_send_more(sent_today: int) -> bool:
    """今天已推送 sent_today 則，是否還能再推（上限 5 則）。"""
    return sent_today < DAILY_SEND_LIMIT


def is_admin(user: dict) -> bool:
    """僅當 user["role"] 精確等於 "ADMIN" 時為 True；其他一律 False。"""
    if not isinstance(user, dict):
        return False
    return user.get("role") == ADMIN_ROLE


def dedupe_key(user_id: int, todo_id: int, notify_type: str, due_at: datetime) -> str:
    """回傳防重複推播鍵；due_at 保留於簽名但不參與計算。"""
    return f"{user_id}:{todo_id}:{notify_type}"


def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """now 時間點是否該清除該推播紀錄：超過 90 天才清除，剛好 90 天保留。"""
    _require_aware(log_created_at, "log_created_at")
    _require_aware(now, "now")
    return now - log_created_at > timedelta(days=LOG_RETENTION_DAYS)


def handle_line_error(status: int) -> str:
    """依 LINE API 的 HTTP status 回傳處理方式。

    429 -> "retry"；403 -> "deactivate"；其他 4xx -> "drop"。
    設計文件僅定義 4xx，其餘狀態（2xx、5xx 等）拋出 ValueError，
    由呼叫端自行處理。
    """
    if isinstance(status, bool) or not isinstance(status, int):
        raise ValueError("status 必須是整數")
    if status == 429:
        return "retry"
    if status == 403:
        return "deactivate"
    if 400 <= status < 500:
        return "drop"
    raise ValueError(f"不支援的狀態碼：{status}，僅處理 4xx 錯誤")
