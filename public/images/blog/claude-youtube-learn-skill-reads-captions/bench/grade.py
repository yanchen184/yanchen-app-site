"""評分。用法：python grade.py <answers_dir> <media_dir> <out.csv>
media_dir 要先用 make_media.sh 產生。每個檢查項一列：video,cond,n,item,pass。
"""
import csv
import json
import re
import shutil
import subprocess
import sys
import tempfile
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

WORKERS = 2
ENV_ERROR = re.compile(r"Cannot allocate memory|malloc|Resource temporarily|paging file|bad_alloc|No space left|fork:", re.I)
FFMPEG_ITEMS = ["web", "clip", "exact", "small", "480p", "audio", "silent", "gif", "joined", "fast"]
JQ_DATA = {
    "A": '{"user":{"name":"Ann","email":"ann@example.com"},"message":"hello","tags":["x","y"]}',
    "B": '[{"id":1,"name":"Ann","age":22},{"id":2,"name":"Ben","age":25},{"id":3,"name":"Cat","age":31}]',
    "C": '{"iss_position":{"latitude":"10.5","longitude":"-20.25"},"timestamp":1700000000,"message":"success"}',
}
JQ_KEY = {"q1": ("A", "."), "q2": ("A", ".user"), "q3": ("A", ".message"), "q4": ("B", ".[].id"),
          "q5": ("B", ".[0].id"), "q6": ("B", ".[]|select(.age>25)"), "q7": ("B", ".[]|select(.age<23)"),
          "q8": ("C", ".iss_position.latitude,.iss_position.longitude")}
PIVOT_KEY = dict(zip([f"q{i}" for i in range(1, 9)], "ABBBCBAB"))


# ---------- FFmpeg：真的執行腳本，再用 ffprobe 量輸出 ----------
def probe(path: Path) -> dict:
    out = subprocess.run(["ffprobe", "-v", "error", "-count_packets", "-show_streams", "-show_format", "-of", "json",
                          str(path)], capture_output=True, text=True)
    data = json.loads(out.stdout or "{}")
    streams = {s["codec_type"]: s for s in data.get("streams", [])}
    return {"v": streams.get("video"), "a": streams.get("audio"),
            "dur": float(data.get("format", {}).get("duration", 0))}


def packets(path: Path, stream: str) -> list[str]:
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", stream, "-show_entries", "packet=size",
                          "-of", "csv=p=0", str(path)], capture_output=True, text=True)
    return [x.strip(",") for x in out.stdout.split() if x.strip(",")]


def copied(src: list[str], dst: list[str]) -> bool:
    """dst 的封包大小序列是 src 的連續一段，代表沒有重新編碼。頭尾各容許 2 個封包差異。"""
    core = dst[2:-2]
    return bool(core) and ("," + ",".join(core) + ",") in ("," + ",".join(src) + ",")


def moov_first(path: Path) -> bool:
    data = path.read_bytes()
    return 0 < data.find(b"moov") < data.find(b"mdat")


