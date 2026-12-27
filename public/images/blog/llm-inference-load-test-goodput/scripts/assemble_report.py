#!/usr/bin/env python3
"""Assemble load-test JSON/CSV artifacts into a self-contained HTML report.

The report renders six real SVG charts without external JavaScript dependencies.
Missing stability evidence is UNKNOWN and can never produce an all-green verdict.
Multiple ``*_runN`` files are aggregated and run-to-run throughput CV is reported.
"""

from __future__ import annotations

import argparse
import csv
import html
import json
import math
import pathlib
import statistics
from typing import Any


def load_json(path: pathlib.Path) -> dict | None:
    if not path.exists():
        return None
    return json.loads(path.read_text(encoding="utf-8"))


def percentile(values: list[float], pct: float) -> float | None:
    if not values:
        return None
    ordered = sorted(values)
    rank = max(1, math.ceil((pct / 100.0) * len(ordered)))
    return ordered[min(rank - 1, len(ordered) - 1)]


def number(value: Any) -> float | None:
    try:
        return float(value) if value not in (None, "") else None
    except (TypeError, ValueError):
        return None


def round_or_none(value: float | None, digits: int = 4) -> float | None:
    return round(value, digits) if value is not None else None


def find_run_files(
    indir: pathlib.Path, prefix: str, scenario: str
) -> list[pathlib.Path]:
    repeated = sorted(indir.glob(f"{prefix}_{scenario}_run*.json"))
    if repeated:
        return repeated
    legacy = indir / f"{prefix}_{scenario}.json"
    return [legacy] if legacy.exists() else []


def aggregate_runs(paths: list[pathlib.Path]) -> dict | None:
    objects = [load_json(path) for path in paths]
    objects = [obj for obj in objects if obj]
    if not objects:
        return None
    summaries = [obj.get("summary", {}) for obj in objects]
    records = [record for obj in objects for record in obj.get("records", [])]
    successful = [
        record
        for record in records
        if record.get("ok") or 200 <= int(record.get("status", 0)) < 300
    ]

    def record_values(*names: str) -> list[float]:
        values = []
        for record in successful:
            for name in names:
                value = number(record.get(name))
                if value is not None:
                    values.append(value)
                    break
        return values

    def summary_mean(name: str) -> float | None:
        values = [number(summary.get(name)) for summary in summaries]
        present = [value for value in values if value is not None]
        return statistics.mean(present) if present else None

    latencies = record_values("latency_s", "e2e_latency_s")
    ttfts = record_values("ttft_s")
    tpots = record_values("tpot_s")
    tails = record_values("tail_latency_s")
    rtfs = record_values("rtf_wall")
    wall_s = sum(number(summary.get("wall_s")) or 0 for summary in summaries)
    n_ok = sum(int(summary.get("n_ok", 0)) for summary in summaries)
    n_fail = sum(int(summary.get("n_fail", 0)) for summary in summaries)
    total = n_ok + n_fail
    throughputs = [
        number(summary.get("request_throughput_per_s"))
        for summary in summaries
        if number(summary.get("request_throughput_per_s")) is not None
    ]
    goodputs = [
        number(summary.get("goodput_req_per_s"))
        for summary in summaries
        if number(summary.get("goodput_req_per_s")) is not None
    ]
    result: dict[str, Any] = {
        "run_count": len(summaries),
        "type": summaries[0].get("type"),
        "clients": summaries[0].get("clients"),
        "offered_request_rate_per_s": summaries[0].get("offered_request_rate_per_s"),
        "n_ok": n_ok,
        "n_fail": n_fail,
        "success_rate_pct": round_or_none(100 * n_ok / total) if total else 0,
        "slo_attainment_pct": round_or_none(
            statistics.mean(
                [
                    number(summary.get("slo_attainment_pct")) or 0
                    for summary in summaries
                ]
            )
        ),
        "wall_s": round_or_none(wall_s),
        "request_throughput_per_s": round_or_none(
            statistics.mean(throughputs) if throughputs else None
        ),
        "goodput_req_per_s": round_or_none(
            statistics.mean(goodputs) if goodputs else None
        ),
        "throughput_cv_pct": round_or_none(
            100 * statistics.stdev(throughputs) / statistics.mean(throughputs)
            if len(throughputs) > 1 and statistics.mean(throughputs)
            else 0
        ),
        "total_input_tokens": sum(
            int(summary.get("total_input_tokens", 0)) for summary in summaries
        ),
        "total_output_tokens": sum(
            int(summary.get("total_output_tokens", 0)) for summary in summaries
        ),
        "output_token_throughput_per_s": round_or_none(
            summary_mean("output_token_throughput_per_s")
        ),
    }
    for name, values, fallback_prefix in (
        ("latency", latencies, "latency"),
        ("ttft", ttfts, "ttft"),
        ("tpot", tpots, "tpot"),
        ("tail_latency", tails, "tail_latency"),
        ("rtf", rtfs, "rtf"),
    ):
        for pct in (50, 95, 99):
            key = f"{name}_p{pct}" + ("" if name == "rtf" else "_s")
            fallback_key = f"{fallback_prefix}_p{pct}" + ("" if name == "rtf" else "_s")
            result[key] = round_or_none(
                percentile(values, pct) if values else summary_mean(fallback_key)
            )
    return result


