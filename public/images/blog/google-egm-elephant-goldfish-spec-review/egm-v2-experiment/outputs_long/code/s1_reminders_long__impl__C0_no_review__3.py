from datetime import datetime, date, timedelta, timezone

# 設計決策（文件未明訂處）：
# - 「早上 9 點」以台灣時間（UTC+8，無日光節約）為準 -> UTC 01:00。
# - 推播紀錄保留 90 天後清除。
# - 管理員僅依 role == "ADMIN" 判定，不看 email。
# - 每日上限 10 則（含摘要）。

_UTC = timezone.utc
_LOCAL_TZ = timezone(timedelta(hours=8))  # Asia/Taipei
_SNOOZE_HOURS = 48
_SUMMARY_HOUR_LOCAL = 9
_RETRY_MINUTES = (1, 5, 15)
_DAILY_LIMIT = 10
_LOG_RETENTION_DAYS = 90


def _to_utc(dt: datetime) -> datetime:
    if not isinstance(dt, datetime) or dt.tzinfo is None or dt.utcoffset() is None:
        raise ValueError("datetime must be timezone-aware")
    return dt.astimezone(_UTC)


def snooze_until(snoozed_at: datetime) -> datetime:
    """使用者在 snoozed_at 按下稍後提醒，回傳冷卻期結束時間（UTC）。"""
    return _to_utc(snoozed_at) + timedelta(hours=_SNOOZE_HOURS)


def daily_summary_send_time(day: date) -> datetime:
    """回傳 day 這天（本地日期，UTC+8）早上 9 點對應的 UTC 時間。"""
    if isinstance(day, datetime):
        day = day.date()
    local = datetime(day.year, day.month, day.day, _SUMMARY_HOUR_LOCAL, 0, 0,
                     tzinfo=_LOCAL_TZ)
    return local.astimezone(_UTC)


def retry_schedule() -> list[int]:
    """回傳每次重試前要等待的分鐘數，依序排列。"""
    return list(_RETRY_MINUTES)


def can_send_more(sent_today: int) -> bool:
    """今天已推送 sent_today 則，回傳是否還能再推（每日最多 10 則）。"""
    return sent_today < _DAILY_LIMIT


def is_admin(user: dict) -> bool:
    """是否為管理員（role 為 ADMIN）。"""
    if not isinstance(user, dict):
        return False
    role = user.get("role")
    return isinstance(role, str) and role.strip().upper() == "ADMIN"


def dedupe_key(user_id: int, todo_id: int, notify_type: str, due_at: datetime) -> str:
    """防重複推播鍵：同一使用者、待辦、類型、到期時間（統一為 UTC）得到相同鍵。"""
    due_utc = _to_utc(due_at).strftime("%Y-%m-%dT%H:%M:%SZ")
    return f"{int(user_id)}:{int(todo_id)}:{notify_type}:{due_utc}"


def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """紀錄建立超過保留期（90 天）即應清除。"""
    age = _to_utc(now) - _to_utc(log_created_at)
    return age >= timedelta(days=_LOG_RETENTION_DAYS)


def handle_line_error(status: int) -> str:
    """LINE API 錯誤處理：'retry'、'deactivate' 或 'drop'。"""
    if status == 408 or status == 429 or status >= 500:
        return "retry"        # 暫時性錯誤：逾時、限流、伺服器錯誤
    if status == 403:
        return "deactivate"   # 使用者封鎖/退追蹤，停用該使用者推播
    return "drop"             # 400、401、404 等重試無益，丟棄
