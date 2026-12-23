import json,glob,os,collections,sys
sel={x['key']:x for x in json.load(open(sys.argv[1]))}; d=sys.argv[2]; out=sys.argv[3]
rows=[];bad=[]
for k,x in sel.items():
    p=f'{d}/{k}.json'
    try: j=json.load(open(p,encoding='utf8'))
    except Exception: bad.append(k); continue
    ra=j['risk_assessment']; iss=j['issues']
    hc=[i for i in iss if i['severity'] in('HIGH','CRITICAL')]
    rows.append(dict(key=k,rank=x.get('rank'),tier=x.get('tier'),source=x.get('source'),skill=x.get('skillId'),installs=x.get('installs'),
        score=ra['score'],rec=ra['recommendation'],max_sev=ra['max_issue_severity'],n_issues=len(iss),n_high=len(hc),
        scripts=j['metadata'].get('has_executable_scripts'),
        top=[dict(id=i['id'],sev=i['severity'],cat=i['category'],file=i['location']['file'],line=i['location'].get('start_line'),finding=(i.get('finding') or '')[:120]) for i in hc][:8]))
json.dump(rows,open(out,'w'),indent=1,ensure_ascii=False)
print('parsed',len(rows),'bad',bad)
for tier in sorted(set(r['tier'] for r in rows)):
    R=[r for r in rows if r['tier']==tier]; c=collections.Counter(r['rec'] for r in R)
    print(tier,len(R),dict(c),'scripts',sum(bool(r['scripts']) for r in R))
c=collections.Counter(r['rec'] for r in rows);print('ALL',len(rows),dict(c))
for s in (True,False):
    R=[r for r in rows if bool(r['scripts'])==s];print('scripts',s,len(R),dict(collections.Counter(r['rec'] for r in R)))
cats=collections.Counter(t['cat']+':'+t['id'] for r in rows if r['rec']=='DO_NOT_INSTALL' for t in r['top']);print(cats.most_common(15))
