struct E: Error {}
func f() throws(E) { throw E() }
do { try f() } catch { print(type(of: error)) }
