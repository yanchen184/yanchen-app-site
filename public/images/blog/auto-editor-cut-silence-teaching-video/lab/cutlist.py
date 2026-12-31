"""先列出要剪哪些段落，確認後才輸出影片。原檔不會被改，已存在的檔案不會被蓋掉。

  python cutlist.py 影片.mp4                       列出清單，存成 影片_剪輯清單.csv
  python cutlist.py --render 影片_剪輯清單.csv       照清單輸出 影片_剪好.mp4

需要 auto-editor 31 以上。找不到時用 --auto-editor 指定執行檔位置。
"""
import argparse, csv, json, shutil, subprocess, sys, tempfile
from fractions import Fraction
from pathlib import Path

CUT_SPEED = 99999.0  # v1 清單用這個速度代表剪掉
HEAD = ["編號", "動作", "開始秒", "結束秒", "長度", "最大音量%", "提醒"]


def fail(msg):
    sys.exit(f"停止：{msg}")


def find_exe(given):
    here = Path(__file__).resolve().parent
    for c in ([given] if given else ["auto-editor", str(here / "auto-editor.exe"), str(here / "auto-editor")]):
        found = shutil.which(c)
        if found:
            return str(Path(found).resolve())
    fail("找不到 auto-editor。把 auto-editor.exe 放在這支程式旁邊，或用 --auto-editor 指定位置。")


def call(exe, *args):
    r = subprocess.run([exe, *map(str, args)], capture_output=True, text=True, encoding="utf-8", errors="replace")
    if r.returncode:
        text = (r.stdout + r.stderr).replace("\x1b[?25h", "").strip()
        fail("auto-editor 沒有完成：" + (text.splitlines()[-1].strip() if text else "沒有訊息"))
    return r.stdout


def free_name(path):
    n, p = 2, path
    while p.exists():
        p = path.with_name(f"{path.stem}_{n}{path.suffix}")
        n += 1
    return p


def clock(sec):
    return f"{int(sec // 60)}:{sec % 60:05.2f}"


def read_levels(exe, video, method, fps):
    rows = call(exe, "levels", video, "--edit", method, "-tb", fps).splitlines()
    return [float(x) for x in rows[rows.index("@start") + 1:] if x.strip() and not x.startswith("@")]


def longest_run(values, limit):
    best = now = 0
    for v in values:
        now = now + 1 if v > limit else 0
        best = max(best, now)
    return best


