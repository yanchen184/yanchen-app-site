"""LINE 待辦提醒推播模組：無狀態的純函式規則庫。

排程、實際發送、重試執行、紀錄儲存等由其他模組負責。
"""

from datetime import date, datetime, timedelta, timezone

_UTC = timezone.utc
_TAIPEI = timezone(timedelta(hours=8))

_SNOOZE_HOURS = 72
_DAILY_SUMMARY_HOUR_TAIPEI = 9
_RETRY_MINUTES = (1, 5, 25)
_DAILY_LIMIT = 5
_ADMIN_ROLE = "ADMIN"
_RETENTION_DAYS = 90


def _require_aware(value: datetime, name: str) -> datetime:
    """確認 datetime 為 tz-aware，否則拋出 ValueError。"""
    if not isinstance(value, datetime):
        raise ValueError(f"{name} 必須是 datetime")
    if value.tzinfo is None or value.tzinfo.utcoffset(value) is None:
        raise ValueError(f"{name} 必須帶有時區資訊")
    return value


def snooze_until(snoozed_at: datetime) -> datetime:
    """回傳冷卻期結束時間（UTC）：snoozed_at 轉 UTC 後加 72 小時。"""
    _require_aware(snoozed_at, "snoozed_at")
    return snoozed_at.astimezone(_UTC) + timedelta(hours=_SNOOZE_HOURS)


def daily_summary_send_time(day: date) -> datetime:
    """回傳台灣日期 day 當天 09:00（Asia/Taipei）對應的 UTC 時間。"""
    if isinstance(day, datetime):
        day = day.date()
    local = datetime(
        day.year,
        day.month,
        day.day,
        _DAILY_SUMMARY_HOUR_TAIPEI,
        tzinfo=_TAIPEI,
    )
    return local.astimezone(_UTC)


def retry_schedule() -> list[int]:
    """回傳每次重試前等待的分鐘數：[1, 5, 25]。"""
    return list(_RETRY_MINUTES)


def can_send_more(sent_today: int) -> bool:
    """今天已推送 sent_today 則，未達每日上限 5 則才能再推。"""
    return sent_today < _DAILY_LIMIT


def is_admin(user: dict) -> bool:
    """僅當 user["role"] 精確等於 "ADMIN" 時為 True。"""
    if not isinstance(user, dict):
        return False
    role = user.get("role")
    return isinstance(role, str) and role == _ADMIN_ROLE


def dedupe_key(
    user_id: int, todo_id: int, notify_type: str, due_at: datetime
) -> str:
    """回傳防重複推播鍵；due_at 保留但不參與計算。"""
    return f"{user_id}:{todo_id}:{notify_type}"


def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """now - log_created_at 超過 90 天才清除，剛好 90 天保留。"""
    _require_aware(log_created_at, "log_created_at")
    _require_aware(now, "now")
    return now - log_created_at > timedelta(days=_RETENTION_DAYS)


def handle_line_error(status: int) -> str:
    """依 LINE API 的 HTTP status 回傳處理方式。

    429 -> "retry"；403 -> "deactivate"；其他 4xx -> "drop"。
    文件未定義的狀態（非 4xx）拋出 ValueError，由呼叫端另行處理。
    """
    if status == 429:
        return "retry"
    if status == 403:
        return "deactivate"
    if isinstance(status, int) and 400 <= status < 500:
        return "drop"
    raise ValueError(f"未定義的 HTTP 狀態碼：{status}")
