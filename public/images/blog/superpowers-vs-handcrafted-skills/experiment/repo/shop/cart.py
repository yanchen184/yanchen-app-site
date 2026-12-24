from .money import parse_amount


class Cart:
    def __init__(self):
        self.lines = []

    def add(self, sku, price_text, qty=1):
        self.lines.append({"sku": sku, "unit": parse_amount(price_text), "qty": qty})

    def total(self):
        return sum(line["unit"] * line["qty"] for line in self.lines)
