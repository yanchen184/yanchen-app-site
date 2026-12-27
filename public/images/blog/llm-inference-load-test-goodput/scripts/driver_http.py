#!/usr/bin/env python3
"""HTTP / OpenAI-SSE AI inference load driver.

Supports two complementary load models:

* closed_loop: fixed concurrent clients; each client sends the next request after
  the previous response. Useful for maximum-throughput and connection-cap tests.
* open_loop: requests are scheduled independently of response completion using
  constant, Poisson, or Gamma inter-arrival times. Latency starts at the scheduled
  arrival time, so client-side queueing is not hidden by coordinated omission.

The OpenAI-SSE adapter records TTFT, inter-chunk latency, TPOT when token usage is
available, aggregate token throughput, and per-request SLO attainment/goodput.
TTFT counts the first non-empty content or reasoning chunk. --save-outputs N keeps
the full text of the first N successful responses for side-by-side comparison.
Only the Python standard library is required.
"""

from __future__ import annotations

import argparse
import concurrent.futures
import json
import math
import random
import statistics
import threading
import time
import urllib.error
import urllib.request
from typing import Any


def load_cases(path: str) -> list[dict]:
    with open(path, encoding="utf-8") as f:
        data = json.load(f)
    cases = data["cases"] if isinstance(data, dict) and "cases" in data else data
    if not isinstance(cases, list) or not cases:
        raise SystemExit("cases 檔必須是非空 list 或 {cases:[...]}")
    if not all(isinstance(item, dict) for item in cases):
        raise SystemExit("cases 每一筆都必須是 object")
    return cases


def build_payload(template: Any, case: dict) -> Any:
    """Recursively substitute "$field" strings with values from one case."""
    if isinstance(template, dict):
        return {key: build_payload(value, case) for key, value in template.items()}
    if isinstance(template, list):
        return [build_payload(value, case) for value in template]
    if isinstance(template, str) and template.startswith("$"):
        return case.get(template[1:], "")
    return template


def get_path(value: Any, path: str | None, default: Any = None) -> Any:
    if not path:
        return default
    current = value
    for part in path.split("."):
        if isinstance(current, dict):
            current = current.get(part, default)
        elif isinstance(current, list) and part.isdigit():
            index = int(part)
            current = current[index] if index < len(current) else default
        else:
            return default
        if current is default:
            return default
    return current


def percentile(values: list[float], pct: float) -> float | None:
    """Nearest-rank percentile, suitable for tail-latency acceptance checks."""
    if not values:
        return None
    ordered = sorted(values)
    rank = max(1, math.ceil((pct / 100.0) * len(ordered)))
    return ordered[min(rank - 1, len(ordered) - 1)]


def _round(value: float | None, digits: int = 6) -> float | None:
    return round(value, digits) if value is not None else None


def _openai_content(chunk: dict) -> str:
    choices = chunk.get("choices") or []
    if choices and isinstance(choices[0], dict):
        first = choices[0]
        delta = first.get("delta") or {}
        if isinstance(delta, dict) and delta.get("content") is not None:
            return str(delta["content"])
        if first.get("text") is not None:
            return str(first["text"])
    if chunk.get("text") is not None:
        return str(chunk["text"])
    return ""


def _openai_reasoning(chunk: dict) -> str:
    """Return reasoning text; servers name the field differently."""
    choices = chunk.get("choices") or []
    delta = choices[0].get("delta") if choices and isinstance(choices[0], dict) else None
    if not isinstance(delta, dict):
        return ""
    return str(delta.get("reasoning") or delta.get("reasoning_content") or "")


def _usage_from_obj(obj: Any) -> tuple[int | None, int | None]:
    usage = obj.get("usage") if isinstance(obj, dict) else None
    if not isinstance(usage, dict):
        return None, None
    input_tokens = usage.get("prompt_tokens", usage.get("input_tokens"))
    output_tokens = usage.get("completion_tokens", usage.get("output_tokens"))
    return (
        int(input_tokens) if isinstance(input_tokens, (int, float)) else None,
        int(output_tokens) if isinstance(output_tokens, (int, float)) else None,
    )


def _meets_slo(record: dict, thresholds: dict[str, float] | None) -> bool:
    if not record.get("ok"):
        return False
    checks = {
        "e2e_latency_max_s": "latency_s",
        "ttft_max_s": "ttft_s",
        "tpot_max_s": "tpot_s",
    }
    for threshold_name, metric_name in checks.items():
        limit = (thresholds or {}).get(threshold_name)
        if limit is None:
            continue
        value = record.get(metric_name)
        # A configured SLO without a measurable metric is not evidence of a pass.
        if value is None or value > limit:
            return False
    return True


