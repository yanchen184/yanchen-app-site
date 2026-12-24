"""python mcpcall.py <場景> <工具> <args.json|-> [錯誤分類備註]：走 stdio MCP 呼叫一次並把結果寫進 runs/<場景>.jsonl"""
import sys,json,subprocess,time,os,base64
R='./'; os.makedirs(R+'runs',exist_ok=True)
sc,tool,arg=sys.argv[1:4]; note=sys.argv[4] if len(sys.argv)>4 else ''
if arg=='-': A={}
elif arg.endswith('.py'): A={'code':open(arg,encoding='utf-8').read()}
else: A=json.loads(open(arg,encoding='utf-8').read() if os.path.exists(arg) else arg)
env=dict(os.environ,DISABLE_TELEMETRY='true',PYTHONUTF8='1')
p=subprocess.Popen(['uvx','--from','mcp-for-blender==2.7.0','mcp-for-blender'],stdin=subprocess.PIPE,stdout=subprocess.PIPE,stderr=open(R+'runs/server.err','ab'),env=env)
def send(o): p.stdin.write((json.dumps(o)+'\n').encode()); p.stdin.flush()
def recv(i):
    while True:
        l=p.stdout.readline()
        if not l: raise SystemExit('server closed')
        o=json.loads(l)
        if o.get('id')==i and ('result' in o or 'error' in o): return o
        if 'method' in o and 'id' in o: send({'jsonrpc':'2.0','id':o['id'],'error':{'code':-32601,'message':'unsupported'}})
send({'jsonrpc':'2.0','id':1,'method':'initialize','params':{'protocolVersion':'2025-06-18','capabilities':{},'clientInfo':{'name':'stdio-test','version':'1'}}})
info=recv(1); send({'jsonrpc':'2.0','method':'notifications/initialized'})
if tool=='list':
    send({'jsonrpc':'2.0','id':2,'method':'tools/list'}); r=recv(2)
    print(info['result']['serverInfo'])
    for t in r['result']['tools']: print(t['name'],list(t['inputSchema'].get('properties',{})))
    if note: print(json.dumps([t for t in r['result']['tools'] if t['name']==note],ensure_ascii=False)[:3500])
else:
    t=time.time(); send({'jsonrpc':'2.0','id':2,'method':'tools/call','params':{'name':tool,'arguments':A}}); r=recv(2); dt=time.time()-t
    log=R+'runs/'+sc+'.jsonl'; k=sum(1 for _ in open(log,encoding='utf-8')) if os.path.exists(log) else 0
    res=r.get('result',{}); txt=[]
    for q,c in enumerate(res.get('content',[])):
        if c['type']=='text': txt.append(c['text'])
        elif c['type']=='image':
            f=f'{R}runs/{sc}-{k:02d}-{q}.'+c['mimeType'].split('/')[-1]; open(f,'wb').write(base64.b64decode(c['data'])); txt.append('[image '+f+']')
    T='\n'.join(txt) or json.dumps(r)[:500]; err=bool(res.get('isError') or 'error' in r)
    open(log,'a',encoding='utf-8').write(json.dumps({'n':k,'t':time.time(),'tool':tool,'args':A,'sec':round(dt,2),'isError':err,'note':note,'text':T},ensure_ascii=False)+'\n')
    print(f'[{k}] {tool} {dt:.1f}s err={err}\n'+T[:1800])
p.stdin.close(); p.terminate()
