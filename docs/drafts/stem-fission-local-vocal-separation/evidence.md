# Evidence Brief：stem-fission 本機拆人聲

- 讀者問題：不上傳歌，能不能在自己電腦把人聲和伴奏拆開？和 Demucs 該選哪個？
- 結論：可以。要快、自己用選 Demucs；要商用選 stem-fission，因為權重授權寫得清楚。
- 類型：工具教學＋選型。選題：需求型（繁中已有 Demucs 介紹文，搜尋沒看到 stem-fission 的繁中實測；站內 GSC 近期沒有相關曝光）。

## 官方來源（2026-12-31 查）

| 項目 | 結果 |
|---|---|
| [模型頁](https://huggingface.co/facebook/stem-fission) | 版本 `42d524af9997`，建立 2026-12-24、最後更新 2026-12-30；"The code and the weights are released under the MIT license" |
| 第三方元件 | 聲音編碼器 "derived from PupuM2D and are also covered by its MIT license"；模型頁和 GitHub 都附 `LICENSE_PupuM2D`（Copyright (c) 2026 PupuM2D contributors） |
| [GitHub](https://github.com/facebookresearch/stem-fission) | commit `68b464ecb92f`（2026-12-29），LICENSE 為 MIT，Copyright (c) Meta Platforms, Inc. and affiliates |
| 公開時間 | GitHub 第一個 commit 2026-12-26，論文 2026-12-17 送出，模型頁最後更新 2026-12-30。文章寫「2026 年 12 月底公開」，不寫死 12-30 |
| 小模型大小 | 1,612,655,987＋161,745,483 bytes，約 1.77 GB |
| [商用回覆 issue 4](https://github.com/facebookresearch/stem-fission/issues/4) | 專案貢獻者 2026-12-30 回覆：沒有額外限制；做服務請連回模型頁，並說明不是 Meta 產品 |
| [失敗回報 issue 5](https://github.com/facebookresearch/stem-fission/issues/5) | hardstyle、hardcore 等電子樂，v1-Large 的鼓與貝斯跳軌、重複 |
| [Demucs](https://github.com/adefossez/demucs) | 程式 MIT；"The license of the weights is not clear: MusDB contains some data that were only usable for research purpose." 原 Meta repo 已封存 |
| [論文盲測](https://arxiv.org/abs/2612.27694) | 11 位聽眾、10 首歌、330 個評分；4–5 星 65%，Demucs `htdemucs_ft` 32% |
| PyTorch 下載大小 | cu130 1,915,488,103 bytes、cpu 121,892,056 bytes |
| [著作權法](https://law.moj.gov.tw/LawClass/LawAll.aspx?PCode=J0070017) | 第 5、22、26-1、28、51 條，修正日期 111-06-15 |

## 聲音與圖片授權

| 檔案 | 內容 | 授權 | 能否公開 |
|---|---|---|---|
| `s3-*.mp3`（5 個） | 自製中文歌第 38–53 秒，原檔已在站上的 ACE Music 文章公開 | [ACE Music v1 Flash Community License](https://huggingface.co/ACE-Music/ACE-Music-V1-Flash/raw/main/LICENSE) 6.2 "We claim no rights in Outputs"；第 3 節 "You do not have to add the link to individual Outputs such as audio files"；4.3 鼓勵但不強制標明 AI 產生 | 可以。文章和 MP3 資訊都標明 ACE Music 產生 |
| `spectrum-s3.png` | 上面音檔的頻譜圖 | 自製 | 可以 |
| `cover.png` | Codex 產生，prompt 在 `cover-prompt.txt` | 自製 | 可以 |
| S4「A Song for Mary」 | [Commons](https://commons.wikimedia.org/wiki/File:A_Song_for_Mary.ogg) 標 CC0，但來源只寫 "YouTube"、授權欄空白，上傳者和作者不同名 | **不清楚** | **不用**。只放在本機 `listen\`，`.gitignore` 擋住，不進 git |

ACE Music 授權另有一條：輸出不能拿去訓練其他模型。本文只做拆分展示，沒有訓練。

## 給尊上試聽

`docs\drafts\stem-fission-local-vocal-separation\listen\`，每組都是同一段 15 秒：1 原曲、2 人聲、3 伴奏（stem-fission），4 人聲、5 伴奏（Demucs 對照）。S3 是第 38–53 秒，S4 是第 44–59 秒。檔案不進 git，只在這個 worktree。

沒有真人聽過，文章沒有任何音質形容。

## 現成 skill

2026-12-31 用 GitHub 程式碼搜尋 `SKILL.md`：

| 候選 | 授權／星數 | 不採用的原因 |
|---|---|---|
| damionrashford/media-os `media-demucs` | MIT／28 | 用 Demucs，沒提權重授權；文章裡列為 Demucs 使用者的選項 |
| iamaanahmad/agents-video-editing-skills `demucs-stem-separation` | MIT／70 | 用 Demucs，剪片流程的一部分 |
| conorluddy/vcr `demucs` | Apache-2.0／0 | 綁定它自己的工具 |
| bkavlak/claude-stem-split | MIT／0 | 用 Demucs，含從網路下載歌曲的功能 |
| rami-maalouf/skills `vocal-remover` | 沒有授權／4 | 不能散布 |

沒有用 stem-fission 的，所以自寫一個，MIT。

## 重測結果（2026-12-31）

| 項目 | 素材報告 | 本次重跑 | 判定 |
|---|---|---|---|
| S1 人聲 SDR，小模型／Demucs | 26.5／15.1 dB | 26.5／15.1–15.2 dB | 一致 |
| S2 人聲 SDR | 21.1／11.3 dB | 21.1／11.3–11.4 dB | 一致 |
| S5 64 kbps MP3 | 19.3／14.1 dB | 19.3／14.0–14.2 dB | 一致 |
| S6 純音樂的人聲軌 | 低 67.4／34.1 dB | 低 68.3／34.1 dB | 一致 |
| 75 秒的歌 | 5.31／1.25 秒 | 5.49／1.33 秒 | 差 3%／6% |
| 整張卡峰值 | 5,237／2,544 MB | 4,693／2,078 MB | 開跑前占用不同（報告約 1,365、本次約 895 MB），扣掉後 3,870 對 3,799、1,181 對 1,179 MB |

速度量了三輪。前兩輪偏慢（6.41／2.76 秒、6.06／1.95 秒），原因是我自己的 CPU 測試同時在跑，作廢；第三輪等工作全部結束，CPU 4–16%，量測前後沒有遊戲、python 或 ollama 使用顯示卡。文章採用素材報告的數字。

本次新增的測試：

| 測試 | 結果 |
|---|---|
| MP3 128／192／320 kbps（小模型） | 22.1／24.3／26.4 dB |
| 同上（Demucs） | 14.6／14.9／15.1 dB |
| 只用 CPU，stem-fission，75 秒的歌 | 第一次約 7 分鐘（從下載完成推算），第二次 938 秒；電腦同時有別的工作 |
| 只用 CPU，stem-fission，12 秒／21 秒 | 192.8 秒／255.7–277.8 秒 |
| 只用 CPU，Demucs，75 秒的歌 | 66.73 秒 |
| 照官方方式直接安裝 | `2.16.0+cpu`，`cuda.is_available()` 是 False |
| 直接讀 MP3 | `Could not load libtorchcodec` |

大模型（33.8 dB、8 秒片段 11.4 秒）、伴奏聽寫、S4 頻譜殘留引用素材報告，本次沒有重跑。

## 實跑驗收

- 文章指令：從 article.md 抽出原文，在全新資料夾用 Windows PowerShell 5.1 逐行執行，CPU 與顯示卡兩條路線都產出成品。三處不同：`winget` 沒跑（`uv`、`ffmpeg` 原本就有）；`split.py` 從本機網址下載，因為文章還沒上線；這兩輪的模型是複製的，自動下載在另一個乾淨資料夾完整跑過一次。
- `split.py` 測過：檔名有空格和中文、單聲道 M4A、純音樂、壞檔。3 首成功、1 首壞檔正確列為失敗。之後只改了壞檔的錯誤訊息，並用壞檔重測。
- Demucs 指令：顯示卡和 CPU 都跑過。
- skill：全新專案的 `.claude\skills`，從 zip 解壓，一句話觸發，自動安裝並產出 2 首共 4 個 WAV，純音樂那首有標「請檢查」。模型是先放好的，沒測 skill 自己下載。那個 Claude 留了一個進度監看沒結束，所以程序由逾時關閉，成品在那之前就完成。之後 SKILL.md 只加了「CPU 很慢」一條，沒有重跑。
- 排版：用網站的 `markdown.ts` 渲染，5 個播放器都讀到 15 秒音檔。沒有跑完整的 astro build。

## Editorial gate

自評，門檻 130。

| 項目 | 得分 |
|---|---:|
| 讀者價值 | 14／15 |
| 證據可追溯 | 23／25（大模型和聽寫沒有重跑） |
| 誠實 | 15／15 |
| 可照做 | 15／15 |
| 結構 | 14／15 |
| 原創 | 14／15 |
| 標題與搜尋 | 13／15 |
| 圖片證據 | 9／10 |
| 限制與替代 | 10／10 |
| 格式 | 5／5 |
| 站內連結與下一步 | 5／5 |
| FAQ | 4／5 |
| **合計** | **141／150，PASS** |

標點、懶人包（7 點）、禁用詞、封面機械檢查全過；封面與頻譜圖已放大看過。個資、內部網址與公司資訊搜尋 0 筆。

## 發布時要做

1. 尊上先聽 `listen\` 的 S3、S4。
2. 把 `scripts/publish-blog.mjs` 這篇的 `publishDate` 改成發布當天，並重查模型頁版本與授權。
3. 發布後在 `src/data/curriculum.json` 的 `ace-music-v1-flash-local-song-generation-test` 後加一行：

```json
{"slug": "stem-fission-local-vocal-separation", "title": "歌不上傳，拆出人聲和伴奏", "learn": "會在自己的電腦拆歌，並知道什麼時候選 Demucs、哪些成品不能發布。", "level": 1, "handsOn": "full"},
```

4. 上線後用 PowerShell 抓一次 `split.py` 和 skill 壓縮檔，確認網址有效。

## 沒測到的

真人試聽、4 GB 顯示卡、Mac、AMD 與 Intel 顯示卡、電子舞曲、現場錄音。
