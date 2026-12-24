"""統計 Grok release notes 頁面文字檔裡 2026 年 12 月 Grok Bot 每次更新的新增、改進、修正條數。用法：python changelog_count.py changelog.txt"""
import re,sys,csv
L=[l.strip() for l in open(sys.argv[1],encoding='utf8')]
start=L.index('Dec 2026')
rel,cur,sec=[],None,None
for l in L[start:]:
    if re.match(r'^(Nov|Show \d+ older|Client app versions)',l): break
    if re.match(r'^Dec \d{1,2}$',l):
        cur={'date':l,'title':'','New':0,'Improved':0,'Fixed':0}; rel.append(cur); sec=None
    elif l in('New','Improved','Fixed'): sec=l
    elif l and cur:
        if sec: cur[sec]+=1
        elif not cur['title']: cur['title']=l
w=csv.DictWriter(sys.stdout,['date','title','New','Improved','Fixed'],lineterminator='\n');w.writeheader();w.writerows(rel)
