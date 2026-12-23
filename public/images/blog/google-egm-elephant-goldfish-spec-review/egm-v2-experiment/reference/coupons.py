from datetime import date, datetime, timedelta, time
from zoneinfo import ZoneInfo
TPE = ZoneInfo("Asia/Taipei")
def normalize_code(r): return r.strip().upper()
def is_code_valid(e, now): return now.astimezone(TPE).date() <= e
def early_bird_price(p, s, e): return round_price(p * 0.8) if (e - s).days >= 14 else p
def group_price(p, n): return p - 300 if n >= 3 else p
def final_price(p, s, e, n): return apply_floor(p, min(early_bird_price(p, s, e), group_price(p, n)))
def can_redeem(u): return u < 50
def round_price(a): return int((a + 5) // 10 * 10)
def apply_floor(p, d): return round_price(max(d, p * 0.5))
