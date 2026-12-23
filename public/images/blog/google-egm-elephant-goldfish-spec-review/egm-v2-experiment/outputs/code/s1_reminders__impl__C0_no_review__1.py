from datetime import datetime, date, timedelta, timezone

UTC = timezone.utc

# 設計決策（文件未明訂處）：
# - 稍後提醒冷卻期：60 分鐘。
# - 每日摘要的「早上 9 點」以使用者所在地 Asia/Taipei (UTC+8) 為準，換算成 UTC 為 01:00。
# - 每日上限：以功能需求的 5 則為準；非功能需求的 10 則與其衝突，
#   採較保守的 5 則，避免打擾使用者。
# - 重試：指數退避，共 4 次。
# - 推播紀錄保留 90 天。
SNOOZE_COOLDOWN = timedelta(minutes=60)
SUMMARY_LOCAL_TZ = timezone(timedelta(hours=8))
SUMMARY_LOCAL_HOUR = 9
RETRY_MINUTES = (1, 5, 15, 60)
DAILY_LIMIT = 5
LOG_RETENTION = timedelta(days=90)
ADMIN_ROLE = "ADMIN"


def _require_aware(dt: datetime, name: str = "datetime") -> datetime:
    if not isinstance(dt, datetime) or dt.tzinfo is None or dt.utcoffset() is None:
        raise ValueError(f"{name} must be a timezone-aware datetime")
    return dt


def snooze_until(snoozed_at: datetime) -> datetime:
    """使用者在 snoozed_at 按下稍後提醒，回傳冷卻期結束時間（UTC）。"""
    _require_aware(snoozed_at, "snoozed_at")
    return snoozed_at.astimezone(UTC) + SNOOZE_COOLDOWN


def daily_summary_send_time(day: date) -> datetime:
    """回傳 day 這天的每日摘要推送時間（UTC）。day 為使用者當地（UTC+8）日期。"""
    if isinstance(day, datetime):
        day = day.date()
    local = datetime(day.year, day.month, day.day, SUMMARY_LOCAL_HOUR, 0, 0,
                     tzinfo=SUMMARY_LOCAL_TZ)
    return local.astimezone(UTC)


def retry_schedule() -> list[int]:
    """回傳每次重試前要等待的分鐘數，依序排列。"""
    return list(RETRY_MINUTES)


def can_send_more(sent_today: int) -> bool:
    """使用者今天已推送 sent_today 則，回傳是否還能再推。"""
    return sent_today < DAILY_LIMIT


def is_admin(user: dict) -> bool:
    """依 role 欄位判斷是否為管理員（不以 email 網域判斷）。"""
    if not isinstance(user, dict):
        return False
    role = user.get("role")
    return isinstance(role, str) and role.strip().upper() == ADMIN_ROLE


def dedupe_key(user_id: int, todo_id: int, notify_type: str, due_at: datetime) -> str:
    """同一使用者、待辦、推播類型、到期時間（統一為 UTC）產生相同的鍵。"""
    _require_aware(due_at, "due_at")
    due_utc = due_at.astimezone(UTC).strftime("%Y-%m-%dT%H:%M:%S.%f")
    return f"{user_id}:{todo_id}:{notify_type}:{due_utc}Z"


def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """推播紀錄建立超過保留期限（90 天）即應清除。"""
    _require_aware(log_created_at, "log_created_at")
    _require_aware(now, "now")
    return now - log_created_at >= LOG_RETENTION


def handle_line_error(status: int) -> str:
    """LINE API 錯誤處理：retry（暫時性）、deactivate（使用者無法接收）、drop（重試無益）。"""
    if status == 429 or 500 <= status <= 599:
        return "retry"
    if status in (403, 404):
        return "deactivate"
    return "drop"
