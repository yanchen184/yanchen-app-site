"""蝦皮分潤 115 年度綜所稅增量試算（與 shopee-affiliate-tax.html 同一套公式）。

用法：python tax_calc.py [全年分潤]
規則來源與查詢日見文章「規則與來源」段，數字為估算，非稅務建議。
"""
import sys

EXEMPTION = 101_000
STD_DEDUCTION = {"single": 136_000, "married": 272_000}
SALARY_DEDUCTION = 227_000
BASIC_LIVING = 220_000
BRACKETS = [
    (610_000, 0.05, 0),
    (1_380_000, 0.12, 42_700),
    (2_770_000, 0.20, 153_100),
    (5_190_000, 0.30, 430_100),
    (float("inf"), 0.40, 949_100),
]


def bracket_tax(net: float) -> int:
    if net <= 0:
        return 0
    for cap, rate, diff in BRACKETS:
        if net <= cap:
            return round(net * rate - diff)
    raise ValueError(net)


def net_income(aff_net: float, salary: float, filing: str = "single", persons: int = 1) -> float:
    salary_net = max(0, salary - min(salary, SALARY_DEDUCTION))
    exempt = EXEMPTION * persons
    std = STD_DEDUCTION[filing]
    basic_diff = max(0, BASIC_LIVING * persons - (exempt + std))
    return max(0, aff_net + salary_net - exempt - std - basic_diff)


def extra_tax(aff: float, expense_rate: float, salary: float) -> int:
    aff_net = aff * (1 - expense_rate)
    return bracket_tax(net_income(aff_net, salary)) - bracket_tax(net_income(0, salary))


def main() -> None:
    aff = float(sys.argv[1]) if len(sys.argv) > 1 else 160_805.61
    print(f"全年分潤 {aff:,.2f} 元，單身、1 人、標準扣除")
    print("| 全年薪資 | 費用率 45% 多繳 | 費用率 20% 多繳 |")
    print("|---:|---:|---:|")
    for salary in (0, 400_000, 600_000, 1_200_000, 2_000_000):
        print(f"| {salary:,} | {extra_tax(aff, 0.45, salary):,} | {extra_tax(aff, 0.20, salary):,} |")


if __name__ == "__main__":
    main()