def aggregate_stability(indir: pathlib.Path, scenario: str) -> dict:
    paths = sorted(indir.glob(f"stability_{scenario}_run*.json"))
    legacy = indir / f"stability_{scenario}.json"
    if not paths and legacy.exists():
        paths = [legacy]
    states = [load_json(path) for path in paths]
    states = [state for state in states if state]
    if not states:
        return {
            "status": "UNKNOWN",
            "reasons": ["沒有 stability artifact"],
            "run_count": 0,
        }
    statuses = [state.get("status", "UNKNOWN") for state in states]
    if "FAIL" in statuses:
        status = "FAIL"
    elif all(item == "PASS" for item in statuses):
        status = "PASS"
    else:
        status = "UNKNOWN"
    return {
        "status": status,
        "reasons": [reason for state in states for reason in state.get("reasons", [])],
        "run_count": len(states),
    }


def read_metrics(indir: pathlib.Path, scenario_names: list[str]) -> dict:
    rows: list[dict] = []
    for scenario in scenario_names:
        paths = sorted(indir.glob(f"metrics_{scenario}_run*.csv"))
        legacy = indir / f"metrics_{scenario}.csv"
        if not paths and legacy.exists():
            paths = [legacy]
        for path in paths:
            with path.open(encoding="utf-8") as file:
                for row in csv.DictReader(file):
                    row["scenario"] = scenario
                    rows.append(row)
    return {
        "samples": [
            {
                "scenario": row["scenario"],
                "epoch": number(row.get("epoch")),
                "gpu_util_pct": number(row.get("gpu_util_pct")),
                "gpu_mem_used_mb": number(row.get("gpu_mem_used_mb")),
                "gpu_power_w": number(row.get("gpu_power_w")),
                "node_mem_used_mb": number(row.get("node_mem_used_mb")),
                "cpu_used_pct": (
                    100 - number(row.get("cpu_idle_pct"))
                    if number(row.get("cpu_idle_pct")) is not None
                    else None
                ),
                "queue_depth": number(row.get("queue_depth")),
                "kv_cache_pct": number(row.get("kv_cache_pct")),
            }
            for row in rows
        ]
    }


def format_metric(value: float | None, suffix: str = "", digits: int = 2) -> str:
    if value is None:
        return "—"
    return f"{value:.{digits}f}{suffix}"


