import Containers
struct NC: ~Copyable { var n = 1 }
var a = UniqueArray<NC>(); a.append(NC()); print(a.count)
