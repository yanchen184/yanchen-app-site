# Run: python chart.py   (reads results.json, writes ../loadtest-matrix-chart.png)
import json
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib import font_manager

HERE = Path(__file__).parent
font_manager.fontManager.addfont('C:/Windows/Fonts/msjh.ttc')
plt.rcParams['font.family'] = 'Microsoft JhengHei'
R = json.loads((HERE / 'results.json').read_text(encoding='utf8'))['results']
STRATS = [('single-room', '單一大房'), ('rooms100-1proc', '百人分房\n1 個 process'), ('rooms100-4proc', '百人分房\n4 個 process'),
          ('aoi-uniform', 'AOI 九宮格\n平均分散・1 process'), ('aoi-hotspot', 'AOI 九宮格\n全擠佛前・1 process')]
USERS = [(1000, '#257de0'), (2000, '#f47230'), (5000, '#00b894')]
INK, INK2, GRID = '#191919', '#666666', '#e6e6e6'

def val(s, u, k):
    return next(r[k] for r in R if r['strategy'] == s and r['users'] == u)

fig, axes = plt.subplots(2, 1, figsize=(12, 8.4), dpi=150)
w = 0.26
for ax, key, title, fmt in [(axes[0], 'p95', 'p95 延遲（毫秒，對數刻度）：只算有收到回音的移動', '{:,.0f}'),
                             (axes[1], 'echoRatio', '回音率：送出的移動有多少比例被伺服器廣播回來（1 = 全部）', '{:.2f}')]:
    for i, (u, c) in enumerate(USERS):
        xs = [j + (i - 1) * w for j in range(len(STRATS))]
        ys = [val(s, u, key) for s, _ in STRATS]
        ax.bar(xs, ys, width=w - 0.03, color=c, label=f'{u:,} 人', zorder=2)
        for x, y in zip(xs, ys):
            ax.text(x, y * (1.08 if key == 'p95' else 1) + (0 if key == 'p95' else 0.02), fmt.format(y), ha='center', va='bottom', fontsize=8, color=INK2)
    ax.set_xticks(range(len(STRATS)), [l for _, l in STRATS], fontsize=10, color=INK)
    ax.set_title(title, loc='left', fontsize=12, color=INK, pad=10)
    ax.grid(axis='y', color=GRID, zorder=0)
    for sp in ('top', 'right'):
        ax.spines[sp].set_visible(False)
    for sp in ('left', 'bottom'):
        ax.spines[sp].set_color('#bbbbbb')
    ax.tick_params(colors=INK2)
axes[0].set_yscale('log')
axes[0].set_ylim(50, 12000)
axes[1].set_ylim(0, 1.18)
axes[0].legend(frameon=False, ncol=3, loc='upper right', fontsize=10)
fig.text(0.01, 0.005, '每格跑 10 秒，每人每秒移動 4 次，伺服器 10 Hz 廣播；Node v24.22.3、ws 8.18.3；伺服器與壓測端同一台 32 執行緒 Windows 機器；2026-12-24',
         fontsize=8.5, color=INK2)
fig.tight_layout(rect=(0, 0.02, 1, 1))
fig.savefig(HERE.parent / 'loadtest-matrix-chart.png')
