> **懶人包**
> - 家裡的小張老照片，可以在自己的電腦放大變清楚，拿來印小卡、做影片或當桌布，照片不用上傳。
> - **變清楚的細節是 AI 畫的，不是找回來的**。不能拿來看車牌、證件、合約，也不能認人。
> - 一般照片用 Real-ESRGAN 就好：下載 45 MB，不用裝 Python，5 張約 16 秒。
> - 想要磚瓦、布料的質感，又有 12 GB 的 NVIDIA 顯示卡，再試 Kandinsky，兩個都跑，挑順眼的。
> - 有人的照片，把 Kandinsky 的創意程度設成 0，免得看不清的臉被重畫。
> - 找得到原檔，就先找原檔。放大不會修補刮痕和褪色。

家裡的老照片如果只剩一張 LINE 傳來的小圖，一放大就糊。我們研究兩個問題：在自己的電腦上能不能放大變清楚？放大後的細節能不能信？

第一題的答案是可以，第二題是不行。先看結果：

![約 1930 年台北車站老照片放大 4 倍的比較：上圖直接放大，屋頂和窗戶模糊；下圖由 Kandinsky 放大，屋瓦、拱窗、路燈線條清楚](/images/blog/kandinsky-imagesr-old-photo-upscale/station-before-after.jpg)

圖說：約 1930 年的台北車站，作者不詳，公有領域。上圖是 768 像素的照片直接放大，下圖是 Kandinsky ImageSR 2.0 Flash 的結果。

## 放大後的字和臉不能當真

不能當真。把同一張圖再放大看：

![三組放大比較：公車車牌從模糊變成不存在的字；腳踏車的輪子變成幾條斷掉的線；中文菜單的煎、飯、燙、葉筆畫被改掉](/images/blog/kandinsky-imagesr-old-photo-upscale/made-up-details.jpg)

圖說：前兩組來自同一張台北車站照片。菜單是我們自己做的，先縮小再放大，才有正確答案可以對。

- **車牌**：放大前只是一團灰，放大後有框、有筆畫，看起來像字，卻湊不出一組能讀的號碼。
- **腳踏車**：人變清楚了，輪子變成幾條斷掉的線。
- **菜單**：「煎」「飯」「燙」「葉」的筆畫都被改掉，虛線也變成實線。62 個字裡，Windows 內建的文字辨識漏掉 16 個，正確的原圖只漏 8 個。

官方模型頁自己也寫了："Fine textures and lettering can be synthesized."，意思是細緻的紋理和文字可能是合成的。

所以這幾件事不要做：

- 看清楚車牌、證件、合約、收據上的字。
- 從監視器畫面或老照片確認「這個人是誰」。
- 把放大後的臉當成長輩本人的長相。

放大版適合拿來印小卡、做影片、當桌布。原檔一定要留著，分享時註明「AI 放大」。

## 一般照片用 Real-ESRGAN，要質感再試 Kandinsky

| 你的情況 | 建議 |
|---|---|
| 商品照、截圖、一般照片太小 | Real-ESRGAN |
| 顯示卡低於 12 GB，或是 AMD、Intel 顯示卡 | 先試 Real-ESRGAN；我們只測過 NVIDIA |
| 老照片，想要布料、磚瓦的質感，有 12 GB 的 NVIDIA 顯示卡 | 兩個都跑，挑順眼的 |
| 照片裡有要看的字 | 都不要用，重拍或找更大的原檔 |

同一個角落，兩個工具的差別很明顯：

![台北車站照片右側的公車與商店，四格比較：直接放大模糊；Real-ESRGAN 線條乾淨但車頭和輪子變形；Kandinsky 的車子完整、質感較多，但招牌左邊的字變成方框；2048 像素的原始掃描檔只有網點](/images/blog/kandinsky-imagesr-old-photo-upscale/three-methods.jpg)

圖說：Real-ESRGAN 把右邊那輛車的車頭和輪子弄歪。Kandinsky 的車完整得多，卻把招牌最左邊的「ル」改成接近方框的形狀。比較大的掃描檔裡，招牌還看得出是「ル」，車頭則只剩網點，兩個工具畫的都是猜的。

