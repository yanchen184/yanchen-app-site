"""usage: qa.py <video> <cond: none|text|frames|both> <reps>; one claude -p call answers 10 questions"""
import json,os,re,subprocess,sys,time,tempfile,shutil,glob
v,cond,reps=sys.argv[1],sys.argv[2],int(sys.argv[3])
Q=json.load(open('q.json',encoding='utf-8'))[v]; N=len(glob.glob(f'fr/{v}/f/*.jpg'))
dur={'v1':172.8,'v2':162.1,'v5':187.7,'v6':77.0,'v7':68.0}[v]
for rep in range(reps):
    d=tempfile.mkdtemp(prefix='wv_'); fl=[]
    if cond in('frames','both') or cond[0]=='f':
        AL=sorted(glob.glob(f'fr/{v}/f/*.jpg')); K=int(cond[6:] or N) if cond[0]=='f' else N
        for i,f in enumerate(AL):
            if K<N and i not in {round((j+.5)*N/K) for j in range(K)}: continue
            shutil.copy(f,f'{d}/f{i+1:03d}.jpg'); fl.append(f'f{i+1:03d}.jpg t={i*dur/N:.0f}s')
    tr=''
    if cond in('text','both'):
        t=open(glob.glob(f'src/{v}*.vtt')[0],encoding='utf-8').read(); shutil.copy(glob.glob(f'src/{v}*.vtt')[0],f'{d}/transcript.vtt'); tr='Read transcript.vtt first. '
    p='Answer 10 questions about one short video. '+({'none':'You get no material at all; answer from what you may already know. '}.get(cond,'Use only the material in the current directory. '))+tr
    if fl: p+=f'Read every one of these {len(fl)} frames with the Read tool (several per turn): '+', '.join(fl)+'. '
    p+='If the material does not show the answer, answer "unknown" and do not guess.\n'+'\n'.join(f'{k}: {x["q"]}' for k,x in Q.items())+'\nReply with one JSON object only: {"V1":"...",...}, short answers.'
    e={**os.environ}; e.pop('CLAUDECODE',None); t0=time.time()
    r=subprocess.run(['claude.exe' if shutil.which('claude.exe') else shutil.which('claude'),'-p','--model','sonnet','--output-format','json','--tools','Read' if cond!='none' else '','--setting-sources','project','--strict-mcp-config','--permission-mode','bypassPermissions'],input=p,capture_output=True,text=True,encoding='utf-8',cwd=d,env=e)
    try:
        j=json.loads(r.stdout); a=json.loads(re.search(r'\{.*\}',j['result'],re.S).group(0)); u=j['usage']
        g={k:bool(re.search(x['a'],str(a.get(k,'')),re.I)) for k,x in Q.items()}; unk={k:'unknown' in str(a.get(k,'')).lower() for k in Q}
        o=dict(v=v,cond=cond,rep=rep,vis=sum(g[k] for k in g if k[0]=='V'),spk=sum(g[k] for k in g if k[0]=='S'),unk=sum(unk.values()),cost=j['total_cost_usd'],turns=j['num_turns'],sec=round(time.time()-t0,1),inp=u['input_tokens']+u.get('cache_creation_input_tokens',0),read=u.get('cache_read_input_tokens',0),ans=a,wrong=[k for k in g if not g[k] and not unk[k]])
    except Exception as x: o=dict(v=v,cond=cond,rep=rep,err=repr(x),out=(r.stdout+r.stderr)[-400:])
    open(f'res_{v}_{cond}.jsonl','a',encoding='utf-8').write(json.dumps(o,ensure_ascii=False)+'\n'); print({k:o.get(k) for k in('v','cond','vis','spk','unk','cost','sec','wrong','err','out')},flush=True); shutil.rmtree(d,ignore_errors=True)
