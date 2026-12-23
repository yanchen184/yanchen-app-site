"""建案風格平面圖產生器：厚牆、門弧、尺寸標註、家具符號、可選掃描歪斜。
答案寫進 gt_<seed>.json，只印檔名。"""
import json, random, sys, math
from PIL import Image, ImageDraw, ImageFont, ImageFilter

FONT = 'C:/Windows/Fonts/msjh.ttc'
NAMES = ['客廳', '主臥', '次臥', '廚房', '浴室', '書房', '餐廳', '儲藏室', '小孩房']

def bsp(rng, x, y, w, h, n, out):
    if n <= 1 or (w < 420 and h < 420):
        out.append([x, y, w, h]); return
    vertical = w > h if abs(w - h) > 80 else rng.random() < 0.5
    total = w if vertical else h
    if total < 420:
        vertical = not vertical; total = w if vertical else h
    cut = rng.randrange(180, total - 180, 5)
    n1 = max(1, round(n * cut / total)); n2 = max(1, n - n1)
    if vertical:
        bsp(rng, x, y, cut, h, n1, out); bsp(rng, x + cut, y, w - cut, h, n2, out)
    else:
        bsp(rng, x, y, w, cut, n1, out); bsp(rng, x, y + cut, w, h - cut, n2, out)

def shared_edges(rooms):
    edges = []
    for i, a in enumerate(rooms):
        for j, b in enumerate(rooms):
            if j <= i: continue
            ax, ay, aw, ah = a; bx, by, bw, bh = b
            if ax + aw == bx or bx + bw == ax:
                xx = ax + aw if ax + aw == bx else ax
                lo, hi = max(ay, by), min(ay + ah, by + bh)
                if hi - lo >= 120: edges.append(('v', xx, lo, hi, i, j))
            if ay + ah == by or by + bh == ay:
                yy = ay + ah if ay + ah == by else ay
                lo, hi = max(ax, bx), min(ax + aw, bx + bw)
                if hi - lo >= 120: edges.append(('h', yy, lo, hi, i, j))
    return edges

