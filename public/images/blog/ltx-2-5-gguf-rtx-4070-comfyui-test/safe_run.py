"""在 Windows Job Object 裡執行一個指令，並監看整台電腦的記憶體。只用 Python 標準函式庫。

用法：python safe_run.py --cap-gb 56 --min-free-gb 4 --seconds 30 -- <要執行的指令>
"""
import argparse
import ctypes
import ctypes.wintypes as w
import subprocess
import sys
import time

GB = 1024**3
LIMIT_PRIORITY_CLASS = 0x20
LIMIT_JOB_MEMORY = 0x200
LIMIT_KILL_ON_JOB_CLOSE = 0x2000
BELOW_NORMAL = 0x4000
EXTENDED_LIMIT_INFORMATION = 9
EXIT_KILLED = 3

k32 = ctypes.WinDLL("kernel32", use_last_error=True)


class Basic(ctypes.Structure):
    _fields_ = [("PerProcessUserTimeLimit", ctypes.c_int64), ("PerJobUserTimeLimit", ctypes.c_int64),
                ("LimitFlags", w.DWORD), ("MinimumWorkingSetSize", ctypes.c_size_t),
                ("MaximumWorkingSetSize", ctypes.c_size_t), ("ActiveProcessLimit", w.DWORD),
                ("Affinity", ctypes.c_size_t), ("PriorityClass", w.DWORD), ("SchedulingClass", w.DWORD)]


class Extended(ctypes.Structure):
    _fields_ = [("Basic", Basic), ("Io", ctypes.c_uint64 * 6), ("ProcessMemoryLimit", ctypes.c_size_t),
                ("JobMemoryLimit", ctypes.c_size_t), ("PeakProcessMemoryUsed", ctypes.c_size_t),
                ("PeakJobMemoryUsed", ctypes.c_size_t)]


class MemoryStatus(ctypes.Structure):
    _fields_ = [("dwLength", w.DWORD), ("dwMemoryLoad", w.DWORD)] + [
        (name, ctypes.c_uint64) for name in ("TotalPhys", "AvailPhys", "CommitLimit", "CommitAvail",
                                             "TotalVirtual", "AvailVirtual", "AvailExtendedVirtual")]


k32.CreateJobObjectW.restype = w.HANDLE
k32.CreateJobObjectW.argtypes = [ctypes.c_void_p, w.LPCWSTR]
k32.SetInformationJobObject.argtypes = [w.HANDLE, ctypes.c_int, ctypes.c_void_p, w.DWORD]
k32.QueryInformationJobObject.argtypes = [w.HANDLE, ctypes.c_int, ctypes.c_void_p, w.DWORD, ctypes.c_void_p]
k32.AssignProcessToJobObject.argtypes = [w.HANDLE, w.HANDLE]
k32.TerminateJobObject.argtypes = [w.HANDLE, w.UINT]
k32.GetCurrentProcess.restype = w.HANDLE
k32.GlobalMemoryStatusEx.argtypes = [ctypes.POINTER(MemoryStatus)]


def check(ok):
    if not ok:
        raise ctypes.WinError(ctypes.get_last_error())
    return ok


def create_job(cap_gb):
    job = check(k32.CreateJobObjectW(None, None))
    info = Extended()
    info.Basic.LimitFlags = LIMIT_JOB_MEMORY | LIMIT_PRIORITY_CLASS | LIMIT_KILL_ON_JOB_CLOSE
    info.Basic.PriorityClass = BELOW_NORMAL
    info.JobMemoryLimit = int(cap_gb * GB)
    check(k32.SetInformationJobObject(job, EXTENDED_LIMIT_INFORMATION, ctypes.byref(info), ctypes.sizeof(info)))
    # 先把自己放進 Job，之後啟動的子程序會自動繼承。
    check(k32.AssignProcessToJobObject(job, k32.GetCurrentProcess()))
    return job


def job_peak_gb(job):
    info = Extended()
    check(k32.QueryInformationJobObject(job, EXTENDED_LIMIT_INFORMATION, ctypes.byref(info),
                                        ctypes.sizeof(info), None))
    return info.PeakJobMemoryUsed / GB


def memory():
    status = MemoryStatus(dwLength=ctypes.sizeof(MemoryStatus))
    check(k32.GlobalMemoryStatusEx(ctypes.byref(status)))
    return status.AvailPhys / GB, 1 - status.CommitAvail / status.CommitLimit


def log(message):
    print(time.strftime("%H:%M:%S"), message, file=sys.stderr, flush=True)


def watch(proc, job, args):
    low_since = None
    while True:
        try:
            return proc.wait(timeout=args.interval)
        except subprocess.TimeoutExpired:
            pass
        free_gb, commit = memory()
        now = time.monotonic()
        low_since = (low_since or now) if free_gb < args.min_free_gb else None
        low_for = now - low_since if low_since else 0
        log(f"free={free_gb:.1f}GB commit={commit:.0%} job_peak={job_peak_gb(job):.1f}GB low_for={low_for:.0f}s")
        if commit > args.max_commit or (low_since and low_for >= args.seconds):
            log("KILL: memory limit reached")
            k32.TerminateJobObject(job, EXIT_KILLED)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--cap-gb", type=float, default=56)
    parser.add_argument("--min-free-gb", type=float, default=4)
    parser.add_argument("--seconds", type=float, default=30)
    parser.add_argument("--max-commit", type=float, default=0.85)
    parser.add_argument("--interval", type=float, default=10)
    parser.add_argument("command", nargs=argparse.REMAINDER)
    args = parser.parse_args()
    command = args.command[1:] if args.command[:1] == ["--"] else args.command
    if not command:
        parser.error("缺少要執行的指令")
    job = create_job(args.cap_gb)
    log(f"job cap={args.cap_gb:g}GB, kill if free<{args.min_free_gb:g}GB for {args.seconds:g}s")
    sys.exit(watch(subprocess.Popen(command), job, args))


if __name__ == "__main__":
    main()
