"""Check a gitdiagram .md against a local clone.
Usage: python check_diagram.py <diagram.md> <repo_dir>
Prints JSON: components (path exists?), connections (import evidence between the two paths?).
"""
import json, re, sys
from pathlib import Path

md = Path(sys.argv[1]).read_text(encoding='utf-8')
repo = Path(sys.argv[2])

comp = {}  # name -> path or None
sec = None
for line in md.splitlines():
    if line.startswith('## '):
        sec = line[3:].strip()
        continue
    if sec == 'Components':
        m = re.match(r'- \[(.+?)\]\(.+?\): `(.+?)`', line)
        if m:
            comp[m.group(1)] = m.group(2)
            continue
        m = re.match(r'- \*\*(.+?)\*\*', line)
        if m:
            comp[m.group(1)] = None

conns = []
for line in md.splitlines():
    m = re.match(r'- (.+?) → (.+?): (.+?)(?: \(evidence: (.+)\))?$', line)
    if m and sec is not None:
        conns.append(dict(src=m.group(1), dst=m.group(2), label=m.group(3), evidence=m.group(4)))

SRC_EXT = ('.ts', '.tsx', '.js', '.mjs', '.py')


def files_of(path):
    if path is None:
        return []
    p = repo / path
    if p.is_file():
        return [p]
    if p.is_dir():
        return [f for f in p.rglob('*') if f.suffix in SRC_EXT and 'test' not in f.name]
    return []


def imports_of(f):
    text = f.read_text(encoding='utf-8', errors='ignore')
    specs = re.findall(r"""(?:from|import)\s*\(?\s*['"]([^'"]+)['"]""", text)
    out = set()
    for s in specs:
        if s.startswith('.'):
            base = (f.parent / s).resolve()
            for cand in [base, base.with_suffix('.ts'), base.with_suffix('.tsx'), base / 'index.ts',
                         Path(str(base).replace('.js', '.ts'))]:
                if cand.exists():
                    out.add(cand.resolve())
    if f.suffix == '.py':
        for mod in re.findall(r'from\s+\.(\w*)\s+import\s+([\w, ]+)', text):
            name = mod[0]
            targets = [name] if name else [n.strip() for n in mod[1].split(',')]
            for t in targets:
                cand = f.parent / f'{t}.py'
                if cand.exists():
                    out.add(cand.resolve())
    return out


def has_import(src_path, dst_path):
    sf, df = files_of(src_path), files_of(dst_path)
    if not sf or not df:
        return None
    dset = {d.resolve() for d in df}
    for s in sf:
        if imports_of(s) & dset:
            return 'src->dst'
    for d in df:
        if imports_of(d) & {s.resolve() for s in sf}:
            return 'dst->src'
    return 'none'


res_c = [dict(name=n, path=p, exists=(None if p is None else (repo / p).exists())) for n, p in comp.items()]
res_e = []
for c in conns:
    sp, dp = comp.get(c['src']), comp.get(c['dst'])
    res_e.append({**c, 'import': has_import(sp, dp)})
print(json.dumps(dict(components=res_c, connections=res_e), ensure_ascii=False, indent=1))
