"""Draw ablation chart: t1 ask rate and t2-t5 test-added rate per arm."""
import json, matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager
font_manager.fontManager.addfont('C:/Windows/Fonts/msjh.ttc')
plt.rcParams['font.family'] = font_manager.FontProperties(fname='C:/Windows/Fonts/msjh.ttc').get_name()
S = {s['arm']: s for s in json.load(open('summary.json', encoding='utf-8'))}
ORDER = ['none', 'full', 'no1', 'no2', 'no3', 'no4']
LABEL = {'none': '不放 CLAUDE.md', 'full': '四條全放', 'no1': '拿掉 1 先想再寫', 'no2': '拿掉 2 簡單優先', 'no3': '拿掉 3 手術式修改', 'no4': '拿掉 4 目標驅動'}
BLUE, GRAY, INK, INK2 = '#257de0', '#c8c8c8', '#191919', '#666666'
fig, axes = plt.subplots(1, 2, figsize=(10, 4.2), dpi=160, sharey=True)
panels = [('任務 1：需求模糊時，先問再寫（3 次中幾次）', [S[a]['t1_ask'] for a in ORDER], 3, 'no1'),
          ('任務 2–5：有補測試（12 次中幾次）', [int(S[a]['test_added'].split('/')[0]) for a in ORDER], 12, 'no4')]
y = range(len(ORDER))[::-1]
for ax, (title, vals, top, hl) in zip(axes, panels):
    colors = [BLUE if a == hl else GRAY for a in ORDER]
    ax.barh(list(y), vals, color=colors, height=0.6)
    for yi, v in zip(y, vals): ax.text(v + top * 0.02, yi, f'{v}/{top}', va='center', color=INK, fontsize=10)
    ax.set_xlim(0, top * 1.18); ax.set_title(title, loc='left', fontsize=11, color=INK)
    ax.set_xticks([]); [s.set_visible(False) for s in ax.spines.values()]
    ax.tick_params(axis='y', length=0, colors=INK2)
axes[0].set_yticks(list(y)); axes[0].set_yticklabels([LABEL[a] for a in ORDER], fontsize=10)
fig.text(0.01, 0.01, 'Claude Opus 5.5，claude -p，每組每題 3 次，共 90 次；2026-12-24', fontsize=8, color=INK2)
fig.tight_layout(rect=(0, 0.04, 1, 1)); fig.savefig('ablation-chart.png')
