struct NC: ~Copyable { var n = 1 }
struct W: ~Copyable { var _e = NC(); var e: NC { borrow { return _e } mutate { return &_e } } }
var w = W(); w.e.n = 5; print(w.e.n)
