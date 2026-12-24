"""film.py all <資料夾>:讀 film.json,配音 → 排鏡頭 → 檢查 → 渲染 → 抽畫面。每步的秒數與問題寫進 steps.jsonl。"""
import asyncio, html, json, os, re, shutil, subprocess, sys, time
from pathlib import Path

HERE = Path(__file__).resolve().parent
GAP, HEAD, TAIL = 0.25, 0.3, 0.8
ENTITY = re.compile(r"<(script|style|animate|image|foreignObject)\b|\son\w+=|https?://(?!www\.w3\.org)", re.I)


class Problem(Exception):
    pass


def run(cmd, cwd=None):
    p = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, encoding="utf-8", errors="replace")
    return p.returncode, p.stdout + p.stderr


def seconds(path):
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)])[1])


def lum(c):
    v = [int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)]
    v = [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in v]
    return 0.2126 * v[0] + 0.7152 * v[1] + 0.0722 * v[2]


def rules(d):
    f = json.loads((d / "film.json").read_text(encoding="utf-8")); bad = []; c = f["colors"]
    a, b = sorted((lum(c["bg"]), lum(c["ink"])))
    if (b + 0.05) / (a + 0.05) < 4.5: bad.append("文字和背景對比低於 4.5:1")
    if not 4 <= len(f["scenes"]) <= 7: bad.append("鏡頭數要 4 到 7")
    for i, s in enumerate(f["scenes"], 1):
        if len(s["head"]) > 10: bad.append(f"第 {i} 鏡大標 {len(s['head'])} 字,上限 10")
        if not 8 <= len(s["line"]) <= 32: bad.append(f"第 {i} 鏡旁白 {len(s['line'])} 字,要 8 到 32")
        if ENTITY.search(s["svg"]): bad.append(f"第 {i} 鏡 SVG 有不允許的內容")
        if 'class="a"' not in s["svg"]: bad.append(f"第 {i} 鏡 SVG 沒有依序進場的 <g class=\"a\">")
        small = [n for n in re.findall(r'font-size="?([\d.]+)', s["svg"]) if float(n) < 40]
        if small: bad.append(f"第 {i} 鏡 SVG 有 {small[0]} 單位的小字,至少 40")
    if bad: raise Problem("\n".join(bad))


def tts(d):
    import edge_tts
    f = json.loads((d / "film.json").read_text(encoding="utf-8")); (d / "voice").mkdir(exist_ok=True)
    async def one(i, t): await edge_tts.Communicate(t, f.get("voice", "zh-TW-HsiaoChenNeural"), rate="+5%").save(str(d / f"voice/{i}.mp3"))
    async def every(): await asyncio.gather(*(one(i, s["line"]) for i, s in enumerate(f["scenes"])))
    asyncio.run(every())
    trim = "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse"
    marks, t, parts = [], HEAD, []
    for i in range(len(f["scenes"])):
        w = d / f"voice/{i}.wav"; code, out = run(["ffmpeg", "-y", "-v", "error", "-i", str(d / f"voice/{i}.mp3"), "-af", trim, "-ar", "48000", "-ac", "1", str(w)])
        if code: raise Problem(out)
        n = seconds(w); marks.append({"start": round(t, 3), "end": round(t + n, 3)}); parts.append((w, t)); t += n + GAP
    total = round(t - GAP + TAIL, 2)
    ins = sum((["-i", str(w)] for w, _ in parts), []); fl = ";".join(f"[{k}]adelay={int(s * 1000)}[d{k}]" for k, (_, s) in enumerate(parts))
    code, out = run(["ffmpeg", "-y", "-v", "error", *ins, "-filter_complex", fl + ";" + "".join(f"[d{k}]" for k in range(len(parts))) + f"amix=inputs={len(parts)}:normalize=0,loudnorm=I=-16:TP=-1.5,apad=whole_dur={total}[o]", "-map", "[o]", "-ar", "48000", str(d / "voice.wav")])
    if code: raise Problem(out)
    (d / "timings.json").write_text(json.dumps({"total": total, "marks": marks}), encoding="utf-8")


def wrap(t, n=13):
    """字幕只在標點後換行。"""
    rows, cur = [], ""
    for seg in re.findall(r"[^，。？！、：；]+[，。？！、：；]?", t):
        if cur and len(cur + seg) > n: rows.append(cur); cur = seg
        else: cur += seg
    return "<br>".join(html.escape(r) for r in rows + [cur])


