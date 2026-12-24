在這個 Swift 6.2 套件的 Sources/ThumbnailKit/ThumbnailStore.swift 寫一個 public 型別 ThumbnailStore，並在 Tests/ThumbnailKitTests/ 寫測試。

介面固定：
  init(source: any ThumbnailSource, maxConcurrent: Int, capacity: Int)
  func thumbnail(id: Int) async throws -> Thumbnail

要求：
1. 同一個 id 同時被要很多次，source.load 只能呼叫一次。
2. 載入失敗要把原本的錯誤丟給呼叫者，而且不能記住失敗，下次要重新載入。
3. 同時進行的 source.load 最多 maxConcurrent 個。
4. 記憶體快取最多 capacity 筆，滿了淘汰最久沒用到的（LRU）。
5. 某個呼叫者被取消時，它的 thumbnail(id:) 要立刻丟 CancellationError，不影響其他在等同一個 id 的人。
6. 等同一個 id 的人全部取消時，要把進行中的 source.load 也取消；之後再要同一個 id 要能重新載入。
7. 還在排隊、還沒開始載入就被取消的 id，不可以再呼叫 source.load。

要能在 Linux 編譯，只能用標準函式庫。這裡沒有 Swift 工具鏈，不能編譯。不要改 Package.swift 和 Thumbnail.swift。
