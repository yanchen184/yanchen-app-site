import json,sys,os
from youtube_transcript_api import YouTubeTranscriptApi
for v in sys.argv[1:]:
    f=f'tr-{v}.json'
    if os.path.exists(f): continue
    try:
        L=YouTubeTranscriptApi().list(v); langs=[(t.language_code,'auto' if t.is_generated else 'human') for t in L]
        pick=[l for l,_ in langs if l.startswith('en')] or [l for l,_ in langs if l.startswith('zh')]
        t=L.find_transcript(pick[:1]); d=t.fetch()
        json.dump(dict(lang=t.language_code,auto=t.is_generated,lines=[dict(start=s.start,text=s.text.replace('\n',' ')) for s in d]),open(f,'w',encoding='utf8'),ensure_ascii=False)
        print(v,t.language_code,'auto' if t.is_generated else 'human',len(d),'lines',int(d[-1].start),'s')
    except Exception as e: print(v,'ERR',type(e).__name__,str(e)[:120].replace('\n',' '))
