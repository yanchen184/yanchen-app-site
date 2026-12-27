"""用法: python analyze.py <run 資料夾...>
用 PowerPoint 開 deck.pptx，輸出每頁 PNG，量版面與可編輯性，寫成 metrics.json。需要 Windows、PowerPoint、Excel、pywin32、python-pptx。"""
import json, re, sys, time, zipfile
from pathlib import Path
import pythoncom, win32com.client as wc
from pptx import Presentation
from pptx.util import Emu

FACTS = '412 538 23% 46% 14 189 143 84 47 31 27 19 2 128 96 32 58 71 52 42 21 26 63 18 15 172 39'.split()

def walk(shapes):
    for s in shapes:
        if s.Type == 6:
            yield from (s.GroupItems.Item(i) for i in range(1, s.GroupItems.Count + 1))
        else:
            yield s

def com_part(app, deck, out):
    r = {'overflow': [], 'offslide': [], 'overlap': [], 'charts': 0, 'chart_types': [], 'tables': 0, 'pictures': 0, 'pic_max_area_pct': 0, 'min_pt': 999, 'fonts': {}}
    pres = app.Presentations.Open(str(deck), True, False, False)
    W, H = pres.PageSetup.SlideWidth, pres.PageSetup.SlideHeight
    r['size'] = [round(W), round(H)]; r['slides'] = pres.Slides.Count; r['titles'] = 0
    for i in range(1, pres.Slides.Count + 1):
        sl = pres.Slides(i); sl.Export(str(out / f's{i}.png'), 'PNG', 1280, 720)
        if sl.Shapes.HasTitle and sl.Shapes.Title.TextFrame.HasText: r['titles'] += 1
        boxes = []
        for s in walk([sl.Shapes(k) for k in range(1, sl.Shapes.Count + 1)]):
            if s.HasChart: r['charts'] += 1; r['chart_types'].append([i, s.Chart.ChartType])
            if s.HasTable: r['tables'] += 1
            if s.Type == 13:
                r['pictures'] += 1; r['pic_max_area_pct'] = max(r['pic_max_area_pct'], round(100 * s.Width * s.Height / W / H))
            if not (s.HasTextFrame and s.TextFrame.HasText): continue
            t = s.TextFrame2.TextRange
            L, T, w, h = t.BoundLeft, t.BoundTop, t.BoundWidth, t.BoundHeight
            txt = t.Text[:24].replace('\r', '/')
            tr = s.TextFrame.TextRange
            for q in range(1, tr.Runs().Count + 1):
                run = tr.Runs(q)
                if run.Text.strip():
                    r['min_pt'] = min(r['min_pt'], run.Font.Size)
                    f = run.Font.NameFarEast; r['fonts'][f] = r['fonts'].get(f, 0) + len(run.Text)
            if s.Rotation: continue
            if h > s.Height + 3 or w > s.Width + 3: r['overflow'].append([i, txt, round(h - s.Height, 1), round(w - s.Width, 1)])
            if L < -1 or T < -1 or L + w > W + 1 or T + h > H + 1: r['offslide'].append([i, txt])
            for (l2, t2, w2, h2, x2) in boxes:
                ox, oy = min(L + w, l2 + w2) - max(L, l2), min(T + h, t2 + h2) - max(T, t2)
                if ox > 4 and oy > 4: r['overlap'].append([i, txt, x2, round(ox), round(oy)])
            boxes.append((L, T, w, h, txt))
    pres.Close(); return r

