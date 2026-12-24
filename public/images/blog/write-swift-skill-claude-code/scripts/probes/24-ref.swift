var d = ["a": 1]
func f(_ d: inout [String: Int]) { var r = MutableRef(&d["a"]!); r.value += 1; r.value += 1 }
f(&d); print(d["a"]!)
