let v = await withContinuation(of: Int.self) { c in c.resume(returning: 7); c.resume(returning: 8) }
print(v)
