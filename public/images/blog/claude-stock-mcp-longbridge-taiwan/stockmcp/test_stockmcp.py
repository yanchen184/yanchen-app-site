import json
import subprocess
import sys
import unittest
from pathlib import Path
from unittest import mock

import market
from market import SymbolError, normalize_symbol, roc_to_iso, stock_snapshot
from server import handle

SERVER = Path(__file__).with_name("server.py")
LISTED = {"Date": "1151222", "Code": "2330", "Name": "台積電", "TradeVolume": "23705444", "OpeningPrice": "2,150.00",
          "HighestPrice": "2160.00", "LowestPrice": "2130.00", "ClosingPrice": "2145.00", "Change": "-15.0000"}
OTC = {"Date": "1151223", "SecuritiesCompanyCode": "6488", "CompanyName": "環球晶", "Close": "400.00", "Change": "除息",
       "Open": "401.00", "High": "405.00", "Low": "399.00", "TradingShares": "1000"}


def fake_get(url: str) -> list[dict[str, str]]:
    if url == market.BOARDS["上市"]["quote_url"]:
        return [LISTED]
    if url == market.BOARDS["上櫃"]["quote_url"]:
        return [OTC]
    raise TimeoutError("upstream down")


class SymbolTests(unittest.TestCase):
    def test_accepts(self) -> None:
        self.assertEqual(normalize_symbol(" 2330 "), "2330")
        self.assertEqual(normalize_symbol("00631l"), "00631L")

    def test_rejects_injection_us_and_empty(self) -> None:
        for bad in ["2330?x=1", "../etc", "", None, "AAPL"]:
            with self.assertRaises(SymbolError):
                normalize_symbol(bad)


class SnapshotTests(unittest.TestCase):
    def setUp(self) -> None:
        patcher = mock.patch.object(market, "_get_json", side_effect=fake_get)
        patcher.start()
        self.addCleanup(patcher.stop)

    def test_roc_date(self) -> None:
        self.assertEqual(roc_to_iso("1151222"), "2026-12-22")
        self.assertEqual(roc_to_iso("0991231"), "2010-12-31")

    def test_listed_quote(self) -> None:
        quote = stock_snapshot("2330")["quote"]
        self.assertEqual((quote["open"], quote["close"], quote["change_pct"]), (2150.0, 2145.0, -0.69))
        self.assertEqual(quote["trade_date"], "2026-12-22")
        self.assertIn("不是即時報價", quote["note"])

    def test_otc_uses_its_own_date_and_keeps_non_numeric_change_empty(self) -> None:
        data = stock_snapshot("6488")
        self.assertEqual((data["board"], data["quote"]["trade_date"]), ("上櫃", "2026-12-23"))
        self.assertIsNone(data["quote"]["change"])

    def test_one_failed_source_keeps_the_others(self) -> None:
        data = stock_snapshot("2330")
        self.assertIn("TimeoutError", data["valuation"]["unavailable"])
        self.assertEqual(data["quote"]["close"], 2145.0)

    def test_unknown_code_has_no_quote(self) -> None:
        data = stock_snapshot("9999")
        self.assertNotIn("quote", data)
        self.assertEqual(set(data["unavailable"]), {"上市", "上櫃"})


class SourceTests(unittest.TestCase):
    def test_only_open_api_hosts(self) -> None:
        for board in market.BOARDS.values():
            for url in board.values():
                self.assertTrue(url.startswith((market.TWSE, market.TPEX)), url)


class ProtocolTests(unittest.TestCase):
    def test_notification_has_no_response(self) -> None:
        self.assertIsNone(handle({"method": "notifications/initialized"}))

    def test_unknown_method(self) -> None:
        self.assertEqual(handle({"id": 1, "method": "nope"})["error"]["code"], -32601)

    def test_only_one_tool_is_exposed(self) -> None:
        tools = handle({"id": 1, "method": "tools/list"})["result"]["tools"]
        self.assertEqual([t["name"] for t in tools], ["stock_snapshot"])

    def test_bad_symbol_is_tool_error(self) -> None:
        result = handle({"id": 1, "method": "tools/call", "params": {
            "name": "stock_snapshot", "arguments": {"symbol": "A?b"}}})["result"]
        self.assertTrue(result["isError"])

    def test_stdio_handshake(self) -> None:
        messages = [{"jsonrpc": "2.0", "id": 1, "method": "initialize", "params": {}},
                    {"jsonrpc": "2.0", "method": "notifications/initialized"},
                    {"jsonrpc": "2.0", "id": 2, "method": "tools/list"}]
        payload = "".join(json.dumps(m) + "\n" for m in messages)
        out = subprocess.run([sys.executable, str(SERVER)], input=payload, capture_output=True,
                             text=True, encoding="utf-8", timeout=20, check=True).stdout
        self.assertEqual([json.loads(line)["id"] for line in out.splitlines()], [1, 2])


if __name__ == "__main__":
    unittest.main()
