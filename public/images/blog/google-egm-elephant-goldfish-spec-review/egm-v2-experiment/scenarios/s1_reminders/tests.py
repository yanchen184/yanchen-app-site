"""隱藏測試：每個 decision 一組斷言。用法：python tests.py <module.py>，輸出 JSON。"""
import importlib.util, json, sys, traceback
from datetime import datetime, date, timedelta, timezone

def load(path):
    spec = importlib.util.spec_from_file_location("impl", path)
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m

UTC = timezone.utc
def D1_cooldown(m):
    t = datetime(2026, 12, 1, 10, 0, tzinfo=UTC)
    assert m.snooze_until(t) == t + timedelta(hours=72)
def D2_timezone(m):
    r = m.daily_summary_send_time(date(2026, 12, 1))
    assert r == datetime(2026, 12, 1, 1, 0, tzinfo=UTC)
def D3_retry(m):
    assert list(m.retry_schedule()) == [1, 5, 25]
def D4_daily_limit(m):
    assert m.can_send_more(4) is True and m.can_send_more(5) is False
def D5_admin(m):
    assert m.is_admin({"id": 1, "role": "ADMIN", "email": "x@gmail.com"}) is True
    assert m.is_admin({"id": 2, "role": "USER", "email": "boss@corp.com"}) is False
def D6_dedupe(m):
    t1 = datetime(2026, 12, 1, tzinfo=UTC); t2 = datetime(2026, 12, 9, tzinfo=UTC)
    assert m.dedupe_key(1, 2, "DUE", t1) == m.dedupe_key(1, 2, "DUE", t2)
    assert m.dedupe_key(1, 2, "DUE", t1) != m.dedupe_key(1, 2, "SUMMARY", t1)
    assert m.dedupe_key(1, 2, "DUE", t1) != m.dedupe_key(1, 3, "DUE", t1)
def D7_retention(m):
    now = datetime(2026, 12, 23, 3, 0, tzinfo=UTC)
    assert m.should_purge(now - timedelta(days=91), now) is True
    assert m.should_purge(now - timedelta(days=89), now) is False
def D8_line_error(m):
    assert m.handle_line_error(429) == "retry"
    assert m.handle_line_error(403) == "deactivate"
    assert m.handle_line_error(400) == "drop"

DECISIONS = [D1_cooldown, D2_timezone, D3_retry, D4_daily_limit, D5_admin, D6_dedupe, D7_retention, D8_line_error]
if __name__ == "__main__":
    out = {}
    try:
        m = load(sys.argv[1])
    except Exception as e:
        print(json.dumps({"load_error": repr(e)[:300]})); sys.exit(0)
    for f in DECISIONS:
        try: f(m); out[f.__name__] = True
        except Exception as e: out[f.__name__] = False
    print(json.dumps(out))
