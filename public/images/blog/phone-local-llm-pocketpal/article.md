> **懶人包**
> - 我們研究「手機跑得動的小模型，中文到底堪不堪用」。拿 3 顆 2B～4B 的模型，只用 CPU 執行，各考 8 題日常任務，並量記憶體。
> - **gemma3 4B 全對（8／8）**，qwen3-vl 2B 和 qwen3 4B 都是 5／8。大小相近，結果差很多。
> - 手機常見的卡關點是記憶體：同一顆模型把對話長度從 2,048 拉到 32,768，用量可能從 1.8 GB 變成 5.5 GB。
> - 想在手機上試，裝免費開源的 PocketPal AI，從 1 GB 以下的模型開始，用它內建的測速看自己的手機。
> - 測試是在電腦上做的，**沒有實機測手機的速度、發熱和耗電**。舊版文章裡的手機數字沒有測試紀錄，已經移除。

我們研究的問題是：不連網、不付費，在手機上跑語言模型，能拿來做什麼？手機和電腦可以用同一種模型檔（GGUF），同樣的檔案與設定，答案品質不會因為換到手機就變好。所以我們先在電腦上關掉顯卡，看小模型的中文能力和記憶體需求，再說明怎麼搬到手機。測試日期是 2026-12-27。

## 哪一顆小模型的中文比較可靠？

三顆模型都用 Ollama 執行，強制只用 CPU、6 個執行緒，對話長度設 2,048，隨機性設為 0。

| 任務 | gemma3 4B | qwen3-vl 2B | qwen3 4B |
|---|:---:|:---:|:---:|
| 下午 2:30 加 1 小時 45 分 | 對 | 錯，回答 14:30 | 對 |
| 只能回答「是」或「否」 | 對 | 對 | 對 |
| 從句子取出姓名、日期、金額 | 對 | 對 | 沒有回答 |
| 簡體改成台灣用語 | 對 | 錯，用了「視訊」 | 錯，用了「視頻」 |
| 台灣最高的山 | 對 | 對 | 對 |
| 30 字以內摘要 | 對 | 對 | 沒有回答 |
| 訊息分類（退款／物流／其他） | 對 | 錯，選了其他 | 對 |
| 文章沒寫就說沒有寫 | 對 | 對 | 對 |
| **合計** | **8／8** | **5／8** | **5／8** |
| 記憶體 | 2.89 GB | 1.78 GB | 2.88 GB |
| 電腦 CPU 上的速度（每秒 token） | 17.0 | 37.3 | 13.7 |

qwen3 4B 有兩題空白，不是不會，而是**先想太久**。它會先寫一段思考過程，2,048 的長度被思考用完，就沒有空間寫答案。手機上看到「轉很久最後什麼都沒有」，常常是這個原因。選模型時避開預設會思考的版本，或把對話長度調大，代價是下一段要講的記憶體。

gemma3 的摘要雖然通過，但寫出了「儲備水資」這種不自然的詞。小模型的輸出要看過再用。

## 手機記憶體要多大才夠？

模型檔的大小只是一部分，對話長度也會吃記憶體：

| 模型 | 對話長度 2,048 | 8,192 | 32,768 |
|---|---:|---:|---:|
| gemma3 4B | 2.89 GB | 3.05 GB | 3.10 GB |
| qwen3-vl 2B | 1.78 GB | 2.61 GB | 5.48 GB |
| qwen3 4B | 2.88 GB | 3.89 GB | 7.56 GB |

同樣是 4B，長對話時一顆只多 0.2 GB，另一顆多了 4.7 GB。差別來自模型處理舊內容的方式，光看「幾 B」判斷不出來。

手機的記憶體還要分給系統和其他 App，不能全部拿來算。可以先這樣抓：

| 手機記憶體 | 建議起點 |
|---|---|
| 6 GB | 1B 左右的模型，對話長度 2,048 |
| 8 GB | 1B～2B，想試 4B 要先關掉其他 App |
| 12 GB 以上 | 可以試 4B |

這張表是用電腦量到的用量推估，不是手機實測。App 被系統關掉或載入失敗，就換小一級。

## 用 PocketPal AI 開始

