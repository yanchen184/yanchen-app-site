"""台股收盤資料，只用證交所與櫃買中心的 OpenAPI，不需要帳號或金鑰。"""
import datetime as dt
import json
import re
import urllib.request
from collections.abc import Callable

TIMEOUT_SECONDS = 20
USER_AGENT = "stockmcp/2.0"
TAIPEI = dt.timezone(dt.timedelta(hours=8))
SYMBOL = re.compile(r"^\d{4,6}[A-Z]?$")
TWSE = "https://openapi.twse.com.tw/v1"
TPEX = "https://www.tpex.org.tw/openapi/v1"

BOARDS = {
    "上市": {
        "quote_url": f"{TWSE}/exchangeReport/STOCK_DAY_ALL",
        "valuation_url": f"{TWSE}/exchangeReport/BWIBBU_ALL",
        "revenue_url": f"{TWSE}/opendata/t187ap05_L",
    },
    "上櫃": {
        "quote_url": f"{TPEX}/tpex_mainboard_quotes",
        "valuation_url": f"{TPEX}/tpex_mainboard_peratio_analysis",
        "revenue_url": f"{TPEX}/mopsfin_t187ap05_O",
    },
}

Row = dict[str, str]
Section = dict[str, object]


class SymbolError(ValueError):
    pass


def _get_json(url: str) -> list[Row]:
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(request, timeout=TIMEOUT_SECONDS) as response:
        return json.loads(response.read().decode("utf-8"))


def _number(value: object) -> float | None:
    try:
        return float(str(value).replace(",", ""))
    except ValueError:
        return None


def _pick(row: Row, *keys: str) -> str | None:
    return next((row[key] for key in keys if key in row), None)


def roc_to_iso(value: str) -> str:
    """'1151222' → '2026-12-22'"""
    return dt.date(int(value[:-4]) + 1911, int(value[-4:-2]), int(value[-2:])).isoformat()


def normalize_symbol(raw: object) -> str:
    symbol = str(raw or "").strip().upper()
    if not SYMBOL.match(symbol):
        raise SymbolError(f"Unsupported symbol: {raw!r}. Taiwan codes only, e.g. 2330 or 6488.")
    return symbol


def _find(url: str, code: str) -> Row:
    for row in _get_json(url):
        if _pick(row, "Code", "SecuritiesCompanyCode", "公司代號") == code:
            return row
    raise LookupError(f"{code} not in {url}")


def fetch_quote(code: str, board: str) -> Section:
    url = BOARDS[board]["quote_url"]
    row = _find(url, code)
    close = _number(_pick(row, "ClosingPrice", "Close"))
    change = _number(row.get("Change"))
    trade_date = roc_to_iso(row["Date"])
    age = (dt.datetime.now(TAIPEI).date() - dt.date.fromisoformat(trade_date)).days
    return {
        "name": _pick(row, "Name", "CompanyName"),
        "trade_date": trade_date,
        "note": f"{trade_date} 的收盤價，不是即時報價；距今 {age} 天",
        "open": _number(_pick(row, "OpeningPrice", "Open")),
        "high": _number(_pick(row, "HighestPrice", "High")),
        "low": _number(_pick(row, "LowestPrice", "Low")),
        "close": close,
        "change": change,
        "change_pct": round(change / (close - change) * 100, 2) if close and change is not None else None,
        "volume_shares": _number(_pick(row, "TradeVolume", "TradingShares")),
        "source": url,
    }


def fetch_valuation(code: str, board: str) -> Section:
    url = BOARDS[board]["valuation_url"]
    row = _find(url, code)
    return {
        "trade_date": roc_to_iso(row["Date"]),
        "pe": _number(_pick(row, "PEratio", "PriceEarningRatio")),
        "pb": _number(_pick(row, "PBratio", "PriceBookRatio")),
        "dividend_yield_pct": _number(_pick(row, "DividendYield", "YieldRatio")),
        "source": url,
    }


def fetch_revenue(code: str, board: str) -> Section:
    url = BOARDS[board]["revenue_url"]
    row = _find(url, code)
    period = row["資料年月"]
    return {
        "month": f"{int(period[:-2]) + 1911}-{period[-2:]}",
        "revenue_thousand_twd": _number(row.get("營業收入-當月營收")),
        "mom_pct": _number(row.get("營業收入-上月比較增減(%)")),
        "yoy_pct": _number(row.get("營業收入-去年同月增減(%)")),
        "ytd_yoy_pct": _number(row.get("累計營業收入-前期比較增減(%)")),
        "source": url,
    }


def _section(fetch: Callable[[str, str], Section], code: str, board: str) -> Section:
    """單一資料源失敗時只回報該區塊的錯誤，其他區塊照常回傳。"""
    try:
        return fetch(code, board)
    except Exception as error:
        return {"unavailable": f"{type(error).__name__}: {error}"}


def stock_snapshot(raw_symbol: object) -> Section:
    code = normalize_symbol(raw_symbol)
    failures = {}
    for board in BOARDS:
        quote = _section(fetch_quote, code, board)
        if "unavailable" not in quote:
            return {
                "symbol": code,
                "board": board,
                "quote": quote,
                "valuation": _section(fetch_valuation, code, board),
                "revenue": _section(fetch_revenue, code, board),
            }
        failures[board] = quote["unavailable"]
    return {"symbol": code, "unavailable": failures}
