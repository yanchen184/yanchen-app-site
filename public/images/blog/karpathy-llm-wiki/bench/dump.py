import json, os, urllib.request, pathlib
KEY = os.environ['FIRESTORE_API_KEY']
base='https://firestore.googleapis.com/v1/projects/forbidden-beauty/databases/(default)/documents/bob_blog_posts'
tok=''; meta=[]
while True:
    u=f'{base}?pageSize=100&key={KEY}'+(f'&pageToken={tok}' if tok else '')
    d=json.load(urllib.request.urlopen(u))
    for doc in d.get('documents',[]):
        f=doc['fields']; g=lambda k:(f.get(k) or {}).get('stringValue','')
        slug=g('slug'); c=g('content')
        if not slug or not c: continue
        pathlib.Path(f'all/{slug}.md').write_text(f"# {g('title')}\n\n{c}",encoding='utf-8')
        meta.append({'slug':slug,'title':g('title'),'category':g('category'),'chars':len(c)})
    tok=d.get('nextPageToken')
    if not tok: break
json.dump(meta,open('meta.json','w',encoding='utf-8'),ensure_ascii=False,indent=1)
print(len(meta))
