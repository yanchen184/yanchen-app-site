import re
TAG=re.compile(r'^\s*(?:<(/?)[a-z_]+>[^<]{0,400}?(?:</[a-z_]+>)?\s*)+')
def clean(a):
    a=re.sub(r'^\s*<thinking_mode>.*?</thinking_mode>\s*','',a,flags=re.S)
    a=re.sub(r'^\s*</?[a-z_]+>\s*','',a); a=re.sub(r'^\s*</?[a-z_]+>\s*','',a)
    a=re.sub(r'</(response|answer)>\s*$','',a.strip())
    a=a.strip()
    if re.search(r'Traditional Chinese|the user|[Aa]nswer in|system reminder',a[:300]):
        m=re.search(r'#|[\u4e00-\u9fff]{4,}',a)
        if m: a=a[m.start():]
    return a.strip()
def valid(a): return len(clean(a))>=300 and not re.search(r'(回覆|回答)被(中斷|安全檢查)|safeguards-flagged|reasoning_extraction|Request ID: req_',a)