def edit_part(app, deck, out):
    """三項修改：改圖表一個數字、改表格一格、從標題版位改標題；存檔重開後讀回。"""
    pres = app.Presentations.Open(str(deck), False, False, True); r = {}; hit = {}
    shapes = [(i, s) for i in range(1, pres.Slides.Count + 1) for s in walk([pres.Slides(i).Shapes(k) for k in range(1, pres.Slides(i).Shapes.Count + 1)])]
    for i, s in shapes:
        if s.HasChart and 'chart' not in hit:
            try:
                before = list(s.Chart.SeriesCollection(1).Values); s.Chart.ChartData.ActivateChartDataWindow(); wb = s.Chart.ChartData.Workbook; ws = wb.Worksheets(1)
                r0, c0 = next((r1, c1) for c1 in range(2, 12) for r1 in range(2, 20) if ws.Cells(r1, c1).Value == before[0])
                ws.Cells(r0, c0).Value = 99; time.sleep(1.5); wb.Close()
                hit['chart'] = (i, s.Name, None, before[0])
            except Exception as e: hit['chart'] = (i, s.Name, False, str(e)[:120])
        if s.HasTable and 'table' not in hit:
            s.Table.Cell(2, 2).Shape.TextFrame.TextRange.Text = '999'; hit['table'] = (i, s.Name, s.Table.Cell(2, 2).Shape.TextFrame.TextRange.Text == '999', None)
    if pres.Slides(2).Shapes.HasTitle:
        pres.Slides(2).Shapes.Title.TextFrame.TextRange.Text = '測試標題'; hit['title'] = (2, '', True, None)
    e = out / 'edited.pptx'; e.unlink(missing_ok=True); pres.SaveAs(str(e)); pres.Close()
    back = Presentation(str(e))
    def flat(shs):
        for x in shs:
            if x.shape_type == 6: yield from flat(x.shapes)
            else: yield x
    if 'chart' in hit and hit['chart'][2] is None:
        ch = next(x for x in flat(back.slides[hit['chart'][0] - 1].shapes) if getattr(x, 'has_chart', False) and x.has_chart)
        hit['chart'] = (*hit['chart'][:2], 99 in [v for pl in ch.chart.plots for se in pl.series for v in se.values], hit['chart'][3])
    texts = [x.text_frame.text for sl in back.slides for x in flat(sl.shapes) if x.has_text_frame]
    cells = [c.text for sl in back.slides for x in flat(sl.shapes) if getattr(x, 'has_table', False) and x.has_table for row in x.table.rows for c in row.cells]
    if 'table' in hit: hit['table'] = (*hit['table'][:2], '999' in cells, None)
    if 'title' in hit: hit['title'] = (*hit['title'][:2], '測試標題' in texts, None)
    for k in ('chart', 'table', 'title'): r[k] = {'found': k in hit, 'ok': bool(hit.get(k, (0, 0, False))[2]), 'note': hit.get(k, (0, 0, 0, None))[3]}
    return r

def file_part(deck):
    p = Presentation(str(deck)); text = []; notes = 0
    def sh(shapes):
        for s in shapes:
            if s.shape_type == 6: sh(s.shapes); continue
            if s.has_text_frame: text.append(s.text_frame.text)
            if getattr(s, 'has_table', False) and s.has_table: text.extend(c.text for row in s.table.rows for c in row.cells)
            if getattr(s, 'has_chart', False) and s.has_chart:
                for pl in s.chart.plots:
                    text.extend(str(c) for c in pl.categories)
                    for se in pl.series: text.extend(f'{v:g}' for v in se.values if v is not None)
    for sl in p.slides:
        sh(sl.shapes); notes += bool(sl.has_notes_slide and sl.notes_slide.notes_text_frame and sl.notes_slide.notes_text_frame.text.strip())
    allt = ' '.join(text); toks = set(re.findall(r'\d+(?:\.\d+)?%?', allt))
    x = ''.join(d for n, d in ((n, zipfile.ZipFile(deck).read(n).decode('utf8', 'ignore')) for n in zipfile.ZipFile(deck).namelist() if re.match(r'ppt/slides/slide\d+\.xml', n)))
    sc, rgb = x.count('<a:schemeClr'), x.count('<a:srgbClr')
    faces = re.findall(r'<a:(?:latin|ea) typeface="([^"]+)"', x); th = sum(f.startswith('+') for f in faces)
    return {'notes': notes, 'missing': [f for f in FACTS if f not in toks and f.rstrip('%') not in toks], 'scheme_color_pct': round(100 * sc / max(1, sc + rgb)),
            'hard_fonts': len(faces) - th, 'total_356': '356' in toks, 'total_346': '346' in toks, 'kb': round(deck.stat().st_size / 1024)}

if __name__ == '__main__':
    pythoncom.CoInitialize(); app = wc.DispatchEx('PowerPoint.Application'); had = app.Presentations.Count
    for a in sys.argv[1:]:
        d = Path(a).resolve(); deck = d / 'deck.pptx'; out = d / 'png'; out.mkdir(exist_ok=True)
        m = json.loads((d / 'meta.json').read_text())
        for name, fn in (('file', lambda: file_part(deck)), ('ppt', lambda: com_part(app, deck, out)), ('edit', lambda: edit_part(app, deck, out))):
            try: m[name] = fn()
            except Exception as e: m[name] = {'error': repr(e)[:300]}
        (d / 'metrics.json').write_text(json.dumps(m, ensure_ascii=False, indent=1), encoding='utf8'); print(json.dumps(m, ensure_ascii=False)[:3000], '\n')
    if had == 0 and app.Presentations.Count == 0: app.Quit()
