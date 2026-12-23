from datetime import datetime, date, time, timedelta, timezone

UTC = timezone.utc

# 以下為文件未明定、由實作端決定的參數
SNOOZE_COOLDOWN = timedelta(minutes=30)       # 稍後提醒冷卻期
SUMMARY_LOCAL_TZ = timezone(timedelta(hours=8))  # 使用者所在時區 UTC+8（無日光節約），避免依賴 tzdata
SUMMARY_LOCAL_TIME = time(9, 0)               # 每日摘要當地時間 09:00（= UTC 01:00）
RETRY_MINUTES = (1, 5, 30)                    # 重試前等待分鐘數（遞增退避，共 3 次）
DAILY_LIMIT = 5                               # 功能需求：每人每日最多 5 則（取較嚴格者；10 則為高峰描述，不採用）
LOG_RETENTION = timedelta(days=90)            # 推播紀錄保留 90 天


def _to_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None or dt.tzinfo.utcoffset(dt) is None:
        raise ValueError("datetime must be timezone-aware")
    return dt.astimezone(UTC)


def snooze_until(snoozed_at: datetime) -> datetime:
    """使用者在 snoozed_at 按下稍後提醒，回傳冷卻期結束時間（UTC）。"""
    return _to_utc(snoozed_at) + SNOOZE_COOLDOWN


def daily_summary_send_time(day: date) -> datetime:
    """回傳 day 這天的每日摘要推送時間（UTC）。day 視為使用者當地（UTC+8）日期，早上 9 點。"""
    local = datetime.combine(day, SUMMARY_LOCAL_TIME, tzinfo=SUMMARY_LOCAL_TZ)
    return local.astimezone(UTC)


def retry_schedule() -> list[int]:
    """回傳每次重試前要等待的分鐘數，依序排列。"""
    return list(RETRY_MINUTES)


def can_send_more(sent_today: int) -> bool:
    """使用者今天已推送 sent_today 則，回傳是否還能再推。"""
    return sent_today < DAILY_LIMIT


def is_admin(user: dict) -> bool:
    """只依 role 判斷，不以 email 網域等推測；缺值或非字串一律視為非管理員。"""
    if not isinstance(user, dict):
        return False
    role = user.get("role")
    return isinstance(role, str) and role.strip().upper() == "ADMIN"


def dedupe_key(user_id: int, todo_id: int, notify_type: str, due_at: datetime) -> str:
    """回傳防重複推播用的鍵；due_at 先正規化為 UTC，確保不同時區表示的同一時刻得到相同鍵。"""
    due_utc = _to_utc(due_at).isoformat()
    return f"{user_id}:{todo_id}:{notify_type}:{due_utc}"


def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """推播紀錄建立超過保留期限（90 天）即應清除。"""
    return _to_utc(now) - _to_utc(log_created_at) > LOG_RETENTION


def handle_line_error(status: int) -> str:
    """LINE API 回傳 HTTP status，回傳 "retry"、"deactivate" 或 "drop"。"""
    if status in (408, 429) or 500 <= status <= 599:
        return "retry"        # 暫時性錯誤：逾時、限流、伺服器錯誤
    if status in (403, 404):
        return "deactivate"   # 使用者封鎖/退出好友或無此對象：停用該收件對象
    return "drop"             # 400、401、409（已受理的重複請求）及其他：重試無益，放棄