有標準答案的三張圖，我們把清楚的原圖縮小，放大後再跟原圖比：

| 照片 | 指標 | Kandinsky | Real-ESRGAN | 直接放大 |
|---|---|---:|---:|---:|
| 珍珠奶茶 | LPIPS | **0.329** | 0.334 | 0.534 |
| 珍珠奶茶 | PSNR | 25.8 | 28.1 | **29.2** |
| 廟宇 | LPIPS | 0.292 | **0.252** | 0.325 |
| 廟宇 | PSNR | 21.3 | 22.3 | **24.5** |
| 中文菜單 | LPIPS | **0.208** | 0.225 | 0.405 |
| 中文菜單 | PSNR | **24.9** | 24.8 | 23.9 |

LPIPS 量「看起來像不像原圖」，越低越好；PSNR 量「每個像素差多少」，越高越好。Kandinsky 沒有全面贏：珍奶和 Real-ESRGAN 幾乎一樣，廟宇還輸。兩張照片的 PSNR 都是直接放大最高，因為它只是糊，沒有亂加東西。

**所以你該怎麼做：** 不要只看分數選工具。兩個都跑一次，把字、臉和輪子放大看，再挑一張。

## 用 Real-ESRGAN 放大：下載、解壓縮、一行指令

這是免安裝的 Windows 執行檔，2022 年 4 月發布。打開 PowerShell，逐行貼上：

```powershell
mkdir photo-upscale
cd photo-upscale
curl.exe -L --fail --retry 5 -C - -o realesrgan.zip https://github.com/xinntao/Real-ESRGAN/releases/download/v0.2.5.0/realesrgan-ncnn-vulkan-20220424-windows.zip
Expand-Archive realesrgan.zip realesrgan
mkdir photos, upscaled
```

`realesrgan.zip` 應該約 45 MB。解壓縮出現「不支援分割或合併的封存」（英文是 `Split or spanned archives are not supported`），就是沒下載完：重跑 `curl.exe` 那行會接著下載，再重跑 `Expand-Archive` 那行。已經下載完整時重跑也沒關係，檔案不會變。

把要放大的照片**複製**到 `photos` 資料夾，再執行：

```powershell
.\realesrgan\realesrgan-ncnn-vulkan.exe -i photos -o upscaled -n realesrgan-x4plus
```

放大 4 倍的 PNG 會出現在 `upscaled`，檔名和原本一樣。

- `-n realesrgan-x4plus` 不要省略。預設的模型是給動畫用的。
- 照片放一起跑。每次啟動要先準備十幾秒，5 張一起跑總共約 16 秒，單獨跑一張小圖也要 12 秒。
- 只收 JPG、PNG、WebP。iPhone 的 HEIC 要先轉成 JPG。
- 已經幾千像素的照片不用放大，4 倍後檔案會很大，也看不出差別。

## 用 Kandinsky 放大：要 12 GB 的 NVIDIA 顯示卡

需要 12 GB 以上的 NVIDIA 顯示卡，裝完占約 7.5 GB。先裝 `uv`，它會幫忙準備 Python，裝完關掉 PowerShell 再重開：

```powershell
winget install astral-sh.uv
```

回到剛才的 `photo-upscale` 資料夾：

```powershell
uv venv --python 3.11
uv pip install torch==2.13.0 torchvision==0.28.0 --index-url https://download.pytorch.org/whl/cu130
uv pip install diffusers==0.44.0 transformers==5.24.1 https://github.com/kandinskylab/kandinsky-image-sr/archive/f8119222e190be41486adda7c5153751c198ff39.zip
uvx --from huggingface_hub hf download kandinskylab/Kandinsky-ImageSR-2.0-Flash --revision 18fa6a871d88c80bc02c92cfe36e8d8eaf98bff6 --local-dir model
```

官方範例一次只處理一張。我們寫了一支小程式，載入一次就跑完整個資料夾，還會存一份上下對照圖：

