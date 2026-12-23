"""Monte Carlo of the article's Arduino loop() (WakeupA poll + MISS_LIMIT debounce).

Timing model, from miguelbalboa/rfid 1.4.12 MFRC522.cpp:
  - PCD_Init sets the MFRC522 timer to 25 ms; a poll with no answer returns STATUS_TIMEOUT after it.
  - a poll that reads the tag is assumed to take READ_MS (assumption, not measured).
  - loop() then waits POLL_MS = 100 ms.
Read failures while the tag is present are modelled two ways:
  - bernoulli: every poll fails independently with probability p.
  - burst: two-state Markov chain (good/bad) to model a tag sitting at the edge of the field.
Usage: python rfid-sim.py out.json
"""
import json, random, sys

POLL_MS, TIMEOUT_MS, READ_MS = 100, 25, 5
LIMITS = [1, 2, 3, 5]
P_VALUES = [0.0, 0.01, 0.05, 0.1, 0.2, 0.3]
SEEDS = [1, 2, 3, 4, 5]
HOUR_MS = 3_600_000


class Firmware:
    """Same branches as loop(): uid read -> reset miss count, send TAG on change; else count misses."""

    def __init__(self, limit):
        self.limit, self.current, self.miss, self.out = limit, "", 0, []

    def step(self, uid, t):
        if uid:
            self.miss = 0
            if uid != self.current:
                self.current = uid
                self.out.append((t, "TAG:" + uid))
        elif self.current:
            self.miss += 1
            if self.miss >= self.limit:
                self.current, self.miss = "", 0
                self.out.append((t, "NONE"))


def run_present(limit, fails, duration_ms):
    """Tag stays on the reader the whole time. fails() -> True when this poll misses."""
    fw, t = Firmware(limit), 0
    while t < duration_ms:
        miss = fails()
        t += TIMEOUT_MS if miss else READ_MS
        fw.step("" if miss else "04A1B2C3", t)
        t += POLL_MS
    false_none = sum(1 for _, m in fw.out if m == "NONE")
    return false_none, len(fw.out)


def bernoulli(p, rng):
    return lambda: rng.random() < p


def burst(rng, p_good=0.01, p_bad=0.8, enter_bad=0.02, leave_bad=0.33):
    state = {"bad": False}

    def fails():
        if state["bad"]:
            state["bad"] = rng.random() >= leave_bad
        else:
            state["bad"] = rng.random() < enter_bad
        return rng.random() < (p_bad if state["bad"] else p_good)
    return fails


def removal_latency(limit, rng, trials=2000):
    """Tag lifted at a random moment; ms until the firmware prints NONE (reads never fail before removal)."""
    out = []
    for _ in range(trials):
        fw, t = Firmware(limit), 0
        lift = rng.uniform(1000, 2000)
        while True:
            present = t < lift
            t += READ_MS if present else TIMEOUT_MS
            fw.step("04A1B2C3" if present else "", t)
            if fw.out and fw.out[-1][1] == "NONE":
                out.append(t - lift)
                break
            t += POLL_MS
    out.sort()
    return {"mean_ms": round(sum(out) / len(out)), "p95_ms": round(out[int(len(out) * 0.95)]), "max_ms": round(out[-1])}


def main():
    res = {"timing_model": {"poll_ms": POLL_MS, "no_answer_timeout_ms": TIMEOUT_MS, "read_ms_assumed": READ_MS},
           "bernoulli_one_hour": [], "burst_one_hour": [], "removal_latency": []}
    for limit in LIMITS:
        for p in P_VALUES:
            runs = [run_present(limit, bernoulli(p, random.Random(s)), HOUR_MS) for s in SEEDS]
            polls_per_hour = HOUR_MS / (POLL_MS + READ_MS + p * (TIMEOUT_MS - READ_MS))
            res["bernoulli_one_hour"].append({
                "miss_limit": limit, "p": p,
                "false_none_per_hour_mean": round(sum(r[0] for r in runs) / len(runs), 1),
                "false_none_per_hour_min_max": [min(r[0] for r in runs), max(r[0] for r in runs)],
                "analytic_(1-p)p^k_per_hour": round((1 - p) * p ** limit * polls_per_hour, 1)})
        runs = [run_present(limit, burst(random.Random(s)), HOUR_MS) for s in SEEDS]
        res["burst_one_hour"].append({"miss_limit": limit,
                                      "false_none_per_hour_mean": round(sum(r[0] for r in runs) / len(runs), 1),
                                      "false_none_per_hour_min_max": [min(r[0] for r in runs), max(r[0] for r in runs)]})
        res["removal_latency"].append({"miss_limit": limit, **removal_latency(limit, random.Random(limit))})
    json.dump(res, open(sys.argv[1], "w", encoding="utf8"), indent=1)
    print(json.dumps(res, indent=0)[:3000])


if __name__ == "__main__":
    main()
