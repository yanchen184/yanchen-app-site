import json,time,urllib.request,concurrent.futures as cf,statistics,sys
N=int(sys.argv[1]);C=int(sys.argv[2])
def hit(i):
    t=time.perf_counter()
    r=urllib.request.urlopen(urllib.request.Request('http://localhost:5679/webhook/bench',data=json.dumps({'n':i}).encode(),headers={'Content-Type':'application/json'}),timeout=60)
    ok=json.loads(r.read())['ok']; return ok,(time.perf_counter()-t)*1000
t0=time.perf_counter()
with cf.ThreadPoolExecutor(C) as ex: res=list(ex.map(hit,range(N)))
el=time.perf_counter()-t0; lat=sorted(x[1] for x in res)
print(f"N={N} C={C} ok={sum(1 for x in res if x[0])} total={el:.1f}s rps={N/el:.1f} p50={statistics.median(lat):.0f}ms p95={lat[int(.95*N)]:.0f}ms max={lat[-1]:.0f}ms")
