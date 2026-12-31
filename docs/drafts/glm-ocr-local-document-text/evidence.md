# 證據與素材表：GLM-OCR 本機文件轉文字

查詢與測試日期都是 2026-12-31；素材報告的測試日期是 2026-12-30～31。

## 讀者問題

收據、公告、直排中文，不上傳能不能在自己電腦轉成文字？模型越大越準嗎？

## 一句話結論

可以。這批文件上，2.7 GB 的 GLM-OCR 和 6.7 GB 的 Unlimited-OCR-2 有 6 份字錯率相同，各贏一份。看不清的字會被換掉而且沒有提示，要人工核對。

## 官方來源

| 內容 | 原文或數值 | 連結 |
|---|---|---|
| GLM-OCR 版本 | `2e85a62840cc`，2026-09-11 更新，license 標籤 mit | https://huggingface.co/api/models/zai-org/GLM-OCR?blobs=true |
| GLM-OCR 大小 | model.safetensors 2,650,579,464 bytes；整個模型頁 2,657,442,283 bytes | 同上 |
| 模型授權 | "The GLM-OCR model is released under the MIT License." | https://huggingface.co/zai-org/GLM-OCR |
| 第三方元件 | "The complete OCR pipeline integrates PP-DocLayoutV3 for document layout analysis, which is licensed under the Apache License 2.0. Users should comply with both licenses when using this project." | 同上 |
| 程式授權 | "The Code of this repo is under Apache License 2.0."；LICENSE 檔是 Apache 2.0 | https://github.com/zai-org/GLM-OCR |
| 授權檔 | 模型頁沒有 LICENSE 檔（`raw/main/LICENSE` 回 404） | https://huggingface.co/zai-org/GLM-OCR/tree/main |
| PP-DocLayoutV3 | license: apache-2.0 | https://huggingface.co/PaddlePaddle/PP-DocLayoutV3 |
| 官方提示詞 | `Text Recognition:`、`Formula Recognition:`、`Table Recognition:` | https://huggingface.co/zai-org/GLM-OCR |
| Unlimited-OCR-2 | `cb16b920ec22`，2026-11-16 更新，MIT；整頁 6,874,853,134 bytes，兩個權重檔 6,688,305,576 bytes | https://huggingface.co/api/models/baidu/Unlimited-OCR-2?blobs=true |
| `eval()` | `modeling_unlimitedocr.py` 第 120 行 `cor_list = eval(ref_text[2])`，2026-12-31 線上仍是這樣 | https://huggingface.co/baidu/Unlimited-OCR-2/blob/main/modeling_unlimitedocr.py |
| 建議執行方式 | "supports Transformers (native, for quick tests) and SGLang (recommended for serving)" | https://huggingface.co/baidu/Unlimited-OCR-2 |
| Ollama | glm-ocr，2.7 GB | https://ollama.com/library/glm-ocr |
| pypdfium2 5.16.1 | BSD-3-Clause, Apache-2.0, dependency licenses | https://pypi.org/project/pypdfium2/ |

未解決的授權疑問：模型頁標 MIT 但沒有附授權全文與著作權行。文章只寫查到的內容，不保證可以商用。

## 重跑核對

| 項目 | 報告 | 本次 | 結果 |
|---|---|---|---|
| GLM-OCR 8 份輸出 | 原始輸出檔 | 逐位元組相同 | 字錯率可直接引用 |
| Unlimited-OCR-2 8 份輸出（先把第 120 行改成 `ast.literal_eval`） | 原始輸出檔 | 逐位元組相同 | 字錯率可直接引用 |
| Windows 內建 8 份輸出 | 原始輸出檔 | 逐位元組相同 | 字錯率可直接引用 |
| GLM-OCR 單頁 | 3.84–7.98 秒 | 3.99–8.35 秒 | 差 2–9% |
| GLM-OCR 六頁 | 69.64 秒 | 73.22 秒 | 差 5% |
| GLM-OCR 整張卡峰值 | 4,347 MB | 4,397 MB | 差 1% |
| Unlimited-OCR-2 單頁 | 15.97–30.69 秒 | 16.74–33.09 秒 | 差 2–11% |
| Unlimited-OCR-2 六頁 | 248.44 秒 | 419.39 秒 | 差超過兩成。帶監測再跑一次是 439.54 秒（10:23–10:30，沒有遊戲或其他 python 用顯示卡），顯示卡時脈只有 660–750 MHz、37–39 W，瓶頸在 CPU 端。報告那次沒有留時脈紀錄，較快的原因查不出來。文章寫三次的範圍 |
| Unlimited-OCR-2 整張卡峰值 | 8,874 MB | 9,233 MB；六頁單獨跑 8,255 MB | 差 4–7% |

報告寫「先改成 `ast.literal_eval` 才跑」，但它用的模型資料夾第 120 行仍是 `eval()`。本次複製一份改過才跑，輸出相同。

## 加測