```powershell
Invoke-WebRequest https://yanchen.app/images/blog/kandinsky-imagesr-old-photo-upscale/upscale.py -OutFile upscale.py -UseBasicParsing
.\.venv\Scripts\python.exe upscale.py photos -o upscaled-kandinsky
```

跑起來像這樣，中間出現 `natten` 的警告可以略過：

```text
載入模型（cuda）…
drink.png → upscaled-kandinsky\drink.png  384×512 → 1536×2048  7.4 秒
station.png → upscaled-kandinsky\station.png  768×390 → 3072×1560  9.7 秒
完成 2 張，失敗 0 張
```

先開 `upscaled-kandinsky\compare` 裡的對照圖，上面是直接放大，下面是模型的結果。字、臉、輪子一定要放大看。

想放大別的照片，把檔案換進 `photos` 再跑最後一行就好。超過 768 像素的照片，程式會先縮到 768 再放大，避免顯示記憶體不夠；有更大的顯示卡可以加 `--max-side 1024`。

## 有人的照片，創意程度設 0

Kandinsky 有一個 0 到 8 的設定，預設是 4，越高補得越多。同一張老照片的同一塊：

![1938 至 1942 年台北糖果攤老照片局部，四格比較：直接放大模糊；創意程度 0 和 4 保留眼睛附近的糊塊；創意程度 8 把那一塊重畫成平順的眼窩，皮膚和頭髮多了顆粒](/images/blog/kandinsky-imagesr-old-photo-upscale/creativity-0-4-8.jpg)

圖說：李火增攝，1938–1942 年，公有領域。眼睛附近那塊糊的地方，0 和 4 大致留著，8 直接畫成乾淨的眼窩。

原本看不清的東西，在 8 變得很清楚，那是編的。我們的建議：

- 有人的照片：`--creativity 0`。
- 風景、建築：用預設的 4。
- 5 以上只拿來做效果，不要用在家人的照片。

```powershell
.\.venv\Scripts\python.exe upscale.py photos -o upscaled-kandinsky --creativity 0
```

## 有顯示卡十秒左右一張，只用 CPU 跑不出結果

| 執行方式 | 時間 | 整張顯示卡的記憶體峰值 |
|---|---|---:|
| Real-ESRGAN 免安裝版 | 5 張共約 16 秒，含啟動 | 3,195 MB |
| Real-ESRGAN（PyTorch 版） | 768 像素每張約 1 秒 | 7,281 MB |
| Kandinsky | 768 像素每張約 8–11 秒，384×512 約 5 秒 | 11,419 MB（768×511 的照片） |
| 只用 CPU（i9-13900KF） | 兩個都跑不出結果，見下面 | 不使用 |

Kandinsky 載入模型另外算，兩張照片從按下 Enter 到結束共 98 秒。照片小一點，峰值會低一些：只跑車站那張（768×390）和一張珍奶時，我們量到 9,330–10,329 MB。跑之前先關掉遊戲和其他用顯示卡的程式。

沒有顯示卡我們也試了。Real-ESRGAN 免安裝版指定不用顯示卡，直接回 `invalid gpu device`。Kandinsky 用 CPU 處理一小塊 128×128 的圖，等了約 8 分鐘還沒跑完，我們就停掉了。Real-ESRGAN 官方說明寫支援 Intel、AMD、NVIDIA 的顯示晶片，內建顯示的筆電可以試試看，我們沒有測過。

官方頁面的速度是用 H100 80 GB 加上 NATTEN 加速套件量的，不能拿來估自己的電腦。Windows 沒有現成的 NATTEN，程式會自動改用比較慢的算法。

**所以你該怎麼做：** 只有內建顯示的電腦，先試 Real-ESRGAN，跑不動就找原檔或用線上工具。有 12 GB 顯示卡，先關掉遊戲再跑 Kandinsky。

## 原檔還找得到，就不要放大

