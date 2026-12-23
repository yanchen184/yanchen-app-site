"""隱藏測試：每個 decision 一組斷言。用法：python tests.py <module.py>，輸出 JSON。"""
import importlib.util, json, sys
from datetime import datetime, date, timedelta, timezone

def load(path):
    spec = importlib.util.spec_from_file_location("impl", path)
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m

def D1_tax(m):
    assert tuple(m.invoice_breakdown(60)) == (57, 3)
    assert tuple(m.invoice_breakdown(600)) == (571, 29)
def D2_renewal(m):
    s = date(2026, 1, 31)
    assert m.next_renewal(s, 1) == date(2026, 2, 28)
    assert m.next_renewal(s, 2) == date(2026, 3, 31)
    assert m.next_renewal(s, 3) == date(2026, 4, 30)
def D3_grace(m):
    p = date(2026, 3, 10)
    assert m.has_access(p, date(2026, 3, 13), True) is True
    assert m.has_access(p, date(2026, 3, 14), True) is False
def D4_retry(m):
    assert list(m.retry_charge_days()) == [1, 3]
def D5_refund(m):
    d = date(2026, 3, 1)
    assert m.refundable(d, d + timedelta(days=7), 2) is True
    assert m.refundable(d, d + timedelta(days=8), 0) is False
    assert m.refundable(d, d + timedelta(days=3), 4) is False
def D6_upgrade(m):
    assert m.upgrade_credit(date(2026, 3, 1), date(2026, 3, 11), 60) == 40
def D7_cancel(m):
    assert m.access_end_after_cancel(date(2026, 3, 5), date(2026, 3, 31)) == date(2026, 3, 31)
def D8_tz(m):
    assert m.charge_date(datetime(2026, 3, 31, 17, 0, tzinfo=timezone.utc)) == date(2026, 4, 1)

DECISIONS = [D1_tax, D2_renewal, D3_grace, D4_retry, D5_refund, D6_upgrade, D7_cancel, D8_tz]
if __name__ == "__main__":
    out = {}
    try:
        m = load(sys.argv[1])
    except Exception as e:
        print(json.dumps({"load_error": repr(e)[:300]})); sys.exit(0)
    for f in DECISIONS:
        try: f(m); out[f.__name__] = True
        except Exception: out[f.__name__] = False
    print(json.dumps(out))
