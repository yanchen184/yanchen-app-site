final class C: Sendable {}
final class H: Sendable { weak let c: C?; init(_ c: C) { self.c = c } }
let c = C(); print(H(c).c != nil)
