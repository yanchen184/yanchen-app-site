import json,urllib.request,urllib.parse,concurrent.futures as cf
P="@base-ui/react @base-ui-components/react cmdk sonner input-otp leva motion framer-motion @number-flow/react torph cobe satori shiki liveline recharts @dnd-kit/core @dnd-kit/react react-virtuoso zustand clsx class-variance-authority cva next-themes vaul react-window @tanstack/react-virtual react-hot-toast @radix-ui/react-dialog".split()
def g(u): return json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'npm-stats-script'}),timeout=60))
def one(n):
    q=urllib.parse.quote(n,safe='@'); m=g('https://registry.npmjs.org/'+q); v=m['dist-tags']['latest']; x=m['versions'][v]
    try: d=g('https://api.npmjs.org/downloads/point/last-week/'+n)
    except Exception as e: d={'downloads':None}
    return dict(name=n,version=v,published=m['time'][v][:10],weekly=d['downloads'],week=d.get('start','')+'~'+d.get('end',''),license=x.get('license'),react_peer=(x.get('peerDependencies') or {}).get('react',''),deprecated=x.get('deprecated',''),deps=len(x.get('dependencies') or {}),unpacked=x['dist'].get('unpackedSize'))
with cf.ThreadPoolExecutor(4) as e: R=list(e.map(one,P))
json.dump(R,open('npm.json','w'),ensure_ascii=False,indent=1)
for r in R: print(r['name'],r['version'],r['published'],r['weekly'],r['react_peer'][:34],r['deprecated'][:50],sep=' | ')
print(R[0]['week'])