def check_side(summary: dict | None, expected: bool, thresholds: dict) -> dict:
    if not expected:
        return {"expected": False, "pass": True, "missing": [], "failures": []}
    if not summary:
        return {
            "expected": True,
            "pass": False,
            "missing": ["結果檔"],
            "failures": [],
        }
    missing: list[str] = []
    failures: list[str] = []
    success_min = 100 * thresholds.get("success_rate_min", 1.0)
    if (summary.get("success_rate_pct") or 0) < success_min:
        failures.append("成功率")
    checks = [
        (
            "latency_p95_s",
            thresholds.get("e2e_latency_max_s", thresholds.get("p95_latency_max_s")),
            "E2E P95",
        )
    ]
    if summary.get("type") == "ws_stream":
        checks.extend(
            [
                (
                    "tail_latency_p95_s",
                    thresholds.get("ws_tail_latency_max_s"),
                    "WS tail P95",
                ),
                ("rtf_p95", thresholds.get("rtf_max"), "RTF P95"),
            ]
        )
    else:
        checks.extend(
            [
                ("ttft_p95_s", thresholds.get("ttft_max_s"), "TTFT P95"),
                ("tpot_p95_s", thresholds.get("tpot_max_s"), "TPOT P95"),
            ]
        )
    for metric, limit, label in checks:
        if limit is None:
            continue
        value = summary.get(metric)
        if value is None:
            missing.append(label)
        elif value > limit:
            failures.append(label)
    return {
        "expected": True,
        "pass": not missing and not failures,
        "missing": missing,
        "failures": failures,
    }


def verdict_for(
    sides: list[dict], stability: dict, require_stability: bool
) -> tuple[str, str]:
    missing = [item for side in sides for item in side["missing"]]
    failures = [item for side in sides for item in side["failures"]]
    if require_stability:
        if stability["status"] == "FAIL":
            failures.append("OOM／Restart／Health")
        elif stability["status"] != "PASS":
            missing.append("穩定性 probe")
    if failures:
        return "fail", "❌ " + "、".join(dict.fromkeys(failures)) + " 超標"
    if missing:
        return "unknown", "⚪ 證據不足：" + "、".join(dict.fromkeys(missing))
    return "pass", "✅ 全過"


def build(cfg: dict, indir: pathlib.Path) -> dict:
    thresholds = cfg.get("thresholds") or {}
    rows = []
    points = []
    scenario_names = [str(item["name"]) for item in cfg["scenario_matrix"]]
    for scenario in cfg["scenario_matrix"]:
        name = str(scenario["name"])
        side_a = aggregate_runs(find_run_files(indir, "A", name))
        side_b = aggregate_runs(find_run_files(indir, "B", name))
        stability = aggregate_stability(indir, name)
        checks = [
            check_side(side_a, int(scenario.get("http", 0)) > 0, thresholds),
            check_side(side_b, int(scenario.get("ws", 0)) > 0, thresholds),
        ]
        verdict_class, verdict_text = verdict_for(
            checks, stability, bool(thresholds.get("zero_oom_restart"))
        )

        def side_text(summary: dict | None, key: str, suffix: str = "") -> str:
            return format_metric(summary.get(key), suffix) if summary else "—"

        rows.append(
            "<tr>"
            f"<td><b>{html.escape(name)}</b><br><span class=muted>"
            f"{html.escape(str(scenario.get('note', '')))}</span></td>"
            f"<td>{scenario.get('http', 0)}A + {scenario.get('ws', 0)}B</td>"
            f"<td>{side_text(side_a, 'latency_p95_s', 's')} / "
            f"{side_text(side_b, 'latency_p95_s', 's')}</td>"
            f"<td>{side_text(side_a, 'ttft_p95_s', 's')} / "
            f"{side_text(side_a, 'tpot_p95_s', 's')}</td>"
            f"<td>{side_text(side_b, 'tail_latency_p95_s', 's')} / "
            f"{side_text(side_b, 'rtf_p95')}</td>"
            f"<td>{side_text(side_a, 'request_throughput_per_s')} / "
            f"{side_text(side_b, 'request_throughput_per_s')}</td>"
            f"<td>{side_text(side_a, 'goodput_req_per_s')} / "
            f"{side_text(side_b, 'goodput_req_per_s')}</td>"
            f"<td>{side_text(side_a, 'success_rate_pct', '%')} / "
            f"{side_text(side_b, 'success_rate_pct', '%')}</td>"
            f"<td><span class='status {stability['status'].lower()}'>"
            f"{stability['status']}</span></td>"
            f"<td><span class='verdict {verdict_class}'>{verdict_text}</span></td>"
            "</tr>"
        )
        for side_name, summary, concurrency in (
            ("A", side_a, int(scenario.get("http", 0))),
            ("B", side_b, int(scenario.get("ws", 0))),
        ):
            if summary:
                points.append(
                    {
                        "label": f"{name}-{side_name}",
                        "scenario": name,
                        "side": side_name,
                        "concurrency": concurrency,
                        **summary,
                    }
                )

    extrapolation = cfg.get("extrapolation") or {}
    baseline_bw = number(extrapolation.get("baseline_mem_bw_gbps"))
    targets = []
    for target in extrapolation.get("targets", []):
        bandwidth = number(target.get("mem_bw_gbps"))
        targets.append(
            {
                "name": target.get("name"),
                "mem_bw_gbps": bandwidth,
                "bandwidth_ratio": (
                    round_or_none(bandwidth / baseline_bw)
                    if bandwidth and baseline_bw
                    else None
                ),
                "note": target.get("note", "推估非實測"),
            }
        )
    return {
        "rows": rows,
        "chart": {
            "points": points,
            "metrics": read_metrics(indir, scenario_names),
            "extrapolation": targets,
        },
    }


