"""Draw a fixed stratified sample from OWASP Benchmark for Python: 10 categories x (3 vulnerable + 3 safe)."""
import csv, json, random, shutil, subprocess, sys
from pathlib import Path
SRC, OUT = Path(sys.argv[1]), Path(sys.argv[2])
CATS = ["cmdi","codeinj","deserialization","hash","ldapi","pathtraver","sqli","xpathi","xss","xxe"]
rows = [r for r in csv.reader(open(SRC/"expectedresults-0.1.csv", encoding="utf8")) if r and r[0].startswith("BenchmarkTest")]
rng = random.Random(20261224)
picked = []
for c in CATS:
    for truth in ("true","false"):
        pool = sorted(r[0] for r in rows if r[1]==c and r[2]==truth)
        picked += [(n,c,truth=="true") for n in rng.sample(pool,3)]
rng.shuffle(picked)
(OUT/"testcode").mkdir(parents=True, exist_ok=True)
for n,_,_ in picked: shutil.copy(SRC/"testcode"/f"{n}.py", OUT/"testcode")
shutil.copytree(SRC/"helpers", OUT/"helpers", dirs_exist_ok=True)
Path("sample_truth.json").write_text(json.dumps([{"file":n,"cat":c,"vuln":v} for n,c,v in picked], indent=1))
print(len(picked))
