@inline(always) func f() -> Int { 1 }
struct S { @specialized(where T == Int) func g<T: Numeric>(_ a: T) -> T { a + a } }
print(f(), S().g(2))
