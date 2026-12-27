"""用法: python render.py deck.pptx  → 每頁轉成 png/p1.png、p2.png…"""
import subprocess, sys
from pathlib import Path
import fitz
here = Path.cwd(); out = here / 'png'; out.mkdir(exist_ok=True); deck = Path(sys.argv[1]).resolve()
subprocess.run([r'C:\Program Files\LibreOffice\program\soffice.exe', f'-env:UserInstallation={(here / ".lo").as_uri()}', '--headless', '--convert-to', 'pdf', '--outdir', str(out), str(deck)], check=True, timeout=180, capture_output=True)
doc = fitz.open(out / (deck.stem + '.pdf'))
for i, p in enumerate(doc, 1): p.get_pixmap(dpi=96).save(out / f'p{i}.png')
print(f'{len(doc)} pages -> {out}')
