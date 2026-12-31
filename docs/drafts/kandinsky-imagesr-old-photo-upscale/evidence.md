# 證據與素材表：老照片放大

查詢日期一律是 2026-12-31。

## 讀者問題

糊掉的老照片能不能在自己的電腦放大變清楚？放大後的細節能不能信？

## 一句話結論

能變清楚，但細節是模型畫的，不能信。日常照片用 Real-ESRGAN；老照片想要質感、又有 12 GB 顯示卡，再試 Kandinsky。

## 官方來源

| 內容 | 原文或數值 | 連結 |
|---|---|---|
| Kandinsky 版本 | `18fa6a871d88`，2026-12-18 更新，license 標籤 mit | https://huggingface.co/api/models/kandinskylab/Kandinsky-ImageSR-2.0-Flash |
| 檔案大小 | transformer 4,072,936,632 bytes；VAE 167,666,902 bytes | 同上（`?blobs=true`） |
| Kandinsky 授權 | "ImageSR is released under the MIT license. The FLUX.1-schnell VAE is licensed under Apache 2.0." | https://huggingface.co/kandinskylab/Kandinsky-ImageSR-2.0-Flash |
| 會合成細節 | "Fine textures and lettering can be synthesized. Check results at the intended viewing size." | 同上 |
| 官方速度條件 | "Single NVIDIA H100 80 GB … Flash also uses NATTEN 0.21.7." | 同上 |
| 創意程度 | "Creativity ranges from 0 to 8 with level 4 as the default." | 同上 |
| 程式 | `f811922`，2026-12-21，MIT | https://github.com/kandinskylab/kandinsky-image-sr |
| FLUX.1-schnell | `169573f54945`，2026-11-19 更新，license 標籤 apache-2.0 | https://huggingface.co/black-forest-labs/FLUX.1-schnell |
| Real-ESRGAN | BSD 3-Clause；免安裝版 v0.2.5.0，45,474,481 bytes，2022-04-24 | https://github.com/xinntao/Real-ESRGAN |
| 免安裝版程式 | MIT | https://github.com/xinntao/Real-ESRGAN-ncnn-vulkan |

未解決的授權疑問：Kandinsky 模型頁的檔案清單只有 MIT 的 LICENSE，沒有 Apache 2.0 副本；沒有寫訓練資料來源。文章只寫查到的原文，不保證可以商用。

## 圖片來源與授權

