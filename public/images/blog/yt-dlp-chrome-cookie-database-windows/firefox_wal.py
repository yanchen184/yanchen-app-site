"""Firefox 開著時，新 cookie 只在 cookies.sqlite-wal。需要：pip install playwright && playwright install firefox"""
import subprocess,time,sqlite3,shutil,os
from playwright.sync_api import sync_playwright
import tempfile
P=tempfile.mkdtemp()
def n(files):
    d=tempfile.mkdtemp()
    for f in files:
        if os.path.exists(os.path.join(P,f)): shutil.copy(os.path.join(P,f),d)
    try: return sqlite3.connect(os.path.join(d,'cookies.sqlite')).execute('select count(*) from moz_cookies').fetchone()[0]
    except Exception as e: return repr(e)
def st(t): print(t,{f:os.path.getsize(os.path.join(P,f)) for f in ('cookies.sqlite','cookies.sqlite-wal') if os.path.exists(os.path.join(P,f))},'copy main only ->',n(['cookies.sqlite']),'| main+wal ->',n(['cookies.sqlite','cookies.sqlite-wal']),flush=True)
with sync_playwright() as p:
    b=p.firefox.launch_persistent_context(P,headless=True); g=b.new_page()
    g.goto('https://httpbin.org/response-headers?Set-Cookie=yc_ff%3Dfox789%3B%20Max-Age%3D86400%3B%20Path%3D/'); time.sleep(8); st('open'); b.close()
time.sleep(1); st('closed')
