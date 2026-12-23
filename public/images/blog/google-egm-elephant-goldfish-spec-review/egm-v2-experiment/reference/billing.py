import calendar
from datetime import date, datetime, timedelta
from zoneinfo import ZoneInfo
def invoice_breakdown(p):
    tax = int(p / 1.05 * 0.05 + 0.5); return (p - tax, tax)
def next_renewal(s, k):
    y, m = divmod(s.month - 1 + k, 12); y += s.year; m += 1
    return date(y, m, min(s.day, calendar.monthrange(y, m)[1]))
def has_access(pu, today, failed): return today <= pu + timedelta(days=3) if failed else today <= pu
def retry_charge_days(): return [1, 3]
def refundable(s, t, n): return (t - s).days <= 7 and n <= 3
def upgrade_credit(paid, today, price):
    end = next_renewal(paid, 1); return price * (end - today).days // (end - paid).days
def access_end_after_cancel(c, pe): return pe
def charge_date(now): return now.astimezone(ZoneInfo("Asia/Taipei")).date()