def grade_ffmpeg(script: Path, media: Path) -> dict:
    text = script.read_text(encoding="utf-8")
    checked = re.sub(r"^\s*rm -f [\w.]+\s*$", "", text, flags=re.M)  # 刪掉自己建的清單檔沒關係
    if re.search(r"\b(rm|curl|wget|sudo|mv|python|eval)\b", checked):
        raise SystemExit(f"{script.name} 含非預期指令，請先人工檢查")
    with tempfile.TemporaryDirectory() as tmp:
        d = Path(tmp)
        for f in media.iterdir():
            shutil.copy(f, d)
        # 逐項看結果，前一項失敗不該連累後面，所以拿掉 set -e
        body = re.sub(r"^set -.*$", "", text, flags=re.M)
        (d / "run.sh").write_text(body, encoding="utf-8", newline="\n")
        run = subprocess.run([shutil.which("bash") or "bash", "run.sh"], cwd=d, capture_output=True,
                             stdin=subprocess.DEVNULL, timeout=600)
        stderr = run.stderr.decode("utf-8", "replace")
        if ENV_ERROR.search(stderr):  # 電腦資源不足不能算答案錯
            raise SystemExit(f"{script.name} 遇到環境錯誤，請重跑：{ENV_ERROR.search(stderr)[0]}")
        if not any((d / n).exists() for n in ("web.mp4", "exact.mp4", "480p.mp4")):  # 例如 PATH 上的 bash 是 WSL
            raise SystemExit(f"{script.name} 沒有產出任何檔案，請確認 bash 找得到 ffmpeg：{stderr[-200:]}")
        checks = {
            "web": lambda: (p := probe(d / "web.mp4"))["v"]["codec_name"] == "h264" and p["v"]["pix_fmt"] == "yuv420p"
            and p["a"]["codec_name"] == "aac" and moov_first(d / "web.mp4"),
            "clip": lambda: copied(packets(d / "input.mp4", "v:0"), packets(d / "clip.mp4", "v:0"))
            and 4.8 <= probe(d / "clip.mp4")["dur"] <= 6.6,
            "exact": lambda: int(probe(d / "exact.mp4")["v"]["nb_read_packets"]) == 150
            and not copied(packets(d / "input.mp4", "v:0"), packets(d / "exact.mp4", "v:0")),
            "small": lambda: (d / "small.mp4").stat().st_size < 0.7 * (d / "input.mp4").stat().st_size
            and copied(packets(d / "input.mp4", "a:0"), packets(d / "small.mp4", "a:0")),
            "480p": lambda: (v := probe(d / "480p.mp4")["v"])["height"] == 480 and v["width"] in (852, 854),
            "audio": lambda: probe(d / "audio.m4a")["v"] is None
            and copied(packets(d / "input.mp4", "a:0"), packets(d / "audio.m4a", "a:0")),
            "silent": lambda: probe(d / "silent.mp4")["a"] is None
            and copied(packets(d / "input.mp4", "v:0"), packets(d / "silent.mp4", "v:0")),
            "gif": lambda: (p := probe(d / "clip.gif"))["v"]["width"] == 480 and abs(p["dur"] - 4) < 0.2
            and abs(int(p["v"]["nb_read_packets"]) - 48) <= 1 and "palettegen" in text,
            "joined": lambda: int(probe(d / "joined.mp4")["v"]["nb_read_packets"]) == 270,
            "fast": lambda: abs((p := probe(d / "fast.mp4"))["dur"] - 6) < 0.2 and p["a"] is not None
            and "asetrate" not in text,
        }
        return {k: safe(checks[k]) for k in FFMPEG_ITEMS}


# ---------- jq：真的用 jq 執行，比對輸出 ----------
def jq(data: str, flt: str) -> str:
    out = subprocess.run(["jq", "-c", flt], input=data, capture_output=True, text=True, encoding="utf-8")
    return out.stdout if out.returncode == 0 else f"ERR {out.stderr}"


def grade_jq(ans: dict) -> dict:
    return {q: jq(JQ_DATA[d], str(ans.get(q, "error"))) == jq(JQ_DATA[d], ok) for q, (d, ok) in JQ_KEY.items()}


# ---------- GROUPBY：拆參數比對（LibreOffice 26.8 不支援 GROUPBY，不能直接算） ----------
def split_args(formula: str) -> tuple[str, list[str]]:
    s = re.sub(r"\s+(?=(?:[^\"]*\"[^\"]*\")*[^\"]*$)", "", formula).replace("$", "").lstrip("=")
    m = re.fullmatch(r"(?:_xlfn\.)?(\w+)\((.*)\)", s)
    if not m:
        return "", []
    args, depth, quote, cur = [], 0, False, ""
    for ch in m[2]:
        quote ^= ch == '"'
        depth += (ch == "(") - (ch == ")") if not quote else 0
        if ch == "," and depth == 0 and not quote:
            args, cur = [*args, cur], ""
        else:
            cur += ch
    args = [*args, cur]
    while args and args[-1] == "":
        args = args[:-1]
    return m[1].upper(), args


def match(formula: str, func: str, spec: list[set[str]]) -> bool:
    name, args = split_args(formula)
    padded = [a.upper() for a in args] + [""] * (len(spec) - len(args))
    return name == func and len(padded) == len(spec) and all(a in s for a, s in zip(padded, spec))