TEMPLATE = r"""<!doctype html>
<html lang="zh-Hant"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>__TITLE__｜AI Serving Capacity Report</title>
<style>
:root{--bg:#f5f7fb;--card:#fff;--fg:#172033;--muted:#64748b;--line:#dbe3ef;
--blue:#2563eb;--cyan:#0891b2;--green:#15803d;--amber:#b45309;--red:#b91c1c}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);
font-family:Inter,-apple-system,BlinkMacSystemFont,"PingFang TC","Noto Sans TC",sans-serif}
.wrap{max-width:1320px;margin:auto;padding:28px 22px 64px}h1{margin:0;font-size:28px}
.subtitle,.muted{color:var(--muted);font-size:13px}.subtitle{margin:6px 0 22px}
.card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:18px;
box-shadow:0 4px 18px #0f172a0a;margin-bottom:18px}.table-wrap{overflow:auto}
table{border-collapse:collapse;width:100%;font-size:12px;white-space:nowrap}
th,td{padding:9px 10px;border-bottom:1px solid var(--line);text-align:right}
th{background:#f8fafc;color:#475569;position:sticky;top:0}th:first-child,td:first-child{text-align:left}
.charts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px}
.chart-card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:15px}
.chart-card h2{font-size:15px;margin:0 0 8px}.chart{display:block;width:100%;height:245px}
.axis{stroke:#cbd5e1;stroke-width:1}.grid{stroke:#e8edf5;stroke-width:1}.label{fill:#64748b;font-size:10px}
.status,.verdict{display:inline-block;padding:2px 7px;border-radius:999px;font-size:11px}
.status.pass,.verdict.pass{background:#dcfce7;color:var(--green)}
.status.fail,.verdict.fail{background:#fee2e2;color:var(--red)}
.status.unknown,.status.pending,.verdict.unknown{background:#fef3c7;color:var(--amber)}
.thresholds{display:flex;gap:8px;flex-wrap:wrap}.pill{border:1px solid var(--line);
border-radius:999px;padding:5px 10px;font-size:12px;background:#f8fafc}
details pre{overflow:auto;max-height:420px;font-size:11px;background:#0f172a;color:#dbeafe;
padding:14px;border-radius:10px}@media(max-width:850px){.charts{grid-template-columns:1fr}}
</style></head><body><main class="wrap">
<h1>__TITLE__ · AI Serving Capacity Report</h1>
<div class="subtitle">硬體：__HW__　·　profile runs：__RUNS__　·　報告 schema v2</div>
<section class="card"><div class="thresholds">__THRESHOLDS__</div></section>
<section class="card table-wrap"><table>
<thead><tr><th>情境</th><th>併發</th><th>E2E P95 A/B</th><th>TTFT/TPOT A</th>
<th>Tail/RTF B</th><th>Throughput A/B</th><th>Goodput A/B</th><th>成功率 A/B</th>
<th>穩定性</th><th>驗收</th></tr></thead><tbody>__ROWS__</tbody></table></section>
<section class="charts">
<article class="chart-card"><h2>① 延遲分位數</h2><svg id="latency-chart" class="chart"></svg></article>
<article class="chart-card"><h2>② Throughput vs Goodput</h2><svg id="throughput-chart" class="chart"></svg></article>
<article class="chart-card"><h2>③ 成功率 vs SLO attainment</h2><svg id="quality-chart" class="chart"></svg></article>
<article class="chart-card"><h2>④ 資源足跡</h2><svg id="resource-chart" class="chart"></svg></article>
<article class="chart-card"><h2>⑤ 混合情境 P95</h2><svg id="matrix-chart" class="chart"></svg></article>
<article class="chart-card"><h2>⑥ 跨硬體頻寬比（推估非實測）</h2><svg id="extrapolation-chart" class="chart"></svg></article>
</section>
<section class="card"><b>判讀原則</b><p class="muted">容量以符合全部 SLO 的 goodput 判定。
若要求零 OOM／Restart 但沒有 probe，結果為「證據不足」，不會顯示全過。跨硬體圖只呈現
規格比，不能取代目標硬體實測。</p></section>
<details class="card"><summary>原始報告資料</summary><pre id="raw-json"></pre></details>
<script id="loadtest-data" type="application/json">__CHART_JSON__</script>
<script>
const data=JSON.parse(document.getElementById("loadtest-data").textContent);
document.getElementById("raw-json").textContent=JSON.stringify(data,null,2);
const NS="http://www.w3.org/2000/svg";
function el(tag,attrs={},text=""){const n=document.createElementNS(NS,tag);
for(const[k,v]of Object.entries(attrs))n.setAttribute(k,v);if(text)n.textContent=text;return n}
function empty(svg,msg){svg.replaceChildren(el("text",{x:300,y:120,"text-anchor":"middle",class:"label"},msg))}
function bars(id,items,series,maxHint){const svg=document.getElementById(id),W=600,H=245,p={l:42,r:12,t:12,b:46};
svg.setAttribute("viewBox",`0 0 ${W} ${H}`);svg.replaceChildren();if(!items.length)return empty(svg,"沒有資料");
const vals=items.flatMap(x=>series.map(s=>Number(x[s.key])||0)),max=Math.max(maxHint||0,...vals,1);
for(let i=0;i<=4;i++){const y=p.t+(H-p.t-p.b)*i/4;svg.append(el("line",{x1:p.l,y1:y,x2:W-p.r,y2:y,class:"grid"}));
svg.append(el("text",{x:p.l-5,y:y+3,"text-anchor":"end",class:"label"},(max*(1-i/4)).toFixed(max<=10?1:0)))}
const group=(W-p.l-p.r)/items.length,bw=Math.min(18,(group-8)/series.length);
items.forEach((item,i)=>{series.forEach((s,j)=>{const v=Number(item[s.key])||0,h=(H-p.t-p.b)*v/max;
svg.append(el("rect",{x:p.l+i*group+(group-series.length*bw)/2+j*bw,y:H-p.b-h,width:bw-2,height:h,fill:s.color,rx:2}))});
svg.append(el("text",{x:p.l+(i+.5)*group,y:H-p.b+14,"text-anchor":"middle",class:"label"},item.label))});
svg.append(el("line",{x1:p.l,y1:H-p.b,x2:W-p.r,y2:H-p.b,class:"axis"}));
series.forEach((s,i)=>{svg.append(el("rect",{x:p.l+i*125,y:H-12,width:9,height:9,fill:s.color}));
svg.append(el("text",{x:p.l+13+i*125,y:H-4,class:"label"},s.name))})}
const pts=data.points||[];
bars("latency-chart",pts,[{key:"latency_p50_s",name:"P50",color:"#93c5fd"},
{key:"latency_p95_s",name:"P95",color:"#2563eb"},{key:"latency_p99_s",name:"P99",color:"#172554"}]);
bars("throughput-chart",pts,[{key:"request_throughput_per_s",name:"throughput",color:"#0891b2"},
{key:"goodput_req_per_s",name:"goodput",color:"#15803d"}]);
bars("quality-chart",pts,[{key:"success_rate_pct",name:"success %",color:"#60a5fa"},
{key:"slo_attainment_pct",name:"SLO %",color:"#22c55e"}],100);
const samples=(data.metrics||{}).samples||[];
bars("resource-chart",samples.filter((_,i)=>i%Math.max(1,Math.floor(samples.length/12))===0).map((x,i)=>({
label:String(i+1),gpu_util_pct:x.gpu_util_pct,cpu_used_pct:x.cpu_used_pct,kv_cache_pct:x.kv_cache_pct})),
[{key:"gpu_util_pct",name:"GPU %",color:"#7c3aed"},{key:"cpu_used_pct",name:"CPU %",color:"#f97316"},
{key:"kv_cache_pct",name:"KV %",color:"#db2777"}],100);
bars("matrix-chart",pts,[{key:"latency_p95_s",name:"E2E P95",color:"#2563eb"},
{key:"tail_latency_p95_s",name:"WS tail P95",color:"#f59e0b"}]);
bars("extrapolation-chart",(data.extrapolation||[]).map(x=>({label:x.name,bandwidth_ratio:x.bandwidth_ratio})),
[{key:"bandwidth_ratio",name:"memory BW ratio",color:"#64748b"}]);
</script></main></body></html>"""


