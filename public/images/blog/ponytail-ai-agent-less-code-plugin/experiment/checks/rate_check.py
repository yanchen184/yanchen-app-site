import sys, time; sys.path.insert(0, sys.argv[1])
from unittest import mock
now = [1000.0]
for n in ("time","monotonic","perf_counter"): mock.patch.object(time, n, lambda: now[0]).start()
from rate_limit import RateLimiter
r = RateLimiter(3, 10); a = [r.allow("a") for _ in range(4)]; b = r.allow("b")
now[0] += 9; still = r.allow("a"); now[0] += 2; again = r.allow("a")
print(a, b, still, again); sys.exit(not (a == [True]*3+[False] and b and not still and again))