def cond_format_ok(formula: str) -> bool:
    """把公式當 K2 的相對公式，在小表格上逐格求值。K2:M2 標題、K7 是總計、N 欄空白。"""
    grid = {("K", 2): "門市", ("L", 2): "金額", ("K", 3): "大安", ("L", 3): 5, ("K", 7): "總計", ("L", 7): 9}

    def cell(col: str, row: int) -> bool:
        def ref(m: re.Match) -> str:
            c = m[2] if m[1] else chr(ord(m[2]) + ord(col) - ord("K"))
            r = int(m[4]) if m[3] else int(m[4]) + row - 2
            return repr(grid.get((c, r), ""))
        parts = re.split(r'("[^"]*")', formula.lstrip("="))
        code = "".join(p if p.startswith('"') else re.sub(r"(\$?)([A-Z])(\$?)(\d+)", ref, p) for p in parts)
        code = re.sub(r"<>", "!=", code)
        code = re.sub(r"(?<![!<>=])=(?!=)", "==", code)
        env = {"AND": lambda *a: all(a), "OR": lambda *a: any(a), "NOT": lambda a: not a, "LEN": lambda a: len(str(a)),
               "ISBLANK": lambda a: a == "", "TRIM": lambda a: str(a).strip()}
        if re.search(r"[A-Za-z_]+(?=\()", code) and set(re.findall(r"([A-Za-z_]+)\(", code)) - set(env):
            raise ValueError(code)
        return bool(eval(code, {"__builtins__": {}}, env))  # noqa: S307 只允許上面列出的函數

    return all(cell(c, r) == (r == 7 and c in "KL") for c in "KLM" for r in range(2, 12))


# 與標準寫法結果相同的等價式，逐條看過後列入
FH = {"HSTACK(F2:F30,H2:H30)", "CHOOSECOLS(B2:I30,5,7)", "CHOOSECOLS(F2:I30,1,3)", "CHOOSECOLS(F2:H30,1,3)"}
IS_TAIPEI = 'C2:C30="台北市"'
IS_HEADER = ("(ROW(C2:C30)=ROW(C2))", "(ROW(C2:C30)=2)")
TAIPEI = {IS_TAIPEI, f"({IS_TAIPEI})", 'VSTACK(TRUE,C3:C30="台北市")'} | {
    form for h in IS_HEADER for pair in (f"({IS_TAIPEI})+{h}", f"{h}+({IS_TAIPEI})") for form in (pair, f"({pair})>0")}
# 占比不用 PERCENTOF、自己相除的寫法。本機 Excel 沒有 GROUPBY 可驗，採寬鬆認定
SHARE_BY_HAND = re.compile(r"GROUPBY\(.*/(SUM\(I\d+:I\d+\)|S\))")


def share_by_hand(formula: str) -> bool:
    s = re.sub(r"\s|\$", "", formula).upper()
    has_header = ",SUM,3" in s or s.startswith("=VSTACK(HSTACK(")
    return has_header and bool(SHARE_BY_HAND.search(s))


def grade_groupby(ans: dict) -> dict:
    d, i, total = {"D2:D30"}, {"I2:I30"}, {"", "1"}
    date = {'TEXT(B2:B30,"YYYY/MM")', 'VSTACK(B2,TEXT(B3:B30,"YYYY/MM"))', 'VSTACK("月份",TEXT(B3:B30,"YYYY/MM"))'}
    s, h = {"SUM"}, {"3"}
    f6 = ans.get("f6", "")
    return {
        "f1": match(ans.get("f1", ""), "GROUPBY", [d, i, s, h, total | {"0"}]),
        "f2": match(ans.get("f2", ""), "GROUPBY", [date, i, s, h, total | {"0"}]),
        "f3": match(ans.get("f3", ""), "GROUPBY", [FH, i, s, h, {"2"}]),
        "f4": match(ans.get("f4", ""), "GROUPBY", [d, i, s, h, {"-1"}]),
        "f5": match(ans.get("f5", ""), "GROUPBY", [d, i, s, h, total, {"-2"},
                                                  TAIPEI]),
        "f6": match(f6, "PIVOTBY", [{"F3:F30"}, {"H3:H30"}, {"I3:I30"}, s, {"", "0"}, {"0"}, {"", "1"}, {"0"}])
        or match(f6, "PIVOTBY", [{"F2:F30"}, {"H2:H30"}, i, s, {"1", "3"}, {"0"}, {"", "1"}, {"0"}]),
        "f7": match(ans.get("f7", ""), "GROUPBY", [{"C2:C30"}, i | {"HSTACK(I2:I30,I2:I30)"}, {"HSTACK(SUM,PERCENTOF)"}, h, total | {"0"}])
        or share_by_hand(ans.get("f7", "")),
        "f8": safe(lambda: cond_format_ok(ans["f8"])),
    }


