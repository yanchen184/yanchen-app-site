# Claude 讀 REA 的 WAT 證據回答

提問：下面是 REA inspect-wasm-artifact 從一個去除符號名的 WebAssembly 模組反組譯出的 WAT，以及載入它的 JS glue。這是一個小遊戲。請回答：遊戲速度怎麼變化？給出初速、每次增量、上限、每多久呼叫一次，並指出證據在哪個 func。不確定的地方要標明。150 字以內。

---

**遊戲速度變化（依 WAT 推得）**

- **初速 6**：`func 2`（export `a`）把 global 0 設成 6，global 0 的初始值也是 6。
- **每次 +0.001，上限 13**：`func 1` 判斷速度 <13 時，回傳 `min(13, 速度+0.001)`。
- **每幀呼叫一次**：`func 3`（export `b`）會呼叫 `func 1` 更新速度；glue 裡每次 `requestAnimationFrame` 都會跑一次 `b`。

**不確定**：增量是按幀算，不是按秒算，所以加速快慢跟螢幕更新率有關。在 60Hz 下約 117 秒到上限，這個數字是推估。