def main(seed, skew, jpeg_q, px_per_cm):
    rng = random.Random(seed)
    W = rng.randrange(800, 1205, 5); H = rng.randrange(700, 1005, 5)
    rects = []; bsp(rng, 0, 0, W, H, rng.randint(5, 7), rects)
    names = rng.sample(NAMES, len(rects))
    rooms = [{'name': n, 'x': r[0], 'y': r[1], 'w': r[2], 'h': r[3]} for n, r in zip(names, rects)]
    openings = []
    for (o, c, lo, hi, i, j) in shared_edges(rects):
        dw = rng.choice([75, 80, 85, 90])
        s = rng.randrange(lo + 15, hi - dw - 15 + 1, 5)
        openings.append({'type': 'door', 'x1': c, 'y1': s, 'x2': c, 'y2': s + dw} if o == 'v' else {'type': 'door', 'x1': s, 'y1': c, 'x2': s + dw, 'y2': c})
    for r in rects:
        x, y, w, h = r
        for yy in ([0] if y == 0 else []) + ([H] if y + h == H else []):
            if w >= 200:
                ww = rng.randrange(90, min(240, w - 60) + 1, 5); s = rng.randrange(x + 30, x + w - ww - 30 + 1, 5)
                openings.append({'type': 'window', 'x1': s, 'y1': yy, 'x2': s + ww, 'y2': yy})
    # entrance on left wall
    left = [r for r in rects if r[0] == 0 and r[3] >= 160]
    r = rng.choice(left); s = rng.randrange(r[1] + 20, r[1] + r[3] - 100 - 20 + 1, 5)
    openings.append({'type': 'door', 'x1': 0, 'y1': s, 'x2': 0, 'y2': s + 100})

    M = 140
    k = px_per_cm
    img = Image.new('RGB', (int(W * k + 2 * M), int(H * k + 2 * M)), 'white')
    d = ImageDraw.Draw(img)
    P = lambda x, y: (M + x * k, M + y * k)
    f_room = ImageFont.truetype(FONT, int(26 * k + 6)); f_dim = ImageFont.truetype(FONT, int(18 * k + 5))
    # furniture (light gray)
    for rm in rooms:
        x, y, w, h = rm['x'], rm['y'], rm['w'], rm['h']
        g = (170, 170, 170)
        if '臥' in rm['name'] or '小孩' in rm['name']:
            bx, by = x + 30, y + 30; d.rectangle([P(bx, by), P(bx + min(180, w - 60), by + min(200, h - 60))], outline=g, width=2)
            d.rectangle([P(bx + 10, by + 10), P(bx + min(170, w - 70), by + 45)], outline=g, width=1)
        elif rm['name'] in ('客廳',):
            d.rectangle([P(x + 30, y + h - 110), P(x + min(w - 30, 250), y + h - 30)], outline=g, width=2)
            d.ellipse([P(x + w / 2 - 40, y + h / 2 - 30), P(x + w / 2 + 40, y + h / 2 + 30)], outline=g, width=2)
        elif rm['name'] in ('餐廳',):
            cx, cy = x + w / 2, y + h / 2; d.rectangle([P(cx - 60, cy - 40), P(cx + 60, cy + 40)], outline=g, width=2)
            for dx in (-40, 40):
                for dy in (-60, 60): d.ellipse([P(cx + dx - 15, cy + dy - 15), P(cx + dx + 15, cy + dy + 15)], outline=g, width=1)
        elif rm['name'] == '浴室':
            d.ellipse([P(x + 25, y + 25), P(x + 65, y + 85)], outline=g, width=2); d.rectangle([P(x + w - 90, y + 20), P(x + w - 20, y + 80)], outline=g, width=2)
        elif rm['name'] == '廚房':
            d.rectangle([P(x + 15, y + 15), P(x + w - 15, y + 75)], outline=g, width=2)
            for i in range(2): d.ellipse([P(x + 40 + i * 50, y + 30), P(x + 70 + i * 50, y + 60)], outline=g, width=1)
    # walls (thick)
    t_out, t_in = 20, 12
    def wall(x1, y1, x2, y2, t):
        if x1 == x2: d.rectangle([P(x1 - t / 2, min(y1, y2)), P(x1 + t / 2, max(y1, y2))], fill=(40, 40, 40))
        else: d.rectangle([P(min(x1, x2), y1 - t / 2), P(max(x1, x2), y1 + t / 2)], fill=(40, 40, 40))
    wall(-t_out / 2, 0, W + t_out / 2, 0, t_out); wall(-t_out / 2, H, W + t_out / 2, H, t_out)
    wall(0, 0, 0, H, t_out); wall(W, 0, W, H, t_out)
    seen = set()
    for (x, y, w, h) in rects:
        for seg in [(x + w, y, x + w, y + h), (x, y + h, x + w, y + h)]:
            if seg[0] in (0, W) and seg[2] in (0, W) and seg[0] == seg[2]: continue
            if seg[1] in (0, H) and seg[1] == seg[3]: continue
            if seg not in seen: seen.add(seg); wall(*seg, t_in)
    # openings: clear wall, draw symbol
    for o in openings:
        t = t_out + 2 if (o['x1'] in (0, W) and o['x1'] == o['x2']) or (o['y1'] in (0, H) and o['y1'] == o['y2']) else t_in + 2
        if o['x1'] == o['x2']:
            d.rectangle([P(o['x1'] - t / 2, o['y1']), P(o['x1'] + t / 2, o['y2'])], fill='white')
        else:
            d.rectangle([P(o['x1'], o['y1'] - t / 2), P(o['x2'], o['y1'] + t / 2)], fill='white')
        if o['type'] == 'window':
            for off in (-t / 2, 0, t / 2): d.line([P(o['x1'], o['y1'] + off), P(o['x2'], o['y2'] + off)], fill=(40, 40, 40), width=1)
        else:
            L = math.hypot(o['x2'] - o['x1'], o['y2'] - o['y1'])
            if o['x1'] == o['x2']:
                hx, hy = o['x1'], o['y1']; leaf_end = (hx + L, hy)
                bbox = [P(hx - L, hy - L), P(hx + L, hy + L)]; d.arc(bbox, 0, 90, fill=(60, 60, 60), width=1)
            else:
                hx, hy = o['x1'], o['y1']; leaf_end = (hx, hy + L)
                bbox = [P(hx - L, hy - L), P(hx + L, hy + L)]; d.arc(bbox, 0, 90, fill=(60, 60, 60), width=1)
            d.line([P(hx, hy), P(*leaf_end)], fill=(60, 60, 60), width=2)
    # room labels with dims (cm, center-line)
    for rm in rooms:
        cx, cy = rm['x'] + rm['w'] / 2, rm['y'] + rm['h'] / 2
        d.text(P(cx, cy - 14), rm['name'], font=f_room, fill='black', anchor='mm')
        d.text(P(cx, cy + 16), f"{rm['w']}×{rm['h']}", font=f_dim, fill=(80, 80, 80), anchor='mm')
    # overall dimension lines
    dc = (30, 30, 160)
    d.line([P(0, -45), P(W, -45)], fill=dc, width=1)
    for xx in (0, W): d.line([P(xx, -60), P(xx, -30)], fill=dc, width=1)
    d.text(P(W / 2, -60), f'{W}', font=f_dim, fill=dc, anchor='mm')
    d.line([P(-45, 0), P(-45, H)], fill=dc, width=1)
    for yy in (0, H): d.line([P(-60, yy), P(-30, yy)], fill=dc, width=1)
    d.text(P(-75, H / 2), f'{H}', font=f_dim, fill=dc, anchor='mm')
    d.text((12, img.height - 26), '單位：公分（牆中心線）', font=f_dim, fill=(90, 90, 90))
    if skew:
        img = img.rotate(skew, resample=Image.BICUBIC, expand=False, fillcolor='white')
    out = f'plan_{seed}.{"jpg" if jpeg_q else "png"}'
    if jpeg_q: img.save(out, quality=jpeg_q)
    else: img.save(out)
    json.dump({'seed': seed, 'size': [W, H], 'rooms': rooms, 'openings': openings, 'render': {'px_per_cm': k, 'margin': M, 'skew': skew, 'jpeg': jpeg_q}}, open(f'gt_{seed}.json', 'w', encoding='utf-8'), ensure_ascii=False)
    print(out)

if __name__ == '__main__':
    seed = int(sys.argv[1]); skew = float(sys.argv[2]) if len(sys.argv) > 2 else 0
    q = int(sys.argv[3]) if len(sys.argv) > 3 else 0; k = float(sys.argv[4]) if len(sys.argv) > 4 else 1.0
    main(seed, skew, q, k)