- 表格模式 5 張圖：合併儲存格的公告表格正確；收據表格結構正確；公告的表格外文字沒有輸出；斜拍菜單「擔仔麵」變成「傏仔麵」。
- `ocr.py` 用顯示卡跑過混合資料夾：JPG、帶旋轉標記的 JPG、兩頁 PDF、壞掉的 JPG、不支援的 docx。完成 3 個、失敗 1 個、略過 1 個，符合預期。
- 文章裡的執行畫面是 `ocr.py` 在顯示卡上的真實輸出，輸出資料夾名稱從 `gpu-text` 改成預設的 `ocr-output`。當時自己的 CPU 測試同時在跑，秒數約兩倍，文章已註明。
- skill：在乾淨資料夾 `D:\cache\glm-ocr-article\skilltest` 用專案層 `.claude\skills` 安裝，說「把 scans 資料夾的圖片轉成文字」就觸發，3 張完成，沒有打開原圖或結果。執行紀錄在 `D:\cache\glm-ocr-article\logs\skill.jsonl`。環境和模型是先備好的，首次下載的詢問流程沒有測。
- 只用 CPU：2026-12-31 10:46–10:47，全新資料夾 `clean`、斜拍收據一張 71.9 秒，程式記憶體峰值 4.9 GB，連載入共 93 秒；開跑前確認沒有其他吃 CPU 的 python。先前用 16 位元精度跑，超過 6 分鐘沒完成（當時電腦忙碌），`ocr.py` 因此在 CPU 上改用 32 位元。輸出和顯示卡版差兩處：「鹽不辣」「百香豆羹」

## 圖片來源與授權

| 公開的圖 | 內容 | 來源 | 授權 |
|---|---|---|---|
| receipt.png | 斜拍收據與 GLM-OCR 輸出 | 測試文件自製，店家虛構 | 自製 |
| vertical.png | 直排短文與兩種輸出 | 測試文件自製 | 自製 |
| table.png | 公告表格與兩種模式 | 測試文件自製 | 自製 |
| cover.png | 封面插圖 | Codex 圖像生成，prompt 在 cover-prompt.txt | 自製 |

沒有使用聲音，沒有使用 SOURCES.md 裡的照片。罕用字那張圖有真實人名，沒有放。

## 現成 skill 查核

| 候選 | 星數、授權 | 不直接採用的原因 |
|---|---|---|
| zai-org/GLM-OCR `skills/glmocr` | 7,649、Apache 2.0 | 需要 `ZHIPU_API_KEY`，檔案送到雲端 |
| PaddlePaddle/PaddleOCR `paddleocr-text-recognition` | 95,212、Apache 2.0 | 需要 `PADDLEOCR_ACCESS_TOKEN`，走雲端 API |
| LeoYeAI/agent-master-skills `local-image-ocr-aipc` | 2,296（整個合集）、MIT | 本機跑 GLM-OCR，偏 Intel 內顯；沒有 Python 會自動裝 Miniforge；抓不到校驗碼仍會繼續安裝執行檔 |
| xberg-io/xberg `xberg-extracting-with-ocr` | 9,754、MIT | 不是 GLM-OCR，預設 Tesseract，繁中語言包與引擎要自己選 |
| webcomunicasolutions/claude-code-toolkit `glm-ocr` | 0、MIT | 西班牙文說明，針對自架 Ollama 服務 |

都只看過說明，沒有安裝。自寫一個，MIT，文章列出前四類中的三個供選擇。

## 站上舊文

Firestore 296 篇的標題與內文搜尋 OCR、PDF、辨識：沒有文件轉文字的文章。相關的是 `whisper-cpp-local-speech-to-text`（錄音轉文字），文章已連過去。

## 發布時要做

1. 把 `scripts/publish-blog.mjs` 這篇的 `publishDate` 改成發布當天。
2. 發布後在 `src/data/curriculum.json` 的 `whisper-cpp-local-speech-to-text` 後面加一行（未發布時加會讓 learn-check 報錯）：

```json
{"slug": "glm-ocr-local-document-text", "title": "收據、公告不上傳，本機轉文字", "learn": "會在自己的電腦把圖片和 PDF 轉成文字或 CSV，也知道怎麼抓出被換掉的字。", "level": 1, "handsOn": "full"},
```

3. `ocr.py` 和 zip 的下載網址在文章上線後才有效，上線後用 PowerShell 抓一次確認。
4. 去背那篇 `ben3-local-background-removal` 如果先上線，可以在「什麼時候用別的工具就好」互相連結。

## Editorial gate

EDITORIAL GATE: PASS，139/150（門檻 130）。阻擋項全過。

| 項目 | 得分 | 扣分原因 |
|---|---|---|
| 讀者價值 | 14/15 | |
| 證據可追溯 | 23/25 | Unlimited 六頁明細的秒數差異沒有找到原因 |
| 誠實與歸屬 | 15/15 | |
| 可重現 | 13/15 | 模型下載只做過 dry-run，權重沿用同一份檔案；`ocr.py` 的網址要上線後才能抓 |
| 結構 | 14/15 | |
| 原創 | 14/15 | |
| 標題與搜尋意圖 | 13/15 | 站內沒有 OCR 的搜尋紀錄可佐證 |
| 圖片 | 9/10 | 收據圖裡簡體「鲍」要細看才分得出 |
| 限制與替代 | 10/10 | |
| 格式 | 5/5 | 用 `src/lib/markdown.ts` 轉過：11 個 H2、5 張表、9 段程式碼、3 張圖，沒有殘留符號 |
| 內部連結 | 4/5 | |
| FAQ | 5/5 | |