def build(d):
    f = json.loads((d / "film.json").read_text(encoding="utf-8")); T = json.loads((d / "timings.json").read_text()); c = f["colors"]
    p = d / "project"; (p / "assets").mkdir(parents=True, exist_ok=True)
    shutil.copy(d / "voice.wav", p / "assets/voice.wav"); shutil.copy(HERE / "font.ttf", p / "assets/font.ttf")
    cut = [0.0] + [round(m["start"] - GAP / 2, 3) for m in T["marks"][1:]] + [T["total"]]; body, js = [], []
    for i, s in enumerate(f["scenes"]):
        a, n = cut[i], round(cut[i + 1] - cut[i], 3); tag = f'data-start="{a}" data-duration="{n}"'
        body.append(f'<section id="s{i}" class="clip scene" {tag} data-track-index="0"><h1 id="h{i}">{html.escape(s["head"])}</h1><div class="art" id="art{i}">{s["svg"]}</div><p class="cap">{wrap(s["line"])}</p></section>')
        js.append(f'enter({i},{a},{n});')
    (p / "index.html").write_text(f'''<!doctype html><html lang="zh-Hant" data-resolution="portrait"><head><meta charset="UTF-8"><meta name="viewport" content="width=1080, height=1920">
<script src="https://cdn.jsdelivr.net/npm/gsap@3.15.0/dist/gsap.min.js"></script><style>
@font-face{{font-family:Film;src:url(assets/font.ttf);font-weight:100 900}}
*{{margin:0;padding:0;box-sizing:border-box}}html,body{{width:1080px;height:1920px;overflow:hidden;background:{c["bg"]}}}
#root{{position:relative;width:1080px;height:1920px;font-family:Film;color:{c["ink"]};background:{c["bg"]}}}
.scene{{position:absolute;inset:0}}h1{{position:absolute;top:190px;left:70px;right:70px;text-align:center;font-size:104px;line-height:1.15;font-weight:800;letter-spacing:-.02em}}
.art{{position:absolute;top:440px;left:120px;width:840px;height:840px}}.art svg{{width:100%;height:100%;overflow:visible}}.art text{{font-family:Film}}
.cap{{position:absolute;left:70px;right:70px;top:1350px;text-align:center;font-size:60px;line-height:1.4;font-weight:600}}
</style></head><body><div id="root" data-composition-id="main" data-start="0" data-duration="{T["total"]}" data-width="1080" data-height="1920">
{chr(10).join(body)}
<audio id="vo" data-start="0" data-duration="{T["total"]}" data-track-index="9" src="assets/voice.wav"></audio></div>
<script>window.__timelines=window.__timelines||{{}};const tl=gsap.timeline({{paused:true}});
function enter(i,a,n){{tl.fromTo("#h"+i,{{y:36,opacity:0}},{{y:0,opacity:1,duration:.35,ease:"power3.out"}},a+.02);
const g=[...document.querySelectorAll("#art"+i+" .a")],step=Math.min(.45,(n-1)/Math.max(1,g.length));
g.forEach((e,k)=>tl.fromTo(e,{{opacity:0,y:26}},{{opacity:1,y:0,duration:.4,ease:"power3.out"}},a+.12+k*step));
document.querySelectorAll("#art"+i+" [data-move]").forEach(e=>{{const m=e.dataset.move,r=Math.max(1,Math.floor(n/.8)),o={{duration:.8,repeat:r-1,yoyo:true,ease:"sine.inOut"}};
if(m=="spin")tl.fromTo(e,{{rotation:0}},{{rotation:360,transformOrigin:"50% 50%",duration:n,ease:"none"}},a);
else if(m=="float")tl.fromTo(e,{{x:0}},{{x:14,...o}},a);else tl.fromTo(e,{{scale:1}},{{scale:1.06,transformOrigin:"50% 50%",...o}},a)}})}}
{"".join(js)}window.__timelines["main"]=tl;tl.seek(0);</script></body></html>''', encoding="utf-8")


def cli():
    for base in (Path.cwd(), *Path.cwd().parents, *HERE.parents):
        p = base / "node_modules/.bin" / ("hyperframes.cmd" if os.name == "nt" else "hyperframes")
        if p.exists(): return str(p)
    raise Problem("找不到 hyperframes,先在工作目錄執行 npm i hyperframes")


def check(d):
    code, out = run([cli(), "check"], cwd=d / "project"); (d / "check.md").write_text(out, encoding="utf-8")
    if code: raise Problem("\n".join(l for l in out.splitlines() if re.search(r"error|✗|✖|contrast|overflow|fail", l, re.I))[:1800] or out[-1500:])


def render(d):
    code, out = run([cli(), "render", "-o", str((d / "film.mp4").resolve())], cwd=d / "project")
    if code or not (d / "film.mp4").exists(): raise Problem(out[-1500:])


def sheet(d):
    from PIL import Image
    T = json.loads((d / "timings.json").read_text()); ims = []
    for i, m in enumerate(T["marks"]):
        q = d / f"voice/f{i}.png"; run(["ffmpeg", "-y", "-v", "error", "-ss", str(max(m["start"], m["end"] - 0.15)), "-i", str(d / "film.mp4"), "-frames:v", "1", "-vf", "scale=360:-1", str(q)]); ims.append(Image.open(q).convert("RGB"))
    out = Image.new("RGB", (370 * len(ims) - 10, 640), "#888")
    for i, im in enumerate(ims): out.paste(im, (370 * i, 0))
    out.save(d / "sheet.png")


def main():
    d = Path(sys.argv[2]).resolve(); log = d / "steps.jsonl"
    for step in (rules, tts, build, check, render, sheet):
        t = time.time(); err = ""
        try: step(d)
        except Problem as e: err = str(e)
        except (KeyError, json.JSONDecodeError) as e: err = f"film.json 格式錯誤:{e!r}"
        with log.open("a", encoding="utf-8") as h: h.write(json.dumps({"step": step.__name__, "start": round(t, 2), "sec": round(time.time() - t, 2), "error": err}, ensure_ascii=False) + "\n")
        print(f"{step.__name__}: {'失敗' if err else 'OK'} {time.time() - t:.1f}s")
        if err: print(err); sys.exit(1)
    print("完成:", d / "film.mp4")


if __name__ == "__main__": main()
