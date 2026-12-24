import Foundation
nonisolated(unsafe) let mainT = pthread_self()
@concurrent nonisolated func where_() async -> Bool { pthread_equal(pthread_self(), mainT) != 0 }
@MainActor func go() async { print("concurrent on main thread:", await where_()) }
await go()
