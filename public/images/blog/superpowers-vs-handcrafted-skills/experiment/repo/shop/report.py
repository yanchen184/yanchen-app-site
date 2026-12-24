from .money import format_cents


def daily_report(orders):
    """Return one text line per order plus a total line."""
    out = [f"{o['id']} {o['customer']} {format_cents(o['cents'])}" for o in orders]
    out.append(f"TOTAL {format_cents(sum(o['cents'] for o in orders))}")
    return "\n".join(out)
