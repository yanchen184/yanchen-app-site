"""跑 ADK AgentEvaluator，把每題分數寫成 CSV。

用法：python -X utf8 run_eval.py <COACH_MODEL> <num_runs> <輸出 csv> [evalset 路徑，預設 eval/paa_coach.test.json]
例：python -X utf8 run_eval.py scripted 1 results-scripted.csv
    python -X utf8 run_eval.py ollama_chat/hermes3-cpu 3 results-hermes3.csv
"""
import asyncio
import os
import sys
import time

os.environ["COACH_MODEL"] = sys.argv[1]

from google.adk.evaluation.agent_evaluator import AgentEvaluator  # noqa: E402


async def main() -> int:
    start = time.perf_counter()
    try:
        await AgentEvaluator.evaluate(
            "cert_coach",
            sys.argv[4] if len(sys.argv) > 4 else "eval/paa_coach.test.json",
            num_runs=int(sys.argv[2]),
            output_file=sys.argv[3],
            parallelism=1,
        )
        verdict = "PASS"
    except AssertionError:
        verdict = "FAIL"
    print(f"RESULT model={sys.argv[1]} runs={sys.argv[2]} verdict={verdict} sec={time.perf_counter() - start:.1f}")
    return 0 if verdict == "PASS" else 1


if __name__ == "__main__":
    sys.exit(asyncio.run(main()))