def fire_one(
    url: str,
    headers: dict,
    payload: dict,
    timeout_s: float,
    result_field: str | None,
    adapter: str = "http_json",
    scheduled_perf: float | None = None,
    thresholds: dict[str, float] | None = None,
) -> dict:
    body = json.dumps(payload).encode("utf-8")
    request = urllib.request.Request(
        url,
        data=body,
        headers={"Content-Type": "application/json", **headers},
        method="POST",
    )
    started_perf = time.monotonic()
    scheduled_perf = scheduled_perf if scheduled_perf is not None else started_perf
    record: dict[str, Any] = {
        "start_epoch": time.time(),
        "queue_delay_s": _round(max(0.0, started_perf - scheduled_perf)),
        "adapter": adapter,
    }
    try:
        with urllib.request.urlopen(request, timeout=timeout_s) as response:
            headers_perf = time.monotonic()
            record["status"] = response.status
            record["ttfb_s"] = _round(headers_perf - scheduled_perf)

            if adapter == "openai_sse":
                content_parts: list[str] = []
                reasoning_parts: list[str] = []
                content_times: list[float] = []
                input_tokens = output_tokens = None
                for raw_line in response:
                    line = raw_line.decode("utf-8", "replace").strip()
                    if not line.startswith("data:"):
                        continue
                    data = line[5:].strip()
                    if not data or data == "[DONE]":
                        continue
                    try:
                        chunk = json.loads(data)
                    except json.JSONDecodeError:
                        continue
                    observed = time.monotonic()
                    content = _openai_content(chunk)
                    reasoning = _openai_reasoning(chunk)
                    if content:
                        content_parts.append(content)
                    if reasoning:
                        reasoning_parts.append(reasoning)
                    if content or reasoning:
                        content_times.append(observed)
                    chunk_input, chunk_output = _usage_from_obj(chunk)
                    input_tokens = (
                        chunk_input if chunk_input is not None else input_tokens
                    )
                    output_tokens = (
                        chunk_output if chunk_output is not None else output_tokens
                    )

                record["output_text"] = "".join(content_parts)
                record["output_chars"] = len(record["output_text"])
                record["reasoning_chars"] = len("".join(reasoning_parts))
                record["input_tokens"] = input_tokens
                record["output_tokens"] = output_tokens
                if content_times:
                    record["ttft_s"] = _round(content_times[0] - scheduled_perf)
                    gaps = [
                        later - earlier
                        for earlier, later in zip(content_times, content_times[1:])
                    ]
                    record["inter_chunk_latencies_s"] = [_round(gap) for gap in gaps]
                    if output_tokens and output_tokens > 1:
                        finished = time.monotonic()
                        record["tpot_s"] = _round(
                            (finished - content_times[0]) / (output_tokens - 1)
                        )
                    elif gaps:
                        record["tpot_s"] = _round(statistics.mean(gaps))
            else:
                raw = response.read()
                try:
                    parsed = json.loads(raw)
                except json.JSONDecodeError:
                    parsed = None
                result = get_path(parsed, result_field, None)
                record["output_text"] = (
                    str(result)
                    if result is not None
                    else raw.decode("utf-8", "replace")
                )
                record["output_chars"] = (
                    len(str(result)) if result is not None else len(raw)
                )
                input_tokens, output_tokens = _usage_from_obj(parsed)
                record["input_tokens"] = input_tokens
                record["output_tokens"] = output_tokens
    except urllib.error.HTTPError as error:
        record["status"] = error.code
        record["error"] = error.read()[:500].decode("utf-8", "replace")
    except Exception as error:  # network errors must be retained as benchmark data
        record["status"] = 0
        record["error"] = f"{type(error).__name__}: {error}"

    finished_perf = time.monotonic()
    record["service_latency_s"] = _round(finished_perf - started_perf)
    record["latency_s"] = _round(finished_perf - scheduled_perf)
    record["ok"] = 200 <= int(record.get("status", 0)) < 300
    record["meets_slo"] = _meets_slo(record, thresholds)
    return record


def _next_interval(
    rng: random.Random, request_rate: float, arrival_pattern: str, burstiness: float
) -> float:
    if arrival_pattern == "constant":
        return 1.0 / request_rate
    if arrival_pattern == "poisson":
        return rng.expovariate(request_rate)
    if arrival_pattern == "gamma":
        if burstiness <= 0:
            raise ValueError("burstiness 必須 > 0")
        return rng.gammavariate(burstiness, 1.0 / (request_rate * burstiness))
    raise ValueError(f"不支援 arrival_pattern={arrival_pattern}")


