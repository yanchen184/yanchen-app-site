"""Windows：yt-dlp 讀 Chrome cookie 的做法逐一實測。只用拋棄式 profile，不碰日常的瀏覽器。
用法：python cookie_test.py <工作資料夾>    需要 yt-dlp、node、Google Chrome"""
import os, re, shutil, subprocess, sys, time
from pathlib import Path

WORK = Path(sys.argv[1]).resolve(); WORK.mkdir(parents=True, exist_ok=True)
CHROME = r'C:\Program Files\Google\Chrome\Application\chrome.exe'
SEED = 'https://httpbin.org/response-headers?Set-Cookie=yc_test%3Dhello123%3B%20Max-Age%3D86400%3B%20Path%3D/'
YTDLP = os.environ.get('YTDLP', 'yt-dlp')

def chrome(profile, *extra):
    return subprocess.Popen([CHROME, f'--user-data-dir={profile}', '--no-first-run', '--no-default-browser-check', *extra, SEED])

def close(profile):
    ps = f"Get-CimInstance Win32_Process -Filter \"Name='chrome.exe'\" | ? {{ $_.CommandLine -like '*{profile}*' }} | % {{ Stop-Process -Id $_.ProcessId -Force -EA SilentlyContinue }}"
    subprocess.run(['powershell', '-NoProfile', '-Command', ps]); time.sleep(2)

def ytdlp(title, *cookie_args):
    r = subprocess.run([YTDLP, '-v', '--print-traffic', '--skip-download', *cookie_args, 'https://httpbin.org/cookies'],
                       capture_output=True, text=True, encoding='utf-8', errors='replace')
    text = r.stdout + r.stderr
    print(f'\n### {title}')
    for pat in (r'ERROR: Could not copy[^.]*\.', r'PermissionError: \[Errno 13\][^:]*', r'Extracted \d+ cookies[^\n]*', r'cookie version breakdown: [^\n]*', r'Cookie: [^\\\r\n]*'):
        m = re.search(pat, text)
        if m: print('   ', m.group(0))
    if 'Cookie: ' not in text: print('    (request sent without Cookie header, or not sent)')

ver = subprocess.run([YTDLP, '--version'], capture_output=True, text=True).stdout.strip()
print('yt-dlp', ver, '| Chrome', max(p.name for p in Path(CHROME).parent.iterdir() if p.name[0].isdigit()))

a, b, c = (WORK / n for n in ('p-plain', 'p-flag', 'p-cdp'))
for p in (a, b, c): shutil.rmtree(p, ignore_errors=True)
chrome(a); chrome(b, '--disable-features=LockProfileCookieDatabase'); chrome(c, '--remote-debugging-port=9333'); time.sleep(40)  # Chrome 每 30 秒才把 cookie 寫進檔案
ytdlp('1. Chrome open, --cookies-from-browser', '--cookies-from-browser', rf'chrome:{a}\Default')
ytdlp('2. Chrome open + LockProfileCookieDatabase disabled', '--cookies-from-browser', rf'chrome:{b}\Default')
out = subprocess.run(['node', str(Path(__file__).with_name('cdp_cookies.mjs')), '9333', str(WORK / 'cookies.txt')], capture_output=True, text=True)
print('\n$ node cdp_cookies.mjs 9333 cookies.txt\n   ', (out.stdout + out.stderr).strip().replace(str(WORK) + os.sep, ''))
ytdlp('3. Chrome open, cookies.txt exported over CDP', '--cookies', str(WORK / 'cookies.txt'))
for p in (a, b, c): close(p)
ytdlp('4. same profile as 1, Chrome closed', '--cookies-from-browser', rf'chrome:{a}\Default')
