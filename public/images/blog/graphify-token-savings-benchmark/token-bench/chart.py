import sys, matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
plt.rcParams['font.family']=['Microsoft JhengHei','sans-serif']
repos=['ky（6 題）','hono（10 題）','vite（6 題）']
data={'grep（無索引）':[229816,222342,184837],'CodeGraph MCP':[333799,313078,254017],
 'Graphify MCP':[346558,326311,273195],'Graphify＋提示語':[None,447000,323031]}
cols=['#257de0','#f47230','#00b894','#f2a600']
fig,ax=plt.subplots(figsize=(10,5.6),dpi=150)
w=0.2
for i,(k,v) in enumerate(data.items()):
    for j,val in enumerate(v):
        if val is None: continue
        x=j+(i-1.5)*w
        ax.bar(x,val/1000,w-0.02,color=cols[i],label=k if j==1 else None)
        ax.text(x,val/1000+5,f'{val/1000:.0f}k',ha='center',fontsize=8.5,color='#191919')
ax.text(0+1.5*w,12,'未測',ha='center',fontsize=8,color='#666666')
ax.set_xticks(range(3)); ax.set_xticklabels(repos,fontsize=11)
ax.set_ylabel('input token 總和（千）',color='#666666')
for s in ['top','right']: ax.spines[s].set_visible(False)
ax.spines['left'].set_color('#cccccc'); ax.spines['bottom'].set_color('#cccccc')
ax.yaxis.grid(True,color='#eeeeee'); ax.set_axisbelow(True)
ax.legend(frameon=False,ncol=4,loc='upper center',bbox_to_anchor=(0.5,1.1),fontsize=10)
ax.set_title('同一組題目給 Claude Code 回答，三種做法吃掉的 input token（2026-12-23 實測）',fontsize=12,pad=34,loc='left')
fig.text(0.01,0.01,'claude-opus-5-5，claude -p，每題 1 次；答對率 grep 83/84、CodeGraph 81/84、Graphify 83/84、Graphify＋提示語 59/59',fontsize=8,color='#666666')
plt.tight_layout(rect=(0,0.03,1,1)); plt.savefig(sys.argv[1])