- **要看字或認人**：前面說過，它會編。
- **原檔還找得到**：請家人傳原檔，或把紙本重新掃描，比任何模型都有用。LINE 傳照片會壓縮，請對方選「原圖」。
- **破損、刮痕、褪色**：放大不會修補，刮痕也可能一起變清楚。車站照片天空裡的刮痕，放大後更明顯。
- **只有一兩張，也不介意上傳**：用線上工具，不用為了兩張圖裝好幾 GB。
- **想改色調或風格**：那是另一種工具，[叫 ChatGPT 調色也會把照片重畫](/blog/chatgpt-color-grading-prompt-repaints-photo/)。

## 條款沒有禁止商用，別人拍的照片還是別人的

以下是 2026-12-31 查到的官方原文，不是法律意見：

| 項目 | 官方寫法 |
|---|---|
| [Kandinsky ImageSR 2.0 Flash](https://huggingface.co/kandinskylab/Kandinsky-ImageSR-2.0-Flash)（2026-12-18 更新） | "ImageSR is released under the MIT license." |
| 模型內含的 VAE | "The [FLUX.1-schnell VAE](https://huggingface.co/black-forest-labs/FLUX.1-schnell) is licensed under Apache 2.0." |
| [Real-ESRGAN](https://github.com/xinntao/Real-ESRGAN/blob/master/LICENSE) | BSD 3-Clause |
| [Real-ESRGAN 免安裝版的程式](https://github.com/xinntao/Real-ESRGAN-ncnn-vulkan/blob/master/LICENSE) | MIT |

我們讀到的這幾份條款都沒有禁止商業使用，但再散布時要保留各自的授權文字。Kandinsky 模型頁的檔案清單只有 MIT 的 LICENSE，沒有附 Apache 2.0 的副本；要把模型包進自己的產品，這份要自己補上。訓練資料的來源，模型頁沒有寫。

模型的授權和照片的著作權、肖像權是兩回事。別人拍的照片，放大後還是別人的。

## 也可以叫 Claude Code 代做，但照片內容會傳給 Claude

可以。我們把兩個工具包成一個 skill，說一句「把 photos 資料夾的老照片放大」，它會看你的顯示卡選工具，放大後對照前後，列出哪些字和臉不能相信。

1. 下載 [photo-upscale-skill.zip](/images/blog/kandinsky-imagesr-old-photo-upscale/photo-upscale-skill.zip)。
2. 解壓縮，把 `photo-upscale` 資料夾放進專案的 `.claude\skills\`。
3. 在專案資料夾開 Claude Code，說要放大哪個資料夾。

第一次會先問你要不要下載。放大在你的電腦上算，但 **Claude Code 檢查結果時會打開原圖和放大後的圖，照片內容會傳給 Claude**。不能外流的照片，用前面的 PowerShell 指令就好。

動手寫之前我們找過現成的。[media-upscale](https://github.com/damionrashford/media-os)（MIT）支援 Real-ESRGAN、GFPGAN 等好幾種模型，也能放大影片，需求比較廣的話可以看它。它沒有 Kandinsky，也沒有檢查「哪些細節是編的」這一步，所以我們另外寫了一個。

## 測試條件

- 電腦：Windows 11、Intel i9-13900KF、64 GB 記憶體、RTX 4070 12 GB。
- 版本：Kandinsky ImageSR 2.0 Flash `18fa6a8`、程式 `f811922`、PyTorch 2.13.0、diffusers 0.44.0、transformers 5.24.1；Real-ESRGAN 免安裝版 v0.2.5.0。
- 時間：2026-12-31 量了兩輪，當時沒有遊戲或其他 AI 程式使用顯示卡。兩輪的輸出圖完全相同，Kandinsky 最快的時間相差不到兩成。
- 照片：Wikimedia Commons 的 CC0 與公有領域照片，加上自己做的菜單。珍奶照片：Battlesnake1，廟宇照片：Saimmx，都是 CC0。
- 只有 5 張圖。沒測到的：彩色老照片、嚴重破損的照片、AMD 與 Intel 顯示卡、8 GB 顯示卡跑 Kandinsky、Mac。

先挑一張不重要的老照片，用 Real-ESRGAN 跑一次，再把有字的地方放大看。看過它怎麼編字，就知道哪些照片可以交給它。
