"""查一個 Claude Code 設定鍵：官方文件、JSON schema、執行檔，三層依序找。

用法：python find-setting.py <關鍵字> [執行檔路徑]
例如：python find-setting.py remoteControl ~/.local/bin/claude
"""
import json
import mmap
import re
import sys
import urllib.request

DOCS = "https://code.claude.com/docs/en/settings-reference.md"
SCHEMA = "https://json.schemastore.org/claude-code-settings.json"


def fetch(url):
    request = urllib.request.Request(url, headers={"User-Agent": "find-setting"})
    with urllib.request.urlopen(request, timeout=30) as response:
        return response.read().decode("utf-8")


def camel_keys_near(data, word, max_length=40):
    letters = re.compile(rb"[A-Za-z]*")
    names = set()
    for hit in re.finditer(re.escape(word.encode()), data, re.I):
        start = hit.start()
        while start > 0 and data[start - 1:start].isalpha():
            start -= 1
        name = letters.match(data, start).group().decode()
        if len(name) <= max_length and name[0].islower():
            names.add(name)
    return sorted(names)


def main():
    word = sys.argv[1]
    documented = set(re.findall(r"^### `([^`]+)`", fetch(DOCS), re.M))
    in_schema = set(json.loads(fetch(SCHEMA))["properties"])
    match = lambda names: sorted(n for n in names if word.lower() in n.lower())
    print("1. 官方設定參考：", match(documented) or "沒有")
    print("2. JSON schema：", match(in_schema) or "沒有")
    if len(sys.argv) > 2:
        with open(sys.argv[2], "rb") as f, mmap.mmap(f.fileno(), 0, access=mmap.ACCESS_READ) as data:
            found = [k for k in camel_keys_near(data, word) if k not in documented]
        print(f"3. 執行檔裡、文件沒列的名稱：{len(found)} 個（多數是內部函式名）")
        print("   ", ", ".join(found[:20]))


if __name__ == "__main__":
    main()
