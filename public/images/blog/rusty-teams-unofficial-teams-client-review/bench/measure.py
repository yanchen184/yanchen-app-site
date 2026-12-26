"""量 rusty-teams 的啟動時間、記憶體與對外連線，全程不登入。

用法：python measure.py <exe 絕對路徑> <輸出資料夾> [每種模式次數]

兩種模式：
  demo    --demo，內建示範資料，資料庫只在記憶體
  prompt  全新帳號名稱的冷啟動，停在輸入 Email 的畫面，不輸入任何東西
啟動時間＝建立程序到第一個可見主視窗出現。
"""
import csv
import ctypes
import json
import os
import statistics
import subprocess
import sys
import time
from concurrent.futures import ThreadPoolExecutor
from ctypes import wintypes
from pathlib import Path

import psutil

HOLD_SECONDS = 2.5
IDLE_SECONDS = 20
MIN_COMMIT_FREE_GB = 4.0
MAX_WAIT_SECONDS = 1200
MIN_WINDOW_WIDTH = 300
MB = 1024 * 1024
MODES = {"demo": ["--demo"], "prompt": ["--account", "bench-offline"]}

user32 = ctypes.windll.user32
EnumProc = ctypes.WINFUNCTYPE(wintypes.BOOL, wintypes.HWND, wintypes.LPARAM)


class MemoryStatus(ctypes.Structure):
    _fields_ = [("length", wintypes.DWORD), ("load", wintypes.DWORD)] + [
        (name, ctypes.c_ulonglong)
        for name in ("phys", "phys_free", "commit", "commit_free", "virt", "virt_free", "ext")
    ]


def commit_free_gb() -> float:
    status = MemoryStatus(length=ctypes.sizeof(MemoryStatus))
    ctypes.windll.kernel32.GlobalMemoryStatusEx(ctypes.byref(status))
    return round(status.commit_free / 1024**3, 1)


def wait_for_memory() -> float:
    deadline = time.monotonic() + MAX_WAIT_SECONDS
    while (free := commit_free_gb()) < MIN_COMMIT_FREE_GB:
        if time.monotonic() > deadline:
            raise SystemExit(f"可配置記憶體只剩 {free} GB，停止量測")
        time.sleep(1)
    return free


def visible_window(pid: int) -> int | None:
    found = []

    def visit(handle: int, _: int) -> bool:
        owner = wintypes.DWORD()
        user32.GetWindowThreadProcessId(handle, ctypes.byref(owner))
        if owner.value == pid and user32.IsWindowVisible(handle):
            box = wintypes.RECT()
            user32.GetWindowRect(handle, ctypes.byref(box))
            if box.right - box.left >= MIN_WINDOW_WIDTH:
                found.append(handle)
        return True

    user32.EnumWindows(EnumProc(visit), 0)
    return found[0] if found else None


def tree(process: psutil.Process) -> list[psutil.Process]:
    try:
        return [process, *process.children(recursive=True)]
    except (psutil.NoSuchProcess, OSError):
        return [process]


def memory(process: psutil.Process) -> tuple[float, float, list[str]]:
    working = private = 0
    names = []
    for member in tree(process):
        try:
            info = member.memory_info()
            names.append(member.name())
        except psutil.NoSuchProcess:
            continue
        working += info.rss
        private += info.private
    return round(working / MB, 1), round(private / MB, 1), names


def remotes(process: psutil.Process, seen: set[str]) -> None:
    for member in tree(process):
        try:
            for link in member.net_connections(kind="inet"):
                if link.raddr and not link.raddr.ip.startswith("127."):
                    seen.add(f"{link.raddr.ip}:{link.raddr.port}")
        except (psutil.NoSuchProcess, psutil.AccessDenied):
            continue


def launch(exe: str, mode: str, hold: float) -> dict[str, object]:
    free = wait_for_memory()
    env = {**os.environ, "RUSTY_TEAMS_DISABLE_UPDATES": "1"}
    started = time.perf_counter()
    child = subprocess.Popen([exe, *MODES[mode]], env=env, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    process = psutil.Process(child.pid)
    window = None
    while window is None and time.perf_counter() - started < 30:
        window = visible_window(child.pid)
        time.sleep(0.002)
    window_ms = round((time.perf_counter() - started) * 1000) if window else None
    seen = set()
    end = time.perf_counter() + hold
    while time.perf_counter() < end and child.poll() is None:
        remotes(process, seen)
        time.sleep(0.05)
    working, private, names = memory(process)
    cpu = process.cpu_times() if child.poll() is None else None
    alive = child.poll() is None
    for member in reversed(tree(process)):
        try:
            member.kill()
        except psutil.NoSuchProcess:
            pass
    child.wait(10)
    return {
        "mode": mode, "window_ms": window_ms, "alive": alive, "hold_s": hold,
        "working_set_mb": working, "private_mb": private, "processes": len(names),
        "cpu_s": round(cpu.user + cpu.system, 2) if cpu else None,
        "remote": " ".join(sorted(seen)), "commit_free_gb": free,
    }


def main() -> None:
    exe, out = str(Path(sys.argv[1]).resolve()), Path(sys.argv[2]).resolve()
    count = int(sys.argv[3]) if len(sys.argv) > 3 else 8
    out.mkdir(parents=True, exist_ok=True)
    rows = []
    for index in range(count):
        for mode in MODES:
            rows.append({"run": index + 1, "kind": "start", **launch(exe, mode, HOLD_SECONDS)})
    with ThreadPoolExecutor(len(MODES)) as pool:
        idle = pool.map(lambda mode: launch(exe, mode, IDLE_SECONDS), MODES)
        rows.extend({"run": 1, "kind": "idle", **row} for row in idle)
    with open(out / "runs.csv", "w", newline="", encoding="utf-8") as handle:
        writer = csv.DictWriter(handle, fieldnames=list(rows[0]), lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)
    summary = {}
    for mode in MODES:
        starts = [r for r in rows if r["mode"] == mode and r["kind"] == "start"]
        times = [r["window_ms"] for r in starts if r["window_ms"]]
        summary[mode] = {
            "n": len(starts), "window_ms_median": statistics.median(times),
            "window_ms_min": min(times), "window_ms_max": max(times),
            "working_set_mb_median": statistics.median(r["working_set_mb"] for r in starts),
            "private_mb_median": statistics.median(r["private_mb"] for r in starts),
            "idle": next(r for r in rows if r["mode"] == mode and r["kind"] == "idle"),
            "remote_seen": sorted({r["remote"] for r in rows if r["mode"] == mode and r["remote"]}),
        }
    (out / "summary.json").write_text(json.dumps(summary, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(json.dumps(summary, ensure_ascii=False, indent=1))


if __name__ == "__main__":
    main()
