from datetime import date, datetime, timedelta, timezone

_UTC = timezone.utc
# 文件未指定「早上 9 點」的時區；使用者在台灣（LINE），因此以 UTC+8（Asia/Taipei，無日光節約時間）解讀，
# 再轉為 UTC 回傳（即 01:00 UTC）。
_LOCAL_TZ = timezone(timedelta(hours=8))
_SUMMARY_HOUR = 9

_SNOOZE_COOLDOWN = timedelta(hours=48)
_RETRY_MINUTES = (1, 5, 15)
_DAILY_LIMIT = 10
_LOG_RETENTION = timedelta(days=90)  # 文件未指定保留期限，預設 90 天


def _require_aware(dt: datetime, name: str) -> datetime:
    if not isinstance(dt, datetime) or dt.tzinfo is None or dt.utcoffset() is None:
        raise ValueError(f"{name} must be a timezone-aware datetime")
    return dt


def snooze_until(snoozed_at: datetime) -> datetime:
    """使用者在 snoozed_at 按下稍後提醒，回傳冷卻期結束時間（UTC）。"""
    _require_aware(snoozed_at, "snoozed_at")
    return snoozed_at.astimezone(_UTC) + _SNOOZE_COOLDOWN


def daily_summary_send_time(day: date) -> datetime:
    """回傳 day 這天的每日摘要推送時間（UTC）。"""
    local = datetime(day.year, day.month, day.day, _SUMMARY_HOUR, 0, 0, tzinfo=_LOCAL_TZ)
    return local.astimezone(_UTC)


def retry_schedule() -> list[int]:
    """回傳每次重試前要等待的分鐘數，依序排列。"""
    return list(_RETRY_MINUTES)


def can_send_more(sent_today: int) -> bool:
    """使用者今天已推送 sent_today 則，回傳是否還能再推。"""
    return sent_today < _DAILY_LIMIT


def is_admin(user: dict) -> bool:
    """只依 role 判斷，不以 email 網域判斷（避免偽造或誤授權）。"""
    if not isinstance(user, dict):
        return False
    role = user.get("role")
    return isinstance(role, str) and role.strip().upper() == "ADMIN"


def dedupe_key(user_id: int, todo_id: int, notify_type: str, due_at: datetime) -> str:
    """鍵由使用者、待辦、推播類型、到期時間（統一為 UTC）組成。"""
    _require_aware(due_at, "due_at")
    due_utc = due_at.astimezone(_UTC).strftime("%Y-%m-%dT%H:%M:%S.%fZ")
    return f"{int(user_id)}:{int(todo_id)}:{str(notify_type).strip().lower()}:{due_utc}"


def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """推播紀錄超過保留期限（90 天）即清除。"""
    _require_aware(log_created_at, "log_created_at")
    _require_aware(now, "now")
    return now - log_created_at >= _LOG_RETENTION


def handle_line_error(status: int) -> str:
    """
    retry:      暫時性錯誤（408、429、5xx）
    deactivate: 使用者已封鎖或不存在，停用其推播（403、404、410）
    drop:       其他（400、401 等，重試無意義）
    """
    if status in (408, 429) or 500 <= status <= 599:
        return "retry"
    if status in (403, 404, 410):
        return "deactivate"
    return "drop"
