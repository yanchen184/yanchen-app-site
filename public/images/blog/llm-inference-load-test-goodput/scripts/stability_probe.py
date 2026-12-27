#!/usr/bin/env python3
"""Capture before/after stability evidence for one load-test scenario.

Probe commands are supplied through environment variables so the same harness
works with Kubernetes, Docker, systemd, or bare-metal deployments:

* STABILITY_RESTART_COUNT_CMD: prints a cumulative restart count
* STABILITY_OOM_COUNT_CMD: prints a cumulative OOM/OOMKilled count
* STABILITY_GPU_XID_COUNT_CMD: prints a cumulative NVIDIA Xid/reset count
* STABILITY_HEALTH_CMD: exits zero only when the service is healthy

If no counter probes are configured, status is UNKNOWN rather than an invented
PASS. Any positive counter delta or failed post-run health check is FAIL.
"""

from __future__ import annotations

import json
import os
import pathlib
import subprocess
import sys
import time
from typing import Any


COUNTERS = {
    "restart_count": "STABILITY_RESTART_COUNT_CMD",
    "oom_count": "STABILITY_OOM_COUNT_CMD",
    "gpu_xid_count": "STABILITY_GPU_XID_COUNT_CMD",
}


def run_command(command: str, *, numeric: bool) -> dict[str, Any]:
    if not command:
        return {"configured": False, "ok": False, "value": None}
    try:
        result = subprocess.run(
            command,
            shell=True,
            executable="/bin/bash",
            capture_output=True,
            text=True,
            timeout=15,
        )
    except (OSError, subprocess.TimeoutExpired) as error:
        return {
            "configured": True,
            "ok": False,
            "value": None,
            "error": f"{type(error).__name__}: {error}",
        }
    record: dict[str, Any] = {
        "configured": True,
        "ok": result.returncode == 0,
        "returncode": result.returncode,
    }
    if result.returncode != 0:
        record["value"] = None
        record["error"] = (result.stderr or result.stdout).strip()[:500]
        return record
    if numeric:
        text = result.stdout.strip().splitlines()
        try:
            record["value"] = int(float(text[-1].strip())) if text else None
            record["ok"] = record["value"] is not None
        except ValueError:
            record["value"] = None
            record["ok"] = False
            record["error"] = f"非數字輸出：{result.stdout.strip()[:200]}"
    else:
        record["value"] = True
    return record


def capture() -> dict[str, Any]:
    counters = {
        name: run_command(os.getenv(env_name, ""), numeric=True)
        for name, env_name in COUNTERS.items()
    }
    health_command = os.getenv("STABILITY_HEALTH_CMD", "")
    return {
        "epoch": time.time(),
        "counters": counters,
        "health": run_command(health_command, numeric=False),
    }


def evaluate(before: dict, after: dict) -> tuple[str, list[str], dict[str, int | None]]:
    reasons: list[str] = []
    deltas: dict[str, int | None] = {}
    evidence_count = 0
    unknown = False
    for name in COUNTERS:
        left = before["counters"].get(name, {})
        right = after["counters"].get(name, {})
        if not left.get("configured") and not right.get("configured"):
            deltas[name] = None
            continue
        evidence_count += 1
        if not left.get("ok") or not right.get("ok"):
            deltas[name] = None
            unknown = True
            reasons.append(f"{name} probe 無法取得有效數字")
            continue
        delta = int(right["value"]) - int(left["value"])
        deltas[name] = delta
        if delta > 0:
            reasons.append(f"{name} 增加 {delta}")

    health = after.get("health", {})
    if health.get("configured"):
        evidence_count += 1
        if not health.get("ok"):
            reasons.append("壓測後 health probe 失敗")

    failed = any(delta is not None and delta > 0 for delta in deltas.values()) or (
        health.get("configured") and not health.get("ok")
    )
    if failed:
        return "FAIL", reasons, deltas
    if evidence_count == 0 or unknown:
        if evidence_count == 0:
            reasons.append("未設定 restart/OOM/Xid/health probe")
        return "UNKNOWN", reasons, deltas
    return "PASS", reasons, deltas


def main() -> None:
    if len(sys.argv) != 3 or sys.argv[1] not in {"before", "after"}:
        raise SystemExit("usage: stability_probe.py before|after <state.json>")
    phase = sys.argv[1]
    path = pathlib.Path(sys.argv[2])
    if phase == "before":
        state = {
            "status": "PENDING",
            "before": capture(),
            "after": None,
            "deltas": {},
            "reasons": [],
        }
    else:
        if not path.exists():
            raise SystemExit(f"before state 不存在：{path}")
        state = json.loads(path.read_text(encoding="utf-8"))
        state["after"] = capture()
        status, reasons, deltas = evaluate(state["before"], state["after"])
        state.update(status=status, reasons=reasons, deltas=deltas)
    path.write_text(json.dumps(state, ensure_ascii=False, indent=2), encoding="utf-8")
    print(
        json.dumps({"path": str(path), "status": state["status"]}, ensure_ascii=False)
    )


if __name__ == "__main__":
    main()
