import t,os,time,json
B='http://127.0.0.1:8931/'
def go(case,i):
    s=f'g{case}{i}'; out=os.path.abspath(f'shot-gap-{case}-{i}.png'); pg={'static':'page','hydrate':'hydrate','reload':'reload','shared':'page'}[case]
    if os.path.exists(out): os.remove(out)
    t.ab('0.45.1',s,'open',B+pg+'.html'); t.ab('0.45.1',s,'eval','-b',t.B64)
    if case=='shared': t.ab('0.45.1',s,'open',B+'page.html?other-agent')
    else: time.sleep(2)
    al=t.ab('0.45.1',s,'eval',"!!document.getElementById('__annotations')"); t.ab('0.45.1',s,'screenshot',out); t.ab('0.45.1',s,'close')
    return dict(case=case,i=i,red=t.red(out),alive=al)
R=[go(c,i) for c in('static','hydrate','reload','shared') for i in range(5)]
json.dump(R,open('results-gap.json','w'),indent=1)
for c in('static','hydrate','reload','shared'):
    q=[r for r in R if r['case']==c]; print(c,'annotated',sum(r['red']>200 for r in q),'/5 overlay',[r['alive'] for r in q])
