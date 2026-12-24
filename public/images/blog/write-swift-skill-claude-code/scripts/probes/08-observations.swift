import Observation
@Observable final class M { var n = 0 }
let m = M()
let o = Observations { m.n }
for await v in o { print(v); break }
