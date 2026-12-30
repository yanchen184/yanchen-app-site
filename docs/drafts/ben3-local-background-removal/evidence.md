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
