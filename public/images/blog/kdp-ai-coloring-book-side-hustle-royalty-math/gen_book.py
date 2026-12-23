"""Generate a 24-design KDP-style coloring book interior (8.5 x 11 in, no bleed).

Usage: python gen_book.py <out.pdf>
Every page is vector line art produced by the code below (seeded, reproducible).
Layout: title page, copyright page, then each design on a right-hand page with a
blank back so markers do not bleed through to the next design.
"""
import math
import random
import sys

import matplotlib
import numpy as np
from reportlab.lib.colors import black, white
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from scipy.spatial import Voronoi
from shapely.geometry import Polygon, box

INCH = 72.0
PAGE_W, PAGE_H = 8.5 * INCH, 11 * INCH
SAFE = 0.75 * INCH  # inside 0.375 in and outside 0.25 in are KDP minimums for 24-150 pages
CX, CY = PAGE_W / 2, PAGE_H / 2 + 0.2 * INCH
R_MAX = (PAGE_W - 2 * SAFE) / 2


def poly(c, pts, close=True, fill=False):
    p = c.beginPath()
    p.moveTo(*pts[0])
    for pt in pts[1:]:
        p.lineTo(*pt)
    if close:
        p.close()
    c.drawPath(p, stroke=1, fill=1 if fill else 0)


def petal_ring(c, n, r_in, r_out, width, rot=0.0, style=0):
    for k in range(n):
        a = rot + 2 * math.pi * k / n
        pts = []
        steps = 40
        for i in range(steps + 1):
            t = i / steps
            r = r_in + (r_out - r_in) * t
            if style == 0:
                w = width * math.sin(math.pi * t)
            elif style == 1:
                w = width * math.sin(math.pi * t) ** 0.5
            else:
                w = width * (1 - abs(2 * t - 1)) ** 1.5
            pts.append((r, w))
        side_a = [(CX + r * math.cos(a) - w * math.sin(a),
                   CY + r * math.sin(a) + w * math.cos(a)) for r, w in pts]
        side_b = [(CX + r * math.cos(a) + w * math.sin(a),
                   CY + r * math.sin(a) - w * math.cos(a)) for r, w in reversed(pts)]
        poly(c, side_a + side_b)
        if style == 1 and r_out - r_in > 30:
            mid = (r_in + r_out) / 2
            c.circle(CX + mid * math.cos(a), CY + mid * math.sin(a), width * 0.25)


def mandala(c, seed):
    rng = random.Random(seed)
    n = rng.choice([8, 10, 12, 16, 18, 24])
    r = R_MAX
    c.setLineWidth(1.6)
    c.circle(CX, CY, r)
    rings = rng.randint(5, 7)
    edges = sorted(rng.uniform(0.08, 0.98) * r for _ in range(rings))
    edges = [0.07 * r] + edges + [r]
    for i in range(len(edges) - 1):
        r_in, r_out = edges[i], edges[i + 1]
        if r_out - r_in < 12:
            continue
        kind = rng.randint(0, 3)
        mult = rng.choice([1, 1, 2])
        rot = (math.pi / (n * mult)) * rng.randint(0, 1)
        c.setLineWidth(rng.choice([1.0, 1.3, 1.6]))
        if kind <= 1:
            w = 2 * math.pi * r_out / (n * mult) * rng.uniform(0.35, 0.55)
            petal_ring(c, n * mult, r_in, r_out, w, rot, style=rng.randint(0, 2))
        elif kind == 2:
            c.circle(CX, CY, r_out)
            for k in range(n * mult):
                a = rot + 2 * math.pi * k / (n * mult)
                c.line(CX + r_in * math.cos(a), CY + r_in * math.sin(a),
                       CX + r_out * math.cos(a), CY + r_out * math.sin(a))
            m = (r_in + r_out) / 2
            for k in range(n * mult):
                a = rot + 2 * math.pi * (k + 0.5) / (n * mult)
                c.circle(CX + m * math.cos(a), CY + m * math.sin(a), (r_out - r_in) * 0.22)
        else:
            c.circle(CX, CY, r_out)
            pts = []
            for k in range(2 * n * mult + 1):
                a = rot + math.pi * k / (n * mult)
                rr = r_out if k % 2 == 0 else r_in
                pts.append((CX + rr * math.cos(a), CY + rr * math.sin(a)))
            poly(c, pts, close=False)
    c.setLineWidth(1.6)
    c.circle(CX, CY, edges[0])


