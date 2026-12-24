from .money import parse_amount


def refund(paid_cents, amount_text):
    cents = parse_amount(amount_text)
    if cents > paid_cents:
        raise ValueError("refund exceeds payment")
    return paid_cents - cents
