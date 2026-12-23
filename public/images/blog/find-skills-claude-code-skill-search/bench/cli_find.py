import subprocess,re,os,json
Q={"changelog":"changelog","pdf-table":"pdf table","playwright":"playwright","pg-perf":"postgres performance","pptx":"pptx","seo":"seo","docker":"docker compose","figma":"figma","subtitle":"subtitles","commit-msg":"conventional commits"}
os.makedirs('results/cli',exist_ok=True)
for k,q in Q.items():
    r=subprocess.run('npx -y skills@1.12.2 find '+q,shell=True,capture_output=True,text=True,encoding='utf-8',env=dict(os.environ,DISABLE_TELEMETRY='1'))
    t=re.sub(r'\x1b\[[0-9;]*m','',r.stdout+r.stderr)
    open(f'results/cli/{k}.txt','w',encoding='utf-8',newline='\n').write(t)
    print(k,len(re.findall(r'[\w.-]+/[\w.-]+@[\w.:-]+',t)))
