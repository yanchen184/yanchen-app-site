"""把 python-pptx 產生的簡報，中文字型改成指定字型。
用法：python fix_pptx_font.py 原檔.pptx 新檔.pptx ["Microsoft JhengHei"]
佈景主題裡的 script="Hant" 會決定繁體中文 Windows 上 PowerPoint 用的字型，這裡改的就是它。
"""
import re, sys, zipfile

src, dst = sys.argv[1:3]
font = sys.argv[3] if len(sys.argv) > 3 else "Microsoft JhengHei"
changed = 0
with zipfile.ZipFile(src) as zin, zipfile.ZipFile(dst, "w", zipfile.ZIP_DEFLATED) as zout:
    for item in zin.infolist():
        data = zin.read(item)
        if re.fullmatch(r"ppt/theme/theme\d+\.xml", item.filename):
            text, n = re.subn(r'(<a:font script="Hant" typeface=")[^"]*', lambda m: m[1] + font, data.decode("utf-8"))
            changed += n
            data = text.encode("utf-8")
        zout.writestr(item, data)
print(f"改了 {changed} 處")
