> **懶人包**
> - 我們研究 MemPalace（給 AI 用的本機記憶庫）兩件事：中文找不找得到，以及索引檔壞掉時能不能救回來。測的是 3.12.1，Windows，全部用暫存資料。
> - **預設模型不適合中文。** 12 題中文提問只有 5 題第一名正確，換成多語模型後 12 題全對。
> - 索引檔內容被寫壞時，搜尋直接閃退，但狀態檢查仍然顯示正常，**不能只看狀態檢查**。
> - 索引檔不見或被截短更麻煩：搜尋照樣有結果，實際上只剩 332／832 筆找得到。
> - `repair --mode from-sqlite --archive-existing` 用 34 秒救回全部 832 筆。原文介紹的 `claude -p` 轉接做法，現在建議改用本機模型。

這篇原本記錄 2026 年 5 月在 Mac 上升級 MemPalace 3.3.5、解決閃退的過程。到 12 月已經出到 3.12.1，設定名稱和修復指令都有變，所以在 2026-12-27 重做實驗，把結論更新成現在能用的版本。

[MemPalace](https://github.com/MemPalace/mempalace) 會把筆記和對話切成一小段一小段（它稱為 drawer，抽屜），存在自己的電腦上，讓 Claude Code 這類工具用意思來搜尋。資料存在一個 SQLite 檔，另外有一份加快搜尋用的索引（HNSW）。後面會看到，這兩份分開存正是能救回來的關鍵。

## 中文筆記找得到嗎？

我們寫了 12 則中文工作筆記，例如「新專案用 PostgreSQL 17」「寄信失敗最多重試 3 次」，再準備 36 個問題，看正確的那則排第幾。

| 提問方式 | 例子 | 預設 MiniLM 第一名正確 | 多語模型第一名正確 |
|---|---|:---:|:---:|
| 英文，剛好是標籤 | `redis` | 12／12 | 12／12 |
| 英文，換個說法 | stale product price | 6／12 | 12／12 |
| 中文提問 | 改了價格但頁面還是舊的 | **5／12** | **12／12** |

看前三名的話，預設模型的中文提問是 7／12，換個說法的英文是 11／12。

原因寫在程式說明裡：預設的 `all-MiniLM-L6-v2` 只用英文訓練。它對中文不會報錯，只是把不相關的筆記排在前面，所以很容易以為是「記憶庫沒存到」。

### 怎麼換成多語模型？

新建記憶庫時直接指定官方支援的多語模型，第一次會下載約 300 MB：

```bash
mempalace init ./notes --embedding-model embeddinggemma
```

我們測的是另一條路：已經有 Ollama 的話，可以讓它負責計算向量。表格裡的「多語模型」是 `snowflake-arctic-embed2`。

```bash
export MEMPALACE_EMBEDDING_MODEL=openai-compat
export MEMPALACE_EMBEDDING_API_URL=http://127.0.0.1:11434/v1
export MEMPALACE_EMBEDDING_API_MODEL=snowflake-arctic-embed2
mempalace mine ./notes
```

已經有資料的記憶庫，換模型後要重算一次：

```bash
mempalace repair rebuild-index
```

每題搜尋時間差不多，MiniLM 約 38 毫秒，多語模型約 49 毫秒。中文使用者沒有理由留在預設值。

## 索引壞掉時會發生什麼事？

我們拿 60 篇文章建了一個 832 筆的記憶庫，複製四份，各用一種方式弄壞索引檔 `data_level0.bin`：

| 怎麼弄壞 | 搜尋的反應 | 狀態檢查說什麼 | 實際狀況 |
|---|---|---|---|
| 內容換成亂碼 | **閃退**（Segmentation fault） | `OK`，832／832 可搜尋 | 完全不能用 |
| 截短成 1,000 bytes | 正常結束，提示已隔離壞索引 | 332／832 可搜尋 | 少了六成資料 |
| 整個資料夾刪掉 | 正常結束，沒有警告 | 332／832 可搜尋 | 少了六成資料 |
| 只把檔案日期改舊 3 天 | 正常 | 832／832 可搜尋 | 沒有影響 |

這張表有兩個重點：

- **搜尋有回東西，不代表找的是全部。** 後三種都有結果，但中間兩種回的是另外兩篇較不相關的文章，因為原本的第一名剛好在不見的 500 筆裡。
- **狀態檢查看不出亂碼。** 它比對的是筆數，不會讀索引內容。遇到閃退時，看到 `OK` 也要往下修。

3.3.5 當時會用檔案日期判斷索引過期並移開。3.12.1 只改日期 3 天並不會觸發隔離，截短才會。

## 怎麼救回來？

```bash
mempalace repair-status
mempalace repair --mode from-sqlite --archive-existing
```

第二行會略過索引，直接從 SQLite 讀出原文，重算向量，建一個新的記憶庫。`--archive-existing` 會先把舊的改名成 `<名稱>.pre-rebuild-<時間>` 留著。

| 壞法 | 修復時間 | 修復後可搜尋 | 同一個搜尋的結果 |
|---|---:|:---:|---|
| 亂碼 | 34 秒 | 832／832 | 和完好的那份相同 |
| 截短 | 34 秒 | 832／832 | 和完好的那份相同 |

時間花在重算向量，資料越多越久。5 月在 Mac 上修 51,355 筆花了約 24 分鐘，可以當成大型記憶庫的參考。

反過來說，**真正不能弄丟的是 `chroma.sqlite3`**。備份時至少要包含它，索引壞了可以重建，它壞了就只能靠備份。

## 踩坑：原文哪些做法不能照抄了？

- **`LLM_ENDPOINT`、`LLM_MODEL`、`LLM_KEY` 已經失效。** 現在要寫成 `MEMPALACE_LLM_ENDPOINT` 這種有前綴的名稱，用舊名稱會直接提示要改名。
- **整理主題不是用 `mempalace compress`。** 用語言模型替筆記產生主題的指令，現在是獨立的 `closet_llm`。
- **Mac 的閃退問題還開著。** [MemPalace #1355](https://github.com/MemPalace/mempalace/issues/1355) 和 [Chroma #6852](https://github.com/chroma-core/chroma/issues/6852) 到 2026-12-27 都還沒關閉。這次在 Windows 測，沒有重驗 Mac。

## 還需要把 Claude 接成後端嗎？

原文寫了一支小程式，把 `claude -p` 包成 OpenAI 相容的網址，讓 MemPalace 用訂閱方案整理主題。現在不建議這樣做，理由有兩個。

第一，本機小模型就夠了。我們用 `gemma3:4b` 處理 12 則筆記，34 秒全部成功，不用連網：

```bash
python -m mempalace.closet_llm \
  --palace ~/.mempalace/palace \
  --endpoint http://127.0.0.1:11434/v1 \
  --model gemma3:4b
```

第二，它對搜尋的幫助有限。整理過主題之後，英文換說法的題目從 6 題進步到 7 題，中文維持 5 題。**先換多語模型，效果大得多。**

另外，[Claude Code 的使用規範](https://code.claude.com/docs/en/legal-and-compliance)說明訂閱登入是給一般使用 Claude Code 的人，要把 Claude 接進自己的服務應該用 API 金鑰。只在自己電腦上跑 `claude -p` 是正常用法，做成網址給別人連就不是了。

## 自己重跑一次

- [12 則筆記](/images/blog/annsmemory-cognitive-memory-plugin/notes.json)、[36 個問題](/images/blog/annsmemory-cognitive-memory-plugin/queries.json)、[測試腳本](/images/blog/mempalace-3-3-5-claude-p-proxy/test-mempalace.py)
- 測試前把 `HOME`（Windows 是 `USERPROFILE`）指到暫存資料夾，才不會動到你原本的記憶庫。
- 先把筆記各存成一個 Markdown 檔，檔名用 `slug` 欄位，再執行 `mempalace mine`。

這份考卷只有 12 則筆記，筆記越多越難分辨，實際正確率會比較低。它適合拿來比較兩種設定，不適合當成產品分數。同一份考卷拿去測另一套外掛的結果，寫在 [ANNsmemory 實測](/blog/annsmemory-cognitive-memory-plugin/)。

想替團隊規劃 AI 的知識庫和記憶方式，可以看[企業內訓與顧問服務](https://yanchen.app/services/)。

## 延伸資源

- [MemPalace 3.3.5 版本說明](https://github.com/MemPalace/mempalace/releases/tag/v3.3.5)、[所有版本](https://github.com/MemPalace/mempalace/releases)
- [Claude Code 更新紀錄](https://github.com/anthropics/claude-code/blob/main/CHANGELOG.md)
- 站內：[Honcho：自架的 agent 記憶伺服器](/blog/honcho-self-hosted-agent-memory-docker/)、[OpenViking 實測](/blog/openviking-agent-memory-test/)
