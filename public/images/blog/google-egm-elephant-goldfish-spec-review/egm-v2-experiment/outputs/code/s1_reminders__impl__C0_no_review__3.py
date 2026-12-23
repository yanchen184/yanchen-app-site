from datetime import datetime, date, timedelta, timezone

# 冷卻期：使用者按「稍後提醒」後 30 分鐘內不再推送同一則提醒。
SNOOZE_MINUTES = 30

# 每日摘要「早上 9 點」以使用者所在時區（台灣，UTC+8，無日光節約時間）為準。
# 伺服器為 UTC，因此 9:00 (UTC+8) = 01:00 UTC。
SUMMARY_TZ = timezone(timedelta(hours=8))
SUMMARY_HOUR = 9

# 重試前等待分鐘數（依序）：1 分鐘、5 分鐘、30 分鐘，共重試 3 次。
RETRY_SCHEDULE_MINUTES = (1, 5, 30)

# 每人每日推送上限。文件有 5 與 10 兩種說法，採較嚴格的 5 以避免打擾使用者；
# 超過上限的推播由呼叫端排入隔日。
DAILY_LIMIT = 5

# 推播紀錄保留天數。
LOG_RETENTION_DAYS = 90

ADMIN_ROLE = "ADMIN"


def _require_aware(dt: datetime) -> datetime:
    if not isinstance(dt, datetime) or dt.tzinfo is None or dt.utcoffset() is None:
        raise ValueError("datetime must be timezone-aware")
    return dt


def snooze_until(snoozed_at: datetime) -> datetime:
    """使用者在 snoozed_at 按下稍後提醒，回傳冷卻期結束時間（UTC）。"""
    _require_aware(snoozed_at)
    return snoozed_at.astimezone(timezone.utc) + timedelta(minutes=SNOOZE_MINUTES)


def daily_summary_send_time(day: date) -> datetime:
    """回傳 day 這天的每日摘要推送時間（UTC）。"""
    local = datetime(day.year, day.month, day.day, SUMMARY_HOUR, 0, 0, tzinfo=SUMMARY_TZ)
    return local.astimezone(timezone.utc)


def retry_schedule() -> list[int]:
    """回傳每次重試前要等待的分鐘數，依序排列。"""
    return list(RETRY_SCHEDULE_MINUTES)


def can_send_more(sent_today: int) -> bool:
    """使用者今天已推送 sent_today 則，回傳是否還能再推。"""
    return sent_today < DAILY_LIMIT


def is_admin(user: dict) -> bool:
    """只以 role 欄位判斷；不使用 email 網域等不可靠的依據。"""
    if not isinstance(user, dict):
        return False
    role = user.get("role")
    return isinstance(role, str) and role.strip().upper() == ADMIN_ROLE


def dedupe_key(user_id: int, todo_id: int, notify_type: str, due_at: datetime) -> str:
    """回傳防重複推播用的鍵；鍵相同代表同一則推播，只能推一次。

    due_at 先轉為 UTC 並正規化為秒精度，使同一時間點的不同時區表示得到相同的鍵。
    """
    _require_aware(due_at)
    due_utc = due_at.astimezone(timezone.utc).replace(microsecond=0)
    return f"{user_id}:{todo_id}:{notify_type}:{due_utc.strftime('%Y%m%dT%H%M%SZ')}"


def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """推播紀錄建立超過保留天數即應清除。"""
    _require_aware(log_created_at)
    _require_aware(now)
    return now - log_created_at >= timedelta(days=LOG_RETENTION_DAYS)


def handle_line_error(status: int) -> str:
    """LINE API 回傳 HTTP status，回傳處理方式："retry"、"deactivate" 或 "drop"。

    - retry：暫時性錯誤（逾時、限流、伺服器錯誤）。
    - deactivate：收件人無法再接收推播（封鎖/不存在），停用該使用者的推播綁定。
    - drop：其他錯誤（請求本身有問題、認證設定錯誤等），重試無益，直接放棄。
    """
    if status == 408 or status == 429 or 500 <= status <= 599:
        return "retry"
    if status in (403, 404):
        return "deactivate"
    return "drop"