| 公開的圖 | 內容 | 來源 | 授權 |
|---|---|---|---|
| station-before-after.jpg、three-methods.jpg、made-up-details.jpg 前兩組 | 台北車站，約 1930 年 | [Before the Taipei Railway Station ca. 1930.jpg](https://commons.wikimedia.org/wiki/File:Before_the_Taipei_Railway_Station_ca._1930.jpg)，作者不詳 | 公有領域 |
| made-up-details.jpg 第三組 | 中文菜單 | 測試時自製 | 自製 |
| creativity-0-4-8.jpg | 糖果攤局部，1938–1942 年 | [Children at the candy stand in Taihoku 1938-1942.jpg](https://commons.wikimedia.org/wiki/File:Children_at_the_candy_stand_in_Taihoku_1938-1942.jpg)，李火增 | 公有領域 |
| cover.png | 封面插圖 | Codex 圖像生成，prompt 在 cover-prompt.txt | 自製 |

糖果攤只放一位成人帽簷下的局部，用來說明模型會重畫，不推測是誰。珍奶、廟宇照片只引用分數，沒有放圖。沒有使用聲音素材。

## 重跑核對

第二輪：2026-12-31 09:46:54–09:49:35，開跑前整張卡 567–568 MB，前後都沒有遊戲或其他 AI 程式。11 張輸出圖加創意程度 8，與素材報告的檔案逐位元組相同；LPIPS、PSNR 完全相同。

| 項目 | 素材報告 | 重跑 | 差距 |
|---|---:|---:|---:|
| Kandinsky 珍奶 | 5.04 秒 | 5.13 秒 | +2% |
| Kandinsky 廟宇 | 3.84 秒 | 3.89 秒 | +1% |
| Kandinsky 糖果攤 | 10.68 秒 | 10.73 秒 | 0% |
| Kandinsky 台北車站 | 9.25 秒 | 8.01 秒 | −13% |
| Kandinsky 菜單 | 2.05 秒 | 1.65 秒 | −20% |
| Real-ESRGAN 糖果攤 | 1.08 秒 | 1.10 秒 | +2% |
| Kandinsky 整張卡峰值 | 11,419 MB | 11,614 MB | +2% |
| Real-ESRGAN（PyTorch）整張卡峰值 | 7,281 MB | 6,520 MB | −10% |

報告開跑前占用 1,302 MB，重跑時 567 MB。Kandinsky 載入 44.5 秒對 18.3 秒，和硬碟快取有關，文章不寫載入秒數。

## 數字對照：每個數字來自哪一次

| 文章數字 | 來源 |
|---|---|
| Kandinsky 768 像素約 8–11 秒 | 兩輪的最小與最大：8.01–10.81 秒 |
| Kandinsky 11,419 MB | 素材報告；重跑 11,614 MB，文字寫「約 11.4 GB」 |
| Real-ESRGAN（PyTorch）約 1 秒、7,281 MB | 素材報告 |
| 免安裝版 5 張共約 16 秒、3,195 MB | 本次 10:18，兩次 16.4、15.6 秒，開跑前 934 MB |
| 單獨一張小圖 12 秒 | 本次 10:16，275×240 的菜單，兩次都是 12.0 秒 |
| 兩張照片共 98 秒 | 本次 10:19，乾淨資料夾的 upscale.py，含載入 |
| 漏 16、8 個字（共 62） | 素材報告的 OCR 文字檔，本次重算相同 |
| 免安裝版分數和 PyTorch 版相近 | 本次重算：珍奶 0.332、廟宇 0.253、菜單 0.225 |

作廢：10:13–10:16 的免安裝版單張時間（11.7–63.9 秒），當時同時在跑 CPU 測試，或程式被中途停掉。

## 沒有顯示卡

- 免安裝版 `-g -1`：`invalid gpu device`，沒有產出。
- Kandinsky 用全精度（float32）：直接報錯 `The baked modulation bundle requires BF16 autocast or matching FP16 autocast on CUDA`。
- Kandinsky 用 BF16、128×128 的裁切：540 秒上限（含載入）到了還沒跑完。當時另外在安裝套件，電腦不是完全空閒。

## 現成 skill 查核

| 候選 | 授權 | 不直接採用的原因 |
|---|---|---|
| damionrashford/media-os `media-upscale`（28 星） | MIT | 沒有 Kandinsky，沒有檢查編造細節；文章有介紹 |
| guaardvark/guaardvark `upscale`（444 星） | MIT | 要先裝它自己的平台 |
| Bniya-cn/bniya-skills `codex-realesrgan` | 沒有授權 | 自己寫明小圖會當掉 |
| inference-sh `image-upscaling` | 未查 | 照片要上傳到雲端服務 |

所以自寫一個，MIT，同時支援 Real-ESRGAN 和 Kandinsky。

## 發布時要做

1. 把 `scripts/publish-blog.mjs` 這篇的 `publishDate` 改成發布當天。
2. 發布後在 `src/data/curriculum.json` 的 `chatgpt-color-grading-prompt-repaints-photo` 後加一行：

```json
{"slug": "kandinsky-imagesr-old-photo-upscale", "title": "老照片放大，哪些細節是編的", "learn": "會在自己的電腦放大整個資料夾的照片，也會檢查哪些字、臉、輪子是 AI 編的。", "level": 1, "handsOn": "full"},
```

3. 文章上線後，用 PowerShell 抓一次 `upscale.py` 確認下載網址有效。
