"""數「只有畫面上看得到」的事實，有幾項被寫進 SKILL.md。

用法：python screen_facts.py <out.csv>
只比對字串，寫錯位置或寫在「補充」也會算有；逐條人工複查見 results/review.csv。
"""
import csv
import re
from pathlib import Path

HERE = Path(__file__).parent
FACTS = {
    "2i3FT1vfcrA": {
        "加入市集指令": r"marketplaceaddanthropics/claude-plugins-community",
        "安裝指令含正確市集名": r"installnext-steps@claude-community",
    },
    "ZoIlI5BKpcU": {
        "標題參數公式": r"D2:D30,I2:I30,SUM,3\)",
        "條件式格式公式": r"AND\(\$K2=\"總計\",OR\(K2<>\"\",K\$2<>\"\"\)\)",
        "TEXT年月公式": r"TEXT\(B2:B30,\"yyyy/mm\"\)",
        "HSTACK範圍": r"HSTACK\(F2:F30,H2:H30\)",
        "篩選條件式": r"C2:C30=\"",
        "排除條件式": r"E2:E30<>\"65以上\"",
        "PIVOTBY公式": r"PIVOTBY\(F\d:F30,H\d:H30,I\d:I30,SUM,",
    },
    "KisPbbTXA1g": {
        "GIF取樣區間": r"-ss4-t4",
        "GIF濾鏡lanczos": r"fps=12,scale=480:-1:flags=lanczos",
        "concat清單printf": r"printf\"file'%s'",
        "變速用-vf/-af": r"-vf\"?setpts=PTS/2",
        "奇數寬度錯誤訊息": r"notdivisibleby2",
    },
    "EhZ3WVx00ok": {
        "使用者名稱是Jack": r"Jack(?!y)",
        "示範起訖日期": r"2016/12/31",
        "總計四選項": r"僅開啟列.*僅開啟欄",
    },
    "R8B2rdGLUgU": {
        "取陣列每筆id": r"\.\[\]\.id",
        "取第一筆": r"\.\[0\]\.id",
        "select年齡條件": r"select\(\.age[<>]\d+\)",
        "陣列用.id的錯誤訊息": r"Cannotindexarraywith",
        "太空站API": r"open-notify\.org",
        "太空站經緯度": r"iss_position",
    },
}


def compact(text: str) -> str:
    return re.sub(r"\\\n|\s|`", "", text)


def main(out: str) -> None:
    rows = []
    for path in sorted((HERE / "skills").glob("*.md")):
        vid, mode, rep = path.stem[:11], *path.stem[12:].split("_")
        text = compact(path.read_text(encoding="utf-8"))
        rows += [(vid, mode, rep, name, int(bool(re.search(rx, text)))) for name, rx in FACTS.get(vid, {}).items()]
    with open(out, "w", encoding="utf-8", newline="") as fh:
        csv.writer(fh, lineterminator="\n").writerows([("video", "mode", "rep", "fact", "present"), *rows])
    for vid, facts in FACTS.items():
        for mode in ("cap", "frames", "framelist"):
            sub = [r for r in rows if r[0] == vid and r[1] == mode]
            miss = {f: sum(1 - r[4] for r in sub if r[3] == f) for f in facts}
            print(vid, mode, f"{sum(r[4] for r in sub)}/{len(sub)}", {k: v for k, v in miss.items() if v})


if __name__ == "__main__":
    import sys
    main(sys.argv[1])
