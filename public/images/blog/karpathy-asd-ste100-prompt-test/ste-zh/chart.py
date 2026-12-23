import csv,statistics as st,matplotlib
matplotlib.use('Agg'); import matplotlib.pyplot as plt
plt.rcParams['font.family']=['Microsoft JhengHei','sans-serif']
R=list(csv.DictReader(open('results.csv',encoding='utf-8')))
L={'A':'A 一般','B':'B 原話','C':'C 擴寫','D':'D 中文規則'}
per=[sum(int(x['viol']) for x in R if x['cond']==k)/sum(int(x['chars']) for x in R if x['cond']==k)*100 for k in L]
ease=[st.mean(float(x['ease']) for x in R if x['cond']==k) for k in L]
fig,ax=plt.subplots(1,2,figsize=(10,4.2),dpi=150)
for a,vals,t,fmt in [(ax[0],per,'每 100 字違規數（越低越像受控語言）','{:.2f}'),(ax[1],ease,'盲評照做容易度（1–5，越高越好）','{:.2f}')]:
  b=a.bar(list(L.values()),vals,color='#257de0',width=0.55)
  for r,v in zip(b,vals): a.text(r.get_x()+r.get_width()/2,v,fmt.format(v),ha='center',va='bottom',fontsize=10,color='#222')
  a.set_title(t,fontsize=11); a.spines[['top','right']].set_visible(False); a.tick_params(labelsize=10)
ax[1].set_ylim(1,5)
fig.suptitle('Opus 5.5 中文技術回答：5 題 × 4 種 prompt × 3 次',fontsize=12)
fig.tight_layout(); fig.savefig('ste-zh-chart.png')
