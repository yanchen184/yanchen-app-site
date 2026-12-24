from shop.cart import Cart
from shop.refunds import refund
from shop.report import daily_report
from shop.users import display_name, find_user


def test_cart_total():
    cart = Cart()
    cart.add("tea", "2.50", 2)
    assert cart.total() == 500


def test_refund():
    assert refund(500, "2.50") == 250


def test_report():
    assert daily_report([{"id": 1, "customer": "Ann", "cents": 250}]) == "1 Ann 2.50\nTOTAL 2.50"


def test_users():
    users = [{"username": "ann", "email": "a@example.com"}]
    assert display_name(find_user(users, "ann")) == "Ann"
