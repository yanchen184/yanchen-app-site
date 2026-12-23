"""Draw A9-1 chart: synthesis score and mean cost per query for four arms (24 docs)."""
import json, matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager
font_manager.fontManager.addfont('C:/Windows/Fonts/msjh.ttc')
plt.rcParams['font.family'] = font_manager.FontProperties(fname='C:/Windows/Fonts/msjh.ttc').get_name()
S = {(s['run'], s['type']): s for s in json.load(open('summary-q-a91.json', encoding='utf-8'))}
ORDER = ['rag-24', 'raw-agent-24', 'wiki-agent-24-snap-024', 'full-24']
LABEL = {'rag-24': 'BM25 RAG（取 8 段）', 'raw-agent-24': 'Agent 直接搜原文', 'wiki-agent-24-snap-024': 'Agent 讀 LLM Wiki', 'full-24': '24 篇全文塞進 prompt'}
BLUE, GRAY, INK, INK2 = '#257de0', '#c8c8c8', '#191919', '#666666'
fig, axes = plt.subplots(1, 2, figsize=(10, 3.8), dpi=160, sharey=True)
panels = [('綜合題得分（5 題 × 3 次，滿分 1）', [S[(a, 'synthesis')]['score'] for a in ORDER], 1.0, '{:.2f}'),
          ('每題平均成本（美元，10 題 × 3 次）', [S[(a, 'all')]['cost_usd_mean'] for a in ORDER], 0.5, '${:.3f}')]
y = range(len(ORDER))[::-1]
for ax, (title, vals, top, fmt) in zip(axes, panels):
    colors = [BLUE if a.startswith('wiki') else GRAY for a in ORDER]
    ax.barh(list(y), vals, color=colors, height=0.6)
    for yi, v in zip(y, vals): ax.text(v + top * 0.02, yi, fmt.format(v), va='center', color=INK, fontsize=10)
    ax.set_xlim(0, top * 1.22); ax.set_title(title, loc='left', fontsize=11, color=INK)
    ax.set_xticks([]); [s.set_visible(False) for s in ax.spines.values()]
    ax.tick_params(axis='y', length=0, colors=INK2)
axes[0].set_yticks(list(y)); axes[0].set_yticklabels([LABEL[a] for a in ORDER], fontsize=10)
fig.text(0.01, 0.01, 'Claude Opus 5.5，claude -p，24 篇部落格文章，10 題各 3 次；LLM Wiki 建置另花 $15.37；2026-12-24', fontsize=8, color=INK2)
fig.tight_layout(rect=(0, 0.05, 1, 1)); fig.savefig('wiki-vs-rag-chart.png')
