from datetime import datetime, date, timedelta, timezone

_UTC = timezone.utc

SNOOZE_HOURS = 72
DAILY_SUMMARY_HOUR_UTC = 1  # 09:00 Asia/Taipei (UTC+8, no DST) == 01:00 UTC
RETRY_MINUTES = [1, 5, 25]
DAILY_LIMIT = 5
RETENTION_DAYS = 90


def _to_utc(dt: datetime) -> datetime:
    if dt.tzinfo is None:
        # Interface promises tz-aware; treat naive as UTC defensively.
        return dt.replace(tzinfo=_UTC)
    return dt.astimezone(_UTC)


def snooze_until(snoozed_at: datetime) -> datetime:
    """Snooze cooldown ends 72 hours after snoozed_at (UTC)."""
    return _to_utc(snoozed_at) + timedelta(hours=SNOOZE_HOURS)


def daily_summary_send_time(day: date) -> datetime:
    """Daily summary at 09:00 Asia/Taipei == 01:00 UTC of the given day."""
    return datetime(day.year, day.month, day.day, DAILY_SUMMARY_HOUR_UTC, 0, 0, tzinfo=_UTC)


def retry_schedule() -> list[int]:
    """Minutes to wait before each retry (3 retries)."""
    return list(RETRY_MINUTES)


def can_send_more(sent_today: int) -> bool:
    """Max 5 per user per day (requirements conversation overrides the 10 peak figure)."""
    return sent_today < DAILY_LIMIT


def is_admin(user: dict) -> bool:
    """Admin iff role is exactly 'ADMIN'; email domain is irrelevant."""
    if not isinstance(user, dict):
        return False
    return user.get("role") == "ADMIN"


def dedupe_key(user_id: int, todo_id: int, notify_type: str, due_at: datetime) -> str:
    """Key from user_id, todo_id, notify_type only; due_at is deliberately excluded."""
    return f"{user_id}:{todo_id}:{notify_type}"


def should_purge(log_created_at: datetime, now: datetime) -> bool:
    """Purge logs strictly older than 90 days; exactly 90 days old is kept."""
    return (_to_utc(now) - _to_utc(log_created_at)) > timedelta(days=RETENTION_DAYS)


def handle_line_error(status: int) -> str:
    """429 -> retry, 403 -> deactivate (no retry), any other status -> drop."""
    if status == 429:
        return "retry"
    if status == 403:
        return "deactivate"
    return "drop"
