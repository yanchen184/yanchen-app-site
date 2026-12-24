"""Build the deterministic fixture for the 10-task benchmark (seeded, so every reader gets the same bytes)."""
import json, random, subprocess, sys
from pathlib import Path
def build(d):
    d = Path(d); d.mkdir(parents=True, exist_ok=True); rng = random.Random(7); truth = {}
    w = lambda n, t: ((d/n).parent.mkdir(parents=True, exist_ok=True), (d/n).write_text(t, encoding="utf8", newline="\n"))
    # t1 log
    svcs, codes = ["auth","billing","search","mailer"], ["E101","E204","E317","E550"]; lines, n = [], {}
    for i in range(6000):
        lvl = rng.choices(["INFO","WARN","ERROR"],[88,8,4])[0]; s = rng.choices(svcs,[4,3,2,1])[0]; c = rng.choices(codes,[1,5,2,2])[0]
        lines.append(f"2026-12-01T{i//250:02d}:{i%60:02d}:00Z {lvl} {s} req={rng.getrandbits(48):012x} " + (f"code={c} upstream call failed after retries" if lvl=="ERROR" else "request handled in %d ms path=/v1/items/%d" % (rng.randint(3,900), rng.randint(1,9999))))
        if lvl=="ERROR": n[c] = n.get(c,0)+1
    w("logs/app.log","\n".join(lines)+"\n"); top = max(n, key=n.get); truth["log"] = [str(sum(n.values())), top]
    # t2 pytest
    bad = sorted(rng.sample(range(500),2))
    w("pricing.py","def total(qty):\n    price = qty * 7\n" + "".join(f"    if qty == {b}:\n        price += 1\n" for b in bad) + "    return price\n")
    w("tests/test_pricing.py","import pytest\nfrom pricing import total\n\n@pytest.mark.parametrize('qty', range(500))\ndef test_total(qty):\n    assert total(qty) == qty * 7\n")
    w("conftest.py",""); truth["pytest"] = [str(b) for b in bad]
    # t3 json
    orders = [{"id":i,"country":rng.choice(["TW","JP","US","DE"]),"status":rng.choice(["paid","refunded","open"]),"cents":rng.randint(100,99999),"note":"x"*rng.randint(20,80)} for i in range(3000)]
    w("data/orders.json",json.dumps(orders,indent=1)); truth["json"] = [str(sum(o["cents"] for o in orders if o["country"]=="TW" and o["status"]=="paid"))]
    # t4 rules review
    odd = sorted(rng.sample(range(400),3)); body = []
    for i in range(400):
        lim = rng.randint(10,999); real = lim+1 if i in odd else lim
        body.append(f'def rule_{i:03d}(value, context=None):\n    """Return True when value is at most {lim}."""\n    if value is None:\n        return False\n    return value <= {real}\n')
    w("rules.py","\n\n".join(body)); truth["review"] = [f"rule_{i:03d}" for i in odd]
    # t5 yaml
    ports = rng.sample(range(20000,60000),260); ports[200] = ports[31]
    w("deploy/services.yaml","services:\n"+"".join(f"  svc-{i:03d}:\n    image: registry.local/svc-{i:03d}:1.{i%9}\n    port: {p}\n    replicas: {i%4+1}\n    env:\n      LOG_LEVEL: info\n" for i,p in enumerate(ports))); truth["yaml"] = ["svc-031","svc-200"]
    # t6 html
    items = [(f"Item {i}", rng.randint(100,9000)) for i in range(900)]; m = max(items,key=lambda x:x[1])
    items = [(a,b) if a!=m[0] else (a,9999) for a,b in items]
    w("page.html","<html><body><table>"+"".join(f'<tr class="row" data-id="{i}"><td class="name">{a}</td><td class="price">{b}</td><td><a href="/buy/{i}">buy this product now</a></td></tr>\n' for i,(a,b) in enumerate(items))+"</table></body></html>"); truth["html"] = [m[0]]
    # t7 many small modules, one inconsistent constant
    k = rng.randrange(14)
    for i in range(14):
        w(f"modules/mod_{i:02d}.py", f"TIMEOUT_SECONDS = {45 if i==k else 30}\n\n" + "\n".join(f"def helper_{i}_{j}(x):\n    return (x + {j}) * TIMEOUT_SECONDS\n" for j in range(40)))
    truth["modules"] = [f"mod_{k:02d}"]
    # t8, t9, t10 small tasks
    w("small/slug.py","def slugify(text):\n    return text.lower().replace(' ', '-')\n"); truth["fix"] = []
    w("small/cache.py","class Cache:\n    def __init__(self, size=128):\n        self.size = size\n        self.items = {}\n\n    def put(self, key, value):\n        if len(self.items) >= self.size:\n            self.items.pop(next(iter(self.items)))\n        self.items[key] = value\n"); truth["explain"] = ["128","oldest|first|earliest|insertion"]
    w("small/config.ini","[server]\nhost = 0.0.0.0\nport = 8080\n\n[db]\npool = 12\n"); truth["ini"] = ["12"]
    g = lambda *a: subprocess.run(["git","-c","user.name=lab","-c","user.email=lab@example.invalid","-c","core.autocrlf=false",*a],cwd=d,check=True,capture_output=True)
    g("init","-q"); g("add","-A"); g("commit","-qm","fixture"); return truth
if __name__ == "__main__": print(json.dumps(build(sys.argv[1])))
