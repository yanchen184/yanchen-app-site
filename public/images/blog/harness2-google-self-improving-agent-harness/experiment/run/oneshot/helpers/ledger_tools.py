"""Parsing helpers for ledger-style CSV files. Policy choices stay in the caller."""
import csv
import re
from datetime import date, datetime
from decimal import Decimal, ROUND_HALF_UP


def read_rows(path):
    """All rows as dicts, with header names and values stripped of spaces."""
    with open(path, newline="", encoding="utf-8-sig") as f:
        return [
            {k.strip(): (v or "").strip() for k, v in row.items() if k is not None}
            for row in csv.DictReader(f)
        ]


def latest_rows(rows, id_col, time_col):
    """One row per id: the one with the greatest ISO timestamp (tie: later in file)."""
    best = {}
    for row in rows:
        key = row[id_col]
        stamp = datetime.fromisoformat(row[time_col])
        if key not in best or stamp >= best[key][0]:
            best[key] = (stamp, row)
    return [row for _, row in best.values()]


def parse_dates(texts, dayfirst=None):
    """Parse a whole column of YYYY-MM-DD and/or NN/NN/YYYY strings into dates.

    The slash order is inferred from the column; if nothing decides it,
    day-first is assumed. Pass dayfirst=True/False if the task states it.
    """
    texts = [t.strip() for t in texts]
    slash = r"(\d{1,2})/(\d{1,2})/(\d{4})"
    if dayfirst is None:
        found = [m for m in (re.fullmatch(slash, t) for t in texts) if m]
        first_is_day = any(int(m[1]) > 12 for m in found)
        second_is_day = any(int(m[2]) > 12 for m in found)
        if first_is_day and second_is_day:
            raise ValueError("column mixes day-first and month-first dates")
        dayfirst = not second_is_day

    result = []
    for t in texts:
        m = re.fullmatch(slash, t)
        if m:
            day, month = (m[1], m[2]) if dayfirst else (m[2], m[1])
            result.append(date(int(m[3]), int(month), int(day)))
        else:
            result.append(date.fromisoformat(t))
    return result


def parse_amount(text):
    """Decimal from '1,234.50', '(1,234.50)', '1,234.50-', '-5' or a unicode minus."""
    s = text.strip().replace("\u2212", "-").replace("\u2013", "-")
    negative = False
    if s.startswith("(") and s.endswith(")"):
        negative, s = True, s[1:-1].strip()
    if s.startswith("-"):
        negative, s = True, s[1:].strip()
    elif s.endswith("-"):
        negative, s = True, s[:-1].strip()
    if not re.fullmatch(r"(\d{1,3}(,\d{3})+|\d+)(\.\d+)?", s):
        raise ValueError("unrecognised amount: %r" % text)
    value = Decimal(s.replace(",", ""))
    return -value if negative else value


def round_half_up(value, places=2):
    """Round a Decimal, halves away from zero."""
    return value.quantize(Decimal(1).scaleb(-places), rounding=ROUND_HALF_UP)
