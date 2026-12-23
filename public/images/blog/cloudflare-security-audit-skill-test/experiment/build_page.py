"""把 data.json 塞進 page.template.html，產生單檔結果頁 ../audit-recall-results.html。用法：python build_page.py"""
import pathlib
B = pathlib.Path(__file__).resolve().parent
d = (B / "data.json").read_text(encoding="utf8").replace("</", "<\\/")
h = (B / "page.template.html").read_text(encoding="utf8").replace("/*DATA*/null", d)
(B.parent / "audit-recall-results.html").write_text(h, encoding="utf8", newline="\n")
print(len(h))
