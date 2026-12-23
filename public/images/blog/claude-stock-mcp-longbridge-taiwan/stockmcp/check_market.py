"""全市場比對：用 stock_snapshot 逐檔取值，和另外兩份官方資料集核對收盤價。
用法：python check_market.py > check-market.json"""
import functools
import json
import sys
from collections import Counter

import market

raw_get = market._get_json
market._get_json = functools.lru_cache(maxsize=None)(raw_get)  # 每份資料集只下載一次


def reference(url: str, code_key: str, price_key: str) -> dict[str, float | None]:
    return {row[code_key]: market._number(row[price_key]) for row in raw_get(url)}


def main() -> None:
    refs = {
        "上市": {"月平均價表": reference(f"{market.TWSE}/exchangeReport/STOCK_DAY_AVG_ALL", "Code", "ClosingPrice"),
                 "盤後定價表": reference(f"{market.TWSE}/exchangeReport/BFT41U", "Code", "TradePrice")},
        "上櫃": {"盤後定價表": reference(f"{market.TPEX}/tpex_off_market", "SecuritiesCompanyCode", "Close")},
    }
    counts: Counter[str] = Counter()
    dates: dict[str, Counter[str]] = {board: Counter() for board in refs}
    mismatches = []
    for board, urls in market.BOARDS.items():
        for row in market._get_json(urls["quote_url"]):
            code = market._pick(row, "Code", "SecuritiesCompanyCode")
            if not market.SYMBOL.match(code):
                counts[f"{board} 代號格式不支援"] += 1
                continue
            data = market.stock_snapshot(code)
            close = data["quote"]["close"]
            counts[f"{board} 檔數"] += 1
            dates[board][data["quote"]["trade_date"]] += 1
            counts[f"{board} 無收盤價"] += close is None
            counts[f"{board} 有本益比"] += data["valuation"].get("pe") is not None
            counts[f"{board} 有月營收"] += "month" in data["revenue"]
            for name, table in refs[board].items():
                if close is None or not table.get(code):  # 盤後定價沒有成交時，櫃買填 0
                    continue
                same = table[code] == close
                counts[f"{board} 對{name} {'相符' if same else '不符'}"] += 1
                if not same:
                    mismatches.append([board, code, name, close, table[code]])
    json.dump({"counts": counts, "dates": dates, "mismatches": mismatches}, sys.stdout, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