def _summarize(
    records: list[dict],
    *,
    label: str,
    n_clients: int,
    rounds: int,
    wall_s: float,
    started_epoch: float,
    load_mode: str,
    request_rate: float | None,
    arrival_pattern: str,
    warmup_requests: int,
    seed: int,
) -> dict:
    successful = [record for record in records if record.get("ok")]
    latencies = [float(record["latency_s"]) for record in successful]
    ttfts = [
        float(record["ttft_s"])
        for record in successful
        if record.get("ttft_s") is not None
    ]
    tpots = [
        float(record["tpot_s"])
        for record in successful
        if record.get("tpot_s") is not None
    ]
    chunk_gaps = [
        float(gap)
        for record in successful
        for gap in record.get("inter_chunk_latencies_s", [])
        if gap is not None
    ]
    queue_delays = [
        float(record["queue_delay_s"])
        for record in records
        if record.get("queue_delay_s") is not None
    ]
    input_tokens = [
        int(record["input_tokens"])
        for record in successful
        if record.get("input_tokens") is not None
    ]
    output_tokens = [
        int(record["output_tokens"])
        for record in successful
        if record.get("output_tokens") is not None
    ]
    good = sum(1 for record in records if record.get("meets_slo"))
    total = len(records)
    summary = {
        "workload": label,
        "type": "http",
        "clients": n_clients,
        "rounds": rounds,
        "load_mode": load_mode,
        "offered_request_rate_per_s": request_rate,
        "arrival_pattern": arrival_pattern
        if load_mode == "open_loop"
        else "closed_loop",
        "warmup_requests": warmup_requests,
        "seed": seed,
        "n_tasks": total,
        "n_ok": len(successful),
        "n_fail": total - len(successful),
        "success_rate_pct": _round(100.0 * len(successful) / total, 3)
        if total
        else 0.0,
        "slo_attainment_pct": _round(100.0 * good / total, 3) if total else 0.0,
        "goodput_req_per_s": _round(good / wall_s) if wall_s else 0.0,
        "wall_s": _round(wall_s),
        "start_epoch": started_epoch,
        "end_epoch": started_epoch + wall_s,
        "request_throughput_per_s": _round(len(successful) / wall_s) if wall_s else 0.0,
        "throughput_req_per_min": _round(len(successful) / wall_s * 60)
        if wall_s
        else 0.0,
        "total_input_tokens": sum(input_tokens),
        "total_output_tokens": sum(output_tokens),
        "input_token_throughput_per_s": _round(sum(input_tokens) / wall_s)
        if wall_s
        else 0.0,
        "output_token_throughput_per_s": _round(sum(output_tokens) / wall_s)
        if wall_s
        else 0.0,
    }
    for name, values in (
        ("latency", latencies),
        ("ttft", ttfts),
        ("tpot", tpots),
        ("inter_chunk_latency", chunk_gaps),
        ("queue_delay", queue_delays),
    ):
        summary[f"{name}_p50_s"] = _round(percentile(values, 50))
        summary[f"{name}_p95_s"] = _round(percentile(values, 95))
        summary[f"{name}_p99_s"] = _round(percentile(values, 99))
        summary[f"{name}_max_s"] = _round(max(values)) if values else None
    return summary


def run(
    url,
    headers,
    cases,
    template,
    n_clients,
    rounds,
    timeout_s,
    stop_file,
    result_field,
    label,
    *,
    adapter="http_json",
    load_mode="closed_loop",
    request_rate=None,
    arrival_pattern="poisson",
    burstiness=1.0,
    duration_s=None,
    max_requests=None,
    warmup_requests=0,
    seed=42,
    thresholds=None,
):
    if n_clients < 1:
        raise ValueError("clients 必須 >= 1")
    if load_mode == "open_loop" and (request_rate is None or request_rate <= 0):
        raise ValueError("open_loop 需要 request_rate > 0")

    # Warmup is deliberately excluded from all reported distributions.
    for index in range(warmup_requests):
        case = cases[index % len(cases)]
        fire_one(
            url,
            headers,
            build_payload(template, case),
            timeout_s,
            result_field,
            adapter,
            thresholds=thresholds,
        )

    records: list[dict] = []
    started_perf = time.monotonic()
    started_epoch = time.time()
    default_total = n_clients * rounds
    limit = (
        max_requests
        if max_requests is not None
        else (default_total if duration_s is None else 2**63 - 1)
    )

    if load_mode == "open_loop":
        rng = random.Random(seed)
        futures: list[concurrent.futures.Future] = []
        target = started_perf
        index = 0
        with concurrent.futures.ThreadPoolExecutor(max_workers=n_clients) as pool:
            while index < limit:
                if duration_s is not None and target - started_perf >= duration_s:
                    break
                delay = target - time.monotonic()
                if delay > 0:
                    time.sleep(delay)
                case = cases[index % len(cases)]
                futures.append(
                    pool.submit(
                        fire_one,
                        url,
                        headers,
                        build_payload(template, case),
                        timeout_s,
                        result_field,
                        adapter,
                        target,
                        thresholds,
                    )
                )
                index += 1
                target += _next_interval(
                    rng, float(request_rate), arrival_pattern, float(burstiness)
                )
            records = [
                {**future.result(), "case_index": i % len(cases)}
                for i, future in enumerate(futures)
            ]
    else:
        lock = threading.Lock()
        counter = {"index": 0}
        deadline = started_perf + float(duration_s) if duration_s is not None else None

        def worker() -> None:
            while True:
                with lock:
                    if counter["index"] >= limit:
                        return
                    if deadline is not None and time.monotonic() >= deadline:
                        return
                    index = counter["index"]
                    counter["index"] += 1
                case = cases[index % len(cases)]
                record = fire_one(
                    url,
                    headers,
                    build_payload(template, case),
                    timeout_s,
                    result_field,
                    adapter,
                    thresholds=thresholds,
                )
                with lock:
                    records.append({**record, "case_index": index % len(cases)})

        threads = [threading.Thread(target=worker) for _ in range(n_clients)]
        for thread in threads:
            thread.start()
        for thread in threads:
            thread.join()

    wall_s = time.monotonic() - started_perf
    if stop_file:
        with open(stop_file, "w", encoding="utf-8") as file:
            file.write("done\n")

    summary = _summarize(
        records,
        label=label,
        n_clients=n_clients,
        rounds=rounds,
        wall_s=wall_s,
        started_epoch=started_epoch,
        load_mode=load_mode,
        request_rate=request_rate,
        arrival_pattern=arrival_pattern,
        warmup_requests=warmup_requests,
        seed=seed,
    )
    return {"summary": summary, "records": records}


