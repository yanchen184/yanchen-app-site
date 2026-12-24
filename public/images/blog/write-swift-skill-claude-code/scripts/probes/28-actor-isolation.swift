import Foundation
nonisolated func where_() async -> Bool { pthread_equal(pthread_self(), mainT) != 0 }
nonisolated(unsafe) let mainT = pthread_self()
@MainActor func go() async { print("nonisolated async on main thread:", await where_()) }
await go()
