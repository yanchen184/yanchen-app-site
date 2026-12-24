def parse_amount(text):
    """Parse a user-entered amount like "12.50" into cents."""
    return int(float(text) * 100)


def format_cents(cents):
    return f"{cents // 100}.{cents % 100:02d}"