def keep_output_samples(records: list[dict], limit: int) -> list[dict]:
    """Keep output_text on the first `limit` successful records only."""
    kept = 0
    trimmed = []
    for record in records:
        keep = kept < limit and record.get("ok") and "output_text" in record
        kept += bool(keep)
        trimmed.append(
            record
            if keep
            else {key: value for key, value in record.items() if key != "output_text"}
        )
    return trimmed


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--url", required=True)
    parser.add_argument("--cases", required=True)
    parser.add_argument("--payload-template", required=True)
    parser.add_argument("--clients", type=int, required=True)
    parser.add_argument("--rounds", type=int, default=3)
    parser.add_argument("--timeout", type=float, default=600)
    parser.add_argument("--stop-file", default="")
    parser.add_argument("--result-field", default="")
    parser.add_argument("--header", action="append", default=[])
    parser.add_argument("--label", default="A")
    parser.add_argument(
        "--adapter", choices=("http_json", "openai_sse"), default="http_json"
    )
    parser.add_argument(
        "--load-mode", choices=("closed_loop", "open_loop"), default="closed_loop"
    )
    parser.add_argument("--request-rate", type=float)
    parser.add_argument(
        "--arrival-pattern", choices=("constant", "poisson", "gamma"), default="poisson"
    )
    parser.add_argument("--burstiness", type=float, default=1.0)
    parser.add_argument("--duration", type=float)
    parser.add_argument("--max-requests", type=int)
    parser.add_argument("--warmup-requests", type=int, default=0)
    parser.add_argument("--seed", type=int, default=42)
    parser.add_argument("--slo-e2e", type=float)
    parser.add_argument("--slo-ttft", type=float)
    parser.add_argument("--slo-tpot", type=float)
    parser.add_argument("--save-outputs", type=int, default=0)
    parser.add_argument("--output", required=True)
    args = parser.parse_args()

    headers = {}
    for header in args.header:
        key, separator, value = header.partition(":")
        if not separator:
            raise SystemExit(f"header 格式錯誤：{header!r}")
        headers[key.strip()] = value.strip()
    thresholds = {
        key: value
        for key, value in {
            "e2e_latency_max_s": args.slo_e2e,
            "ttft_max_s": args.slo_ttft,
            "tpot_max_s": args.slo_tpot,
        }.items()
        if value is not None
    }
    result = run(
        args.url,
        headers,
        load_cases(args.cases),
        json.loads(args.payload_template),
        args.clients,
        args.rounds,
        args.timeout,
        args.stop_file,
        args.result_field or None,
        args.label,
        adapter=args.adapter,
        load_mode=args.load_mode,
        request_rate=args.request_rate,
        arrival_pattern=args.arrival_pattern,
        burstiness=args.burstiness,
        duration_s=args.duration,
        max_requests=args.max_requests,
        warmup_requests=args.warmup_requests,
        seed=args.seed,
        thresholds=thresholds,
    )
    result = {
        **result,
        "records": keep_output_samples(result["records"], args.save_outputs),
    }
    with open(args.output, "w", encoding="utf-8") as file:
        json.dump(result, file, ensure_ascii=False, indent=2)
    print(json.dumps(result["summary"], ensure_ascii=False), flush=True)


if __name__ == "__main__":
    main()
