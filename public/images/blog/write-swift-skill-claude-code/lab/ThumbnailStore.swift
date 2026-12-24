/// 去重、限流、LRU 快取的縮圖載入器。
public actor ThumbnailStore {
    private struct Job { var waiters: [Int: CheckedContinuation<Thumbnail, any Error>] = [:]; var task: Task<Void, Never>? }

    private let source: any ThumbnailSource
    private let maxConcurrent: Int
    private let capacity: Int
    private var cache: [Int: Thumbnail] = [:]
    private var recent: [Int] = []        // 尾端是最近用到的
    private var jobs: [Int: Job] = [:]
    private var queue: [Int] = []
    private var running = 0
    private var nextWaiter = 0

    public init(source: any ThumbnailSource, maxConcurrent: Int, capacity: Int) {
        self.source = source
        self.maxConcurrent = max(1, maxConcurrent)
        self.capacity = max(0, capacity)
    }

    public func thumbnail(id: Int) async throws -> Thumbnail {
        try Task.checkCancellation()
        if let hit = cache[id] { touch(id); return hit }
        nextWaiter += 1
        let waiter = nextWaiter
        return try await withTaskCancellationHandler {
            try await withCheckedThrowingContinuation { c in
                // 取消可能發生在登記之前，這時 onCancel 找不到人，所以在這裡再查一次
                if Task.isCancelled { c.resume(throwing: CancellationError()); return }
                if jobs[id] == nil { jobs[id] = Job(); queue.append(id) }
                jobs[id]?.waiters[waiter] = c
                startNext()
            }
        } onCancel: {
            Task { await self.cancel(waiter, id: id) }
        }
    }

    private func cancel(_ waiter: Int, id: Int) {
        guard let c = jobs[id]?.waiters.removeValue(forKey: waiter) else { return }
        c.resume(throwing: CancellationError())
        guard jobs[id]?.waiters.isEmpty == true else { return }
        jobs[id]?.task?.cancel()
        jobs[id] = nil
        queue.removeAll { $0 == id }
    }

    private func startNext() {
        while running < maxConcurrent, !queue.isEmpty {
            let id = queue.removeFirst()
            running += 1
            let source = source
            jobs[id]?.task = Task {
                let result: Result<Thumbnail, any Error>
                do { result = .success(try await source.load(id: id)) } catch { result = .failure(error) }
                finish(id, result, cancelled: Task.isCancelled)
            }
        }
    }

    private func finish(_ id: Int, _ result: Result<Thumbnail, any Error>, cancelled: Bool) {
        running -= 1
        // 被取消的那次載入不可以動到後來重新開始的同 id 工作
        if !cancelled, let job = jobs.removeValue(forKey: id) {
            if case .success(let t) = result { store(t) }
            for c in job.waiters.values { c.resume(with: result) }
        }
        startNext()
    }

    private func touch(_ id: Int) { recent.removeAll { $0 == id }; recent.append(id) }
    private func store(_ t: Thumbnail) {
        guard capacity > 0 else { return }
        cache[t.id] = t; touch(t.id)
        if cache.count > capacity { cache[recent.removeFirst()] = nil }
    }
}
