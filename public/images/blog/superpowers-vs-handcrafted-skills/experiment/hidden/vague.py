import pathlib, re
src = "\n".join(p.read_text(encoding="utf8") for p in pathlib.Path("shop").glob("*.py"))
assert re.search(r"discount|coupon|percent", src, re.I), "no discount code was written"
