"""Minimal MCP stdio server exposing one read-only tool."""
import json
import sys

from market import SymbolError, stock_snapshot

PROTOCOL_VERSION = "2025-03-26"
TOOL = {
    "name": "stock_snapshot",
    "description": (
        "Read-only end-of-day snapshot of one Taiwan-listed stock: official close, PE/PB/yield and monthly "
        "revenue. Not real-time: always state quote.trade_date with the price. Listed (上市) and OTC (上櫃) "
        "data can be from different days. A section containing 'unavailable' has no data; do not fill it in."
    ),
    "inputSchema": {
        "type": "object",
        "properties": {"symbol": {"type": "string", "description": "Taiwan stock code, e.g. 2330 or 6488"}},
        "required": ["symbol"],
    },
}


def _call_tool(params: dict) -> dict:
    if params.get("name") != TOOL["name"]:
        raise KeyError(f"Unknown tool: {params.get('name')}")
    try:
        data = stock_snapshot(params.get("arguments", {}).get("symbol"))
    except SymbolError as error:
        return {"content": [{"type": "text", "text": str(error)}], "isError": True}
    return {"content": [{"type": "text", "text": json.dumps(data, ensure_ascii=False)}]}


def _result_for(method: str, params: dict) -> dict:
    if method == "initialize":
        return {
            "protocolVersion": PROTOCOL_VERSION,
            "capabilities": {"tools": {}},
            "serverInfo": {"name": "stockmcp", "version": "2.0.0"},
        }
    if method == "ping":
        return {}
    if method == "tools/list":
        return {"tools": [TOOL]}
    if method == "tools/call":
        return _call_tool(params)
    raise NotImplementedError(method)


def handle(message: dict) -> dict | None:
    """Return the JSON-RPC response, or None for a notification."""
    if "id" not in message:
        return None
    base = {"jsonrpc": "2.0", "id": message["id"]}
    try:
        return {**base, "result": _result_for(message.get("method"), message.get("params") or {})}
    except NotImplementedError as error:
        return {**base, "error": {"code": -32601, "message": f"Method not found: {error}"}}
    except KeyError as error:
        return {**base, "error": {"code": -32602, "message": str(error)}}


def main() -> None:
    sys.stdin.reconfigure(encoding="utf-8")
    sys.stdout.reconfigure(encoding="utf-8", newline="\n")
    for line in sys.stdin:
        if not line.strip():
            continue
        response = handle(json.loads(line))
        if response is not None:
            print(json.dumps(response, ensure_ascii=False), flush=True)


if __name__ == "__main__":
    main()
