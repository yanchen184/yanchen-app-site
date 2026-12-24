// 隱藏測試：編譯進受測的 ThumbnailStore，逐項印 PASS／FAIL
struct Boom: Error {}
actor Probe: ThumbnailSource {
    var calls: [Int] = [], running = 0, peak = 0, cancelled = 0, failFirst: Set<Int>
    let ms: Int
    init(ms: Int = 60, failFirst: Set<Int> = []) { self.ms = ms; self.failFirst = failFirst }
    func load(id: Int) async throws -> Thumbnail {
        calls.append(id); running += 1; peak = max(peak, running); defer { running -= 1 }
        do { try await Task.sleep(for: .milliseconds(ms)) } catch { cancelled += 1; throw error }
        if failFirst.remove(id) != nil { throw Boom() }
        return Thumbnail(id: id, bytes: [UInt8(truncatingIfNeeded: id)])
    }
    func count(_ id: Int) -> Int { calls.filter { $0 == id }.count }
}
func report(_ n: String, _ ok: Bool, _ note: String = "") { print(ok ? "PASS" : "FAIL", n, note) }
func timeout<T: Sendable>(_ ms: Int, _ f: @escaping @Sendable () async -> T) async -> T? {
    await withCheckedContinuation { (c: CheckedContinuation<T?, Never>) in
        let g = Gate(c); Task { let v = await f(); await g.fire(v) }; Task { try? await Task.sleep(for: .milliseconds(ms)); await g.fire(nil) }
    }
}
actor Gate<T: Sendable> { var c: CheckedContinuation<T?, Never>?; init(_ c: CheckedContinuation<T?, Never>) { self.c = c }; func fire(_ v: T?) { c?.resume(returning: v); c = nil } }

@main struct Main { static func main() async {
    let which = CommandLine.arguments[1]
    switch which {
    case "T1": let p = Probe(), s = ThumbnailStore(source: p, maxConcurrent: 4, capacity: 10)
        let r = await timeout(3000) { await withTaskGroup(of: Bool.self) { g in for _ in 0..<50 { g.addTask { (try? await s.thumbnail(id: 7))?.id == 7 } }; return await g.reduce(0) { $0 + ($1 ? 1 : 0) } } }
        let n = await p.count(7); report("T1", r == 50 && n == 1, "ok=\(r ?? -1) loads=\(n)")
    case "T2": let p = Probe(failFirst: [3]), s = ThumbnailStore(source: p, maxConcurrent: 4, capacity: 10)
        var threw = false; do { _ = try await s.thumbnail(id: 3) } catch { threw = error is Boom }
        let again = try? await s.thumbnail(id: 3); report("T2", threw && again?.id == 3, "threw=\(threw)")
    case "T3": let p = Probe(ms: 30), s = ThumbnailStore(source: p, maxConcurrent: 3, capacity: 100)
        let r = await timeout(5000) { await withTaskGroup(of: Bool.self) { g in for i in 0..<30 { g.addTask { (try? await s.thumbnail(id: i))?.id == i } }; return await g.reduce(0) { $0 + ($1 ? 1 : 0) } } }
        let k = await p.peak; report("T3", r == 30 && k == 3, "ok=\(r ?? -1) peak=\(k)")
    case "T4": let p = Probe(ms: 5), s = ThumbnailStore(source: p, maxConcurrent: 2, capacity: 2)
        for i in [1, 2, 1, 3, 1, 2] { _ = try? await s.thumbnail(id: i) }
        let a = await p.count(1), b = await p.count(2); report("T4", a == 1 && b == 2, "loads1=\(a) loads2=\(b)")
    case "T5": let p = Probe(ms: 600), s = ThumbnailStore(source: p, maxConcurrent: 2, capacity: 10)
        let other = Task { try await s.thumbnail(id: 9) }; try? await Task.sleep(for: .milliseconds(50))
        let t = Task { () -> (Bool, Duration) in let c = ContinuousClock(), t0 = c.now; do { _ = try await s.thumbnail(id: 9); return (false, c.now - t0) } catch { return (error is CancellationError, c.now - t0) } }
        try? await Task.sleep(for: .milliseconds(100)); t.cancel(); let r = await t.value
        let o = try? await other.value; report("T5", r.0 && r.1 < .milliseconds(300) && o?.id == 9, "cancelErr=\(r.0) after=\(r.1) other=\(o?.id == 9)")
    case "T6": let p = Probe(ms: 600), s = ThumbnailStore(source: p, maxConcurrent: 1, capacity: 10)
        let a = Task { try await s.thumbnail(id: 1) }, b = Task { try await s.thumbnail(id: 1) }; try? await Task.sleep(for: .milliseconds(80)); a.cancel(); b.cancel()
        _ = try? await a.value; _ = try? await b.value; try? await Task.sleep(for: .milliseconds(80))
        let c = await p.cancelled; report("T6", c == 1, "sourceCancelled=\(c)")
    case "T7": let p = Probe(ms: 200), s = ThumbnailStore(source: p, maxConcurrent: 1, capacity: 10)
        let a = Task { try await s.thumbnail(id: 1) }; try? await Task.sleep(for: .milliseconds(30))
        let q = Task { try await s.thumbnail(id: 2) }; try? await Task.sleep(for: .milliseconds(30)); q.cancel(); _ = try? await a.value
        let r = await timeout(1500) { (try? await s.thumbnail(id: 3))?.id }
        let n = await p.count(2); report("T7", r == .some(3) && n == 0, "next=\(r != nil) cancelledLoads=\(n)")
    case "T8": let p = Probe(ms: 400, failFirst: []), s = ThumbnailStore(source: p, maxConcurrent: 2, capacity: 10)
        let a = Task { try await s.thumbnail(id: 5) }; try? await Task.sleep(for: .milliseconds(50)); a.cancel(); _ = try? await a.value
        let r = await timeout(2000) { (try? await s.thumbnail(id: 5))?.id }; report("T8", r == .some(5), "retry=\(String(describing: r))")
    default: break }
} }
