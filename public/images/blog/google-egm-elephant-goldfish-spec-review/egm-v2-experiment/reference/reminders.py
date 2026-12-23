from datetime import datetime, date, timedelta, timezone
from zoneinfo import ZoneInfo
def snooze_until(t): return t + timedelta(hours=72)
def daily_summary_send_time(d): return datetime(d.year, d.month, d.day, 9, tzinfo=ZoneInfo("Asia/Taipei")).astimezone(timezone.utc)
def retry_schedule(): return [1, 5, 25]
def can_send_more(n): return n < 5
def is_admin(u): return u.get("role") == "ADMIN"
def dedupe_key(u, t, n, due): return f"{u}:{t}:{n}"
def should_purge(c, now): return now - c > timedelta(days=90)
def handle_line_error(s): return "retry" if s == 429 else "deactivate" if s == 403 else "drop"