def truchet(c, seed):
    rng = random.Random(seed)
    cols = rng.choice([6, 7, 8])
    size = (PAGE_W - 2 * SAFE) / cols
    rows = int((PAGE_H - 2 * SAFE) // size)
    x0 = SAFE
    y0 = (PAGE_H - rows * size) / 2
    c.setLineWidth(1.4)
    c.rect(x0, y0, cols * size, rows * size)
    for i in range(cols):
        for j in range(rows):
            x, y = x0 + i * size, y0 + j * size
            flip = rng.random() < 0.5
            for k, rad in enumerate([size * 0.25, size * 0.5, size * 0.75]):
                if flip:
                    c.arc(x - rad, y - rad, x + rad, y + rad, 0, 90)
                    c.arc(x + size - rad, y + size - rad, x + size + rad, y + size + rad, 180, 90)
                else:
                    c.arc(x + size - rad, y - rad, x + size + rad, y + rad, 90, 90)
                    c.arc(x - rad, y + size - rad, x + rad, y + size + rad, 270, 90)


def stained_glass(c, seed):
    rng = np.random.default_rng(seed)
    frame = box(SAFE, SAFE, PAGE_W - SAFE, PAGE_H - SAFE)
    n = int(rng.integers(55, 90))
    pts = np.column_stack([rng.uniform(SAFE, PAGE_W - SAFE, n), rng.uniform(SAFE, PAGE_H - SAFE, n)])
    far = np.array([[-2000, -2000], [3000, -2000], [-2000, 3000], [3000, 3000]])
    vor = Voronoi(np.vstack([pts, far]))
    c.setLineWidth(2.2)
    for idx in range(n):
        region = vor.regions[vor.point_region[idx]]
        if -1 in region or not region:
            continue
        cell = Polygon([vor.vertices[v] for v in region]).intersection(frame)
        if cell.is_empty or cell.area < 50:
            continue
        coords = list(cell.exterior.coords)
        poly(c, coords)
        inner = cell.buffer(-6)
        if not inner.is_empty and inner.geom_type == 'Polygon' and inner.area > 600:
            c.setLineWidth(0.9)
            poly(c, list(inner.exterior.coords))
            c.setLineWidth(2.2)
    c.rect(SAFE, SAFE, PAGE_W - 2 * SAFE, PAGE_H - 2 * SAFE)


def rose_garden(c, seed):
    rng = random.Random(seed)
    placed = []
    c.setLineWidth(1.3)
    tries = 0
    while tries < 4000 and len(placed) < 40:
        tries += 1
        r = rng.uniform(28, 85)
        x = rng.uniform(SAFE + r, PAGE_W - SAFE - r)
        y = rng.uniform(SAFE + r, PAGE_H - SAFE - r)
        if any(math.hypot(x - px, y - py) < r + pr + 4 for px, py, pr in placed):
            continue
        placed.append((x, y, r))
        k = rng.choice([3, 4, 5, 6, 7])
        layers = rng.randint(2, 3)
        for L in range(layers):
            rr = r * (1 - L * 0.3)
            pts = []
            for i in range(361):
                t = math.radians(i)
                rad = rr * (0.55 + 0.45 * abs(math.cos(k * t / 2)))
                pts.append((x + rad * math.cos(t + L * 0.3), y + rad * math.sin(t + L * 0.3)))
            poly(c, pts)
        c.circle(x, y, r * 0.12)
    c.rect(SAFE, SAFE, PAGE_W - 2 * SAFE, PAGE_H - 2 * SAFE)


def spirograph(c, seed):
    rng = random.Random(seed)
    c.setLineWidth(1.0)
    R = rng.choice([96, 105, 120])
    r = rng.choice([21, 33, 35, 39, 45])
    d = rng.uniform(0.5, 0.95) * r
    scale = R_MAX / (R - r + d)
    pts = []
    lcm = R * r // math.gcd(R, r)
    turns = lcm // R
    steps = 3000
    for i in range(steps + 1):
        t = 2 * math.pi * turns * i / steps
        x = (R - r) * math.cos(t) + d * math.cos((R - r) / r * t)
        y = (R - r) * math.sin(t) - d * math.sin((R - r) / r * t)
        pts.append((CX + x * scale, CY + y * scale))
    poly(c, pts, close=False)
    c.setLineWidth(1.6)
    c.circle(CX, CY, R_MAX * 0.12)
    c.circle(CX, CY, R_MAX)


def hex_lattice(c, seed):
    rng = random.Random(seed)
    s = rng.choice([34, 40, 46])
    h = math.sqrt(3) * s
    frame = box(SAFE, SAFE, PAGE_W - SAFE, PAGE_H - SAFE)
    c.setLineWidth(1.3)
    style = rng.randint(0, 2)
    y = SAFE - h
    row = 0
    while y < PAGE_H:
        x = SAFE - s + (1.5 * s if row % 2 else 0)
        while x < PAGE_W:
            hexagon = Polygon([(x + s * math.cos(math.pi / 3 * k), y + s * math.sin(math.pi / 3 * k)) for k in range(6)])
            clip = hexagon.intersection(frame)
            if not clip.is_empty and clip.geom_type == 'Polygon':
                poly(c, list(clip.exterior.coords))
                if hexagon.within(frame):
                    if style == 0:
                        star = [(x + (s * 0.8 if k % 2 == 0 else s * 0.4) * math.cos(math.pi / 6 * k),
                                 y + (s * 0.8 if k % 2 == 0 else s * 0.4) * math.sin(math.pi / 6 * k)) for k in range(12)]
                        poly(c, star)
                    elif style == 1:
                        c.circle(x, y, s * 0.55)
                        c.circle(x, y, s * 0.25)
                    else:
                        for k in range(3):
                            a = math.pi / 3 * (2 * k)
                            c.line(x, y, x + s * math.cos(a), y + s * math.sin(a))
            x += 3 * s
        y += h / 2
        row += 1
    c.rect(SAFE, SAFE, PAGE_W - 2 * SAFE, PAGE_H - 2 * SAFE)


def maze(c, seed):
    rng = random.Random(seed)
    cols, rows = 18, 23
    cell = (PAGE_W - 2 * SAFE) / cols
    x0 = SAFE
    y0 = (PAGE_H - rows * cell) / 2
    walls = {(i, j): [True, True, True, True] for i in range(cols) for j in range(rows)}  # N E S W
    seen = {(0, 0)}
    stack = [(0, 0)]
    dirs = [(0, 1, 0, 2), (1, 0, 1, 3), (0, -1, 2, 0), (-1, 0, 3, 1)]
    while stack:
        i, j = stack[-1]
        nbrs = [(i + dx, j + dy, a, b) for dx, dy, a, b in dirs
                if 0 <= i + dx < cols and 0 <= j + dy < rows and (i + dx, j + dy) not in seen]
        if not nbrs:
            stack.pop()
            continue
        ni, nj, a, b = rng.choice(nbrs)
        walls[(i, j)][a] = False
        walls[(ni, nj)][b] = False
        seen.add((ni, nj))
        stack.append((ni, nj))
    walls[(0, 0)][3] = False
    walls[(cols - 1, rows - 1)][1] = False
    c.setLineWidth(2.0)
    for (i, j), w in walls.items():
        x, y = x0 + i * cell, y0 + j * cell
        if w[0]:
            c.line(x, y + cell, x + cell, y + cell)
        if w[1]:
            c.line(x + cell, y, x + cell, y + cell)
        if w[2]:
            c.line(x, y, x + cell, y)
        if w[3]:
            c.line(x, y, x, y + cell)


DESIGNS = (
    [(mandala, s) for s in (11, 23, 37, 41, 59, 67, 73, 89)]
    + [(truchet, s) for s in (3, 5)]
    + [(stained_glass, s) for s in (7, 13, 29)]
    + [(rose_garden, s) for s in (2, 17, 31)]
    + [(spirograph, s) for s in (4, 9, 21)]
    + [(hex_lattice, s) for s in (6, 15, 27)]
    + [(maze, s) for s in (8, 19)]
)


def register_fonts() -> None:
    # KDP rejects interiors with non-embedded fonts; reportlab's built-in Helvetica is never embedded.
    base = f'{matplotlib.get_data_path()}/fonts/ttf'
    pdfmetrics.registerFont(TTFont('DejaVu', f'{base}/DejaVuSans.ttf'))
    pdfmetrics.registerFont(TTFont('DejaVu-Bold', f'{base}/DejaVuSans-Bold.ttf'))


def build(out_path):
    register_fonts()
    c = canvas.Canvas(out_path, pagesize=(PAGE_W, PAGE_H), initialFontName='DejaVu')
    c.setTitle('Pattern Garden: 24 Original Coloring Designs')
    c.setAuthor('yanchen.app')
    c.setStrokeColor(black)
    c.setFillColor(white)
    c.setFont('DejaVu-Bold', 30)
    c.setFillColor(black)
    c.drawCentredString(PAGE_W / 2, PAGE_H * 0.62, 'Pattern Garden')
    c.setFont('DejaVu', 14)
    c.drawCentredString(PAGE_W / 2, PAGE_H * 0.62 - 30, '24 original coloring designs, generated by code')
    c.showPage()
    c.setFont('DejaVu', 9)
    c.drawString(SAFE, SAFE + 20, 'Research sample from yanchen.app. Every design is vector line art produced by a seeded Python program.')
    c.drawString(SAFE, SAFE + 8, 'Single-sided layout: each design sits on a right-hand page with a blank back.')
    c.showPage()
    for fn, seed in DESIGNS:
        c.setStrokeColor(black)
        c.setFillColor(white)
        fn(c, seed)
        c.showPage()
        c.showPage()  # blank back page
    c.save()


if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else 'pattern-garden-interior.pdf'
    if out.startswith('-') or not out.lower().endswith('.pdf'):
        sys.exit(__doc__)
    build(out)
