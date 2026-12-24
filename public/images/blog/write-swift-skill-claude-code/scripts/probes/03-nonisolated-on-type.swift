@MainActor protocol P {}
nonisolated struct S: P { func g() -> Int { 1 } }
print(S().g())
