from datetime import datetime, date, time, timedelta, timezone

UTC = timezone.utc

# 使用者所在時區（台灣，UTC+8，無日光節約時間）。文件所說「早上 9 點」以使用者當地時間為準。
_USER_TZ = timezone(timedelta(hours=8))

_SNOOZE_COOLDOWN = timedelta(hours=48)
_SUMMARY_LOCAL_TIME = time(9, 0)
_RETRY_WAIT_MINUTES = (1, 5, 15)
_DAILY_LIMIT = 10
_LOG_RETENTION = timedelta(days=90)


def _require_aware(dt: datetime, name: str) -> datetime:
    if dt.tzinfo is None or dt.tzinfo.utcoffset(dt) is None:
        raise ValueError(f"{name} must be timezone-aware")
    return dt


def snooze_until(snoozed_at: datetime) -> datetime:
    """使用者在 snoozed_at 按下稍後提醒，回傳冷卻期結束時間（UTC）。"""
    _require_aware(snoozed_at, "snoozed_at")
    return snoozed_at.astimezone(UTC) + _SNOOZE_COOLDOWN


def daily_summary_send_time(day: date) -> datetime:
    """回傳 day 這天的每日摘要推送時間（UTC）。day 為使用者當地日期，早上 9 點（UTC+8）。"""
    local = datetime.combine(day, _SUMMARY_LOCAL_TIME, tzinfo=_USER_TZ)
    return local.astimezone(UTC)


def retry_schedule() -> list[int]:
    """回傳每次重試前要等待的分鐘數，依序排列。"""
    return list(_RETRY_WAIT_MINUTES)


def can_send_more(sent_today: int) -> bool:
    """使用者今天已推送 sent_today 則，回傳是否還能再推（每日上限 10 則）。"""
    return sent_today < _DAILY_LIMIT


def is_admin(user: dict) -> bool:
    """依 role 欄位判斷是否為管理員；不以 email 網域判斷，避免權限被偽造或誤放。"""
    if not isinstance(user, dict):
        return False
    role = user.get("role")
    return isinstance(role, str) and role.strip().upper() == "ADMIN"


def dedupe_key(user_id: int, todo_id: int, notify_type: str, due_at: datetime) -> str:
    """回傳防重複推播用的鍵；同一使用者、待辦、類型、到期時間（同一時間點）會得到相同的鍵。"""
    _require_aware(due_at, "due_at")
    due_utc = due_at.astimezone(UTC).replace(microsecond=0)
    return f"{user_id}:{todo_id}:{notify_type}:{due_utc.strftime('%Y%m%dT%H%M%SZ')}"


def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """推播紀錄保留 90 天，滿 90 天（含）即應清除。"""
    _require_aware(log_created_at, "log_created_at")
    _require_aware(now, "now")
    return now - log_created_at >= _LOG_RETENTION


def handle_line_error(status: int) -> str:
    """LINE API 回傳 HTTP status，回傳處理方式："retry"、"deactivate" 或 "drop"。"""
    if status in (408, 429) or 500 <= status <= 599:
        # 暫時性錯誤（逾時、限流、伺服器錯誤）：可重試
        return "retry"
    if status in (403, 404):
        # 使用者封鎖官方帳號或不存在：停用該推播對象
        return "deactivate"
    # 其他（400 請求錯誤、401 token 問題、成功碼等）：重試無益，捨棄
    return "drop"
