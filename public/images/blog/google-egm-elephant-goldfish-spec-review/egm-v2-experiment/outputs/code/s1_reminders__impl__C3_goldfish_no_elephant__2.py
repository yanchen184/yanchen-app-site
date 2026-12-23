"""LINE 待辦提醒推播模組（純函式，只用標準函式庫）。"""

from __future__ import annotations

from datetime import date, datetime, timedelta, timezone

# ---- 常數（設計文件第 3 節）----
REMINDER_LEAD_MINUTES = 30
SNOOZE_MINUTES = 30
SUMMARY_HOUR_LOCAL = 9
DAILY_LIMIT = 5
RETRY_SCHEDULE_MINUTES = [1, 5, 30]
LOG_RETENTION_DAYS = 90
DEDUPE_RETENTION_DAYS = 30

LOCAL_TZ = timezone(timedelta(hours=8))
_UTC = timezone.utc
_NOTIFY_TYPES = ("reminder", "snooze", "summary")


def _to_utc(value: datetime) -> datetime:
    """檢查為 tz-aware datetime，並以 astimezone 轉為 UTC。"""
    if not isinstance(value, datetime):
        raise TypeError("expected a datetime")
    if value.tzinfo is None or value.tzinfo.utcoffset(value) is None:
        raise ValueError("naive datetime is not allowed")
    return value.astimezone(_UTC)


def snooze_until(snoozed_at: datetime) -> datetime:
    """使用者在 snoozed_at 按下稍後提醒，回傳冷卻期結束時間（UTC）。"""
    return _to_utc(snoozed_at) + timedelta(minutes=SNOOZE_MINUTES)


def daily_summary_send_time(day: date) -> datetime:
    """回傳 day（UTC+8 本地日）的每日摘要推送時間（UTC）。"""
    # datetime 是 date 的子類別，需明確排除
    if isinstance(day, datetime) or not isinstance(day, date):
        raise TypeError("day must be a datetime.date (not datetime)")
    local = datetime(day.year, day.month, day.day, SUMMARY_HOUR_LOCAL, tzinfo=LOCAL_TZ)
    return local.astimezone(_UTC)


def retry_schedule() -> list[int]:
    """回傳每次重試前要等待的分鐘數（每次回傳新的 list）。"""
    return list(RETRY_SCHEDULE_MINUTES)


def can_send_more(sent_today: int) -> bool:
    """使用者今天已推送 sent_today 則，回傳是否還能再推。"""
    if isinstance(sent_today, bool) or not isinstance(sent_today, int):
        raise TypeError("sent_today must be an int")
    if sent_today < 0:
        raise ValueError("sent_today must not be negative")
    return sent_today < DAILY_LIMIT


def is_admin(user: dict) -> bool:
    """只看 role 欄位，精確且區分大小寫等於 "ADMIN" 才是管理員。"""
    try:
        role = user.get("role")
    except AttributeError:
        return False
    return isinstance(role, str) and role == "ADMIN"


def dedupe_key(user_id: int, todo_id: int, notify_type: str, due_at: datetime) -> str:
    """回傳防重複推播用的鍵；鍵相同代表同一則推播。"""
    if not isinstance(notify_type, str) or notify_type not in _NOTIFY_TYPES:
        raise ValueError(f"invalid notify_type: {notify_type!r}")
    due_utc = _to_utc(due_at).strftime("%Y%m%dT%H%M%SZ")
    return f"{user_id}:{todo_id}:{notify_type}:{due_utc}"


def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """剛好滿 90 天即清除；created 晚於 now（時鐘異常）回傳 False。"""
    created = _to_utc(log_created_at)
    current = _to_utc(now)
    if created > current:
        return False
    return current - created >= timedelta(days=LOG_RETENTION_DAYS)


def handle_line_error(status: int) -> str:
    """LINE API 錯誤碼（400–599）的處理方式："retry"、"deactivate" 或 "drop"。"""
    if isinstance(status, bool) or not isinstance(status, int):
        raise ValueError(f"invalid HTTP error status: {status!r}")
    if not 400 <= status <= 599:
        raise ValueError(f"not an HTTP error status: {status}")
    if status == 409:
        return "drop"  # 已送達，呼叫端記為 sent 並計入額度
    if status == 404:
        return "deactivate"
    if status == 429 or 500 <= status <= 599:
        return "retry"
    return "drop"  # 401、403 與其他 4xx
