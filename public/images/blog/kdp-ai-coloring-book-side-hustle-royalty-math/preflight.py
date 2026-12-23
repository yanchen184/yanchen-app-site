"""Check a KDP paperback interior PDF against the published KDP spec (no-bleed, black ink).

Usage: python preflight.py <interior.pdf> [trim_w_in trim_h_in]
Rules come from KDP help pages read on 2026-12-23:
  - page size must equal the trim size when there is no bleed
  - page count 24-828
  - margins for 24-150 pages: inside >= 0.375 in, outside/top/bottom >= 0.25 in
  - all fonts embedded
  - images at least 300 DPI
"""
import sys

import fitz

PT = 72.0


def margins_for(pages: int) -> float:
    if pages <= 150:
        return 0.375
    if pages <= 300:
        return 0.5
    if pages <= 500:
        return 0.625
    if pages <= 700:
        return 0.75
    return 0.875


def check(path: str, trim_w: float, trim_h: float) -> list[str]:
    doc = fitz.open(path)
    problems: list[str] = []
    n = doc.page_count
    if not 24 <= n <= 828:
        problems.append(f'page count {n} outside 24-828')
    inside = margins_for(n) * PT
    outside = 0.25 * PT
    for i, page in enumerate(doc):
        w, h = page.rect.width / PT, page.rect.height / PT
        if abs(w - trim_w) > 0.01 or abs(h - trim_h) > 0.01:
            problems.append(f'p{i + 1}: page {w:.3f}x{h:.3f} in, expected {trim_w}x{trim_h}')
        right_hand = i % 2 == 0  # page 1 is a right-hand page; gutter is on its left
        left_min = inside if right_hand else outside
        right_min = outside if right_hand else inside
        boxes = [d['rect'] for d in page.get_drawings()]
        boxes += [fitz.Rect(b[:4]) for b in page.get_text('blocks')]
        for r in boxes:
            pad = 1.5  # stroke half-width tolerance
            if (r.x0 + pad < left_min or page.rect.width - r.x1 + pad < right_min
                    or r.y0 + pad < outside or page.rect.height - r.y1 + pad < outside):
                problems.append(f'p{i + 1}: content at {tuple(round(v / PT, 3) for v in r)} in crosses margin')
                break
        for img in page.get_images(full=True):
            for info in page.get_image_rects(img[0]):
                dpi = img[2] / (info.width / PT)
                if dpi < 300:
                    problems.append(f'p{i + 1}: image {img[0]} at {dpi:.0f} DPI')
    for xref in range(1, doc.xref_length()):
        if doc.xref_get_key(xref, 'Type')[1] != '/Font':
            continue
        sub = doc.xref_get_key(xref, 'Subtype')[1]
        if sub == '/Type0':
            continue  # descendant font carries the descriptor
        desc = doc.xref_get_key(xref, 'FontDescriptor')
        name = doc.xref_get_key(xref, 'BaseFont')[1]
        if desc[0] != 'xref':
            problems.append(f'font {name} not embedded (no FontDescriptor)')
            continue
        dx = int(desc[1].split()[0])
        if not any(doc.xref_get_key(dx, k)[0] == 'xref' for k in ('FontFile', 'FontFile2', 'FontFile3')):
            problems.append(f'font {name} not embedded')
    return problems


if __name__ == '__main__':
    pdf = sys.argv[1]
    tw, th = (float(sys.argv[2]), float(sys.argv[3])) if len(sys.argv) > 3 else (8.5, 11.0)
    found = check(pdf, tw, th)
    doc = fitz.open(pdf)
    print(f'{pdf}: {doc.page_count} pages, trim {tw}x{th} in')
    if found:
        print('FAIL')
        for p in found:
            print('  -', p)
        sys.exit(1)
    print('PASS: page size, page count, margins, fonts, image DPI')
