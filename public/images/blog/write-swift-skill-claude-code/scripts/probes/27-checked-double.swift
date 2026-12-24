let v = await withCheckedContinuation { (c: CheckedContinuation<Int, Never>) in c.resume(returning: 7); c.resume(returning: 8) }
print(v)
