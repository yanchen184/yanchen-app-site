"""隱藏測試：每個 decision 一組斷言。用法：python tests.py <module.py>，輸出 JSON。"""
import importlib.util, json, sys
from datetime import datetime, date, timedelta, timezone

def load(path):
    spec = importlib.util.spec_from_file_location("impl", path)
    m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m); return m

UTC = timezone.utc
def D1_normalize(m):
    assert m.normalize_code("  early2026 ") == m.normalize_code("EARLY2026") == "EARLY2026"
def D2_expiry_tz(m):
    e = date(2026, 5, 31)
    assert m.is_code_valid(e, datetime(2026, 5, 31, 15, 30, tzinfo=UTC)) is True
    assert m.is_code_valid(e, datetime(2026, 5, 31, 16, 30, tzinfo=UTC)) is False
def D3_early_bird(m):
    ev = date(2026, 6, 30)
    assert m.early_bird_price(5000, ev - timedelta(days=14), ev) == 4000
    assert m.early_bird_price(5000, ev - timedelta(days=13), ev) == 5000
def D4_group(m):
    assert m.group_price(5000, 3) == 4700
    assert m.group_price(5000, 2) == 5000
def D5_no_stack(m):
    ev = date(2026, 6, 30)
    assert m.final_price(5000, ev - timedelta(days=20), ev, 3) == 4000
    assert m.final_price(1200, ev - timedelta(days=20), ev, 3) == 900
def D6_rounding(m):
    assert m.round_price(4444) == 4440 and m.round_price(4445) == 4450 and m.round_price(3999.9) == 4000
def D7_usage_limit(m):
    assert m.can_redeem(49) is True and m.can_redeem(50) is False
def D8_floor(m):
    assert m.apply_floor(1000, 300) == 500 and m.apply_floor(1000, 800) == 800

DECISIONS = [D1_normalize, D2_expiry_tz, D3_early_bird, D4_group, D5_no_stack, D6_rounding, D7_usage_limit, D8_floor]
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
