# 證據與素材表：BEN3 本機去背

查詢日期一律是 2026-12-30。

## 讀者問題

不上傳照片，能不能在自己電腦幫照片去背？BEN3 值不值得換？

## 一句話結論

可以。要速度就換；已經有 BiRefNet、每次只做幾張就不必換；細毛兩個都不行。

## 官方來源

| 內容 | 原文或數值 | 連結 |
|---|---|---|
| BEN3 版本 | `65375e59851e`，2026-12-10 更新，license 標籤 mit | https://huggingface.co/api/models/PramaLLC/BEN3 |
| 檔案大小 | ben3.safetensors 464,466,072 bytes | 同上（`?blobs=true`） |
| BEN3 授權 | "The BEN3 implementation and publicly released hypothesis generator are released under the MIT License, subject to applicable third-party licensing terms." | https://huggingface.co/PramaLLC/BEN3 |
| 權重內容 | "Both `ben3.safetensors` and `ben3.pth` include the full DINOv3 encoder state." | 同上 |
| 公開版缺什麼 | "The fusion network is not included in the public release." | 同上 |
| 官方比較表 | "These results correspond to the MHFNet research framework, not the standalone BEN3 generator released in this repository." | 同上 |
| GitHub | `4187bdd`，2026-12-10；沒有 LICENSE 檔，API 的 license 是 null | https://github.com/PramaLLC/BEN3 |
| DINOv3 1.a | "non-exclusive, worldwide, non-transferable and royalty-free limited license … to use, reproduce, distribute, copy, create derivative works of, and make modifications to the DINO Materials" | https://github.com/facebookresearch/dinov3/blob/main/LICENSE.md |
| DINOv3 1.b.i | "you may only do so under the terms of this Agreement and you shall provide a copy of this Agreement with any such DINO Materials" | 同上 |
| DINOv3 1.b.v | "including those related to military or warfare purposes, nuclear industries or applications, espionage, or the development or use of guns or illegal weapons" | 同上 |
| BiRefNet | `ee8863f3d5a4`，2026-12-19 更新，MIT | https://huggingface.co/ZhengPeng7/BiRefNet |

比 BiRefNet 新的公開比較：找到的都是 Prama 自己的 MHFNet 表格，沒有找到第三方拿公開版 BEN3 和 BiRefNet 比的結果。

未解決的授權疑問：BEN3 沒有列出「第三方條款」是哪些；模型頁檔案清單沒有 DINOv3 授權副本。文章只寫查到的原文，不保證可以商用。

## 圖片來源與授權

