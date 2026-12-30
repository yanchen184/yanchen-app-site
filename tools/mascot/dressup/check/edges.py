"""取景邊界：每個動作每隔兩格確認角色沒有碰到畫面邊緣。

    python check/edges.py"""
from overview import look
from shoot import CATALOG, FULL, shoot

ACTS = ['idle', 'walk', 'run', 'wave', 'jump', 'bow', 'cheer', 'clap', 'thumb', 'think', 'shy', 'gasp', 'stretch', 'doze']
STYLES = {**{p['id']: p['style'] for p in CATALOG['presets']},
          **{f'spiky+{h}': look(hair='spiky', hat=h) for h in ('beanie', 'cap', 'straw', 'ears', 'ribbon')}, 'curly+ears': look(hair='curly', hat='ears')}

if __name__ == '__main__':
    jobs = [[a, f, d] for a in ACTS for d in ((1, -1) if a in ('walk', 'run') else (1,)) for f in range(0, 90, 3)]
    size = (FULL[2] // 6, FULL[3] // 6)
    room = {'上': 999, '下': 999, '左': 999, '右': 999}
    for name, images in zip(STYLES, shoot([[s, jobs] for s in STYLES.values()], size)):
        for job, im in zip(jobs, images):
            ys, xs = (im[..., 3] > 40).nonzero()
            gap = {'上': ys.min(), '下': size[1] - 1 - ys.max(), '左': xs.min(), '右': size[0] - 1 - xs.max()}
            for side, v in gap.items():
                if v < room[side]:
                    room[side] = int(v)
                    print(side, f'剩 {v * 6}', name, job)
    print('❌ 有零件被切到' if min(room.values()) < 1 else '✅ 四邊都有空間', {k: v * 6 for k, v in room.items()})
