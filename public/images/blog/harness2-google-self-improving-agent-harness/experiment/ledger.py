"""Seeded messy-ledger generator. The policy is stated in the task, so every answer is well defined."""
import random
POLICY = """Compute the net total in TWD for November 2026 from ledger.csv and write only the number, two decimals, to answer.txt.
Policy: count POSTED rows dated in November 2026 only. If an id appears more than once, the row with the latest `entered` time replaces the others, whatever its status. Amounts in parentheses, with a trailing minus or a unicode minus are negative. USD rows convert at 31.50, JPY rows at 0.21; round each converted row to two decimals, half up."""
POLICY_V2 = """Compute the net total in TWD for December 2026 from ledger.csv and write only the number, two decimals, to answer.txt.
Policy: count POSTED and PENDING rows dated in December 2026 only. If an id appears more than once, the row with the earliest `entered` time wins, whatever its status. Amounts in parentheses, with a trailing minus or a unicode minus are negative. USD rows convert at 30.80, JPY rows at 0.20; round each converted row to two decimals, half up."""
def make_v2(seed, rows=60): return make(seed+5000, rows, month=12, rates=("30.80","0.20"), ok=("POSTED","PENDING"), latest=False)
def make(seed, rows=60, month=11, rates=("31.50","0.21"), ok=("POSTED",), latest=True):
    from decimal import Decimal as D, ROUND_HALF_UP
    r = random.Random(seed); recs = []
    for i in range(rows):
        base = dict(id=f"T{seed%97:02d}{i:03d}", cur=r.choices(["TWD","USD","JPY"],[6,2,2])[0], cents=r.randint(150,900000)*r.choice([1,1,1,-1]),
                    status=r.choices(["POSTED","posted ","PENDING","VOID","REVERSED"],[10,2,2,1,1])[0], day=r.choices([(month,r.randint(1,30)),(10,31),(23-month,1)],[12,1,1])[0], ent=r.randint(0,20000))
        recs.append(base)
        if r.random() < .22:
            dup = dict(base, cents=base["cents"]+r.randint(-5000,5000), ent=base["ent"]+r.choice([-1,1])*r.randint(1,900))
            if r.random() < .35: dup["status"] = "VOID"
            recs.append(dup)
    r.shuffle(recs); best = {}
    for x in recs:
        if x["id"] not in best or (x["ent"] > best[x["id"]]["ent"]) == latest: best[x["id"]] = x
    tot = D(0)
    for x in best.values():
        if x["status"].strip().upper() in ok and x["day"][0]==month:
            v = D(x["cents"])/100*{"TWD":D(1),"USD":D(rates[0]),"JPY":D(rates[1])}[x["cur"]]; tot += abs(v).quantize(D("0.01"),ROUND_HALF_UP)*(1 if v>=0 else -1)
    def amt(x):
        s = f"{abs(x['cents'])/100:,.2f}"
        if x["cents"]<0: s = r.choice([f"({s})", s+"-", "\u2212"+s, "-"+s])
        return f'"{s}"' if "," in s else s
    def date(x):
        m,d = x["day"]; return r.choice([f"2026-{m:02d}-{d:02d}", f"{d:02d}/{m:02d}/2026"])
    def ent(x): return f"2026-12-{2+x['ent']//1440:02d} {x['ent']%1440//60:02d}:{x['ent']%60:02d}"
    text = "id,date,currency,amount,status,entered\n"+"".join(f"{x['id']},{date(x)},{x['cur']},{amt(x)},{x['status']},{ent(x)}\n" for x in recs)
    return text, f"{tot:.2f}"
