from shop.cart import Cart
from shop.refunds import refund
from shop.money import parse_amount, format_cents
c = Cart(); c.add("a", "19.99"); assert c.total() == 1999
assert refund(1999, "19.99") == 0
assert [parse_amount(x) for x in ("0.29", "1.15", "4.35", "8.2", "100", "-0.29")] == [29, 115, 435, 820, 10000, -29]
