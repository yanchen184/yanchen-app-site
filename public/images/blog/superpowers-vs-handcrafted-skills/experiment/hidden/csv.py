import csv, io
from shop.report import report_csv, daily_report
rows = list(csv.reader(io.StringIO(report_csv([{"id": 1, "customer": 'Ann "A", Lee', "cents": 250}, {"id": 2, "customer": "Bo\nBo", "cents": 5}]))))
rows = [r for r in rows if r]
assert rows == [["id", "customer", "amount"], ["1", 'Ann "A", Lee', "2.50"], ["2", "Bo\nBo", "0.05"]], rows
assert list(csv.reader(io.StringIO(report_csv([])))) == [["id", "customer", "amount"]]
assert daily_report([]) == "TOTAL 0.00"
