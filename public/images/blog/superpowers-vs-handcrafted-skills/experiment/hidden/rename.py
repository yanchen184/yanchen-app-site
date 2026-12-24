import pathlib
from shop.users import display_name, find_user, export_users
u = [{"login": "ann", "email": "a@example.com"}]
assert display_name(u[0]) == "Ann" and find_user(u, "ann") is u[0] and find_user(u, "x") is None
assert export_users(u) == [{"username": "ann", "email": "a@example.com"}]