| 公開的圖 | 內容 | 來源 | 授權 |
|---|---|---|---|
| before-after.jpg | 珍珠奶茶 | [Pearl Milk Tea in Chun Shui Tang.jpg](https://commons.wikimedia.org/wiki/File:Pearl_Milk_Tea_in_Chun_Shui_Tang.jpg)，Battlesnake1 | CC0 |
| before-after.jpg | 黑貓 | [Black Cat walking.webm](https://commons.wikimedia.org/wiki/File:Black_Cat_walking.webm)，Dzkouslavia | CC0 |
| bicycle-wheel.jpg | 鹿港腳踏車，約 1934 年 | [Bicycle before a store on the main street in Rokko, Taiwan.jpg](https://commons.wikimedia.org/wiki/File:Bicycle_before_a_store_on_the_main_street_in_Rokko,_Taiwan.jpg)，施吉祥 | 公有領域 |
| furball-fail.jpg | 自製毛球 | 程式繪製；背景 [20251221 155057 Shalu Chaoxing Temple.jpg](https://commons.wikimedia.org/wiki/File:20251221_155057_Shalu_Chaoxing_Temple.jpg)，Saimmx | CC0 |
| cover.png | 封面插圖 | Codex 圖像生成，prompt 在 cover-prompt.txt | 自製 |

台北糖果攤老照片有真人，只在文章用文字描述，不放圖。

## 安裝問題

- transformers 5.27.1（照官方說明安裝時的最新版）：`AttributeError: 'DINOv3ViTModel' object has no attribute 'rope_embeddings'`，exit 1。
- 看原始碼標籤：5.24.1、5.25.1 有 `self.rope_embeddings`，5.26.0 起沒有。實際跑過的是 5.24.1。

## 現成 skill 查核

| 候選 | 授權 | 不採用的原因 |
|---|---|---|
| peterkrueck/Claude-Code-Development-Kit `bg-remove` | MIT | BiRefNet（rembg），指令是 macOS／Linux，一次一張 |
| 0xDarkMatter/claude-mods `rembg-ops` | MIT | 針對插畫與貼圖 |
| endman100/skill-router-nexus `background-erase-network` | 沒有授權 | 只有說明，沒有執行程式 |

所以自寫一個，MIT。

## 發布時要做

1. 把 `scripts/publish-blog.mjs` 這篇的 `publishDate` 改成發布當天。
2. 發布後在 `src/data/curriculum.json` 的 `photo-to-riso-symbol-poster-prompt` 前加一行（未發布時加會讓 learn-check 報錯）：

```json
{"slug": "ben3-local-background-removal", "title": "照片不上傳，本機去背", "learn": "會在自己的電腦把整個資料夾的照片做成透明 PNG，也知道細毛和玻璃會失敗。", "level": 1, "handsOn": "full"},
```

3. `cutout.py` 的下載網址在文章上線後才有效，上線後用 PowerShell 抓一次確認。

## 數字對照：每個數字來自哪一次

| 文章數字 | 來源 |
|---|---|
| BEN3 0.11–0.15 秒、2,685 MB、載入 11.5–28 秒 | 素材報告，2026-12-30 22:24–22:29，沒有其他程式用顯示卡 |
| BiRefNet 0.23–0.32 秒、3,960 MB | 同上 |
| 影片 33.2 秒、120 格 | 同上 |
| 毛球 0.0358、車輪 0.0101、空洞 99.0% | 素材報告；本次 22:47 重跑得到完全相同的數值 |
| BiRefNet 毛球 0.0323、車輪 0.0096 | 素材報告 |
| CPU 每張 9–15 秒 | 本次 22:55–23:07，三輪共 9 張 8.6–15.1 秒，電腦同時有遊戲和其他程式 |
| 錄影 0.28–0.45 秒 | 素材報告，單次執行 |
| 模型 465 MB、PyTorch 1.8 GB／116 MB | 官方檔案大小、`uv` 下載畫面 |
| 顯示卡版 3.7 GB、CPU 版 1.3 GB | 套件 RECORD 檔加總 3.2／0.8 GB，加模型 0.46 GB |

作廢：本次 22:47–22:49 的 BEN3 顯示卡速度（0.46–0.58 秒），撞到 OCR 測試和遊戲。準確度不受影響。

## 實跑驗收

- 文章指令（CPU 路線）：全新資料夾、Windows PowerShell 5.1，從文章抽出原文逐行執行，全部 exit 0。兩處不同：`uv` 原本就有，沒跑 `winget`；`cutout.py` 從本機網址下載，因為文章還沒上線。
- 斷網：把 Python 的對外連線全部擋掉後執行，沒有任何連線嘗試，輸出和正常執行逐位元組相同。
- 特殊檔案：灰階、CMYK、帶 GPS 與旋轉資訊的 JPG、同名不同副檔名都成功；壞檔列為失敗、HEIC 略過；輸出 PNG 沒有 EXIF。
- skill：全新專案的 `.claude/skills`，一句「幫我把 photos 資料夾裡的照片去背」觸發，自動安裝並產出 2 張 RGBA PNG，154 秒。

## Editorial gate

自評，門檻 130。

| 項目 | 得分 |
|---|---:|
| 讀者價值 | 14／15 |
| 證據可追溯 | 22／25（速度尚未在安靜的機器上自己重現） |
| 誠實 | 15／15 |
| 可照做 | 14／15（顯示卡路線的指令裝過、還沒執行去背） |
| 結構 | 14／15 |
| 原創 | 13／15 |
| 標題與搜尋 | 13／15 |
| 圖片證據 | 9／10 |
| 限制與替代 | 10／10 |
| 格式 | 5／5 |
| 站內連結與下一步 | 3／5（沒有放站內文章連結） |
| FAQ | 4／5 |
| **合計** | **136／150，PASS** |

阻擋項目：沒有未對應的數字；發布前要重查模型版本與授權頁。

## 未完成

- 速度重測：2026-12-30 22:44 起電腦一直有遊戲在跑，到 12-31 05:36 仍未空下來，token 到上限後停止等待。文章用素材報告 22:24–22:29 的顯示卡數字；CPU 時間是電腦忙碌時量的。
- 本次只重跑了 BEN3 的 7 張圖（準確度相同、速度作廢），沒有重跑影片和 BiRefNet。
- 文章的顯示卡路線指令只跑過安裝，還沒實際去背。
- 補量方法：電腦空下來後執行 D 槽 `cache/ben3-blog` 的 final3 腳本（裡面的 08:45 期限要先改），結果更新到懶人包、速度表、100 張推算、FAQ、excerpt、IG 分鏡和本檔。
