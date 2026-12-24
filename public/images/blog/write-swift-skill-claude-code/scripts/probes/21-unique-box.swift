struct NC: ~Copyable { var n = 1 }
let b = UniqueBox(NC()); print(b.value.n)
