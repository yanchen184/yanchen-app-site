"""統計某個日期之後，Claude Code 更新紀錄裡各主題改了幾次行為。
用法：python -I shelf_life.py <CHANGELOG.md> <npm time json> <起始日 YYYY-MM-DD> > shelf-life.json"""
import json
import re
import sys
from collections import Counter
from pathlib import Path

TOPICS = {
    "MCP": r"\bMCP\b",
    "Skill": r"\bskills?\b",
    "Plugin": r"\bplugins?\b",
    "CLAUDE.md 與記憶": r"CLAUDE\.md|\bmemory (?:file|dir|rule)|auto[- ]memory",
    "Plan Mode": r"\bplan mode\b",
    "Hook": r"\bhooks?\b",
}
CHANGE = r"^(Changed|Removed|Deprecated|Renamed|Replaced|Disabled)\b"


def main() -> None:
    log, times = Path(sys.argv[1]).read_text(encoding="utf-8"), json.loads(Path(sys.argv[2]).read_text(encoding="utf-8"))
    start = sys.argv[3]
    versions, entries = 0, []
    for block in re.split(r"^## ", log, flags=re.M)[1:]:
        version = block.split("\n", 1)[0].strip()
        day = times.get(version, "")[:10]
        if day < start:
            continue
        versions += 1
        entries += [{"version": version, "date": day, "text": line[2:].strip()} for line in block.split("\n") if line.startswith("- ")]
    result = {}
    for topic, pattern in TOPICS.items():
        hits = [entry for entry in entries if re.search(pattern, entry["text"], re.I)]
        changed = [entry for entry in hits if re.match(CHANGE, entry["text"])]
        added = sum(entry["text"].startswith("Added") for entry in hits)
        first = min((entry["date"] for entry in changed), default=None)
        result[topic] = {"entries": len(hits), "added": added, "changed": len(changed), "first_change": first, "changes": changed}
    kinds = Counter(entry["text"].split(" ", 1)[0] for entry in entries).most_common(8)
    json.dump({"since": start, "versions": versions, "entries": len(entries), "kinds": kinds, "topics": result}, sys.stdout, ensure_ascii=False, indent=1)


if __name__ == "__main__":
    main()
