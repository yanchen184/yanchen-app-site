"""Claude Code 工作時開短影音視窗，輪到你時關掉。用法：moyu.py open|close|login（open／close 由 hook 呼叫，stdin 是 hook JSON）"""
import ctypes
import json
import os
import subprocess
import sys
import time
import uuid
from ctypes import wintypes
from pathlib import Path

SITES = [
    "https://www.instagram.com/reels/",
    "https://www.youtube.com/shorts",
    "https://www.douyin.com/",
]
DELAY_SECONDS = float(os.environ.get("MOYU_DELAY", "5"))
CHROME = r"C:\Program Files\Google\Chrome\Application\chrome.exe"
HOME = Path(os.environ["LOCALAPPDATA"]) / "moyu"
PROFILE = HOME / "chrome-profile"
ACTIVE = HOME / "active"
MAX_WATCH_SECONDS = 6 * 3600

HWND_MESSAGE = wintypes.HWND(-3)
WM_CLOSE = 0x0010
SW_RESTORE = 9
SPI_GETWORKAREA = 0x0030

user32 = ctypes.WinDLL("user32", use_last_error=True)
user32.FindWindowExW.argtypes = [wintypes.HWND, wintypes.HWND, wintypes.LPCWSTR, wintypes.LPCWSTR]
user32.FindWindowExW.restype = wintypes.HWND
EnumProc = ctypes.WINFUNCTYPE(wintypes.BOOL, wintypes.HWND, wintypes.LPARAM)


def window_pid(hwnd):
    pid = wintypes.DWORD()
    user32.GetWindowThreadProcessId(hwnd, ctypes.byref(pid))
    return pid.value


def feed_windows():
    """只回傳 PROFILE 這個 Chrome 的視窗；Chrome 用 profile 路徑當隱藏訊息視窗的標題。"""
    marker = user32.FindWindowExW(HWND_MESSAGE, None, "Chrome_MessageWindow", str(PROFILE))
    if not marker:
        return []
    browser, found = window_pid(marker), []

    def visit(hwnd, _):
        name = ctypes.create_unicode_buffer(64)
        user32.GetClassNameW(hwnd, name, 64)
        titled = user32.GetWindowTextLengthW(hwnd) > 0
        if name.value == "Chrome_WidgetWin_1" and titled and window_pid(hwnd) == browser:
            found.append(hwnd)
        return True

    user32.EnumWindows(EnumProc(visit), 0)
    return found


def wait_for_windows(count, timeout=15):
    deadline = time.time() + timeout
    while len(feed_windows()) < count and time.time() < deadline:
        time.sleep(0.1)


def launch(*args):
    subprocess.Popen([CHROME, f"--user-data-dir={PROFILE}", "--no-first-run", "--no-default-browser-check", *args],
                     stdin=subprocess.DEVNULL, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)


def tile(windows):
    area = wintypes.RECT()
    user32.SystemParametersInfoW(SPI_GETWORKAREA, 0, ctypes.byref(area), 0)
    width = (area.right - area.left) // len(windows)
    for i, hwnd in enumerate(windows):
        user32.ShowWindow(hwnd, SW_RESTORE)
        user32.MoveWindow(hwnd, area.left + i * width, area.top, width, area.bottom - area.top, True)


def close_windows():
    for hwnd in feed_windows():
        user32.PostMessageW(hwnd, WM_CLOSE, 0, 0)


def launch_feeds(still_working):
    for i, url in enumerate(SITES, 1):
        launch(f"--app={url}")
        wait_for_windows(i)
    if windows := feed_windows():
        tile(windows)
    if not still_working():
        close_windows()


def on_open(hook):
    """開窗後留著等「工作中」票被 Stop／Interrupt 的 close 刪掉，才結束。"""
    session = hook["session_id"]
    ticket, token = ACTIVE / session, uuid.uuid4().hex
    ACTIVE.mkdir(parents=True, exist_ok=True)
    ticket.write_text(token)
    still_working = lambda: ticket.exists() and ticket.read_text() == token
    open_at, deadline = time.time() + DELAY_SECONDS, time.time() + MAX_WATCH_SECONDS

    while still_working() and time.time() < deadline:
        if open_at and time.time() >= open_at:
            open_at = None
            if not feed_windows():
                launch_feeds(still_working)
        time.sleep(0.5)


def on_close(hook):
    (ACTIVE / hook["session_id"]).unlink(missing_ok=True)
    close_windows()


def main():
    action = sys.argv[1]
    if action == "login":
        return launch(*SITES)
    if os.environ.get("CLAUDE_CODE_ENTRYPOINT", "").startswith("sdk"):
        return
    {"open": on_open, "close": on_close}[action](json.load(sys.stdin))


if __name__ == "__main__":
    main()