def render(cfg: dict, built: dict) -> str:
    thresholds = cfg.get("thresholds") or {}
    threshold_labels = {
        "success_rate_min": lambda value: f"成功率 ≥ {100 * value:.2f}%",
        "p95_latency_max_s": lambda value: f"E2E P95 ≤ {value}s",
        "e2e_latency_max_s": lambda value: f"E2E P95 ≤ {value}s",
        "ttft_max_s": lambda value: f"TTFT P95 ≤ {value}s",
        "tpot_max_s": lambda value: f"TPOT P95 ≤ {value}s",
        "ws_tail_latency_max_s": lambda value: f"WS tail P95 ≤ {value}s",
        "rtf_max": lambda value: f"RTF P95 ≤ {value}",
        "zero_oom_restart": lambda value: "零 OOM／Restart" if value else "",
    }
    pills = [
        f"<span class=pill>{html.escape(formatter(value))}</span>"
        for key, formatter in threshold_labels.items()
        if key in thresholds
        for value in [thresholds[key]]
        if formatter(value)
    ]
    chart_json = json.dumps(built["chart"], ensure_ascii=False).replace(
        "</script", "<\\/script"
    )
    replacements = {
        "__TITLE__": html.escape(str(cfg.get("service_name", "AI 服務"))),
        "__HW__": html.escape(str(cfg.get("hardware", "—"))),
        "__RUNS__": str(cfg.get("profile_runs", 1)),
        "__THRESHOLDS__": "".join(pills) or "<span class=pill>未設定 SLO</span>",
        "__ROWS__": "\n".join(built["rows"]),
        "__CHART_JSON__": chart_json,
    }
    output = TEMPLATE
    for key, value in replacements.items():
        output = output.replace(key, value)
    return output


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--config", required=True)
    parser.add_argument("--indir", required=True)
    parser.add_argument("--out", required=True)
    args = parser.parse_args()
    cfg = json.loads(pathlib.Path(args.config).read_text(encoding="utf-8"))
    built = build(cfg, pathlib.Path(args.indir))
    output = pathlib.Path(args.out)
    output.write_text(render(cfg, built), encoding="utf-8")
    print(f"OK {output} ({output.stat().st_size} bytes)")


if __name__ == "__main__":
    main()