[PocketPal AI](https://github.com/a-ghorbani/pocketpal-ai) 是 MIT 授權的開源 App，iPhone 和 Android 都有，在 2026-12-27 查到的版本是 1.25.1，台灣 App Store 免費，需要 iOS 15.1 以上。

1. 從 App Store 或 Google Play 安裝，用[專案頁](https://github.com/a-ghorbani/pocketpal-ai)上的連結，避免下載到同名的 App。
2. 接上 Wi-Fi，到模型頁從 Hugging Face 搜尋並下載。
3. 第一顆挑小的，例如 [Llama 3.2 1B 的 Q4_K_M 版](https://huggingface.co/bartowski/Llama-3.2-1B-Instruct-GGUF)，檔案 0.81 GB。
4. 載入模型，開飛航模式問一題，確認真的不用網路。
5. 用內建的測速功能看每秒 token 和記憶體，再決定要不要換大一點的。

各模型 Q4_K_M 檔的下載大小：

| 模型 | 檔案 |
|---|---:|
| Llama 3.2 1B | 0.81 GB |
| Gemma 3 1B | 0.81 GB |
| Qwen3 1.7B | 1.11 GB |
| Gemma 3 4B | 2.49 GB |

**Q4_K_M** 是把模型壓縮成大約四分之一精度的常見格式，檔案小、速度快，準確度會少一點。

想知道別人的手機跑多快，可以看 PocketPal 的 [AI Phone Leaderboard](https://pocketpal.dev/leaderboard)，找到和你同型號的手機比較準。

## 其他 App 怎麼選？

| App | 適合誰 |
|---|---|
| PocketPal AI | 第一次試，iPhone 和 Android 都能用 |
| [LLMFarm](https://llmfarm.space/) | 用 iPhone、Mac，想自己調參數 |
| [MLC LLM](https://github.com/mlc-ai/mlc-llm) | 想把模型放進自己 App 的開發者 |

![PocketPal AI 的 GitHub 專案頁](/images/blog/phone-local-llm-pocketpal/pocketpal-github.png)

iPhone 使用者可能已經在用本機模型了。Apple 的[基礎模型介紹](https://machinelearning.apple.com/research/introducing-apple-foundation-models)說明系統內建一顆約 3B 的模型，負責通知摘要、改寫文字這些功能，不需要另外裝 App。

## 適合拿來做什麼？

依照這次的考題結果：

- **適合**：飛航模式下的簡單問答、固定類別的分類、從一段話取出幾個欄位、不想上傳的私人筆記改寫。
- **要檢查**：摘要、翻譯、簡繁用語轉換。
- **不適合**：需要查最新資料、長文件、寫完就直接寄出去的內容。

「不上傳」也有條件。PocketPal 的說明寫得很清楚：打開網頁搜尋、連到遠端伺服器，或使用會連網的系統語音時，內容就會離開手機。

## 手機能不能替電腦分擔運算？

沒有必要。同一顆模型在電腦上可以用顯卡，記憶體也比較大。反過來比較實用：電腦跑 [Ollama](https://ollama.com)，手機透過 [Tailscale](https://tailscale.com) 這類私人網路連回家裡使用。

電腦該選哪一顆，看[4B 到 30B 的本機模型實測](/blog/omniroute-claude-code-free-test/)；想知道為什麼有些大模型反而跑得快，看 [Dense 和 MoE 的差別](/blog/dense-vs-moe-llm-architecture/)。

## 踩坑：常見的三種失敗

1. **載入到一半跳掉。** 先把對話長度調回 2,048，再換小一級的模型。
2. **越聊越慢。** 舊內容每次都要一起處理。換話題就開新對話。
3. **回答空白。** 檢查是不是會先思考的模型，並看看長度上限是不是用完了。

## 自己重跑考題

[test-small-models.py](/images/blog/phone-local-llm-pocketpal/test-small-models.py) 需要本機已經裝好 Ollama 並下載模型：

```bash
python test-small-models.py gemma3:4b
```

每題只跑一次，題目只有 8 題，判定靠關鍵字比對。它能快速刷掉不適合的模型，不能代表整體能力。qwen3 4B 用較長的輸出上限另外跑過，表中是那一次的成績。

想評估哪些工作適合放在公司自己的設備上跑，可以看[企業內訓與顧問服務](https://yanchen.app/services/)。

## 延伸資源

- 手機速度的外部資料（我們沒有重驗）：[Argmax 的 iPhone 17 測試](https://www.argmaxinc.com/blog/iphone-17-on-device-inference-benchmarks)、[PromptQuorum 的手機模型整理](https://www.promptquorum.com/local-llms/mobile-local-llms)、[It's FOSS 的 Android 測試](https://itsfoss.com/android-on-device-ai/)
- 找模型：[Hugging Face GGUF 清單](https://huggingface.co/models?library=gguf)
- 在編輯器裡接本機模型：[Continue](https://continue.dev)
- 站內：[LLM Wiki：讓 AI 把文章編成知識庫](https://yanchen.app/blog/karpathy-llm-wiki/)