def make_list(exe, video, a):
    method = "motion" if a.motion else "audio"
    limit = a.threshold if a.threshold is not None else (1.0 if a.motion else 4.0)
    with tempfile.TemporaryDirectory() as d:
        v1 = Path(d) / "list.v1"
        call(exe, video, "--edit", f"{method}:{limit}%", "--margin", a.margin, *(["-tb", a.fps] if a.fps else []), "--export", "v1", "-o", v1)
        data = json.loads(v1.read_text(encoding="utf-8"))
    fps = Fraction(data["timebase"])
    total = data["chunks"][-1][1]
    level = read_levels(exe, video, method, data["timebase"])
    quiet = sorted(level)[len(level) // 10] * 100
    rows = []
    for s, e, speed in data["chunks"]:
        if speed != CUT_SPEED:
            continue
        part = [x * 100 for x in level[s:e]]
        note = ""
        if not a.motion and longest_run(part, max(quiet * 3, 0.5)) >= fps * 3 / 10:
            note = "有聲音，先聽再決定"
        rows.append([len(rows) + 1, "剪", f"{float(s / fps):.2f}", f"{float(e / fps):.2f}", f"{float((e - s) / fps):.2f}", f"{max(part, default=0):.1f}", note])

    out = free_name(video.with_name(video.stem + "_剪輯清單.csv"))
    with open(out, "x", encoding="utf-8-sig", newline="") as f:
        w = csv.writer(f)
        w.writerow(["影片", str(video), "每秒格數", data["timebase"], "總格數", total])
        w.writerow(HEAD)
        w.writerows(rows)

    cut = sum(float(r[4]) for r in rows)
    full = float(total / fps)
    print(f"影片 {clock(full)}，準備剪掉 {len(rows)} 段、共 {cut:.1f} 秒，剩 {clock(full - cut)}\n")
    for r in rows:
        print(f"{r[0]:>4}  {clock(float(r[2]))} → {clock(float(r[3]))}  {r[4]:>6} 秒  最大{'變化' if a.motion else '音量'} {r[5]}%  {r[6]}")
    if not a.motion and quiet >= limit * 0.7:
        print(f"\n注意：最安靜的地方也有 {quiet:.1f}% 音量，門檻 {limit:g}% 太低，停頓會剪不掉。試試 --threshold {quiet * 2:.0f}")
    print(f"\n清單：{out}\n不想剪的，把「剪」改成「留」；要多剪的，在最下面加一行，填動作、開始秒、結束秒。")
    print(f'確認後執行：python cutlist.py --render "{out}"')


def render(exe, sheet, a):
    raw = sheet.read_bytes()
    try:
        text = raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        text = raw.decode("cp950")
    table = list(csv.reader(text.splitlines()))
    if len(table) < 2 or table[0][0] != "影片":
        fail("這不是 cutlist.py 產生的清單。")
    video, fps, total = Path(table[0][1]), Fraction(table[0][3]), int(table[0][5])
    if not video.is_file():
        fail(f"找不到原片 {video}")
    keep = [True] * total
    for n, row in enumerate(table[2:], 3):
        cells = [c.strip() for c in row] + [""] * 4
        if not any(cells):
            continue
        try:
            s, e = float(cells[2]), float(cells[3])
        except ValueError:
            fail(f"清單第 {n} 行的開始秒或結束秒不是數字。")
        if cells[1] not in ("剪", "留") or not 0 <= s < e:
            fail(f"清單第 {n} 行有問題：動作只能填「剪」或「留」，開始秒要小於結束秒。")
        for i in range(round(s * fps), min(total, round(e * fps))):
            keep[i] = cells[1] == "留"
    if not any(keep):
        fail("整支影片都會被剪掉，沒有東西可以輸出。")
    chunks, start = [], 0
    for i in range(1, total + 1):
        if i == total or keep[i] != keep[start]:
            chunks.append([start, i, 1.0 if keep[start] else CUT_SPEED])
            start = i
    suffix = {"premiere": ".xml", "resolve": ".fcpxml", "final-cut-pro": ".fcpxml", "shotcut": ".mlt", "kdenlive": ".kdenlive"}.get(a.export, video.suffix)
    out = free_name(video.with_name(video.stem + "_剪好" + suffix))
    with tempfile.TemporaryDirectory() as d:
        v1 = Path(d) / "list.v1"
        v1.write_text(json.dumps({"version": "1", "source": str(video), "timebase": table[0][3], "chunks": chunks}), encoding="utf-8")
        call(exe, v1, *(["--export", a.export] if a.export else []), "-o", out)
    if not out.is_file():
        fail("沒有產生輸出檔。")
    print(f"完成：{out}\n預計長度 {clock(float(sum(keep) / fps))}，原片沒有更動。")


def main():
    for s in (sys.stdout, sys.stderr):
        s.reconfigure(encoding="utf-8")
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("file", type=Path)
    p.add_argument("--render", action="store_true", help="照清單輸出")
    p.add_argument("--threshold", type=float, help="門檻百分比，聲音預設 4，畫面預設 1")
    p.add_argument("--margin", default="0.2s", help="每段前後多留多久，例如 0.2s 或 0.1s,0.3s")
    p.add_argument("--fps", type=int, help="每秒格數，手機錄的影片填 30，避免聲音和畫面對不準")
    p.add_argument("--motion", action="store_true", help="看畫面動靜，不看聲音")
    p.add_argument("--export", choices=["premiere", "resolve", "final-cut-pro", "shotcut", "kdenlive"], help="輸出剪輯軟體的專案檔")
    p.add_argument("--auto-editor", help="auto-editor 執行檔位置")
    a = p.parse_args()
    f = a.file.resolve()
    if not f.is_file():
        fail(f"找不到檔案 {f}")
    exe = find_exe(a.auto_editor)
    render(exe, f, a) if a.render else make_list(exe, f, a)


if __name__ == "__main__":
    main()
