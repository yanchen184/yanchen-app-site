"""LINE 待辦提醒推播模組：無狀態的純函式規則庫。

只使用 Python 標準函式庫。業務時區為 UTC+8（無夏令時間）。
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

BUSINESS_TZ = timezone(timedelta(hours=8))

_SNOOZE_HOURS = 48
_DAILY_LIMIT = 10
_RETENTION = timedelta(days=90)
_RETRY_MINUTES = (1, 5, 15)
_NOTIFY_TYPES = frozenset({"reminder", "daily_summary"})


def _to_utc(value: datetime, name: str = "datetime") -> datetime:
    """驗證 tz-aware 並轉為 UTC。"""
    if not isinstance(value, datetime):
        raise TypeError(f"{name} must be a datetime")
    if value.tzinfo is None or value.tzinfo.utcoffset(value) is None:
        raise ValueError(f"{name} must be timezone-aware")
    return value.astimezone(timezone.utc)


def _check_id(value, name: str) -> None:
    if isinstance(value, bool) or not isinstance(value, int):
        raise TypeError(f"{name} must be an int")
    if value < 0:
        raise ValueError(f"{name} must be non-negative")


def snooze_until(snoozed_at: datetime) -> datetime:
    """使用者在 snoozed_at 按下稍後提醒，回傳冷卻期結束時間（UTC）。"""
    return _to_utc(snoozed_at, "snoozed_at") + timedelta(hours=_SNOOZE_HOURS)


def daily_summary_send_time(day: date) -> datetime:
    """回傳業務日 day 的 09:00（UTC+8），以 UTC 表示（同日 01:00 UTC）。"""
    if isinstance(day, datetime):
        # datetime 是 date 的子類；若為 tz-aware 先換算成業務日，naive 則直接取日期。
        if day.tzinfo is not None and day.tzinfo.utcoffset(day) is not None:
            day = day.astimezone(BUSINESS_TZ).date()
        else:
            day = day.date()
    if not isinstance(day, date):
        raise TypeError("day must be a date")
    return datetime(day.year, day.month, day.day, 1, 0, tzinfo=timezone.utc)


def retry_schedule() -> list[int]:
    """每次重試前等待的分鐘數（相對上一次失敗），每次回傳新 list。"""
    return list(_RETRY_MINUTES)


def can_send_more(sent_today: int) -> bool:
    """今天已推送 sent_today 則，回傳是否還能再推。"""
    if isinstance(sent_today, bool) or not isinstance(sent_today, int):
        raise TypeError("sent_today must be an int")
    if sent_today < 0:
        raise ValueError("sent_today must be non-negative")
    return sent_today < _DAILY_LIMIT


def is_admin(user: dict) -> bool:
    """只看 role 欄位，精確比對 "ADMIN"；其他情況一律 False（fail closed）。"""
    if not isinstance(user, dict):
        return False
    role = user.get("role")
    return isinstance(role, str) and role == "ADMIN"


def dedupe_key(user_id: int, todo_id: int, notify_type: str, due_at: datetime) -> str:
    """回傳防重複推播鍵；due_at 為推播基準時間（anchor）。"""
    _check_id(user_id, "user_id")
    _check_id(todo_id, "todo_id")
    if not isinstance(notify_type, str):
        raise TypeError("notify_type must be a str")
    if notify_type not in _NOTIFY_TYPES:
        raise ValueError(f"invalid notify_type: {notify_type!r}")
    anchor = _to_utc(due_at, "due_at").replace(microsecond=0)
    return f"{user_id}|{todo_id}|{notify_type}|{anchor.strftime('%Y-%m-%dT%H:%M:%SZ')}"


def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """now - log_created_at >= 90 天即清除；時鐘偏差（now 較早）回傳 False。"""
    created = _to_utc(log_created_at, "log_created_at")
    current = _to_utc(now, "now")
    return current - created >= _RETENTION


def handle_line_error(status: int) -> str:
    """依 HTTP status 回傳 "retry"、"deactivate" 或 "drop"。0 代表逾時／連線失敗。"""
    if isinstance(status, bool) or not isinstance(status, int):
        raise TypeError("status must be an int")
    if status == 0:
        return "retry"
    if status in (403, 404):
        return "deactivate"
    if status == 429 or 500 <= status <= 599:
        return "retry"
    # 2xx、400、401、409 及其他（1xx、3xx、其他 4xx、負數）一律放棄
    return "drop"