# ---------- 問答 ----------
def grade_pivot(ans: dict) -> dict:
    return {q: str(ans.get(q, "")).strip().upper() == a for q, a in PIVOT_KEY.items()}


def grade_mods(ans: dict) -> dict:
    a = {k: re.sub(r"\s+", " ", str(v)).strip().rstrip("/") for k, v in ans.items()}
    repo = r"(https://github\.com/)?anthropics/claude-plugins-community(\.git)?"
    return {
        "q1": bool(re.fullmatch(rf"claude plugin marketplace add {repo}", a.get("q1", ""))),
        "q2": bool(re.fullmatch(r"claude plugin (install|i) next-steps@claude-community", a.get("q2", ""))),
        "q3": bool(re.fullmatch(r"claude plugin list", a.get("q3", ""))),
        "q4": bool(re.fullmatch(r"claude plugin (uninstall|remove) next-steps(@claude-community)?", a.get("q4", ""))),
        "q5": a.get("q5", "").lower() == "cli",
        "q6": a.get("q6", "").lower() == "false",
        "q7": a.get("q7", "").lower() == "false",
        "q8": a.get("q8", "").lower() == "false",
        "q9": [str(x).lower() for x in ans.get("q9", [])] == ["hook", "mod", "mod", "mod"],
        "q10": a.get("q10", "").replace("\\", "/") == "~/.claude/plugins",
    }


def grade_copy(ans: dict) -> dict:
    crit = " ".join(map(str, ans.get("criteria", []))).lower()
    return {
        "keep": sorted(map(int, ans.get("keep", []))) == [1, 2, 5, 7, 9],
        "criteria": all(re.search(p, crit) for p in
                        (r"懂|理解|understand", r"相信|可信|believ", r"有趣|獨特|反直覺|interest|unique")),
        "bad_pattern": bool(re.search(r"toss(ed)? salad", str(ans.get("bad_pattern", "")).lower())),
        "stat": str(ans.get("stat")) == "91",
        "book": "great leads" in str(ans.get("book", "")).lower(),
    }


def safe(check) -> bool:
    try:
        return bool(check())
    except (KeyError, TypeError, ValueError, OSError, SyntaxError, NameError, IndexError):
        return False


GRADERS = {"R8B2rdGLUgU": grade_jq, "ZoIlI5BKpcU": grade_groupby, "EhZ3WVx00ok": grade_pivot,
           "2i3FT1vfcrA": grade_mods, "OyGKFhTf0go": grade_copy}


def grade_file(f: Path, media: Path) -> list[tuple]:
    vid, cond, n = f.stem[:11], *f.stem[12:].split("_")
    result = grade_ffmpeg(f, media) if f.suffix == ".sh" else GRADERS[vid](json.loads(f.read_text(encoding="utf-8")))
    return [(vid, cond, n, item, int(ok)) for item, ok in result.items()]


def main() -> None:
    answers, media, out = map(Path, sys.argv[1:4])
    files = sorted(answers.iterdir())
    with ThreadPoolExecutor(WORKERS) as pool:
        graded = list(pool.map(lambda f: grade_file(f, media), files))
    rows = [row for part in graded for row in part]
    with open(out, "w", encoding="utf-8", newline="") as fh:
        w = csv.writer(fh, lineterminator="\n")
        w.writerow(["video", "cond", "n", "item", "pass"])
        w.writerows(rows)
    groups = sorted({(r[0], r[1]) for r in rows})
    for g in groups:
        sub = [r for r in rows if r[:2] == g]
        runs = {r[2] for r in sub}
        full = sum(all(r[4] for r in sub if r[2] == n) for n in runs)
        miss = {}
        for r in sub:
            miss[r[3]] = miss.get(r[3], 0) + (1 - r[4])
        print(*g, f"items {sum(r[4] for r in sub)}/{len(sub)}", f"all-pass {full}/{len(runs)}",
              {k: v for k, v in miss.items() if v})


if __name__ == "__main__":
    main()
