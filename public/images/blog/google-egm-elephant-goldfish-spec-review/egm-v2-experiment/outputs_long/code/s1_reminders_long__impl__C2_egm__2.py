"""LINE 待辦提醒推播模組：無狀態的純函式規則庫。

排程、實際發送、重試執行、紀錄儲存與管理員查詢介面由其他模組負責。
"""

from datetime import date, datetime, timedelta, timezone

_UTC = timezone.utc
_TAIPEI = timezone(timedelta(hours=8))

_SNOOZE_DURATION = timedelta(hours=72)
_DAILY_SUMMARY_HOUR_TAIPEI = 9
_RETRY_SCHEDULE_MINUTES = (1, 5, 25)
_DAILY_LIMIT = 5
_LOG_RETENTION = timedelta(days=90)
_ADMIN_ROLE = "ADMIN"


def _require_aware(value: datetime, name: str) -> None:
    """確認 value 為帶時區的 datetime，否則拋出 ValueError。"""
    if not isinstance(value, datetime):
        raise ValueError(f"{name} 必須是 datetime")
    if value.tzinfo is None or value.tzinfo.utcoffset(value) is None:
        raise ValueError(f"{name} 必須帶有時區資訊")


def snooze_until(snoozed_at: datetime) -> datetime:
    """回傳冷卻期結束時間（UTC）：snoozed_at 轉 UTC 後加 72 小時。"""
    _require_aware(snoozed_at, "snoozed_at")
    return snoozed_at.astimezone(_UTC) + _SNOOZE_DURATION


def daily_summary_send_time(day: date) -> datetime:
    """回傳 day（台灣日期）當天 09:00 Asia/Taipei，即當天 01:00 UTC。"""
    if isinstance(day, datetime):
        day = day.date()
    local = datetime(
        day.year, day.month, day.day, _DAILY_SUMMARY_HOUR_TAIPEI, tzinfo=_TAIPEI
    )
    return local.astimezone(_UTC)


def retry_schedule() -> list[int]:
    """回傳每次重試前要等待的分鐘數：[1, 5, 25]。"""
    return list(_RETRY_SCHEDULE_MINUTES)


def can_send_more(sent_today: int) -> bool:
    """今天已推送 sent_today 則時，是否還能再推（上限 5 則）。"""
    return sent_today < _DAILY_LIMIT


def is_admin(user: dict) -> bool:
    """僅當 user["role"] == "ADMIN"（精確、區分大小寫）時回傳 True。"""
    if not isinstance(user, dict):
        return False
    return user.get("role") == _ADMIN_ROLE


def dedupe_key(user_id: int, todo_id: int, notify_type: str, due_at: datetime) -> str:
    """回傳防重複推播鍵；僅由 user_id、todo_id、notify_type 組成。

    due_at 保留於簽名中但不參與計算，因此修改到期日不會改變鍵。
    """
    _require_aware(due_at, "due_at")
    return f"{user_id}:{todo_id}:{notify_type}"


def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """now - log_created_at 超過 90 天才清除；剛好 90 天保留。"""
    _require_aware(log_created_at, "log_created_at")
    _require_aware(now, "now")
    return (now - log_created_at) > _LOG_RETENTION


def handle_line_error(status: int) -> str:
    """依 LINE API 的 HTTP status 回傳處理方式。

    429 -> "retry"；403 -> "deactivate"；其他 4xx -> "drop"。
    非 4xx 的狀態（如 5xx、2xx）不在本模組定義範圍，拋出 ValueError，
    由呼叫端自行處理，避免被默默丟棄。
    """
    if isinstance(status, bool) or not isinstance(status, int):
        raise ValueError(f"狀態碼必須是整數：{status!r}")
    if status == 429:
        return "retry"
    if status == 403:
        return "deactivate"
    if 400 <= status < 500:
        return "drop"
    raise ValueError(f"不支援的狀態碼：{status}，請由呼叫端自行處理")
